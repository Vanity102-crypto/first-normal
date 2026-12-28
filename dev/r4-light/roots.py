# roots.py PORT "w,at" ... : does every coral, and every arm or tube of it, go into what is under it? Numbers only, no drawing
import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port=sys.argv[1]
J="""async([w,at])=>{ const sf=__sf,V=sf.V,D=V.deep, C=await import('/stillfall/play/js/terrain.js'); V.render=()=>{}; sf.keys[' ']=false; D.cells=null; D.cellsOf=null; D.cell={}; sf.begin(w,{at}); for(let i=0;i<80&&sf.s.mode!=='play';i++) sf.frame(.05); V.render=function(st,dt){ this.time+=dt; this.camY=st.cam.y; this.rebase(st.cam.s); this.deep.frame(st,dt); if(this.deep.on()) this.deep.reef(st.cam,this.O,2); }; sf.keys[' ']=true; for(let i=0;i<90;i++) sf.frame(1/30); for(let i=0;i<60&&D.owed;i++) D.reef(sf.s.cam,V.O,2);
 // the feet: the lowest ring of each separate piece of each shape
 const feet=D.cor.slice(0,D.cor.length>6?11:6).map(o=>{ const p=o.g.attributes.position, L=[]; const low=[]; for(let i=0;i<p.count;i++) low.push([p.getX(i),p.getY(i),p.getZ(i)]); const ym=Math.min(...low.map(q=>q[1])); const seen=new Set(); for(const q of low) if(q[1]<ym+.12){ const k=(q[0]*4|0)+','+(q[2]*4|0); if(!seen.has(k)){ seen.add(k); L.push(q); } } return L; });
 if(!D.cells) return 'no reef here: s '+Math.round(sf.s.p.s)+' '+sf.s.mode+' sub '+D.sub+' y '+sf.s.p.y; const out=[]; const st=D.cor.slice(0,D.cor.length>6?11:6).map(()=>({n:0,sand:0,bad:0,worst:0,at:null})); const P=sf.s.p;
 for(const c of D.cells.values()) for(const q of c){ const k=q[6], cs=Math.cos(q[3]), sn=Math.sin(q[3]); let g=-9; for(const f of feet[k]){ const X=q[0]+(cs*f[0]+sn*f[2])*q[4], Z=(-sn*f[0]+cs*f[2])*q[4], s=q[2]-Z, y=q[1]+f[1]*q[4]; const gr=Math.max(C.floorAt(X,s),D.rockTop(X,s)); g=Math.max(g,y-gr); } const S=st[k]; S.n++; if(g>0){ S.bad++; if(g>S.worst){ S.worst=+g.toFixed(2); S.at=q.map(v=>+(+v).toFixed(1)).join(' '); } } }
 return 'w'+w+' '+at+' s '+Math.round(P.s)+' cells '+D.cells.size+' '+feet.map(f=>f.length)+'\\n'+st.map((S,k)=>["branch","fan","brain","tube","weed","table","barrel","pillar","leaf","rubble","grass"][k]+' '+JSON.stringify(S)).join('\\n'); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.on('pageerror',lambda e:print('ERR',e)); pg.set_default_timeout(100000)
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=100000); pg.wait_for_selector('#boot.off',state='attached',timeout=100000)
    for a in sys.argv[2:]: print(pg.evaluate(J,[int(x) for x in a.split(',')]),flush=True)
    b.close()
