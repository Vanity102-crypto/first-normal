# archfly.py PORT : what happens when you fly through an arch, into its leg and into its crown
import sys; sys.path.insert(0,'/tmp/L')
from pw import *
J="""async()=>{ const sf=__sf,V=sf.V,D=V.deep,R=[]; V.render=()=>{}; sf.begin(14,{at:560}); for(let i=0;i<80&&sf.s.mode!=='play';i++) sf.frame(.05); V.render=function(st,dt){ this.time+=dt; this.camY=st.cam.y; this.rebase(st.cam.s); this.deep.frame(st,dt); }; sf.keys[' ']=true; for(let i=0;i<20;i++) sf.frame(1/30);
 const s0=sf.s.s0; let A; for(let i=Math.floor(s0/190);i<(s0+3000)/190;i++){ const a=D.arcAt(i); if(a&&a.s-s0>900&&a.w>16){ A=a; break; } }
 for(const [n,x,y] of [['middle',0,.45],['leg',.98,.25],['crown',.05,.98],['over',0,1.35]]){ const p=sf.s.p; p.s=A.s-40; p.x=A.x+Math.cos(A.yaw)*x*A.w; p.y=A.y+y*A.h; p.vx=0; p.vy=0; p.vs=60; const c=sf.s.cam; c.x=p.x;c.y=p.y+4;c.s=p.s-14; let ev=p.x,mx=0,sl=1e9; const x0=p.x; for(let k=0;k<45;k++){ sf.frame(1/30); mx=Math.max(mx,Math.abs(p.x-x0)); sl=Math.min(sl,p.vs); } R.push(n+' pushed '+mx.toFixed(1)+' slowest '+sl.toFixed(0)+' at '+(p.s-A.s).toFixed(0)+' y '+(p.y-A.y).toFixed(1)+' mode '+sf.s.mode+' ok '+isFinite(p.x+p.y+p.s)); }
 return 'arch w'+A.w.toFixed(0)+' h'+A.h.toFixed(0)+'\\n'+R.join('\\n'); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(100000)
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{sys.argv[1]}/stillfall/play/',timeout=100000); pg.wait_for_selector('#boot.off',state='attached',timeout=100000); print(pg.evaluate(J)); b.close()
