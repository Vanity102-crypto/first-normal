from playwright.sync_api import sync_playwright as S
from PIL import Image
import math,random
random.seed(3)
def wob(L,k,s): return [[[min(98,max(2,x+math.sin(j*3+s)*k*5+math.sin(y*.07+s)*k*5)),min(98,max(2,y+math.cos(j*2+s)*k*4+math.sin(x*.06+s)*k*5))] for x,y in l] for j,l in enumerate(L)]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);o=Image.new('RGB',(1960,900),'#888')
    for r,(w,h) in enumerate(((1100,760),(390,780))):
        g=b.new_page(viewport={'width':w,'height':h},has_touch=r==1);g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/copy-it-wrong/play/');g.wait_for_timeout(3600);S_=[];snap=lambda:(g.screenshot(path='/tmp/a.png'),S_.append(Image.open('/tmp/a.png').convert('RGB').resize((480,332) if r==0 else (232,464))))
        snap();g.evaluate('__ciw.set(.12)');g.click('#go')
        for i in range(5):
            g.wait_for_function("__ciw.s.mode==='look'&&__ciw.s.n===%d"%(i+1));g.wait_for_timeout(80)
            if i==0: snap()
            g.wait_for_function("__ciw.s.mode==='draw'")
            src=g.evaluate('__ciw.s.src');d=wob(src,.42,i*1.7)
            if i==0:   # really draw the first one with the mouse
                x=g.locator('#c').bounding_box()
                for l in d:
                    P=[(x['x']+a/100*x['width'],x['y']+q/100*x['height']) for a,q in l[::3]+[l[-1]]];g.mouse.move(*P[0]);g.mouse.down();[g.mouse.move(*q) for q in P[1:]];g.mouse.up()
            else: g.evaluate('d=>__ciw.put(d)',d)
            g.click('#bt .go');g.wait_for_function("document.querySelector('#say').textContent.length>3&&document.querySelector('#bt .go')")
            if i in(0,4): g.wait_for_timeout(120);snap()
            g.click('#bt .go')
        g.wait_for_timeout(200);g.fill('#nm','a bikey thing');snap()
        with g.expect_download() as dl: g.click('#sv')
        dl.value.save_as('/tmp/card.png');u=g.evaluate("(()=>{const e=__ciw.enc(__ciw.s.src);return [e.length,__ciw.dec(e).length,__ciw.s.src.length]})()");print(u)
        for i,a in enumerate(S_): o.paste(a,(i*484 if r==0 else i*236,0 if r==0 else 340)) if not(r==0 and i>3) else o.paste(a,(1450,340))
        if r==0: pass
        g.close()
    c=Image.open('/tmp/card.png').convert('RGB').resize((250,250));o.paste(c,(1190,560));o.save('/tmp/z.png')
