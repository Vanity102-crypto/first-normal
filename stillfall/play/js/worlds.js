// Eleven worlds, each one composed as a painting: sky, light and ground are chosen together.
// land: [dunes, broad hills, long swells, mountains, mesas, side ranges, canyon pinch, great descents, moving sea, then the relief (terrain.js): spurs, washes, ledges, crags]
// herds: [animal, how many together, how many herds]   rays: how many of the big gliders overhead
// giants: [animal, how many]   worm: [how many times one comes up, how high, half its reach, thickness, open mouth, fins, belly, glow, mouth light, eyes]
// deck: clouds you can fly through. [floor, thickness, how much of the sky, how solid, colour, light from underneath, how much of that]
// chaos: storms and worse, calm: animals that stop to look at you
// sun: [azimuth deg from straight ahead, elevation deg]   colours are sRGB hex, second number is strength
export const WORLDS = [
  { name: 'Amber', wave: 0.10, snake: 1.6, calm: 1, giants: [['titan', 3], ['longneck', 2]], worm: [4, 600, 310, 40, 1, 0.10, 1, 0, 0.35, 0], deck: [215, 62, 0.40, 0.75, '#ffd9b8', '#ff9a5a', 0.05], line: 'Past the last of the grass', land: [24, 24, 0, 0, 0, 95, 1, 70, 0, 20, 5, 0.6, 56], herds: [['strider', 3, 7], ['moa', 4, 6]], rays: 2, beast: ['#e9b27c', '#7a4a3a'], danger: 0.0, stones: 0, beams: 0,
    sun: [34, 13], sunC: ['#ffad62', 4.0], disc: 1, glow: 1.0, zen: '#23549c', mid: '#cf8c8c', hor: '#ffc58c', amb: ['#6474c4', 0.62],
    sand: '#dc8d4e', sand2: '#b2603f', wet: 0, spark: 0.6, veins: ['#ffb060', 0], cloud: 0.42, cloudC: '#c98a92', star: 0.0, neb: ['#5a78c0', '#e09ab0', 0], aur: 0,
    planet: [-21, 21, 0.215], pl: ['#f6dcc0', '#d99a86', '#a5668a'], ring: [0.35, 0.86, 0.36, 1], bh: 0, bhd: 30, fog: 0.00026, mist: 0.24,
    reed: [0.5, 1.7], reedC: ['#7a5228', '#ffd080', 0.25], stone: '#4a3242', emis: ['#ffd9a0', 1.6], air: ['#ffe2b0', 0.5, 0], music: 0, kit: ['ruin0', 'dish', 'pillars', 'ruin1'],
    late: { sun: [24, 6], sunC: ['#ff8450', 3.8], zen: '#18265f', mid: '#94568c', hor: '#ff9a6c', amb: ['#5a5cb8', 0.60], cloud: 0.55, cloudC: '#8a5c8c', star: 0.55, sand: '#cf7a50', sand2: '#8f4a48', glow: 1.25, mist: 0.40 },
    grade: [1.02, 1.0, 0.97] },
  { name: 'Tide', calm: 1, giants: [['skywhale', 5]], deck: [118, 74, 0.45, 0.9, '#e8dcf0', '#7fd0c8', 0.04], line: 'The desert runs out into the sea', land: [0, 5, 0, 0, 0, 50, 0.4, 60, 33], snakes: [6, 3.3, 4.8], herds: [['turtle', 3, 7], ['serpent', 1, 5], ['jelly', 4, 5]], rays: 3, beast: ['#7fd0c0', '#1d5a68'], danger: 0.25, stones: 0.15, beams: 0,
    sun: [-17, 7], sunC: ['#ffa890', 2.9], disc: 1.5, glow: 1.15, zen: '#123b68', mid: '#5fa9b4', hor: '#ffc4ae', amb: ['#5f9fb8', 0.62],
    sand: '#1b6a74', sand2: '#0c3c52', wet: 1, spark: 0.25, veins: ['#8affea', 0.0], cloud: 0.55, cloudC: '#8d86ac', star: 0.12, neb: ['#2a80a0', '#d080a0', 0.1], aur: 0,
    planet: [24, 27, 0.13], pl: ['#ffe6dc', '#e0a0a8', '#7f6fa0'], ring: [-0.5, 0.8, 0.3, 0], bh: 0, bhd: 30, fog: 0.00032, mist: 0.38,
    reed: [0, 1], reedC: ['#205058', '#a0ffe8', 0], stone: '#1e3444', emis: ['#a8fff0', 2.0], air: ['#d8fff4', 0.35, 0], music: 1, kit: ['ribs', 'ruin2', 'ruin3', 'ribs'],
    late: { sun: [-6, 26], sunC: ['#b8d8ff', 1.7], disc: 2.2, glow: 0.7, zen: '#071d40', mid: '#1f5f7c', hor: '#7fc0c4', amb: ['#4a88b0', 0.58], cloud: 0.36, cloudC: '#35587c', star: 0.8, veins: ['#6affea', 0.55], neb: ['#1c6a90', '#508ad0', 0.35], mist: 0.5 },
    grade: [0.99, 1.0, 1.02] },
  { name: 'Bloom', wave: 0.25, calm: 1, giants: [['skywhale', 3], ['longneck', 3]], deck: null, line: 'Nobody has a map of this shore', land: [17, 46, 6, 0, 0, 100, 0.7, 70, 0, 24, 7, 0.4, 44], herds: [['puff', 7, 6], ['strider', 2, 3], ['jelly', 6, 6], ['snail', 2, 5], ['pip', 5, 4]], rays: 4, beast: ['#9a7cf0', '#33246e'], danger: 0.4, stones: 0.2, beams: 0,
    sun: [-40, 32], sunC: ['#b4c4ff', 1.9], disc: 0, glow: 0.35, zen: '#090b2a', mid: '#2c2166', hor: '#a14a92', amb: ['#5f62c8', 0.66],
    sand: '#4a3a86', sand2: '#2a2260', wet: 0.12, spark: 0.9, veins: ['#30ffd2', 1.0], cloud: 0.16, cloudC: '#3a2a6a', star: 1.0, neb: ['#5040d0', '#e04aa8', 0.55], aur: 0.9,
    planet: [26, 24, 0.17], pl: ['#8fd0ff', '#5a6ae0', '#3a2a90'], ring: [0.5, 0.75, 0.42, 1], bh: 0, bhd: 30, fog: 0.00034, mist: 0.42,
    reed: [1, 2.6], reedC: ['#241a58', '#3affd6', 2.6], stone: '#1a1638', emis: ['#5affdc', 2.6], air: ['#7affe4', 1.0, 1], music: 2, kit: ['tree', 'lattice', 'tree', 'pillars'],
    late: { sun: [-26, 40], sunC: ['#b0fff0', 1.9], zen: '#04142c', mid: '#123a66', hor: '#2a8c94', amb: ['#4a80c4', 0.66], sand: '#28508a', sand2: '#1a2c62', veins: ['#ff5ac8', 1.05], neb: ['#1c70c0', '#30d0a0', 0.6], aur: 1.5, reedC: ['#1a2050', '#ff7ad8', 2.8], air: ['#ff9ae0', 1.0, 1] },
    grade: [1.0, 0.99, 1.04] },
  { name: 'Cinder', snake: 0.7, river: 1, chaos: 1, flashC: ['#ff6a30', 1.5], storm: 0.30, giants: [['titan', 7]], worm: [4, 440, 290, 33, 0.8, 0.4, 1, 1.0, 2.2, 0], deck: [175, 130, 0.54, 1.2, '#2a2834', '#ff4a18', 0.07], line: 'The far side of the wood is on fire', land: [22, 24, 0, 52, 0, 125, 1, 70, 0, 36, 12, 0.35, 84], herds: [['crawler', 4, 7], ['strider', 2, 2], ['moa', 5, 4]], rays: 2, beast: ['#6a4a4a', '#241418'], danger: 0.5, stones: 0.1, beams: 0.75,
    sun: [12, 10], sunC: ['#ff7a40', 3.4], disc: 4.5, glow: 0.8, zen: '#0c0d16', mid: '#2e1a26', hor: '#9c3c22', amb: ['#4a5f8c', 0.60],
    sand: '#35313a', sand2: '#201e26', wet: 0.06, spark: 0.5, veins: ['#ff5a18', 0.75], cloud: 0.62, cloudC: '#1c1a24', star: 0.0, neb: ['#401018', '#802018', 0], aur: 0,
    planet: [-24, 27, 0.12], pl: ['#7a3a38', '#4a2028', '#2a1018'], ring: [0.3, 0.9, 0.2, 0], bh: 0, bhd: 30, fog: 0.00036, mist: 0.45,
    reed: [0, 1], reedC: ['#201010', '#ff6a20', 1], stone: '#140c10', emis: ['#ff7a3a', 3.0], air: ['#ff8a40', 1.0, 2], music: 3, kit: ['ruin3', 'shards', 'barrels', 'ruin0'],
    late: { sun: [5, 17], sunC: ['#ff5038', 2.7], disc: 7, glow: 0.85, zen: '#05060c', mid: '#1c1020', hor: '#8c2a20', amb: ['#40527e', 0.54], cloud: 0.62, cloudC: '#1c1420', star: 0.5, veins: ['#ff7a20', 1.15], mist: 0.36 },
    grade: [1.03, 0.98, 0.97] },
  { name: 'Hush', ice: 1, snake: 2.0, wave: 0.05, calm: 1, giants: [['longneck', 4], ['skywhale', 2]], deck: [96, 58, 0.46, 0.8, '#ffffff', '#c8d8ff', 0.03], line: 'Nothing here has ever fallen', land: [18, 24, 0, 92, 0, 130, 0.8, 80, 0, 28, 9, 0.08, 62], herds: [['ram', 4, 6], ['puff', 5, 3], ['pip', 5, 6]], rays: 2, beast: ['#ffffff', '#9fb2d8'], danger: 0.4, stones: 0.75, beams: 0,
    sun: [-30, 21], sunC: ['#ffe2c4', 2.7], disc: 0.8, glow: 0.6, zen: '#4a86c8', mid: '#a4c4e8', hor: '#ffe6da', amb: ['#92a8dc', 0.66],
    sand: '#e6e9f4', sand2: '#b9c6e4', wet: 0.05, spark: 1.4, veins: ['#a0d0ff', 0], cloud: 0.34, cloudC: '#d2d8ea', star: 0, neb: ['#80a0d0', '#e0c0d0', 0], aur: 0,
    planet: [17, 25, 0.27], pl: ['#ffffff', '#d3dcf2', '#a3b4dc'], ring: [-0.42, 0.82, 0.38, 1], bh: 0, bhd: 30, fog: 0.00030, mist: 0.42,
    reed: [0.12, 1.1], reedC: ['#8fa4c8', '#ffffff', 0.1], stone: '#5f6f92', emis: ['#ffffff', 1.6], air: ['#ffffff', 0.9, 3], music: 4, kit: ['shards', 'pillars', 'steps', 'ruin1'],
    late: { sun: [-16, 9], sunC: ['#ffb898', 2.9], disc: 1.4, glow: 1.0, zen: '#264a86', mid: '#8094cc', hor: '#ffc4b8', amb: ['#6c84d8', 0.62], sand: '#dfe0f4', sand2: '#a5afe0', cloud: 0.22, star: 0.35, mist: 0.55, aur: 0.35 },
    grade: [1.0, 1.0, 1.01] },
  { name: 'Horizon', snake: 1.0, chaos: 1, flashC: ['#b48cff', 1.5], storm: 0.24, giants: [['titan', 5], ['skywhale', 4]], worm: [5, 660, 350, 38, 0.9, 0.7, 0, 1.3, 2.6, 0], deck: null, line: 'Where the world stops', land: [30, 30, 14, 0, 0, 120, 1, 80, 0, 30, 9, 0.7, 92], snakes: [5, 3.0, 4.4], herds: [['strider', 3, 5], ['serpent', 1, 3], ['crawler', 3, 3], ['jelly', 5, 5]], rays: 5, beast: ['#5a5470', '#14121e'], danger: 0.6, stones: 0.4, beams: 0.5,
    sun: [0, 19], sunC: ['#ffc890', 2.4], disc: 0, glow: 0.35, zen: '#020209', mid: '#0a0d24', hor: '#4a2f2a', amb: ['#5560a8', 0.95],
    sand: '#443f52', sand2: '#282a40', wet: 0.3, spark: 2.2, veins: ['#ffc070', 0.16], cloud: 0.0, cloudC: '#101020', star: 1.3, neb: ['#28409a', '#b0563a', 0.5], aur: 0,
    planet: [-60, 30, 0.0], pl: ['#000000', '#000000', '#000000'], ring: [0, 1, 0, 0], bh: 1, bhd: 30, fog: 0.00026, mist: 0.4,
    reed: [0, 1], reedC: ['#101020', '#ffd090', 1], stone: '#0c0c14', emis: ['#ffd9a0', 2.6], air: ['#ffe0b0', 0.9, 1], music: 5, kit: ['ruin1', 'lattice', 'rings', 'ruin3'],
    late: { sunC: ['#ffd4a0', 3.1], glow: 0.6, mid: '#160f2a', hor: '#6a3c2a', amb: ['#6260a4', 0.95], veins: ['#ffc070', 0.6], neb: ['#5a38a8', '#e07848', 0.7], bhd: 17 },
    grade: [1.01, 1.0, 1.0] },
  { name: 'Lull', wave: 0.55, flowers: 0.16, calm: 1, giants: [['longneck', 6]], deck: [142, 120, 0.42, 1.0, '#ffffff', '#c8e0a0', 0.05], line: 'Everything you know is here', land: [3.5, 7, 7, 0, 0, 34, 0, 26, 0, 14, 7, 0.35, 26], herds: [['grazer', 6, 7], ['puff', 6, 4], ['pip', 6, 6], ['moa', 4, 4], ['snail', 2, 4]], rays: 3, beast: ['#e8d9b8', '#8a6a4c'], danger: 0.05, stones: 0, beams: 0, gates: 0.5,
    sun: [26, 17], sunC: ['#ffd68c', 3.5], disc: 1, glow: 0.95, zen: '#1c5cb0', mid: '#74abda', hor: '#f4e2bc', amb: ['#5c88e0', 0.68],
    sand: '#6f9440', sand2: '#456f3a', wet: 0, spark: 0.1, veins: ['#ffe080', 0], cloud: 0.60, cloudC: '#c4d4e4', star: 0.0, neb: ['#5a78c0', '#e09ab0', 0], aur: 0,
    planet: [-26, 24, 0.15], pl: ['#eef4ff', '#b8cfe8', '#8fa8d0'], ring: [0.4, 0.8, 0.4, 0], bh: 0, bhd: 30, fog: 0.00030, mist: 0.40,
    reed: [1, 2.7], reedC: ['#3f6a2a', '#dce27a', 0.05], stone: '#7c7a78', emis: ['#fff2b0', 1.4], air: ['#fffbe0', 0.6, 1], music: 6, kit: ['ruin1', 'rings', 'pillars', 'dish'],
    late: { sun: [22, 7], sunC: ['#ffac5c', 3.7], glow: 1.2, zen: '#23438a', mid: '#b87c90', hor: '#ffc07c', amb: ['#6c74bc', 0.60], cloud: 0.5, cloudC: '#b07f90', star: 0.25, sand: '#a89a48', sand2: '#6a7440', mist: 0.45, reedC: ['#6a6a30', '#ffd678', 0.15] },
    grade: [1.0, 1.01, 0.98] },
  { name: 'Crown', ice: 0.8, snake: 1.8, wave: 0.12, calm: 1, giants: [['skywhale', 6]], deck: [74, 64, 0.58, 0.95, '#fff2f4', '#e0a0c0', 0.05], line: 'Ride the rising air over the top', land: [7, 12, 0, 158, 0, 270, 0.2, 60, 0, 48, 14, 0.06, 96], herds: [['ram', 5, 8], ['moa', 3, 4], ['pip', 4, 4]], rays: 3, beast: ['#f4e6dc', '#8a6470'], danger: 0.12, stones: 0.1, beams: 0, gates: 0.45, cap: 0.95,
    sun: [-32, 15], sunC: ['#ffb090', 3.5], disc: 1, glow: 0.9, zen: '#2c4596', mid: '#a87cb4', hor: '#ffc4ac', amb: ['#6474c8', 0.62],
    sand: '#8a6478', sand2: '#5a4a68', wet: 0, spark: 0.5, veins: ['#ffb0c0', 0], cloud: 0.36, cloudC: '#c898b8', star: 0.15, neb: ['#5a58c0', '#e08ab0', 0.1], aur: 0,
    planet: [23, 30, 0.18], pl: ['#fff0f4', '#e4b4cc', '#a884b8'], ring: [0.5, 0.8, 0.3, 1], bh: 0, bhd: 30, fog: 0.00026, mist: 0.50,
    reed: [0.05, 1.2], reedC: ['#6a4a60', '#ffd0c8', 0.1], stone: '#4c3c54', emis: ['#ffd6e4', 1.8], air: ['#ffffff', 0.5, 3], music: 7, kit: ['shards', 'steps', 'pillars', 'ruin0'],
    late: { sun: [-20, 34], sunC: ['#ffeedd', 3.0], glow: 0.5, zen: '#1f58ac', mid: '#7aa8de', hor: '#ffe8dc', amb: ['#7898dc', 0.62], cloud: 0.42, cloudC: '#c8d0e4', star: 0, sand: '#7c6c84', sand2: '#525070', mist: 0.40 },
    grade: [1.01, 1.0, 1.01] },
  { name: 'Shelf', snake: 1.4, wave: 0.12, flowers: 0.04, giants: [['titan', 3], ['longneck', 2]], deck: null, line: 'Up out of the dark, into the red', land: [6, 10, 0, 0, 50, 110, 0.5, 60, 0, 22, 10, 0.8, 52], herds: [['grazer', 4, 4], ['crawler', 3, 4], ['moa', 5, 5], ['snail', 2, 4]], rays: 2, beast: ['#f0e0c0', '#9a5a3c'], danger: 0.3, stones: 0.25, beams: 0, gates: 0.3, band: 1,
    // night, under a blood moon. The moon is the only light, low and red, so every mesa throws a long shadow. Rings, mouths and your line keep their own glow
    sun: [34, 15], sunC: ['#ff6a44', 2.6], disc: 0, glow: 0.3, zen: '#020103', mid: '#0e0306', hor: '#360a0c', amb: ['#4c4f98', 0.80], moon: [34, 15, 0.088, '#ff3c1e', 2.3],
    sand: '#6e4040', sand2: '#24121a', wet: 0, spark: 0.9, veins: ['#ffb060', 0], cloud: 0.07, cloudC: '#240a0e', star: 1.6, neb: ['#4a1430', '#b04030', 0.16], aur: 0,
    planet: [-18, 26, 0], pl: ['#fff4e0', '#f0c8a0', '#c89070'], ring: [0.3, 0.8, 0.4, 0], bh: 0, bhd: 30, fog: 0.0003, mist: 0.3,
    reed: [0.1, 1.4], reedC: ['#3a2a2a', '#c06a50', 0.1], stone: '#2c1416', emis: ['#a8fff0', 2.6], air: ['#ff9a78', 0.45, 0], music: 8, kit: ['ruin3', 'pillars', 'ruin2', 'steps'],
    late: { sun: [30, 21], sunC: ['#ff5838', 2.7], moon: [30, 21, 0.088, '#ff3218', 2.5], glow: 0.36, zen: '#020104', mid: '#0c0308', hor: '#2c080c', amb: ['#46488e', 0.78], cloud: 0.12, cloudC: '#200810', star: 2.0, sand: '#663a3a', sand2: '#201018' },
    grade: [1.01, 0.98, 1.0] },
  { name: 'Squall', chaos: 1, flashC: ['#b8d4ff', 1.5], storm: 0.62, giants: [['skywhale', 3]], worm: [6, 390, 260, 27, 0.35, 1.7, 1, 0.8, 1.2, 1], deck: [138, 170, 0.66, 1.3, '#7488a0', '#5a8878', 0.05], line: 'You come up in the middle of it', land: [0, 0, 0, 0, 0, 0, 0, 0, 44], herds: [['turtle', 2, 4]], rays: 0, still: 1, beast: ['#a8c4c8', '#2c4454'], danger: 0.2, stones: 0.15, beams: 0, gates: 0.35, flash: 1,
    sun: [-12, 20], sunC: ['#d4e8ec', 1.9], disc: 0, glow: 0.7, zen: '#141c28', mid: '#3c5058', hor: '#a4c0bc', amb: ['#5c80a0', 0.56],
    sand: '#2c4c50', sand2: '#16303c', wet: 1, spark: 0.1, veins: ['#7affc8', 0.0], cloud: 0.92, cloudC: '#3c4a54', star: 0.0, neb: ['#2a80a0', '#d080a0', 0], aur: 0,
    planet: [30, 24, 0.0], pl: ['#c0d0d8', '#8090a0', '#506070'], ring: [0, 1, 0, 0], bh: 0, bhd: 30, fog: 0.00046, mist: 0.65,
    reed: [0, 1], reedC: ['#203038', '#a0e0d0', 0], stone: '#1c262c', emis: ['#b4ffe0', 2.2], air: ['#d8ecf0', 0.8, 4], music: 9, kit: ['ribs', 'ruin3', 'lattice', 'shards'],
    late: { sun: [-4, 14], sunC: ['#c0d8e8', 2.1], glow: 0.9, zen: '#0e1622', mid: '#2c3e4c', hor: '#8fb0b8', amb: ['#50749a', 0.54], cloud: 0.86, cloudC: '#2c3844', veins: ['#7affc8', 0.35], fog: 0.00042, mist: 0.55 },
    grade: [0.99, 1.0, 1.0] },
  // The last one. Three times as long, everything goes up, and something on the side is watching. See boss.js
  { name: 'Vigil', boss: 1, sky: 1, len: 18200, still: 1, chaos: 0, line: 'It has been watching the whole way', giants: [['skywhale', 5]], deck: [330, 120, 0.50, 0.9, '#dfe7f8', '#ffe9c8', 0.05], land: [9, 30, 0, 175, 0, 270, 0.5, 110, 0, 42, 13, 0.4, 90], herds: [], rays: 3, beast: ['#fff0d0', '#b89a70'], danger: 0, stones: 0, beams: 0, gates: 0.9,
    sun: [-16, 34], sunC: ['#ffeed6', 2.6], disc: 2.2, glow: 0.50, zen: '#1f4f9c', mid: '#6f98d4', hor: '#dccfc8', amb: ['#6f8cd8', 0.58],
    sand: '#ece9e4', sand2: '#b4b6c0', wet: 0, spark: 1.2, veins: ['#ffd070', 0.12], cloud: 0.48, cloudC: '#a9b8dc', star: 0.0, neb: ['#c8b8a0', '#fff0c0', 0], aur: 0,
    planet: [24, 34, 0.0], pl: ['#ffffff', '#f0e0c0', '#c0b0a0'], ring: [0, 1, 0, 0], bh: 0, bhd: 30, fog: 0.00020, mist: 0.35,
    reed: [0, 1], reedC: ['#c0a868', '#fff0b0', 0.2], stone: '#a8a098', emis: ['#ffdf90', 2.0], air: ['#fff4d0', 0.8, 1], music: 10, kit: ['ruin1', 'pillars', 'rings', 'ruin0'],
    late: { sun: [-6, 22], sunC: ['#ffd88c', 2.6], disc: 3.2, glow: 1.0, zen: '#3a5aa4', mid: '#c4bcd0', hor: '#ffe2a0', amb: ['#a4a4cc', 0.64], cloudC: '#d8c8c0', emis: ['#ffd070', 2.6] },
    // what it turns into every time it gets you
    red: { sunC: ['#ff3a1a', 1.7], disc: 5, glow: 1.1, zen: '#080104', mid: '#2a0408', hor: '#7c100a', amb: ['#4a1e2a', 0.38], cloudC: '#20070a', sand: '#3c1a18', sand2: '#1c0a0e', stone: '#1c0c0e', emis: ['#ff3a18', 2.8], veins: ['#ff2a10', 0.9], deck: [330, 120, 0.68, 1.2, '#2c0c10', '#ff2a10', 0.14], fog: 0.00040, mist: 0.9, air: ['#ff6a40', 1.0, 1], beast: ['#7a3a34', '#1c0a0e'] },
    grade: [1.0, 1.0, 1.0] },
];
// the way through, filled in at the end of this file once every world has its number (WAY). New worlds go on the end of WORLDS so nobody's save breaks, and into WAY wherever they belong
// CORE: the eleven first worlds, the ones with places, ciphers and medals. FREE: those that endless and today's fall pick from; the last one is a fight, so it stays out
export const ORDER = [], CORE = [], LAST = 10, FREE = [];
// the order before the bosses' worlds joined the path. Saves from then keep how far they got by it (main.js)
export const ORDER12 = [0, 6, 1, 2, 7, 3, 8, 4, 9, 5, 10];

