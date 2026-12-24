const C="fn-app-8147b2e7",CORE=["./", "player/", "games/shop.js", "games/intro.js", "games/vt.js", "games/app-192.png", "games/f/pix-700.woff2", "games/f/jost-400.woff2", "games/f/jost-600.woff2"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("fn-app-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||u.pathname.includes("/download/")||r.headers.has("range"))return;
const still=/\.(woff2|png|webp|jpg|svg)$/.test(u.pathname);
const net=()=>fetch(r).then(x=>{if(x.ok&&x.status===200){const k=x.clone();caches.open(C).then(c=>c.put(r,k))}return x});
e.respondWith(still?caches.match(r).then(h=>{const n=net();if(h){n.catch(()=>{});return h}return n}):net().catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==="navigate"?caches.match("./"):Response.error()))))});
