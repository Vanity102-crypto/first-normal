from playwright.sync_api import sync_playwright as P
from PIL import Image
ims=[]
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for W,H in((1280,800),(390,800)):
        g=b.new_page(viewport={'width':W,'height':H});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8201/terminus/play/');g.wait_for_timeout(900)
        t=lambda n:(g.wait_for_timeout(300),g.screenshot(path=f'/tmp/t{W}{n}.png'),ims.append(f'/tmp/t{W}{n}.png'))
        t(0);g.click('text=Wake up in the Menagerie');g.wait_for_timeout(700);t(1)
        for i in range(30):
            q=g.locator('#dlg.on button')
            if not q.count(): break
            if i==9:t(2)
            q.first.click();g.wait_for_timeout(120)
        t(3);print(g.evaluate("[...document.querySelectorAll('.dz')].length"),er)
        g.evaluate("""()=>{const T=__T;const B=document.querySelector('[data-a=newline],[data-a=newLine],[data-a=draft]');B&&B.click()}""");g.wait_for_timeout(200)
        for i in(0,1,2,3): 
            try: g.locator('.dz').nth(i).click(timeout=800,force=True)
            except Exception: pass
        t(4)
        for x in ['Hearts','Forge']: g.locator('#tabs button',has_text=x).click();t(x)
im=Image.new('RGB',(1600,1600))
for i,f in enumerate(ims[:6] if len(ims)>12 else ims[:len(ims)//2][:9]): im.paste(Image.open(f).convert('RGB').resize((533,333)),((i%3)*533,i//3*333))
for i,f in enumerate(ims[len(ims)//2:][:6]): im.paste(Image.open(f).convert('RGB').resize((266,546)),(i*266,1001))
im.save('/tmp/x.png')
