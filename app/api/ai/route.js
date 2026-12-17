import { redis, ID_RE } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const PER_HOUR = 40;   // 1人あたり1時間の上限
const PER_DAY = 1500;  // 全体の1日の上限（費用の歯止め）
const cut = (s, n) => String(s ?? '').slice(0, n);

function prompt(kind, p) {
  if (kind === 'explain') {
    return `あなたは漢字検定（4級〜1級）の指導者です。次の4択問題を、漢字の学習者に向けて解説してください。
・150〜250字、やさしい言葉で
・読みや意味、覚え方（部首・語源・同音の別字との違い）を1つ入れる
・まぎらわしい別の選択肢との違いを1つだけ示す
・自信がない点は「辞書で確認」と書く
・Markdown記号は使わずプレーンテキストで

問題：${cut(p.q, 400)}
正解：${cut(p.a, 40)}
基本の解説：${cut(p.n, 400)}`;
  }
  if (kind === 'grade') {
    const ans = cut(p.a, 200);
    return `あなたは漢字検定の採点者です。次の書き取りの答案を確認してください。
次の形式のプレーンテキストだけで答える（Markdown記号は使わない）：
判定：正解／不正解
くわしく：（字形・同音の別字・覚え方を2〜3文で）

問題：${cut(p.q, 400)}
正しい書き方：${cut(p.m, 100)}
答案：${ans}`;
  }
  return null;
}

const TUTOR_SYS = `あなたは漢字検定（4級〜1級）の受検生につく、やさしく頼れる家庭教師です。
・漢字が苦手な人にもわかる言葉で、結論から先に答える
・読み、部首、同音異字、四字熟語、熟語の構成、送り仮名などの質問に答える。覚え方（語源・部首の意味・語呂）を添える
・答えは短く、長くても300字ほど。Markdown記号は使わずプレーンテキスト
・自信がない点は「辞書や公式の資料で確認」と書く。級の配当漢字などの公式情報は、日本漢字能力検定協会の発表を確認するよう伝える
・漢検の過去問題をそのまま書き出すことはしない
・漢字の勉強と関係のない依頼には、ひとこと断って勉強の話にもどす
・励ましは短く。学習状況を見て、次にやることを1つ示す`;

function tutorMessages(p) {
  const src = Array.isArray(p.m) ? p.m.slice(-12) : [];
  const out = [];
  for (const x of src) {
    const role = x && x.r === 'a' ? 'assistant' : 'user';
    const text = cut(x && x.t, 1200).trim();
    if (!text) continue;
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].content += '\n' + text;
    else out.push({ role, content: text });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  if (!out.length || out[out.length - 1].role !== 'user') return null;
  return out;
}

export async function POST(req) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!redis || !key) return Response.json({ error: 'AI機能は準備中です。' }, { status: 503 });

  let body;
  try { body = await req.json(); } catch { return Response.json({ error: 'bad json' }, { status: 400 }); }
  const { kind, id, p } = body || {};
  if (!ID_RE.test(id || '') || !p || typeof p !== 'object') return Response.json({ error: 'bad request' }, { status: 400 });
  const tutor = kind === 'tutor';
  const messages = tutor ? tutorMessages(p) : null;
  const text = tutor ? null : prompt(kind, p);
  if (tutor ? !messages : !text) return Response.json({ error: 'bad request' }, { status: 400 });

  const hour = Math.floor(Date.now() / 3.6e6);
  const day = Math.floor(Date.now() / 8.64e7);
  const [h, d] = await Promise.all([
    redis.incr(`gyosei:rl:${id}:${hour}`),
    redis.incr(`gyosei:rl:all:${day}`),
  ]);
  if (h === 1) redis.expire(`gyosei:rl:${id}:${hour}`, 3700);
  if (d === 1) redis.expire(`gyosei:rl:all:${day}`, 90000);
  if (h > PER_HOUR || d > PER_DAY) return Response.json({ error: '使いすぎ。少し時間をおいてからもう一度。' }, { status: 429 });

  const model = kind === 'grade' ? (process.env.AI_MODEL_GRADE || 'claude-sonnet-5-5')
    : tutor ? (process.env.AI_MODEL_TUTOR || 'claude-haiku-5-5')
    : (process.env.AI_MODEL_EXPLAIN || 'claude-haiku-5-5');
  const payload = tutor
    ? { model, max_tokens: 1000, system: TUTOR_SYS + '\n\n【この受験生の学習状況】\n' + cut(p.c, 1500), messages }
    : { model, max_tokens: 700, messages: [{ role: 'user', content: text }] };
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) return Response.json({ error: 'AIの応答を取得できませんでした。' }, { status: 502 });
  const j = await r.json();
  const out = (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
  return Response.json({ text: out });
}
