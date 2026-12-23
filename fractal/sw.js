/* Keeps Fractal working with no signal. Pages come from the network when there is one, everything else from the
   saved copy first. Change VERSION with every release: the old copy is thrown away. */
const VERSION='fractal-2026-12-23b',CORE=['./','site.css','site.js','poster.js','app/','app/app.js','board/','board/board.js','icons/icon-512.png','shots/phone-play.jpg','play/','play/index.html','play/style.css','play/engine.js','play/game.js','play/net.js','config.js','manifest.webmanifest','fonts/fonts.css','fonts/archivo-400.woff2','fonts/archivo-600.woff2','fonts/archivo-700.woff2','fonts/archivo-800.woff2','fonts/unbounded-900.woff2','icons/icon.svg','icons/icon-192.png'];
const BASE=new URL('./',self.location).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('fractal-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||!q.url.startsWith(BASE))return;   // the score server and other sites are never touched
  const save=r=>{if(r.ok){const k=r.clone();caches.open(VERSION).then(c=>c.put(q,k))}return r};
  if(q.mode==='navigate')e.respondWith(fetch(q).then(save).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match(BASE+'play/'))));
  else e.respondWith(caches.open(VERSION).then(c=>c.match(q)).then(r=>r||fetch(q).then(save)));
});
