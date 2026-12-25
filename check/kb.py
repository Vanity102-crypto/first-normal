import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':1440,'height':900});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto('http://localhost:8201/');g.wait_for_timeout(1500)
    w=lambda:g.evaluate("(()=>{const a=document.activeElement;return [a.closest('[id]')?.id,(a.getAttribute('aria-label')||a.innerText||'').slice(0,24).replace(/\\n/g,' '),Math.round(scrollY),Math.round(a.closest('.tr,.wl,#rl')?.scrollLeft||0)]})()")
    for k in ['ArrowRight','ArrowRight']+['ArrowDown']*3+['ArrowRight']*3+['ArrowDown']*4+['ArrowRight']*2+['ArrowDown']*6+['ArrowUp']*2:
        g.keyboard.press(k);g.wait_for_timeout(520);print(k,w())
    g.evaluate("document.activeElement.blur();document.querySelector('.wl').scrollIntoView({block:'center'})");g.wait_for_timeout(900);bb=g.locator('.wl').bounding_box();g.mouse.move(1100,bb['y']+200);g.mouse.down()
    for i in range(10):g.mouse.move(1100-i*40,bb['y']+200);g.wait_for_timeout(12)
    a=g.evaluate("document.querySelector('.wl').scrollLeft");g.mouse.up();g.wait_for_timeout(700);print('drag',a,g.evaluate("document.querySelector('.wl').scrollLeft"),g.url);g.screenshot(path='/tmp/kb.png')
