import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
L=[]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    for w,h in((1280,800),(390,780)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.terminus']=1");g.goto('http://localhost:8201/terminus/play/');g.wait_for_timeout(2200);g.click('text=Put on the hat');g.wait_for_timeout(700);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
o=Image.new('RGB',(1690,800),'#888');o.paste(L[0],(0,0));o.paste(L[1],(1290,0));o.save('/tmp/ow.png')
