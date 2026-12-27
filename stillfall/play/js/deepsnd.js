// What the deep sounds like (abyss.js calls in here). Under the water everything is heard through it: the high end goes, more the deeper you are.
// Down past the light there is a low hum you feel more than hear, the vents roar when you are close to one, the currents rush past,
// a lure rings like glass when it opens, and now and then one of the big ones far off calls out, very low and very slow.
// It all goes through the game's own sound (audio.js), and it is quiet until the sound has started.
const ss = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export class DeepSound {
  constructor() { this.ok = false; this.callT = 6; this.cur = 0; }
  init(S) {
    const a = S.a, g = (v, to) => { const n = a.createGain(); n.gain.value = v; n.connect(to); return n; }; this.S = S; this.ok = true;
    // the water itself: a lowpass between everything and the speakers, wide open until you go under
    if (S.cmp && S.master) { const f = this.lp = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 22000; f.Q.value = 0.5; S.master.disconnect(); S.master.connect(f); f.connect(S.cmp); }
    // the hum of the dark: two low tones a fifth apart that drift against each other
    this.hum = g(0, S.fx); for (const [f, v] of [[41.2, 0.6], [61.7, 0.35], [82.4, 0.12]]) { const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 8; const k = g(v, this.hum); o.connect(k); o.start(); }
    const noise = (type, f, q, rate) => { const s = a.createBufferSource(), fl = a.createBiquadFilter(), v = g(0, S.fx); s.buffer = S.nb; s.loop = true; s.playbackRate.value = rate; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); fl.connect(v); s.start(0, Math.random() * 2); return [v, fl]; };
    [this.press] = noise('lowpass', 120, 0.4, 0.5); // the weight of the water, a pressure you can hear
    [this.vent, this.ventF] = noise('lowpass', 160, 0.8, 0.7); // a vent close by
    [this.rush, this.rushF] = noise('bandpass', 700, 0.9, 1); // a current going past
  }
  set(n, v, k = 0.4) { if (n) n.gain.setTargetAtTime(v, this.S.a.currentTime, k); }
  update(V, st, D, own, dt) {
    const S = D.snd; if (!S?.a || !S.on) return; if (!this.ok) this.init(S); const a = S.a, t = a.currentTime, sub = D.sub, dm = D.dm || 0, p = st.p, live = !!p;
    if (this.lp) this.lp.frequency.setTargetAtTime(sub > 0.5 ? 380 + 2600 * Math.exp(-dm / 160) : 22000, t, sub > 0.5 ? 0.12 : 0.05);
    this.set(this.hum, sub * ss((dm - 120) / 400) * 0.16); this.set(this.press, sub * (0.03 + 0.07 * ss(dm / 600)));
    this.cur += ((p?.cur || 0) - this.cur) * Math.min(1, dt * 4); this.set(this.rush, sub * this.cur * 0.22, 0.2); this.rushF?.frequency.setTargetAtTime(500 + 600 * this.cur, t, 0.3);
    // the nearest vent, and the big ones calling
    let vd = 1e9; const L = own && D.abyss?.lay; if (L && live) { for (const o of L.ve) { const d = Math.hypot(o.x - p.x, o.g + o.h - p.y, D.abyss.base + o.s - p.s); if (d < vd) vd = d; } }
    this.set(this.vent, ss((140 - vd) / 120) * 0.3, 0.3);
    if (L && live && sub > 0.5) { this.callT -= dt; let near = 1e9; for (const o of L.dr) if (o.at) near = Math.min(near, Math.hypot(o.at[0] - p.x, o.at[2] + D.abyss.base - p.s)); if (this.callT <= 0 && near < 1400) { this.callT = 13 + Math.random() * 10; this.call(Math.max(0.25, 1 - near / 1600)); } }
  }
  // one of the big ones, far off: a long low moan that bends down, with a ghost of it an octave up
  call(v) { const S = this.S, t = S.a.currentTime + 0.05, f = 52 + Math.random() * 14;
    for (const [m, k, ty] of [[1, 0.22, 'sine'], [2.01, 0.07, 'triangle'], [3.02, 0.03, 'sine']]) { const o = S.osc(ty, f * m, t, 1.6, 7.5, k * v, [S.fx, S.rev]); o.frequency.setValueAtTime(f * m * 1.12, t); o.frequency.linearRampToValueAtTime(f * m, t + 2.2); o.frequency.linearRampToValueAtTime(f * m * 0.82, t + 7); } }
  // a lure opening: a glass note and a soft breath of bubbles. Which note depends on its colour
  lure(c, d) { const S = this.S; if (!S?.a) return; const t = S.a.currentTime + 0.02, v = Math.max(0.2, 1 - d / 40), m = [79, 83, 74][c] || 79;
    S.osc('sine', hz(m), t, 0.004, 2.6, 0.05 * v, [S.fx, S.rev]); S.osc('sine', hz(m + 7) * 1.002, t + 0.07, 0.004, 1.8, 0.025 * v, [S.fx, S.rev]); S.hit(t, 0.05 * v, 900, 0.7, 0.8); }
  off() { if (!this.ok) return; const t = this.S.a.currentTime; this.lp?.frequency.setTargetAtTime(22000, t, 0.05); for (const n of [this.hum, this.press, this.vent, this.rush]) n.gain.setTargetAtTime(0, t, 0.2); }
}
