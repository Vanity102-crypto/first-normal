# python3 run.py script.js [W H]; script split on lines '//SHOT name'; each chunk evaluated then screenshot
import sys, time, re, os; sys.path.insert(0,'/tmp/t')
from pw import *
js=open(sys.argv[1]).read(); W=int(sys.argv[2]) if len(sys.argv)>2 else 640; H=int(sys.argv[3]) if len(sys.argv)>3 else 360
url = os.environ.get('URL','http://127.0.0.1:8311/stillfall/play/')
parts=re.split(r'^//SHOT (\S+)\s*$', js, flags=re.M)
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':W,'height':H})
    logs=[]; pg.on('console', lambda m: logs.append(m.text)); pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
    pg.add_init_script("""window.__test=true; window.F=(n,dt=1/20)=>{for(let i=0;i<n;i++)__sf.frame(dt)};
window.GO=(w,at,n=40,o={})=>{__sf.V.setQuality(0); __sf.begin(w,Object.assign({at},o)); for(let i=0;i<80&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(n,1/30); return __sf.s.mode;};
window.SH=(q=2,n=2)=>{__sf.V.setQuality(q); F(n,1/30);};
window.RV=(o={},q=1,n=2)=>{ const s=__sf.s, p=s.p; __sf.V.setQuality(q); const cam=Object.assign({x:p.x,y:p.y+4,s:p.s-10,tx:p.x,ty:p.y-3,ts:p.s+40,roll:0,fov:60},o.cam?o.cam(p):{}); const st=Object.assign({live:false,pr:0.3,steer:0,p,items:s.items,cur:s.cur.i,cam,open:true,next:s.world,beam:null,low:0,hard:0,rad:0,dark:0,fade:0,exp:1,soft:1,boss:null,cine:0,bars:0,foc:14,vio:0,hide:false},o.st||{}); for(let i=0;i<n;i++) __sf.V.render(st,i?0:1/60); const gl=__sf.V.r.getContext(); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); };
window.NR=(n,dt=1/20)=>{ const f=window.__raw, R=__sf.V.r, rr=R.render; R.render=()=>{}; for(let i=0;i<n;i++) f(dt); R.render=rr; };
window.JS=(n=60)=>{ const f=window.__raw, R=__sf.V.r, rr=R.render; R.render=()=>{}; let t=0; for(let i=0;i<n;i++){ const a=performance.now(); f(1/60); t+=performance.now()-a; } R.render=rr; return +(t/n).toFixed(2); };""")
    pg.goto(url, timeout=300000); pg.wait_for_selector("#boot.off", state='attached', timeout=900000)
    import os; UI=os.environ.get('UI')=='1'
    pg.evaluate("()=>{ const o=window.__raw=__sf.frame, gl=__sf.V.r.getContext(), px=new Uint8Array(4); __sf.frame=(dt)=>{ o(dt); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); }; }")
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
