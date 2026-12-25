import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[]
    for u in('posters/','one-line-world/','blot/','blot/download/'):
        g=b.new_page(viewport={'width':1440,'height':900});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto('http://localhost:8201/'+u);g.wait_for_timeout(1200);o=[]
        w=lambda:g.evaluate("(()=>{const a=document.activeElement;return ((a.getAttribute('aria-label')||a.innerText||a.tagName||'').slice(0,18)+' y'+Math.round(scrollY)).replace(/\\n/g,' ')})()")
        for k in ['ArrowRight']*2+['ArrowDown']*2+['ArrowRight','ArrowUp']:g.keyboard.press(k);g.wait_for_timeout(480);o.append(k[5:]+':'+w())
        print(u,o);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((720,450)))
        g.close()
    o=Image.new('RGB',(1444,904));[o.paste(m,(i%2*724,i//2*454)) for i,m in enumerate(L)];o.save('/tmp/kb.png')
