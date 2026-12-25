import subprocess,base64,sys
from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':960,'height':600});g.set_default_timeout(300000)
    g.route('**/game.js',lambda r:r.fulfill(body=open('/fnw/fn/headworks/play/game.js').read().replace("return { step, buy,","return { hunch:makeHunch,calmDown,step, buy,"),content_type='text/javascript'));g.goto('http://localhost:8201/headworks/play/');g.wait_for_timeout(1500);g.evaluate("Game.stop();World.quality=1;for(let i=0;i<200;i++)Game.step(1/60)")
    def roll(nm,k,js='',st=2.5):
        P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','24','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',f'/fnw/tr/c/headworks_{nm}.mp4'],stdin=subprocess.PIPE)
        for i in range(k):
            d=g.evaluate("([js,n])=>{const f=new Function(js);for(let i=0;i<n;i++){f();Game.step(1/60)}window.POST&&POST();World.render();return document.getElementById('view').toDataURL('image/jpeg',.93)}",[js,3 if i%2 else 2]);P.stdin.write(base64.b64decode(d.split(',')[1]))
        P.stdin.close();P.wait();print(nm,flush=True)
    roll('ext',34);g.evaluate("document.getElementById('start').click()");roll('in',60)
    g.evaluate("Game.S.cur=9999;['pockets','pockets','pockets','arms','arms','feet','feet','hunches','hunches','hunches'].forEach(Game.buy)")
    bot=open('/fnw/in/hw.py').read().split('bot="""')[1].split('"""')[0]
    roll('bot',150,bot)
    g.evaluate("()=>{for(const i of Game.items)if(i.st==='loose'&&!i.wrapped&&i.si<4&&Math.random()<.7){i.st='shelf';const st=World.stations[i.si];i.p.copy(st.slot(i.slot));i.ry=st.rot}}")
    roll('sneeze',60,'if(!window.SN){window.SN=1;Game.sneeze()}')
    g.evaluate("()=>{const G=Game;for(const i of G.items)if(i.st==='loose'&&!i.wrapped&&i.si<5){i.st='shelf';const st=World.stations[i.si];i.p.copy(st.slot(i.slot));i.ry=st.rot}window.POST=()=>{const t=(window.__a=(window.__a||0)+.012);document.body.classList.remove('playing');const c=World.cam;c.position.set(Math.sin(t)*9,3.2,Math.cos(t)*9);c.lookAt(0,3,0);c.children.forEach(q=>q.visible=false);c.updateMatrixWorld()}}")
    roll('orbit',64);b.close()
