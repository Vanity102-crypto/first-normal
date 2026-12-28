// Medal times, worked out off to one side. The autopilot flies every main world twice without drawing it, once plain and once using its boosts,
// and the better of the two is the time the medals are set from (see medals.js). The answer is kept, and only worked out again when the code that flies changes.
import { WORLDS, CORE as ORDER } from './worlds.js';
import { amp, height, sea } from './terrain.js';
import { build, LEN, long, pathX } from './course.js';
import { newState, step, pilot } from './sim.js';
import './solids.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// the same start a world gets from the menu, the same course, the same autopilot as today's fall
function fly(w, boost) {
  const W = WORLDS[w], s0 = w * LEN; Object.assign(amp, { a: W.land, b: W.land, s0, w: 900, sec: null }); sea.t = 0;
  const q = newState(s0), it = build(W, s0, 1000 + w * 77), c = { i: 0 }, inp = { fall: false, steer: 0, dash: 0, boost: false }, opt = { wet: W.wet > 0.5 }; q.x = pathX(q.s); q.y = height(q.x, q.s) + 34; q.sky = W.sky ? 1 : 0;
  if (q.sky || W.high) { let g = -1e9; for (let d = 0; d < 1800; d += 60) g = Math.max(g, height(pathX(q.s + d), q.s + d)); q.y = g + 640; q.vy = -4; q.vs = Math.max(q.vs, 125); q.boost = 1.6; q.water = Math.max(q.water, 0.7); q.grounded = false; }
  for (let k = 0; k < 80000 && q.s < s0 + long(W) - 40; k++) { if (k % 12 === 0) { inp.fall = pilot(q); inp.boost = boost && q.water >= 1 && !q.fall; let t = null; for (let i = c.i; i < it.length; i++) { const o = it[i]; if (o.s > q.s + 170) break; if (o.on && o.s > q.s + 14 && o.t === 'gate') { t = o; break; } } inp.steer = t ? clamp((t.x - q.x) / 14, -1, 1) : clamp((pathX(q.s + 60) - q.x) / 20, -1, 1); } step(q, inp, it, c, () => {}, opt); }
  return q.dead ? 0 : q.t;
}
// a short fingerprint of the code that decides how fast you can go
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
onmessage = async ({ data }) => {
  let sig = '';
  try { const t = await Promise.all(['sim.js', 'course.js', 'terrain.js', 'worlds.js', 'lines.js', 'being.js', 'beingride.js', 'solids.js', 'landmarks.js'].map((f) => fetch(new URL('./' + f, import.meta.url)).then((r) => r.text()))); sig = hash(t.join('|')); } catch { /* go on without one */ }
  if (sig && sig === data.sig) { postMessage({ sig, same: true }); return; }
  const out = {}; for (const w of ORDER) { const a = fly(w, false), b = fly(w, true), t = Math.min(a || 1e9, b || 1e9); if (t < 1e9) out[WORLDS[w].name] = +t.toFixed(2); }
  postMessage({ sig, t: out });
};
