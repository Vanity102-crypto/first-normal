import sys;sys.path.insert(0,'/fnw/in');from sfl import *;from playwright.sync_api import sync_playwright as S
C="window.CAM=a=>{const q=a.p,c=a.cam;c.x=q.x;c.s=q.s-9;c.y=q.y+(window.up||2.4);c.tx=q.x+(window.tx||0);c.ts=q.s+40;c.ty=q.y+(window.up||2.4)+6.6;c.roll=0;c.fov=70;a.open=true;a.hide=!!window.NOSHIP};0"
J="([w,a,n])=>{__sf.V.scale=1;__sf.V.resize();__sf.launch(w,{at:a,auto:true});return G(n)}"
with S() as p:
    g=page(p,1200,1800,2);g.evaluate(C)
    im(g.evaluate(J,[0,2600,44])).save('sf/w0s.png')
    g.evaluate("NOSHIP=1;0")
    for w,at in((1,700),(2,700),(3,700),(4,700)): im(g.evaluate(J,[w,at,44])).save(f'sf/w{w}.png')
    g.evaluate("up=9;tx=6;0")
    for at in(2600,3200,1900): im(g.evaluate(J,[5,at,30])).save(f'sf/w5_{at}.png')
o=Image.new('RGB',(4*404,2*604))
for i,f in enumerate(('w0s','w1','w2','w3','w4','w5_2600','w5_3200','w5_1900')): o.paste(Image.open(f'sf/{f}.png').resize((400,600)),(i%4*404,i//4*604))
o.save('/tmp/sf.png')
