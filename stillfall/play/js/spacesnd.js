// What space sounds like. Vast and quiet: a low breath that never quite stops, a tone you feel under it, and every world you pass hums a little,
// lower the bigger it is. A black hole groans and climbs as you get near (so you hear it pulling before it has you), a star roars, and a cloud of gas rings like glass.
// Rocks crunch, the dust of a ring hisses, and the air of a world rushes past when you skim it. Everything goes through the game's own sound (audio.js) and its mix.
import { MIX } from './soundmix.js';
// how loud each one is against the rest of the game, in dB (soundmix.js says how these were set for everything else)
Object.assign(MIX, { sp_crunch: 2.0, sp_graze: 3.5, sp_ring: 6.0, sp_skim: 5.0, sp_fling: -2.0, sp_burn: 0.5, sp_tail: 4.5, sp_fall: 14.0 });
const ss = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export class SpaceSound {
  constructor() { this.ok = false; this.S = null; }
  init(S) {
    const a = S.a, g = (v, to) => { const n = a.createGain(); n.gain.value = v; n.connect(to); return n; }; this.S = S; this.ok = true; const out = this.out = g(0, S.fx);
    const tone = (f, v, to, type = 'sine') => { const o = a.createOscillator(), k = g(v, to); o.type = type; o.frequency.value = f; o.connect(k); o.start(); return o; };
    const noise = (type, f, q, rate, to) => { const s = a.createBufferSource(), fl = a.createBiquadFilter(), v = g(0, to); s.buffer = S.nb; s.loop = true; s.playbackRate.value = rate; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); fl.connect(v); s.start(0, Math.random() * 2); return [v, fl]; };
    // the vastness: a slow breath of noise, a fifth very low, and both into the hall
    this.amb = g(0, out); const hall = g(0.5, S.rev); this.amb.connect(hall); [this.wind, this.windF] = noise('bandpass', 380, 0.35, 0.4, this.amb); this.wind.gain.value = 0.5;
    this.pad = g(0, this.amb); tone(55, 0.5, this.pad); tone(82.6, 0.28, this.pad); tone(110.3, 0.08, this.pad, 'triangle');
    // a world close by hums, the black hole groans, the star roars, the gas rings
    this.hum = g(0, out); this.humO = tone(48, 0.7, this.hum); this.humO2 = tone(72, 0.25, this.hum);
    this.bh = g(0, out); this.bhO = tone(31, 0.8, this.bh, 'triangle'); [this.bhN, this.bhF] = noise('lowpass', 90, 0.9, 0.5, this.bh); this.bhN.gain.value = 0.6;
    [this.roar, this.roarF] = noise('lowpass', 320, 0.6, 0.6, out);
    this.glass = g(0, out); for (const [f, v] of [[1318.5, 0.25], [1975.5, 0.18], [2637, 0.1]]) { const o = tone(f, v, this.glass); o.detune.value = (Math.random() - 0.5) * 14; } this.glass.connect(S.rev);
    [this.rush, this.rushF] = noise('bandpass', 900, 0.8, 1.1, out);
  }
  set(n, v, k = 0.3) { n?.gain.setTargetAtTime(v, this.S.a.currentTime, k); }
  quiet() { if (!this.ok) return; for (const n of [this.out]) this.set(n, 0, 0.4); }
  // every frame: what is near, and how much space there is round you
  update(S, L, st, sp, dt, X) {
    if (!S?.a || !S.on || S.a.state !== 'running') return; if (!this.ok) this.init(S); const t = S.a.currentTime, p = st.p, live = !!p && p.s != null;
    this.set(this.out, 1, 0.5); this.set(this.amb, sp * 0.055, 1.2); this.set(this.pad, 0.5 + 0.2 * Math.sin(t * 0.07), 2); this.windF.frequency.setTargetAtTime(300 + 160 * Math.sin(t * 0.05) + 90 * Math.sin(t * 0.13), t, 1.5);
    let near = 0, big = 60, bh = 0, bhd = 1; if (live) for (const o of L.B) { const ds = o.s - p.s; if (ds > 900 || ds < -500) continue; const d = Math.hypot(o.x - p.x, o.y - p.y, ds);
      if (o.k === 'pl' && !o.far) { const k = ss(1 - (d - o.R) / (o.R * 3)); if (k > near) { near = k; big = o.R; } }
      else if (o.k === 'bh') { const k = ss(1 - d / (o.R * 40)); if (k > bh) { bh = k; bhd = d / (o.R * 40); } } }
    this.set(this.hum, near * 0.09, 0.4); const f = 70 - Math.min(40, big * 0.18); this.humO.frequency.setTargetAtTime(f, t, 0.5); this.humO2.frequency.setTargetAtTime(f * 1.5, t, 0.5);
    // the black hole climbs as you get near it, so you hear it before it has you
    this.set(this.bh, bh * bh * 0.32, 0.2); this.bhO.frequency.setTargetAtTime(28 + (1 - bhd) * 34, t, 0.25); this.bhF.frequency.setTargetAtTime(70 + (1 - bhd) * 260, t, 0.25);
    this.set(this.roar, L.heat * 0.22, 0.2); this.roarF.frequency.setTargetAtTime(220 + L.heat * 500, t, 0.3);
    this.set(this.glass, L.neb * 0.03, 0.8); this.set(this.rush, Math.max(L.skim * 0.12, L.tail * 0.1), 0.12); this.rushF.frequency.setTargetAtTime(600 + 1400 * Math.max(L.skim, L.tail), t, 0.2);
  }
  // one sound for one thing that happened
  ev(k, d) {
    const S = this.S; if (!S?.a || !S.on || S.a.state !== 'running') return; S.wrap('sp_' + k, d, () => { const t = S.a.currentTime + 0.01, r = Math.random();
      if (k === 'crunch') { const big = Math.min(1.6, 0.6 + (d.r || 3) / 8); S.knock(t, 95 / big, 0.22 * big, 0.35 * big, 900); S.hit(t, 0.2 * big, 420, 0.7, 0.25 * big, 'lowpass'); for (let i = 0; i < 6; i++) S.hit(t + 0.01 + Math.random() * 0.12, 0.05, 1600 + Math.random() * 2600, 3, 0.04); }
      else if (k === 'graze') { S.deep(t, 0.2, 70, 40, 0.6); S.breath(t, 0.08, 300, 900, 0.8, 0.12, 0.6); }
      else if (k === 'ring') { S.hit(t, 0.06, 5200, 0.8, 0.9, 'highpass', S.rev); for (let i = 0; i < 5; i++) S.osc('sine', 2400 + Math.random() * 2600, t + Math.random() * 0.5, 0.004, 0.35, 0.012, [S.fx, S.rev]); }
      else if (k === 'skim') S.breath(t, 0.1, 260, 1500, 1.4, 0.35, 0.7);
      else if (k === 'fling') { S.deep(t, 0.4, 36, 120, 1.6, 0.05); S.swell('sawtooth', 60, 240, t, 0.5, 1.8, 0.1, 200, 2600); S.hit(t, 0.2, 200, 0.6, 1.2, 'lowpass'); }
      else if (k === 'burn') { S.hit(t, 0.3, 700, 0.6, 0.9, 'bandpass'); for (let i = 0; i < 8; i++) S.hit(t + Math.random() * 0.5, 0.06, 1200 + Math.random() * 3000, 4, 0.05); }
      else if (k === 'tail') { S.breath(t, 0.08, 1200, 4200, 1.6, 0.2, 1.2, [S.fx, S.rev]); S.osc('sine', 1760 + r * 400, t, 0.3, 2.2, 0.012, [S.rev]); }
      else if (k === 'fall') { const o = S.osc('sine', 2800 + r * 900, t, 0.05, 0.9, 0.006, [S.rev]); o.frequency.exponentialRampToValueAtTime(1300 + r * 500, t + 0.85); }
    }); }
  fall() { this.ev('fall', null); }
}
