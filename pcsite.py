import re,os,zipfile,json,shutil,io
from PIL import Image
from playwright.sync_api import sync_playwright as P
R='/fnw/fn/';D=R+'proper-conduct/';U='https://vanity102-crypto.github.io/first-normal/'
for d in('img','download','fonts'): os.makedirs(D+d,exist_ok=True)
F='/fnw/node_modules/@fontsource/';shutil.copy(F+'dotgothic16/files/dotgothic16-latin-400-normal.woff2',D+'fonts/display.woff2');shutil.copy(F+'jost/files/jost-latin-400-normal.woff2',D+'fonts/body.woff2')
s=open(D+'play/index.html').read();off=re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>','',s);off=re.sub(r'<script>if\("serviceWorker".*?</script>','',off,flags=re.S)
z=zipfile.ZipFile(D+'download/proper-conduct-offline.zip','w',zipfile.ZIP_DEFLATED);z.writestr('Proper Conduct/Proper Conduct.html',off);z.writestr('Proper Conduct/READ ME.txt',f'Proper Conduct\n\nYour first week at Perennial. A paper puppet teaches you how to behave.\n\nUnzip this folder, then open "Proper Conduct.html" in Chrome, Edge, Firefox or Safari.\nIt works with no internet. Your progress is saved in that browser.\n\nNew versions: {U}proper-conduct/\nA first normal game.\n');z.close()
T=R+'terminus/'
open(D+'sw.js','w').write(re.sub(r'const C="[\w-]+"','const C="proper-conduct-1"',open(T+'sw.js').read().replace('terminus','proper-conduct')))
m=json.load(open(T+'manifest.webmanifest'));m.update(name='Proper Conduct',short_name='Conduct',description='Your first week at a tech company. A paper puppet teaches you manners.',background_color='#c8321f',theme_color='#c8321f');json.dump(m,open(D+'manifest.webmanifest','w'))
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':512,'height':512});g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(500)
    L=g.evaluate("__pc.lihua({l:14,r:-14,sticks:0})");HEAD=g.evaluate("__pc.lihua({l:30,r:-118})");open('/fnw/pc/lihua.json','w').write(json.dumps({'still':L,'wave':HEAD,'bow':g.evaluate("__pc.lihua({l:24,r:-24,bow:16})"),'back':g.evaluate("__pc.lihua({l:20,r:-20,tw:.16})")}))
    ar='<path d="M5 3 49 27 29 31 21 50Z" fill="#e0a93a" stroke="#1d1a1a" stroke-width="4.500" stroke-linejoin="round"/>'
    g.set_content(f'<body style="margin:0"><svg width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="#c8321f"/><g transform="translate(-20 58) scale(2.55)">{L}</g><g transform="translate(330 300) scale(2.9)">{ar}</g></svg>');g.screenshot(path='/fnw/ic2/proper-conduct.png');shutil.copy('/fnw/ic2/proper-conduct.png',D+'img/icon.png')
os.makedirs(R+'static-shift',exist_ok=True);shutil.rmtree(R+'static-shift');os.makedirs(R+'static-shift/play')
def hop(to): return f'<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Static Shift is now Proper Conduct</title><meta name="robots" content="noindex"><link rel="canonical" href="{U}proper-conduct/"><script>location.replace("{to}")</script><p style="font:20px sans-serif;padding:20px">Static Shift is gone. <a href="{to}">Proper Conduct took its place.</a></p></html>'
open(R+'static-shift/index.html','w').write(hop('../proper-conduct/'));open(R+'static-shift/play/index.html','w').write(hop('../../proper-conduct/play/'))
open(R+'static-shift/sw.js','w').write('self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("static-shift-")).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())))')
