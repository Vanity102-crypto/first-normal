"""The site as an app. one manifest, one worker, and whatever you opened still opens with no signal."""
import sys,json;sys.path.insert(0,'/fnw/con');from data import *
top=['visiting-hours','terminus','fractal','copy-it-wrong']
json.dump({"id":"/first-normal/","name":"first normal","short_name":"first normal","description":"Games by Callum, all of them in one place.","start_url":"./?app","scope":"./","display":"standalone","orientation":"any","background_color":"#0b0b0c","theme_color":"#0b0b0c","categories":["games","entertainment"],"icons":[{"src":"games/app-192.png","sizes":"192x192","type":"image/png"},{"src":"games/app-512.png","sizes":"512x512","type":"image/png"},{"src":"games/app-mask-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}],"shortcuts":[{"name":NAME[k],"url":f"./player/?g={k}","icons":[{"src":SD.icon(k),"sizes":"512x512"}]} for k in top],"screenshots":[{"src":"games/share.jpg","sizes":"1200x630","type":"image/jpeg","form_factor":"wide"}]},open(R+'manifest.webmanifest','w'),indent=1)
core=['./','player/','achievements/','app/','404.html','games/ach.js','games/show.js','games/show.css','games/shop.js','games/intro.js','games/vt.js','games/app-192.png','games/f/pix-700.woff2','games/f/jost-400.woff2','games/f/jost-600.woff2']
import hashlib;v=hashlib.md5(open(R+'index.html','rb').read()+open(R+'player/index.html','rb').read()).hexdigest()[:8]
open(R+'sw.js','w').write('''const C="fn-app-%s",CORE=%s;
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("fn-app-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||u.pathname.includes("/download/")||r.headers.has("range"))return;
const font=/\\.woff2$/.test(u.pathname);
const net=()=>fetch(r).then(x=>{if(x.ok&&x.status===200){const k=x.clone();caches.open(C).then(c=>c.put(r,k))}return x});
/* new pictures always win. the saved one is only for no signal */
e.respondWith(font?caches.match(r).then(h=>h||net()):net().catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==="navigate"?caches.match("./"):Response.error()))))});
'''%(v,json.dumps(core)));print('app',v)
