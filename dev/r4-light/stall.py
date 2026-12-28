# stall.py PORT world : flies a whole world with the drawing switched off and lists the frames where the game's own work takes long
import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port=sys.argv[1]; w=int(sys.argv[2]); N=int(sys.argv[3]) if len(sys.argv)>3 else 3600
SET=open('/tmp/L/tour.py').read().split('SET="""')[1].split('"""')[0]
J="""async (N)=>{ const sf=__sf,V=sf.V,r=V.r; r.render=()=>{}; r.compileAsync=async()=>{}; const p=sf.s.p, TT=await import('/stillfall/play/js/terrain.js'); const out=[], T=[]; const wrap=(o,on)=>{ if(!o) return; for(const k of new Set([...Object.getOwnPropertyNames(Object.getPrototypeOf(o)||{}),...Object.keys(o)])){ if(k==='constructor') continue; let f; try{ f=o[k]; }catch{ continue; } if(typeof f!=='function'||/^class/.test(Function.prototype.toString.call(f))) continue; try{ o[k]=function(...a){ const t=performance.now(); const x=f.apply(this,a); const d=performance.now()-t; if(d>3) T.push(on+'.'+k+' '+d.toFixed(0)); return x; }; }catch{} } };
 wrap(V,'V'); for(const k of Object.keys(V)) { const o=V[k]; if(o&&typeof o==='object'&&o.constructor&&!/^(Object|Array|Map|Set|Mesh|Group|Scene|Vector|Matrix|WebGL|Perspective|Orthographic|Instanced|Shader|Data|Texture|Float|Points|BufferG)/.test(o.constructor.name)&&!o.isObject3D&&!o.isTexture&&!o.isVector3) wrap(o,k); }
 for(let i=0;i<N;i++){ T.length=0; const a=performance.now(); sf.frame(1/60); const d=performance.now()-a; if(d>12) out.push([d,i,p?Math.round(p.s-sf.s.s0):0,T.slice(-7).join(', ')]); if(p){  p.vs=Math.max(p.vs,110); const h=TT.height(p.x,p.s); if(p.y<h+12) { p.y=h+25; p.vy=0; } if(p.y>h+160) p.vy=-10; } if(i%200===0) await new Promise(y=>setTimeout(y,0)); }
 out.sort((a,b)=>b[0]-a[0]); return 'keys '+Object.keys(sf).join(' ')+'\\n'+'end s '+(p.s-sf.s.s0)+' '+sf.s.mode+' over12ms '+out.length+'\\n'+out.slice(0,22).map(x=>x[0].toFixed(0)+' ms frame '+x[1]+' s '+x[2]+' '+x[3]).join('\\n'); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(900000)
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    print(pg.evaluate(SET,[w,60,False,False,2,3,0]),flush=True); print(pg.evaluate(J,N)); b.close()
