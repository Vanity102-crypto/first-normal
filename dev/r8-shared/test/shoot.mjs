// Pictures of a level taken inside the game: the real worlds, creatures and light, drawn by the game itself in Node with software graphics.
// The rings, the droplet and its lines are left out, so what you see is the place.
//   W=480 H=270 xvfb-run -a node shoot.mjs scan SHORE3 OUT          a walk through it, one picture every 300 metres
//   W=1600 H=900 QL=2 xvfb-run -a node shoot.mjs shots FILE OUT      the shots in FILE: [{ name, code or level, at, cam:[dx,h,s,tdx,th,ts,fov], day, dt }]
import * as h from './host.mjs'; import fs from 'node:fs';
const [, , how, what, out] = process.argv; fs.mkdirSync(out, { recursive: true }); for (const e of ['unhandledRejection', 'uncaughtException']) process.on(e, (x) => { console.log('STOPPED', x?.stack); process.exit(1); });
globalThis.fetch = async () => { throw new Error('off'); }; globalThis.Worker = undefined; await h.load('main.js'); const { apply, clean } = await h.load('levels.js'), { MADE } = await h.load('worlds.js'), { pathX } = await h.load('course.js'), { height } = await h.load('terrain.js'), { HOUSE } = await h.load('farset.js');
const sf = globalThis.__sf, V = sf.V; V.setQuality(+(process.env.QL || 1)); const R = V.r, rr = R.render, vr = V.render.bind(V), wait = (t) => new Promise((r) => setTimeout(r, t)); let cam = null, last = null, lastDt = 0;
V.render = (o, dt) => { last = o; lastDt = dt; vr({ ...o, hide: true, fade: 0, rad: 0, dark: 0, bars: 0, cine: 0, shake: 0, vio: 0, low: 0, hard: 0, foc: cam?.foc ?? 400, cam: cam || o.cam }, dt); };
const F = (n, dt = 0.05, draw = true, every = 1) => { for (let i = 0; i < n; i++) { R.render = draw && i % every === 0 ? rr : () => {}; sf.frame(dt); } R.render = rr; };
// every frame is drawn on the way in, because the ground, the grass and the sky are made from pictures of themselves
async function up(l, at) { const q = clean({ ...l, things: l.things.filter((t) => !'gu'.includes(t[0])) }); sf.begin(MADE, { at: Math.max(40, at), pre: () => { apply(q); V.remake(); V.hatch(V.cast(MADE)); } }); for (let i = 0; i < 90 && sf.s.mode !== 'play'; i++) { F(1, 0.05); await wait(1); } if (sf.s.mode !== 'play') throw new Error('did not start'); V.fresh(); V.maps.forEach((m) => { m.x = null; }); return q; }
const base = () => sf.s.s0, spot = ([dx, y, s], abs, near) => { const S = base() + s, x = pathX(S) + dx; let g = height(x, S); if (near) for (let i = 0; i < 24; i++) { const r = i < 12 ? 9 : 24, o = i * 0.5236; g = Math.max(g, height(x + Math.cos(o) * r, S + Math.sin(o) * r)); } return [x, abs ? y : g + y, S]; }; // abs: y is a height over the sea, for anything on or under water
const find = (c) => HOUSE.find((q) => q.code === c)?.level;
if (how === 'scan') {
  const l = await up(find(what), 40); let next = 60; V.trails.forEach((t) => { t.h = []; }); F(24, 0.02);
  for (let k = 0; k < 4000 && sf.s.mode === 'play'; k++) { const at = sf.s.p.s - base(); cam = (() => { const a = spot([0, 34, at - 30]), b = spot([0, 26, at + 260]); return { x: a[0], y: Math.max(a[1], sf.s.p.y), s: a[2], tx: b[0], ty: b[1], ts: b[2], roll: 0, fov: 62 }; })(); F(1, 0.05, k % 4 === 0); sf.s.p.water = 1; if (at > next) { F(4, 0.004); h.shot(`${out}/${what}-${String(Math.round(at)).padStart(5, '0')}.png`); next += 300; } if (at > l.len - 60) break; }
} else for (const q of JSON.parse(fs.readFileSync(what, 'utf8'))) {
  await up(q.level || find(q.code), q.at ?? q.cam[2] - 120); const a = spot(q.cam.slice(0, 3), q.abs, 1), b = spot(q.cam.slice(3, 6), q.abs); cam = { x: a[0], y: a[1], s: a[2], tx: b[0], ty: b[1], ts: b[2], roll: q.roll || 0, fov: q.cam[6] || 60, foc: q.foc };
  const o0 = last, P = { ...sf.s.p }; F(6, 0.05); for (let i = 0; i < (q.n || 46); i++) vr({ ...last, live: true, hide: true, fade: 0, rad: 0, dark: 0, bars: 0, cine: 0, vio: 0, low: 0, hard: 0, foc: q.foc ?? 400, exp: q.exp ?? 1, cam }, q.dt ?? 0.033);
  h.shot(`${out}/${q.name}.png`); console.log(q.name);
}
process.exit(0);
