import io,sys;from playwright.sync_api import sync_playwright as S;from PIL import Image
K=sys.argv[1].split(',')
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);o=Image.new('RGB',(4*484,-(-len(K)//4)*364),'#777')
    for i,k in enumerate(K):
        g=b.new_page(viewport={'width':800,'height':600});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8201/jars/?in='+k);g.wait_for_timeout(1200);g.mouse.click(400,300);g.wait_for_timeout(700)
        o.paste(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((480,360)),(i%4*484,i//4*364));print(k,er);g.close()
    o.save('/tmp/jr.png')
