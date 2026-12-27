// What the seated one in Hush sounds like, and the ravines in Lull (see buddha.js, ravine.js). Made from the same few sounds as everything else in audio.js,
// and every one goes through snd.wrap so it gets its level and its side like the rest. A strike is heard before it is seen: the hand coming up grinds,
// the air it is about to push out of the way rises towards the moment it lands, and the landing is the lowest thing in the game.
const R = Math.random;
// a bell as big as a hill: partials that do not quite agree, a long tail
function bell(snd, t, f, v, dur) { for (const [m, a, d] of [[1, 1, 1], [2.76, 0.42, 0.55], [5.40, 0.22, 0.32], [8.93, 0.10, 0.2], [0.5, 0.5, 1.2]]) snd.osc('sine', f * m, t, 0.01, dur * d, v * a, [snd.fx, snd.rev], (R() - 0.5) * 6); }
// stone moving on stone: a low creak that will not stay on one note, and grit
function grind(snd, t, dur, v) { const a = snd.a, o = snd.osc('sawtooth', 38, t, dur * 0.3, dur, v * 0.35, [snd.fx, snd.rev]); o.frequency.setValueAtTime(34, t); o.frequency.linearRampToValueAtTime(52, t + dur * 0.6); o.frequency.linearRampToValueAtTime(41, t + dur);
  for (let i = 0; i < 9; i++) snd.hit(t + R() * dur, v * (0.25 + R() * 0.3), 300 + R() * 900, 1.5, 0.2 + R() * 0.3, 'bandpass'); const f = snd.hit(t, v * 0.5, 180, 0.8, dur, 'lowpass'); f.frequency.linearRampToValueAtTime(420, t + dur * 0.7); }
