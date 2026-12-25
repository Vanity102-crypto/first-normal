import base64,sys,numpy as np;sys.path.insert(0,'/fnw/in');from sfl import *;from playwright.sync_api import sync_playwright as S;from PIL import Image
N=1500
with S() as p:
    g=page(p,640,400,2);g.evaluate("()=>{window.CAM=a=>{};__sf.launch("+(sys.argv[2] if len(sys.argv)>2 else "2")+",{at:4200,auto:true});for(let i=0;i<8;i++)G(1,.05)}")
    g.evaluate("""async N=>{const T=await import('./js/three.module.js'),V=__sf.V;window.shot=(w,yaw,pit,roll,fov,dist,ox,oy,hal,wing)=>{const r=V.r,rt=new T.WebGLRenderTarget(N,N,{type:T.FloatType,samples:4}),c=new T.PerspectiveCamera(fov,1,.1,900),sh=V.ship,vis=[];V.scene.children.forEach(o=>{vis.push(o.visible);o.visible=o===sh});sh.visible=true;V.halo.visible=!!hal;const o0=sh.position.clone(),q0=sh.quaternion.clone();sh.rotation.set(0,0,roll);
      V.wings.forEach((w_,i)=>{w_.rotation.set(0,0,(i?-1:1)*wing)});
      const P=sh.position,tz=-.0;const cx=Math.cos(pit)*Math.sin(yaw),cy=Math.sin(pit),cz=Math.cos(pit)*Math.cos(yaw);c.position.set(P.x+cx*dist,P.y+cy*dist,P.z+cz*dist);c.up.set(0,1,0);c.lookAt(P.x,P.y,P.z);c.updateMatrixWorld();c.setViewOffset(N,N,ox*N,oy*N,N,N);if(V.U.uCam)V.U.uCam.value.copy?.(c.position);
      const out=[];for(const m of[0,1]){const k=V.scene.overrideMaterial;V.scene.overrideMaterial=m?new T.MeshBasicMaterial({color:0xffffff,side:2}):null;r.setRenderTarget(rt);r.setClearColor(0,0);r.clear(true,true,true);r.render(V.scene,c);const b=new Float32Array(N*N*4);r.readRenderTargetPixels(rt,0,0,N,N,b);const h=new Uint16Array(N*N*(m?1:3));if(m)for(let i=0;i<N*N;i++)h[i]=Math.min(1,b[i*4])*4095;else for(let i=0;i<N*N;i++)for(let j=0;j<3;j++)h[i*3+j]=Math.min(15.9,Math.max(0,b[i*4+j]))*4095;let s='';const u=new Uint8Array(h.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));out.push(btoa(s));V.scene.overrideMaterial=k}
      r.setRenderTarget(null);V.scene.children.forEach((o,i)=>o.visible=vis[i]);sh.position.copy(o0);sh.quaternion.copy(q0);return out}}""",N)
    print(g.evaluate("Object.keys(__sf.V.U).join(' ')"))
    views=dict(a=(0,.55,.35,-.35,30,14,0,0,1,.1),b=(0,-.75,.5,.4,30,13,0,0,1,.0),c=(0,2.6,.42,.3,30,14,0,0,1,.1),d=(0,.0,1.45,0,30,14,0,0,1,0))
    if len(sys.argv)>1: views={sys.argv[3]+str(i):tuple(float(x) for x in q.split(',')) for i,q in enumerate(sys.argv[1].split('/'))}
    for k,v in views.items():
        a,m=g.evaluate("v=>shot(...v)",list(v));x=np.frombuffer(base64.b64decode(a),np.uint16).reshape(N,N,3)[::-1]/4095.;al=np.frombuffer(base64.b64decode(m),np.uint16).reshape(N,N)[::-1]/4095.
        np.savez_compressed(f'/fnw/sl/{k}.npz',x=x.astype(np.float32),a=al.astype(np.float32));t=x*1.0;t=np.clip((t*(2.51*t+.03))/(t*(2.43*t+.59)+.14),0,1)**(1/2.2)
        im=Image.fromarray((np.dstack([t,al])*255).astype(np.uint8),'RGBA');bg=Image.new('RGBA',(N,N),(60,40,90,255));bg.alpha_composite(im);bg.convert('RGB').resize((500,500),1).save(f'/tmp/sh_{k}.png')
    g.context.browser.close()
    o=Image.new('RGB',(500*len(views),500));[o.paste(Image.open(f'/tmp/sh_{k}.png'),(i*500,0)) for i,k in enumerate(views)];o.save('/tmp/sh.png')
