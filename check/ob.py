import io,sys;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[]
    for w,h in((1100,700),(390,760)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.old-blood']=1");g.goto('http://localhost:8201/old-blood/play/');g.wait_for_timeout(2500)
        print(g.evaluate("[...document.querySelectorAll('button,[data-a],[data-act]')].filter(e=>e.offsetWidth).map(e=>e.outerHTML.slice(0,140))"))if w>500 else 0
        L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        for s in sys.argv[1:]:
            try:g.click(s,timeout=2000)
            except Exception as e:print('no',s)
            g.wait_for_timeout(900)
        print(g.evaluate("[...document.querySelectorAll('button,[data-a],[data-act]')].filter(e=>e.offsetWidth).map(e=>e.outerHTML.slice(0,110)+' '+e.innerText.slice(0,30))"))if w>500 else 0
        L.append(Image.open(io.BytesIO(g.screenshot(full_page=False))).convert('RGB'));g.close()
    o=Image.new('RGB',(1500,1410));o.paste(L[0],(0,0));o.paste(L[1],(0,705));o.paste(L[2].resize((390,760)),(1105,0));o.paste(L[3],(1105,765) if 0 else (1105,705));o.save('/tmp/ob.png')
