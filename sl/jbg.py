import sys,base64,io;sys.path.insert(0,'/fnw/in');from sfl import *;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    g=page(p,640,400,0)
    g.evaluate("()=>{window.CAM=a=>{const q=a.p,c=a.cam;c.x=q.x;c.s=q.s-10;c.y=q.y+3;c.tx=q.x-6;c.ts=q.s+40;c.ty=c.y+4.6;c.fov=58};__sf.launch(0,{at:2560,auto:true});for(let i=0;i<26;i++)__sf.frame(.05);__sf.V.q=2;__sf.V.scale=1.63;__sf.V.resize(2560,1120);__sf.V.resize=()=>{};__sf.V.ship.visible=false;const u=__sf.V.ship;Object.defineProperty(u,'visible',{get:()=>false,set(){}});__sf.V.trails.forEach(t=>Object.defineProperty(t.m,'visible',{get:()=>false,set(){}}))}")
    d=g.evaluate("G(1,.03)");im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB');print(im.size);im.save('/fnw/sl/jbg.png');im.resize((1440,650)).save('/tmp/c.png');g.context.browser.close()
