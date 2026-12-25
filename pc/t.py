from playwright.sync_api import sync_playwright as S
from PIL import Image
import sys
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);er=[];c=Image.new('RGB',(1920,1640));n=[0]
    g=b.new_page(viewport={'width':1280,'height':760});g.on('pageerror',lambda e:er.append(str(e.stack)[:300]))
    def shot():
        g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((640,380)),((n[0]%3)*640,(n[0]//3)*410));n[0]+=1
    def tape():
        for i in range(12):
            if not g.locator('#tbtn button').count(): break
            g.locator('#tbtn button').click();g.wait_for_timeout(120)
    g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(800);shot();g.click('text=Start the job');g.wait_for_timeout(300);shot();g.fill('#nm0','Callum');g.keyboard.press('Enter');g.wait_for_timeout(1500);shot();g.evaluate('__pc.T.fast=1')
    tape();g.wait_for_timeout(500);h=g.locator('text=Hold to bow')
    for i in range(3): h.dispatch_event('pointerdown',{'pointerId':1});g.wait_for_timeout(250);(shot() if i==1 else 0);h.dispatch_event('pointerup',{'pointerId':1});g.wait_for_timeout(100)
    g.click('text=Stand up straight');g.wait_for_timeout(600);g.click('text=Next day');g.wait_for_timeout(200);tape();g.wait_for_timeout(500)
    for i in range(5):
        g.locator('.lob').focus()
        for k in range(7 if i==1 else 5): g.keyboard.press('ArrowRight')
        if i==1: shot()
        g.click('text=Ask them to wait' if i in(1,3) else 'text=Send them up');g.wait_for_timeout(200)
    g.wait_for_timeout(400);g.click('text=Next day');g.wait_for_timeout(200);tape();g.wait_for_timeout(1800)
    g.click('text=A black pen');bx=g.locator('#sig').bounding_box();g.mouse.move(bx['x']+60,bx['y']+70);g.mouse.down()
    for i in range(14): g.mouse.move(bx['x']+60+i*22,bx['y']+70+(18 if i%2 else -18))
    g.mouse.up();shot();g.click('#sub');g.wait_for_timeout(500);g.click('text=Next day');g.wait_for_timeout(200);tape();g.evaluate('__pc.T.fast=0');g.wait_for_timeout(1500);shot()
    g.evaluate('__pc.T.fast=0');I=g.locator('.it');
    for i in range(5): I.nth(i).focus();g.keyboard.press('Enter');g.wait_for_timeout(8300 if i else 6000)
    g.wait_for_timeout(1000);g.evaluate('__pc.T.fast=1');print(g.evaluate('JSON.stringify(__pc.S)'));g.wait_for_timeout(3500);g.click('text=Next day');g.wait_for_timeout(200);tape();g.wait_for_timeout(700);shot()
    for a in ['Priya Nair','Joon Park','Dana Ruiz','Marcus Bell','Oskar Lind']:
        q=g.locator('#nm button',has_text=a)
        if q.count(): q.click();i={'Marcus Bell':0,'Dana Ruiz':1,'Joon Park':2,'Priya Nair':3,'Oskar Lind':4}[a];g.locator('.pin button').nth(i).click();g.wait_for_timeout(100)
    g.wait_for_timeout(700);g.click('text=Next day');g.wait_for_timeout(200);tape();g.wait_for_timeout(500);shot()
    for i in range(4): g.locator('#fold').focus();g.keyboard.press('Enter');g.wait_for_timeout(150)
    g.wait_for_timeout(900);shot();print(g.evaluate('JSON.stringify(__pc.S)'));g.locator('.tag',has_text='Lihua').click();g.wait_for_timeout(500);shot();print(er);c.save('/tmp/z.png')
