# reeftri.py PORT w,at : corners the reef draws here, kind by kind, and how long working out its squares takes
import sys; sys.path.insert(0,'/tmp/L')
from pw import *
J="""async([w,at])=>{ const sf=__sf,V=sf.V,D=V.deep; V.render=()=>{}; sf.begin(w,{at}); for(let i=0;i<80&&sf.s.mode!=='play';i++) sf.frame(.05); V.render=function(st,dt){ this.time+=dt; this.camY=st.cam.y; this.rebase(st.cam.s); this.deep.frame(st,dt); }; sf.keys[' ']=true; for(let i=0;i<90;i++) sf.frame(1/30); if(V.q!==2) V.q=2; const T=[]; for(let i=0;i<200;i++){ const a=performance.now(); D.reef(sf.s.cam,V.O,2); T.push(performance.now()-a); if(!D.owed) break; }
 const M=[]; for(let k=0;k<60;k++){ sf.s.cam.s+=1; const a=performance.now(); D.reef(sf.s.cam,V.O,2); M.push(performance.now()-a); }
 const t=o=>o.g.instanceCount*(o.g.index?o.g.index.count:o.g.attributes.position.count)/3; const c=D.cor.map(t), r=D.rocks.map(t); return 'first '+T[0].toFixed(0)+' ms then most '+Math.max(...T.slice(1)).toFixed(1)+' ms; flying on most '+Math.max(...M).toFixed(1)+' ms\\ncoral tris '+Math.round(c.reduce((a,b)=>a+b)/1000)+'k near '+Math.round(c.slice(0,11).reduce((a,b)=>a+b)/1000)+'k rocks '+Math.round(r.reduce((a,b)=>a+b)/1000)+'k\\n'+D.cor.map((o,i)=>i+':'+o.g.instanceCount+'x'+Math.round(t(o)/Math.max(1,o.g.instanceCount))).join(' ')+' rocks '+D.rocks.map(o=>o.g.instanceCount); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(100000)
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{sys.argv[1]}/stillfall/play/',timeout=100000); pg.wait_for_selector('#boot.off',state='attached',timeout=100000); print(pg.evaluate(J,[int(x) for x in sys.argv[2].split(',')])); b.close()
