// Local server for testing: the whole site plus the score server, on a local Postgres.
//   DATABASE_URL=postgres://… node dev.mjs    then open http://localhost:8787/fractal/
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import postgres from 'postgres';import{makeApi}from'./functions/fractal/api.js';
const sql=postgres(process.env.DATABASE_URL),api=makeApi(sql),root=path.resolve(process.env.SITE||'../fractal'),port=+(process.env.PORT||8787);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
http.createServer(async(q,s)=>{
  const u=new URL(q.url,'http://x');
  if(u.pathname.startsWith('/api/')){
    const c=[];for await(const x of q)c.push(x);
    const r=await api(new Request('http://x'+q.url,{method:q.method,headers:{...q.headers,'x-forwarded-for':q.headers['x-forwarded-for']||'1.1.1.1'},body:c.length?Buffer.concat(c):undefined}));
    s.writeHead(r.status,Object.fromEntries(r.headers));s.end(Buffer.from(await r.arrayBuffer()));return}
  if(u.pathname==='/fractal/config.js'&&!process.env.NO_API){s.writeHead(200,{'content-type':'text/javascript'});s.end("globalThis.FRACTAL_API='/api/fractal';");return}
  let f=path.join(root,decodeURIComponent(u.pathname.replace(/^\/fractal/,'')));if(!f.startsWith(root)){s.writeHead(403);s.end();return}
  if(f.endsWith('/')||(fs.existsSync(f)&&fs.statSync(f).isDirectory()))f=path.join(f,'index.html');
  if(!fs.existsSync(f)){s.writeHead(404);s.end('not found');return}
  s.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'});s.end(fs.readFileSync(f));
}).listen(port,()=>console.log('http://localhost:'+port+'/fractal/'));
