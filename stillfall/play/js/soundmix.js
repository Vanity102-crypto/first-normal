// How loud every sound is against the others, in dB. Measured offline, not set by ear: every sound was rendered with an OfflineAudioContext
// and its loudness taken the way broadcast meters do (LUFS, the loudest 400 ms of it), then moved to where the plan puts it.
// The plan, as it comes out of the speakers: the music of every world at about -22 LUFS, the air of a world about -28 (Squall's storm about -24),
// small things like a pop or the menu under the music (-34 to -28), the things you do about level with it (-24 to -19),
// big moments a few dB over (-18 to -16, every attack of the warden among them) and only the biggest of all at about -14.
// Keys are the names sent to snd.ev, n_ for snd.near, s_ for the soul stage, c_ for the calls in the air of a world.
export const LIFT = 0.65; // the level everything goes in to the glue and the limiter at. They add about 8 dB back, so this is about -4 dB
export const MIX = {
  // what you do, what the world does
  jet_sup: -1.5, split: 3.5, violet: 4.5, full: 5.5, latch: 7.0, nudge: 10.0, thud: -1.0, bounce: 1.5, bounce_big: -0.5, clean: 2.5, clean_perfect: 4.5, roll: 4.0, pop: 14.0, hurt: 1.0, gate: 5.0, node: 5.0, tunnel: 0.5, stream: 3.0, echo: 2.5, lift: 3.5, cipher: 5.5, halo: 4.5, pass: -0.5, warp: -5.5, pillars: 4.0, strike: -1.5, worm: -3.5, wormup: 1.0, wormdown: 1.0, wall: -2.0, swarm: 6.5, rise: -2.5, barrage: -7.0, twist: -0.5, whirl: 6.5, inside: -3.0, cloud: -3.5, boom: -6.0, swing: 1.0, slap: -6.5, over: -5.0, aim: -2.5, beam: 1.5, flash: 10.5, portal: -3.0, delve: -2.5, ui: 13.5,
  // the warden of Cinder. Every attack starts its sound before it lands
  wd_tri: 1.0, wd_mutter: -3.0, wd_chest: -1.0,  wd_howl: -2.0, wd_vent: -4.0, wd_wake: -0.5, wd_lock: -4.5, wd_eye: 11.0, wd_leap: -1.5, wd_charge: -1.0, wd_fire: 1.5, wd_boom: -4.0, wd_warn: 0.5, wd_bars: -2.0, wd_pour: -2.5, wd_wave: 3.5, wd_rear: 3.0, wd_lunge: -1.0, wd_snap: -2.0, wd_hit: -3.5, wd_sleep: 7.0, wd_open: 9.0,
  // near you in the world, and the feet of the giants
  n_spout: 6.5, n_lava: 10.5, n_impact: 2.5, n_rumble: 12.0, n_devil: 5.0, foot: -1.0,
  // the soul stage
  s_wake: 7.0, s_rear: 7.5, s_slam: -2.5, s_gong: -3.5, s_moan: 3.5, s_breath: 3.0, s_step: -2.5, s_gate: 4.5,
  // the calls in the air
  c_glass: 4.0, c_cricket: 11.0, c_crackle: 6.0, c_whistle: 24.0, c_choir: 3.5,
};
// each world's music, evened out to the same loudness
export const MUS = { 0: 2, 1: 1.5, 2: 2, 3: 2.5, 4: -0.5, 5: 2, 6: 1, 7: 1, 8: 2, 9: 2, 10: 0.5, 14: 0.5, River: -0.5, Fathom: 1, Ebb: 1, Roost: 1 };
