// What you can put down out in space in the level maker. levels.js adds these to everything else you can put down.
// spacelay.js says where each one is and what it does to you, space.js draws them. Letters are what gets written in the file, so do not change them
// name, colour of its dot on the map, how high it starts, highest, [smallest, normal, biggest], what the last slider is called, and how that slider reads
export const PLANETS = ['Gas giant', 'Ringed', 'Stone', 'Ice', 'Ember'];
export const pkind = (a) => Math.min(PLANETS.length - 1, Math.floor((a ?? 100) / 60));
export const SKIT = {
  O: ['Planet', '#c9b8ff', 170, 700, [0.4, 1, 3], 'Kind', undefined, (v) => PLANETS[pkind(v)]],
  Q: ['Rock belt', '#ff7a5c', 40, 600, [0.5, 1, 2.5], 'How many', undefined, (v) => Math.round(v / 3) + '%'],
  U: ['Black hole', '#ff7a5c', 120, 700, [0.5, 1, 2.5], 'Pull', undefined, (v) => Math.round(v / 3) + '%'],
  V: ['Star', '#ffd27a', 260, 800, [0.5, 1, 2.5]],
  X: ['Nebula', '#c9b8ff', 60, 500, [0.5, 1, 3]],
  Z: ['Comet', '#9fe8ff', 70, 600, [0.5, 1, 2.5], 'Speed', undefined, (v) => Math.round(v / 3) + '%'],
};
export const SLETTERS = Object.keys(SKIT).join('');
export const SGROUP = ['Out in space', SLETTERS];
