/* The factory hum. Every section you fill joins the band. */
const Sound = (() => {
  let ac, out, on = true, timer, next = 0, step = 0, parts = [0, 0, 0, 0, 0, 0, 0], noise;
  const hz = n => 220 * Math.pow(2, n / 12), roots = [0, -4, 3, -2];
  const penta = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24];
  function note(f, t, len, type, vol, slide) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02); }
  function hiss(t, len, freq, vol, q = 1) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + len); }
  const band = [ // creatures, sky, music, cooking, stories, making, growing
    (s, r, t, v) => { if ([3, 6, 11, 14].includes(s)) note(hz(r + 24 + penta[(s * 5) % 7]), t, .07, 'triangle', .05 * v, hz(r + 31)); },
    (s, r, t, v) => { if (s % 8 === 0) [12, 19].forEach(n => note(hz(r + n), t, 1.7, 'sine', .045 * v)); },
    (s, r, t, v) => { if ([0, 3, 6, 10, 12].includes(s)) note(hz(r + [0, 7, 12, 7, 3][[0, 3, 6, 10, 12].indexOf(s)] + 12), t, .34, 'triangle', .07 * v); if (s === 0 || s === 8) note(110, t, .16, 'sine', .16 * v, 44); },
    (s, r, t, v) => { if (s % 4 === 2) hiss(t, .06, 5200, .07 * v, .8); if (s === 7 || s === 15) hiss(t, .03, 2500, .06 * v, 3); },
    (s, r, t, v) => { if (s % 2 && (s * 7) % 5 < 3) hiss(t, .018, 3400, .09 * v, 5); if (s === 4) note(hz(r + 3), t, .8, 'sine', .06 * v); },
    (s, r, t, v) => { if (s === 4 || s === 12) { note(hz(31), t, .12, 'square', .016 * v); hiss(t, .05, 1700, .1 * v, 4); } },
    (s, r, t, v) => { if (s === 0 || s === 6 || s === 11) note(hz(r - 12), t, .5, 'triangle', .11 * v); }
  ];
  function pump() { while (next < ac.currentTime + .15) { const s = step % 16, r = roots[Math.floor(step / 32) % 4]; if (s === 0) note(hz(r - 12), next, 1.9, 'sine', .055); band.forEach((f, i) => parts[i] > .1 && f(s, r, next, parts[i])); next += .178 * (step % 2 ? .92 : 1.08); step++; } }
  return {
    start() { if (ac) return ac.resume(); const A = self.AudioContext || self.webkitAudioContext; if (!A) return; ac = new A(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = on ? .8 : 0; out.connect(c); c.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; next = ac.currentTime + .1; timer = setInterval(() => { if (ac.state === 'running') { if (next < ac.currentTime - 1) next = ac.currentTime; pump(); } }, 40); },
    toggle() { on = !on; if (out) out.gain.value = on ? .8 : 0; return on; }, get on() { return on; }, set on(v) { on = v; if (out) out.gain.value = v ? .8 : 0; },
    mix(p) { parts = p; },
    grab() { ac && (note(280 + Math.random() * 60, ac.currentTime, .06, 'triangle', .09, 420)); },
    place(n) { ac && note(hz(12 + penta[n % 11]), ac.currentTime, .22, 'triangle', .13); ac && hiss(ac.currentTime, .025, 900, .16, 1.5); },
    no() { ac && note(130, ac.currentTime, .16, 'triangle', .14, 90); },
    buy() { ac && [0, 7, 12].forEach((n, i) => note(hz(n + 12), ac.currentTime + i * .06, .2, 'triangle', .11)); },
    big() { ac && [0, 3, 7, 10, 12, 15, 19, 24].forEach((n, i) => note(hz(n), ac.currentTime + i * .1, 1.2, 'triangle', .1)); },
    step() { ac && hiss(ac.currentTime, .04, 260, .12, 1.2); }
  };
})();
