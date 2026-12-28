// All sound is made here as you play. The music gains a layer with every clean landing you string together.
// How loud each thing is against the others lives in soundmix.js. It was measured offline, not set by ear (see the notes there).
import { MIX, LIFT, MUS } from './soundmix.js';
import { wolfSound } from './wolfsnd.js';
const hz = (m) => 440 * 2 ** ((m - 69) / 12), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), db = (x) => 10 ** (x / 20);
const MUSIC = [ // root, scale, chords (scale degrees), bpm, brightness
  { r: 50, sc: [0, 2, 4, 6, 7, 9, 11], ch: [[0, 2, 4, 6], [3, 5, 7, 9], [5, 7, 9, 11], [1, 4, 6, 8]], b: 84, c: 900 },
  { r: 45, sc: [0, 2, 3, 5, 7, 9, 10], ch: [[0, 4, 6, 9], [3, 5, 7, 11], [2, 4, 8, 9], [6, 8, 10, 12]], b: 76, c: 750 },
  { r: 47, sc: [0, 2, 3, 5, 7, 8, 11], ch: [[0, 2, 4, 8], [5, 7, 9, 11], [3, 5, 7, 9], [4, 6, 8, 11]], b: 92, c: 1100 },
  { r: 43, sc: [0, 1, 3, 5, 7, 8, 10], ch: [[0, 2, 4, 7], [1, 3, 5, 7], [0, 4, 7, 9], [5, 7, 8, 11]], b: 104, c: 620 },
  { r: 53, sc: [0, 2, 4, 6, 7, 9, 11], ch: [[0, 4, 8, 9], [4, 6, 8, 12], [2, 4, 6, 11], [5, 8, 9, 11]], b: 66, c: 1000 },
  { r: 48, sc: [0, 2, 3, 5, 7, 8, 10], ch: [[0, 4, 7, 9], [5, 7, 9, 11], [2, 6, 7, 9], [6, 8, 9, 13]], b: 96, c: 1200 },
  { r: 55, sc: [0, 2, 4, 5, 7, 9, 11], ch: [[0, 2, 4, 8], [3, 5, 7, 9], [5, 7, 9, 13], [4, 7, 8, 11]], b: 72, c: 950 },
  { r: 52, sc: [0, 2, 4, 6, 7, 9, 11], ch: [[0, 4, 7, 9], [1, 4, 6, 8], [5, 7, 9, 11], [4, 6, 8, 10]], b: 80, c: 1050 },
  { r: 45, sc: [0, 2, 4, 5, 7, 9, 10], ch: [[0, 2, 4, 6], [6, 8, 10, 11], [3, 5, 7, 9], [0, 4, 6, 9]], b: 88, c: 850 },
  { r: 41, sc: [0, 2, 3, 5, 7, 9, 10], ch: [[0, 4, 7, 8], [3, 5, 7, 11], [6, 8, 10, 13], [2, 4, 6, 8]], b: 100, c: 680 },
  { r: 50, sc: [0, 2, 4, 6, 7, 9, 11], ch: [[0, 4, 8, 11], [4, 8, 9, 13], [1, 5, 8, 11], [3, 7, 9, 12]], b: 58, c: 1300 },
];
// what each world sounds like when the music is not looking. [low rumble, its pitch, hiss, its pitch, how much the wind swings it, how often something calls, who]
const AIR = [[0.10, 180, 0.05, 1500, 1.0, 4, 'whistle'], [0.16, 260, 0.09, 900, 0.8, 5, 'glass'], [0.05, 140, 0.018, 5200, 0.3, 1.3, 'cricket'], [0.26, 80, 0.05, 1900, 0.6, 0.35, 'crackle'], [0.12, 240, 0.12, 1100, 1.5, 5, 'whistle'], [0.24, 60, 0.02, 700, 0.5, 6, 'moan'], [0.04, 220, 0.05, 3200, 0.9, 2.4, 'glass'], [0.10, 260, 0.11, 1300, 1.4, 5, 'whistle'], [0.07, 200, 0.05, 1700, 1.0, 5, 'glass'], [0.34, 150, 0.20, 2300, 1.3, 6, 'moan'], [0.14, 120, 0.07, 2100, 1.2, 4.5, 'choir']];
// the soul stage, like 14 (worlds.js SOUL): slow, low and dark, and the air is a faint choir far off
MUSIC[14] = { r: 46, sc: [0, 2, 3, 5, 7, 8, 10], ch: [[0, 4, 7, 9], [5, 7, 9, 12], [3, 5, 7, 10], [4, 6, 8, 11]], b: 52, c: 480 }; AIR[14] = [0.05, 70, 0.012, 900, 0.1, 9, 'choir'];
// places that borrow another world's look but sound like themselves, by name. The river of time: slow, wide and bright, glass far off.
// Fathom: down where the light gives out, the slowest and lowest of all (deepsnd.js adds the hum and the calls of the big ones)
MUSIC.River = { r: 52, sc: [0, 2, 4, 6, 7, 9, 11], ch: [[0, 4, 7, 11], [5, 9, 11, 14], [3, 7, 9, 13], [1, 4, 8, 11]], b: 60, c: 1500 }; AIR.River = [0.03, 110, 0.015, 2600, 0.2, 7, 'glass'];
MUSIC.Fathom = { r: 38, sc: [0, 2, 3, 5, 7, 8, 10], ch: [[0, 4, 7, 9], [5, 7, 9, 11], [3, 5, 7, 9], [6, 8, 10, 12]], b: 50, c: 420 };
MUSIC.Roost = { r: 40, sc: [0, 2, 3, 5, 7, 8, 10], ch: [[0, 4, 7, 9], [5, 7, 9, 12], [3, 5, 7, 11], [4, 6, 8, 11]], b: 52, c: 900 };
MUSIC.Mooring = { r: 41, sc: [0, 2, 3, 6, 7, 8, 11], ch: [[0, 4, 7, 9], [5, 7, 9, 12], [3, 5, 7, 11], [1, 4, 8, 11]], b: 46, c: 700 };
MUSIC.Ebb = { r: 38, sc: [0, 2, 3, 5, 7, 8, 10], ch: [[0, 4, 7, 11], [5, 7, 9, 12], [2, 4, 6, 9], [3, 6, 8, 10]], b: 54, c: 700 };
// the room each place is: [small room, big hall, how dark the tail is, how long before it answers]. Cinder is close and hard, Hush and Still go on for ever
const ROOM = [[0.25, 0.55, 5000, 0.03], [0.10, 0.70, 4200, 0.04], [0.20, 0.60, 6000, 0.03], [0.55, 0.35, 3200, 0.015], [0.10, 0.95, 3800, 0.05], [0.15, 0.70, 5500, 0.04], [0.30, 0.40, 6000, 0.02], [0.20, 0.75, 5000, 0.06], [0.45, 0.50, 5000, 0.03], [0.15, 0.55, 2800, 0.03], [0.10, 0.90, 4500, 0.05]];
ROOM[14] = [0.05, 1.15, 2600, 0.06]; ROOM.River = [0.10, 1.0, 7000, 0.05]; ROOM.Fathom = [0.30, 0.90, 1800, 0.02]; ROOM.Roost = [0.08, 1.0, 5200, 0.05]; ROOM.Mooring = [0.04, 1.15, 3000, 0.07]; ROOM.Ebb = [0.10, 1.05, 4200, 0.06];
// the end of the line: up to 0.8 of full scale passes untouched, past it the top is rounded off so nothing can ever clip
const CEIL = (() => { const n = 2049, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a < 0.8 ? a : 0.8 + 0.18 * Math.tanh((a - 0.8) / 0.18)); } return c; })();
// bends a low note so it rings a little at two and three times its pitch: a phone that cannot play the note still hears where it is
const WARM = (() => { const n = 1025, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = 0.6 * Math.tanh(4 * x) + 0.4 * x * x; } return c; })();
export class Sound {
  constructor() { this.vol = { music: 0.7, fx: 0.8 }; this._w = 0; this.flow = 0; this.on = false; this.step = 0; this.subK = 0; this.here = null; }
  get w() { return this._w; } set w(v) { this._w = v; this.room(); }
  get mk() { return this.here && MUSIC[this.here] ? this.here : this._w; } // whose music: a place's own, or the world it looks like
  start() {
    if (this.a) { this.a.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; let a; try { a = this.a = new A(); } catch { return; }
    const g = (v, to) => { const n = a.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }, f = (type, fr, q, to) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = fr; n.Q.value = q; if (to) n.connect(to); return n; };
    // a little glue that holds it together, then a limiter, then a soft ceiling. this.cmp is where everything comes in (deepsnd.js puts the water in front of it)
    const out = g(1, a.destination), clip = a.createWaveShaper(); clip.curve = CEIL; clip.connect(out);
    const lim = this.lim = a.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.15; lim.connect(clip);
    const cmp = this.cmp = a.createDynamicsCompressor(); cmp.threshold.value = -20; cmp.knee.value = 10; cmp.ratio.value = 2; cmp.attack.value = 0.015; cmp.release.value = 0.4; cmp.connect(lim);
    this.master = g(LIFT, cmp); this.mt = g(1, this.master); this.mus = g(this.vol.music, this.mt); this.fx = g(this.vol.fx, this.master);
    // warmth: the low end of the music and the sounds, bent a little so it has partials a small speaker can play
    const wl = f('lowpass', 150, 0.7), ws = a.createWaveShaper(), wh = f('highpass', 170, 0.6), wt = f('lowpass', 900, 0.5), wg = this.warm = g(0.22, this.master); ws.curve = WARM; wl.connect(ws); ws.connect(wh); wh.connect(wt); wt.connect(wg); this.mus.connect(wl); this.fx.connect(wl);
    // two rooms, a small one and a hall (the browser evens out how loud each is). Every place mixes its own, darker or brighter, sooner or later (see ROOM)
    const ir = (sec, dark, curve) => { const len = a.sampleRate * sec | 0, b = a.createBuffer(2, len, a.sampleRate); let e = 0; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < len; i++) { const t = i / len; l += ((Math.random() * 2 - 1) - l) * (0.8 - dark * t); d[i] = l * (1 - t) ** curve * Math.min(1, i / (a.sampleRate * 0.004)); } } return b; };
    this.rev = g(1); const pre = this.pre = a.createDelay(0.2); pre.delayTime.value = 0.03; this.rev.connect(pre); this.tone = f('lowpass', 5000, 0.5); pre.connect(this.tone); const cA = a.createConvolver(), cB = a.createConvolver(); cA.buffer = ir(1.2, 0.4, 4); cB.buffer = ir(4.2, 0.62, 2.6);
    this.rA = g(0, this.master); this.rB = g(0.8, this.master); this.tone.connect(cA); this.tone.connect(cB); cA.connect(this.rA); cB.connect(this.rB);
    const nb = this.nb = a.createBuffer(1, a.sampleRate * 3, a.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    // the air of the place goes through env, so it can be taken away (under the water there is no wind)
    this.env = g(1, this.fx); const two = a.createChannelMerger(2); two.connect(this.env);
    const wind = (c, at) => { const s = a.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = c ? 0.93 : 1; const q = f('bandpass', 400, 0.7), k = g(0); s.connect(q); q.connect(k); k.connect(two, 0, c); s.start(0, at); return [q, k]; };
    const [f1, k1] = wind(0, 0), [f1b, k1b] = wind(1, 1.4); this.wf = f1; this.wf2 = f1b; this.wg = k1.gain; this.wg2 = k1b.gain; // the wind, a little different in each ear
    const sn = a.createBufferSource(); sn.buffer = nb; sn.loop = true; sn.playbackRate.value = 0.7; const f2 = this.sf = f('highpass', 2600, 0.7); this.sg = g(0, this.env); sn.connect(f2); f2.connect(this.sg); sn.start();
    const lay = (type, fr, rate, pan) => { const s = a.createBufferSource(), q = f(type, fr, 0.6), v = g(0); let o = v, pn = null; if (a.createStereoPanner) { pn = a.createStereoPanner(); pn.pan.value = pan; v.connect(pn); o = pn; } o.connect(this.env); s.buffer = nb; s.loop = true; s.playbackRate.value = rate; s.connect(q); q.connect(v); s.start(0, Math.random() * 2); return [v, q, pn?.pan]; }; this.a1 = lay('lowpass', 180, 0.6, 0); this.a2 = lay('bandpass', 1500, 0.9, 0.3); this.callT = 3;
    this.padF = f('lowpass', 800, 0.4); const pg = g(0.5, this.mus); this.padF.connect(pg); const ps = g(0.55, this.rev); this.padF.connect(ps); this.musR = g(0.5 * this.vol.music, this.rev);
    this.room(true); this.next = a.currentTime + 0.1; this.step = 0; this.on = true; this.timer = setInterval(() => this.sched(), 60);
  }
  // the room of the place you are in
  room(now) { const a = this.a; if (!a || !this.rA) return; const R = (this.here && ROOM[this.here]) || ROOM[this._w] || ROOM[0], t = a.currentTime, k = now ? 0.01 : 1.5; this.rA.gain.setTargetAtTime(R[0], t, k); this.rB.gain.setTargetAtTime(R[1], t, k); this.tone.frequency.setTargetAtTime(R[2], t, k); this.pre.delayTime.setTargetAtTime(R[3], t, k); this.mt.gain.setTargetAtTime(db(MUS[this.mk] ?? 0), t, k); }
  // where you are, from main.js every frame: the place by name, and how far under the water the camera is (0 to 1)
  place(name) { if (name === this.here) return; this.here = name; this.room(); }
  sub(k) { if (!this.a || Math.abs(k - this.subK) < 0.01) return; this.subK = k; this.env.gain.setTargetAtTime(1 - 0.9 * k, this.a.currentTime, 0.15); }
  setVol(k, v) { this.vol[k] = v; if (!this.a) return; const t = this.a.currentTime; if (k === 'music') { this.mus.gain.setTargetAtTime(v, t, 0.05); this.musR.gain.setTargetAtTime(v * 0.5, t, 0.05); } else this.fx.gain.setTargetAtTime(v, t, 0.05); }
  note(d) { const m = MUSIC[this.mk], n = m.sc.length; return m.r + m.sc[((d % n) + n) % n] + 12 * Math.floor(d / n); }
  // every sound fades all the way down before it stops, so nothing clicks at the end
  osc(type, f, t, at, dur, v, to, det = 0) { const a = this.a, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(Math.max(1e-7, v * 0.001), t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.04); o.connect(g); (Array.isArray(to) ? to : [to]).forEach((x) => g.connect(x)); o.start(t); o.stop(t + dur + 0.05); return o; }
  pluck(m, t, v, to, dur = 1.3) { this.osc('sine', hz(m), t, 0.004, dur, v, to); this.osc('sine', hz(m) * 2.001, t, 0.003, dur * 0.45, v * 0.35, to); this.osc('triangle', hz(m) * 4, t, 0.002, 0.09, v * 0.16, to); }
  hit(t, v, f, q, dur, type = 'bandpass', to) { const a = this.a, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.nb; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.0025); g.gain.exponentialRampToValueAtTime(Math.max(1e-7, v * 0.001), t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.04); s.connect(fl); fl.connect(g); g.connect(to || this.fx); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05); return fl; }
  // a short knock a phone can play: a body that rings for a moment at f, and the edge of it
  knock(t, f, v, dur = 0.3, edge = 1600) { const k = this.osc('sine', f * 1.6, t, 0.003, dur, v, this.fx); k.frequency.exponentialRampToValueAtTime(f, t + dur * 0.4); this.osc('triangle', f * 2.03, t, 0.002, dur * 0.45, v * 0.3, this.fx); this.hit(t, v * 0.45, edge, 1.1, 0.07); }
  // a tone that grows to its loudest at t + at while it climbs from f0 to f1 and opens from lp0 to lp1, then dies away. A warning that peaks as the thing lands
  swell(type, f0, f1, t, at, dur, v, lp0, lp1, det = 0, to = [this.fx, this.rev]) { const a = this.a, o = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain(); o.type = type; o.detune.value = det; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + at); fl.type = 'lowpass'; fl.Q.value = 3; fl.frequency.setValueAtTime(lp0, t); fl.frequency.exponentialRampToValueAtTime(lp1, t + at); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.25, t + at * 0.5); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(Math.max(1e-7, v * 0.001), t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.04); o.connect(fl); fl.connect(g); to.forEach((x) => g.connect(x)); o.start(t); o.stop(t + dur + 0.05); return o; }
  // crackles that come faster and faster until t + T, like something about to go
  tick(t, T, n, v, f0 = 1800, f1 = 4200) { for (let i = 0; i < n; i++) { const u = 1 - (1 - i / n) ** 2; this.hit(t + u * T + Math.random() * 0.02, v * (0.4 + 0.6 * u), f0 + Math.random() * (f1 - f0), 7, 0.08); } }
  // how the four-bar line is played this time round. The same place and the same count always play the same, so it never sounds random, only less like a loop
  vary(c) { if (c % 8 === 0) return { rot: 0, reg: 0, rest: false, inv: false, top: 0 }; const m = this.mk, k = typeof m === 'number' ? m : m.charCodeAt(0) + 40; let h = (c * 7919 + k * 104729 + 12345) | 0; h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); h = (h ^ (h >>> 16)) >>> 0; return { rot: h & 3, reg: [0, 0, 7, -7][(h >> 2) & 3], rest: (h >> 4) % 4 === 0, inv: (c & 1) === 1, top: (h >> 7) & 3 }; } // every eighth time round it is played as written
  sched() {
    const a = this.a; if (this.over && a.state === 'running') { this.next = a.currentTime + 0.1; this.over(); return; } // a boss with music of its own (wolfmus.js)
    if (a.state !== 'running') { this.next = a.currentTime + 0.1; return; } if (this.next < a.currentTime - 0.5) this.next = a.currentTime + 0.05;
    while (this.next < a.currentTime + 0.25) {
      const m = MUSIC[this.mk], q = 60 / m.b / 4, t = this.next, s = this.step, bar = s >> 5, c = m.ch[bar % 4], F = this.flow, V = this.vary(bar >> 2);
      if (s % 32 === 0) { const L = q * 32; for (const [i, d] of c.entries()) { const n = this.note(d) + (i === 0 && V.inv ? 12 : 0); for (const dt of [-7, 6]) { const o = a.createOscillator(), g = a.createGain(); o.type = i % 2 ? 'sawtooth' : 'triangle'; o.frequency.value = hz(n); o.detune.value = dt + (Math.random() - 0.5) * 4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i % 2 ? 0.032 : 0.062, t + L * 0.4); g.gain.setValueAtTime(i % 2 ? 0.032 : 0.062, t + L * 0.8); g.gain.linearRampToValueAtTime(0, t + L * 1.35); o.connect(g); g.connect(this.padF); o.start(t); o.stop(t + L * 1.4); } } this.osc('sine', hz(this.note(c[0]) - 12), t, L * 0.3, L * 1.3, 0.10, this.mus); this.padF.frequency.setTargetAtTime(m.c * (0.65 + Math.min(F, 8) * 0.17), t, 1.2);
        if (F >= 6) this.osc('sine', hz(this.note(c[V.top]) + 24), t + L * 0.5, L * 0.3, L * 0.9, 0.012, [this.musR]); } // high up, a long note that only comes once you are flying well
      // the plucks. Now and then four quiet bars while you are still finding your feet, so there is room to breathe
      const dens = [0, 6, 12, 3, 9, 14, 5, 10]; const p = s % 16, pr = (p + V.rot * 4) % 16; if (!(V.rest && F < 2) && dens.slice(0, 2 + Math.min(6, F)).includes(pr)) { const k = c[(s * 5 + bar + V.rot) % 4] + 7 * (1 + ((s >> 2) % 2)) + V.reg; this.pluck(this.note(k), t, 0.045 + Math.min(F, 6) * 0.006, [this.mus, this.musR], 1.1); }
      if (F >= 3 && p % 8 === 0) { const o = this.osc('sine', 120, t, 0.003, 0.28, 0.32, this.mus); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); }
      if (F >= 4 && p % 8 === 4) this.hit(t, 0.05, 1900, 0.8, 0.16, 'bandpass', this.mus);
      if (F >= 5 && p % 2 === 0) this.hit(t, p % 4 ? 0.014 : 0.007, 7000, 0.8, 0.045, 'bandpass', this.mus);
      if (F >= 3 && [0, 3, 6, 10, 12].includes(p)) this.osc('triangle', hz(this.note(c[0]) - (p === 10 ? 0 : 12)), t, 0.006, 0.24, 0.12, this.mus);
      this.next += q; this.step++;
    }
  }
  wind(v, air, fall, ground, carve = 0, low = 0, hard = 0, run = 0) { if (!this.a) return; const t = this.a.currentTime, k = Math.min(1, v / 140), fr = 240 + k * 900 + (fall ? 500 : 0) - (air ? 0 : 60) + hard * 900 - low * 120 + run * 380, gn = 0.03 + k * k * 0.24 + (fall && air ? 0.09 : 0) + low * 0.12 + hard * 0.14 + run * 0.13; this.wf.frequency.setTargetAtTime(fr, t, 0.12); this.wf2.frequency.setTargetAtTime(fr * 1.07, t, 0.16); this.wg.setTargetAtTime(gn, t, 0.10); this.wg2.setTargetAtTime(gn, t, 0.13); this.sg.gain.setTargetAtTime(ground ? k * 0.06 + carve * 0.10 : low * (0.03 + hard * 0.09), t, 0.05); this.sf.frequency.setTargetAtTime(2900 - Math.min(1, carve) * 1500, t, 0.08); }
  // the place itself. gust is how hard the wind is blowing right now, near is how close you are to the ground
  air(w, dt, gust, near, rain = 0) {
    if (!this.a || this.a.state !== 'running') return; const t = this.a.currentTime, [l, lf, h, hf, sw, gap, who] = (this.here && AIR[this.here]) || AIR[w] || AIR[0], k = 0.45 + gust * sw * 0.6; this.a1[0].gain.setTargetAtTime(l * k, t, 0.4); this.a1[1].frequency.setTargetAtTime(lf * (0.8 + gust * 0.5), t, 0.4); this.a2[0].gain.setTargetAtTime((h + rain * 0.09) * k * (0.6 + near * 0.5), t, 0.3); this.a2[1].frequency.setTargetAtTime((rain ? 3000 : hf) * (0.8 + gust * 0.45), t, 0.3); this.a2[2]?.setTargetAtTime(Math.sin(t * 0.13) * 0.5, t, 0.8);
    this.callT -= dt; if (this.callT > 0) return; this.callT = gap * (0.4 + Math.random() * 1.3); if (this.subK < 0.5) this.wrap('c_' + who, null, () => this.call(who, t + 0.02, 0.5 + Math.random() * 0.5));
  }
  call(who, t, v) {
    const o = [this.rev], q = Math.random();
    if (who === 'glass') { const n = this.note(9 + (q * 6 | 0)); for (const [m, d] of [[0, 0], [7, 0.34], [14, 0.8]]) { const c = this.osc('sine', hz(n + 12 + m), t + d, 0.5, 2.6, 0.016 * v, o); c.frequency.linearRampToValueAtTime(hz(n + 12 + m) * (q > 0.5 ? 1.03 : 0.97), t + d + 2.4); } }
    else if (who === 'cricket') { const f = this.note(21 + (q * 5 | 0)); for (let i = 0; i < 5; i++) this.osc('sine', hz(f + 12), t + i * 0.07, 0.01, 0.09, 0.016 * v, o); }
    else if (who === 'crackle') { for (let i = 0; i < 4; i++) this.hit(t + Math.random() * 0.3, 0.10 * v, 1500 + Math.random() * 3000, 2, 0.03); if (q < 0.12) { const b = this.osc('sine', 70, t, 0.02, 1.1, 0.05 * v, this.fx); b.frequency.exponentialRampToValueAtTime(28, t + 0.9); } }
    else if (who === 'whistle') { const f = this.hit(t, 0.05 * v, 700 + q * 500, 14, 2.6, 'bandpass', this.rev); f.frequency.linearRampToValueAtTime(1100 + q * 700, t + 1.1); f.frequency.linearRampToValueAtTime(600, t + 2.5); }
    else if (who === 'moan') { const f = 70 + q * 50, c = this.osc('triangle', f, t, 1.1, 4.2, 0.10 * v, o); c.frequency.linearRampToValueAtTime(f * 1.7, t + 1.6); c.frequency.linearRampToValueAtTime(f * 0.8, t + 4); }
    else if (who === 'choir') { const n = this.note(7 + (q * 5 | 0)); for (const [m, d] of [[0, -6], [0, 7], [7, 3], [12, -4]]) this.osc('triangle', hz(n + m), t, 1.6, 6.5, 0.020 * v, [this.rev], d); }
  }
  // every sound goes out through a little bus of its own: its level from soundmix.js, the side it is on, and the far ones lose their top end
  wrap(key, d, f) {
    const a = this.a; if (!a) return f(); const F = this.fx, R = this.rev, gv = db(MIX[key] ?? 0), g = a.createGain(), r = a.createGain(); g.gain.value = gv; r.gain.value = gv; let o = g;
    const p = this.p, X = d && typeof d === 'object' ? d.x ?? d.bx : null; if (X != null && p && a.createStereoPanner) { const dx = X - p.x, ds = (d.s ?? d.bs ?? p.s) - p.s, dy = (d.y ?? p.y) - p.y, D = Math.hypot(dx, ds, dy) || 0, pn = a.createStereoPanner(); pn.pan.value = clamp(dx / Math.hypot(dx, ds, 40), -1, 1) * 0.75 || 0; o.connect(pn); o = pn;
      if (D > 160) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.value = clamp(20000 * Math.exp(-(D - 160) / 700), 700, 20000); o.connect(lp); o = lp; } }
    o.connect(F); r.connect(R); this.fx = g; this.rev = r; try { const x = f(); this.more(key, d); return x; } finally { this.fx = F; this.rev = R; setTimeout(() => { g.disconnect(); r.disconnect(); }, 16000); }
  }
  // a little more for sounds made elsewhere that a phone speaker would lose (the soul stage's are in soul.js): something in the middle of the range
  more(key, d) {
    if (!d || !key.startsWith('s_') || !this.a) return; const t = this.a.currentTime + 0.01, p = this.p || { x: 0, s: 0 }, D = d.d ?? Math.hypot((d.x ?? p.x) - p.x, (d.s ?? p.s) - p.s), v = clamp(1 - D / 700, 0.05, 1);
    if (key === 's_step') { const w = clamp(1 - D / 4200, 0, 1) ** 1.4, at = t + D / 1400; this.knock(at, 70, 0.3 * w, 0.6, 700); this.hit(at, 0.25 * w, 380, 0.7, 1.2, 'bandpass', this.rev); }
    else if (key === 's_gong') { for (const [m, g] of [[2.4, 0.09], [3.9, 0.05], [5.6, 0.025]]) this.osc('sine', 96 * m, t, 0.004, 2.2 / m * 2, g * (d.k ?? 1) * v, [this.fx, this.rev]); }
    else if (key === 's_moan') this.breath(t, 0.05 * v, 500, 900, 2.2, 0.5, 3, [this.rev]);
    else if (key === 's_slam') this.knock(t, 110, 0.25 * v, 0.5, 1200);
  }
  near(k, d) { if (!this.a || this.a.state !== 'running') return; this.wrap('n_' + k, d, () => { const t = this.a.currentTime + 0.01, v = Math.max(0.15, 1 - (d.d ?? 200) / 700);
    if (k === 'spout') { this.hit(t, 0.10, 900, 0.5, 1.3); this.breath(t, 0.05, 500, 1600, 1.2, 0.2, 0.8); } else if (k === 'lava') { this.hit(t, 0.16, 260, 0.5, 2.0, 'lowpass'); for (let i = 0; i < 5; i++) this.hit(t + Math.random() * 1.2, 0.05, 900 + Math.random() * 1400, 4, 0.05); } else if (k === 'impact') { this.hit(t, 0.5 * v, 150, 0.4, 1.8, 'lowpass'); const b = this.osc('sine', 80, t, 0.004, 0.9, 0.4 * v, this.fx); b.frequency.exponentialRampToValueAtTime(26, t + 0.6); this.knock(t, 110, 0.12 * v, 0.4); } else if (k === 'rumble') { this.hit(t, 0.20, 160, 0.4, 2.4, 'lowpass'); this.tick(t, 1.6, 8, 0.04, 700, 1800); } else if (k === 'devil') { const f = this.hit(t, 0.35, 300, 0.9, 1.4); f.frequency.exponentialRampToValueAtTime(2400, t + 0.8); } }); }
  hush() { if (!this.a) return; const t = this.a.currentTime; this.a1[0].gain.setTargetAtTime(0.02, t, 0.4); this.a2[0].gain.setTargetAtTime(0.008, t, 0.4); this.wg.setTargetAtTime(0.02, t, 0.3); this.wg2.setTargetAtTime(0.02, t, 0.3); this.sg.gain.setTargetAtTime(0, t, 0.1); }
  // air that swells and goes. f0 to f1 is where it opens up to
  breath(t, v, f0, f1, dur, rise = 0.3, q = 0.5, to = [this.fx, this.rev]) { const a = this.a, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.nb; s.loop = true; fl.type = 'bandpass'; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur * rise); fl.frequency.exponentialRampToValueAtTime(Math.max(60, f0 * 0.8), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * rise); g.gain.exponentialRampToValueAtTime(Math.max(1e-7, v * 0.001), t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.04); s.connect(fl); fl.connect(g); to.forEach((x) => g.connect(x)); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05); }
  // a few long notes that come up out of the reverb, in tune with whatever is playing
  glow(t, notes, v, dur, rise = 0.25, gap = 0.06) { notes.forEach((k, i) => { const f = hz(this.note(k)); this.osc('sine', f, t + i * gap, dur * rise, dur, v, [this.rev]); this.osc('sine', f, t + i * gap, dur * rise * 1.4, dur * 0.9, v * 0.6, [this.rev], 8); }); }
  // something low that you feel more than hear
  deep(t, v, f0, f1, dur, rise = 0.03) { const k = this.osc('sine', f0, t, rise, dur, v, this.fx); k.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7); }
  // a foot the size of a house. d is how far off, pan is which side
  foot(d, pan, big) {
    if (!this.a || this.a.state !== 'running') return; this.wrap('foot', null, () => { const a = this.a, t = a.currentTime + 0.01 + Math.min(0.9, d / 700), v = big * Math.max(0, 1 - d / 950) ** 1.7; if (v < 0.01) return; let out = this.fx; if (a.createStereoPanner) { out = a.createStereoPanner(); out.pan.value = pan * 0.7; out.connect(this.fx); out.connect(this.rev); setTimeout(() => out.disconnect(), 5000); }
      const k = this.osc('sine', 54, t, 0.012, 1.5, 0.75 * v, out); k.frequency.exponentialRampToValueAtTime(23, t + 0.8); this.hit(t, 0.55 * v, 130 + 160 * v, 0.4, 1.1, 'lowpass', out); this.hit(t + 0.07, 0.16 * v * v, 1500, 0.4, 0.9, 'bandpass', out); const b = this.osc('sine', 150, t, 0.004, 0.35, 0.20 * v, out); b.frequency.exponentialRampToValueAtTime(70, t + 0.3); this.hit(t, 0.12 * v, 420, 0.7, 0.6, 'bandpass', out); });
  }
  // iron that rings. f: the lowest partial, v: how loud, dur: how long it hangs
  clang(t, f, v, dur = 2.6) { for (const [m, g, k] of [[1, 1, 1], [2.76, 0.6, 0.7], [5.4, 0.35, 0.45], [8.93, 0.2, 0.3], [1.5, 0.3, 0.8]]) this.osc('sine', f * m, t, 0.002, dur * k, v * g, [this.fx, this.rev], (Math.random() - 0.5) * 14); this.hit(t, v * 1.6, 2400, 0.7, 0.25); this.hit(t, v * 1.2, 300, 0.5, 0.6, 'lowpass'); }
  // a bell the size of a house
  bell(t, f, v, dur = 7) { for (const [m, g] of [[0.5, 0.8], [1, 1], [1.19, 0.5], [1.5, 0.45], [2, 0.4], [2.52, 0.25], [3.01, 0.18]]) this.osc('sine', f * m, t, 0.004, dur * (1.1 - m * 0.18), v * g, [this.fx, this.rev], (Math.random() - 0.5) * 6); this.deep(t, v * 2.2, f * 0.5, f * 0.32, dur * 0.4, 0.01); }
  // the warden of Cinder. Low and heavy, more felt than heard, but every attack has a sound of its own that starts before it lands and peaks as it does.
  // The fire is a growl climbing his horns and then a whistle coming at you, the flood is the iron bell and a rush of water that grows,
  // the lunge is a long rising snarl. Each has something in the middle of the range too, so a phone speaker still gives it away
  ward(n, d, t) {
    if (wolfSound(this, n, d, t)) return; // the wolf of Cinder has his own (wolfsnd.js)
    const near = d.s != null && this.at != null ? Math.max(0.3, 1 - Math.abs(d.s - this.at) / 1600) : 0.8;
    if (n === 'wd_wake') { this.breath(t, 0.16, 70, 190, 4.2, 0.5, 2.2); this.deep(t, 0.32, 34, 27, 4.4, 0.6); this.osc('sawtooth', 41, t + 0.3, 1.4, 3.6, 0.025, [this.fx, this.rev]); this.swell('sawtooth', 44, 38, t + 0.4, 2.2, 4.2, 0.09, 220, 900); this.breath(t + 0.5, 0.05, 300, 900, 3.6, 0.5, 2); }
    else if (n === 'wd_lock') { this.clang(t, 62, 0.075 * near, 3.4); this.deep(t, 0.55 * near, 70, 24, 1.8, 0.004); this.hit(t + 0.05, 0.25 * near, 160, 0.4, 2.6, 'lowpass'); this.knock(t, 140, 0.3 * near, 0.5); this.hit(t, 0.2 * near, 900, 0.8, 0.5); }
    else if (n === 'wd_eye') { this.glow(t, [[0, 4, 7][d.i ?? 0] - 7], 0.03, 2.6, 0.2); this.breath(t, 0.05, 900, 2200, 1.2, 0.15, 3); this.osc('sine', hz(this.note([0, 4, 7][d.i ?? 0] + 7)), t, 0.01, 1.4, 0.02, [this.fx, this.rev]); }
    else if (n === 'wd_leap') { for (let i = 0; i < 12; i++) this.hit(t + i * 0.07 + Math.random() * 0.03, 0.05, 2200 + Math.random() * 2600, 9, 0.12); this.breath(t, 0.26, 140, 900, 1.6, 0.4, 0.6); this.deep(t + 1.1, 0.4, 60, 26, 1.4, 0.01); this.knock(t + 1.15, 110, 0.16, 0.5); }
    else if (n === 'wd_charge') { const T = d.T || 1.6; this.breath(t, 0.20, 110, 1100, T + 0.6, 0.86, 0.9); this.deep(t, 0.26, 36, 72, T + 0.5, 0.85); this.osc('sawtooth', 55, t, T * 0.9, T + 0.5, 0.018, [this.fx, this.rev]).frequency.exponentialRampToValueAtTime(110, t + T);
      for (const det of [-11, 11]) this.swell('sawtooth', 62, 124, t, T + 0.4, T + 0.9, 0.05, 260, 1900, det); this.tick(t, T + 0.4, 14, 0.035); }
    else if (n === 'wd_fire') { const F = d.T || 1.45; this.breath(t, 0.30, 1500, 180, 1.6, 0.04, 0.5); this.deep(t, 0.30, 80, 40, 0.9, 0.01); this.knock(t, 150, 0.14, 0.35, 1100);
      this.swell('triangle', 420, 1180, t + 0.15, F - 0.1, F + 0.05, 0.035, 2400, 5000); this.breath(t + 0.15, 0.11, 500, 2600, F, 0.97, 1.6); } // the whistle of it coming at you, loudest as it lands
    else if (n === 'wd_boom') { const v = Math.max(0.15, 1 - (d.d || 0) / 900); this.deep(t, 0.6 * v, 82, 24, 1.8, 0.005); this.hit(t, 0.35 * v, 520, 0.4, 1.4, 'lowpass'); this.breath(t, 0.16 * v, 1600, 260, 1.4, 0.02, 0.6); this.knock(t, 120, 0.35 * v, 0.5, 1300); this.hit(t, 0.3 * v, 800, 0.7, 0.6); this.tick(t + 0.05, 0.5, 8, 0.07 * v, 900, 2600); }
    else if (n === 'wd_warn') { for (let i = 0; i < 4; i++) { this.clang(t + i * 0.32, 150 + i * 5, 0.06, 1.1); this.osc('triangle', (150 + i * 5) * 2.76, t + i * 0.32, 0.003, 0.9, 0.035, [this.fx, this.rev]); } this.hit(t, 0.16, 220, 0.5, 2, 'lowpass'); this.deep(t, 0.24, 34, 58, 1.8, 0.9); this.breath(t + 0.3, 0.07, 250, 1100, 1.6, 0.9, 0.7); }
    else if (n === 'wd_bars') { this.clang(t, 74, 0.07, 2.8); this.deep(t, 0.4, 64, 26, 1.4, 0.004); this.knock(t, 180, 0.32, 0.45, 1400); this.hit(t, 0.18, 900, 0.8, 0.5); }
    else if (n === 'wd_pour') { this.hit(t, 0.24, 140, 0.5, 4.2, 'lowpass'); this.breath(t, 0.16, 300, 900, 3.6, 0.3, 0.6); this.breath(t + 0.3, 0.10, 400, 1500, 3.2, 0.85, 0.7); }
    else if (n === 'wd_flood') { this.hit(t, 0.32, 110, 0.4, 5, 'lowpass'); this.deep(t, 0.34, 30, 44, 4.6, 0.6); for (let i = 0; i < 10; i++) this.hit(t + Math.random() * 3, 0.06, 1400 + Math.random() * 3000, 2, 0.04); this.breath(t, 0.22, 300, 1300, 2.6, 0.8, 0.6); this.breath(t + 0.2, 0.08, 1200, 3200, 2.4, 0.8, 1.2); }
    else if (n === 'wd_wave') { this.breath(t, d.near ? 0.34 : 0.14, 200, 1300, 1.3, 0.2, 0.6); this.hit(t, d.near ? 0.3 : 0.12, 180, 0.5, 1.6, 'lowpass'); }
    else if (n === 'wd_rear') { const W = d.W || 1.45; for (let i = 0; i < 16; i++) this.hit(t + i * 0.08 + Math.random() * 0.04, 0.045, 2000 + Math.random() * 2500, 8, 0.1); this.breath(t, 0.14, 80, 260, 1.6, 0.8, 2); this.deep(t, 0.24, 32, 44, 1.7, 0.8);
      for (const det of [-14, 9]) this.swell('sawtooth', 46, 70, t, W, W + 0.35, 0.07, 220, 1500, det); this.breath(t, 0.10, 400, 1800, W + 0.1, 0.95, 1.4); } // a snarl that rises until he comes
    else if (n === 'wd_lunge') { this.breath(t, 0.42, 220, 1800, 1.0, 0.3, 0.5); this.deep(t, 0.4, 50, 30, 1.0, 0.05); this.swell('sawtooth', 72, 52, t, 0.12, 0.8, 0.06, 1500, 500); }
    else if (n === 'wd_snap') { this.clang(t, 120, 0.04, 1.2); for (let i = 0; i < 8; i++) this.hit(t + i * 0.05, 0.05, 2600 + Math.random() * 2000, 8, 0.1); this.deep(t, d.hit ? 0.5 : 0.3, 70, 28, 1.2, 0.004); this.knock(t, 220, 0.18, 0.25, 2200); }
    else if (n === 'wd_hit') { this.bell(t, [49, 44, 41][Math.min(2, (d.n || 1) - 1)], 0.08, 8); this.deep(t, 0.6, 70, 20, 2.6, 0.004); this.hit(t, 0.5, 260, 0.4, 2.2, 'lowpass'); this.breath(t, 0.3, 2400, 200, 2.4, 0.02, 0.5); this.glow(t + 0.2, [0, 7, 11], 0.03, 4, 0.1, 0.12); this.bell(t, 196, 0.035, 5); }
    else if (n === 'wd_sleep') { this.bell(t, 36.7, 0.1, 11); this.bell(t + 1.4, 55, 0.05, 9); this.bell(t + 1.4, 220, 0.02, 8); this.glow(t + 1.2, [-7, 0, 4, 7], 0.03, 8, 0.4, 0.5); this.breath(t, 0.16, 300, 70, 6, 0.1, 1.2); }
    else if (n === 'wd_roar') { this.breath(t, 0.32, 150, 900, 2.1, 0.22, 0.8); this.deep(t, 0.42, 52, 30, 2.3, 0.12); const o = this.osc('sawtooth', 58, t, 0.25, 2.0, 0.028, [this.fx, this.rev]); o.frequency.setValueAtTime(58, t); o.frequency.linearRampToValueAtTime(74, t + 0.5); o.frequency.exponentialRampToValueAtTime(40, t + 2); } // the heads he has left roar when you have hurt him
    else if (n === 'wd_open') { this.breath(t, 0.14, 240, 520, 3.2, 0.5, 5); for (let i = 0; i < 18; i++) this.hit(t + i * 0.16 + Math.random() * 0.05, 0.035, 1800 + Math.random() * 1800, 8, 0.1); this.clang(t + 2.9, 82, 0.04, 2.4); }
    else { this.clang(t, 110, 0.04, 1.4); this.deep(t, 0.3, 60, 30, 1.2, 0.01); } // anything new he learns still makes a sound
  }
  ev(n, d) {
    if (!this.a || this.a.state !== 'running') return; const t = this.a.currentTime + 0.005, o = d && typeof d === 'object' ? d : null;
    const key = n === 'jet' && o?.sup ? 'jet_sup' : n === 'twist' && o?.k ? 'whirl' : n === 'bounce' && o?.big ? 'bounce_big' : n === 'clean' && o?.perfect ? 'clean_perfect' : n;
    this.wrap(key, o, () => this.ev1(n, d, t));
  }
  ev1(n, d, t) {
    if (n.startsWith('wd')) { this.ward(n, d || {}, t); return; }
    if (n === 'jet' && d.sup) { this.breath(t, 0.34, 160, 1500, 3.6, 0.22, 0.4); this.deep(t, 0.42, 40, 62, 2.6, 0.18); this.glow(t + 0.1, [0, 4, 7, 11, 14], 0.045, 4.5, 0.22, 0.05); }
    else if (n === 'jet') { const k = d.k; this.breath(t, 0.07 + 0.15 * k, 170, 520 + 620 * k, 1.1 + 1.1 * k, 0.24, 0.45); this.deep(t, 0.10 + 0.14 * k, 46, 66, 1.0 + 0.6 * k, 0.10); if (k > 0.6) this.glow(t + 0.05, [0, 7], 0.022, 2.4, 0.3); }
    else if (n === 'split') { const v = d.v; if (d.wet) { this.breath(t, 0.10 * v, 300, 1300, 1.5, 0.12, 0.35); this.breath(t + 0.05, 0.07 * v, 160, 380, 1.9, 0.2, 0.3); } else { this.breath(t, 0.09 * v, 190, 620, 1.3, 0.12, 0.35); this.deep(t, 0.07 * v, 44, 58, 0.9, 0.08); } }
    else if (n === 'violet') this.glow(t, [0, 4, 9], 0.034, 4.2, 0.35, 0.18);
    else if (n === 'full') this.glow(t, [7], 0.022, 2.4, 0.3);
    else if (n === 'latch') { this.breath(t, 0.10, 200, 420, 0.9, 0.2); this.glow(t, [0, 4], 0.034, 2.8, 0.25, 0.12); }
    else if (n === 'nudge') { this.hit(t, 0.08, 240, 0.5, 0.35, 'lowpass'); this.knock(t, 170, 0.05, 0.18); }
    else if (n === 'worm') { this.hit(t, 0.45, 90, 0.5, 5, 'lowpass'); const k = this.osc('sine', 34, t, 1.2, 5.5, 0.4, this.fx); k.frequency.linearRampToValueAtTime(52, t + 3.5); this.breath(t, 0.06, 200, 600, 5, 0.6, 0.8); }
    else if (n === 'wormup' || n === 'wormdown') { this.hit(t, 0.5, 240, 0.4, 3.6, 'lowpass'); const k = this.osc('triangle', 48, t, 0.35, 3.6, 0.22, [this.fx, this.rev]); k.frequency.linearRampToValueAtTime(d.sea ? 104 : 78, t + 1.1); k.frequency.linearRampToValueAtTime(30, t + 3.4); this.tick(t, 1.0, 10, 0.05, 700, 2200); }
    else if (n === 'bounce') { const big = d.big ? 1 : 0; this.deep(t, big ? 0.34 : 0.22, big ? 58 : 88, big ? 88 : 132, big ? 0.9 : 0.5, 0.02); this.breath(t, 0.07, 260, 600, 0.7, 0.15); this.glow(t + 0.03, [big ? 0 : 4 + ((d.ph || 0) | 0) % 4], 0.028, 1.7, 0.12); this.knock(t, big ? 150 : 210, big ? 0.12 : 0.09, big ? 0.4 : 0.28); }
    else if (n === 'clean') { this.hit(t, d.perfect ? 0.14 : 0.10, 420, 0.5, 0.9, 'lowpass'); this.deep(t, 0.20, 72, 42, 0.6); this.glow(t + 0.02, d.perfect ? [0, 4, 11] : [0, 4], d.perfect ? 0.036 : 0.022, d.perfect ? 3.2 : 2.0, 0.16, 0.09); this.knock(t, 160, 0.10, 0.3, 1200); }
    else if (n === 'land') { this.hit(t, 0.09, 360, 0.5, 0.45, 'lowpass'); this.knock(t, 130, 0.12, 0.25, 1100); this.hit(t, 0.03, 1400, 0.6, 0.25); }
    else if (n === 'thud') { this.deep(t, 0.40, 70, 30, 0.7, 0.006); this.hit(t, 0.20, 240, 0.5, 0.7, 'lowpass'); this.knock(t, 120, 0.22, 0.35, 1200); }
    else if (n === 'gate' || n === 'node') { this.breath(t, 0.13, 260, 1200, 1.9, 0.3); this.glow(t, [0, 4, 9], 0.032, 3.4, 0.22, 0.10); }
    else if (n === 'tunnel') { this.breath(t, 0.28, 200, 1700, 3.2, 0.4, 0.7); this.deep(t, 0.22, 38, 74, 2.8, 0.5); }
    else if (n === 'stream') { const f = d?.V > 140 ? 1.5 : 1; this.breath(t, 0.15, 180 * f, 900 * f, 2.4, 0.4, 0.8); this.deep(t, 0.09, 46 * f, 88 * f, 1.8, 0.5); } // the wind that runs along the ground picks you up: it rises with you
    else if (n === 'echo') { this.glow(t, [0, 4, 9, 7, 14], 0.046, 5.5, 0.3, 0.42); this.osc('triangle', hz(this.note(0) - 12), t, 0.8, 5.5, 0.12, [this.fx, this.rev]); }
    else if (n === 'lift') { this.breath(t, 0.13, 220, 760, 2.6, 0.45); this.glow(t, [0, 4], 0.018, 3.0, 0.4, 0.2); }
    else if (n === 'roll') this.breath(t, 0.12, 300, 850, 0.55, 0.35); else if (n === 'pop') this.breath(t, 0.05, 260, 520, 0.4, 0.2);
    else if (n === 'cipher') this.glow(t, [7, 11, 14, 18], 0.036, 4.6, 0.14, 0.26);
    else if (n === 'hurt') { this.hit(t, 0.42, 200, 0.5, 0.9, 'lowpass'); this.deep(t, 0.40, 74, 30, 0.9, 0.006); this.knock(t, 180, 0.14, 0.35, 1600); this.osc('sine', hz(this.note(1) + 12), t, 0.01, 0.9, 0.025, [this.fx, this.rev], 30); }
    // the sky, the light and the rings
    else if (n === 'sky') { this.breath(t, 0.40, 70, d.i === 2 ? 240 : 700, 6.5, 0.45, 0.4); this.deep(t, 0.5, 30, 56, 5.5, 0.4); this.glow(t + 0.4, d.i === 1 ? [0, 3, 6] : d.i === 2 ? [0, 4, 11, 18] : [0, 4, 7, 11, 14], 0.05, 7, 0.35, 0.3); }
    else if (n === 'halo') { this.glow(t, [7, 11, 14, 18], 0.034, 5, 0.45, 0.22); this.breath(t, 0.10, 500, 1500, 3.5, 0.6, 1.2); }
    else if (n === 'pass') { this.glow(t, [0, 4, 7, 11, 14, 21], 0.05, 5, 0.10, 0.04); this.breath(t, 0.32, 240, 2200, 2.8, 0.18); this.deep(t, 0.3, 52, 90, 1.6, 0.05); }
    else if (n === 'warp') { this.breath(t, 0.42, 2400, 140, 3.4, 0.08, 0.5); this.deep(t, 0.6, 90, 24, 3.0, 0.02); this.glow(t + 0.3, [0, 1, 6], 0.045, 6, 0.3, 0.1); }
    else if (n === 'pillars') { this.glow(t, [14, 18, 21], 0.026, 3.4, 0.8, 0.1); this.breath(t, 0.12, 900, 2600, 1.8, 0.9, 1.5); }
    else if (n === 'strike') { const v = Math.max(0.12, 1 - Math.hypot(d.x - (d.px || 0), d.rs || 0) / 1100); this.deep(t, 0.6 * v, 70, 28, 2.2, 0.01); this.hit(t, 0.4 * v, 420, 0.4, 2.4, 'lowpass'); this.breath(t, 0.24 * v, 500, 2600, 2.2, 0.1, 0.5); this.knock(t, 110, 0.16 * v, 0.5, 1200); }
    // the hands
    else if (n === 'wall') { this.deep(t, 0.4, 44, 30, 4.2, 0.5); this.breath(t, 0.20, 160, 520, 4.4, 0.7, 0.8); this.glow(t + 0.2, [0, 1, 7], 0.03, 5, 0.6, 0.12); }
    else if (n === 'ringin') { this.glow(t, [7, 12, 16], 0.05, 3.4, 0.05, 0.05); this.breath(t, 0.26, 300, 1700, 1.8, 0.12); }
    else if (n === 'swarm') { this.glow(t, [13, 14, 19, 20], 0.024, 3.6, 0.3, 0.09); this.breath(t, 0.14, 700, 1300, 2.4, 0.5, 2.5); }
    else if (n === 'rise') { this.breath(t, 0.26, 120, 1500, 3.4, 0.75, 1.2); this.glow(t + 0.5, [13, 14, 18, 19, 20, 25], 0.022, 3.4, 0.2, 0.10); this.deep(t, 0.4, 36, 64, 2.4, 0.4); }
    else if (n === 'barrage') { this.deep(t, 0.6, 40, 82, 4.4, 0.7); this.glow(t, [0, 1, 6, 7, 13], 0.036, 5, 0.6, 0.08); this.breath(t, 0.10, 300, 1200, 4.2, 0.7, 0.8); }
    else if (n === 'twist' && d?.k) { this.breath(t, 0.20, 300, 1400, 1.3, 0.3, 1.5); this.breath(t + 0.1, 0.09, 900, 2600, 1.0, 0.3, 3); this.knock(t, 240, 0.05, 0.2, 1800); } // a whirl's flock throwing you: a gust that goes round
    else if (n === 'twist') { this.breath(t, 0.38, 90, 480, 9, 0.35, 0.6); this.breath(t + 0.6, 0.18, 420, 1300, 7.5, 0.5, 2.2); this.deep(t, 0.4, 28, 44, 7, 0.4); }
    else if (n === 'inside') { this.breath(t, 0.4, 240, 900, 2.6, 0.2, 0.7); this.deep(t, 0.5, 44, 70, 2, 0.1); }
    else if (n === 'cloud') { this.breath(t, 0.16 + 0.05 * Math.min(2, d.v), 380, 1500, 1.6, 0.18, 0.5); }
    else if (n === 'boom') { this.deep(t, 0.6, 96, 30, 1.6, 0.006); this.hit(t, 0.4, 700, 0.4, 1.3, 'lowpass'); this.breath(t, 0.2, 1800, 300, 1.4, 0.02, 0.6); this.knock(t, 130, 0.14, 0.4, 1400); }
    else if (n === 'swing') this.breath(t, 0.42, 160, 900, 0.75, 0.35, 0.6);
    else if (n === 'slap') { this.deep(t, 0.9, 62, 22, 2.4, 0.006); this.hit(t, 0.6, 260, 0.4, 1.8, 'lowpass'); for (const [m, e] of [[0, 0], [1, 5], [6, -6]]) this.osc('triangle', hz(38 + m), t, 0.05, 5, 0.12, [this.fx, this.rev], e); this.knock(t, 140, 0.35, 0.5, 1400); this.hit(t, 0.25, 1200, 0.7, 0.3); }
    else if (n === 'over') { this.deep(t, 0.8, 50, 20, 4, 0.02); this.breath(t, 0.3, 600, 90, 4, 0.1); this.glow(t + 0.3, [0, 3, 7], 0.03, 5, 0.3, 0.3); this.swell('triangle', 220, 110, t, 0.05, 2.4, 0.06, 1200, 400); }
    else if (n === 'aim') { const k = this.osc('sine', 120, t, 1.9, 2.3, 0.09, [this.fx, this.rev]); k.frequency.exponentialRampToValueAtTime(420, t + 2.05); this.swell('triangle', 240, 840, t, 2.0, 2.2, 0.025, 1200, 3000); }
    else if (n === 'beam') { this.hit(t, 0.55, 180, 0.4, 2.2, 'lowpass'); this.deep(t, 0.3, 55, 30, 1.8); this.breath(t, 0.18, 1400, 300, 1.8, 0.03, 0.6); }
    else if (n === 'flash') { const D = d?.d ?? 600, w = t + 0.08 + D / 900, v = (d?.soft ? 0.12 : 0.42) * Math.max(0.35, 1 - D / 1500); if (D < 500 && !d?.soft) this.hit(w, v * 0.35, 1600, 0.5, 0.35); this.hit(w, v, 150, 0.4, 3.2, 'lowpass'); this.hit(w + 0.35, v * 0.6, 90, 0.5, 3.4, 'lowpass'); this.hit(w + 0.1, v * 0.18, 500, 0.5, 2.6); } // thunder: the crack if it is close, then the roll
    else if (n === 'portal') { this.glow(t, [0, 4, 7, 11, 14], 0.05, 6, 0.3, 0.05); this.breath(t, 0.26, 150, 1800, 4.2, 0.4); this.deep(t, 0.4, 62, 26, 2.6, 0.05); }
    else if (n === 'delve') { this.hit(t, 0.3, 200, 0.5, 1.8, 'lowpass'); this.deep(t, 0.3, 46, 30, 1.6, 0.05); this.tick(t, 0.9, 14, 0.05, 600, 2000); } // something under the ground coming up through it: earth and gravel
    else if (n === 'ui') this.osc('sine', hz(this.note(7 + (d || 0) % 7)), t, 0.03, 0.7, 0.022, [this.rev]);
  }
}
