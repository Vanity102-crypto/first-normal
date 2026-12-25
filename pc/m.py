from playwright.sync_api import sync_playwright as S
from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);er=[];c=Image.new('RGB',(1960,860));n=0
    g=b.new_page(viewport={'width':390,'height':800},has_touch=True,is_mobile=True);g.on('pageerror',lambda e:er.append(str(e.stack)[:300]));g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(600)
    def shot():
        global n
        g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((210,430)),((n%9)*217,(n//9)*430));n+=1
    shot();g.evaluate("__pc.T.fast=1;localStorage.setItem('proper.v1',JSON.stringify({step:0,name:'Callum',c:0,p:0,paper:[],did:[]}))")
    for st in range(6):
        g.evaluate("k=>localStorage.setItem('proper.v1',JSON.stringify({step:k||.0001&&k,name:'Callum',c:k>1?1:0,p:k>3?3:k,paper:k>1?[0]:[],did:[]}))",st);g.reload();g.wait_for_timeout(300)
        q=g.locator('text=Back to your desk');
        if q.count(): q.click()
        else: g.click('text=Start the job');g.wait_for_timeout(200);shot();g.fill('#nm0','Callum');g.keyboard.press('Enter')
        g.wait_for_timeout(400);shot() if st<2 else 0;g.evaluate('__pc.T.fast=1')
        for i in range(10):
            if not g.locator('#tbtn button').count(): break
            g.locator('#tbtn button').click();g.wait_for_timeout(90)
        g.wait_for_timeout(150);shot() if st<1 else 0;g.click('text=Get to work');g.wait_for_timeout(1300);shot()
    for k in ('you','boss','none','her'): g.evaluate("k=>{__pc.end(k)}",k);g.wait_for_timeout(200);shot()
    print(er,g.evaluate('document.documentElement.scrollWidth'));c.save('/tmp/y.png')
