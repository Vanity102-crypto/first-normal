// The music of the fight in Cinder, made here as it plays, like all the rest. It takes over from the world's own while the wolf is up (audio.js sched() asks S.over first).
// It is built the way he is: a heartbeat and a drone while he wakes, war drums and low strings for the first ring, brass on top for the second,
// and for the last a choir, iron, and everything twice as busy. Breaking a ring stops the band dead for a breath, then the next part comes in on a crash.
// Same root and the same dark scale as Cinder's own music, so it sounds like the place getting angry and not like another game.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const R = 43; // G. Chords by four bars: the home chord, the half step over it (what makes it sound like a threat), and the two ways back
const CH = [[0, 3, 7], [0, 3, 7], [1, 5, 8], [-2, 1, 5]], CH3 = [[0, 3, 7], [-4, 0, 3], [1, 5, 8], [-5, -1, 2]];
const TAIKO = [[0, 6, 10], [0, 3, 6, 8, 11, 14], [0, 2, 3, 6, 8, 10, 11, 14, 15]], BPM = [100, 112, 128];
const OST = [0, 0, 7, 0, 0, 3, 0, 1, 0, 0, 7, 0, 8, 7, 3, 1]; // the low strings, in half steps over the chord's root
const TUNE = [[12, 6], [13, 2], [12, 4], [8, 4], [7, 8], [5, 4], [7, 4], [13, 6], [12, 2], [8, 8], [10, 4], [8, 4], [7, 4], [6, 4]]; // the horns' line: how high, how many sixteenths

