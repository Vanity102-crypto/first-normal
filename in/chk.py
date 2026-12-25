import sys
from playwright.sync_api import sync_playwright as P
from PIL import Image
pages=sys.argv[1].split(',');m='m' in sys.argv[2:]
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ims=[]
    for g in pages:
        u,_,h=g.partition('@');pg=b.new_page(viewport={'width':390 if m else 1280,'height':800});er=[];pg.on('pageerror',lambda e:er.append(str(e)[:120]));pg.on('response',lambda r:r.status>=400 and er.append(str(r.status)+r.url[-60:]))
        pg.goto('http://localhost:8201/'+u,wait_until='load');pg.wait_for_timeout(1200)
        H=pg.evaluate("document.documentElement.scrollHeight");ov=pg.evaluate("document.documentElement.scrollWidth-innerWidth")
        if h: pg.evaluate("s=>document.querySelector(s).scrollIntoView({behavior:'instant'})",h);pg.wait_for_timeout(900);pg.screenshot(path='/tmp/x.png')
        else:
            for y in range(0,H,700): pg.evaluate("y=>scrollTo({top:y,behavior:'instant'})",y);pg.wait_for_timeout(60)
            pg.evaluate("scrollTo({top:0,behavior:'instant'})");pg.wait_for_timeout(400);pg.screenshot(path='/tmp/x.png',full_page=True)
        ims.append(Image.open('/tmp/x.png').convert('RGB'));print(g,H,'overflow',ov,sorted(set(er)))
        pg.close()
    b.close()
h=1500;ims=[i.resize((max(1,i.width*h//i.height),h)) if not m or i.height>h else i for i in ims];W=sum(i.width+10 for i in ims);o=Image.new('RGB',(W,h),'#888');x=0
for i in ims:o.paste(i,(x,0));x+=i.width+10
o.thumbnail((2000,1500));o.save('/tmp/zz.png')
