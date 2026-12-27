// What the things out to get you sound like (see foes.js), made from the same few sounds as everything else in audio.js. Every one of them warns you by ear as well as by eye.
// And a layer on top of every hit, for what was hit: a tick off rock, a ring off glass, a splash off the sea, a crackle off fire.
const TOK = { climber: 'rock', ram: 'rock', spire: 'rock', stone: 'rock', ruin: 'rock', twin: 'glass', fin: 'glass', turtle: 'water', serpent: 'water', crawler: 'fire', beam: 'fire', ember: 'fire', jelly: 'glow', snail: 'glow', maw: 'bone', keeper: 'wood' };
export function foeSound(S, n, d, far = 0) {
  if (!S || !S.a || S.a.state !== 'running') return; const t = S.a.currentTime + 0.005, v = Math.max(0.12, 1 - far / 700), R = Math.random, o = [S.fx, S.rev];
  if (n === 'bounce' || n === 'hurt') { const k = TOK[n === 'hurt' ? d?.t : d?.k]; if (!k) return; const g = n === 'hurt' ? 1.3 : 1;
    if (k === 'rock') { for (let i = 0; i < 3; i++) S.hit(t + i * 0.03 + R() * 0.02, 0.07 * g, 1400 + R() * 1600, 3, 0.09); }
    else if (k === 'glass') { S.clang(t, 640 + R() * 120, 0.012 * g, 1.1); for (let i = 0; i < 5; i++) S.hit(t + R() * 0.12, 0.03 * g, 4200 + R() * 3000, 8, 0.07); }
    else if (k === 'water') S.breath(t, 0.12 * g, 500, 1600, 0.6, 0.08, 0.5);
    else if (k === 'fire') { for (let i = 0; i < 6; i++) S.hit(t + R() * 0.25, 0.05 * g, 1800 + R() * 3000, 2, 0.04); }
    else if (k === 'glow') S.glow(t, [11, 14], 0.016, 1.4, 0.05, 0.04);
    else if (k === 'bone') { S.hit(t, 0.08, 900, 2, 0.12); S.hit(t + 0.04, 0.05, 2400, 4, 0.06); }
    else if (k === 'wood') S.hit(t, 0.1, 600, 3, 0.2); return; }
  // the mouth: its plates rattle as it lifts them, it snaps like a trap, and it crunches when it gets you
  if (n === 'fo_wake') { for (let i = 0; i < 16; i++) S.hit(t + i * 0.055 + R() * 0.02, 0.022 + i * 0.003, 2600 + R() * 2400, 7, 0.05); S.breath(t, 0.08, 110, 420, 1.1, 0.8, 1.4); }
  else if (n === 'fo_snap') { S.hit(t, 0.4 * v, 3000, 1.5, 0.09); S.hit(t, 0.3 * v, 260, 0.6, 0.5, 'lowpass'); S.clang(t, 190, 0.025 * v, 0.6); S.deep(t, 0.3 * v, 95, 38, 0.6, 0.004); }
  else if (n === 'fo_bite') { for (let i = 0; i < 5; i++) S.hit(t + i * 0.035, 0.16, 600 + R() * 900, 1.5, 0.12); S.deep(t, 0.5, 72, 24, 1.1, 0.004); S.hit(t, 0.32, 220, 0.5, 0.9, 'lowpass'); }
  // a close one: rushing air, and a bright little chord
  else if (n === 'fo_graze') { S.breath(t, 0.16, 400, 2600, 0.7, 0.12, 0.6); S.glow(t + 0.02, d?.k === 'ember' ? [4, 9] : [7, 11, 14], 0.026, 1.8, 0.06, 0.05); }
  // the cloud: a long low note while it holds the air, a breath in as it gets ready, and the whole column going up when it lets go
  else if (n === 'fo_hold') { const k = S.osc('triangle', 66, t, 0.6, 3.2, 0.06 * v, o); k.frequency.linearRampToValueAtTime(52, t + 3); S.breath(t, 0.06 * v, 90, 220, 3.2, 0.3, 1.5); }
  else if (n === 'fo_ready') { S.breath(t, 0.16 * v, 140, 900, 1.2, 0.92, 1.2); S.glow(t + 0.5, [0, 4], 0.018 * v, 1.6, 0.4, 0.2); }
  else if (n === 'fo_out') { S.breath(t, 0.3 * v, 300, 2200, 2.0, 0.15, 0.6); S.deep(t, 0.22 * v, 40, 72, 1.6, 0.1); S.glow(t + 0.05, [0, 4, 7], 0.03 * v, 2.6, 0.1, 0.07); }
  else if (n === 'fo_lift') { S.glow(t, [0, 4, 7, 11], 0.04, 3, 0.06, 0.05); S.breath(t, 0.3, 300, 1800, 1.6, 0.2); }
  else if (n === 'fo_damp') { S.hit(t, 0.3, 180, 0.6, 0.6, 'lowpass'); S.breath(t, 0.2, 420, 120, 1.0, 0.05, 0.5); }
  // the fins: they ring as the swell lifts them, and they break like glass
  else if (n === 'fo_rise') { S.glow(t, [9, 14, 16], 0.02 * v, 2.4, 0.3, 0.12); S.breath(t, 0.1 * v, 500, 1500, 1.6, 0.4, 0.5); }
  else if (n === 'fo_fin') { for (let i = 0; i < 18; i++) S.hit(t + R() * 0.3, 0.05, 3000 + R() * 5000, 6, 0.08); S.clang(t, 520, 0.03, 1.4); S.breath(t, 0.22, 600, 1700, 0.9, 0.1, 0.5); S.deep(t, 0.3, 80, 30, 0.7, 0.004); }
  // the embers: a crackle that climbs, then a dull bang
  else if (n === 'fo_warm') { for (let i = 0; i < 10; i++) S.hit(t + i * 0.07 + R() * 0.03, 0.012 + i * 0.004, 1200 + R() * 2200, 2, 0.04); S.breath(t, 0.07 * v, 200, 900, 0.9, 0.6, 0.4); }
  else if (n === 'fo_flare') { for (let i = 0; i < 7; i++) S.hit(t + i * 0.04, 0.03 + i * 0.008, 1500 + R() * 2500, 2, 0.05); const k = S.osc('sawtooth', 140, t, 0.25, 0.4, 0.012 * v, S.fx); k.frequency.exponentialRampToValueAtTime(520, t + 0.32); }
  else if (n === 'fo_pop') { const k = Math.max(0.1, 1 - (d?.d || 0) / 260); S.deep(t, 0.4 * k, 100, 34, 0.8, 0.004); S.hit(t, 0.3 * k, 700, 0.5, 0.7, 'lowpass'); for (let i = 0; i < 6; i++) S.hit(t + R() * 0.3, 0.05 * k, 2000 + R() * 3000, 2, 0.05); }
  else if (n === 'fo_burn') { S.breath(t, 0.24, 2400, 500, 1.2, 0.03, 0.4); S.deep(t, 0.35, 70, 30, 0.8, 0.004); }
  // the ice: a glassy tick as you touch it, ticks as it cracks, a groan when it has had enough, and then it goes
  else if (n === 'fo_ice') S.osc('sine', 2300, t, 0.005, 0.5, 0.02, o);
  else if (n === 'fo_crack') { const k = typeof d?.k === 'number' ? Math.min(1, d.k) : 0; S.hit(t, 0.05 + k * 0.08 + (d?.hard ? 0.12 : 0), 2600 + R() * 2200, 6, 0.06); if (k > 0.45 || d?.hard) { const c = S.osc('sawtooth', 130 + R() * 40, t, 0.05, 0.45, 0.012 + k * 0.012, S.fx); c.frequency.exponentialRampToValueAtTime(70, t + 0.4); } }
  else if (n === 'fo_break') { for (let i = 0; i < 24; i++) S.hit(t + R() * 0.4, 0.06, 2500 + R() * 5000, 5, 0.09); S.clang(t, 820, 0.02, 1.0); S.breath(t + 0.05, 0.3, 300, 1200, 1.3, 0.1, 0.4); S.deep(t, 0.45, 60, 24, 1.2, 0.004); }
}
