# late.py PORT world frames : flies a world without drawing and names every shader that is first needed in the middle of the flight, so would stop the picture while it's built
import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port=sys.argv[1]; w=int(sys.argv[2]); N=int(sys.argv[3]) if len(sys.argv)>3 else 3000
SET=open('/tmp/L/tour.py').read().split('SET="""')[1].split('"""')[0]
J="""async (N)=>{ window.__hold=true; const sf=__sf,V=sf.V,r=V.r,p=sf.s.p,TT=await import('/stillfall/play/js/terrain.js'); let waited=0,HF=0,HM=0; const HL=[]; for(;waited<240&&V.rest!==null;waited++) await new Promise(y=>setTimeout(y,500)); await new Promise(y=>setTimeout(y,6000));
 const P0=r.info.programs.length, out=['programs at start '+P0+' waited '+waited/2+' s']; const known=new Set(r.info.programs.map(x=>x.cacheKey)); let fr=0; const seen=new Set();
 r.render=(s,c)=>{ s.traverseVisible(o=>{ const m=o.material; if(!m||!o.layers.test(c.layers)) return; const k=(m.vertexShader||'')+'|'+(m.fragmentShader||''); const have=r.properties.get(m).currentProgram; if(have){ return; } if(seen.has(m)) return; seen.add(m); const n0=r.info.programs.length; const t=new s.constructor(); const q=new o.constructor(o.geometry,m); try{ if(q.isInstancedMesh) q.instanceMatrix=o.instanceMatrix; }catch{} const oq=Object.create(null); const pa=o.parent; const L=[o]; 
   // build it the way the draw would, then see if a new program came of it
   const fake={ isScene:true, traverseVisible(){}, traverse(f){ f(o); }, id:s.id, environment:null, fog:null, overrideMaterial:null, background:null }; r.compile(fake,c,s); const n1=r.info.programs.length; if(n1>n0) out.push('frame '+fr+' s '+Math.round(p.s-sf.s.s0)+' '+(c.isOrthographicCamera?'SHADOW ':'')+(o.name||Object.keys(V.inst).find(k=>V.inst[k]===o)||Object.keys(V).find(k=>V[k]===o)||pa?.name||'?')+' vs'+(m.vertexShader||'').length+' fs'+(m.fragmentShader||'').length); }); };
 for(let i=0;i<N;i++){ fr=i; sf.frame(1/60); if(sf.V.held?.length){ HF++; HM=Math.max(HM,sf.V.held.length); if(HL.length<14) HL.push(i+':'+sf.V.held.length); } if(i%4===0) await new Promise(y=>setTimeout(y,4)); p.vs=Math.max(p.vs,110); const h=TT.height(p.x,p.s); if(p.y<h+12){ p.y=h+25; p.vy=0; } if(p.y>h+160) p.vy=-10; if(i%200===0) await new Promise(y=>setTimeout(y,0)); }
 out.push('frames with something held '+HF+' most '+HM+' '+HL.join(' ')); out.push('end '+Math.round(p.s-sf.s.s0)+' '+sf.s.mode+' programs '+r.info.programs.length); return out.join('\\n'); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(1700000)
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    print(pg.evaluate(SET,[w,60,False,False,2,3,0]),flush=True); print(pg.evaluate(J,N)); b.close()
