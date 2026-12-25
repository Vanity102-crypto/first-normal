from playwright.sync_api import sync_playwright as S
from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);c=Image.new('RGB',(1950,900),'#888')
    for i,(u,w,h) in enumerate((('jars/#terminus',1000,800),('jars/#proper-conduct',1000,800),('jars/?in=terminus',600,560),('jars/?in=proper-conduct',600,560),('posters/',1300,1000))):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print(e));g.goto('http://localhost:8201/'+u);g.wait_for_timeout(500)
        if 'jars' in u:
            bx=g.locator('canvas').bounding_box()
            for q in range(3): g.mouse.click(bx['x']+bx['width']/2,bx['y']+50);g.wait_for_timeout(420)
        g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');a.thumbnail((640,440));c.paste(a,((i%3)*648,(i//3)*448))
    c.save('/tmp/z.png')
