// Gold, silver and bronze for every main world, and what they and the fights unlock.
// The medal times come from the game's own autopilot (medalw.js): the better of its plain run and its boosting run is the mark.
// Bronze is a little slower than that, silver a little faster than plain, gold beats the boosting autopilot. Like Trackmania, where gold, silver and bronze sit at set steps over the author's own time.
import { WORLDS, CORE as ORDER } from './worlds.js'; // medals, ciphers and golds are the first eleven worlds'
import { BOSS, SHAPE } from './names.js';
export const MED = [['gold', 0.95], ['silver', 1.08], ['bronze', 1.25]], MNAME = ['', 'Bronze', 'Silver', 'Gold'];
// what the autopilot did when this was written, in case the worker cannot run (opened from a file, or an old browser)
const REF = { Amber: 62.2, Lull: 41.9, Tide: 59.3, Bloom: 57.0, Crown: 61.7, Cinder: 68.3, Shelf: 56.1, Hush: 65.1, Squall: 74.9, Horizon: 68.3, Vigil: 112.5 };
const KEY = 'stillfall-par';
export const clock = (t) => { const s = Math.ceil(t - 1e-6); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };

// the other shapes of the droplet, and how you earn each one. w and need: a medal in one world (1 bronze, 3 gold). won: a fight or a place. all: that medal everywhere
export const FORMS = [
  { id: 'drop', name: SHAPE.drop, rule: 'Yours from the start' },
  { id: 'crane', name: SHAPE.crane, rule: 'Any medal in Amber', w: 0, need: 1 },
  { id: 'crystal', name: SHAPE.crystal, rule: 'Gold in Hush', w: 4, need: 3 },
  { id: 'ember', name: SHAPE.ember, rule: 'Gold in Cinder', w: 3, need: 3 },
  { id: 'horn', name: SHAPE.horn, rule: `Put ${BOSS.wolf} to sleep, at the end of Cinder`, won: 'warden' },
  { id: 'gilt', name: SHAPE.gilt, rule: `Get past ${BOSS.eye}, the eye over Vigil`, won: 'vigil' },
  { id: 'wisp', name: SHAPE.wisp, rule: `Find what ${BOSS.wolf} was guarding`, won: 'soul' },
  { id: 'stars', name: SHAPE.stars, rule: 'Gold in every world', all: 3 },
  // the later ones (forms2.js), each earned a different way, from easy to very hard. st: a number feats.js keeps in save.st, and how much of it is needed
  { id: 'swift', name: SHAPE.swift, rule: 'Fly 150 km in all', st: 'km', need: 150, say: (v) => `${Math.floor(v)} of 150 km` },
  { id: 'moth', name: SHAPE.moth, rule: 'Bounce off 40 creatures in one run', st: 'bounce', need: 40, say: (v) => `Best run ${v} of 40` },
  { id: 'kite', name: SHAPE.kite, rule: 'Fly 3 minutes in endless', st: 'endless', need: 180, say: (v) => `Longest ${clock(v)} of 3:00` },
  { id: 'calf', name: SHAPE.calf, rule: 'Ride a Rower, the whale in the sky, for 25 seconds', st: 'ride', need: 25, say: (v) => `Longest ride ${Math.floor(v)} of 25 seconds` },
  { id: 'lantern', name: SHAPE.lantern, rule: 'Dive 850 m down in Fathom', st: 'deep', need: 850, say: (v) => `Deepest ${Math.floor(v)} of 850 m` },
  { id: 'blood', name: SHAPE.blood, rule: 'Gold in Shelf', w: 8, need: 3 },
  { id: 'orrery', name: SHAPE.orrery, rule: 'Roll through 10 rings in a row', st: 'rolls', need: 10, say: (v) => `Best ${v} of 10 in a row` },
  { id: 'obsidian', name: SHAPE.obsidian, rule: 'Finish a world without touching the ground', st: 'air', need: 1, say: (v, s) => `Best ${Math.floor((s.st?.airF || 0) * 100)}% of a world in the air` },
  { id: 'hound', name: SHAPE.hound, rule: `Beat ${BOSS.wolf} without being hit`, won: 'unhurt' },
  { id: 'cipher', name: SHAPE.cipher, rule: 'Find every cipher', cip: 1 }
];
// how many ciphers are found, in the main worlds
export const found = (s) => ORDER.reduce((n, w) => n + (s.cip?.[w] || []).filter(Boolean).length, 0);