export class WolfMusic {
  constructor(S) { this.S = S; this.mode = null; this.n = 0; this.next = 0; this.rest = 0; }
  // from main.js, every frame. w: the wolf (wolf.js), on: whether you are in the fight, not in a menu
  tick(w, on) {
    const S = this.S, a = S.a; if (!a) return; const m = !on || w.over ? null : w.st === 'wake' ? 'wake' : w.st === 'fight' ? w.stage : w.st === 'beaten' && !w.done ? 'end' : null;
    if (m === this.mode) return; const was = this.mode; this.mode = m; this.n = 0; const t = a.currentTime + 0.05;
    if (m === null) { S.over = null; S.next = a.currentTime + (was === 'end' ? 1.5 : 0.1); S.step = 0; return; }
    S.over = () => this.sched(); this.next = t + (typeof m === 'number' ? (was === 'wake' ? 0.05 : was != null ? 1.15 : 0.05) : 0);
    if (typeof m === 'number') this.crash(this.next, was === 'wake' ? 0.12 : 0.16); if (typeof m === 'number' && typeof was === 'number') this.riser(t, 1.1);
    if (m === 'end') this.end(t);
  }
  sched() { const a = this.S.a; if (this.next < a.currentTime - 0.5) this.next = a.currentTime + 0.05; while (this.next < a.currentTime + 0.25 && this.mode != null) { this.play(this.next); } return true; }
  play(t) {
    const m = this.mode, s = this.n++; if (m === 'end') { this.next += 1; return; }
    if (m === 'wake') { const q = 60 / 66 / 4; if (s % 8 === 0) this.drum(t, 0.30, 52); if (s % 8 === 2) this.drum(t, 0.20, 48); if (s === 0) { this.pad(t, [R - 12, R - 5], 7, 0.05, 160, 900); this.pad(t + 1.2, [R + 12, R + 13], 5, 0.016, 400, 2400); } if (s % 16 === 0) this.sub(t, R - 12, 3.8, 0.13); this.next += q; return; }
    const q = 60 / BPM[m] / 4, p = s % 16, bar = (s >> 4), C = (m === 2 ? CH3 : CH)[bar % 4], root = R + C[0], big = p === 0;
    if (TAIKO[m].includes(p)) this.drum(t, big ? 0.52 : 0.26 + 0.05 * m, big ? 46 : p % 4 ? 72 : 58); if (m === 2 && p % 2 === 1) this.rim(t, 0.035);
    if (bar % 4 === 3 && p >= 12 - 2 * m) this.drum(t, 0.16 + (p - 8) * 0.03, 90 - p * 2); // a run into the next four bars
    { const acc = p % 4 === 0 ? 1 : p % 2 ? 0.55 : 0.75; this.bow(t, root - 12 + OST[p] % 12, q * 0.95, 0.075 * acc, m); if (m > 0) this.bow(t, root + OST[(p + 4) % 16], q * 0.8, 0.036 * acc, m); }
    if (big) { this.sub(t, root - 12, q * 16, 0.12); this.horn(t, [root, root + 7], q * (m ? 14 : 10), m ? 0.040 : 0.026, m ? 1500 : 800); if (bar % 4 === 0) this.crash(t, 0.05 + 0.02 * m); }
    if (m > 0) { const len = TUNE.reduce((x, y) => x + y[1], 0); let k = s % len, i = 0; while (k >= TUNE[i][1]) k -= TUNE[i++][1]; if (k === 0) this.horn(t, [R + TUNE[i][0]], q * TUNE[i][1] * 1.02, 0.050, 2100, m === 2 ? R + TUNE[i][0] + 12 : null); }
    if (m === 2) { if (big) this.choir(t, C.map((x) => R + x + 24), q * 17, 0.030); if (p === 4 || p === 12) this.iron(t, 0.055); }
    else if (m === 1 && p === 8) this.iron(t, 0.03);
    this.next += q;
  }
  // ---- the players
  // his own two buses, so the band as a whole sits just over the world's music and under the attacks
  bus(to) { const g = this.S.a.createGain(); g.gain.value = 0.7; g.connect(to); return g; }
  get m() { return this._m ||= this.bus(this.S['mus']); } get r() { return this._r ||= this.bus(this.S['musR']); }
  env(t, at, hold, rel, v, to) { const g = this.S.a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, t + Math.max(at, hold)); g.gain.exponentialRampToValueAtTime(v * 0.001 + 1e-7, t + Math.max(at, hold) + rel); for (const x of to) g.connect(x); return g; }
  drum(t, v, f) { const S = this.S, o = S.osc('sine', f * 2.6, t, 0.003, 0.55, v, [this.m, this.r]); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); o.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.5); const k = S.osc('triangle', f * 4.3, t, 0.002, 0.13, v * 0.35, this.m); k.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.08); S.hit(t, v * 0.55, 420, 0.7, 0.16, 'lowpass', this.m); S.hit(t, v * 0.12, 1700, 0.8, 0.05, 'bandpass', this.m); }
  rim(t, v) { this.S.hit(t, v, 2600 + Math.random() * 400, 3, 0.05, 'bandpass', this.m); }
  bow(t, n, d, v, m) { const S = this.S, a = S.a, f = a.createBiquadFilter(), g = this.env(t, 0.012, d * 0.55, d * 0.6, v, [this.m]); f.type = 'lowpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(700 + 500 * m, t); f.frequency.exponentialRampToValueAtTime(260, t + d); f.connect(g); for (const dt of [-9, 8]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + d * 1.3 + 0.05); } S.hit(t, v * 0.25, 2400, 1.2, 0.03, 'bandpass', this.m); }
  sub(t, n, d, v) { const o = this.S.osc('sine', hz(n), t, 0.08, d * 1.15, v, this.m); void o; }
  horn(t, ns, d, v, top, oct) { const S = this.S, a = S.a, f = a.createBiquadFilter(), at = Math.min(0.09, d * 0.3), g = this.env(t, at, d * 0.8, d * 0.35 + 0.1, v, [this.m, this.r]); f.type = 'lowpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(top, t + at * 1.8); f.frequency.linearRampToValueAtTime(top * 0.55, t + d); f.connect(g); for (const n of oct ? [...ns, oct] : ns) for (const dt of [-11, 1, 10]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz(n) * 0.985, t); o.frequency.linearRampToValueAtTime(hz(n), t + 0.06); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + d * 1.2 + 0.2); } }
  // ah: a buzz through the three rings of an open mouth
  choir(t, ns, d, v) { const S = this.S, a = S.a, g = this.env(t, d * 0.3, d * 0.75, d * 0.4, v, [this.m, this.r]); const F = [[720, 6, 1], [1120, 8, 0.6], [2650, 10, 0.25]].map(([f, q, k]) => { const b = a.createBiquadFilter(), x = a.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; x.gain.value = k * 3.2; b.connect(x); x.connect(g); return b; }); ns.forEach((n, i) => { for (const dt of [-14, 0, 13]) { const o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = dt; l.frequency.value = 4.6 + 0.4 * i; lg.gain.value = 9; l.connect(lg); lg.connect(o.detune); for (const b of F) o.connect(b); o.start(t); l.start(t); o.stop(t + d * 1.25); l.stop(t + d * 1.25); } }); }
  pad(t, ns, d, v, lo, hi) { const S = this.S, a = S.a, f = a.createBiquadFilter(), g = this.env(t, d * 0.7, d * 0.85, d * 0.4, v, [this.m, this.r]); f.type = 'lowpass'; f.frequency.setValueAtTime(lo, t); f.frequency.exponentialRampToValueAtTime(hi, t + d * 0.8); f.connect(g); for (const n of ns) for (const dt of [-8, 9]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + d * 1.3); } }
  iron(t, v) { const S = this.S; for (const [f, k, d] of [[523, 1, 0.7], [1387, 0.6, 0.45], [2213, 0.4, 0.3], [3371, 0.25, 0.2]]) S.osc('triangle', f, t, 0.001, d, v * k, [this.m, this.r]); S.hit(t, v * 1.2, 4200, 1, 0.05, 'bandpass', this.m); }
  crash(t, v) { const S = this.S; S.hit(t, v, 5200, 0.4, 2.2, 'highpass', this.m); S.hit(t, v * 0.8, 2400, 0.5, 1.2, 'bandpass', this.r); this.drum(t, 0.5, 40); }
  riser(t, d) { this.pad(t, [R + 12, R + 13, R + 19], d, 0.05, 300, 4200); for (let i = 0; i < 10; i++) this.drum(t + d * (1 - (1 - i / 10) ** 1.6), 0.08 + i * 0.022, 60 + i * 3); }
  // he goes down: the chord he has been fighting, once more with everything, then it opens to the major and lets go
  end(t) { this.crash(t, 0.16); this.drum(t, 0.55, 40); this.horn(t, [R - 12, R, R + 7, R + 15], 1.7, 0.05, 1900); this.choir(t, [R + 12, R + 19, R + 27], 2.0, 0.05); this.sub(t, R - 12, 2.4, 0.16); this.horn(t + 1.9, [R - 11, R + 1, R + 8], 1.3, 0.036, 1200); this.drum(t + 1.9, 0.4, 44); this.horn(t + 3.3, [R - 12, R, R + 7], 4.2, 0.034, 900); this.choir(t + 3.3, [R + 12, R + 16, R + 19, R + 24], 5, 0.045); this.sub(t + 3.3, R - 12, 5, 0.12); this.drum(t + 3.3, 0.45, 42); }
}
