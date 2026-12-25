import sys;sys.path.insert(0,'/fnw/po');import P,W;from playwright.sync_api import sync_playwright as S;from PIL import Image
h=W.jw(W.KEMJS.replace('const u=5','const u=8')+W.KEPJS+W.SUNJS+W.CITY+"sky(['#2c1a5c','#5a2470','#a03468','#e0583f'],0,120);const top=x=>118-floor(x/8)*4;aten(82,42,38,{turn:.25,n:20});steps(top,0);kepPush(33,76,24,[82,42,38])",1024,1024)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1024,'height':1024});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/privacy/');g.set_content('<body style="margin:0">'+h);g.wait_for_timeout(1500);g.screenshot(path='/fnw/ic2/kem.png')
Image.open('/fnw/ic2/kem.png').convert('RGB').resize((512,512),0).save('/fnw/fn/kemetropolis/img/icon.png')
