import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port,out=sys.argv[1:3]
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':640,'height':360}); logs=[]; pg.on('console',lambda m:logs.append(m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e))); pg.add_init_script("window.__test=true;")
    pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    pg.evaluate("()=>{for(const e of document.body.children) if(e.id!=='c') e.style.setProperty('display','none','important')}")
    r=pg.evaluate("""async()=>{ const L=await import('/stillfall/play/js/levels.js'),W=await import('/stillfall/play/js/worlds.js'),sf=__sf,V=sf.V; V.setQuality(2); const R=V.render; V.render=()=>{}; L.apply(L.clean(L.STARTS[2])); V.remake(); sf.keys[' ']=true; sf.begin(W.MADE,{at:1100}); for(let k=0;k<40&&sf.s.mode!=='play';k++) sf.frame(.05); V.render=function(st,dt){ this.time+=dt; this.camY=st.cam.y; this.rebase(st.cam.s); this.deep.frame(st,dt); }; for(let k=0;k<150;k++) sf.frame(1/30);
     V.render=R; sf.frame(1/60); const F=V.deep.fish.A, n=V.deep.fish.g.instanceCount, A=F.iA.array,B=F.iB.array,p=sf.s.p; let best=null,bd=1e9; for(let i=0;i<n;i++){ const s=V.O-A[i*4+2], d=Math.abs(s-p.s-60)+Math.abs(A[i*4]-p.x); if(d<bd){bd=d;best=i;} }
     const fx=A[best*4],fy=A[best*4+1],fs=V.O-A[best*4+2],r=B[best*4]; V.render=function(st,dt){ st={...st,cam:{...st.cam,x:fx-r-9,y:fy+2,s:fs-9,tx:fx,ty:fy,ts:fs,roll:0,fov:50},hide:true}; return R.call(this,st,dt); }; sf.frame(1/60); sf.frame(1/60); return [n,best,bd,fx,fy,r].join(' ') }"""); print(r)
    pg.screenshot(path=f'{out}/fish.png',timeout=900000)
    for l in dict.fromkeys(logs):
        if 'AudioContext' not in l and 'KHR_parallel' not in l and 'GPU stall' not in l: print(l[:700])
    b.close()
