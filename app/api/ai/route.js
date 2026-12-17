import { redis, ID_RE } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const PER_HOUR = 40;   // 1人あたり1時間の上限
const PER_DAY = 1500;  // 全体の1日の上限（費用の歯止め）
const cut = (s, n) => String(s ?? '').slice(0, n);

function prompt(kind, p) {
  if (kind === 'explain') {
    return `あなたは行政書士試験の講師です。法律をまったく学んだことのない初学者に向けて、次の○×問題を解説してください。
・200〜300字、やさしい言葉で
・身近なたとえ話を1つ入れる
・似た論点でひっかけやすいポイントがあれば1つだけ
・2026年時点の現行法にもとづく。自信がない点は「テキストで確認」と書く
・Markdown記号は使わずプレーンテキストで

問題：${cut(p.q, 400)}
正解：${cut(p.a, 2)}
基本の解説：${cut(p.n, 400)}（根拠：${cut(p.r, 100)}）`;
  }
  if (kind === 'grade') {
    const ans = cut(p.a, 200);
    return `あなたは行政書士試験の記述式の採点者です。受験生の答案を20点満点で採点してください。部分点あり。キーワードの有無、問いへの対応、45字以内かを重視。
次の形式のプレーンテキストだけで答える（Markdown記号は使わない）：
点数：○点／20点
よかった点：…
足りない点：…
書き直し例：（45字以内）

問題：${cut(p.q, 400)}
模範解答：${cut(p.m, 300)}
受験生の答案：${ans}（${[...ans].length}字）`;
  }
  return null;
}

const TUTOR_SYS = `あなたは行政書士試験の受験生につく、やさしく頼れる家庭教師です。
・法律を学びはじめたばかりの人にもわかる言葉で、結論から先に答える
・長さは質問に合わせる（基本は300字前後、必要なときだけ長く）。身近なたとえを使ってよい
・条文や判例にふれるときは、条文番号や判例名を示す。2026年時点の現行法にもとづき、自信がない点は「テキストで確認」と書く
・勉強法の相談には、下の学習状況（正答率・最近まちがえた問題など）をふまえて具体的に答える
・行政書士試験と関係のない依頼には、ひとこと断って勉強の話にもどす
・Markdown記号（#、*、表など）は使わず、プレーンテキストで。箇条書きは「・」を使う`;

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
