import sys; sys.path.insert(0,'/tmp/L')
from pw import *
W,AT,Q=map(int,sys.argv[1:4]); JS=open('/tmp/L/tour.py').read(); SET=JS.split('SET="""')[1].split('"""')[0]
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.add_init_script("window.__test=true;")
    pg.goto('http://127.0.0.1:8301/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    pg.evaluate(SET,[W,AT,False,False,Q,1.0,0])
    print(W,AT,'q',Q,pg.evaluate("""()=>{ const V=__sf.V,S=V.shade,r=V.r,gl=r.getContext(),px=new Uint8Array(4),i=r.info.render, out={}; const o=S.draw.bind(S); let c=[0,0]; S.draw=(st)=>{ const a=i.calls,t=i.triangles,z=performance.now(); o(st); gl.finish(); c=[i.calls-a,i.triangles-t,performance.now()-z]; };
      const run=(k)=>{ __sf.frame(1/60); const t0=performance.now(); let s=[0,0,0]; for(let n=0;n<4;n++){ __sf.frame(1/60); s=s.map((x,j)=>x+c[j]); } gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); out[k]={frame_ms:Math.round((performance.now()-t0)/4),shadow_calls:s[0]/4,shadow_tris:Math.round(s[1]/4),shadow_ms:Math.round(s[2]/4),all_calls:i.calls,all_tris:i.triangles}; };
      run('on'); S.set(false); run('off'); S.set(true); return JSON.stringify(out); }""")); b.close()
