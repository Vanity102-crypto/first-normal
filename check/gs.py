import io,sys;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[]
    for k in sys.argv[1:]:
        g=b.new_page(viewport={'width':1200,'height':760});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.%s']=1"%k);g.goto(f'http://localhost:8201/{k}/play/');g.wait_for_timeout(3000);L.append(Image.open(io.BytesIO(g.screenshot(full_page=True))).convert('RGB'));print(k,L[-1].size);g.close()
    o=Image.new('RGB',(1500,1000));[o.paste(m.resize((745,int(m.height*745/m.width))),(i%2*750,i//2*500)) for i,m in enumerate(L)];o.save('/tmp/gs.png')
