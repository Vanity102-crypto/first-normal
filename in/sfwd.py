import sys;sys.path.insert(0,'/fnw/in');from sfl import *;from sfgate import *;from playwright.sync_api import sync_playwright as S;from PIL import ImageChops,ImageFilter
C="window.CAM=a=>{const q=a.p,c=a.cam;c.x=q.x+3.2;c.s=q.s-10.5;c.y=q.y+2.6;c.tx=q.x+6;c.ts=q.s+40;c.ty=q.y+5.6;c.roll=0;c.fov=52;a.open=true};0"
J="([w,a,n])=>{__sf.V.scale=1;__sf.V.resize();__sf.launch(w,{at:a,auto:true});return G(n)}"
if len(sys.argv)<2:
  with S() as p:
    g=page(p,1920,1080,2);g.evaluate(C);g.evaluate(J,[0,2600,44]);a=im(g.evaluate("AG(false)"));b=im(g.evaluate("AG(true)"));a.save('sf/ws.png');b.save('sf/wh.png')
    m=ImageChops.difference(a,b).convert('L').point(lambda v:min(255,max(0,(v-7)*14)));m.save('sf/wm.png')
    g.evaluate("__sf.V.ship.visible")
x=gates(L('wh'),905,1330,790,930,.665,['w1_3900','w2','w3','w4','w5_2600'],COL,HOR,off=(0,84,-58,40,-24))
m=Image.open('/fnw/sf/wm.png').convert('L');x.paste(L('ws'),(0,0),m);x.save('/fnw/in/still-wide.png');x.resize((1280,720)).save('/tmp/sf.png')
