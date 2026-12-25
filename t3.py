import re,os,zipfile,tempfile
from playwright.sync_api import sync_playwright as P
from PIL import Image
B='http://localhost:8201/';R='/fnw/fn/';bad=[]
for d,_,fs in os.walk(R):
    if '.git' in d or '/play' in d or 'index.html' not in fs: continue
    s=re.sub(r'<script.*?</script>','',open(d+'/index.html').read(),flags=re.S)
    for u in re.findall(r'(?:href|src)="([^"#?]+)',s)+re.findall(r'url\((?!data)([^)"\']+)\)',s):
        if re.match(r'(https?:|data:|mailto:)',u): continue
        p=os.path.normpath(os.path.join(d,u));p=p+'/index.html' if os.path.isdir(p) else p
        if not os.path.exists(p): bad.append((d[len(R):],u))
print('broken',bad)
GM=['terminus','proper-conduct','old-blood','flyting','cartographers-table','the-draw','novares','dept-of-buttons','kemetropolis','flop-trot','stillfall','extinction-run','model-citizen','fractal']
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def pg(w=1280,h=860,**k):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',**k);g=c.new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)[:160]));g.on('response',lambda r:g.er.append(f'{r.status} {r.url}') if r.status>=400 and 'localhost' in r.url and 'ollama' not in r.url else None);return g
    g=pg();g.goto(B);g.wait_for_timeout(500);vis=lambda:g.evaluate("[...document.querySelectorAll('.g:not([hidden])')].map(e=>e.dataset.k)")
    for f in ['quick','long','story','apps','all']: g.click(f'[data-f={f}]');print(f,len(vis()),end='; ')
    for q in ['owl','ai agent','trains','zzz']: g.fill('#s',q);print(q,vis(),end='; ')
    g.click('#clr');g.select_option('#o','az');print(vis()[:3])
    g.hover('.g[data-k=kemetropolis] .pic');g.wait_for_timeout(900);print('hover film',g.evaluate("(v=>v&&!v.paused)(document.querySelector('.g[data-k=kemetropolis] video'))"))
    g.click('.g[data-k=kemetropolis] a');g.wait_for_url('**/kemetropolis/');g.wait_for_timeout(700);print('into',g.url,'film',g.evaluate("!document.querySelector('#stage video').paused"));g.go_back();g.wait_for_timeout(700);print('back',g.url,'names left',g.evaluate("[...document.querySelectorAll('[data-poster]')].filter(e=>e.style.viewTransitionName).length"))
    g.click('.g[data-k=terminus] .pl');g.wait_for_url('**/terminus/play/');g.wait_for_timeout(300);print('ident',g.evaluate("!!document.querySelector('html>div')"));g.wait_for_timeout(1400);print('gone',g.evaluate("!document.querySelector('html>div')"),g.er)
    for k in GM: g.goto(B+k+'/play/');g.wait_for_timeout(700)
    print('play pages',g.er);g.er.clear()
    for k in GM[:-1]:
        if k=='flyting': continue
        g.goto(B+k+'/');g.wait_for_timeout(200);g.click('#here');g.wait_for_timeout(700);ok=g.evaluate("!!document.querySelector('#stage iframe')");
        if not ok: print('here failed',k)
    print('play here',g.er)
    g.goto(B+'posters/');n=g.locator('.p').count();r=[]
    for i in range(n): g.locator('.p').nth(i).click();g.wait_for_timeout(120);r.append(g.evaluate("(d=>{const a=d.getBoundingClientRect(),i=di.getBoundingClientRect();return d.open&&a.bottom<=innerHeight+1&&i.width>100})(dlg)"));g.click('#dx')
    print('posters',n,all(r),g.er)
    for k in GM+['paradollia']:
        z=[f for f in (os.listdir(R+k+'/download') if os.path.isdir(R+k+'/download') else []) if f.endswith('.zip')]
        if not z: continue
        d=tempfile.mkdtemp();zipfile.ZipFile(R+f'{k}/download/{z[0]}').extractall(d);h=[os.path.join(a,f) for a,_,fs in os.walk(d) for f in fs if f.endswith('.html')];h=sorted(h,key=len)[0];q=pg();w=[];q.on('request',lambda r:w.append(r.url) if r.url.startswith('http') else None);q.goto('file://'+h);q.wait_for_timeout(1500);print(k,'offline',q.er or 'ok',len(w),end=' | ');q.context.close()
    # phones: touch through both new games' first minute
    g=pg(390,844,has_touch=True,is_mobile=True);g.goto(B+'terminus/play/');g.wait_for_timeout(1500);g.tap('text=Put on the hat');g.wait_for_timeout(300);g.tap('text=Go to work');g.wait_for_timeout(500);x=g.evaluate("[__owl.B().sw[0].x,__owl.B().sw[0].y,__owl.B().sw[0].d]");g.touchscreen.tap(x[0],x[1]);print('\nflip by touch',x[2],g.evaluate("__owl.B().sw[0].d"),g.er)
