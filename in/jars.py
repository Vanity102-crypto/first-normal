from playwright.sync_api import sync_playwright as S
from PIL import Image
K=['kemetropolis','stillfall','flop-trot','proper-conduct','model-citizen','fractal','dept-of-buttons','flyting','terminus']
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);c=Image.new('RGB',(9*285,2*300+20),'#888')
    for r,(w,h,q) in enumerate(((620,600,'?in='),(390,800,'#'))):
        for i,k in enumerate(K):
            g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print(k,e));g.goto('http://localhost:8201/jars/'+q+k);g.wait_for_timeout(400);x=g.locator('canvas').bounding_box()
            for z in range(7):
                g.mouse.move(x['x']+x['width']*(.5+.06*(z%3-1)),x['y']+x['height']*(.2 if k!='flop-trot' else .15));g.mouse.down();g.wait_for_timeout(650 if k in('kemetropolis','stillfall') else 200);g.mouse.up();g.wait_for_timeout(260)
            g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');a.thumbnail((280,300));c.paste(a,(i*285,r*305));g.close()
    c.save('/tmp/z.png')
