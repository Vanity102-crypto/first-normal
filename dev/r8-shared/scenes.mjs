// The set of places that stand in for a level somebody posted: its world, its time of day and the biggest thing in it. Writes the list that test/shoot.mjs takes pictures from.
//   node scenes.mjs OUT.json
import fs from 'node:fs'; import { pathToFileURL } from 'node:url'; const G = process.env.PLAY ? pathToFileURL(process.env.PLAY + '/js/').href : '../../stillfall/play/js/';
const { WORLDS, MADE } = await import(G + 'worlds.js'), { pathX, LEN } = await import(G + 'course.js'), { SHAPES } = await import(G + 'levels.js'); const px = (s) => pathX(MADE * LEN + s), shape = (n) => SHAPES.find(([k]) => k === n)[1].slice();
const LAND = { 0: 'Dunes', 1: 'Flat', 2: 'Hills', 3: 'Dunes', 4: 'Dunes', 5: 'Flat tops', 6: 'Hills', 7: 'Mountains', 8: 'Flat tops', 9: 'Big waves', 10: 'Dunes' }, SAND = [5, 9, 0, 0, 0, 70, 0, 0, 0];
// what stands there, where the camera is and where it looks: [dx, height, s, dx, height, s, fov]. sea: heights are over the water instead of over the ground
const SCENE = {
  titan: { t: [['L', 150, 760, 0, 8]], cam: [-46, 9, 440, 80, 78, 760, 60] },
  beast: { t: [['M', 90, 760, 0, 5.6], ['M', 170, 830, 0, 4.6], ['M', -130, 960, 0, 5]], cam: [-20, 9, 500, 66, 86, 760, 58] },
  rower: { t: [['N', -60, 700, 0, 4], ['N', 130, 860, 0, 4.8], ['N', -110, 1000, 0, 4.4]], cam: [-30, 215, 430, 20, 222, 760, 60] },
  ruin: { t: [['2', 0, 700, 0, 3, 100], ['2', -110, 860, 0, 3, 60], ['2', 110, 860, 0, 3, 150]], cam: [-10, 5, 540, 6, 40, 740, 62] },
  rings: { t: [['1', -50, 700, 0, 2.6, 70], ['1', 64, 760, 0, 3, 190], ['1', -90, 900, 0, 3, 40]], cam: [10, 7, 560, 0, 52, 790, 60] },
  walker: { t: [['A', 30, 680, 0, 2.8], ['A', -70, 800, 0, 2.8], ['A', 110, 860, 0, 2.6]], cam: [-20, 5, 560, 16, 28, 760, 62] },
  teeth: { t: [['s', -30, 640, 0, 2, 100], ['s', 34, 670, 0, 2.2, 100], ['s', -44, 760, 0, 2.4, 100], ['s', 40, 800, 0, 2, 100], ['s', -20, 900, 0, 2.6, 100]], cam: [4, 34, 500, 0, 30, 760, 60] },
  plain: { t: [], cam: [0, 40, 420, 30, 70, 800, 62] }, open: { t: [], sea: 1, cam: [-20, 24, 420, 10, 44, 800, 60] },
  trees: { t: [['7', -80, 700, 0, 1.8, 40], ['7', 90, 720, 0, 1.8, 190], ['7', -110, 860, 0, 2, 90], ['7', 130, 880, 0, 2, 20]], sea: 1, cam: [0, 24, 540, 10, 46, 760, 62] },
  arch: { t: [['1', 30, 760, 0, 3.4, 70], ['1', -110, 900, 0, 3.4, 150]], sea: 1, cam: [-20, 26, 520, 10, 60, 760, 60] },
  world: { t: [['O', -190, 990, 150, 1, 20], ['O', 210, 1590, 210, 1.2, 80], ['V', -300, 1990, 330, 1]], cam: [70, 14, 520, -150, 165, 1000, 58] },
  hole: { t: [['U', 230, 1000, 200, 1.6, 170], ['Z', -120, 1100, 260, 1.2, 140]], cam: [-30, 14, 560, 150, 170, 1000, 60] },
};
// day is 2 for the world's own light and 1 for its late light. 0 is the first one, held all the way, so it needs no picture of its own
const out = [], one = (look, day, kind, tag, o = {}) => { const S = SCENE[tag], spc = kind === 4, wet = kind === 1; const land = o.land || (wet && look !== 9 ? SAND : spc ? [6, 14, 0, 0, 30, 150, 0.5, 0, 0] : tag === 'ruin' || tag === 'walker' || tag === 'beast' ? (look === 7 ? shape('Hills') : [14, 22, 0, 0, 0, 100, 0.7, 60, 0]) : shape(LAND[look]));
  out.push({ name: `${WORLDS[look].name.toLowerCase()}-${['day', 'late', 'day'][day]}-${tag}`, look, day, kind, tag: { rings: 'ruin', trees: 'ruin', arch: 'ruin', open: 'plain', teeth: 'plain' }[tag] || tag, exp: o.exp, abs: S.sea, cam: o.cam || S.cam, level: { v: 1, look, day, cloud: o.cloud ?? 1, storm: o.storm ?? (look === 3 || look === 9 ? 0.4 : 0), len: 3000, seed: 7 + look * 13 + day, land, fill: { r: 0, w: 0, a: 0, s: 0, t: 0 }, ...(tag === 'rower' ? { high: 1, lay: 2, cloud: 1.4 } : {}), ...(wet ? { kind: 1, see: 1, under: 0, cl: 0.85, cor: 1, fish: 8 } : spc ? { kind: 4, pl: 2, rk: 0.25, st: 0.9, grav: 0.45 } : {}), things: S.t.map(([k, dx, s, h, z, a]) => [k, px(s) + dx, s, h, z, a ?? 100]) } }); };
one(0, 2, 0, 'rings'); one(0, 1, 0, 'walker'); one(1, 2, 0, 'walker'); one(1, 1, 0, 'ruin'); one(2, 2, 0, 'beast'); one(2, 1, 0, 'rings'); one(3, 2, 0, 'beast'); one(3, 1, 0, 'teeth'); one(4, 2, 0, 'walker'); one(4, 1, 0, 'beast'); one(5, 2, 0, 'walker'); one(5, 1, 0, 'ruin'); one(6, 2, 0, 'titan'); one(6, 1, 0, 'rings'); one(7, 2, 0, 'rower'); one(7, 1, 0, 'beast'); one(8, 2, 0, 'walker'); one(8, 1, 0, 'ruin'); one(9, 2, 0, 'walker', { land: [14, 22, 0, 0, 0, 100, 0.7, 60, 0] }); one(10, 2, 0, 'beast'); one(10, 1, 0, 'rings');
one(1, 2, 1, 'arch'); one(1, 2, 1, 'open'); one(1, 1, 1, 'open'); one(2, 2, 1, 'arch'); one(6, 2, 1, 'trees'); one(6, 1, 1, 'open'); one(0, 1, 1, 'arch'); one(4, 2, 1, 'arch');
// the camera ends up inside the ground in the space of worlds 5 and 10, so two of the twelve stand in there
one(2, 2, 4, 'world'); one(0, 2, 4, 'hole');
fs.writeFileSync(process.argv[2], JSON.stringify(out)); console.log(out.length);
