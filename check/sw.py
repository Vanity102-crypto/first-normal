import io,sys;from playwright.sync_api import sync_playwright as S;from PIL import Image
# key:slide list
J=[a.split(':') for a in sys.argv[1].split(',')];m='m' in sys.argv[2:]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--autoplay-policy=no-user-gesture-required']);w,h=(390,844) if m else (1440,900);c=8 if m else 4;tw,th=(236,511) if m else (476,297);o=Image.new('RGB',(c*(tw+4),-(-len(J)//c)*(th+4)),'#777')
    for i,(k,n) in enumerate(J):
        g=b.new_page(viewport={'width':w,'height':h},has_touch=m,is_mobile=m);er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto(f'http://localhost:8201/{k}/');g.wait_for_timeout(500)
        L=g.evaluate("document.querySelectorAll('#tr button').length");j=int(n)%L
        if j: g.evaluate(f"document.querySelectorAll('#tr button')[{j}].click()")
        g.wait_for_timeout(1300);o.paste(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((tw,th)),(i%c*(tw+4),i//c*(th+4)));print(k,er,g.evaluate("document.documentElement.scrollWidth-innerWidth"));g.close()
    o.save('/tmp/si.png')