// the spare place at the end. Whatever is open in the level maker goes in here, see levels.js
export const MADE = WORLDS.length; WORLDS.push({ ...WORLDS[0], name: 'Made', like: 0, made: { fill: {}, things: [] } });

// Places off the path. Change the words freely, the game only reads them.
export const ECHOES = [
  [['The Bowl', 'They caught the sun here and kept it. One bowl could light a world for a winter.'], ['First Watcher', 'It held its place above this sand for nine thousand years. Then someone let go.'], ['The Long Noon', 'The shadow on this dial has not moved since they left.']],
  [['Ribs', 'A ship too heavy to float, so they taught the water to hold still.'], ['The Choir', 'Signal nodes, all tuned to one voice. It is still calling.'], ['The Drowned Ring', 'Every node in this sea once answered to it.']],
  [['Mother Reed', 'Every light in this field grew from this one.'], ['Cipher Garden', 'The code never repeats, so they planted it and let it grow.'], ['The Nest', 'Something very large hatched here, and flew.']],
  [['The Forge', 'All the heat of all the machines had to come out somewhere.'], ['The Broken Array', 'It fired once at its own ring. Nobody wrote down why.'], ['The Quiet Guns', 'All of them aim up.']],
  [['The Stair', 'It climbs until the cold runs out of air.'], ['The Held Avalanche', 'They stopped it halfway down. It is still waiting to land.'], ['The Bells', 'Hung from nothing. Let one go and the whole valley would hear it.']],
  [['The Doors', 'Each one opens on the same place, a little later.'], ['The Orrery', 'Every world you crossed is on it. One place is empty.'], ['The First Drop', 'They made it to fall. You are made the same way.']],
  [['The Gate', 'Nothing on either side of it for a hundred kilometers. They still queued.'], ['The Spinner', 'It measured the wind. Then it kept some.'], ['The Round Table', 'Twelve seats, all of them the same height. That took them a war.']],
  [['The Toll', 'You paid by dropping a stone. They built the mountain out of it.'], ['The Ladder', 'It was here before the mountain. The mountain came up to look.'], ['The Lamp', 'Left on so somebody could find the way down.']],
  [['The Lift', 'It still goes up. Nobody has seen it come back.'], ['The Library', 'Every layer of the rock is a year. They wrote in the margins.'], ['The Well', 'You can hear the water. You cannot hear it land.']],
  [['The Anchor', 'They did drop it. The sea moved instead.'], ['The Three Lights', 'Two of them are lighthouses.'], ['The Cage', 'It kept one wave, for study.']],
  [['The Chair', 'Made for something that never sat down.'], ['The Long Stair', 'It goes up. Everything here goes up.'], ['The Other One', 'This one is still asleep. Best to leave it.']],
];

