# back.py PORT out ids : each world's sky, looking straight back (nothing but sky and ground)
import sys,base64; sys.path.insert(0,'/tmp/L')
from pw import *
from PIL import Image
port,out,ids=sys.argv[1:4]
J="""async(w)=>{ const sf=__sf,V=sf.V; window.R0=window.R0||V.render; V.render=()=>{}; if(V.q!==0) V.setQuality(0); V.shade.never=true; sf.begin(w,{at:1500}); for(let i=0;i<80&&sf.s.mode!=='play';i++) sf.frame(.05); 
 V.render=function(st,dt){ const c=st.cam; c.y+=60; c.tx=c.x; c.ty=c.y+26; c.ts=c.s-100; c.roll=0; c.fov=80; st.hide=true; st.fade=0; st.dark=0; st.bars=0; st.cine=0; window.R0.call(this,st,dt); c.y-=60; }; V.scene.traverse(m=>{ if(m.isMesh||m.isPoints) m.layers.mask=(m===V.sky||(m.material.fragmentShader||'').length>40000)?1:0; }); V.panFull=true; sf.frame(1/60); V.panFull=true; sf.frame(1/60); return document.getElementById('c').toDataURL('image/jpeg',.9); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':400,'height':225}); pg.set_default_timeout(200000); pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:print(m.text[:300]) if 'ERROR' in m.text else None)
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000); L=ids.split(','); S=Image.new('RGB',(1200,225*(-(-len(L)//3))))
    for i,w in enumerate(L):
        f=f'/tmp/L/bk_{port}_{w}.jpg'; open(f,'wb').write(base64.b64decode(pg.evaluate(J,int(w)).split(',')[1])); S.paste(Image.open(f),(i%3*400,i//3*225)); S.save(out); print(w,flush=True)
    b.close()
