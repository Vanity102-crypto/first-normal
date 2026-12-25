# shared: a stillfall page with its loop stopped, stepping without drawing, grabbing single frames
import base64,io
from PIL import Image
JS="""()=>{window.requestAnimationFrame=()=>0;const V=__sf.V,R=V.render.bind(V);let on=0;V.render=(a,b)=>{V.time=(V.time||0);if(!on)return;if(window.CAM){a={...a,cam:{...a.cam}};CAM(a)}window.AG=h=>{R({...a,hide:h},0);R({...a,hide:h},0);return document.querySelector('canvas').toDataURL('image/jpeg',.96)};return R(a,b)};
window.G=(n,dt=1/24)=>{on=0;for(let i=0;i<n-1;i++)__sf.frame(dt);on=1;__sf.frame(dt);on=0;return document.querySelector('canvas').toDataURL('image/jpeg',.95)}}"""
def page(p,w,h,q=0):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':w,'height':h});c.add_init_script("try{localStorage.setItem('stillfall1',JSON.stringify({open:5,cip:{},echo:{},best:0,fin:0,runs:1,set:{music:0,fx:0,q:%d,sway:1},taught:true}))}catch(e){}"%q)
    g=c.new_page();g.set_default_timeout(300000);g.on('pageerror',lambda e:print('ERR',str(e)[:200]));g.goto('http://localhost:8201/stillfall/play/');g.wait_for_timeout(5000);g.evaluate(JS);return g
def im(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
