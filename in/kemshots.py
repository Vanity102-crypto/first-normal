from playwright.sync_api import sync_playwright as S
import base64,sys
from PIL import Image
sys.path.insert(0,'in')
src=open('in/kem.html').read()
a=src.replace("  let ly = (14 + Math.floor(((Math.sin((t * 1.1)) * 1.5) + 0.5)));","  if (window.LOGO) cv.rect(cv, 0, 0, 320, 180, C.PINK); let ly = 14;",1)
a=a.replace('  cv.shine(cv, 40, ly, 236, 21, C.GOLD, t);','  if (window.LOGO) { window.LOGO = new Uint8Array(cv.buf.u32.slice().buffer); window.LOGODONE = 1; }',1);assert a!=src
open('in/s/kemlogo.html','w').write(a)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_page(viewport={'width':640,'height':360});g.goto('http://localhost:8209/kemlogo.html');g.wait_for_timeout(1500)
    print(g.evaluate("()=>[KEMET.G.sceneName,Object.keys(KEMET.G).slice(0,80).join(' ')]"));print(g.evaluate("()=>Object.getOwnPropertyNames(KEMET.G).filter(k=>typeof KEMET.G[k]=='function').join(' ')"))
    print(g.evaluate("()=>[String(KEMET.G.go||''),String(KEMET.G.load||''),String(KEMET.G.start||'')].map(s=>s.slice(0,600))"))
    # logo
    g.evaluate("()=>{window.KEMET_HOLD=1;window.LOGO=1;KEMET.G.go('Title');for(let i=0;i<4;i++)KEMET.step(1)}")
    d=g.evaluate("()=>Array.from(window.LOGO)");im=Image.frombytes('RGBA',(320,180),bytes(d));px=im.load();k=px[2,178];print('key',k,len(im.getcolors(9999)))
    for y in range(180):
        for x in range(320):
            if px[x,y]==k: px[x,y]=(0,0,0,0)
    im=im.crop(im.getbbox());print(im.size);im.save('in/kemlogo-raw.png');im.resize((im.width*6,im.height*6),0).save('in/kemlogo.png')
    g.close();g=b.new_page(viewport={'width':1280,'height':720});g.goto('http://localhost:8209/kem.html');g.wait_for_timeout(1500)
    N='Title Walk Map Arena Boss Ammit Condor Duat Fashion Fleet Forge Intihuatana KepTok Kiln Lake NileDrift Pets Pipes Poker Quipu Raymi Stealth Syzygy Terraces Territory Tower Truman Valley Chasqui Match Workshop Doors'.split()
    g.evaluate('()=>{window.KEMET_HOLD=1;window.KEMET_NOPAUSE=1}')
    for n in N:
        try:
            g.evaluate("n=>{const G=KEMET.G;G.go(n);G.chap=null;G.cut=null;KEMET.step(20,1/30);for(let i=0;i<14&&G.scene.dialogue;i++){G.keys&&0;dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));KEMET.step(3);dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));KEMET.step(3)}G.chap=null;KEMET.step(50,1/30)}",n);g.screenshot(path=f'in/s/k-{n}.png')
        except Exception as e: print(n,str(e)[:100])
    b.close()
c=Image.new('RGB',(1920,2160))
import os
for i,n in enumerate(N):
    if os.path.exists(f'in/s/k-{n}.png'): c.paste(Image.open(f'in/s/k-{n}.png').convert('RGB').resize((480,270)),((i%4)*480,(i//4)*270))
c.save('/tmp/z.png')
