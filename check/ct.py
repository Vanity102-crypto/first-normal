import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[]
    g=b.new_page(viewport={'width':1180,'height':720});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.cartographers-table']=1");g.goto('http://localhost:8201/cartographers-table/play/');g.wait_for_timeout(2500);g.evaluate("document.getElementById(\"mkW\").click()");sh=lambda:(g.wait_for_timeout(700),L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')))
    for i in range(4):g.click('#simulateBtn');g.wait_for_timeout(300)
    g.click('#peaceBtn');sh()
    for k in('free','wall','wed','back'):
        if k!='free':g.evaluate("document.getElementById('betBox')?.remove();document.getElementById('mkW')?.click();document.querySelector('#toast')")
        for _ in range(9):
            if g.query_selector(f'#betBox [data-k={k}]'):break
            g.evaluate("document.getElementById('betBox')?.remove()");g.click('#simulateBtn');g.wait_for_timeout(300);g.click('#peaceBtn');g.wait_for_timeout(200)
        g.click(f'#betBox [data-k={k}]');g.wait_for_timeout(400);print(k,g.evaluate("document.getElementById('toast').innerText"));
        if k in('free','wed'):sh()
        g.wait_for_timeout(1400)
    g.evaluate("document.getElementById('betBox')?.remove()");g.click('#bookBtn');sh()
    g.evaluate("document.getElementById('betBox')?.remove()");g.click('.tmore summary');sh();g.set_viewport_size({'width':390,'height':760});sh()
    o=Image.new('RGB',(2370,2175));[o.paste(m,(i%2*1185,i//2*725)) for i,m in enumerate(L)];o.save('/tmp/ct.png')
