from playwright.sync_api import sync_playwright as S
from PIL import Image
import sys
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);er=[]
    def full(u,w,h,name,tw,maxh=5200):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:er.append(u+str(e)[:150]));g.goto('http://localhost:8201/'+u);g.wait_for_timeout(900);H=min(g.evaluate('document.documentElement.scrollHeight'),maxh)
        for y in range(0,H,h): g.evaluate(f'scrollTo(0,{y})');g.wait_for_timeout(120)
        g.evaluate('scrollTo(0,0)');g.wait_for_timeout(300);g.screenshot(path='/tmp/a.png',full_page=True);im=Image.open('/tmp/a.png').convert('RGB');print(u,im.size,g.evaluate('document.documentElement.scrollWidth'));g.close();return im.crop((0,0,im.width,min(im.height,maxh))).resize((tw,int(min(im.height,maxh)*tw/im.width)),1)
    A=[full('',1360,820,'',620,7600),full('',390,800,'',190,7000),full('proper-conduct/',1360,820,'',500),full('kemetropolis/',1360,820,'',500)]
    c=Image.new('RGB',(1850,max(a.height for a in A)),'#777');x=0
    for a in A: c.paste(a,(x,0));x+=a.width+10
    c.save('/tmp/z.png');print(c.size,er)
