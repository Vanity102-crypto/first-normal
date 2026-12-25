# pictures made with the game's own pen. each one is a scene file: size, camera, light, what is in the room.
import sys,base64
from playwright.sync_api import sync_playwright as S
from PIL import Image
P0="const base={t:1.2,a:null,open:false,hurt:0,hold:0,dead:0,coat:0,spin:0,dk:0,goneK:0,fever:0,hpk:1,far:1,clock:.2,lift:0,mode:'',slip:0,sit:0,lk:[0,0,0]};const go=(w,h,o)=>{E.begin(w,h,{t:1.2,cam:{x:0,y:1.55,z:2.55,h:0,p:0,r:0},lamp:[-.5,1.3,1.4],k:[1.5,.3,.05],l2:[1.5,2.4,1],px:w/1100,fov:1.02,open:1,...o})};"
SC={
# he fills the hall. poster one
'doc':(1800,2070,"go(1800,2070,{cam:{x:0,y:1.35,z:1.75,h:0,p:.1,r:-.05},fov:1.08,px:2.3,lamp:[-.8,1.9,.6],k:[1.9,.35,.07],l2:[1.4,2.4,.4]});HALL(E,1.2,0);BOSS.cold.draw(WRAP(E,M.of(M.T(-.95,.1,-1.5),M.S(1.0))),{...base,t:3.4,a:{k:'H',real:'H',ph:'tell',t:0,d:1,p:.6}});BOSS.yours.draw(WRAP(E,M.of(M.T(.78,-.02,.05),M.Y(-.25))),{...base,both:1.4,a:{k:'L',real:'L',ph:'tell',t:0,d:1,p:.55}});SPARK(E,-.45,1.8,0,14,.8,2.2,FC.o)"),
'torch':(1800,1300,"go(1800,1300,{cam:{x:0,y:1.6,z:2.5,h:0,p:.0,r:0},px:2.1,k:[1.8,.5,.08]});ROOM(E,1,1.2,{...base});BOSS.flu.draw(E,{...base,open:true});for(let i=0;i<7;i++){const a=i*2.4;FIRE(E,cos(a)*.46,1.0+(i%4)*.25,-.5+sin(a)*.2,.24+.09*(i%3),1.2,i)}SPARK(E,0,1.2,-.5,16,1.15,1.2,FC.o)"),
'cold':(1800,2160,"go(1800,2160,{cam:{x:0,y:1.78,z:2.3,h:0,p:.1,r:0},fov:1.12,px:2.3,k:[1.8,.5,.09]});ROOM(E,0,1.2,{...base});BOSS.cold.draw(E,{...base})"),
# the wide one
'wide':(1920,1080,"go(1920,1080,{cam:{x:-.98,y:1.78,z:2.0,h:0,p:.12,r:-.03},px:1.75,k:[1.8,.45,.09],lamp:[.5,1.5,1.0],l2:[1.4,2.2,.8]});ROOM(E,0,1.2,{...base});BOSS.cold.draw(E,{...base})"),
'eye':(1024,1024,"go(1024,1024,{cam:{x:.0,y:1.93,z:1.02,h:0,p:.0,r:0},fov:1.12,px:3,k:[1.9,.6,.2],lamp:[-.6,2,.9]});BOSS.cold.draw(E,{...base,open:false})"),
'ffi':(1800,1500,"go(1800,1500,{cam:{x:0,y:1.6,z:1.7,h:0,p:.0,r:0},px:2.1,k:[1.7,.6,.08]});ROOM(E,6,1.2,{...base});BOSS.ffi.draw(E,{...base})"),
}
def shoot(ks,sc=SC,out='/fnw/vh/art/'):
    import os;os.makedirs(out,exist_ok=True);R={}
    with S() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':600,'height':400});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('http://localhost:8201/visiting-hours/play/');g.wait_for_timeout(300)
        for k in ks:
            w,h,j=sc[k];d=g.evaluate("async()=>{%s%s;E.end();return document.getElementById('c').toDataURL('image/png')}"%(P0,j));open(out+k+'.png','wb').write(base64.b64decode(d.split(',')[1]));R[k]=Image.open(out+k+'.png').convert('RGB');print(k,R[k].size)
        b.close()
    return R
if __name__=='__main__':
    ks=sys.argv[1:] or list(SC);R=shoot(ks);c=Image.new('RGB',(480*len(ks),720),'#808')
    for i,k in enumerate(ks): a=R[k];a.thumbnail((476,716),1);c.paste(a,(i*480,0))
    c.save('/tmp/z.png')
