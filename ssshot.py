from playwright.sync_api import sync_playwright as P
from PIL import Image
ims=[]
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for W,H in((1280,800),(390,800)):
        g=b.new_page(viewport={'width':W,'height':H});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8201/static-shift/play/');g.wait_for_timeout(900)
        t=lambda n:(g.wait_for_timeout(250),g.screenshot(path=f'/tmp/s{W}{n}.png'),ims.append(f'/tmp/s{W}{n}.png'))
        t(0);g.evaluate("__ss.start(0)");g.wait_for_timeout(500);t(1);g.evaluate("__ss.S.w[0].at='R';__ss.light('R',1);__ss.door('L')");g.wait_for_timeout(500);t(2);g.evaluate("__ss.light('R',0);__ss.S.w[0].at=0;__ss.S.w[0].cd=99;__ss.monitor(1)");t(3)
        for i in(1,2,3,4): g.evaluate(f"__ss.S.wear=0;__ss.cam({i})");t(3+i) if W>1000 else None
        g.evaluate("__ss.S.w[0].at='L';__ss.S.w[0].cd=0;__ss.S.shut.L=0");g.wait_for_timeout(700);t(8);print(er)
im=Image.new('RGB',(1600,1550))
for i,f in enumerate(ims[:9]): im.paste(Image.open(f).convert('RGB').resize((533,333)),((i%3)*533,i//3*333))
for i,f in enumerate(ims[9:]): im.paste(Image.open(f).convert('RGB').resize((266,546)),(i*266,1001))
im.save('/tmp/x.png')
