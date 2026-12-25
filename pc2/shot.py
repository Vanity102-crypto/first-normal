import sys
from playwright.sync_api import sync_playwright as S
from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);L=[]
    for vw,vh in((1280,800),(390,844)):
        g=b.new_page(viewport={'width':vw,'height':vh});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(700)
        sh=lambda:(g.screenshot(path='/tmp/a.png'),L.append(Image.open('/tmp/a.png').convert('RGB')))
        sh();g.fill('#nm0','Sam');g.click('text=Start the job');g.wait_for_timeout(500);sh();g.click('text=Let her drive');g.wait_for_timeout(4200);sh()
        g.wait_for_function("document.querySelectorAll('.tog.on').length==3",timeout=20000);g.wait_for_timeout(1200);sh();g.click('#cut');g.wait_for_timeout(450);sh();g.wait_for_timeout(900);sh();g.close()
    c=Image.new('RGB',(1290*2//2*2,1000),'#888');x=y=0
    c=Image.new('RGB',(1940,820+430),'#888')
    for i,a in enumerate(L[:6]): c.paste(a.resize((640,400)),((i%3)*648,(i//3)*406))
    for i,a in enumerate(L[6:]): c.paste(a.resize((196,424)),(i*204,820))
    c.save('/tmp/g.png')
