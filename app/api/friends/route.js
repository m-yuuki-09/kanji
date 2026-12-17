import { redis, ID_RE } from '@/lib/redis';
import { randomInt, randomBytes } from 'node:crypto';

export const dynamic = 'force-dynamic';

// フレンドコードは公開用。同期コード(sid)は本人だけの鍵なので、相手には絶対に見せない。
const P = 'kanji:';
const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_RE = /^[A-Z2-9]{8}$/;
const ROOM_RE = /^[a-z0-9]{10}$/;
const MAX_FR = 50, MAX_RQ = 30, MAX_ROOMS = 3, ROOM_TTL = 60 * 60 * 48, QN = 20;
const KEYS = ['k4', 'k3', 'p2', 'k2', 'p1', 'k1'];
const BOSS = { k4: 'ルーンゴーレム', k3: 'ルーンゴーレム', p2: 'ラビリンスミノタウロス', k2: 'ラビリンスミノタウロス', p1: 'ラビリンスミノタウロス', k1: 'ラビリンスミノタウロス' };

const J = (o, s = 200) => Response.json(o, { status: s });
const newCode = () => Array.from({ length: 8 }, () => CH[randomInt(CH.length)]).join('');
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v) || 0)));
const arr = (x) => (Array.isArray(x) ? x : []);

async function codeOf(sid) {
  const k = `${P}fc:${sid}`;
  let c = await redis.get(k);
  if (c) return c;
  for (let i = 0; i < 5; i++) {
    const n = newCode();
    if (await redis.set(`${P}pr:${n}`, { nick: '', t: 0 }, { nx: true })) {
      await redis.set(k, n);
      return n;
    }
  }
  return null;
}

