import sys;sys.path.insert(0,'/fnw/po');import P,W;from playwright.sync_api import sync_playwright as S;from PIL import Image
h=W.jw(P.FZJS+"g.fillStyle='#eef3e6';g.fillRect(0,0,W,H);OV(512,512,440,290,1,5.3,null,2.1);PEN(690,600,900,96,Math.PI+.86)",1024,1024)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1024,'height':1024});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/privacy/');g.set_content('<body style="margin:0">'+h);g.wait_for_timeout(700);g.screenshot(path='/fnw/ic2/fz.png')
Image.open('/fnw/ic2/fz.png').convert('RGB').resize((512,512),1).save('/fnw/fn/from-zero/img/icon.png')
