// What the wolf of Cinder sounds like (audio.js ward() asks here first; every call is already inside snd.wrap, so it goes through the mix).
// A dog's growl is a low buzz broken up thirty times a second, so that is how his is made: a low saw, chopped by a fast pulse, through a throat.
// He has three throats, so three of them a little apart. Every move has its own sound that starts with its warning and peaks as it lands,
// and each has something in the middle of the range too, so a phone speaker still gives it away.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// a growl: f the buzz, r how fast it is broken up, from f0 to f1 over dur. lp the throat
function growl(S, t, v, f0, f1, dur, r = 28, lp = 520, at = 0.12) {
  const a = S.a, o = a.createOscillator(), m = a.createOscillator(), mg = a.createGain(), g = a.createGain(), fl = a.createBiquadFilter(), out = a.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur * 0.85);
  m.type = 'square'; m.frequency.setValueAtTime(r, t); m.frequency.linearRampToValueAtTime(r * 1.25, t + dur); mg.gain.value = 0.5; g.gain.value = 0.5; m.connect(mg); mg.connect(g.gain);
  fl.type = 'lowpass'; fl.frequency.setValueAtTime(lp, t); fl.frequency.linearRampToValueAtTime(lp * 1.6, t + dur * 0.6); fl.Q.value = 3;
  out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(v, t + at); out.gain.setValueAtTime(v, t + Math.max(at, dur - 0.3)); out.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  o.connect(g); g.connect(fl); fl.connect(out); out.connect(S.fx); out.connect(S.rev); o.start(t); m.start(t); o.stop(t + dur + 0.05); m.stop(t + dur + 0.05);
}
// three throats at once, each its own pitch
const three = (S, t, v, f0, f1, dur, r, lp, at, n = 3) => { for (let i = 0; i < n; i++) growl(S, t + i * 0.05, v * (i ? 0.7 : 1), f0 * [1, 1.19, 0.84][i], f1 * [1, 1.19, 0.84][i], dur - i * 0.05, r * [1, 1.13, 0.9][i], lp, at); };
// chain: links knocking together, n of them over T
const chain = (S, t, T, n, v, f = 2600) => { for (let i = 0; i < n; i++) { const u = Math.random(); S.hit(t + u * T, v * (0.5 + 0.5 * Math.random()), f + Math.random() * 1800, 12, 0.07); if (Math.random() < 0.3) S.osc('triangle', 900 + Math.random() * 1400, t + u * T, 0.002, 0.18, v * 0.25, [S.fx, S.rev]); } };
// a foot, a body or a ball of fire coming down: d how far from you
const thud = (S, t, v, d = 0) => { const k = clamp(1 - d / 6500, 0.12, 1); S.deep(t, 0.55 * v * k, 70, 24, 1.6, 0.004); S.hit(t, 0.3 * v * k, 220, 0.6, 1.2, 'lowpass'); S.knock(t, 95, 0.3 * v * k, 0.5, 900); S.hit(t + 0.02, 0.12 * v * k, 900, 0.8, 0.5); S.tick(t + 0.05, 0.8, 10, 0.05 * v * k, 700, 2400); };

