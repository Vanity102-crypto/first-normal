from playwright.sync_api import sync_playwright as P
from PIL import Image
B='http://localhost:8201/';ims=[]
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for W,H in((1280,800),(390,800)):
        g=b.new_page(viewport={'width':W,'height':H});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(B+'old-blood/play/');g.wait_for_timeout(900);t=lambda n:(g.screenshot(path=f'/tmp/o{W}{n}.png'),ims.append(f'/tmp/o{W}{n}.png'))
        t(0);g.click('.btn.primary');g.wait_for_timeout(300);t(1);g.click('.btn.primary');g.wait_for_timeout(400);t(2);g.click('.march .btn.primary, .btn.primary >> nth=0');g.wait_for_timeout(500)
        for i in range(3):
            if g.locator('.trayb').count(): g.locator('.trayb').first.click();g.wait_for_timeout(150);g.locator('.tile.ok').first.click();g.wait_for_timeout(200)
        t(3);g.click('text=Begin the siege');g.wait_for_timeout(600);t(4)
        for i in range(12):
            q=g.locator('.btn.primary')
            if q.count(): q.first.click();g.wait_for_timeout(700)
        t(5);print(er)
im=Image.new('RGB',(1600,1650))
for i,f in enumerate(ims[:6]): im.paste(Image.open(f).convert('RGB').resize((533,333)),((i%3)*533,i//3*333))
for i,f in enumerate(ims[6:]): a=Image.open(f).convert('RGB');im.paste(a.resize((266,546)),(i*266,680))
im.crop((0,0,1600,1230)).save('/tmp/x.png')
