import sys;sys.path.insert(0,'/fnw/in');from sfl import *;from playwright.sync_api import sync_playwright as S
C=open('/fnw/in/sfb.py').read().split('C="')[1].split('"\n')[0]
J="([w,a,n])=>{__sf.V.scale=1;__sf.V.resize();__sf.launch(w,{at:a,auto:true});G(n);return AG(true)}"
with S() as p:
    g=page(p,1200,1800,2);g.evaluate(C);g.evaluate("up=7;0")
    for at in(3300,3900,4300): im(g.evaluate(J,[1,at,40])).save(f'sf/w1_{at}.png')
o=Image.new('RGB',(1212,600))
for i,f in enumerate((3300,3900,4300)): o.paste(Image.open(f'sf/w1_{f}.png').resize((400,600)),(i*404,0))
o.save('/tmp/sf.png')
