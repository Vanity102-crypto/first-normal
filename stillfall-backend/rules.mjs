// Packs the game's own rules for a level into one small file for the server: clean() from levels.js, the light's settings from air.js and what is in farlevel.js.
// It lifts those pieces out of the game's files as they are written there, and leaves out everything that draws. Nothing to install.
// Run it again after levels.js, air.js, sections.js, spacekit.js or farlevel.js change, then deploy the function again. node rules.mjs --check only says if it is out of date.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const here = import.meta.dirname, js = path.resolve(here, '../stillfall/play/js'), out = path.join(here, 'functions/stillfall/rules.js'), read = (f) => fs.readFileSync(path.join(js, f), 'utf8'), load = (f) => import(pathToFileURL(path.join(js, f)).href);
const { WORLDS } = await load('worlds.js'), L = await load('levels.js'), { SPEC } = await load('air.js'), { MELT, MAXP } = await load('sections.js');
// one top level piece of a file, from its first words to the end of its line or its closing brace
function piece(src, head) { const i = src.indexOf('\n' + head) + 1; if (!i) throw new Error('not found: ' + head); const line = src.slice(i, src.indexOf('\n', i)); if (/^(export )?function/.test(head) && !/\}\s*(\/\/.*)?$/.test(line)) return src.slice(i, src.indexOf('\n}', i) + 2); return line; }
const lv = read('levels.js'), far = read('farlevel.js'), sec = read('sections.js'), air = read('air.js'), bare = (s) => s.replace(/^export /, '').replace(/\s\/\/ .*$/gm, '').replace(/\/\*.*?\*\//g, '');
const kit = Object.fromEntries(Object.entries(L.KIT).map(([k, K]) => [k, [0, 0, K[2], K[3], K[4]]])), spec = Object.fromEntries(Object.entries(SPEC).map(([k, S]) => [k, S[4] === 'c' ? [0, 0, 0, 0, 'c'] : [0, 0, S[2], S[3], S[4]]]));
const parts = [
  `const WORLDS=${JSON.stringify(WORLDS.map((w) => w.rays ? { rays: w.rays } : {}))},MELT=${MELT},MAXP=${MAXP},SHAPES=${JSON.stringify(L.SHAPES.slice(0, 1))},SPEC=${JSON.stringify(spec)};`, `export const KIT=${JSON.stringify(kit)};`,
  bare(piece(sec, 'export const lakeOf')), bare(piece(air, 'const cl = (v, a, b)')).split(', pc =')[0] + ';', bare(piece(air, 'const TOPW')), bare(piece(air, 'export function cleanAir')),
  bare(piece(lv, 'const num = ')), bare(piece(lv, 'export const fresh')), 'export ' + bare(piece(lv, 'export function clean')), bare(piece(lv, 'const paced')), bare(piece(lv, 'const top9')), bare(piece(lv, 'const airs')), bare(piece(lv, 'function look(')), bare(piece(lv, 'function part(')), bare(piece(lv, 'export const GAP')),
  ...far.split('\n').filter((s) => s && !/^(import|\/\/)/.test(s)).map((s) => s.replace(/\s\/\/ .*$/, '')),
];
const text = '// Made by rules.mjs from the game\'s own files. Do not edit.\n' + parts.join('\n') + '\n';
if (process.argv.includes('--check')) { const ok = fs.existsSync(out) && fs.readFileSync(out, 'utf8') === text; console.log(ok ? 'rules.js is up to date' : 'rules.js is out of date, run npm run rules'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(out, text); console.log('rules.js', text.length, 'bytes');
