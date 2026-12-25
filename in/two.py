from playwright.sync_api import sync_playwright as S;from PIL import Image;import re
PL=re.search('PL="""(.*?)"""',open('/fnw/owl/shot.py').read(),re.S).group(1);R='/fnw/fn/'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    K="document.querySelectorAll('body>div').forEach(e=>{if(e.style.zIndex==2147483647)e.remove()})"
    g=b.new_page(viewport={'width':1600,'height':900});g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(600);g.evaluate("n=>{%s;document.getElementById('full').hidden=true;__pc.S().name='Sam';__pc.night(n)}"%K,2);g.wait_for_selector('#night');g.wait_for_timeout(300)
    g.mouse.move(800,500)
    g.wait_for_function("document.querySelector('#ntop').className==='st'",timeout=20000);g.wait_for_timeout(600)
    for q in range(12): g.mouse.move(800+(q%3)*30,480);g.wait_for_timeout(50)
    g.wait_for_timeout(700);g.screenshot(path='/tmp/n1.png')
    g.wait_for_function("document.querySelector('#ntop').className!=='st'",timeout=20000);g.mouse.move(620,470);g.wait_for_timeout(700);g.screenshot(path='/tmp/n2.png');g.close()
    g=b.new_page(viewport={'width':1280,'height':800});g.goto('http://localhost:8201/terminus/play/');g.wait_for_timeout(900);g.evaluate(K)
    g.evaluate("f=>{const F=eval(f);window.__i=setInterval(F,16);__owl.dare(__owl.DARE[3])}",PL);g.wait_for_timeout(14500);g.screenshot(path='/tmp/o1.png');g.evaluate("clearInterval(__i);__owl.V.pins={fox:2,quiet:1,wind:2};__owl.dares()");g.wait_for_timeout(500);g.screenshot(path='/tmp/o2.png')
o=Image.new('RGB',(1640,960))
for i,f in enumerate(('n1','n2','o1','o2')):a=Image.open(f'/tmp/{f}.png').convert('RGB');a.thumbnail((810,480));o.paste(a,(i%2*820,i//2*480))
o.save('/tmp/zz.png')
