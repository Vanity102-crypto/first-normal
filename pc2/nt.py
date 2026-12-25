from playwright.sync_api import sync_playwright as S;from PIL import Image
c=Image.new('RGB',(1936,960),'#808')
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);k=0
    for n,(w,h) in ((0,(1280,760)),(2,(1280,760)),(4,(1280,760)),(3,(390,780))):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(500);g.evaluate("n=>{document.getElementById('full').hidden=true;__pc.S().name='Sam';window.__d=0;__pc.night(n).then(()=>window.__d=1)}",n);g.wait_for_timeout(900)
        def sn(i):
            global k
            g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');a.thumbnail((480,300) if w>500 else (150,300),1);c.paste(a,(k%4*484,k//4*320));k+=1
        g.mouse.move(w*.4,h*.55);g.wait_for_timeout(900);sn(0)
        g.wait_for_function("document.querySelector('#ntop').className==='st'",timeout=15000);g.wait_for_timeout(700);sn(1)
        for q in range(12): g.mouse.move(w*(.3+.05*(q%3)),h*.6);g.wait_for_timeout(60)
        g.wait_for_timeout(300);sn(2)
        if n==0:
            for _ in range(3):
                g.wait_for_timeout(200)
                for q in range(400):
                    if g.evaluate("!document.querySelector('#ntop')||(document.querySelector('#ntop').className==='st')"): break
                    g.wait_for_timeout(50)
                g.wait_for_timeout(650);[(g.mouse.move(w*(.3+.1*(q%3)),h*.6),g.wait_for_timeout(50)) for q in range(6)]
                if not g.locator('#ntop').count(): break
            g.wait_for_timeout(500);sn(3);g.wait_for_timeout(2200);sn(4)
        g.close()
c.save('/tmp/z.png')