export function wolfSound(S, n, d, t) {
  const near = d.s != null && S.at != null ? clamp(1 - Math.abs(d.s - S.at) / 8000, 0.25, 1) : 0.8;
  if (n === 'wd_wake') { three(S, t + 0.8, 0.10, 46, 58, 3.4, 22, 380, 1.2); S.deep(t, 0.3, 34, 27, 4.4, 0.6); S.breath(t, 0.14, 70, 260, 4.2, 0.5, 2.2); return true; }
  if (n === 'wd_eye') { growl(S, t, 0.07, [52, 62, 44][d.i ?? 0], [60, 72, 52][d.i ?? 0], 1.4, 30, 480, 0.2); S.breath(t, 0.05, 900, 2400, 1.0, 0.1, 3); return true; }
  if (n === 'wd_rise') { chain(S, t, 1.4, 26, 0.06 * near); S.swell('sawtooth', 48, 40, t, 0.5, 1.6, 0.03 * near, 200, 600); S.hit(t + 0.6, 0.14 * near, 300, 0.6, 1.2, 'lowpass'); return true; }
  if (n === 'wd_roar') { three(S, t, 0.15, 62, 96, 2.2, 32, 900, 0.18); S.breath(t, 0.26, 180, 1500, 2.2, 0.15, 0.7); S.deep(t, 0.38, 54, 30, 2.3, 0.1); S.hit(t, 0.08, 1300, 1.5, 1.6); return true; }
  if (n === 'wd_leap') { S.breath(t, 0.22, 140, 900, 1.3, 0.35, 0.6); growl(S, t, 0.06, 70, 50, 0.7, 34, 600, 0.05); chain(S, t + 0.1, 1.0, 18, 0.045 * near); return true; }
  if (n === 'wd_boom' && d.land) { thud(S, t, 1, d.d); chain(S, t + 0.05, 0.6, 12, 0.04); return true; }
  if (n === 'wd_boom') { const k = d.near ? 1.4 : 1; thud(S, t, 0.7 * k, d.d); S.breath(t, 0.16 * k * clamp(1 - (d.d || 0) / 900, 0.15, 1), 1600, 240, 1.3, 0.02, 0.6); return true; }
  // fire balls: the heads draw breath and the throats light, then each ball goes up with a cough of fire and a whistle that falls as it comes down
  if (n === 'wd_charge') { const T = d.T || 0.85; three(S, t, 0.07, 58, 88, T + 0.3, 30, 700, T * 0.8); S.breath(t, 0.12, 300, 1400, T + 0.2, 0.9, 1.2); return true; }
  if (n === 'wd_fire') { S.breath(t, 0.24, 1300, 200, 0.6, 0.02, 0.6); S.knock(t, 140, 0.18, 0.3, 1000); S.swell('triangle', 1300, 380, t + 0.1, 0.25, 1.5, 0.03, 3000, 1400); return true; }
  // breath: one throat lit for a long second, then a roar of fire that pours for a second and a half
  if (n === 'wd_rear') { const W = d.W || 1; growl(S, t, 0.11, 50, 74, W + 0.2, 26, 520, W * 0.9); S.breath(t, 0.10, 200, 900, W, 0.95, 1.4); S.tick(t, W, 10, 0.03, 600, 1600); return true; }
  if (n === 'wd_breath') { S.breath(t, 0.34, 400, 1100, 1.7, 0.06, 0.5); S.breath(t, 0.16, 2200, 3400, 1.6, 0.1, 1.2); S.deep(t, 0.3, 60, 40, 1.6, 0.05); growl(S, t, 0.08, 70, 60, 1.6, 36, 1400, 0.05); return true; }
  // three throats filling one after another, so the ear counts them, then all three let go together (wd_breath)
  if (n === 'wd_tri') { const W = d.W || 1.2; for (let i = 0; i < 3; i++) { growl(S, t + i * W * 0.22, 0.09, 62 * [1, 1.26, 1.5][i], 84 * [1, 1.26, 1.5][i], W * (1 - i * 0.2) + 0.15, 30, 800, 0.1); S.breath(t + i * W * 0.22, 0.09, 700, 2200, W * 0.5, 0.8, 1.6); } S.tick(t, W, 14, 0.035, 700, 2600); return true; }
  // the last howl, every head at once, up and up, then broken off as the chain takes him
  if (n === 'wd_howl') { for (let i = 0; i < 3; i++) { const f = 196 * [1, 1.189, 1.498][i], o = S.osc('sawtooth', f, t + i * 0.18, 0.5, 3.4, 0.0, [S.fx, S.rev]), fl = S.a.createBiquadFilter(), g = S.a.createGain(); fl.type = 'bandpass'; fl.frequency.value = 760; fl.Q.value = 2.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.6 + i * 0.18); g.gain.setValueAtTime(0.16, t + 1.5); g.gain.exponentialRampToValueAtTime(0.0004, t + 3.4); o.connect(fl); fl.connect(g); g.connect(S.fx); g.connect(S.rev); o.frequency.setValueAtTime(f * 0.7, t); o.frequency.linearRampToValueAtTime(f * 1.5, t + 0.9 + i * 0.1); o.frequency.setValueAtTime(f * 1.5, t + 1.5); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 3.3); } three(S, t + 0.1, 0.12, 70, 110, 2.2, 34, 1100, 0.3); S.deep(t, 0.4, 50, 28, 3, 0.2); return true; }
  // his chest: chains let go one by one, the bars drop, and the furnace behind them comes up to a roar
  if (n === 'wd_chest') { const W = d.W || 3; S.deep(t, 0.35, 30, 46, W + 0.4, W * 0.9); S.breath(t, 0.20, 120, 900, W + 0.3, 0.92, 0.8); three(S, t + 0.2, 0.09, 44, 78, W, 20, 420, W * 0.8); for (let i = 0; i < 5; i++) { S.clang(t + W * (0.34 + i * 0.09), 74 + i * 9, 0.05, 1.8); S.hit(t + W * (0.34 + i * 0.09), 0.18, 320, 0.7, 0.5, 'lowpass'); } chain(S, t + W * 0.3, W * 0.5, 40, 0.06); S.tick(t, W, 18, 0.035, 500, 2200); return true; }
  if (n === 'wd_pour') { S.deep(t, 0.55, 62, 26, 5.2, 0.08); S.breath(t, 0.36, 160, 700, 5.6, 0.12, 0.5); S.breath(t + 0.3, 0.14, 1400, 3200, 5, 0.3, 0.9); S.hit(t, 0.4, 260, 0.5, 3.4, 'lowpass'); S.tick(t + 0.4, 4.6, 40, 0.05, 300, 1600); return true; }
  // one head on its own: a growl to itself, or its teeth coming together
  if (n === 'wd_mutter') { const f = [40, 33, 48][d.i || 0]; if (d.k === 'snap') { growl(S, t, 0.05 * near, f * 1.3, f * 2, 0.5, 34, 900, 0.1); S.clang(t + 0.72, 260, 0.022 * near, 0.5); S.hit(t + 0.72, 0.16 * near, 700, 0.8, 0.22); } else growl(S, t, 0.075 * near, f, f * 0.86, 2.2, 21, 620, 0.35); return true; }
  // a fountain of lava going up somewhere off to the side
  if (n === 'wd_vent') { S.deep(t, 0.2 * near, 60, 30, 1.6, 0.03); S.breath(t, 0.10 * near, 300, 900, 1.8, 0.12, 0.6); return true; }
  // the chain lifted: a whirl that climbs, then a crack along the ground
  if (n === 'wd_warn') { chain(S, t, 1.0, 22, 0.05); S.swell('sawtooth', 60, 120, t, 0.9, 1.2, 0.035, 300, 1600); S.tick(t, 1.0, 14, 0.04, 1400, 3600); return true; }
  if (n === 'wd_lash') { S.hit(t, 0.4, 2400, 0.7, 0.25); S.hit(t, 0.32, 420, 0.6, 0.8, 'lowpass'); S.deep(t, 0.4, 80, 30, 1.1, 0.004); chain(S, t, 0.5, 20, 0.07); S.clang(t, 140, 0.03, 0.9); return true; }
  // the paws: down they come and the ground breaks
  if (n === 'wd_slam') { thud(S, t, 1.4); S.breath(t + 0.1, 0.24, 300, 1300, 2.4, 0.4, 0.6); S.hit(t + 0.15, 0.1, 1400, 1, 2.4); return true; }
  if (n === 'wd_crouch') { const W = d.W || 1; three(S, t, 0.09, 40, 70, W + 0.25, 24, 420, W * 0.85, 2); S.tick(t, W, 8, 0.03, 500, 1200); return true; }
  if (n === 'wd_lunge') { S.breath(t, 0.4, 220, 1800, 1.0, 0.3, 0.5); three(S, t, 0.12, 80, 60, 0.9, 40, 1200, 0.04); return true; }
  if (n === 'wd_crash') { thud(S, t, 1.6); chain(S, t, 0.5, 10, 0.05); return true; }
  // a ring bursts: iron giving way, a chain whipping back, the head it fed choking out
  if (n === 'wd_hit') { S.clang(t, 96, 0.08, 3.2); S.clang(t + 0.04, 151, 0.05, 2.4); S.hit(t, 0.55, 1800, 0.8, 0.5); S.deep(t, 0.6, 70, 22, 2.4, 0.004); chain(S, t + 0.05, 1.2, 40, 0.08); S.glow(t + 0.25, [0, 7, 11], 0.03, 3.4, 0.1, 0.12); growl(S, t + 0.3, 0.12, 90, 40, 1.6, 26, 900, 0.05); return true; }
  if (n === 'wd_crack') { S.clang(t, 128, 0.07, 2.2); S.clang(t + 0.05, 201, 0.04, 1.6); S.hit(t, 0.45, 1500, 0.8, 0.4); S.deep(t, 0.4, 80, 28, 1.6, 0.004); chain(S, t + 0.04, 0.8, 24, 0.07); growl(S, t + 0.25, 0.09, 100, 50, 1.1, 26, 900, 0.05); return true; }
  if (n === 'wd_miss') { chain(S, t, 0.4, 8, 0.04); S.knock(t, 180, 0.12, 0.3, 1400); return true; }
  // beaten: a howl from the heads he has left, as the chain drags him under
  if (n === 'wd_sleep') { for (let i = 0; i < 3; i++) { const o = S.osc('triangle', 220 * [1, 1.26, 0.8][i], t + 0.3 + i * 0.35, 0.5, 4.2, 0.05, [S.fx, S.rev]); o.frequency.setValueAtTime(220 * [1, 1.26, 0.8][i], t + 0.3 + i * 0.35); o.frequency.linearRampToValueAtTime(380 * [1, 1.26, 0.8][i], t + 1.2 + i * 0.35); o.frequency.exponentialRampToValueAtTime(150 * [1, 1.26, 0.8][i], t + 4.2 + i * 0.35); }
    S.bell(t, 36.7, 0.08, 10); S.deep(t, 0.5, 60, 22, 3, 0.01); return true; }
  if (n === 'wd_drag') { chain(S, t, 2.6, 60, 0.06); S.breath(t, 0.2, 120, 500, 3.4, 0.3, 0.8); S.deep(t, 0.4, 40, 24, 3.4, 0.4); for (let i = 0; i < 14; i++) S.knock(t + 0.3 + Math.random() * 2.8, 60 + Math.random() * 40, 0.12, 0.4, 500); return true; }
  return false;
}
