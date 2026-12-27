// node game.mjs script.js : the script is split on lines //SHOT name
import fs from 'fs'; const t0 = Date.now(); const h = await import('./host.mjs'); const OUT = process.env.OUT || '/tmp/w';
await h.load('main.js'); const sf = globalThis.__sf, V = sf.V; console.log('up', (Date.now() - t0) / 1000, V.r.info.programs?.length);
const raw = globalThis.__raw = sf.frame, px = new Uint8Array(4); globalThis.F = (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) raw(dt); };
globalThis.NR = (n, dt = 1 / 30) => { const R = V.r, rr = R.render; R.render = () => {}; for (let i = 0; i < n; i++) raw(dt); R.render = rr; };
globalThis.GO = (w, at, n = 20, o = {}) => { V.setQuality(0); sf.begin(w, Object.assign({ at }, o)); for (let i = 0; i < 80 && sf.s.mode !== 'play'; i++) NR(1, 0.05); NR(n); return sf.s.mode; };
globalThis.SH = (q = 2, n = 2, dt = 1 / 60) => { V.setQuality(q); V.maps.forEach((m) => { m.x = null; }); V.panFull = true; F(n, dt); }; globalThis.shot = (n, t) => { h.shot(`${OUT}/${n}.png`, t); console.log('shot', n, ((Date.now() - t0) / 1000).toFixed(1)); };
const parts = (fs.readFileSync(new URL('./see.pre.js', import.meta.url), 'utf8') + fs.readFileSync(process.argv[2], 'utf8')).split(/^\/\/SHOT (\S+)\s*$/m), AF = Object.getPrototypeOf(async function () {}).constructor;
for (let i = 0; i < parts.length; i += 2) { try { const r = await new AF('sf', 'V', parts[i])(sf, V); if (r !== undefined) console.log('ret', typeof r === 'string' ? r : JSON.stringify(r)); } catch (e) { console.log('EXC', e.stack.slice(0, 900)); } if (parts[i + 1]) shot(parts[i + 1]); }
process.exit(0);