// The river of time. It is where you pick where to fly: a river of light across space, with a gate into every world along its banks. See river.js
// It sits after the spare place, so nothing anybody saved moves. cos turns on the river and the galaxy, len is so long the river never ends
export const RIVER = WORLDS.length; WORLDS.push({ name: 'River', line: 'Every world it ever passed', like: 2, len: 1e9, cos: 1, calm: 1, still: 1, giants: [], deck: null, land: [0, 0, 0, 0, 0, 0, 0, 0, 0.24], herds: [], rays: 0, beast: ['#cfd8ff', '#2a2a5a'], danger: 0, stones: 0, beams: 0, gates: 0,
  sun: [-24, 21], sunC: ['#ffe0c0', 0.9], disc: 0, glow: 0.2, zen: '#010109', mid: '#05061c', hor: '#170f30', amb: ['#4c4ca8', 0.42],
  sand: '#0a0d2a', sand2: '#03041a', wet: 1, spark: 0, veins: ['#000000', 0], cloud: 0, cloudC: '#101020', star: 1.7, neb: ['#2a3ab8', '#c4469a', 0.9], aur: 0,
  planet: [44, 8, 0.075], pl: ['#e8d8ff', '#9a84d8', '#4a3a8a'], ring: [0.42, 0.86, 0.3, 1], bh: 0, bhd: 30, fog: 0.00011, mist: 0.12,
  reed: [0, 1], reedC: ['#101020', '#ffffff', 0], stone: '#0c0a1a', emis: ['#bcd0ff', 2.2], air: ['#cfe0ff', 0.7, 1], music: 2, kit: [],
  late: {}, grade: [1.0, 0.99, 1.03] });

