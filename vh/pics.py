import os,subprocess,sys
from playwright.sync_api import sync_playwright as S;from PIL import Image
O='/fnw/fn/visiting-hours/img/';Image.open('/fnw/vh/art/eye.png').convert('RGB').crop((135,30,895,790)).resize((512,512),1).save(O+'icon.png')
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':960,'height':600})
    g.add_init_script("window.requestAnimationFrame=()=>0;window.__q=[];window.setTimeout=(f,m)=>{__q.push([f,(window.__n||0)+(m||0)]);return __q.length};window.clearTimeout=i=>{if(__q[i-1])__q[i-1][0]=null};window.__run=(n)=>{for(let i=0;i<n;i++){__n=(window.__n||0)+1000/60;__vh.tick(1/60);for(const e of __q)if(e[0]&&e[1]<=__n){const f=e[0];e[0]=null;f()}}}")
    g.goto('http://localhost:8201/visiting-hours/play/');g.add_style_tag(content='*{transition:none!important}');g.evaluate("""()=>{__vh.mute();window.__auto=()=>{const V=__vh,f=V.F;if(f&&f.fin===1&&f.finT>.6)V.act('S');if(!f||f.over)return;if(f.fuel>=f.need)V.act('B');const a=f.a;if(a&&a.ph==='tell'&&!a.slip&&a.d-a.t<.06){const m={L:'R',R:'L',H:'D',D:'L'}[a.real];while(f.lock[m])V.act(m);V.act(m)}if(f.open>0&&f.od-f.open>.3)V.act('S');if(f.mode==='shots'&&Math.abs(f.ring)<.05)V.act('S')}}""")
    os.system('rm -rf /tmp/fr;mkdir -p /tmp/fr');n=0;K={}
    def roll(sec,key=None):
        global n
        for i in range(int(sec*20)):
            g.evaluate("()=>{for(let i=0;i<3;i++){__auto();__run(1)}__vh.draw()}");g.screenshot(path=f'/tmp/fr/{n:04}.jpg',type='jpeg',quality=90)
            if key and i==int(key[0]*20): Image.open(f'/tmp/fr/{n:04}.jpg').save(O+key[1],quality=88)
            n+=1
    g.evaluate("__vh.walk(0)");roll(1.4)
    for k,skip,sec,key in [('cold',4.6,3.2,(2.2,'1.jpg')),('flu',4.2,3.0,None),('migraine',1.2,3.0,None),('tetanus',.4,2.6,(1.0,'2.jpg')),('ffi',3,2.2,None),('yours',2,3,None)]:
        g.evaluate("k=>{__vh.SV.won[k]=1;__vh.fight(k);if(k==='flu')__vh.F.hp=10;if(k==='ffi')__vh.F.t=22;document.getElementById('hint').hidden=true}",k);g.evaluate("s=>{for(let i=0;i<s*60;i++){__auto();__run(1)}}",skip);roll(sec,key)
    g.evaluate("()=>{__vh.fight('malaria');for(let i=0;i<60*4;i++){__auto();__run(1)}__vh.draw()}")
    for _ in range(300):
        if g.evaluate("()=>{__auto();__run(1);const f=__vh.F;return !!(f.a&&f.a.ph==='tell'&&f.a.k==='L'&&f.a.p>.6)}"): break
    g.evaluate('__vh.draw()');g.screenshot(path='/tmp/a.png');Image.open('/tmp/a.png').convert('RGB').save(O+'3.jpg',quality=88)
    g.set_viewport_size({'width':1280,'height':800});g.evaluate("()=>{__vh.title();__run(90);__vh.draw()}");g.screenshot(path='/tmp/a.png');Image.open('/tmp/a.png').convert('RGB').save(O+'cover.jpg',quality=88);b.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','20','-i','/tmp/fr/%04d.jpg','-c:v','libx264','-crf','28','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',O+'play.mp4'],check=True)
w=Image.open('/fnw/po/wide/visiting-hours.png').convert('RGB').resize((1200,675),1).crop((0,22,1200,652));from PIL import ImageDraw,ImageFont
from fontTools.ttLib import TTFont as F;f=F('/fnw/node_modules/@fontsource/im-fell-double-pica-sc/files/im-fell-double-pica-sc-latin-400-normal.woff2');f.flavor=None;f.save('/tmp/vh.ttf')
d=ImageDraw.Draw(w);d.rectangle((40,170,606,470),fill='#17171e');d.multiline_text((72,176),'Visiting\nHours',font=ImageFont.truetype('/tmp/vh.ttf',140),fill='#f4efe2',spacing=-14);w.save(O+'share.jpg',quality=88);print(n,os.path.getsize(O+'play.mp4')//1024)
