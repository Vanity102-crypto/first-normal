import sys,base64,os,subprocess
from playwright.sync_api import sync_playwright as S;from PIL import Image
O='/fnw/fn/headworks/img/'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def op(w,h):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:200]));g.route('**/game.js',lambda r:r.fulfill(body=open('/fnw/fn/headworks/play/game.js').read().replace("return { step, buy,","return { hunch:makeHunch,calmDown,step, buy,"),content_type='text/javascript'));g.goto('http://localhost:8201/headworks/play/');g.wait_for_timeout(1500);g.evaluate("Game.stop();World.quality=1;for(let i=0;i<200;i++)Game.step(1/60)");return g
    def shot(g,f,q=92):
        d=g.evaluate("q=>{World.render();return document.getElementById('view').toDataURL('image/jpeg',q/100)}",q);open(f,'wb').write(base64.b64decode(d.split(',')[1]))
    if 'art' in sys.argv:
        g=op(1920,1080);g.evaluate("World.cam.setViewOffset(1920,1080,-850,30,1920,1080)");shot(g,'/tmp/hw-w.jpg',95);g.close()
        g=op(1200,1800);g.evaluate("World.cam.setViewOffset(1200,1800,0,-40,1200,1800)");shot(g,'/tmp/hw-p.jpg',95);g.close()
        g=op(1024,1024);shot(g,'/tmp/hw-i.jpg',95);g.close()
    if 'film' in sys.argv:
        g=op(720,450);os.system('rm -rf /tmp/hf;mkdir /tmp/hf');n=[0]
        def roll(k,js=''):
            for i in range(k):g.evaluate("js=>{for(let i=0;i<4;i++){new Function(js)();Game.step(1/60)}}",js);shot(g,f'/tmp/hf/{n[0]:04}.jpg',85);n[0]+=1
        roll(12);g.evaluate("document.getElementById('start').click()");roll(45)
        g.evaluate("Game.S.cur=999;['pockets','pockets','pockets','arms','arms','feet','feet','hunches','hunches','hunches'].forEach(Game.buy)")
        bot="""const G=Game,m=G.me;if(G.mode!=='play')return;const c=G.carry;let t;const go=c.length>=14||(window.__put&&c.length);window.__put=go;if(go){const s=c[c.length-1].si;t=World.stations[s].front}else{let b=1e9;for(const i of G.items)if(i.st==='loose'&&!i.wrapped){const d=(i.p.x-m.p.x)**2+(i.p.z-m.p.z)**2;if(d<b){b=d;t=i.p}}}if(!t)return;const dx=t.x-m.p.x,dz=t.z-m.p.z,d=Math.hypot(dx,dz);let w=Math.atan2(-dx,-dz);if(go&&d<2){const s=World.stations[c[c.length-1].si].g.position;w=Math.atan2(-(s.x-m.p.x),-(s.z-m.p.z))}let e=w-m.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));m.yaw+=e*.09;m.pitch+=((go?.05:-.32)-m.pitch)*.08;G.inp.f=d>1.4&&Math.abs(e)<.7?1:0;G.inp.act=true"""
        roll(210,bot);print(g.evaluate("[Game.mode,Game.carry.length,Game.items.filter(i=>i.st==='shelf').length]"))
        subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','15','-i','/tmp/hf/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','31','-pix_fmt','yuv420p','-movflags','+faststart',O+'play.mp4'])
        g.close()
    b.close()
if 'art2' in sys.argv:
    with S() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        g=op(1200,1800);g.evaluate("World.cam.setViewOffset(1200,1800,140,250,920,1380)");shot(g,'ka/hw-p.jpg',95);g.close()
        g=op(1024,1024);g.evaluate("World.cam.setViewOffset(1024,1024,235,268,570,570)");shot(g,'ka/hw-i.jpg',95);g.close()
        # inside, an armful of the night sky
        g=op(1200,1800);g.evaluate("document.getElementById('start').click();for(let i=0;i<400;i++)Game.step(1/60);Game.S.cur=9999;for(const k in Game.UP)for(let i=0;i<4;i++)if(k!=='nose'&&k!=='hunches')Game.buy(k)")
        g.evaluate("""()=>{const G=Game,W=World,st=W.stations[0];const it=G.items.filter(i=>i.st==='loose'&&!i.wrapped);it.filter(i=>i.si===0).slice(0,34).forEach(i=>{i.st='shelf';i.p.copy(st.slot(i.slot));i.ry=st.rot});G.hunch(0);G.hunch(1);G.hunch(-1);
          const f=st.front,g0=st.g.position,dx=g0.x-f.x,dz=g0.z-f.z,l=Math.hypot(dx,dz);const ux=dx/l,uz=dz/l;
          const L=G.items.filter(i=>i.st==='loose'&&!i.wrapped);L.slice(0,46).forEach((i,n)=>{const a=(n*2.4),r=.5+Math.sqrt(n)*.42;i.p.set(f.x-ux*1.6+Math.cos(a)*r,(n%7===0?.3:0),f.z-uz*1.6+Math.sin(a)*r)});
          G.hunches.forEach((h,n)=>{h.p.set(f.x-ux*(2+n*.9)+uz*(n-1)*1.7,0,f.z-uz*(2+n*.9)-ux*(n-1)*1.7);h.wait=99});
          G.step(1/60);G.hunches.forEach((h,n)=>{h.g.rotation.y=Math.atan2(-ux,-uz)+(n-1)*.3});document.body.classList.remove('playing');
          W.cam.position.set(f.x-ux*7.6,2.5,f.z-uz*7.6);W.cam.lookAt(g0.x,2.6,g0.z);W.cam.children.forEach(c=>c.visible=false);W.cam.updateMatrixWorld()}""")
        shot(g,'ka/hw-2.jpg',95);b.close()