// The soul stage, behind the gate of the warden of Cinder. Only beating him opens it, and its own gate goes on to Shelf. See soul.js
// The opposite of Cinder: still black water, no sun to speak of, and the only light is the souls'. bare: nothing on its course but the way out
export const SOUL = WORLDS.length; WORLDS.push({ name: 'Still', line: 'Where everything that fell comes to rest', like: 14, len: 12100, bare: 1, soul: 1, calm: 1, still: 1, giants: [], deck: null, land: [0, 0, 0, 0, 0, 0, 0, 0, 0], herds: [], rays: 0, beast: ['#aab4c8', '#141824'], danger: 0, stones: 0, beams: 0, gates: 0,
  sun: [-9, 11], sunC: ['#cfe0f6', 0.62], disc: 1.7, glow: 0.55, zen: '#010309', mid: '#08101f', hor: '#2e4258', amb: ['#46587e', 0.26],
  sand: '#04060a', sand2: '#020307', wet: 1, spark: 0, veins: ['#000000', 0], cloud: 0, cloudC: '#0a0e18', star: 1.0, neb: ['#1a2e6a', '#3a6a86', 0.30], aur: 0.12,
  planet: [30, 22, 0.0], pl: ['#c8d8f0', '#7a8aa8', '#3a4458'], ring: [0, 1, 0, 0], bh: 0, bhd: 30, fog: 0.00020, mist: 0.42,
  reed: [0, 1], reedC: ['#0a0c12', '#bfe8ff', 0], stone: '#0a0c12', emis: ['#bfe6ff', 2.2], air: ['#cfe6ff', 0.25, 0], music: 4, kit: [],
  late: { hor: '#33485e', amb: ['#465680', 0.28], aur: 0.2 }, grade: [0.96, 1.0, 1.06] });