function cleanProfile(p) {
  p = p && typeof p === 'object' ? p : {};
  return {
    nick: String(p.nick || '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 12),
    hero: p.hero === 'f' ? 'f' : 'm',
    skin: int(p.skin, 0, 4),
    pet: ['k', 'l', 'u'].includes(p.pet) ? p.pet : 'k',
    stage: int(p.stage, 0, 2),
    mys: p.mys ? 1 : 0,
    lv: int(p.lv, 1, 999),
    hs: int(p.hs, 0, 3),
    st: int(p.st, 0, 9999),
    ti: String(p.ti || '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 14),
    acc: int(p.acc, 0, 100),
    wc: int(p.wc, 0, 99999),
    wd: /^\d{4}-\d{2}-\d{2}$/.test(String(p.wd || '')) ? String(p.wd) : '',
    cl: int(p.cl, 0, 999),
    t: Date.now(),
  };
}

async function profiles(codes) {
  if (!codes.length) return [];
  const rows = await redis.mget(...codes.map((c) => `${P}pr:${c}`));
  // 削除済みの相手は一覧に出さない
  return codes.map((c, i) => (rows[i] && typeof rows[i] === 'object' ? { code: c, ...rows[i] } : null)).filter(Boolean);
}

const isMember = (room, me) => room && room.m && room.m[me];

function roomView(room, me) {
  const dead = Date.now() > room.exp;
  const status = room.hp <= 0 ? 'won' : dead || Object.values(room.m).every((x) => x.n >= room.n) ? 'lost' : 'open';
  return { id: room.id, k: room.k, seed: room.seed, n: room.n, boss: room.boss, max: room.max, hp: Math.max(0, room.hp), exp: room.exp, status, me, m: room.m };
}

export async function POST(req) {
  if (!redis) return J({ error: 'sync disabled' }, 503);
  let b;
  try { b = JSON.parse(await req.text()); } catch { return J({ error: 'bad json' }, 400); }
  const sid = String((b && b.sid) || '');
  if (!ID_RE.test(sid)) return J({ error: 'bad id' }, 400);
  // 同期データがある端末だけ使える（空の端末が勝手にコードを作れないように）
  if (!(await redis.exists(`gyosei:state:${sid}`))) return J({ error: 'no state' }, 403);
  const rl = `${P}rt:${sid}:${Math.floor(Date.now() / 60000)}`;
  const hits = await redis.incr(rl);
  if (hits === 1) await redis.expire(rl, 120);
  if (hits > 90) return J({ error: 'too many' }, 429);

  const me = await codeOf(sid);
  if (!me) return J({ error: 'busy' }, 503);
  const a = String(b.a || '');
  const to = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  if (a === 'wipe') { // アカウントのフレンド情報をすべて消す
    for (const f of arr(await redis.smembers(`${P}fl:${me}`))) { await redis.srem(`${P}fl:${f}`, me); await redis.srem(`${P}rq:${f}`, me); }
    await redis.del(`${P}fl:${me}`, `${P}rq:${me}`, `${P}bl:${me}`, `${P}pr:${me}`, `${P}rl:${me}`, `${P}fc:${sid}`);
    return J({ ok: true });
  }
  if (b.p) await redis.set(`${P}pr:${me}`, cleanProfile(b.p));

  if (a === 'req') {
    if (!CODE_RE.test(to) || to === me) return J({ error: 'コードが正しくありません。' }, 400);
    if (!(await redis.exists(`${P}pr:${to}`))) return J({ error: 'そのコードの人が見つかりません。' }, 404);
    if (await redis.sismember(`${P}bl:${to}`, me)) return J({ ok: true }); // ブロックされていても相手に伝えない
    if (await redis.sismember(`${P}bl:${me}`, to)) await redis.srem(`${P}bl:${me}`, to);
    if (await redis.sismember(`${P}fl:${me}`, to)) return J({ error: 'すでにフレンドです。' }, 409);
    if ((await redis.scard(`${P}fl:${me}`)) >= MAX_FR) return J({ error: 'フレンドは50人までです。' }, 409);
    if (await redis.sismember(`${P}rq:${me}`, to)) { // 相手からも申請が来ていたら成立
      await redis.srem(`${P}rq:${me}`, to);
      await redis.sadd(`${P}fl:${me}`, to); await redis.sadd(`${P}fl:${to}`, me);
      return J({ ok: true, joined: true });
    }
    if ((await redis.scard(`${P}rq:${to}`)) >= MAX_RQ) return J({ error: '相手の申請がいっぱいです。' }, 409);
    await redis.sadd(`${P}rq:${to}`, me);
    return J({ ok: true });
  }
  if (a === 'acc') {
    if (!CODE_RE.test(to) || !(await redis.sismember(`${P}rq:${me}`, to))) return J({ error: '申請が見つかりません。' }, 404);
    await redis.srem(`${P}rq:${me}`, to);
    if ((await redis.scard(`${P}fl:${me}`)) < MAX_FR) { await redis.sadd(`${P}fl:${me}`, to); await redis.sadd(`${P}fl:${to}`, me); }
    return J({ ok: true });
  }
  if (a === 'dec') { if (CODE_RE.test(to)) await redis.srem(`${P}rq:${me}`, to); return J({ ok: true }); }
  if (a === 'del' || a === 'blk') {
    if (!CODE_RE.test(to)) return J({ error: 'bad code' }, 400);
    await redis.srem(`${P}fl:${me}`, to); await redis.srem(`${P}fl:${to}`, me);
    await redis.srem(`${P}rq:${me}`, to); await redis.srem(`${P}rq:${to}`, me);
    if (a === 'blk') await redis.sadd(`${P}bl:${me}`, to);
    return J({ ok: true });
  }

  if (a === 'mk') { // 共闘の部屋をつくる
    const k = String(b.k || '');
    if (!KEYS.includes(k) || !CODE_RE.test(to)) return J({ error: 'bad request' }, 400);
    if (!(await redis.sismember(`${P}fl:${me}`, to))) return J({ error: 'フレンドではありません。' }, 403);
    const mine = arr(await redis.lrange(`${P}rl:${me}`, 0, 9));
    const rooms = mine.length ? await redis.mget(...mine.map((i) => `${P}rm:${i}`)) : [];
    const open = rooms.filter((r) => r && r.hp > 0 && Date.now() < r.exp).length;
    if (open >= MAX_ROOMS) return J({ error: '進行中の共闘は3つまでです。' }, 409);
    const id = randomBytes(8).toString('hex').slice(0, 10);
    const max = Math.ceil(QN * 2 * 0.7);
    const room = { id, k, seed: randomInt(1, 2 ** 30), n: QN, boss: BOSS[k], max, hp: max, exp: Date.now() + ROOM_TTL * 1000, m: { [me]: { d: 0, n: 0 }, [to]: { d: 0, n: 0 } }, paid: {} };
    await redis.set(`${P}rm:${id}`, room, { ex: ROOM_TTL + 3600 });
    for (const c of [me, to]) { await redis.lpush(`${P}rl:${c}`, id); await redis.ltrim(`${P}rl:${c}`, 0, 9); }
    return J({ ok: true, id });
  }
  if (a === 'ans') { // 1問の結果を送る（順番どおり・1問1回だけ）
    const id = String(b.room || '');
    if (!ROOM_RE.test(id)) return J({ error: 'bad room' }, 400);
    const room = await redis.get(`${P}rm:${id}`);
    if (!isMember(room, me)) return J({ error: '部屋が見つかりません。' }, 404);
    const s = room.m[me];
    if (room.hp > 0 && Date.now() < room.exp && int(b.i, 0, 99) === s.n && s.n < room.n) {
      s.n++;
      if (b.ok) { s.d++; room.hp--; }
      await redis.set(`${P}rm:${id}`, room, { ex: Math.max(60, Math.ceil((room.exp - Date.now()) / 1000) + 3600) });
    }
    return J({ ok: true, room: roomView(room, me) });
  }
  if (a === 'pay') { // 勝利ごほうびの受け取り（1人1回）
    const id = String(b.room || '');
    if (!ROOM_RE.test(id)) return J({ error: 'bad room' }, 400);
    const room = await redis.get(`${P}rm:${id}`);
    if (!isMember(room, me) || room.hp > 0) return J({ ok: true, got: false });
    room.paid = room.paid || {};
    if (room.paid[me]) return J({ ok: true, got: false });
    room.paid[me] = 1;
    await redis.set(`${P}rm:${id}`, room, { ex: 3600 * 24 });
    return J({ ok: true, got: true });
  }

  // 'me'：自分の情報と、フレンド・申請・共闘のようすをまとめて返す
  const [fl, rq] = await Promise.all([redis.smembers(`${P}fl:${me}`), redis.smembers(`${P}rq:${me}`)]);
  const ids = arr(await redis.lrange(`${P}rl:${me}`, 0, 9));
  const [friends, reqs, rrows] = await Promise.all([profiles(arr(fl).filter((c) => CODE_RE.test(c))), profiles(arr(rq).filter((c) => CODE_RE.test(c))), ids.length ? redis.mget(...ids.map((i) => `${P}rm:${i}`)) : []]);
  const rooms = arr(rrows).filter((r) => isMember(r, me)).map((r) => roomView(r, me));
  const names = {};
  for (const x of await profiles([...new Set(rooms.flatMap((r) => Object.keys(r.m)))])) names[x.code] = x;
  return J({ code: me, friends, reqs, rooms, names });
}
