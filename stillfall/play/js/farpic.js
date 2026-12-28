// The picture of a level. Its maker can take one inside it, with the maker's own camera, and the server draws it anew from its pixels (stillfall-backend). Without one:
// The levels that come with the game have their own. A level somebody posted gets the place most like it from a set: the same world, the same kind of ground, the same light, and the biggest thing in it.
import { SET, OWN } from './farshots.js';
import { API } from './farnet.js';
const HERE = new URL('../pics/', import.meta.url).href, n = (v, a, b, d) => { v = +v; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
// the biggest thing first
const BIG = [['T', 'wave'], ['U', 'hole'], ['OV', 'world'], ['L', 'titan'], ['NW', 'rower'], ['M', 'beast'], ['0123456789', 'ruin'], ['A', 'walker'], ['KG', 'deep']];
export function likest(pic) {
  const P = Array.isArray(pic?.p) && pic.p.length ? pic.p.slice(0, 8) : [[0, 0, 0, 2]], T = new Set((Array.isArray(pic?.t) ? pic.t : []).slice(0, 26).map((t) => String(t?.[0] ?? '')[0]));
  let part = P[0], long = -1; P.forEach((q, i) => { const w = n(P[i + 1]?.[0] ?? 1000, 0, 1000, 0) - n(q[0], 0, 1000, 0); if (w > long) { long = w; part = q; } });
  const look = n(part[1], 0, 10, 0), kind = n(part[2], 0, 4, 0), day = n(part[3], 0, 2, 2), tags = BIG.filter(([k]) => [...k].some((c) => T.has(c))).map(([, t]) => t), seed = n(pic?.s, 1, 9999, 1) + look * 31;
  let best = SET[0], top = -99; SET.forEach((q, i) => { const [, l, k, d, tag] = q, at = tags.indexOf(tag); const v = (l === look ? 5 : 0) + (k === kind ? 6 : kind && k && kind !== 4 && k !== 4 ? 2.5 : 0) + ((d === 1) === (day === 1) ? 1.5 : 0) + (at === 0 ? 2.5 : at > 0 ? 1.2 : tag === 'plain' && !tags.length ? 2 : 0) + ((seed * 7919 + i * 104729) % 97) / 97; if (v > top) { top = v; best = q; } });
  return best;
}
// c: a level as the list gives it, or { pic }. wide: it is shown large
export function picture(c, label = '', wide) {
  const own = c.house && OWN[c.code], q = own ? null : likest(c.pic), i = document.createElement('img'); i.alt = label; i.width = 960; i.height = 540; i.decoding = 'async'; if (!wide) i.loading = 'lazy'; i.style.background = own || q[5];
  if (own) { i.sizes = wide ? '(max-width:760px) 100vw, 62vw' : '(max-width:760px) 100vw, 46vw'; i.srcset = `${HERE + c.code}.webp 800w, ${HERE + c.code}-l.webp 1600w`; } const near = HERE + (own ? c.code : 'set/' + q?.[0]) + '.webp'; i.src = c.shot && /^[0-9a-f]{8}$/.test(c.shot) && API ? `${API}/level/${c.code}/pic?v=${c.shot}` : near; if (i.src !== near) i.onerror = () => { i.onerror = null; i.src = near; }; return i; // the one its maker took in it, when there is one
}
