import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
L=[]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':1280,'height':800});g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    g.add_init_script("localStorage['fn.intro.proper-conduct']=1");g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(700)
    sh=lambda:L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((640,400)))
    g.evaluate("document.getElementById('full').hidden=true;__pc.S().name='Callum';__pc.S().bad=['Told my mom to stop calling'];__pc.ff(2);0")
    for i in range(3): g.mouse.move(500+i*100,560);g.wait_for_timeout(1500);sh()
    g.evaluate("__pc.fight.force('slam')");g.wait_for_timeout(1000);sh();g.wait_for_timeout(700);sh();g.reload();g.wait_for_timeout(700)
    g.evaluate("document.getElementById('full').hidden=true;__pc.S().name='Callum';__pc.joined();0");g.wait_for_timeout(400);sh();g.click('text=Say hello')
    for i in range(14):
        g.wait_for_timeout(900)
        if i in(2,6): sh()
        g.mouse.move(300+(i*173)%700,200+(i*131)%400,steps=5)
    g.wait_for_timeout(200);o=Image.new('RGB',(3*644,3*404),'#888')
    for i,a in enumerate(L): o.paste(a,(i%3*644,i//3*404))
    o.save('/tmp/bh.png')
