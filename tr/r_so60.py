import sys,time;sys.path.insert(0,'/fnw/tr');from rec import pipe
import subprocess,base64,re
from playwright.sync_api import sync_playwright as S
src=open('/fnw/in/so2.py').read();exec("def op"+src.split("def op")[1].split("def shot")[0])
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=op(b,1600,1000);g.set_default_timeout(300000)
    def roll(nm,k,js='0'):
        t=time.time();P=pipe(f'/fnw/tr/c60/slightly-off_{nm}.mp4')
        for i in range(int(k*2.5)):
            d=g.evaluate("()=>{__s(1);game.draw();return document.getElementById('c').toDataURL('image/jpeg',.94)}");P.stdin.write(base64.b64decode(d.split(',')[1]))
        P.stdin.close();P.wait();print('slightly-off',nm,round(time.time()-t),flush=True)
    g.evaluate("game.setMode('play');game.begin();__k(['KeyW'])");roll('walk',60);g.evaluate("game.becomeShadow();__k([]);__s(120)");roll('turn',70);g.evaluate("game.action&&game.action();__k(['KeyW'])");roll('shadow',80);g.evaluate("game.action&&game.action();__k(['KeyW','KeyD'])");roll('run',60);b.close()