export class Medals {
  constructor(save, store, changed) {
    this.save = save; this.store = store; this.changed = changed; save.md ||= {}; save.won ||= {}; save.seen ||= ['drop'];
    let c = null; try { c = JSON.parse(localStorage.getItem(KEY)); } catch { /* none kept */ } this.ref = { ...REF, ...(c?.t || {}) }; this.sig = c?.sig || '';
    this.fromBest();
    try { const w = new Worker(new URL('./medalw.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => { w.terminate(); if (data.same || !data.t) return; this.ref = { ...REF, ...data.t }; this._t = null; this.sig = data.sig; try { localStorage.setItem(KEY, JSON.stringify({ sig: data.sig, t: data.t })); } catch { /* fine */ } this.fromBest(); this.changed?.(); }; w.onerror = () => w.terminate(); setTimeout(() => w.postMessage({ sig: this.sig }), 4000); } catch { /* the table above will do */ }
  }
  // gold, silver, bronze in whole seconds for a world, or null if it has none
  times(w) { const c = this._t || (this._t = {}); if (w in c) return c[w]; const r = this.ref[WORLDS[w]?.name]; return (c[w] = r ? MED.map(([, k]) => Math.ceil(r * k)) : null); }
  of(w, t) { const m = this.times(w); if (!m || !(t > 0)) return 0; return t <= m[0] ? 3 : t <= m[1] ? 2 : t <= m[2] ? 1 : 0; }
  // a finished world. Gives back the medal and whether it is better than before
  award(w, t) { const m = this.of(w, t), was = this.save.md[w] || 0; if (m > was) { this.save.md[w] = m; this.store(); } return { m, up: m > was }; }
  // fastest times kept from before there were medals count too
  fromBest() { for (const w of ORDER) { const t = Math.min(this.save.wb?.[w] || 1e9, this.save.mt?.[w] || 1e9); if (t < 1e9) { const m = this.of(w, t); if (m > (this.save.md[w] || 0)) this.save.md[w] = m; } } }
  earn(k) { if (this.save.won[k]) return false; this.save.won[k] = 1; this.store(); return true; }
  got(f) { const s = this.save; if (f.st) return (s.st?.[f.st] || 0) >= f.need; if (f.cip) return found(s) >= ORDER.length * 3; if (f.won) return !!s.won[f.won]; if (f.all) return ORDER.every((w) => (s.md[w] || 0) >= f.all); return f.w == null || (s.md[f.w] || 0) >= f.need; }
  // how far along you are, in a few words, and as 0 to 1
  progress(f) {
    const s = this.save; if (this.got(f)) return ['', 1];
    if (f.all) { const n = ORDER.filter((w) => (s.md[w] || 0) >= f.all).length; return [`${n} of ${ORDER.length} golds`, n / ORDER.length]; }
    if (f.st) { const v = s.st?.[f.st] || 0; return [f.say(v, s), f.st === 'air' ? Math.min(0.97, s.st?.airF || 0) : Math.min(0.97, v / f.need)]; }
    if (f.cip) { const n = found(s), all = ORDER.length * 3; return [`${n} of ${all} ciphers`, n / all]; }
    if (f.won === 'unhurt') return [s.won.warden ? (s.st?.wolf != null ? `Fewest hits ${s.st.wolf}` : 'Not yet') : `Wake ${BOSS.wolf} first`, 0];
    if (f.won) return [f.won === 'soul' ? 'Somewhere past the worlds' : 'Not yet', 0];
    const m = this.times(f.w), aim = m ? m[3 - f.need] : 0, b = s.mt?.[f.w] ?? s.wb?.[f.w]; if (!m) return ['', 0];
    return b ? [`Best ${clock(b)}. ${MNAME[f.need]} is ${clock(aim)}`, Math.min(0.97, aim / b)] : [`${MNAME[f.need]} is ${clock(aim)}`, 0];
  }
  unlocked() { return FORMS.filter((f) => this.got(f)).map((f) => f.id); }
  fresh() { const s = this.save.seen; return this.unlocked().filter((k) => !s.includes(k)); }
  look() { this.save.seen = this.unlocked(); this.store(); }
}