// The deep, behind its own gate on the river, past Tide's. A sunlit sea you can dive into, and it keeps going down: weed, then reef, then a wall,
// then the blue goes out and the only light is yours and what lives down there. See fathom.js for the way down and abyss.js for what is in it.
// own: it has its own parts the way a made level does (sections.js), set in fathom.js. bare: nothing on the course but the way out
export const DEEP = WORLDS.length; WORLDS.push({ name: 'Fathom', line: 'It goes all the way down', like: 1, len: 9400, bare: 1, own: 1, deep: 1, calm: 1, still: 1, giants: [], deck: [160, 70, 0.32, 0.8, '#ffffff', '#bfe8f0', 0.04], land: [5, 9, 0, 0, 0, 60, 0, 0, 0], herds: [], rays: 0, beast: ['#9fe8ff', '#1a3a5a'], danger: 0, stones: 0, beams: 0, gates: 0,
  sun: [-22, 40], sunC: ['#fff0d6', 2.9], disc: 1, glow: 0.8, zen: '#1b5ea8', mid: '#6fb6dc', hor: '#dcf2f0', amb: ['#7fb6d4', 0.66],
  sand: '#e6d3a2', sand2: '#b49a74', wet: 0, spark: 0.5, veins: ['#8affea', 0], cloud: 0.34, cloudC: '#e4ecf4', star: 0, neb: ['#2a80a0', '#d080a0', 0], aur: 0,
  planet: [26, 30, 0.12], pl: ['#fff4ec', '#d8c4dc', '#9c90c0'], ring: [-0.4, 0.8, 0.3, 1], bh: 0, bhd: 30, fog: 0.00030, mist: 0.35,
  reed: [0, 1], reedC: ['#205058', '#a0ffe8', 0], stone: '#3c4c58', emis: ['#9ff6ff', 2.0], air: ['#e8fff8', 0.4, 0], music: 1, kit: [],
  late: { sun: [-14, 9], sunC: ['#ffb07a', 3.1], glow: 1.2, zen: '#22407e', mid: '#c48a94', hor: '#ffcfa0', amb: ['#8a84b8', 0.62], cloudC: '#c48c98', mist: 0.55 },
  grade: [0.99, 1.0, 1.02] });

