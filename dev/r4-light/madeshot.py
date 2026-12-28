# madeshot.py PORT OUT WxH scene 'level name' : as tour.py, in a level from the maker (the world number is not used). First words of tour.py: PORT OUT WxH scene[,scene..]   scene = w<id>@<at>[d][c][q<n>][s<secs>][+t frames later shots]   d: hold dive, c: cinematic
import sys,re,time; sys.path.insert(0,'/tmp/L')
from pw import *
port,out,size,scenes,name=sys.argv[1:6]; W,H=map(int,size.split('x'))
SET="""async([w,at,dive,cine,q,secs,hh])=>{ const sf=__sf,V=sf.V; if(!window.R0){ window.R0=V.render; }
 let sd=7; Math.random=()=>{ sd=(sd*16807)%2147483647; return (sd-1)/2147483646; };
 sf.save.set.cine=cine?1:0; V.render=function(){}; sf.keys[' ']=false; if(V.q!==q) V.setQuality(q); if(!window.NOSH){ V.shade.never=false; V.shade.set(true); }
 { const Lv=await import('/stillfall/play/js/levels.js'), W=await import('/stillfall/play/js/worlds.js'); const l=[...Lv.LEVELS,...Lv.STARTS].find(q=>q.name===window.LVN); Lv.apply(Lv.clean(l)); V.remake(); V.hatch(V.cast(W.MADE)); w=W.MADE; } sf.begin(w,{at}); let i=0; for(;i<80&&sf.s.mode!=='play';i++) sf.frame(0.05);
 V.render=R0; if(q>=0){ const q0=V.q; }
 const gl=V.r.getContext(), px=new Uint8Array(4);
 sf.keys[' ']=!!dive; V.render=function(st,dt){ this.time+=dt; this.camY=st.cam.y; this.rebase(st.cam.s); this.deep.frame(st,dt); }; const n=Math.round(secs*30); for(let k=0;k<n;k++){ if(hh&&k==Math.max(0,n-45)){ const T=await import('/stillfall/play/js/terrain.js'), p=sf.s.p; p.y=T.height(p.x,p.s)+hh; p.vy=0; const c=sf.s.cam; c.y=p.y+6; c.ty=p.y; } sf.frame(1/30); }
 V.render=R0; const T0=performance.now(); V.panFull=!(V.deep.sub>.9); for(let k=0;k<2;k++) sf.frame(1/60); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 const p=sf.s.p; return ['draw ms',Math.round((performance.now()-T0)),sf.s.mode,sf.s.world,'at',Math.round(p.s-sf.s.s0),'y',p.y.toFixed(1),'sub',V.deep.sub?.toFixed(2),'res',V.W+'x'+V.H].join(' '); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':W,'height':H}); logs=[]
    pg.on('console',lambda m:logs.append(m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
    pg.add_init_script("window.__test=true; window.LVN="+repr(name))
    pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    for sc in scenes.split(','):
        m=re.match(r'w(\d+)@(\d+)(d?)(c?)(?:q(\d))?(?:s([\d.]+))?(?:h(\d+))?(?:\+(\d+))?$',sc); w,at,d,c,q,s,hh,seq=m.groups(); t=time.time()
        try: r=pg.evaluate(SET,[int(w),int(at),d=='d',c=='c',int(q or 2),float(s or 2),int(hh or 0)])
        except Exception as e: r='EXC '+str(e)[:600]
        pg.evaluate("()=>{for(const e of document.body.children) if(e.id!=='c') e.style.setProperty('display','none','important')}")
        n=name.replace(' ','')+'_'+sc.split('@')[1].split('+')[0]; pg.screenshot(path=f'{out}/{n}.png',timeout=900000); print(sc,r,round(time.time()-t,1),flush=True)
        for k in range(int(seq or 0)):
            pg.evaluate("()=>{for(let i=0;i<2;i++) __sf.frame(1/20)}"); pg.screenshot(path=f'{out}/{n}_{k+1}.png',timeout=900000)
    for l in dict.fromkeys(logs):
        if 'AudioContext' not in l and 'KHR_parallel' not in l and 'GPU stall' not in l: print(l[:700])
    b.close()
