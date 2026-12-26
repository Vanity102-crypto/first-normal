// Levels made in the level maker. A level is only a small list of numbers, so it fits in a file or in a link.
import { WORLDS, MADE } from './worlds.js';

// To put a level in the game: save it as a file in the maker, then paste what is in the file in here, with a comma after it
export const LEVELS = [
  {"v":1,"name":"Anaerobic","line":"It forgot its home at home. It has nowhere to go.","look":10,"day":2,"cloud":1.5,"storm":1,"sand":"#9ab1aa","sky":"#f8fdb4","sun":"#e0fbb6","land":[21,8,21,0,7,102,0,140,3],"len":1500,"high":0,"eye":0,"seed":1,"fill":{"r":0,"w":0,"a":0,"s":0,"t":0},"things":[["G",17,385,0,1,100],["G",57,227,0,1,100],["G",256,521,0,1,100],["G",246,345,0,1,100],["G",-106,255,0,1,100],["G",-303,629,0,1,100],["G",-330,445,0,1,100],["G",-352,107,0,1,100],["G",-155,176,0,1,100],["F",23,350,0,1,100],["F",-131,485,0,1,100],["F",49,484,0,1,100],["F",316,509,0,1,100],["F",-192,188,0,1,100],["K",-20,364,0,1,100],["K",125,416,0,1,100],["K",103,209,0,1,100],["K",-121,651,0,1,100],["K",16,674,0,1,100],["w",12,1055,0,1.5,100],["G",-7,1221,0,1,100],["G",25,424,0,1,100],["6",-98,1071,0,1,100],["6",206,741,0,1,100],["6",-315,381,0,1,100]]},
];

