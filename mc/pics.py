import sys;sys.path.insert(0,'/fnw')
from playwright.sync_api import sync_playwright as P;from PIL import Image
R='/fnw/fn/model-citizen/img/'
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1280,'height':800});g.goto('http://localhost:8201/model-citizen/play/');g.wait_for_timeout(600);g.click('#st')
    g.evaluate("""()=>{const r=ROOMS[0],b=body(r,12);S.B.length;for(let i=0;i<70;i++)step();const L=S.lights[0];L.wait=0;L.x=800;L.y=420;L.tx=800;L.ty=430;L.stay=-900;S.me.x=S.me.px=720;S.me.y=S.me.py=380;say('');$('ban').hidden=true;$('snd').hidden=true;$('quit').hidden=true;window.R=setInterval(()=>{const p=S.me.J.p;if(!p)return;let m=0;for(let i=1;i<9;i++)if(p[i]>p[m])m=i;joy=m==8?null:{on:1,x:DX[m]*50,y:DY[m]*50,sx:-99,sy:-99}},160)}""")
    g.wait_for_timeout(900);n=0
    while n<30 and not g.evaluate("S.me.lit&&S.me.J.p&&Math.max(...S.me.J.p.slice(0,8))>.5"): g.wait_for_timeout(120);n+=1
    g.screenshot(path='/tmp/m1.png')
    g.evaluate("""()=>{clearInterval(R);const r=S.rm,b=body(r,S.start);let k=0,mv='';for(let t=0;t<270;t++){let a=t%90<60?(t%2?(k=(k+1)%8):k):worker(r,b,t,b.mm||(b.mm={idle:0}));mv+=a;move(r,b,a,t)}S.mv=mv;S.hits=31;S.look=270;S.over=false;S.done=true;finish()}""");g.wait_for_selector('#nx:not([disabled])');g.wait_for_timeout(2600);g.screenshot(path='/tmp/m2.png')
Image.open('/tmp/m1.png').convert('RGB').save(R+'1.jpg',quality=86);Image.open('/tmp/m1.png').convert('RGB').save(R+'cover.jpg',quality=86);Image.open('/tmp/m1.png').convert('RGB').resize((560,350),1).save(R+'thumb.jpg',quality=86);Image.open('/tmp/m2.png').convert('RGB').save(R+'2.jpg',quality=86)
import shutil;shutil.copy('/fnw/vid/model-citizen.mp4',R+'play.mp4')
