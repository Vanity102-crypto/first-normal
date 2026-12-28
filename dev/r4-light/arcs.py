import sys; sys.path.insert(0,'/tmp/L')
from pw import *
J="""async()=>{ const sf=__sf,V=sf.V,D=V.deep; V.render=()=>{}; sf.begin(14,{at:300}); for(let i=0;i<80&&sf.s.mode!=='play';i++) sf.frame(.05); V.render=function(st,dt){ this.time+=dt; this.camY=st.cam.y; this.rebase(st.cam.s); this.deep.frame(st,dt); }; for(let i=0;i<5;i++) sf.frame(1/30); const s0=sf.s.s0, T=await import('/stillfall/play/js/course.js'), o=[]; for(let i=Math.floor(s0/190);i<(s0+9400)/190;i++){ const a=D.arcAt(i); if(a) o.push((a.s-s0).toFixed(0)+' off '+(a.x-T.pathX(a.s)).toFixed(0)+' w'+a.w.toFixed(0)+' h'+a.h.toFixed(0)+' d'+a.d.toFixed(0)); } return o.join('\\n'); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(100000)
    pg.add_init_script("window.__test=true;"); pg.goto('http://127.0.0.1:8301/stillfall/play/',timeout=100000); pg.wait_for_selector('#boot.off',state='attached',timeout=100000); print(pg.evaluate(J)); b.close()