// The night sea where the Bakunawa lives, behind its own gate on the river, past Fathom's. A calm sea under the last of seven moons.
// Shallows with lantern boats, then the floor drops away. How far the parts reach, and how high the sea stands, change while you fight it. See ebb.js, and bak.js for the fight.
// The sun of this world is its moon. own and bare as for Fathom: parts of its own, and nothing on its course but the way out
export const EBB = WORLDS.length; WORLDS.push({ name: 'Ebb', line: 'The last of the seven moons', like: 14, len: 15000, bare: 1, own: 1, calm: 1, still: 1, giants: [], deck: [760, 210, 0, 0.8, '#8fa4c4', '#1a2c48', 0.02], land: [4, 8, 0, 0, 0, 0, 0, 0, 0], herds: [], rays: 0, beast: ['#9fc8ff', '#101c30'], danger: 0, stones: 0, beams: 0, gates: 0,
  sun: [4, 15.5], sunC: ['#cfdcf6', 1.35], disc: 0, glow: 0.42, zen: '#02050d', mid: '#0a1a33', hor: '#2b4a68', amb: ['#4a6ca4', 0.36],
  sand: '#5f7088', sand2: '#3a4860', wet: 0, spark: 0.4, veins: ['#8affea', 0], cloud: 0.10, cloudC: '#26364e', star: 1.25, neb: ['#22408a', '#4a6a96', 0.28], aur: 0,
  planet: [40, 40, 0], pl: ['#ffffff', '#ffffff', '#ffffff'], ring: [0, 1, 0, 0], bh: 0, bhd: 30, fog: 0.000115, mist: 0.16,
  reed: [0, 1], reedC: ['#101c28', '#a0e8ff', 0], stone: '#1c2634', emis: ['#ffd9a0', 2.0], air: ['#cfe4ff', 0.25, 0], music: 1, kit: [],
  late: {}, grade: [0.98, 1.0, 1.05] });

