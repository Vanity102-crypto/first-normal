// What moving water sounds like. All of it goes out through the game's own mix (audio.js wrap, called from main.js), and every one has
// something in the middle of the range too, so a phone speaker still gives it away.
// A tidal wave is heard before it is seen properly: a hiss as the sea pulls back, then a roar that keeps growing until it is on you.
export function wsound(S, n, d) {
  if (!S?.a || S.a.state !== 'running') return; const t = S.a.currentTime + 0.01, r = Math.random();
  // the bubbles of something going under: little rising chirps
  const glug = (t0, k, v) => { for (let i = 0; i < k; i++) { const f = 380 + Math.random() * 700, o = S.osc('sine', f, t0 + i * 0.045 + Math.random() * 0.03, 0.004, 0.09, v * (1 - i / k * 0.6), S.fx); o.frequency.exponentialRampToValueAtTime(f * 1.9, t0 + i * 0.045 + 0.08); } };
  if (n === 'wt_touch') { const v = Math.min(1, Math.abs(d?.v || 8) / 30) * 0.8 + 0.2; S.hit(t, 0.12 * v, 650 + r * 300, 0.7, 0.32); S.breath(t, 0.06 * v, 900, 2400, 0.5, 0.08, 0.6); S.hit(t, 0.08 * v, 220, 0.6, 0.4, 'lowpass'); }
  else if (n === 'wt_dive') { S.deep(t, 0.22, 110, 42, 0.55, 0.005); S.hit(t, 0.16, 520, 0.6, 0.45); S.breath(t, 0.1, 1400, 260, 0.9, 0.05, 0.6); glug(t + 0.12, 9, 0.025); }
  else if (n === 'wt_up') { S.breath(t, 0.13, 300, 2200, 0.7, 0.18, 0.5); S.hit(t, 0.1, 800, 0.6, 0.4); glug(t, 5, 0.018); }
  else if (n === 'wt_tide') { // it comes: the sea drawing out, a low roar growing, the wall arriving
    S.breath(t, 0.12, 1800, 500, 2.6, 0.5, 0.7); S.deep(t + 0.6, 0.34, 26, 38, 7.4, 0.85); S.breath(t + 0.8, 0.30, 70, 420, 7.2, 0.9, 0.45); S.breath(t + 2.2, 0.12, 400, 1600, 5.6, 0.92, 0.6); S.hit(t + 4.5, 0.12, 160, 0.4, 3.4, 'lowpass'); S.tick(t + 3.6, 3.2, 18, 0.03, 900, 3200); }
  else if (n === 'wt_break') { S.hit(t, 0.4, 150, 0.4, 3.6, 'lowpass'); S.deep(t, 0.4, 60, 24, 2.6, 0.01); S.breath(t, 0.26, 2600, 260, 3.4, 0.04, 0.5); S.knock(t, 110, 0.2, 0.5, 1400); S.tick(t + 0.1, 2, 26, 0.05, 700, 3400); }
  else if (n === 'wt_slam') { S.hit(t, 0.5, 200, 0.4, 2.2, 'lowpass'); S.deep(t, 0.5, 80, 26, 1.4, 0.005); S.breath(t, 0.3, 2800, 300, 2.2, 0.03, 0.5); S.knock(t, 130, 0.25, 0.4, 1500); }
  else if (n === 'wt_whirl') { S.breath(t, 0.2, 160, 520, 3.4, 0.45, 1.8); S.deep(t, 0.2, 38, 30, 3, 0.4); S.swell('triangle', 180, 120, t, 1, 3, 0.02, 600, 300); glug(t + 0.6, 8, 0.015); }
  else if (n === 'wt_eye') { if (d?.under) { S.deep(t, 0.4, 70, 28, 1.2, 0.01); glug(t, 14, 0.03); S.breath(t, 0.2, 1200, 160, 1.4, 0.05, 0.5); } else { S.breath(t, 0.32, 200, 2400, 1.4, 0.15, 0.5); S.hit(t, 0.2, 700, 0.6, 0.8); S.deep(t, 0.3, 50, 90, 0.8, 0.05); } }
  else if (n === 'wt_mantle') { glug(t, 12, 0.02); S.breath(t, 0.05, 300, 700, 1.2, 0.3, 1); }
  else if (n === 'wt_coil') { for (const [m, k] of [[0, 1], [7, 0.6], [12, 0.4]]) S.osc('sine', 660 * 2 ** (m / 12) * (1 + r * 0.03), t + m * 0.01, 0.01, 1.2, 0.012 * k, [S.fx, S.rev]); S.breath(t, 0.04, 1200, 3000, 0.6, 0.2, 2); }
}
