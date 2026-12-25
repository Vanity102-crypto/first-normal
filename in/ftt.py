from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1280,'height':800});g.on('pageerror',lambda e:print('ERR',str(e)[:200]));g.goto('http://localhost:8201/flop-trot/play/');g.wait_for_timeout(5000);g.screenshot(path='/tmp/ft.png')
