import sys,base64; sys.path.insert(0,'/tmp/L')
from pw import *
JS="""async()=>{ const sf=__sf,V=sf.V,T=await import('/stillfall/play/js/three.module.js'); const A=V.aqua, n=A.n; A.t=12; A.draw(0.01,true); const b=new Uint16Array(n*n*4); V.r.readRenderTargetPixels(A.rt,0,0,n,n,b); let s=0,mx=0; const c=document.createElement('canvas'); c.width=c.height=n; const x=c.getContext('2d'), im=x.createImageData(n,n); for(let i=0;i<n*n;i++){ const v=T.DataUtils.fromHalfFloat(b[i*4]); s+=v; mx=Math.max(mx,v); const k=Math.min(255,v*60); im.data.set([k,k,k,255],i*4);} x.putImageData(im,0,0);
 const gl=V.r.getContext(), px=new Uint8Array(4), rp=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); const out=[]; V.setQuality(2); sf.begin(14,{at:300}); for(let i=0;i<20;i++){ } for(const f of [1,0]){ for(let k=0;k<3;k++){ if(k==2) V.panFull=!!f; const t=performance.now(); sf.frame(1/60); rp(); out.push((f?'pan ':'')+Math.round(performance.now()-t)); } }
 return [s/n/n,mx,out.join(' '),c.toDataURL()]; }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':640,'height':360}); pg.add_init_script("window.__test=true;")
    pg.goto('http://127.0.0.1:8301/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    r=pg.evaluate(JS); print(r[:3]); open('/tmp/L/cau.png','wb').write(base64.b64decode(r[3].split(',')[1])); b.close()
