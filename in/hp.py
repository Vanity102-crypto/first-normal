import sys
from playwright.sync_api import sync_playwright as S
from PIL import Image
u=sys.argv[1];n=int(sys.argv[2]) if len(sys.argv)>2 else 3
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);c=Image.new('RGB',(1960,n*620 if n<9 else 1000),'#f0f')
    g=b.new_page(viewport={'width':1440,'height':880});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/'+u);g.wait_for_timeout(1900)
    for i in range(n): g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((980,599),1),(0,i*604));g.mouse.wheel(0,830);g.wait_for_timeout(900)
    g=b.new_page(viewport={'width':390,'height':844});g.goto('http://localhost:8201/'+u);g.wait_for_timeout(1700)
    for i in range(n*2 if n<3 else 6): 
        g.screenshot(path='/tmp/a.png');w=315;c.paste(Image.open('/tmp/a.png').convert('RGB').resize((w,682),1),(990+(i%3)*(w+5),(i//3)*688));g.mouse.wheel(0,790);g.wait_for_timeout(700)
    c.save('/tmp/z.png')
