from playwright.sync_api import sync_playwright as S
from PIL import Image
D='/fnw/fn/proper-conduct/img/'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1280,'height':800})
    def at(st,paper):
        g.goto('http://localhost:8201/proper-conduct/play/');g.evaluate("([s,p])=>localStorage.setItem('proper.v1',JSON.stringify({step:s,name:'Sam',c:p.length,p:s-p.length,paper:p,did:[]}))",[st,paper]);g.reload();g.wait_for_timeout(400)
        q=g.locator('text=Back to your desk')
        if q.count(): q.click()
        else: g.click('text=Start the job');g.fill('#nm0','Sam');g.keyboard.press('Enter')
        g.wait_for_timeout(300);g.evaluate('__pc.T.fast=1')
        for i in range(9):
            if not g.locator('#tbtn button').count(): break
            g.locator('#tbtn button').click();g.wait_for_timeout(90)
        g.evaluate('__pc.T.fast=0');g.wait_for_timeout(1500)
    o=lambda n:(g.screenshot(path='/tmp/a.png'),Image.open('/tmp/a.png').convert('RGB').save(D+n,quality=88))
    at(0,[]);h=g.get_by_text('Hold to bow').bounding_box();g.mouse.move(h['x']+60,h['y']+24)
    for i in range(3): g.mouse.down();g.wait_for_timeout(800);g.mouse.up();g.wait_for_timeout(200)
    g.wait_for_timeout(1500);o('1.jpg');im=Image.open(D+'1.jpg');im.save(D+'cover.jpg',quality=88);im.resize((560,350),1).save(D+'thumb.jpg',quality=86)
    at(3,[0,1]);g.wait_for_timeout(500);o('2.jpg')
    at(1,[]);g.click('text=Send them up');g.wait_for_timeout(1700);g.locator('.lob').focus()
    for i in range(4): g.keyboard.press('ArrowRight')
    g.wait_for_timeout(600);o('3.jpg')
c=Image.new('RGB',(1812,512+380),'#888');x=0
for i in(1,2,3): c.paste(Image.open(D+f'{i}.jpg').resize((600,375)),((i-1)*606,0))
for i,k in enumerate(['proper-conduct','old-blood','novares','flyting']): c.paste(Image.open(f'/fnw/ic2/{k}.png').convert('RGB').resize((400,400)),(i*410,385))
c.save('/tmp/z.png')
