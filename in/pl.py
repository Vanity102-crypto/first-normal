import sys
from playwright.sync_api import sync_playwright as S
from PIL import Image
K=sys.argv[1].split(',')
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=Image.new('RGB',(len(K)*484,1080),'#888')
    for i,k in enumerate(K):
        g=b.new_page(viewport={'width':1280,'height':760});g.on('pageerror',lambda e:print(k,e));g.goto('http://localhost:8201/player/?g='+k);g.wait_for_timeout(4800);g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((480,285)),(i*484,0));g.click('#mk');g.wait_for_timeout(500);g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((480,285)),(i*484,290));g.close()
        g=b.new_page(viewport={'width':390,'height':780});g.goto('http://localhost:8201/player/?g='+k);g.wait_for_timeout(4500);g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((235,470)),(i*484,582));g.click('#mk');g.wait_for_timeout(400);g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((235,470)),(i*484+240,582));g.close()
    c.save('/tmp/z.png')
