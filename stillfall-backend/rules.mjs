// Packs the game's own rules for a level into one small file for the server: clean() from levels.js and what is in farlevel.js.
// The colours and scenery of the worlds are left out, because the rules only ask how many rays a world has.
// Run it again after levels.js, sections.js, spacekit.js or farlevel.js change, then deploy the function again. node rules.mjs --check only says if it is out of date.
import fs from 'node:fs'; import path from 'node:path'; import { build } from 'esbuild'; import { pathToFileURL } from 'node:url';
const here = import.meta.dirname, js = path.resolve(here, '../stillfall/play/js'), out = path.join(here, 'functions/stillfall/rules.js');
const { WORLDS, MADE } = await import(pathToFileURL(path.join(js, 'worlds.js')).href);
const thin = `export const WORLDS=${JSON.stringify(WORLDS.map((w) => w.rays ? { rays: w.rays } : {}))},MADE=${MADE};`;
const r = await build({ stdin: { contents: `export{clean,KIT}from'./levels.js';export{print,picOf,guess,LEAST}from'./farlevel.js';`, resolveDir: js, loader: 'js' }, bundle: true, minify: true, format: 'esm', charset: 'utf8', write: false,
  plugins: [{ name: 'thin', setup(b) { b.onLoad({ filter: /[\\/]names\.js$/ }, () => ({ contents: 'const N=new Proxy({},{get:()=>["",""]});export{N as BOSS,N as BEAST};', loader: 'js' })); b.onLoad({ filter: /[\\/]worlds\.js$/ }, () => ({ contents: thin, loader: 'js' })); b.onLoad({ filter: /[\\/]terrain\.js$/ }, () => ({ contents: 'export const amp={},sea={},relOf=()=>[0,0,0,0];', loader: 'js' })); } }] });
const text = '// Made by rules.mjs from the game\'s own files. Do not edit.\n' + r.outputFiles[0].text;
if (process.argv.includes('--check')) { const ok = fs.existsSync(out) && fs.readFileSync(out, 'utf8') === text; console.log(ok ? 'rules.js is up to date' : 'rules.js is out of date, run npm run rules'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(out, text); console.log('rules.js', text.length, 'bytes');
