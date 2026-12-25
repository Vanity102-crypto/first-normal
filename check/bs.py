import sys,io,math
from playwright.sync_api import sync_playwright as S;from PIL import Image
W,H=(390,780) if 'm' in sys.argv else (1280,800);L=[]
BOT="""(skill)=>{const f=__pc.fight;if(!f||f.over)return 0;/* swipes stuck strings, otherwise keeps off */
 const st=f.hs.filter(h=>['stuck','box','drop','ring','slam'].includes(h.st)&&(h.st==='stuck'||(h.st==='box')||(h.st==='slam'&&f.slam&&f.slam.st)));const b=window.__b=window.__b||{d:1,t:0};b.t++;
 if(st.length&&Math.random()<skill){const xs=st.map(h=>h.x),a=Math.min(...xs)-70,z=Math.max(...xs)+70,y=Math.min(...st.map(h=>h.y))*.6;b.d=-b.d;const go=b.d>0?z:a;f.aim(Math.max(3,Math.min(innerWidth-3,go)),Math.max(20,y))}
 else if(b.t%9===0)f.aim(innerWidth*(.2+.6*Math.random()),innerHeight*(.5+.25*Math.random()));return 1}"""
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':W,'height':H});g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    g.add_init_script("localStorage['fn.intro.proper-conduct']=1");g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(700)
    g.evaluate("document.getElementById('full').hidden=true;document.getElementById('fg').style.visibility='';__pc.S().name='Callum';__pc.ff(0).then(v=>window.__r=v);0")
    import time;t0=time.time();n=0;lh=0;ask=0
    while time.time()-t0<95:
        g.wait_for_timeout(70);g.evaluate(f"({BOT})(.35)");n+=1
        q=g.evaluate("[__pc.fight.left,__pc.fight.hits,__pc.fight.ph,window.__r??-1,__pc.fight.over]")
        if n%45==5 and len(L)<15: L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        if g.locator('#bask button').count():
            L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'));print(round(time.time()-t0),'ask',q);g.locator('#bask button').first.click()
        if q[3]!=-1: break
    print(round(time.time()-t0),q);w=480 if W>500 else 200;h=w*H//W;o=Image.new('RGB',(4*(w+4),-(-len(L)//4)*(h+4)),'#888')
    for i,a in enumerate(L): o.paste(a.resize((w,h)),(i%4*(w+4),i//4*(h+4)))
    o.save('/tmp/bs.png')
