import { redis, ID_RE } from '@/lib/redis';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 300_000;
const key = (id) => `gyosei:state:${id}`;

function idOf(req) {
  const id = new URL(req.url).searchParams.get('id') || '';
  return ID_RE.test(id) ? id : null;
}

export async function GET(req) {
  const id = idOf(req);
  if (!id) return Response.json({ error: 'bad id' }, { status: 400 });
  if (!redis) return Response.json({ error: 'sync disabled' }, { status: 503 });
  const data = await redis.get(key(id));
  return Response.json({ data: data || null });
}

export async function DELETE(req) {
  const id = idOf(req);
  if (!id) return Response.json({ error: 'bad id' }, { status: 400 });
  if (!redis) return Response.json({ error: 'sync disabled' }, { status: 503 });
  await redis.del(key(id));
  return Response.json({ ok: true });
}

export async function PUT(req) {
  const id = idOf(req);
  if (!id) return Response.json({ error: 'bad id' }, { status: 400 });
  if (!redis) return Response.json({ error: 'sync disabled' }, { status: 503 });
  const text = await req.text();
  if (text.length > MAX_BYTES) return Response.json({ error: 'too large' }, { status: 413 });
  let body;
  try { body = JSON.parse(text); } catch { return Response.json({ error: 'bad json' }, { status: 400 }); }
  // 必要な項目だけ保存する
  const clean = {
    it: body && typeof body.it === 'object' ? body.it : {},
    mins: body && typeof body.mins === 'object' ? body.mins : {},
    cnt: body && typeof body.cnt === 'object' ? body.cnt : {},
    ok: body && typeof body.ok === 'object' ? body.ok : {},
    exam: typeof (body && body.exam) === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.exam) ? body.exam : '',
    goal: Number.isFinite(body && body.goal) ? Math.max(5, Math.min(200, body.goal)) : 30,
    gt: Number.isFinite(body && body.gt) ? body.gt : 0,
    mp: (() => {
      const o = {};
      const src = body && body.mp && typeof body.mp === 'object' ? body.mp : {};
      for (const k of Object.keys(src).slice(0, 200)) {
        if (!/^[a-z0-9]{2,10}-\d{1,3}$/.test(k)) continue;
        const v = src[k] || {};
        o[k] = { c: Math.min(9999, Number(v.c) || 0), s: Math.min(3, Number(v.s) || 0), n: Math.min(9999, Number(v.n) || 0), t: Number(v.t) || 0 };
      }
      return o;
    })(),
    pf: body && body.pf && typeof body.pf === 'object'
      ? {
          hero: body.pf.hero === 'f' ? 'f' : 'm',
          pet: ['k', 'l', 'u'].includes(body.pf.pet) ? body.pf.pet : 'k',
          nick: String(body.pf.nick || '').slice(0, 12),
          sat: Number(body.pf.sat) || 0, satDay: String(body.pf.satDay || '').slice(0, 10),
          love: Number(body.pf.love) || 0, spent: Number(body.pf.spent) || 0,
          ov: Number(body.pf.ov) || 0,
          best: Number(body.pf.best) || 0, seen: Number(body.pf.seen) || 0, t: Number(body.pf.t) || 0,
          skin: Math.max(0, Math.min(4, Math.floor(Number(body.pf.skin) || 0))),
          ...(body.pf.hseen == null ? {} : { hseen: Math.max(0, Math.min(3, Math.floor(Number(body.pf.hseen) || 0))) }),
          own: Array.isArray(body.pf.own) ? [...new Set(body.pf.own.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 4))] : [],
          bonus: Math.max(0, Math.min(1e6, Number(body.pf.bonus) || 0)),
          dx: (() => {
            const d = body.pf.dx && typeof body.pf.dx === 'object' ? body.pf.dx : null;
            if (!d) return undefined;
            const pair = (v, n) => Array.from({ length: n }, (_, i) => Math.max(0, Math.min(1e6, Math.floor(Number(Array.isArray(v) ? v[i] : 0) || 0))));
            return {
              start: String(d.start || '').slice(0, 10),
              days: Array.isArray(d.days) ? [...new Set(d.days.map((x) => String(x).slice(0, 10)))].slice(0, 60) : [],
              b: pair(d.b, 2), u: pair(d.u, 2), f: pair(d.f, 2), m: pair(d.m, 4),
              done: d.done ? 1 : 0, shown: d.shown ? 1 : 0, sc: pair(d.sc, 3),
            };
          })(),
          co: Array.isArray(body.pf.co) ? body.pf.co.map(String).filter((x) => /^[a-z0-9]{10}$/.test(x)).slice(-30) : [],
          cv: body.pf.cv ? 1 : 0,
          pl: body.pf.pl && typeof body.pf.pl === 'object' && ['k4', 'k3', 'p2', 'k2', 'p1', 'k1'].includes(body.pf.pl.k)
            ? { k: body.pf.pl.k, t: Math.max(0, Math.min(4e12, Math.floor(Number(body.pf.pl.t) || 0))), ...(body.pf.pl.s ? { s: 1 } : {}), ...(body.pf.pl.a ? { a: 1 } : {}) }
            : undefined,
          cw: Math.max(0, Math.min(1e5, Math.floor(Number(body.pf.cw) || 0))), wa: Math.max(0, Math.min(1e5, Math.floor(Number(body.pf.wa) || 0))),
          ti: String(body.pf.ti || '').replace(/[^a-z0-9_]/g, '').slice(0, 20),
          tl: Array.isArray(body.pf.tl) ? [...new Set(body.pf.tl.map((x) => String(x).replace(/[^a-z0-9_]/g, '').slice(0, 20)).filter(Boolean))].slice(0, 60) : undefined,
          wk: body.pf.wk && typeof body.pf.wk === 'object'
            ? { w: String(body.pf.wk.w || '').slice(0, 10), cl: Math.max(0, Math.min(999, Math.floor(Number(body.pf.wk.cl) || 0))), fd: Math.max(0, Math.min(999, Math.floor(Number(body.pf.wk.fd) || 0))), co: Math.max(0, Math.min(99, Math.floor(Number(body.pf.wk.co) || 0))), all: body.pf.wk.all ? 1 : 0,
                got: Array.isArray(body.pf.wk.got) ? [...new Set(body.pf.wk.got.map((x) => String(x).replace(/[^a-z0-9]/g, '').slice(0, 8)))].slice(0, 10) : [] }
            : undefined,
          food: Math.max(0, Math.min(9999, Math.floor(Number(body.pf.food) || 0))),
          fd: body.pf.fd && typeof body.pf.fd === 'object' ? { d: String(body.pf.fd.d || '').slice(0, 10), n: Math.max(0, Math.min(99, Math.floor(Number(body.pf.fd.n) || 0))) } : { d: '', n: 0 },
          lb: body.pf.lb && typeof body.pf.lb === 'object'
            ? { n: Math.max(0, Math.min(1e5, Math.floor(Number(body.pf.lb.n) || 0))), d: String(body.pf.lb.d || '').slice(0, 10) }
            : { n: 0, d: '' },
        }
      : null,
    mock: Array.isArray(body && body.mock)
      ? body.mock.slice(-30).filter((x) => x && typeof x === 'object').map((x) => ({
          t: Number(x.t) || 0, n: String(x.n || '').slice(0, 30),
          ok: Number(x.ok) || 0, tot: Number(x.tot) || 0, min: Number(x.min) || 0,
        }))
      : [],
  };
  await redis.set(key(id), clean);
  return Response.json({ ok: true });
}
