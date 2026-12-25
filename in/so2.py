import sys,base64,subprocess,os
from playwright.sync_api import sync_playwright as S;from PIL import Image
O='/fnw/fn/slightly-off/img/'
def op(b,w,h):
    g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:200]));g.add_init_script("window.__r=requestAnimationFrame;window.requestAnimationFrame=f=>window.__stop?0:__r(f)");g.goto('http://localhost:8201/slightly-off/play/#dev');g.wait_for_function("document.getElementById('start').textContent!=='Loading'",timeout=90000);g.wait_for_timeout(800);g.evaluate("window.__stop=1;window.__k=(o)=>{for(const c of['KeyW','KeyA','KeyS','KeyD','w','a','s','d','ArrowUp'])dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c}));for(const c of o)dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c.replace('Key','').toLowerCase()}))};window.__s=n=>{for(let i=0;i<n;i++)game.step(1/60)}");return g
def shot(g,f):
    d=g.evaluate("()=>{game.draw();return document.getElementById('c').toDataURL('image/png')}");open(f,'wb').write(base64.b64decode(d.split(',')[1]))
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    if sys.argv[1]=='art':
        for n,(w,h) in enumerate(((1920,1080),(1200,1800))):
            g=op(b,w,h);g.evaluate("game.setMode('play');game.begin();__s(30);game.becomeShadow();__s(200)")
            for i,(y,pt,st) in enumerate(((.6,.34,60),(2.6,.5,90),(-1.2,.22,60),(3.6,.75,120))):
                g.evaluate("([y,p,s])=>{__s(s);game.view(y,p);__s(2)}",[y,pt,st]);shot(g,f'/tmp/sa{n}{i}.png')
            g.close()
    else:
        g=op(b,800,500);os.system('rm -rf /tmp/sf_;mkdir -p /tmp/sf_');n=0
        def roll(sec,every=None):
            global n
            for i in range(int(sec*15)): g.evaluate("__s(4)");shot(g,f'/tmp/sf_/{n:04}.png');n+=1
        g.evaluate("game.setMode('play');game.begin();__k(['KeyW'])");roll(3);g.evaluate("game.becomeShadow();__k([]);__s(230)");roll(3);g.evaluate("game.action&&game.action();__k(['KeyW'])");roll(4);g.evaluate("game.action&&game.action();__k(['KeyW','KeyD'])");roll(3)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','15','-i','/tmp/sf_/%04d.png','-c:v','libx264','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart',O+'play.mp4'])
        for i,k in((1,30),(2,75),(3,120)): Image.open(f'/tmp/sf_/{k:04}.png').convert('RGB').save(O+f'{i}.jpg',quality=88)