// everything you can put down. Letters are what gets written in the file, so do not change them
// name, colour of its dot on the map, how high it starts, highest, [smallest, normal, biggest], and what the last slider is called if it has one
export const KIT = {
  g: ['Ring', '#ffffff', 16, 400, [0.7, 1, 2.6]],
  u: ['Speed ring', '#ffffff', 40, 700, [0.7, 1.2, 2.6]],
  l: ['Rising wind', '#9fe8ff', 0, 0, [0.5, 1, 2.5], 'How high it goes'],
  t: ['Wind tunnel', '#9fe8ff', 20, 700, [0.4, 1, 3], 'How much it climbs'],
  n: ['Water node', '#9fe8ff', 0, 0, [0.7, 1, 2]],
  s: ['Spike', '#ff7a5c', 0, 0, [0.4, 1, 3.5]],
  r: ['Floating rock', '#ff7a5c', 24, 400, [0.5, 1.2, 5]],
  b: ['Burning light', '#ff7a5c', 0, 0, [0.6, 1, 2.6]],
  w: ['Giant worm', '#ff7a5c', 0, 0, [0.4, 1, 1.5]],
  A: ['Gate walker', '#ffd27a', 0, 0, [0.5, 1, 3], '', 'strider'], B: ['Sun loop', '#ffd27a', 0, 0, [0.5, 1, 4], '', 'grazer'], C: ['Shell', '#ffd27a', 0, 0, [0.5, 1, 5], '', 'puff'],
  D: ['Crystal stone', '#ffd27a', 0, 0, [0.5, 1, 5], '', 'ram'], E: ['Fire bowl', '#ffd27a', 0, 0, [0.5, 1, 4], '', 'crawler'], F: ['Boat flower', '#ffd27a', 0, 0, [0.5, 1, 4], '', 'turtle'],
  G: ['Rib runner', '#ffd27a', 0, 0, [0.5, 1, 4], '', 'serpent'], H: ['Little one', '#ffd27a', 0, 0, [0.6, 1, 6], '', 'pip'], I: ['Moon on legs', '#ffd27a', 0, 0, [0.5, 1, 4], '', 'moa'],
  J: ['Tower mover', '#ffd27a', 0, 0, [0.5, 1, 5], '', 'snail'], K: ['Lantern', '#ffd27a', 0, 0, [0.5, 1, 4], '', 'jelly'],
  L: ['Walking hill', '#ffd27a', 0, 0, [2.5, 6, 11], '', 'titan'], M: ['Street lamp', '#ffd27a', 0, 0, [2, 4.4, 9], '', 'longneck'], N: ['Rower', '#ffd27a', 0, 0, [1.5, 4.5, 9], '', 'skywhale'],
  0: ['Broken gate', '#b9b4cc', 0, 0, [0.3, 1, 5], 'Turn', 'ruin0'], 1: ['Triangle', '#b9b4cc', 0, 0, [0.3, 1, 5], 'Turn', 'ruin1'], 2: ['Hourglass', '#b9b4cc', 0, 0, [0.3, 1, 5], 'Turn', 'ruin2'], 3: ['Tower', '#b9b4cc', 0, 0, [0.3, 1, 5], 'Turn', 'ruin3'],
  4: ['Bowl', '#b9b4cc', 0, 0, [0.3, 1, 5], 'Turn', 'dish'], 5: ['Pillars', '#b9b4cc', 0, 0, [0.3, 1, 4], 'Turn', 'pillars'], 6: ['Ribs', '#b9b4cc', 0, 0, [0.3, 1, 4], 'Turn', 'ribs'], 7: ['Tree', '#b9b4cc', 0, 0, [0.3, 1, 4], 'Turn', 'tree'], 8: ['Cage', '#b9b4cc', 0, 0, [0.3, 1, 5], 'Turn', 'lattice'], 9: ['Rings', '#b9b4cc', 0, 0, [0.3, 1, 5], 'Turn', 'rings'],
};
export const GROUPS = [['Helps you', 'gultn'], ['Hurts you', 'srbw'], ['Alive', 'ABCDEFGHIJK'], ['Alive and huge', 'LMN'], ['Left behind', '0123456789']];
// the land: what the slider is called, the most it goes to, and which wave it is in terrain.js
export const LAND = [['Dunes', 40, 0], ['Hills', 60, 1], ['Long swells', 40, 2], ['Mountains', 260, 3], ['Flat tops', 110, 4], ['High sides', 280, 5], ['Deep drops', 140, 7], ['Moving waves', 62, 8]];
export const SHAPES = [['Dunes', [24, 24, 0, 0, 0, 95, 1, 70, 0]], ['Hills', [8, 48, 10, 0, 0, 80, 0.5, 60, 0]], ['Flat', [3, 5, 5, 0, 0, 30, 0, 20, 0]], ['Mountains', [7, 14, 0, 170, 0, 250, 0.3, 70, 0]], ['Flat tops', [6, 10, 0, 0, 55, 110, 0.5, 60, 0]], ['Big waves', [4, 6, 0, 0, 0, 70, 0, 50, 48]]];

