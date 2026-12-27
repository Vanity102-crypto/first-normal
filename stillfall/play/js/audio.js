// All sound is made here as you play. The music gains a layer with every clean landing you string together.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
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
export class Sound {
  constructor() { this.vol = { music: 0.7, fx: 0.8 }; this.w = 0; this.flow = 0; this.on = false; this.step = 0; }
  start() {
    if (this.a) { this.a.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; let a; try { a = this.a = new A(); } catch { return; }
    const g = (v, to) => { const n = a.createGain(); n.gain.value = v; n.connect(to); return n; };
    const cmp = a.createDynamicsCompressor(); cmp.threshold.value = -16; cmp.ratio.value = 4; cmp.connect(a.destination); this.master = g(0.9, cmp); this.mus = g(this.vol.music, this.master); this.fx = g(this.vol.fx, this.master);
    const len = a.sampleRate * 4.2 | 0, ir = a.createBuffer(2, len, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < len; i++) { const t = i / len; l += ((Math.random() * 2 - 1) - l) * (0.75 - 0.6 * t); d[i] = l * (1 - t) ** 2.6; } }
    const cv = a.createConvolver(); cv.buffer = ir; const wet = g(0.8, this.master); cv.connect(wet); this.rev = g(1, cv);
    const nb = this.nb = a.createBuffer(1, a.sampleRate * 3, a.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const wn = a.createBufferSource(); wn.buffer = nb; wn.loop = true; const f1 = this.wf = a.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 0.7; f1.frequency.value = 400; this.wg = g(0, this.fx); wn.connect(f1); f1.connect(this.wg); wn.start();
    const sn = a.createBufferSource(); sn.buffer = nb; sn.loop = true; sn.playbackRate.value = 0.7; const f2 = this.sf = a.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 2600; this.sg = g(0, this.fx); sn.connect(f2); f2.connect(this.sg); sn.start();
    const lay = (type, f, rate) => { const s = a.createBufferSource(), q = a.createBiquadFilter(), v = g(0, this.fx); s.buffer = nb; s.loop = true; s.playbackRate.value = rate; q.type = type; q.frequency.value = f; q.Q.value = 0.6; s.connect(q); q.connect(v); s.start(0, Math.random() * 2); return [v, q]; }; this.a1 = lay('lowpass', 180, 0.6); this.a2 = lay('bandpass', 1500, 0.9); this.callT = 3;
    this.padF = a.createBiquadFilter(); this.padF.type = 'lowpass'; this.padF.frequency.value = 800; this.padF.Q.value = 0.4; const pg = g(0.5, this.mus); this.padF.connect(pg); const ps = g(0.55, this.rev); this.padF.connect(ps); this.musR = g(0.5 * this.vol.music, this.rev);
    this.next = a.currentTime + 0.1; this.step = 0; this.on = true; this.timer = setInterval(() => this.sched(), 60);
  }
  setVol(k, v) { this.vol[k] = v; if (!this.a) return; const t = this.a.currentTime; if (k === 'music') { this.mus.gain.setTargetAtTime(v, t, 0.05); this.musR.gain.setTargetAtTime(v * 0.5, t, 0.05); } else this.fx.gain.setTargetAtTime(v, t, 0.05); }
  note(d) { const m = MUSIC[this.w], n = m.sc.length; return m.r + m.sc[((d % n) + n) % n] + 12 * Math.floor(d / n); }
  osc(type, f, t, at, dur, v, to, det = 0) { const a = this.a, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0004, t + dur); o.connect(g); (Array.isArray(to) ? to : [to]).forEach((x) => g.connect(x)); o.start(t); o.stop(t + dur + 0.05); return o; }
  pluck(m, t, v, to, dur = 1.3) { this.osc('sine', hz(m), t, 0.004, dur, v, to); this.osc('sine', hz(m) * 2.001, t, 0.003, dur * 0.45, v * 0.35, to); this.osc('triangle', hz(m) * 4, t, 0.002, 0.09, v * 0.16, to); }
  hit(t, v, f, q, dur, type = 'bandpass', to) { const a = this.a, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.nb; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0003, t + dur); s.connect(fl); fl.connect(g); g.connect(to || this.fx); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05); return fl; }
  sched() {
    const a = this.a; if (a.state !== 'running') { this.next = a.currentTime + 0.1; return; } if (this.next < a.currentTime - 0.5) this.next = a.currentTime + 0.05;
    while (this.next < a.currentTime + 0.25) {
      const m = MUSIC[this.w], q = 60 / m.b / 4, t = this.next, s = this.step, bar = s >> 5, c = m.ch[bar % 4], F = this.flow;
      if (s % 32 === 0) { const L = q * 32; for (const [i, d] of c.entries()) { const n = this.note(d); for (const dt of [-7, 6]) { const o = a.createOscillator(), g = a.createGain(); o.type = i % 2 ? 'sawtooth' : 'triangle'; o.frequency.value = hz(n); o.detune.value = dt + (Math.random() - 0.5) * 4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i % 2 ? 0.032 : 0.062, t + L * 0.4); g.gain.setValueAtTime(i % 2 ? 0.032 : 0.062, t + L * 0.8); g.gain.linearRampToValueAtTime(0, t + L * 1.35); o.connect(g); g.connect(this.padF); o.start(t); o.stop(t + L * 1.4); } } this.osc('sine', hz(this.note(c[0]) - 12), t, L * 0.15, L * 1.1, 0.15, this.mus); this.padF.frequency.setTargetAtTime(m.c * (0.65 + Math.min(F, 8) * 0.17), t, 1.2); }
      const dens = [0, 6, 12, 3, 9, 14, 5, 10]; const p = s % 16; if (dens.slice(0, 2 + Math.min(6, F)).includes(p)) { const k = c[(s * 5 + bar) % 4] + 7 * (1 + ((s >> 2) % 2)); this.pluck(this.note(k), t, 0.045 + Math.min(F, 6) * 0.006, [this.mus, this.musR], 1.1); }
      if (F >= 3 && p % 8 === 0) { const o = this.osc('sine', 120, t, 0.003, 0.28, 0.32, this.mus); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); }
      if (F >= 4 && p % 8 === 4) this.hit(t, 0.05, 1900, 0.8, 0.16, 'bandpass', this.mus);
      if (F >= 5 && p % 2 === 0) this.hit(t, p % 4 ? 0.022 : 0.011, 8200, 1, 0.045, 'highpass', this.mus);
      if (F >= 3 && [0, 3, 6, 10, 12].includes(p)) this.osc('triangle', hz(this.note(c[0]) - (p === 10 ? 0 : 12)), t, 0.006, 0.24, 0.12, this.mus);
      this.next += q; this.step++;
    }
  }
  wind(v, air, fall, ground, carve = 0, low = 0, hard = 0) { if (!this.a) return; const t = this.a.currentTime, k = Math.min(1, v / 140); this.wf.frequency.setTargetAtTime(240 + k * 900 + (fall ? 500 : 0) - (air ? 0 : 60) + hard * 900 - low * 120, t, 0.12); this.wg.gain.setTargetAtTime(0.03 + k * k * 0.24 + (fall && air ? 0.09 : 0) + low * 0.12 + hard * 0.14, t, 0.10); this.sg.gain.setTargetAtTime(ground ? k * 0.06 + carve * 0.10 : low * (0.03 + hard * 0.09), t, 0.05); this.sf.frequency.setTargetAtTime(2900 - Math.min(1, carve) * 1500, t, 0.08); }
  // the place itself. gust is how hard the wind is blowing right now, near is how close you are to the ground
  air(w, dt, gust, near, rain = 0) {
    if (!this.a || this.a.state !== 'running') return; const t = this.a.currentTime, [l, lf, h, hf, sw, gap, who] = AIR[w], k = 0.45 + gust * sw * 0.6; this.a1[0].gain.setTargetAtTime(l * k, t, 0.4); this.a1[1].frequency.setTargetAtTime(lf * (0.8 + gust * 0.5), t, 0.4); this.a2[0].gain.setTargetAtTime((h + rain * 0.09) * k * (0.6 + near * 0.5), t, 0.3); this.a2[1].frequency.setTargetAtTime((rain ? 3000 : hf) * (0.8 + gust * 0.45), t, 0.3);
    this.callT -= dt; if (this.callT > 0) return; this.callT = gap * (0.4 + Math.random() * 1.3); this.call(who, t + 0.02, 0.5 + Math.random() * 0.5);
  }
  call(who, t, v) {
    const o = [this.rev], q = Math.random(), chirp = (f0, f1, at, d, g, type = 'sine') => { const c = this.osc(type, f0, at, d * 0.25, d, g * v, o); c.frequency.exponentialRampToValueAtTime(f1, at + d * 0.8); };
    if (who === 'glass') { const n = this.note(9 + (q * 6 | 0)); for (const [m, d] of [[0, 0], [7, 0.34], [14, 0.8]]) { const c = this.osc('sine', hz(n + 12 + m), t + d, 0.5, 2.6, 0.016 * v, o); c.frequency.linearRampToValueAtTime(hz(n + 12 + m) * (q > 0.5 ? 1.03 : 0.97), t + d + 2.4); } }
    else if (who === 'cricket') { const f = this.note(21 + (q * 5 | 0)); for (let i = 0; i < 5; i++) this.osc('sine', hz(f + 12), t + i * 0.07, 0.01, 0.09, 0.016 * v, o); }
    else if (who === 'crackle') { for (let i = 0; i < 4; i++) this.hit(t + Math.random() * 0.3, 0.10 * v, 1500 + Math.random() * 3000, 2, 0.03); if (q < 0.12) { const b = this.osc('sine', 70, t, 0.02, 1.1, 0.22 * v, this.fx); b.frequency.exponentialRampToValueAtTime(28, t + 0.9); } }
    else if (who === 'whistle') { const f = this.hit(t, 0.05 * v, 700 + q * 500, 14, 2.6, 'bandpass', this.rev); f.frequency.linearRampToValueAtTime(1100 + q * 700, t + 1.1); f.frequency.linearRampToValueAtTime(600, t + 2.5); }
    else if (who === 'moan') { const f = 70 + q * 50, c = this.osc('triangle', f, t, 1.1, 4.2, 0.10 * v, o); c.frequency.linearRampToValueAtTime(f * 1.7, t + 1.6); c.frequency.linearRampToValueAtTime(f * 0.8, t + 4); }
    else if (who === 'choir') { const n = this.note(7 + (q * 5 | 0)); for (const [m, d] of [[0, -6], [0, 7], [7, 3], [12, -4]]) this.osc('triangle', hz(n + m), t, 1.6, 6.5, 0.020 * v, [this.rev], d); }
  }
  near(k, d) { if (!this.a || this.a.state !== 'running') return; const t = this.a.currentTime + 0.01, v = Math.max(0.15, 1 - (d.d ?? 200) / 700);
    if (k === 'spout') this.hit(t, 0.10, 900, 0.5, 1.3); else if (k === 'lava') { this.hit(t, 0.16, 260, 0.5, 2.0, 'lowpass'); } else if (k === 'impact') { this.hit(t, 0.5 * v, 150, 0.4, 1.8, 'lowpass'); const b = this.osc('sine', 80, t, 0.004, 0.9, 0.4 * v, this.fx); b.frequency.exponentialRampToValueAtTime(26, t + 0.6); } else if (k === 'rumble') this.hit(t, 0.20, 160, 0.4, 2.4, 'lowpass'); else if (k === 'devil') { const f = this.hit(t, 0.35, 300, 0.9, 1.4); f.frequency.exponentialRampToValueAtTime(2400, t + 0.8); } }
  hush() { if (!this.a) return; const t = this.a.currentTime; this.a1[0].gain.setTargetAtTime(0.02, t, 0.4); this.a2[0].gain.setTargetAtTime(0.008, t, 0.4); this.wg.gain.setTargetAtTime(0.02, t, 0.3); this.sg.gain.setTargetAtTime(0, t, 0.1); }
  // air that swells and goes. f0 to f1 is where it opens up to
  breath(t, v, f0, f1, dur, rise = 0.3, q = 0.5, to = [this.fx, this.rev]) { const a = this.a, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.nb; s.loop = true; fl.type = 'bandpass'; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur * rise); fl.frequency.exponentialRampToValueAtTime(Math.max(60, f0 * 0.8), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * rise); g.gain.exponentialRampToValueAtTime(0.0003, t + dur); s.connect(fl); fl.connect(g); to.forEach((x) => g.connect(x)); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05); }
  // a few long notes that come up out of the reverb, in tune with whatever is playing
  glow(t, notes, v, dur, rise = 0.25, gap = 0.06) { notes.forEach((k, i) => { const f = hz(this.note(k)); this.osc('sine', f, t + i * gap, dur * rise, dur, v, [this.rev]); this.osc('sine', f, t + i * gap, dur * rise * 1.4, dur * 0.9, v * 0.6, [this.rev], 8); }); }
  // something low that you feel more than hear
  deep(t, v, f0, f1, dur, rise = 0.03) { const k = this.osc('sine', f0, t, rise, dur, v, this.fx); k.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7); }
  // a foot the size of a house. d is how far off, pan is which side
  foot(d, pan, big) {
    if (!this.a || this.a.state !== 'running') return; const a = this.a, t = a.currentTime + 0.01 + Math.min(0.9, d / 700), v = big * Math.max(0, 1 - d / 950) ** 1.7; if (v < 0.01) return; let out = this.fx; if (a.createStereoPanner) { out = a.createStereoPanner(); out.pan.value = pan * 0.7; out.connect(this.fx); out.connect(this.rev); setTimeout(() => out.disconnect(), 5000); }
    const k = this.osc('sine', 54, t, 0.012, 1.5, 0.75 * v, out); k.frequency.exponentialRampToValueAtTime(23, t + 0.8); this.hit(t, 0.55 * v, 130 + 160 * v, 0.4, 1.1, 'lowpass', out); this.hit(t + 0.07, 0.16 * v * v, 1500, 0.4, 0.9, 'bandpass', out);
  }
  // iron that rings. f: the lowest partial, v: how loud, dur: how long it hangs
  clang(t, f, v, dur = 2.6) { for (const [m, g, k] of [[1, 1, 1], [2.76, 0.6, 0.7], [5.4, 0.35, 0.45], [8.93, 0.2, 0.3], [1.5, 0.3, 0.8]]) this.osc('sine', f * m, t, 0.002, dur * k, v * g, [this.fx, this.rev], (Math.random() - 0.5) * 14); this.hit(t, v * 1.6, 2400, 0.7, 0.25); this.hit(t, v * 1.2, 300, 0.5, 0.6, 'lowpass'); }
  // a bell the size of a house
  bell(t, f, v, dur = 7) { for (const [m, g] of [[0.5, 0.8], [1, 1], [1.19, 0.5], [1.5, 0.45], [2, 0.4], [2.52, 0.25], [3.01, 0.18]]) this.osc('sine', f * m, t, 0.004, dur * (1.1 - m * 0.18), v * g, [this.fx, this.rev], (Math.random() - 0.5) * 6); this.deep(t, v * 2.2, f * 0.5, f * 0.32, dur * 0.4, 0.01); }
  // the warden of Cinder. Low and heavy, more felt than heard
  ward(n, d, t) {
    const near = d.s != null && this.at ? Math.max(0.3, 1 - Math.abs(d.s - this.at) / 1600) : 0.8;
    if (n === 'wd_wake') { this.breath(t, 0.16, 70, 190, 4.2, 0.5, 2.2); this.deep(t, 0.32, 34, 27, 4.4, 0.6); this.osc('sawtooth', 41, t + 0.3, 1.4, 3.6, 0.025, [this.fx, this.rev]); }
    else if (n === 'wd_lock') { this.clang(t, 62, 0.075 * near, 3.4); this.deep(t, 0.55 * near, 70, 24, 1.8, 0.004); this.hit(t + 0.05, 0.25 * near, 160, 0.4, 2.6, 'lowpass'); }
    else if (n === 'wd_eye') { this.glow(t, [[0, 4, 7][d.i] - 7], 0.03, 2.6, 0.2); this.breath(t, 0.05, 900, 2200, 1.2, 0.15, 3); }
    else if (n === 'wd_leap') { for (let i = 0; i < 12; i++) this.hit(t + i * 0.07 + Math.random() * 0.03, 0.05, 2200 + Math.random() * 2600, 9, 0.12); this.breath(t, 0.26, 140, 900, 1.6, 0.4, 0.6); this.deep(t + 1.1, 0.4, 60, 26, 1.4, 0.01); }
    else if (n === 'wd_charge') { const T = d.T || 1.6; this.breath(t, 0.20, 110, 1100, T + 0.6, 0.86, 0.9); this.deep(t, 0.26, 36, 72, T + 0.5, 0.85); this.osc('sawtooth', 55, t, T * 0.9, T + 0.5, 0.018, [this.fx, this.rev]).frequency.exponentialRampToValueAtTime(110, t + T); }
    else if (n === 'wd_fire') { this.breath(t, 0.30, 1500, 180, 1.6, 0.04, 0.5); this.deep(t, 0.30, 80, 40, 0.9, 0.01); }
    else if (n === 'wd_boom') { const v = Math.max(0.15, 1 - (d.d || 0) / 900); this.deep(t, 0.6 * v, 82, 24, 1.8, 0.005); this.hit(t, 0.35 * v, 520, 0.4, 1.4, 'lowpass'); this.breath(t, 0.16 * v, 1600, 260, 1.4, 0.02, 0.6); }
    else if (n === 'wd_warn') { for (let i = 0; i < 4; i++) this.clang(t + i * 0.32, 96 + i * 3, 0.05, 0.9); this.hit(t, 0.16, 220, 0.5, 2, 'lowpass'); this.deep(t, 0.24, 34, 58, 1.8, 0.9); }
    else if (n === 'wd_bars') { this.clang(t, 74, 0.07, 2.8); this.deep(t, 0.4, 64, 26, 1.4, 0.004); }
    else if (n === 'wd_pour') { this.hit(t, 0.24, 140, 0.5, 4.2, 'lowpass'); this.breath(t, 0.16, 300, 900, 3.6, 0.3, 0.6); }
    else if (n === 'wd_flood') { this.hit(t, 0.32, 110, 0.4, 5, 'lowpass'); this.deep(t, 0.34, 30, 44, 4.6, 0.6); for (let i = 0; i < 10; i++) this.hit(t + Math.random() * 3, 0.06, 1400 + Math.random() * 3000, 2, 0.04); }
    else if (n === 'wd_wave') { this.breath(t, d.near ? 0.34 : 0.14, 200, 1300, 1.3, 0.2, 0.6); this.hit(t, d.near ? 0.3 : 0.12, 180, 0.5, 1.6, 'lowpass'); }
    else if (n === 'wd_rear') { for (let i = 0; i < 16; i++) this.hit(t + i * 0.08 + Math.random() * 0.04, 0.045, 2000 + Math.random() * 2500, 8, 0.1); this.breath(t, 0.14, 80, 260, 1.6, 0.8, 2); this.deep(t, 0.24, 32, 44, 1.7, 0.8); }
    else if (n === 'wd_lunge') { this.breath(t, 0.42, 220, 1800, 1.0, 0.3, 0.5); this.deep(t, 0.4, 50, 30, 1.0, 0.05); }
    else if (n === 'wd_snap') { this.clang(t, 120, 0.04, 1.2); for (let i = 0; i < 8; i++) this.hit(t + i * 0.05, 0.05, 2600 + Math.random() * 2000, 8, 0.1); this.deep(t, d.hit ? 0.5 : 0.3, 70, 28, 1.2, 0.004); }
    else if (n === 'wd_hit') { this.bell(t, [49, 44, 41][Math.min(2, (d.n || 1) - 1)], 0.08, 8); this.deep(t, 0.6, 70, 20, 2.6, 0.004); this.hit(t, 0.5, 260, 0.4, 2.2, 'lowpass'); this.breath(t, 0.3, 2400, 200, 2.4, 0.02, 0.5); }
    else if (n === 'wd_sleep') { this.bell(t, 36.7, 0.1, 11); this.bell(t + 1.4, 55, 0.05, 9); this.glow(t + 1.2, [-7, 0, 4, 7], 0.03, 8, 0.4, 0.5); this.breath(t, 0.16, 300, 70, 6, 0.1, 1.2); }
    else if (n === 'wd_roar') { this.breath(t, 0.32, 150, 900, 2.1, 0.22, 0.8); this.deep(t, 0.42, 52, 30, 2.3, 0.12); const o = this.osc('sawtooth', 58, t, 0.25, 2.0, 0.028, [this.fx, this.rev]); o.frequency.setValueAtTime(58, t); o.frequency.linearRampToValueAtTime(74, t + 0.5); o.frequency.exponentialRampToValueAtTime(40, t + 2); } // the heads he has left roar when you have hurt him
    else if (n === 'wd_open') { this.breath(t, 0.14, 240, 520, 3.2, 0.5, 5); for (let i = 0; i < 18; i++) this.hit(t + i * 0.16 + Math.random() * 0.05, 0.035, 1800 + Math.random() * 1800, 8, 0.1); this.clang(t + 2.9, 82, 0.04, 2.4); }
  }
  ev(n, d) {
    if (!this.a || this.a.state !== 'running') return; const t = this.a.currentTime + 0.005;
    if (n.startsWith('wd')) { this.ward(n, d || {}, t); return; }
    if (n === 'jet' && d.sup) { this.breath(t, 0.34, 160, 1500, 3.6, 0.22, 0.4); this.deep(t, 0.42, 40, 62, 2.6, 0.18); this.glow(t + 0.1, [0, 4, 7, 11, 14], 0.045, 4.5, 0.22, 0.05); }
    else if (n === 'jet') { const k = d.k; this.breath(t, 0.07 + 0.15 * k, 170, 520 + 620 * k, 1.1 + 1.1 * k, 0.24, 0.45); this.deep(t, 0.10 + 0.14 * k, 46, 66, 1.0 + 0.6 * k, 0.10); if (k > 0.6) this.glow(t + 0.05, [0, 7], 0.022, 2.4, 0.3); }
    else if (n === 'split') { const v = d.v; if (d.wet) { this.breath(t, 0.10 * v, 300, 1300, 1.5, 0.12, 0.35); this.breath(t + 0.05, 0.07 * v, 160, 380, 1.9, 0.2, 0.3); } else { this.breath(t, 0.09 * v, 190, 620, 1.3, 0.12, 0.35); this.deep(t, 0.07 * v, 44, 58, 0.9, 0.08); } }
    else if (n === 'violet') this.glow(t, [0, 4, 9], 0.034, 4.2, 0.35, 0.18);
    else if (n === 'full') this.glow(t, [7], 0.022, 2.4, 0.3);
    else if (n === 'latch') { this.breath(t, 0.10, 200, 420, 0.9, 0.2); this.glow(t, [0, 4], 0.034, 2.8, 0.25, 0.12); }
    else if (n === 'nudge') this.hit(t, 0.08, 240, 0.5, 0.35, 'lowpass');
    else if (n === 'worm') { this.hit(t, 0.45, 90, 0.5, 5, 'lowpass'); const k = this.osc('sine', 34, t, 1.2, 5.5, 0.4, this.fx); k.frequency.linearRampToValueAtTime(52, t + 3.5); }
    else if (n === 'wormup' || n === 'wormdown') { this.hit(t, 0.5, 240, 0.4, 3.6, 'lowpass'); const k = this.osc('triangle', 48, t, 0.35, 3.6, 0.22, [this.fx, this.rev]); k.frequency.linearRampToValueAtTime(d.sea ? 104 : 78, t + 1.1); k.frequency.linearRampToValueAtTime(30, t + 3.4); }
    else if (n === 'bounce') { const big = d.big ? 1 : 0; this.deep(t, big ? 0.34 : 0.22, big ? 58 : 88, big ? 88 : 132, big ? 0.9 : 0.5, 0.02); this.breath(t, 0.07, 260, 600, 0.7, 0.15); this.glow(t + 0.03, [big ? 0 : 4 + ((d.ph || 0) | 0) % 4], 0.028, 1.7, 0.12); }
    else if (n === 'clean') { this.hit(t, d.perfect ? 0.14 : 0.10, 420, 0.5, 0.9, 'lowpass'); this.deep(t, 0.20, 72, 42, 0.6); this.glow(t + 0.02, d.perfect ? [0, 4, 11] : [0, 4], d.perfect ? 0.036 : 0.022, d.perfect ? 3.2 : 2.0, 0.16, 0.09); }
    else if (n === 'land') this.hit(t, 0.09, 360, 0.5, 0.45, 'lowpass'); else if (n === 'thud') { this.deep(t, 0.40, 70, 30, 0.7, 0.006); this.hit(t, 0.20, 240, 0.5, 0.7, 'lowpass'); }
    else if (n === 'gate' || n === 'node') { this.breath(t, 0.13, 260, 1200, 1.9, 0.3); this.glow(t, [0, 4, 9], 0.032, 3.4, 0.22, 0.10); }
    else if (n === 'tunnel') { this.breath(t, 0.28, 200, 1700, 3.2, 0.4, 0.7); this.deep(t, 0.22, 38, 74, 2.8, 0.5); }
    else if (n === 'echo') { this.glow(t, [0, 4, 9, 7, 14], 0.046, 5.5, 0.3, 0.42); this.osc('triangle', hz(this.note(0) - 12), t, 0.8, 5.5, 0.12, [this.fx, this.rev]); }
    else if (n === 'lift') { this.breath(t, 0.13, 220, 760, 2.6, 0.45); this.glow(t, [0, 4], 0.018, 3.0, 0.4, 0.2); }
    else if (n === 'roll') this.breath(t, 0.12, 300, 850, 0.55, 0.35); else if (n === 'pop') this.breath(t, 0.05, 260, 520, 0.4, 0.2);
    else if (n === 'cipher') this.glow(t, [7, 11, 14, 18], 0.036, 4.6, 0.14, 0.26);
    else if (n === 'hurt') { this.hit(t, 0.42, 200, 0.5, 0.9, 'lowpass'); this.deep(t, 0.40, 74, 30, 0.9, 0.006); }
    // the sky, the light and the rings
    else if (n === 'sky') { this.breath(t, 0.40, 70, d.i === 2 ? 240 : 700, 6.5, 0.45, 0.4); this.deep(t, 0.5, 30, 56, 5.5, 0.4); this.glow(t + 0.4, d.i === 1 ? [0, 3, 6] : d.i === 2 ? [0, 4, 11, 18] : [0, 4, 7, 11, 14], 0.05, 7, 0.35, 0.3); }
    else if (n === 'halo') { this.glow(t, [7, 11, 14, 18], 0.034, 5, 0.45, 0.22); this.breath(t, 0.10, 500, 1500, 3.5, 0.6, 1.2); }
    else if (n === 'pass') { this.glow(t, [0, 4, 7, 11, 14, 21], 0.05, 5, 0.10, 0.04); this.breath(t, 0.32, 240, 2200, 2.8, 0.18); this.deep(t, 0.3, 52, 90, 1.6, 0.05); }
    else if (n === 'warp') { this.breath(t, 0.42, 2400, 140, 3.4, 0.08, 0.5); this.deep(t, 0.6, 90, 24, 3.0, 0.02); this.glow(t + 0.3, [0, 1, 6], 0.045, 6, 0.3, 0.1); }
    else if (n === 'pillars') { this.glow(t, [14, 18, 21], 0.026, 3.4, 0.8, 0.1); this.breath(t, 0.12, 900, 2600, 1.8, 0.9, 1.5); }
    else if (n === 'strike') { const v = Math.max(0.12, 1 - Math.hypot(d.x - (d.px || 0), d.rs || 0) / 1100); this.deep(t, 0.6 * v, 70, 28, 2.2, 0.01); this.hit(t, 0.4 * v, 420, 0.4, 2.4, 'lowpass'); this.breath(t, 0.24 * v, 500, 2600, 2.2, 0.1, 0.5); }
    // the hands
    else if (n === 'wall') { this.deep(t, 0.4, 44, 30, 4.2, 0.5); this.breath(t, 0.20, 160, 520, 4.4, 0.7, 0.8); this.glow(t + 0.2, [0, 1, 7], 0.03, 5, 0.6, 0.12); }
    else if (n === 'ringin') { this.glow(t, [7, 12, 16], 0.05, 3.4, 0.05, 0.05); this.breath(t, 0.26, 300, 1700, 1.8, 0.12); }
    else if (n === 'swarm') { this.glow(t, [13, 14, 19, 20], 0.024, 3.6, 0.3, 0.09); this.breath(t, 0.14, 700, 1300, 2.4, 0.5, 2.5); }
    else if (n === 'rise') { this.breath(t, 0.26, 120, 1500, 3.4, 0.75, 1.2); this.glow(t + 0.5, [13, 14, 18, 19, 20, 25], 0.022, 3.4, 0.2, 0.10); this.deep(t, 0.4, 36, 64, 2.4, 0.4); }
    else if (n === 'barrage') { this.deep(t, 0.6, 40, 82, 4.4, 0.7); this.glow(t, [0, 1, 6, 7, 13], 0.036, 5, 0.6, 0.08); }
    else if (n === 'twist') { this.breath(t, 0.38, 90, 480, 9, 0.35, 0.6); this.breath(t + 0.6, 0.18, 420, 1300, 7.5, 0.5, 2.2); this.deep(t, 0.4, 28, 44, 7, 0.4); }
    else if (n === 'inside') { this.breath(t, 0.4, 240, 900, 2.6, 0.2, 0.7); this.deep(t, 0.5, 44, 70, 2, 0.1); }
    else if (n === 'cloud') { this.breath(t, 0.16 + 0.05 * Math.min(2, d.v), 380, 1500, 1.6, 0.18, 0.5); }
    else if (n === 'boom') { this.deep(t, 0.6, 96, 30, 1.6, 0.006); this.hit(t, 0.4, 700, 0.4, 1.3, 'lowpass'); this.breath(t, 0.2, 1800, 300, 1.4, 0.02, 0.6); }
    else if (n === 'swing') this.breath(t, 0.42, 160, 900, 0.75, 0.35, 0.6);
    else if (n === 'slap') { this.deep(t, 0.9, 62, 22, 2.4, 0.006); this.hit(t, 0.6, 260, 0.4, 1.8, 'lowpass'); for (const [m, e] of [[0, 0], [1, 5], [6, -6]]) this.osc('triangle', hz(38 + m), t, 0.05, 5, 0.12, [this.fx, this.rev], e); }
    else if (n === 'over') { this.deep(t, 0.8, 50, 20, 4, 0.02); this.breath(t, 0.3, 600, 90, 4, 0.1); }
    else if (n === 'aim') { const k = this.osc('sine', 120, t, 0.7, 2.2, 0.09, [this.fx, this.rev]); k.frequency.exponentialRampToValueAtTime(420, t + 2.05); }
    else if (n === 'beam') { this.hit(t, 0.55, 180, 0.4, 2.2, 'lowpass'); this.deep(t, 0.3, 55, 30, 1.8); }
    else if (n === 'flash') { const D = d?.d ?? 600, w = t + 0.08 + D / 900, v = (d?.soft ? 0.12 : 0.42) * Math.max(0.35, 1 - D / 1500); if (D < 500 && !d?.soft) this.hit(w, v * 0.35, 1600, 0.5, 0.35); this.hit(w, v, 150, 0.4, 3.2, 'lowpass'); this.hit(w + 0.35, v * 0.6, 90, 0.5, 3.4, 'lowpass'); }
    else if (n === 'portal') { this.glow(t, [0, 4, 7, 11, 14], 0.05, 6, 0.3, 0.05); this.breath(t, 0.26, 150, 1800, 4.2, 0.4); this.deep(t, 0.4, 62, 26, 2.6, 0.05); }
    else if (n === 'ui') this.osc('sine', hz(this.note(7 + (d || 0) % 7)), t, 0.03, 0.7, 0.022, [this.rev]);
  }
}
