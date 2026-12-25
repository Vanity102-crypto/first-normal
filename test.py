import re,os,sys
from playwright.sync_api import sync_playwright as P
from urllib.parse import urljoin,urlparse
R='/fnw/fn/';bad=[]
for d,_,fs in os.walk(R):
    if '.git' in d: continue
    for f in fs:
        if f!='index.html' or '/play' in d or d==R.rstrip('/'): continue
        s=open(d+'/'+f).read()
        for u in re.findall(r'(?:href|src)="([^"#?]+)',s):
            if re.match(r'(https?:|data:|mailto:)',u) or '${' in u or '{' in u: continue
            p=os.path.normpath(os.path.join(d,u))
            if os.path.isdir(p): p+='/index.html'
            if not os.path.exists(p): bad.append((d[len(R):],u))
print('broken links',bad)
A=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
    for u in ['','games/','dept-of-buttons/','stillfall/','kemetropolis/','flop-trot/','spiral/','waterlogged/','school/','fractal/','terminus/','peter-panic/','peter-panic/play/']:
        for w,h in ((390,844),(1440,900)):
            g=b.new_page(viewport={'width':w,'height':h});er=[];g.on('pageerror',lambda e:er.append(str(e)[:120]));g.on('response',lambda r:er.append(f'{r.status} {r.url[-60:]}') if r.status>=400 and 'localhost' in r.url else None)
            g.goto('http://localhost:8201/'+u,wait_until='commit');g.wait_for_timeout(1800);o=g.evaluate('document.documentElement.scrollWidth')
            n=re.sub(r'\W','_',u) or 'home';g.screenshot(path=f'/fnw/sh/{n}-{w}.png',full_page=(u=='games/' or w==390 and u in('waterlogged/','stillfall/')))
            print(u or 'home',w,'overflow' if o>w else 'ok',er,g.url[-30:] if 'peter' in u else '');g.close()
    # every cartridge on the home page
    g=b.new_page(viewport={'width':1280,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)[:120]));g.on('response',lambda r:er.append(f'{r.status} {r.url[-60:]}') if r.status>=400 and 'localhost' in r.url else None);g.goto('http://localhost:8201/');g.wait_for_timeout(1500)
    print('newgrid',g.evaluate("[...document.querySelectorAll('#newgrid b')].map(x=>x.textContent)"),g.evaluate("[...document.querySelectorAll('#newgrid img')].map(x=>x.naturalWidth)"))
    ids=g.evaluate("[...new Set([...document.querySelectorAll('[data-w]')].map(x=>x.dataset.w))]");print(len(ids),'worlds')
    g.locator('#newband').screenshot(path='/fnw/sh/newband.png')
    for i in g.evaluate("[...document.querySelectorAll('#newgrid .bx')].map(x=>x.dataset.w)"):
        g.goto('http://localhost:8201/#home');g.evaluate(f"document.querySelector('#newgrid .bx[data-w={i}]').click()");g.wait_for_timeout(1700);f=g.evaluate("(document.querySelector('iframe.rom')||{}).src||'demo'");print(i,f[-30:])
    print(er)
