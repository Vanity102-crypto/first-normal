from playwright.sync_api import sync_playwright as S
from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);c=Image.new('RGB',(2000,1240),'#888')
    for r,(w,h) in enumerate(((1040,990),(820,1100),(1024,600),(740,360))):
        g=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce');g.on('pageerror',lambda e:print(e));L=[]
        sh=lambda:(g.screenshot(path='/tmp/a.png'),L.append(Image.open('/tmp/a.png').convert('RGB')))
        g.goto('http://localhost:8201/terminus/play/');g.wait_for_timeout(700);sh();g.evaluate('__owl.intro(2)');g.wait_for_timeout(200);sh();g.evaluate('__owl.start(__owl.N[6],6)');g.wait_for_timeout(4500);sh();g.evaluate('__owl.ticket()');g.wait_for_timeout(200);sh()
        g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(500);sh();g.fill('#nm0','Sam');g.click('text=Start the job');g.click('text=Let her drive');g.wait_for_timeout(2600);sh()
        for i,a in enumerate(L): a.thumbnail((330,305));c.paste(a,(i*333,r*310))
    c.save('/tmp/z.png')
