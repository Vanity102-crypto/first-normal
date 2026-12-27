# looks at the list, the morning, and going home. to /tmp/n.png
import io,sys
from playwright.sync_api import sync_playwright as S;from PIL import Image
ims=[]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for vp in((1120,700),(390,760)):
        g=b.new_page(viewport={'width':vp[0],'height':vp[1]});g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        g.add_init_script("window.requestAnimationFrame=()=>0;localStorage['fn.intro.visiting-hours']=1");g.goto('http://localhost:8201/visiting-hours/play/');g.wait_for_timeout(700);g.evaluate("document.querySelectorAll('[style*=\"2147483647\"],.fn-intro').forEach(e=>e.remove());__vh.mute();document.querySelector('#b1').blur()")
        def sn(j):
            g.evaluate("()=>{"+j+";for(let i=0;i<30;i++)__vh.tick(1/60);__vh.draw()}");g.wait_for_timeout(150);g.evaluate("__vh.draw()");ims.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
            if vp[0]<500: print(j[:40],g.evaluate("(()=>{const c=document.getElementById('card');return[c.scrollHeight,c.clientHeight,c.scrollWidth]})()"))
        sn('__vh.title()');g.wait_for_timeout(500);sn("document.querySelector('#b1').click()")
        sn("const V=__vh;V.ORDERB.forEach(k=>V.SV.won[k]=1);V.SV.tools=['cold','lead'];V.run.n=4;V.run.L=[{k:'gout',pay:'light',note:'stub',seen:0},{k:'malaria',pay:'drink',note:'',seen:0},{k:'tetanus',pay:'torch',note:'',seen:1},{k:'cold',pay:'light',note:'',seen:0}];V.run.turn=1;V.run.l=3;V.run.falls=1;V.board()")
        sn("const V=__vh;V.run.n=9;V.run.L=['ffi','rabies','vertigo','migraine','flu'].map((k,i)=>({k,pay:['light','drink','torch','light','drink'][i],note:i===2?'dark':'',seen:0}));V.run.turn=0;V.board()")
        sn("const V=__vh;V.run.n=4;V.morning()")
        sn("const V=__vh;V.fight('flu',V.runO(V.run.L[4]));V.F.hp=4;V.lost(V.F)")
    c=Image.new('RGB',(3*724,3*454+640),'#808')
    for i,a in enumerate(ims[:6]):c.paste(a.resize((720,450)),(i%3*724,i//3*454))
    for i,a in enumerate(ims[6:]):c.paste(a.resize((325,633)),(i*330,2*454+4))
    c.crop((0,0,2172,1550)).save('/tmp/n.png')
