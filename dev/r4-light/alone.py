# alone.py PORT w,at SIZE : each thing drawn on its own, at the full size and with the picture shut to 8 points (= only its corners). Software drawing: shares, not real speed
import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port=sys.argv[1]; w,at=sys.argv[2].split(','); Z=sys.argv[3] if len(sys.argv)>3 else '640x360'; W,H=map(int,Z.split('x'))
SET=open('/tmp/L/tour.py').read().split('SET="""')[1].split('"""')[0]
J="""()=>{ const sf=__sf,V=sf.V,r=V.r; const z=new Uint16Array(4), sync=()=>r.readRenderTargetPixels(V.main,0,0,1,1,z);
 const L=[]; V.scene.traverse(m=>{ if((m.isMesh||m.isPoints)&&m.visible){ let p=m.parent,ok=true; while(p){ if(!p.visible) ok=false; p=p.parent;} if(ok) L.push(m);} });
 const go=(tiny)=>{ V.main.scissorTest=tiny; V.main.scissor.set(0,0,tiny?8:V.W,tiny?8:V.H); r.setRenderTarget(V.main); r.clear(true,true,false); sync(); let b=1e9; for(let i=0;i<2;i++){ r.setRenderTarget(V.main); r.clear(true,true,false); const a=performance.now(); r.render(V.scene,V.cam); sync(); b=Math.min(b,performance.now()-a);} V.main.scissorTest=false; return b; };
 const all=[go(false),go(true)]; const vis=L.map(m=>m.layers.mask); L.forEach(m=>m.layers.mask=0); const e=[go(false),go(true)];
 const R=L.map((m,i)=>{ m.layers.mask=vis[i]|1; r.info.reset(); const a=go(false)-e[0], b=go(true)-e[1]; const g=m.geometry, tri=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:g.isInstancedBufferGeometry?g.instanceCount:1); m.layers.mask=0; const u=Object.keys(m.material.uniforms||{}); return [a,b,(Object.keys(V.inst).find(k=>V.inst[k]===m)||Object.keys(V).find(k=>V[k]===m)||m.name||m.parent?.name||'')+' vs'+(m.material.vertexShader||'').length+' fs'+(m.material.fragmentShader||'').length+' tri '+Math.round(tri)]; });
 R.sort((a,b)=>b[0]-a[0]); return 'all '+all.map(x=>x.toFixed(0))+' empty '+e.map(x=>x.toFixed(0))+'\\n'+R.slice(0,26).map(x=>x[0].toFixed(0)+' / '+x[1].toFixed(0)+'  '+x[2]).join('\\n'); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':W,'height':H}); pg.set_default_timeout(1500000)
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    print(pg.evaluate(SET,[int(w),int(at),False,False,2,3,0]),flush=True); print(pg.evaluate(J)); b.close()
