import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
L=[]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':720});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.kemetropolis']=1");g.goto('http://localhost:8201/kemetropolis/play/');g.wait_for_timeout(2500)
    g.evaluate("KEMET.G.go('Walk')");g.wait_for_timeout(1200)
    for x in(420,1150):
        g.evaluate("x=>{const s=KEMET.G.scene;s.dialogue=undefined;s.px=x;s.heat=5;KEMET.G.chap=undefined}",x);g.wait_for_timeout(1500);g.evaluate("KEMET.G.scene.dialogue=undefined;KEMET.G.chap=undefined");g.wait_for_timeout(200);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((960,540)))
o=Image.new('RGB',(1930,540));o.paste(L[0],(0,0));o.paste(L[1],(970,0));o.save('/tmp/kk.png')
