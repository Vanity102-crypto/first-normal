import sys
from playwright.sync_api import sync_playwright as P
from PIL import Image
out,cols,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);ims=[]
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for u in sys.argv[5:]:
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('response',lambda r:er.append(f'{r.status} {r.url[-50:]}') if r.status>=400 and 'localhost' in r.url else None)
        g.goto('http://localhost:8201/'+u,wait_until='load');g.wait_for_timeout(700);H=g.evaluate('document.documentElement.scrollHeight')
        for y in range(0,H,h//2): g.evaluate(f'scrollTo({{top:{y},behavior:"instant"}})');g.wait_for_timeout(90)
        g.evaluate('scrollTo({top:0,behavior:"instant"})');g.wait_for_timeout(300);g.screenshot(path='/tmp/c.png',full_page=True);ims.append(Image.open('/tmp/c.png').convert('RGB'));print(u,er,g.evaluate('[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight]'));c.close()
W=1600//cols;ims=[i.resize((W,round(i.height*W/i.width)),1) for i in ims];rows=[ims[i:i+cols] for i in range(0,len(ims),cols)];hs=[max(i.height for i in r) for r in rows];o=Image.new('RGB',(1600,sum(hs)),'#f0f')
y=0
for r,hh in zip(rows,hs):
    for i,x in enumerate(r): o.paste(x,(i*W,y))
    y+=hh
o.save(out);print(o.size)
