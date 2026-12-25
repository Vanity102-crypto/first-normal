import sys
from playwright.sync_api import sync_playwright as P
from PIL import Image
B='http://localhost:8201/'
S={'old-blood':3,'static-shift':2,'terminus':3,'novares':3,'cartographers-table':2,'the-draw':1}
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);ims=[]
    for n in S:
        g=b.new_page(viewport={'width':1280,'height':800});g.goto(B+n+'/play/');g.wait_for_timeout(1800);g.screenshot(path=f'/tmp/L_{n}.png');ims.append(f'/tmp/L_{n}.png')
        print(n,g.evaluate("[...document.querySelectorAll('button,[role=button],a')].filter(e=>e.offsetParent).slice(0,30).map(e=>(e.id||e.className||'')+'|'+e.textContent.trim().slice(0,30))"))
        g.close()
im=Image.new('RGB',(1600,1500))
for i,f in enumerate(ims): im.paste(Image.open(f).convert('RGB').resize((800,500)),((i%2)*800,i//2*500))
im.save('/tmp/x.png')