// The back of the bird, behind its own gate on the river, past Crown's. It starts as a snowy ridge high in the mountains, and the ridge is asleep.
// The ground here is not made of the numbers in land at all: see roost.js for its back and peng.js for the fight. bare: nothing on its course but the way out
export const ROOST = WORLDS.length; WORLDS.push({ name: 'Roost', line: 'The mountain is asleep', like: 7, len: 15000, bare: 1, calm: 1, still: 1, giants: [], deck: null, land: [0, 0, 0, 0, 0, 0, 0, 0, 0], herds: [], rays: 0, beast: ['#f4e6dc', '#8a6470'], danger: 0, stones: 0, beams: 0, gates: 0,
  sun: [-40, 13], sunC: ['#ffc49a', 3.1], disc: 1.1, glow: 0.95, zen: '#16305e', mid: '#5f7cae', hor: '#f0c4a8', amb: ['#6f8cc4', 0.62],
  sand: '#e4eaf6', sand2: '#a9bad8', wet: 0, spark: 1.2, veins: ['#a0d0ff', 0], cloud: 0.22, cloudC: '#b8b4cc', star: 0.12, neb: ['#5a58c0', '#e08ab0', 0.05], aur: 0,
  planet: [40, 40, 0], pl: ['#ffffff', '#ffffff', '#ffffff'], ring: [0, 1, 0, 0], bh: 0, bhd: 30, fog: 0.000115, mist: 0.20,
  reed: [0, 1], reedC: ['#6a4a60', '#ffd0c8', 0], stone: '#4c5468', emis: ['#ffe0b0', 1.8], air: ['#ffffff', 0.8, 3], music: 7, kit: [],
  late: {}, grade: [1.0, 1.0, 1.01] });

