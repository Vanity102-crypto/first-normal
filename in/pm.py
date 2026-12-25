from playwright.sync_api import sync_playwright as S;from PIL import Image
c=Image.new('RGB',(1950,1500),'#808');k=0
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);er=set()
    g=b.new_page(viewport={'width':1366,'height':768});g.on('pageerror',lambda e:er.add(str(e)[:200]));g.goto('http://localhost:8201/poems/');g.wait_for_timeout(1300)
    def sn(w,h):
        global k
        g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((w,h),1),(k%4*486,k//4*275));k+=1
    sn(480,270)
    for i in 'glass firefly ravines sound to-your-normal endless-bouquet drawn-asunder gran-theorum'.split():
        g.goto('http://localhost:8201/poems/#'+i);g.wait_for_timeout(500);
        for _ in range(5): g.evaluate("short&&0") if 0 else None
        if i in('glass','firefly','ravines','sound'): g.wait_for_timeout(8200)
        else: g.mouse.wheel(0,1500);g.wait_for_timeout(2500)
        sn(480,270)
    g=b.new_page(viewport={'width':390,'height':800});g.on('pageerror',lambda e:er.add(str(e)[:200]));g.goto('http://localhost:8201/poems/');g.wait_for_timeout(1300);x=0
    for i in ['']+'glass ravines to-your-normal endless-bouquet drawn-asunder gran-theorum'.split():
        if i: g.goto('http://localhost:8201/poems/#'+i);g.wait_for_timeout(5000 if i in('glass','ravines') else 1500)
        g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((270,554),1),(x,850));x+=276
    print(er)
c.save('/tmp/zz.png')