// air being pushed: a long breath of noise that opens and grows to its loudest at t + at
function rush(snd, t, at, v, f0 = 160, f1 = 1400) { const a = snd.a, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = snd.nb; fl.type = 'bandpass'; fl.Q.value = 0.9; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + at);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.3, t + at * 0.6); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(1e-4, t + at + 0.5); g.gain.linearRampToValueAtTime(0, t + at + 0.55); s.connect(fl); fl.connect(g); g.connect(snd.fx); g.connect(snd.rev); s.start(t, R() * 2); s.stop(t + at + 0.6); }
export function budSound(snd, n, d) {
  if (!snd.a || snd.a.state !== 'running') return; const t = snd.a.currentTime + 0.01, k = d && d.d != null ? Math.max(0.3, 1 - d.d / 2000) : 1;
  if (n === 'bd_wake') { bell(snd, t, 55, 0.22, 7); bell(snd, t + 0.03, 110.5, 0.06, 5); snd.swell('triangle', 41, 55, t, 2.2, 6, 0.14, 120, 500); grind(snd, t + 0.4, 2.2, 0.16); }
  else if (n === 'bd_rise' || n === 'bd_wind') { grind(snd, t, 1.2, 0.22); snd.swell('sine', 30, 44, t, 1.1, 2.0, 0.22, 80, 300); }
  else if (n === 'bd_aim') { rush(snd, t, 1.2, 0.34, 120, 900); snd.swell('sine', 46, 29, t, 1.2, 1.7, 0.30, 140, 90); snd.tick(t + 0.2, 1.0, 8, 0.05, 1200, 2600); }
  else if (n === 'bd_low') { rush(snd, t, 1.4, 0.26, 600, 2400); snd.swell('triangle', 70, 92, t, 1.4, 2, 0.08, 300, 1200); }
  else if (n === 'bd_slam') { const o = snd.osc('sine', 62, t, 0.004, 2.6, 0.9, [snd.fx, snd.rev]); o.frequency.exponentialRampToValueAtTime(24, t + 0.9); snd.osc('sine', 31, t, 0.01, 3.4, 0.5, [snd.fx]); snd.hit(t, 0.8, 140, 0.7, 1.6, 'lowpass'); snd.hit(t, 0.4, 900, 0.8, 0.5); for (let i = 0; i < 14; i++) snd.hit(t + 0.05 + R() * 1.3, 0.12 * (1 - i / 14), 1400 + R() * 3600, 3, 0.06); bell(snd, t + 0.02, 41, 0.1, 5); }
  else if (n === 'bd_swing') { rush(snd, t, 0.42, 0.55, 260, 2000); const o = snd.osc('sine', 80, t + 0.3, 0.02, 0.9, 0.3, [snd.fx, snd.rev]); o.frequency.exponentialRampToValueAtTime(36, t + 1.1); }
  else if (n === 'bd_lift') grind(snd, t, 1.4, 0.12);
  // the eyes: a hum that rises with the light in them, then the crack and the roll of it off the mountains
  else if (n === 'bd_eye') { const T = d?.T || 1.4; snd.swell('sine', 55, 110, t, T, T + 0.3, 0.16, 200, 900); snd.swell('triangle', 82.5, 165, t, T, T + 0.3, 0.06, 300, 1400); bell(snd, t, 165, 0.03, 2); rush(snd, t, T, 0.12, 300, 3000); }
  else if (n === 'bd_bolt') { snd.hit(t, 0.9, 2600, 0.6, 0.12); snd.hit(t, 0.7, 900, 0.7, 0.4); for (let i = 0; i < 10; i++) snd.hit(t + 0.02 + R() * 0.25, 0.25 * (1 - i / 10), 2000 + R() * 5000, 4, 0.03); const o = snd.osc('sine', 70, t + 0.05, 0.01, 3.2, 0.7, [snd.fx, snd.rev]); o.frequency.exponentialRampToValueAtTime(28, t + 1.6); snd.hit(t + 0.3, 0.35, 120, 0.6, 2.8, 'lowpass'); }
  // a monk lets go of the robe and starts down its line: a small creak of silk and a little bell
  else if (n === 'bd_monk') { bell(snd, t, 330 * (1.2 - (d?.k || 1) * 0.3), 0.018 * k, 2.5); snd.tick(t + 0.1, 0.6, 5, 0.03, 900, 1800); }
  else if (n === 'bd_knock') { snd.knock(t, 140, 0.4, 0.4, 900); snd.hit(t, 0.25, 700, 0.9, 0.3, 'lowpass'); }
  else if (n === 'bd_rest') { bell(snd, t, 55, 0.12, 8); snd.swell('triangle', 55, 41, t, 2.5, 6, 0.08, 400, 120); }
  else if (n === 'bd_hit') { snd.knock(t, 60, 0.5, 0.6, 700); snd.hit(t, 0.5, 400, 0.8, 0.6, 'lowpass'); }
  else if (n === 'bd_graze') { snd.pluck(snd.note(14), t, 0.08, [snd.fx, snd.rev], 1.2); snd.pluck(snd.note(18), t + 0.07, 0.06, [snd.fx, snd.rev], 1.2); }
  // the ravine: the air closes in round you and rings off the walls, and comes out after you as you leave
  else if (n === 'rv_in') { rush(snd, t, 0.5, 0.3, 300, 1800); bell(snd, t + 0.1, 98, 0.035 * k, 3.5); }
  else if (n === 'rv_out') { rush(snd, t, 0.4, 0.25, 900, 3000); }
  else if (n === 'rv_under') { const o = snd.osc('sine', 72, t, 0.02, 0.8, 0.25, [snd.fx, snd.rev]); o.frequency.exponentialRampToValueAtTime(48, t + 0.5); rush(snd, t, 0.18, 0.3, 400, 1500); }
  else if (n === 'rv_water') { for (let i = 0; i < 3; i++) snd.hit(t + R() * 0.12, 0.05 * (d?.k ?? 1), 1400 + R() * 2600, 6, 0.05 + R() * 0.05); }
}
