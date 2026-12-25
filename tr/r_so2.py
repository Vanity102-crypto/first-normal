import sys,time,base64;sys.path.insert(0,'/fnw/tr');from rec import pipe
from playwright.sync_api import sync_playwright as S
src=open('/fnw/in/so2.py').read();exec("def op"+src.split("def op")[1].split("def shot")[0])
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=op(b,1600,1000);g.set_default_timeout(300000)
    def roll(nm,sec,ev=None):
        t=time.time();P=pipe(f'/fnw/tr/c60/slightly-off_{nm}.mp4')
        for i in range(int(sec*60)):
            if ev and i in ev: g.evaluate(ev[i])
            d=g.evaluate("()=>{__s(1);game.draw();return document.getElementById('c').toDataURL('image/jpeg',.94)}");P.stdin.write(base64.b64decode(d.split(',')[1]))
        P.stdin.close();P.wait();print(nm,round(time.time()-t),flush=True)
    g.evaluate("document.getElementById('hint').remove=0;game.setMode('play');game.begin();game.chap=2;game.becomeShadow(0);__s(40)")
    g.evaluate("""()=>{game.action();const r=game.bigs.slice().sort((a,b)=>Math.abs(a.u-14)-Math.abs(b.u-14))[0];while(r.u<14||r.u>20)__s(6);const[x,z]=game.at2(r.u+12.3,game.laneV(r.u+12.3));game.you.x=x;game.you.z=z;game.you.loose=true;game.you.gone=0;game.view(Math.atan2(game.at2(1,0)[0],game.at2(1,0)[1])+Math.PI+.25,.5);__s(20)}""")
    roll('ride',4)
    g.evaluate("game.chap=3;game.becomeShadow(0);__s(150)");roll('crowd',1.6)
    g.evaluate("""()=>{game.action();const o=game.folk.map(o=>[Math.hypot(o.x-game.you.x,o.z-game.you.z),o]).sort((a,b)=>a[0]-b[0])[0][1];const u=game.at2(1.5,0);game.you.x=o.x+u[0];game.you.z=o.z+u[1];game.you.loose=true;__s(10)}""")
    roll('folk',4,{90:"__k(['KeyW']);game.action()",110:"__k([])"});b.close()
