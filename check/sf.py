import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);L=[]
    for w,h in((960,600),(390,760)):
        g=b.new_page(viewport={'width':w,'height':h});g.set_default_timeout(100000);g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.stillfall']=1;localStorage['stillfall1']=JSON.stringify({open:2,runs:1,set:{music:0,fx:0,q:0,sway:1}})");g.goto('http://localhost:8201/stillfall/play/');g.wait_for_timeout(9000);L.append(Image.open(io.BytesIO(g.screenshot(timeout=90000))).convert('RGB'))
        if w>500:
            g.evaluate("window.__sf.begin(1)");g.wait_for_timeout(5000);print(g.evaluate("[__sf.s.mode,JSON.stringify(__sf.save.dw)]"));g.click('#bLv',force=True) if 0 else None
        g.close()
    o=Image.new('RGB',(1360,760));o.paste(L[0],(0,0));o.paste(L[1],(965,0));o.save('/tmp/sf.png')
