from playwright.sync_api import sync_playwright as P
from PIL import Image
B='http://localhost:8201/';R='/fnw/fn/'
def sv(src,d,n,thumb=False):
    im=Image.open(src).convert('RGB');im.resize((1280,800),1).save(R+f'{d}/img/{n}.jpg',quality=85)
    if thumb: im.resize((560,350),1).save(R+f'{d}/img/thumb.jpg',quality=84)
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=b.new_page(viewport={'width':1280,'height':800})
    g.goto(B+'dept-of-buttons/play/');g.wait_for_timeout(2500);g.screenshot(path='/tmp/a1.png');sv('/tmp/a1.png','dept-of-buttons','1')
    g.goto(B+'static-shift/play/');g.wait_for_timeout(1200);g.evaluate("document.getElementById('btn-start').click()");g.wait_for_timeout(2500)
    for i in ['btn-door-left','btn-light-right']: g.evaluate(f"document.getElementById('{i}').click()")
    g.wait_for_timeout(500);g.screenshot(path='/tmp/s1.png');g.evaluate("document.getElementById('btn-cams').click()");g.wait_for_timeout(1500);g.screenshot(path='/tmp/s2.png')
    g.goto(B+'flyting/play/');g.wait_for_timeout(1000)
    def t():
        for k in range(40):
            g.goto(B+'flyting/play/');g.wait_for_timeout(500);g.click('.rival');g.wait_for_timeout(1100)
            if 'ditch' in (g.evaluate("[...document.querySelectorAll('mark')].pop()?.textContent")or''): return
    t();g.fill('textarea','You reek so bad the fleas on you all itch');g.wait_for_timeout(300);g.keyboard.press('Enter');g.wait_for_timeout(2300);g.screenshot(path='/tmp/a3.png');sv('/tmp/a3.png','flyting','cover',1)
im=Image.new('RGB',(1600,1000))
for i,f in enumerate(['s1','s2','a3','a1']): im.paste(Image.open(f'/tmp/{f}.png').convert('RGB').resize((800,500)),((i%2)*800,i//2*500))
im.save('/tmp/x.png')
