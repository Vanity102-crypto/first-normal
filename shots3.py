import subprocess,shutil
from playwright.sync_api import sync_playwright as S
from PIL import Image
R='/fnw/fn/';B='http://localhost:8201/'
PL=__import__('re').search('PL="""(.*?)"""',open('/fnw/owl/shot.py').read(),16).group(1)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    def sv(g,k,n):
        g.screenshot(path='/tmp/a.png');im=Image.open('/tmp/a.png').convert('RGB');im.save(R+f'{k}/img/{n}.jpg',quality=90)
        if n=='cover': im.resize((560,350),1).save(R+f'{k}/img/thumb.jpg',quality=88)
    g=b.new_page(viewport={'width':1280,'height':800});g.goto(B+'terminus/play/');g.wait_for_timeout(1200)
    def pl(d,i,t,L=None):
        g.evaluate("([d,i])=>__owl.start({...__owl.N[d],...i},d)",[d,i]);g.evaluate("$tip=>0",0);g.evaluate("f=>{clearInterval(window.__i);const F=eval(f);window.__i=setInterval(F,30)}",PL);g.wait_for_timeout(t);g.evaluate("document.getElementById('tip').hidden=true")
    pl(6,dict(g=1.3,v=.26),7000);sv(g,'terminus','cover')
    pl(2,dict(g=2),5200);g.evaluate("clearInterval(window.__i);__owl.B().owls.forEach((o,i)=>{if(i%2){o.sl=1;o.say='zzz';o.st=1.5}})");g.wait_for_timeout(700);sv(g,'terminus','1')
    g.evaluate("clearInterval(window.__i);__owl.start({...__owl.N[3],g:1.2,v:.3},3)");g.wait_for_timeout(3300);g.evaluate("document.getElementById('tip').hidden=true;const r=__owl.R(),B=__owl.B();r.carts.forEach(c=>{});B.owls[1].md=-1;B.owls[1].mt=1.2;B.owls[1].say='He ate it.';B.owls[1].st=1.6;for(let q=0;q<26;q++)r.fx.push({x:B.owls[1].x+(Math.random()-.5)*150,y:B.yl-(60+Math.random()*230),vx:(Math.random()-.5)*160,vy:-60,l:1.8,f:1,c:Scr.KIND[B.owls[1].k].c,r:9+Math.random()*8,a:Math.random()*6})");g.wait_for_timeout(180);sv(g,'terminus','2')
    g.evaluate("__owl.ticket()");g.wait_for_timeout(300);sv(g,'terminus','3')
    # icon: just the eyes
    g.set_content('<body style="margin:0;background:#0d1016"><canvas id=c width=1024 height=1024 style="width:512px;height:512px"></canvas></body>');g.add_script_tag(path='owl/art.js');g.evaluate("""()=>{const g=c.getContext('2d');g.scale(4,4);Scr.seed(5);g.fillStyle=Scr.INK;g.fillRect(0,0,256,256);const R=Scr.R;for(let i=0;i<900;i++){const a=R()*6.283,r=74+R()*110,x=128+Math.cos(a)*r,y=122+Math.sin(a)*r;Scr.sc(g,x,y,a+(R()-.5)*.2,22+R()*16,4.2+R()*2.4,i%4?Scr.GOLD:Scr.RUST)}for(const s of[-1,1]){const x=128+s*56;g.fillStyle=Scr.INK;g.beginPath();g.arc(x,122,62,0,7);g.fill();g.fillStyle=Scr.GOLD;g.beginPath();g.arc(x,122,50,0,7);g.fill();g.fillStyle=Scr.INK;g.beginPath();g.arc(x,122,28,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+11,110,8,0,7);g.fill()}g.fillStyle=Scr.INK;g.beginPath();g.moveTo(98,150);g.lineTo(158,150);g.lineTo(128,226);g.fill();g.fillStyle=Scr.RUST;g.beginPath();g.moveTo(112,158);g.lineTo(144,158);g.lineTo(128,208);g.fill();g.lineCap='round';g.strokeStyle=Scr.BONE;g.lineWidth=11;for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*14,84);g.lineTo(128+s*104,44);g.stroke()}}""")
    g.set_viewport_size({'width':512,'height':512});g.screenshot(path='ic2/terminus.png');shutil.copy('ic2/terminus.png',R+'terminus/img/icon.png')
    # Lihua: her face, cut out
    g.set_content('<body style="margin:0"></body>');g.add_script_tag(path='pc2/doll.js');g.evaluate("""document.body.innerHTML='<svg width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="#f4ead6"/><g transform="translate(256 492) scale(2.42)">'+Doll.svg('head')+'</g></svg>'""");g.screenshot(path='ic2/proper-conduct.png');shutil.copy('ic2/proper-conduct.png',R+'proper-conduct/img/icon.png')
    # her pictures
    g=b.new_page(viewport={'width':1280,'height':800});g.goto(B+'proper-conduct/play/');g.evaluate("localStorage.setItem('proper.v2',JSON.stringify({day:2,name:'Sam',bad:[],cuts:0,oops:0}))");g.reload();g.wait_for_timeout(900)
    def day(d,cond,ms,n):
        g.evaluate("d=>localStorage.setItem('proper.v2',JSON.stringify({day:d,name:'Sam',bad:[],cuts:0,oops:0}))",d);g.reload();g.wait_for_timeout(700);g.click('text=Back to your desk');g.wait_for_timeout(300);g.click('text=Let her drive');g.evaluate("__pc.T.fast=1");g.wait_for_function("c=>{const k=__pc.k();if(k&&k.s===c){__pc.T.fast=0;return true}}",arg=cond,timeout=60000);g.wait_for_timeout(ms);sv(g,'proper-conduct',n)
    day(0,'I am telling him thank you.',3500,'cover')
    day(2,'It is about your teeth. There is a free toothbrush.',2700,'1')
    day(3,'This one is empty too.',3300,'2')
    g.evaluate("localStorage.setItem('proper.v2',JSON.stringify({day:5,name:'Sam',bad:[],cuts:0,oops:0}))");g.reload();g.wait_for_timeout(700);g.click('text=Back to your desk');g.wait_for_timeout(300);g.click('text=Let her drive');g.wait_for_timeout(600);g.locator('.call').focus()
    for i in range(24): g.keyboard.press('ArrowRight')
    g.wait_for_timeout(7000);sv(g,'proper-conduct','3')
for k in('terminus','proper-conduct'): shutil.copy(f'vid/{k}.mp4',R+f'{k}/img/play.mp4')
L=[R+f'terminus/img/{n}.jpg' for n in('cover','1','2','3')]+[R+f'proper-conduct/img/{n}.jpg' for n in('cover','1','2','3')];c=Image.new('RGB',(1940,1030),'#888')
for i,x in enumerate(L): c.paste(Image.open(x).resize((480,300)),((i%4)*485,(i//4)*305))
for i,k in enumerate(('terminus','proper-conduct')):
    a=Image.open(f'ic2/{k}.png').convert('RGB');c.paste(a.resize((400,400),1),(i*700,620));c.paste(a.resize((96,96),1),(i*700+420,620));c.paste(a.resize((40,40),1),(i*700+420,730))
c.save('/tmp/z.png')
