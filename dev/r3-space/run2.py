# python3 run.py script.js [W H]; script split on lines '//SHOT name'; each chunk evaluated then screenshot
import sys, time, re, os; sys.path.insert(0,'/tmp/r3-space')
from pw2 import *
js=open(sys.argv[1]).read(); W=int(sys.argv[2]) if len(sys.argv)>2 else 640; H=int(sys.argv[3]) if len(sys.argv)>3 else 360
url = os.environ.get('URL','http://127.0.0.1:8201/stillfall/play/')
parts=re.split(r'^//SHOT (\S+)\s*$', js, flags=re.M)
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':W,'height':H})
    logs=[]; pg.on('console', lambda m: logs.append(m.text)); pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
    pg.add_init_script("window.__test=true; window.F=(n,dt=1/20)=>{for(let i=0;i<n;i++)__sf.frame(dt)};")
    pg.goto(url, timeout=300000); pg.wait_for_selector("#boot.off", state='attached', timeout=150000)
    import os; UI=os.environ.get('UI')=='1'
    pg.evaluate("()=>{ const o=__sf.frame, gl=__sf.V.r.getContext(), px=new Uint8Array(4); __sf.frame=(dt)=>{ o(dt); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); }; }")
    t=time.time()
    for i in range(0,len(parts),2):
        code=parts[i]
        try: r=pg.evaluate("async()=>{"+code+"\n}")
        except Exception as e: r='EXC '+str(e)[:400]
        if r is not None: print('ret',r)
        if i+1<len(parts) and not UI: pg.evaluate("()=>{for(const e of document.body.children) if(e.id!=='c') e.style.setProperty('display','none','important')}")
        if i+1<len(parts): pg.screenshot(path=os.environ.get('OUT','/tmp/t')+'/'+parts[i+1]+'.png', timeout=900000); print('shot',parts[i+1],round(time.time()-t,1))
    for l in logs:
        if 'AudioContext' not in l and 'KHR_parallel' not in l: print(l[:400])
    b.close()
