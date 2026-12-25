"""Kep as a small svg for the tip jar and the game page."""
from playwright.sync_api import sync_playwright as S
K=open('/fnw/po/kep.js').read()
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page()
    px=g.evaluate("K=>{const c=document.createElement('canvas');c.width=33;c.height=25;const f=new Function('g','u','abs','min','max','floor','hypot',K+';kepBlob(12,15,1,{lean:2,sq:.6,look:[1,-.6],wind:2,back:[[[7,-3],[15,-4]]],arms:[[[7,2],[15,1]]]})');const g=c.getContext('2d');f(g,1,Math.abs,Math.min,Math.max,Math.floor,Math.hypot);return[...g.getImageData(0,0,33,25).data]}",K);b.close()
o=[]
for y in range(25):
    x=0
    while x<33:
        i=(y*33+x)*4
        if px[i+3]<128:x+=1;continue
        c=tuple(px[i:i+3]);n=x
        while n<33 and px[(y*33+n)*4+3]>=128 and tuple(px[(y*33+n)*4:(y*33+n)*4+3])==c:n+=1
        o.append(f'<path d="M{x} {y}h{n-x}v1H{x}z" fill="#%02x%02x%02x"/>'%c);x=n
open('/fnw/fn/jars/kep.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" width="264" height="200" viewBox="0 0 33 25" shape-rendering="crispEdges">'+''.join(o)+'</svg>');print(len(o))
