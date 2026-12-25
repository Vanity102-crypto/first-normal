from playwright.sync_api import sync_playwright as P
from PIL import Image
im=Image.new('RGB',(1810,1140),'#888')
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio']);g=b.new_page(viewport={'width':1360,'height':850});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
    n=[0]
    def snap(g,x,y,w):
        g.screenshot(path='/tmp/a.png');q=Image.open('/tmp/a.png').convert('RGB');im.paste(q.resize((w,round(q.height*w/q.width))),(x,y))
    g.goto('http://localhost:8201/model-citizen/play/');g.wait_for_timeout(1800);snap(g,0,0,900);g.click('#st');g.wait_for_timeout(900)
    g.keyboard.down('ArrowRight');g.wait_for_timeout(900);g.keyboard.up('ArrowRight');g.wait_for_timeout(9500);snap(g,910,0,900)
    print(g.evaluate("JSON.stringify({t:S.t,m:S.me.meter,lit:S.me.lit,sc:S.score,B:S.B.map(b=>b.src).join().slice(0,99)})"))
    g.evaluate("S.t=TT-2");g.wait_for_timeout(4800);snap(g,0,570,900)
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1);h=c.new_page();h.on('pageerror',lambda e:er.append('m '+str(e)));h.goto('http://localhost:8201/model-citizen/play/');h.wait_for_timeout(1000);snap(h,910,570,262);h.click('#st');h.wait_for_timeout(7000);snap(h,1190,570,262)
    print(er[:4]);g.click("#nx",timeout=4000);g.wait_for_timeout(300);g.evaluate("S.guess=[.5,.5,.6,.7];S.n=4;S.t=TT-1;S.mv='8'.repeat(200)");g.wait_for_timeout(2500);snap(g,1470,570,340);print(er[:5])
im.save('/tmp/x.png')
