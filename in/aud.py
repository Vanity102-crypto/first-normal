import sys,re
from playwright.sync_api import sync_playwright as S
from PIL import Image
U=sys.argv[2].split(',');out=sys.argv[1];w=int(sys.argv[3]) if len(sys.argv)>3 else 1280
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);L=[]
    for u in U:
        g=b.new_page(viewport={'width':w,'height':800});g.goto('http://localhost:8201/'+u);g.wait_for_timeout(500)
        h=g.evaluate('document.documentElement.scrollHeight')
        for y in range(0,h,600): g.evaluate(f'scrollTo(0,{y})');g.wait_for_timeout(90)
        g.evaluate('scrollTo(0,0)');g.wait_for_timeout(200)
        g.screenshot(path='/tmp/a.png',full_page=True);a=Image.open('/tmp/a.png').convert('RGB');a=a.resize((420,int(a.height*420/a.width)));L.append(a.crop((0,0,420,min(1900,a.height))));print(u,h);g.close()
    H=max(a.height for a in L);c=Image.new('RGB',(425*len(L),H),'#888')
    for i,a in enumerate(L): c.paste(a,(i*425,0))
    c.save(out)
