import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);L=[]
    for (w,h) in ((1280,800),(390,780)):
        g=b.new_page(viewport={'width':w,'height':h});g.set_default_timeout(90000);g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.headworks']=1");g.goto('http://localhost:8201/headworks/play/');g.wait_for_timeout(4500);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        if w>500:
            g.click('[data-h=night]');g.click('#start');g.wait_for_timeout(300);g.evaluate("Game.stop()");g.evaluate("for(let i=0;i<260;i++)Game.step(1/30);World.render()");g.wait_for_timeout(200);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'));print(g.evaluate("[Game.S.who,Game.S.name,Game.mode]"))
        g.close()
    o=Image.new('RGB',(2000,800),'#888');o.paste(L[0].resize((880,550)),(0,0));o.paste(L[1].resize((720,450)),(890,0));o.paste(L[2],(1612,0));o.save('/tmp/hh.png')