const num = (v, a, b, d) => { v = +v; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }, hex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : '', words = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').slice(0, n);
export const fresh = () => ({ v: 1, name: 'My level', line: '', look: 0, day: 2, cloud: 1, storm: 0, sand: '', sky: '', sun: '', land: SHAPES[0][1].slice(), len: 5200, high: 0, eye: 0, seed: 1, fill: { r: 1, w: 1, a: 1, s: 1, t: 0 }, things: [] });
// anything that comes from a file or a link goes through here first, so nothing in it can be bigger, longer or stranger than the maker allows
export function clean(o) {
  if (!o || typeof o !== 'object') return null; const d = fresh(), f = o.fill || {}, L = Array.isArray(o.land) ? o.land : d.land, top = [40, 60, 40, 260, 110, 280, 1, 140, 62];
  return { v: 1, name: words(o.name, 22).trim() || 'No name', line: words(o.line, 70), look: Math.round(num(o.look, 0, 10, 0)), day: Math.round(num(o.day, 0, 2, 2)), cloud: num(o.cloud, 0, 2, 1), lay: Math.round(num(o.lay, 1, 5, 1)), rays: Math.round(num(o.rays, 0, 10, WORLDS[Math.round(num(o.look, 0, 10, 0))].rays || 0)), storm: num(o.storm, 0, 1, 0), sand: hex(o.sand), sky: hex(o.sky), sun: hex(o.sun), land: top.map((m, i) => num(L[i], 0, m, d.land[i])), len: Math.round(num(o.len, 1500, 20000, 5200)), high: o.high ? 1 : 0, eye: o.eye ? 1 : 0, seed: Math.round(num(o.seed, 1, 9999, 1)), fill: { r: f.r ? 1 : 0, w: f.w ? 1 : 0, a: f.a ? 1 : 0, s: f.s ? 1 : 0, t: num(f.t, 0, 1, 0) },
    things: (Array.isArray(o.things) ? o.things : []).filter((t) => Array.isArray(t) && KIT[t[0]] && Object.hasOwn(KIT, t[0])).slice(0, 500).map((t) => { const K = KIT[t[0]]; return [String(t[0]), Math.round(num(t[1], -600, 600, 0)), Math.round(num(t[2], 0, 20000, 0)), Math.round(num(t[3], 0, K[3], K[2])), +num(t[4], K[4][0], K[4][2], K[4][1]).toFixed(2), Math.round(num(t[5], 0, 300, 100))]; }) };
}
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// turn one into a world the rest of the game can read. It always lives in the same spare place at the end of the list
export function apply(l) {
  const b = WORLDS[l.look], T = l.fill.t, k = {};
  if (l.sand) { k.sand = l.sand; k.sand2 = mix(l.sand, '#241a34', 0.38); } if (l.sky) { k.zen = l.sky; k.mid = mix(l.sky, b.hor, 0.55); } if (l.sun) k.sunC = [l.sun, b.sunC[1]];
  const D = b.deck || [170, 80, 0.44, 0.9, mix(b.cloudC, '#ffffff', 0.45), b.hor, 0.04], w = { ...b, ...k, made: { fill: l.fill, things: l.things }, like: l.look, name: l.name, line: l.line, len: l.len, seed: l.seed, high: l.high || l.eye, land: l.land.slice(), boss: l.eye, sky: l.eye, red: null, chaos: l.storm > 0.5 ? 1 : 0, storm: l.storm * 0.7, flash: l.storm > 0.3 ? 1 : 0, flashC: b.flashC || ['#c8d4ff', 1.5], cloud: Math.min(0.95, (b.cloud || 0.12) * l.cloud + l.storm * 0.3), deck: l.eye ? [330, 120, Math.min(0.75, 0.5 * l.cloud), D[3], D[4], D[5], D[6]] : l.cloud > 0.05 ? [Math.max(D[0], l.land[3] * 0.6 + l.land[4] * 1.2 + 60), l.lay > 1 ? D[1] * 2.4 * l.lay : D[1], Math.min(0.8, D[2] * l.cloud), ...D.slice(3)] : null, lay: l.eye || l.cloud <= 0.05 ? 1 : l.lay, rays: l.rays,
    danger: T * 0.7, stones: T * 0.6, beams: T > 0.55 ? (T - 0.4) : 0, gates: Math.max(0.3, b.gates || 0), worm: null, herds: b.herds.length ? b.herds : WORLDS[0].herds, zoo: l.things.map((t) => KIT[t[0]][6]).filter(Boolean) };
  const late = { ...(b.late || {}), ...k }; w.late = l.day === 2 ? late : {}; if (l.day === 1) Object.assign(w, { ...late, cloud: w.cloud, deck: w.deck }); if (l.day === 2) { delete late.deck; delete late.cloud; } WORLDS[MADE] = w; return w;
}
// ---- a level as a link
const b64 = (u) => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const pipe = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
export async function toLink(l) { const u = new TextEncoder().encode(JSON.stringify(clean(l))); try { return 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))); } catch { return 'j' + b64(u); } }
export async function fromLink(s) { try { if (s.length > 60000) return null; let u = Uint8Array.from(atob(s.slice(1).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)); if (s[0] === 'z') u = await pipe(u, new DecompressionStream('deflate-raw')); if (u.length > 400000) return null; return clean(JSON.parse(new TextDecoder().decode(u))); } catch { return null; } }
