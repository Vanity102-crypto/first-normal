import sys
from playwright.sync_api import sync_playwright as P
# url out w h full [js]
u,o,w,h,full=sys.argv[1:6];js=sys.argv[6] if len(sys.argv)>6 else None
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=b.new_context(viewport={'width':int(w),'height':int(h)},service_workers='block');g=c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None)
    g.goto(u if '://' in u else 'http://localhost:8201/'+u,wait_until='load');g.wait_for_timeout(1500)
    if js: print(g.evaluate(js));g.wait_for_timeout(1200)
    if full=='1':
        H=g.evaluate('document.documentElement.scrollHeight')
        for y in range(0,H,int(h)//2): g.evaluate(f'scrollTo({{top:{y},behavior:"instant"}})');g.wait_for_timeout(120)
        g.evaluate('scrollTo({top:0,behavior:"instant"})');g.wait_for_timeout(200)
    g.screenshot(path=o,full_page=full=='1');print(er,g.evaluate('[document.documentElement.scrollWidth,innerWidth,document.documentElement.scrollHeight]'))
