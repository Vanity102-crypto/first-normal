import sys;sys.path.insert(0,'/fnw/tr');from rec import pipe
import time
import subprocess,base64,sys
from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1600,'height':1000});g.set_default_timeout(300000)
    g.route('**/game.js',lambda r:r.fulfill(body=open('/fnw/fn/headworks/play/game.js').read().replace("return { step, buy,","return { hunch:makeHunch,calmDown,step, buy,"),content_type='text/javascript'));g.goto('http://localhost:8201/headworks/play/');g.wait_for_timeout(1500);g.evaluate("Game.stop();World.quality=1;for(let i=0;i<200;i++)Game.step(1/60)")
    def roll(nm,k,js=''):
        t=time.time();P=pipe(f'/fnw/tr/c60/headworks_{nm}.mp4')
        for i in range(int(k*2.5)):
            d=g.evaluate("js=>{if(js)(window.FN=window.FNS===js?window.FN:(window.FNS=js,new Function(js)))();Game.step(1/60);window.POST&&POST();World.render();return document.getElementById('view').toDataURL('image/jpeg',.94)}",js);P.stdin.write(base64.b64decode(d.split(',')[1]))
        P.stdin.close();P.wait();print('headworks',nm,round(time.time()-t),flush=True)
    roll('ext',34);g.evaluate("document.getElementById('start').click()");roll('in',60)
    g.evaluate("Game.S.cur=9999;['pockets','pockets','pockets','arms','arms','feet','feet','hunches','hunches','hunches'].forEach(Game.buy)")
    bot=open('/fnw/in/hw.py').read().split('bot="""')[1].split('"""')[0]
    roll('bot',150,bot)
    CAM="window.CAMF=f=>{window.POST=()=>{document.body.classList.remove('playing');const c=World.cam;f(c,window.__n=(window.__n||0)+.4);c.children.forEach(q=>q.visible=false);c.updateMatrixWorld()}}"
    FILL="(m)=>{for(const i of Game.items)if(i.st==='loose'&&!i.wrapped&&m.includes(i.si)){i.st='shelf';const st=World.stations[i.si];i.p.copy(st.slot(i.slot));i.ry=st.rot;i.z=0}}"
    pic=lambda n:(g.evaluate("()=>{window.POST&&POST();World.render();return document.getElementById('view').toDataURL('image/jpeg',.9)}"))
    
    g.evaluate("()=>{"+CAM+"}");g.evaluate(FILL,[1]);g.evaluate("()=>{const s=World.stations[1],a=s.g.position;CAMF((c,n)=>{const k=Math.max(0,1-Math.abs(n-12)/26);c.position.set(a.x*.52+Math.sin(n*2.1)*.12*k,3.4+Math.sin(n*2.9)*.12*k,a.z*.52);c.lookAt(a.x,2.6,a.z)})}")
    g.evaluate("()=>{for(let i=0;i<50;i++)Game.step(1/60)}");
    roll('sneeze',60,"if((window.SN=(window.SN||0)+1)===50){Game.LV.drop=.9;Game.sneeze();Game.sneeze();Game.sneeze()}")
    g.evaluate(FILL,[0,1,2,3,4,5]);g.evaluate("()=>{window.__n=0;CAMF((c,n)=>{const t=.4+n*.013;World.U.all.value=Math.min(1,Math.max(0,(n-8)/30));c.position.set(Math.sin(t)*9.5,3.2,Math.cos(t)*9.5);c.lookAt(0,3,0)})}")
    roll('orbit',70);b.close()
