import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[]
    def op(k,w=1280,h=800,pre=''):
        g=b.new_page(viewport={'width':w,'height':h});g.k=k;g.on('pageerror',lambda e:print('ERR',k,str(e)[:200]));g.add_init_script(f"localStorage['fn.intro.{k}']=1;"+pre);g.goto(f'http://localhost:8201/{k}/play/');g.wait_for_timeout(2600);return g
    def sh(g): L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((640,400)))
    g=op('dept-of-buttons');g.click('#play');g.wait_for_timeout(500)
    for i in range(12):
        if g.evaluate("document.querySelector('#next')&&document.querySelector('#next').offsetParent!==null"): g.click('#next');g.wait_for_timeout(250)
    g.wait_for_timeout(1500);sh(g);g.close()
    g=op('extinction-run');sh(g);g.mouse.wheel(0,500);g.wait_for_timeout(500);g.locator('[data-ad]').first.click();g.wait_for_timeout(700);sh(g);g.evaluate("scrollTo(0,0)");g.click('text=Just start');g.wait_for_timeout(1500);sh(g);g.close()
    g=op('proper-conduct');g.evaluate("document.getElementById('full').hidden=true;__pc.S().name='Sam';__pc.night(1);0");g.wait_for_timeout(1800);g.mouse.move(500,190);g.wait_for_timeout(900);sh(g);g.close()
    g=op('cartographers-table');g.click('#betBtn');g.wait_for_timeout(1500);sh(g);g.locator('#betBox [data-p]').first.click();g.wait_for_timeout(9800);sh(g);print(g.evaluate("localStorage['fn.ach']"));g.close()
    g=op('from-zero');g.evaluate("__fz.start('b')");g.wait_for_timeout(500);g.evaluate("__fz.end()");g.wait_for_timeout(900);sh(g);g.close()
    g=op('flop-trot');g.wait_for_timeout(500);sh(g);g.close()
    o=Image.new('RGB',(3*645,-(-len(L)//3)*405),'#777')
    for i,a in enumerate(L): o.paste(a,(i%3*645,i//3*405))
    o.save('/tmp/ads.png')
