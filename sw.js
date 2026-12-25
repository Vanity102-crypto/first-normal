const C="fn-app-13ca92bf",CORE=["./", "player/", "achievements/", "app/", "404.html", "games/ach.js", "games/show.js", "games/show.css", "games/shop.js", "games/intro.js", "games/vt.js", "games/app-192.png", "games/f/pix-700.woff2", "games/f/jost-400.woff2", "games/f/jost-600.woff2"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("fn-app-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||u.pathname.includes("/download/")||r.headers.has("range"))return;
const font=/\.woff2$/.test(u.pathname);
const net=()=>fetch(r).then(x=>{if(x.ok&&x.status===200){const k=x.clone();caches.open(C).then(c=>c.put(r,k))}return x});
/* new pictures always win. the saved one is only for no signal */
e.respondWith(font?caches.match(r).then(h=>h||net()):net().catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==="navigate"?caches.match("./"):Response.error()))))});
