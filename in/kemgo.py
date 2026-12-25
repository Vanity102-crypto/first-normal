from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':960,'height':600});g.on('pageerror',lambda e:print('ERR',str(e)[:200]));g.add_init_script("try{localStorage['fn.intro.kemetropolis']=1}catch(e){}");g.goto('http://localhost:8201/kemetropolis/play/');o=Image.new('RGB',(1930,1210));k=0
    g.wait_for_timeout(4000)
    for i in range(9):
        g.screenshot(path='/tmp/a.png');o.paste(Image.open('/tmp/a.png').convert('RGB').resize((640,400)),(i%3*644,i//3*404))
        for _ in range(3): g.keyboard.press('Space');g.wait_for_timeout(500);g.keyboard.press('Enter');g.wait_for_timeout(400)
        if i>3: g.keyboard.down('ArrowRight');g.wait_for_timeout(1300);g.keyboard.up('ArrowRight')
    o.save('/tmp/zz.png')
