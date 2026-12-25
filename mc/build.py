import shutil,os,subprocess,json,sys
O='/fnw/fn/model-citizen/play/';os.makedirs(O+'fonts',exist_ok=True)
r=lambda f:open('/fnw/mc/'+f,encoding='utf8').read()
ON=os.path.exists('/fnw/mc/RUNS_ON');cfg=json.load(open('/fnw/mc/cfg.json')) if os.path.exists('/fnw/mc/cfg.json') else {'api':'','key':''}
core=r('core.js').split("if(typeof module")[0]
s=r('page.html')+core+f"\nconst BASE={r('base.json')},API={json.dumps(cfg['api'])},KEY={json.dumps(cfg['key'])},RUNS_ON={'true' if ON else 'false'},LOCAL=/^(localhost|127)/.test(location.hostname);\n"+r('game.js').replace("'use strict';\n",'',1)+r('live.js')+"if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');\n</script></body></html>"
open(O+'index.html','w',encoding='utf8').write(s)
N='/fnw/node_modules/@fontsource/'
shutil.copy(N+'bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2',O+'fonts/bagel.woff2')
for w in(500,700):shutil.copy(N+f'rubik/files/rubik-latin-{w}-normal.woff2',O+f'fonts/rubik-{w}.woff2')
json.dump(dict(name='Model Citizen',short_name='Model Citizen',start_url='./',display='fullscreen',background_color='#f7a6be',theme_color='#f7a6be',icons=[dict(src='../img/icon.png',sizes='512x512',type='image/png')]),open(O+'manifest.webmanifest','w'))
open(O+'sw.js','w').write("const V='mc-2',F=['./','fonts/bagel.woff2','fonts/rubik-500.woff2','fonts/rubik-700.woff2'];self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mc-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(k=>k.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});")
print(len(s)//1024,'KB')
