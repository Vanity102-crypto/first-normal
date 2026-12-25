# pictures of the droplet taken inside the real game, with my own camera
import sys,json
from playwright.sync_api import sync_playwright as S;from PIL import Image
SH=json.loads(sys.argv[1]);W,H=int(sys.argv[2]),int(sys.argv[3]);O=sys.argv[4]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':W,'height':H});g.on('pageerror',lambda e:print(str(e)[:300]))
    g.add_init_script("window.__raf=requestAnimationFrame;window.requestAnimationFrame=f=>window.__stop?0:__raf(f);try{localStorage['fn.intro.stillfall']=1}catch(e){}");g.goto('http://localhost:8201/stillfall/play/');g.wait_for_timeout(3500);g.add_style_tag(content='body>*:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}')
    for i,(w,at,n,dx,dy,ds,tx,ty,ts,fov,op) in enumerate(SH):
        d=g.evaluate("""([w,at,n,dx,dy,ds,tx,ty,ts,fov,op])=>{window.__stop=1;const s=__sf,V=s.V;if(!V.__r)V.__r=V.render.bind(V);V.render=(st,dt)=>{const p=st.p;if(window.__c){const c=window.__c;st={...st,open:c[7]>.5,cam:{...st.cam,x:p.x+c[0],y:p.y+c[1],s:p.s+c[2],tx:p.x+c[3],ty:p.y+c[4],ts:p.s+c[5],fov:c[6],roll:c[8]||0}}}V.__r(st,dt)};window.__c=null;s.launch(w,{at});s.auto=true;s.begin&&0;for(let i=0;i<n;i++)s.frame(1/30);window.__c=[dx,dy,ds,tx,ty,ts,fov,op];for(let i=0;i<4;i++)s.frame(1/30);return document.querySelector('canvas').toDataURL('image/png')}""",[w,at,n,dx,dy,ds,tx,ty,ts,fov,op]);open(f'{O}{i}.png','wb').write(__import__('base64').b64decode(d.split(',')[1]))
n=len(SH);c=Image.new('RGB',(min(3,n)*620,-(-n//3)*int(616*H/W+4)))
for i in range(n): a=Image.open(f'{O}{i}.png').convert('RGB').resize((616,int(616*H/W)),1);c.paste(a,(i%3*620,i//3*int(616*H/W+4)))
c.save('/tmp/z.png')
