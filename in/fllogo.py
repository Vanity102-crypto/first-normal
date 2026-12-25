from playwright.sync_api import sync_playwright as S;import base64
from PIL import Image;import io
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':1280,'height':760});g.on('pageerror',lambda e:print('ERR',e))
    h=open('/fnw/fn/flop-trot/play/index.html').read().replace("let titleOut = 0; ","window.__e=s=>eval(s);let titleOut = 0; ",1)
    g.route('**/flop-trot/play/',lambda r:r.fulfill(body=h,content_type='text/html'));g.goto('http://localhost:8201/flop-trot/play/');g.wait_for_timeout(1500)
    d=g.evaluate(r"""()=>{window.requestAnimationFrame=()=>0;return new Promise(r=>setTimeout(()=>r(__e(`(()=>{const T_=[-.05,.03,0,-.03,.05,-.04,0,.06],k=30;let x=120;G.started=false;titleOut=0;calm=true;dudes.length&&(dudes[0].look=0);
      beginScreen=()=>{};layLogo=()=>{let x=130;for(const l of LOGO){l.w=GLYPH[l.ch][0];l.k=k;l.x=x+l.w*k/2;l.y=170;l.a=T_[l.i];l.v=0;x+=l.w*k+k*4.4*(l.i===3?2.1:1)}};
      const c=ctx.canvas;c.width=2900;c.height=640;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,2900,640);drawTitle(0);return c.toDataURL()})()`)),120))}""")
    a=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA');bb=a.getchannel('A').getbbox();print(a.size,bb);a=a.crop(bb);w=1500;a=a.resize((w,round(a.height*w/a.width)),1);c=Image.new('RGBA',(1520,290));c.paste(a,((1520-w)//2,(290-a.height)//2));c.save('/fnw/fn/flop-trot/img/logo.png');print(a.size)
    q=Image.new('RGB',(1520,900),'#c4402f');q.paste(c,(0,0),c);g2=b.new_page(viewport={'width':1280,'height':760});g2.add_init_script("try{localStorage['fn.intro.flop-trot']=1}catch(e){}");g2.goto('http://localhost:8201/flop-trot/play/');g2.wait_for_timeout(3500);g2.screenshot(path='/tmp/a.png');q.paste(Image.open('/tmp/a.png').resize((1000,594)),(0,300));q.save('/tmp/zz.png')
