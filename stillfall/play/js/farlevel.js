// What the Far Shore (far.js) and its server need to know about a level: a print of what is in it, a small picture list, and a guess at how hard it is.
// Plain numbers only. The server uses this very file (stillfall-backend), so after a change here run its npm run rules and deploy it again.
import { clean } from './levels.js';
import { lakeOf } from './sections.js';
// everything that changes how a level flies or looks, always written the same way, and never its name or its line. Two levels with the same print are the same level
export const print = (l) => { const { name, line, v, ...rest } = clean(l); return JSON.stringify(rest); };
// what each part is: 0 land, 1 water you stay on, 2 water you can go under, 4 space
export const kindOf = (q) => q.kind === 4 ? 4 : lakeOf(q) ? (q.under || q.kind === 3 ? 2 : 1) : q.kind === 1 ? 1 : 0;
const r9 = (v, m) => Math.round(Math.max(0, Math.min(1, v / m)) * 9);
// enough to draw it small without having the whole level: its parts, and a spread of the things in it
export function picOf(l) {
  const P = [{ ...l, at: 0 }, ...(l.sec || [])], K = (v) => Math.round(Math.max(0, Math.min(1, v / l.len)) * 1000);
  const T = l.things.filter((t) => t[2] < l.len).sort((a, b) => a[2] - b[2]), n = Math.min(26, T.length), pick = Array.from({ length: n }, (_, i) => T[Math.floor(i * T.length / n)]);
  return { s: l.seed, p: P.map((q) => [K(q.at), q.look, kindOf(q), q.day, q.sand, q.sky, q.sun, q.wcol, r9(q.land[0] + q.land[1] + q.land[2], 70), r9(q.land[3], 200), r9(q.land[4], 90), r9(q.storm, 1), r9(q.land[8], 60)]), t: pick.map((t) => [t[0], K(t[2]), Math.round(Math.min(99, t[3] / 5)), Math.round(t[4] * 10)]) };
}
// how much trouble there is for how far it is. 0 easy, 1 normal, 2 hard, 3 very hard. Only a guess, used until enough people have flown it
const HURT = { s: 1, r: 0.8, b: 1.6, w: 1.6, W: 6, T: 2.4, m: 1.2, f: 1, e: 1.1, i: 0.5, Q: 1.8, U: 1.6, Z: 1.2, v: 0.6 };
export function guess(l) { let d = 0; for (const t of l.things) d += (HURT[t[0]] || 0) * (0.6 + 0.4 * t[4]); d = d / Math.max(1.5, l.len / 1000) + l.fill.t * 5 + (l.eye ? 5 : 0); for (const q of [l, ...(l.sec || [])]) if (q.kind === 4) d += q.rk * 0.7; return d < 0.8 ? 0 : d < 2.6 ? 1 : d < 5.5 ? 2 : 3; }
// nobody can finish in less than this, however fast they are
export const LEAST = (len) => Math.round(len / 230 * 1000);
