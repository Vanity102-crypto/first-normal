// The light, the sky and the ground's look in a level somebody makes: one table that says what every setting is called, how far it goes,
// where it sits in a world (worlds.js) and how it is read back. levels.js keeps a part's own settings in q.air, and in q.eve what they have become by the end of the level.
// Only what somebody changed is written down, so a level from before these settings keeps exactly the same print and look.
import { WORLDS } from './worlds.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), pc = (v) => Math.round(v * 100) + '%', x1 = (v) => v.toFixed(1) + 'x', deg = (v) => Math.round(v) + '\u00b0';
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const put = (a, i, v) => { const b = a.slice(); b[i] = v; return b; }, NOMOON = [0, 30, 0, '#e8ecff', 1.6];
const FOG0 = 0.00006, FOGK = 45; // haze goes up in even steps to the eye, from clear air to a wall of it
export const MOTES = ['Dust', 'Fireflies', 'Embers', 'Snow', 'Rain'], TUNES = ['Amber', 'Tide', 'Bloom', 'Cinder', 'Hush', 'Horizon', 'Lull', 'Crown', 'Shelf', 'Squall', 'Vigil'], RINGS = ['None', 'Thin', 'Wide', 'Steep'];
const RINGV = [[0, 1, 0, 0], [0.35, 0.86, 0.3, 1], [0.35, 0.8, 0.5, 1], [1.1, 0.8, 0.4, 1]];
// key: [group, name, smallest, biggest, step, read it from a world, what it changes in a world, how it reads]. A colour has no numbers
const C = (g, n, get, set) => [g, n, 0, 0, 'c', get, set];
export const SPEC = {
  az: ['sun', 'Where the sun is', -70, 70, 1, (w) => w.sun[0], (w, v) => ({ sun: put(w.sun, 0, v) }), (v) => Math.abs(v) < 4 ? 'Ahead' : `${Math.round(Math.abs(v))}\u00b0 ${v < 0 ? 'left' : 'right'}`],
  el: ['sun', 'How high it is', 2, 80, 1, (w) => w.sun[1], (w, v) => ({ sun: put(w.sun, 1, v) }), deg],
  pw: ['sun', 'Sunlight', 0, 6, 0.1, (w) => w.sunC[1], (w, v) => ({ sunC: put(w.sunC, 1, v) }), x1],
  sc: C('sun', 'Color of the sunlight', (w) => w.sunC[0], (w, v) => ({ sunC: put(w.sunC, 0, v) })),
  ds: ['sun', 'Size of the sun', 0, 8, 0.1, (w) => w.disc, (w, v) => ({ disc: v }), (v) => v ? x1(v) : 'Hidden'],
  gl: ['sun', 'Glow round it', 0, 2, 0.05, (w) => w.glow, (w, v) => ({ glow: v }), pc],
  ak: ['sun', 'Light in the shade', 0.2, 1.4, 0.02, (w) => w.amb[1], (w, v) => ({ amb: put(w.amb, 1, v) }), pc],
  am: C('sun', 'Color of the shade', (w) => w.amb[0], (w, v) => ({ amb: put(w.amb, 0, v) })),
  wa: ['sun', 'Warm or cold', -1, 1, 0.05, (w) => cl(((w.grade?.[0] ?? 1) - (w.grade?.[2] ?? 1)) / 0.16, -1, 1), (w, v) => ({ grade: [1 + 0.08 * v, 1, 1 - 0.08 * v] }), (v) => Math.abs(v) < 0.04 ? 'Even' : `${Math.round(Math.abs(v) * 100)}% ${v < 0 ? 'colder' : 'warmer'}`],
  ze: C('sky', 'High up', (w) => w.zen, (w, v) => ({ zen: v })), md: C('sky', 'Halfway', (w) => w.mid, (w, v) => ({ mid: v })), ho: C('sky', 'At the horizon', (w) => w.hor, (w, v) => ({ hor: v })),
  fg: ['haze', 'Haze', 0, 1, 0.01, (w) => cl(Math.log(w.fog / FOG0) / Math.log(FOGK), 0, 1), (w, v) => ({ fog: FOG0 * Math.pow(FOGK, v) }), pc],
  mi: ['haze', 'Low mist', 0, 1, 0.02, (w) => w.mist, (w, v) => ({ mist: v }), pc],
  cc: C('clouds', 'Color of the clouds', (w) => w.deck?.[4] || w.cloudC, (w, v) => ({ cloudC: mix(v, w.mid, 0.35), ...(w.deck ? { deck: put(w.deck, 4, v) } : {}) })),
  dh: ['clouds', 'How high they float', 60, 600, 5, (w) => w.deck?.[0] ?? 200, (w, v) => (w.deck ? { deck: put(w.deck, 0, v) } : {}), (v) => v + ' m'],
  sr: ['stars', 'Stars', 0, 2.5, 0.05, (w) => w.star, (w, v) => ({ star: v }), pc],
  nk: ['stars', 'Star clouds', 0, 1.4, 0.05, (w) => w.neb[2], (w, v) => ({ neb: put(w.neb, 2, v) }), pc],
  n1: C('stars', 'Their first color', (w) => w.neb[0], (w, v) => ({ neb: put(w.neb, 0, v) })), n2: C('stars', 'Their second color', (w) => w.neb[1], (w, v) => ({ neb: put(w.neb, 1, v) })),
  au: ['stars', 'Curtains of light', 0, 2, 0.05, (w) => w.aur, (w, v) => ({ aur: v }), pc],
  mo: ['moon', 'Size of the moon', 0, 0.22, 0.004, (w) => (w.moon || NOMOON)[2], (w, v) => ({ moon: put(w.moon || NOMOON, 2, v) }), (v) => v ? pc(v / 0.09) : 'None'],
  ma: ['moon', 'Where the moon is', -70, 70, 1, (w) => (w.moon || NOMOON)[0], (w, v) => ({ moon: put(w.moon || NOMOON, 0, v) }), deg], me: ['moon', 'How high the moon is', 2, 80, 1, (w) => (w.moon || NOMOON)[1], (w, v) => ({ moon: put(w.moon || NOMOON, 1, v) }), deg],
  mc: C('moon', 'Color of the moon', (w) => (w.moon || NOMOON)[3], (w, v) => ({ moon: put(w.moon || NOMOON, 3, v) })),
  ps: ['planet', 'Size of the planet', 0, 0.45, 0.005, (w) => w.planet[2], (w, v) => ({ planet: put(w.planet, 2, v) }), (v) => v ? pc(v / 0.2) : 'None'],
  pa: ['planet', 'Where the planet is', -70, 70, 1, (w) => w.planet[0], (w, v) => ({ planet: put(w.planet, 0, v) }), deg], pe: ['planet', 'How high the planet is', 2, 80, 1, (w) => w.planet[1], (w, v) => ({ planet: put(w.planet, 1, v) }), deg],
  p1: C('planet', 'Color of the planet', (w) => w.pl[1], (w, v) => ({ pl: [mix(v, '#ffffff', 0.55), v, mix(v, '#20104a', 0.45)] })),
  rg: ['planet', 'Its rings', 0, 3, 1, (w) => !w.ring[3] ? 0 : w.ring[0] > 0.9 ? 3 : w.ring[2] > 0.41 ? 2 : 1, (w, v) => ({ ring: RINGV[v] }), (v) => RINGS[v]],
  bh: ['planet', 'A black sun', 0, 1, 1, (w) => w.bh, (w, v) => ({ bh: v, bhd: 26 }), (v) => v ? 'On' : 'Off'],
  mk: ['motes', 'What drifts by', 0, 4, 1, (w) => w.air[2], (w, v) => ({ air: put(w.air, 2, v) }), (v) => MOTES[v]],
  mq: ['motes', 'How much of it', 0, 1.3, 0.05, (w) => w.air[1], (w, v) => ({ air: put(w.air, 1, v) }), pc],
  mh: C('motes', 'Its color', (w) => w.air[0], (w, v) => ({ air: put(w.air, 0, v) })),
  mu: ['music', 'Music', 0, 10, 1, (w) => w.mus ?? w.like ?? 0, (w, v) => ({ mus: v }), (v) => TUNES[v]],
  wi: ['music', 'Sound of the place', 0, 10, 1, (w) => w.amb1 ?? w.like ?? 0, (w, v) => ({ amb1: v }), (v) => TUNES[v]],
  vk: ['ground', 'Glowing veins', 0, 1.5, 0.05, (w) => w.veins[1], (w, v) => ({ veins: put(w.veins, 1, v) }), pc], vc: C('ground', 'Color of the veins', (w) => w.veins[0], (w, v) => ({ veins: put(w.veins, 0, v) })),
  lv: ['ground', 'Rivers of lava', 0, 1, 1, (w) => w.river || 0, (w, v) => ({ river: v }), (v) => v ? 'On' : 'Off'],
  ca: ['ground', 'Snow on the heights', 0, 1, 0.05, (w) => w.cap || 0, (w, v) => ({ cap: v }), pc], ic: ['ground', 'Bare ice', 0, 1, 0.05, (w) => w.ice || 0, (w, v) => ({ ice: v }), pc],
  sk: ['ground', 'Sparkle', 0, 3, 0.05, (w) => w.spark, (w, v) => ({ spark: v }), pc], bn: ['ground', 'Bands in the rock', 0, 1, 1, (w) => w.band || 0, (w, v) => ({ band: v }), (v) => v ? 'On' : 'Off'],
  gh: ['grass', 'Grass', 0, 1, 0.02, (w) => w.reed[0], (w, v) => ({ reed: put(w.reed, 0, v) }), pc], gt: ['grass', 'How tall it is', 0.5, 3, 0.05, (w) => w.reed[1], (w, v) => ({ reed: put(w.reed, 1, v) }), x1],
  gc: C('grass', 'Color at the root', (w) => w.reedC[0], (w, v) => ({ reedC: put(w.reedC, 0, v) })), gd: C('grass', 'Color at the tip', (w) => w.reedC[1], (w, v) => ({ reedC: put(w.reedC, 1, v) })),
  gg: ['grass', 'Glow', 0, 3, 0.05, (w) => w.reedC[2], (w, v) => ({ reedC: put(w.reedC, 2, v) }), pc], fw: ['grass', 'Flowers', 0, 0.3, 0.01, (w) => w.flowers || 0, (w, v) => ({ flowers: v }), (v) => pc(v / 0.3)],
  so: C('ground', 'Color of the ruins', (w) => w.stone, (w, v) => ({ stone: v })), em: C('ground', 'Glow of rings and lights', (w) => w.emis[0], (w, v) => ({ emis: put(w.emis, 0, v) })),
};
// a whole sky taken from one of the game's worlds. n is the world times two, and one more for the sky it turns into
const SKYF = ['sun', 'sunC', 'disc', 'glow', 'zen', 'mid', 'hor', 'amb', 'star', 'neb', 'aur', 'planet', 'pl', 'ring', 'bh', 'bhd', 'fog', 'mist', 'cloud', 'cloudC', 'deck', 'air', 'grade', 'moon', 'flashC'];
const TOPW = 21;
export const skyOf = (n) => { const W = WORLDS[n >> 1], S = n & 1 ? { ...W, ...(W.late || {}) } : W, o = {}; for (const k of SKYF) o[k] = S[k]; o.moon ||= NOMOON; return o; };
export function cleanAir(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null; const r = {}; let n = 0; const num = (v) => typeof v === 'number' && Number.isFinite(v) ? v : null;
  if (num(o.w) != null) { r.w = Math.round(cl(o.w, 0, TOPW)); n++; }
  for (const k in SPEC) { const S = SPEC[k], v = o[k]; if (v == null) continue; if (S[4] === 'c') { if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) { r[k] = v.toLowerCase(); n++; } continue; } if (num(v) == null) continue; r[k] = +(Math.round(cl(v, S[2], S[3]) / S[4]) * S[4]).toFixed(4); n++; }
  return n ? r : null;
}
// what a part's own settings change in the world w
export function tune(w, a) { const o = {}; if (!a) return o; const at = { ...w }; for (const k in SPEC) if (a[k] != null) { const c = SPEC[k][6](at, a[k]); Object.assign(at, c); Object.assign(o, c); } return o; }
export const EVE = [...SKYF.filter((k) => k !== 'bh' && k !== 'bhd'), 'veins', 'river', 'cap', 'ice', 'spark', 'reed', 'reedC', 'flowers', 'stone', 'emis', 'sand', 'sand2']; // what may be different by the end
// skies to pick from: a name and its settings. The first ones are made for this, WSKY below are the worlds' own
export const LOOKS = [
  ['Dawn', { w: 6 * 2, el: 5, az: 18, pw: 3.1, sc: '#ffb48a', ho: '#ffc9a4', md: '#a892c0', ze: '#2c4a92', am: '#7480c4', ak: 0.66, mi: 0.62, fg: 0.42, sr: 0.25, gl: 1.25 }],
  ['Noon', { w: 7 * 2 + 1, el: 58, az: -12, pw: 3.4, sc: '#fff4e2', gl: 0.4, ze: '#1c5cb4', md: '#6ea8e0', ho: '#e4eef4', am: '#7c9ce0', ak: 0.7, mi: 0.2, fg: 0.26 }],
  ['Golden hour', { w: 0, el: 9, az: 30, pw: 4.2, sc: '#ffa850', ho: '#ffcb88', gl: 1.3, mi: 0.34 }],
  ['Dusk', { w: 1, el: 4, az: -20, pw: 3.2, sc: '#ff7a58', ze: '#16205c', md: '#7c4a90', ho: '#ff8f78', am: '#5c5cbc', sr: 0.8, mi: 0.44 }],
  ['Moonlight', { w: 4 * 2 + 1, az: -14, el: 30, pw: 1.7, sc: '#b4c8ff', ds: 0, gl: 0.3, ze: '#050a22', md: '#142650', ho: '#38588c', am: '#4a62b0', ak: 0.62, cc: '#4c5e94', sr: 1.5, au: 0, mo: 0.075, ma: -14, me: 30, mc: '#dfe8ff', ps: 0, mi: 0.4, fg: 0.36 }],
  ['Northern lights', { w: 2 * 2 + 1, pw: 1.7, sc: '#a8f0e0', ze: '#030c1e', md: '#0c2a48', ho: '#1c6c74', au: 1.9, sr: 1.5, nk: 0.3, ps: 0.1 }],
  ['Blood moon', { w: 8 * 2 }],
  ['Thunder', { w: 9 * 2, pw: 1.5, ze: '#0c121c', md: '#2a3a46', ho: '#7c98a0', ak: 0.6 }],
  ['Black sun', { w: 5 * 2, bh: 1 }],
  ['Fire sky', { w: 3 * 2, pw: 3.4, sr: 0.3 }],
  ['Lost in fog', { w: 4 * 2, fg: 0.8, mi: 0.95, pw: 1.5, el: 34, gl: 0.5, ho: '#c4ccd8', md: '#a8b4c8', ze: '#7c8cac', sc: '#fff0e0', ak: 0.8, ps: 0 }],
  ['Violet dream', { w: 2 * 2, ze: '#1a0c40', md: '#5a2c86', ho: '#f08cb4', el: 14, az: -26, pw: 2.8, sc: '#ffb0d0', gl: 1.1, am: '#7a62cc', ak: 0.72, sr: 0.9, ps: 0.24, rg: 2, mk: 1, mq: 1 }],
];
export const WSKY = [0, 6, 1, 2, 3, 7, 8, 4, 9, 5, 10].flatMap((i) => [[WORLDS[i].name, { w: i * 2 }], [`${WORLDS[i].name}, late`, { w: i * 2 + 1 }]]);
// ready made changes along a level: what it starts as and what it ends as
const L = (n) => LOOKS.find((q) => q[0] === n)[1];
export const TURNS = [['Dawn to noon', L('Dawn'), L('Noon')], ['Noon to dusk', L('Golden hour'), L('Dusk')], ['Dusk to night', L('Dusk'), L('Moonlight')], ['Night to dawn', L('Northern lights'), L('Dawn')], ['Calm to storm', L('Noon'), L('Thunder')], ['Into the fire', L('Dusk'), L('Fire sky')]];