// The harbour of the false moon, behind its own gate at the end of the river. The dust of a dead moon under a black sky, until somebody hangs a second one over it.
// As in Roost the ground is not made of the numbers in land: see mooring.js for it and klin.js for the fight. bare: nothing on its course but the way out
export const MOORING = WORLDS.length; WORLDS.push({ name: 'Mooring', line: 'There is no more ground', like: 14, len: 15000, bare: 1, calm: 1, still: 1, giants: [], deck: null, land: [0, 0, 0, 0, 0, 0, 0, 0, 0], herds: [], rays: 0, beast: ['#e8dcff', '#2a2440'], danger: 0, stones: 0, beams: 0, gates: 0,
  sun: [-58, 24], sunC: ['#dfe4ff', 2.1], disc: 0.8, glow: 0.35, zen: '#030309', mid: '#0a0920', hor: '#241f48', amb: ['#5a58a0', 0.34],
  sand: '#8a84a0', sand2: '#4a4668', wet: 0, spark: 0.6, veins: ['#c8d8ff', 0], cloud: 0, cloudC: '#1a1830', star: 1.7, neb: ['#3a2a8a', '#a04a7a', 0.75], aur: 0,
  planet: [40, 40, 0], pl: ['#ffffff', '#ffffff', '#ffffff'], ring: [0, 1, 0, 0], bh: 0, bhd: 30, fog: 0.000028, mist: 0.03,
  reed: [0, 1], reedC: ['#1a1830', '#d0c8ff', 0], stone: '#2a2838', emis: ['#ffd68a', 2.0], air: ['#e0e4ff', 0.25, 0], music: 1, kit: [],
  late: {}, grade: [1.0, 0.99, 1.04] });
// The way through is one journey: out of the meadow, over the desert, to the sea and under it, up through the storm to the night water, ashore in the glowing wood, into the fire and what is under it,
// then climbing the whole way, canyons, peaks, the bird, the snow, until the ground runs out.
// Lull, Amber, Tide, Fathom, Squall, Ebb (the Bakunawa), Bloom, Cinder (Threnody), the soul stage, Shelf, Crown, Roost (the Kunpeng), Hush (the Buddha), Horizon, Mooring (Klin), then Vigil (Everwake) to end it.
// A new world goes in here where it belongs. New ones out in space go in SPACE_AT, just before Vigil
export const WAY = [6, 0, 1, DEEP, 9, EBB, 2, 3, SOUL, 8, 7, ROOST, 4, 5, MOORING, LAST], SPACE_AT = WAY.indexOf(LAST);
// the way as it was until cache 81. A save counts how far it got along it
export const ORDER14 = [0, 6, 1, DEEP, 2, 3, SOUL, 7, ROOST, 8, 4, 9, EBB, 5, MOORING, LAST];
ORDER.push(...WAY); CORE.push(...ORDER.filter((i) => i < MADE)); FREE.push(...CORE.filter((i) => i !== LAST));
