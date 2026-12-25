import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
K='over-here visiting-hours stillfall fractal copy-it-wrong proper-conduct terminus dept-of-buttons model-citizen flop-trot extinction-run from-zero novares the-draw cartographers-table slightly-off flyting headworks kemetropolis old-blood blot spiral waterlogged'.split()
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);o=Image.new('RGB',(6*320,4*204),'#777')
    for i,k in enumerate(K):
        g=b.new_page(viewport={'width':1280,'height':800});g.set_default_timeout(90000);er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('response',lambda r:r.status>=400 and 'localhost' in r.url and er.append(str(r.status)+r.url[-50:]))
        try:
            g.goto(f'http://localhost:8201/{k}/play/');g.wait_for_timeout(1300);g.keyboard.press('Escape');g.mouse.click(5,5);g.wait_for_timeout(3500);o.paste(Image.open(io.BytesIO(g.screenshot(timeout=80000))).convert('RGB').resize((316,198)),(i%6*320,i//6*204))
        except Exception as e: er.append('T '+str(e)[:80])
        print(k,er,flush=True);g.close()
        o.save('/tmp/all.png')
