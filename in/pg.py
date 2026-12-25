import sys
from playwright.sync_api import sync_playwright as S
from PIL import Image
K=sys.argv[1].split(',')
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);T=[]
    for k in K:
        for w,h,s in((1440,900,.36),(390,844,.36)):
            g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print(k,'ERR',e));g.goto('http://localhost:8201/'+k+'/');g.wait_for_timeout(500)
            H=g.evaluate('document.documentElement.scrollHeight')
            for y in range(0,H,700): g.mouse.wheel(0,700);g.wait_for_timeout(60)
            g.evaluate('scrollTo(0,0)');g.wait_for_timeout(250);o=g.evaluate("document.documentElement.scrollWidth-innerWidth")
            if o>0: print(k,w,'spill',o)
            g.screenshot(path='/tmp/a.png',full_page=True);a=Image.open('/tmp/a.png').convert('RGB');a=a.resize((int(a.width*s),int(a.height*s)),1);a=a.crop((0,0,a.width,min(a.height,2300)));T.append(a);g.close()
    c=Image.new('RGB',(sum(a.width+6 for a in T),max(a.height for a in T)),'#f0f');x=0
    for a in T: c.paste(a,(x,0));x+=a.width+6
    c.save('/tmp/z.png');print(c.size)
