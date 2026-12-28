// Local server for testing: the site and the Far Shore's server together, on a local Postgres.
//   DATABASE_URL=postgres://... node dev.mjs    then open http://localhost:8788/stillfall/levels/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import postgres from 'postgres'; import { makeApi } from './functions/stillfall/api.js';
const sql = postgres(process.env.DATABASE_URL), api = makeApi(sql), root = path.resolve(process.env.SITE || '..'), port = +(process.env.PORT || 8788);
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
http.createServer(async (q, s) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname.startsWith('/api/')) { const c = []; for await (const x of q) c.push(x); const r = await api(new Request('http://x' + q.url, { method: q.method, headers: { ...q.headers, 'x-forwarded-for': q.headers['x-forwarded-for'] || '1.1.1.1' }, body: c.length ? Buffer.concat(c) : undefined })); s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer())); return; }
  let f = path.join(root, decodeURIComponent(u.pathname)); if (!f.startsWith(root)) { s.writeHead(403); s.end(); return; } if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { s.writeHead(404); s.end('not found'); return; }
  let b = fs.readFileSync(f); if (f.endsWith('farnet.js')) b = Buffer.from(b.toString().replace(/https:\/\/\w+\.supabase\.co\/functions\/v1\/stillfall/, '/api/stillfall')); s.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); s.end(b);
}).listen(port, () => console.log(`http://localhost:${port}/stillfall/levels/`));
