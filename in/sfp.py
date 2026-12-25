import sys;sys.path.insert(0,'/fnw/in');from sfl import *;from playwright.sync_api import sync_playwright as S
with S() as p:
    g=page(p,300,450);o=Image.new('RGB',(6*304,3*454));k=0
    g.evaluate("window.CAM=a=>{const q=a.p,c=a.cam;c.x=q.x+(window.ox||0);c.s=q.s-(window.bk||9);c.y=Math.max(c.y-99,q.y+(window.up||2.4));c.tx=q.x;c.ts=q.s+40;c.ty=q.y+(window.ly||9);c.fov=70;a.open=true};0")
    for w,at in((0,700),(0,2600),(0,1500)):
        for n in(20,34,44,54,64,74):
            o.paste(im(g.evaluate("([w,a,n])=>{__sf.launch(w,{at:a,auto:true});return G(n)}",[w,at,n])).resize((300,450)),(k%6*304,k//6*454));k+=1
    o.save('/tmp/sf.png')
