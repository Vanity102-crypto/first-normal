// node daemon.mjs PORT W H Q  : keeps a page open. POST / code -> runs it in the page; window.snap(name) saves the canvas
import { open } from './lib.mjs'; import http from 'http'; import fs from 'fs';
const [,, port, w, h, q, url = ''] = process.argv; let g = null;
async function boot() { if (g) await g.close().catch(() => {}); g = await open({ w: +w, h: +h, q: +q, url }); await prep(); }
async function prep() { await g.pg.exposeFunction('__save', (n, d) => { fs.writeFileSync(`/home/claude/bk/shots/${n}.jpg`, Buffer.from(d.split(',')[1], 'base64')); });
  await g.pg.evaluate(() => { window.snap = async (n, qq = 0.9) => { const c = document.getElementById('c'); __sf.V.r.getContext().finish(); await __save(n, c.toDataURL('image/jpeg', qq)); };
    window.run = (n, dt = 1 / 60, f, hold) => { for (let i = 0; i < n; i++) { f?.(i); __sf.frame(dt); } };
    window.noDraw = (on) => { const V = __sf.V; if (on) { V._r ||= V.render; V.render = () => {}; } else if (V._r) V.render = V._r; }; }); }
http.createServer((rq, rs) => { let b = ''; rq.on('data', (d) => { b += d; }); rq.on('end', async () => { try { if (rq.url === '/reload') { await boot(); rs.end('ok ' + JSON.stringify(g.errs)); return; } g.errs.length = 0; const r = await g.pg.evaluate(`(async()=>{${b}\n})()`); rs.end(JSON.stringify(r) + (g.errs.length ? '\nERR ' + [...new Set(g.errs)].slice(0, 6).join('\n') : '')); } catch (e) { rs.end('FAIL ' + e.message.slice(0, 1500) + '\n' + (g?.errs || []).slice(0, 5).join('\n')); } }); }).listen(+port, () => console.log('up')); await boot(); console.log('ready', g.errs);
