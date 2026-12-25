import sys;sys.path.insert(0,'/fnw/in');from sfl import *;from playwright.sync_api import sync_playwright as S
with S() as p:
    g=page(p,900,900,2);g.evaluate("window.CAM=a=>{const q=a.p,c=a.cam;c.x=q.x+.0;c.s=q.s-1.75;c.y=q.y+5.6;c.tx=q.x;c.ts=q.s-1.15;c.ty=q.y;c.fov=52;c.roll=0;a.open=false};0")
    for w,at in((0,2600),(1,1500)):
        g.evaluate("([w,a,n])=>{__sf.V.scale=1;__sf.V.resize();__sf.launch(w,{at:a,auto:true});return G(n).length}",[w,at,44]);im(g.evaluate("AG(false)")).save(f'ic3/i{w}.png');im(g.evaluate("AG(true)")).save(f'ic3/i{w}h.png');print(w,flush=True)
