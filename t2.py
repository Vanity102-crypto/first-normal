import re,os,zipfile,tempfile
from playwright.sync_api import sync_playwright as P
B='http://localhost:8201/';R='/fnw/fn/'
bad=[]
for d,_,fs in os.walk(R):
    if '.git' in d or '/play' in d: continue
    if 'index.html' in fs and True:
        s=open(d+'/index.html').read();s=re.sub(r'<script.*?</script>','',s,flags=re.S)
        for u in re.findall(r'(?:href|src)="([^"#?]+)',s):
            if re.match(r'(https?:|data:|mailto:)',u): continue
            p=os.path.normpath(os.path.join(d,u))
            if os.path.isdir(p): p+='/index.html'
            if not os.path.exists(p): bad.append((d[len(R):],u))
print('broken',bad)
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def pg(w=1280,h=860): 
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block');g=c.new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)[:200]));g.on('response',lambda r:g.er.append(f'{r.status} {r.url}') if r.status>=400 and 'localhost' in r.url else None);return g
    names=[d for d in sorted(os.listdir(R)) if os.path.exists(R+d+'/index.html') and d not in('peter-panic','games')]
    for w,h in((360,740),(820,1100),(1920,1080)):
        g=pg(w,h);o=[]
        for n in names+['','world.html']:
            g.goto(B+n+('/' if n and '.' not in n else ''),wait_until='load');g.wait_for_timeout(350);v=g.evaluate('document.documentElement.scrollWidth-innerWidth')
            if v>0:o.append((n,v))
        print(w,'overflow',o,'errors',g.er)
    g=pg();g.goto(B);g.wait_for_timeout(600);seen=[]
    for i in range(20): 
        g.click('#dice');g.wait_for_function("!document.body.classList.contains('spin')",timeout=6000);seen.append(g.evaluate("win.dataset.k"))
    print('random',len(set(seen)),'different, repeats in a row',sum(a==b for a,b in zip(seen,seen[1:])))
    vis=lambda:g.evaluate("[...document.querySelectorAll('.g:not([hidden])')].map(e=>e.dataset.k)")
    for f in ['quick','long','strategy','story','silly','learn','make','apps','all']: g.click(f'[data-f={f}]');print(f,len(vis()),end='; ')
    for q in ['trains','crayon','scary','map','zzz']: g.fill('#s',q);print(q,vis(),end='; ')
    print('empty shown',g.is_visible('#none'));g.click('#clr');print('cleared',len(vis()))
    for o in ['new','az','small']: g.select_option('#o',o);print(o,vis()[:4])
    g.check('#ph');g.check('#of');print('phone+offline',len(vis()));g.uncheck('#ph');g.uncheck('#of')
    g.click('.g[data-k="terminus"] a');g.wait_for_url('**/terminus/');print('cover ->',g.url);g.wait_for_timeout(300);g.click('.say a.btn');g.wait_for_url('**/terminus/play/');g.go_back();g.go_back();g.wait_for_timeout(500);print('back',g.url,'cover left',g.evaluate("[...document.body.children].some(e=>e.style.zIndex==99)"),'recent',g.evaluate("[...document.querySelectorAll('#lastl a')].map(a=>a.textContent)"))
    g.goto(B+'archive/');g.click('#any');g.wait_for_timeout(200);t=g.inner_text('#dh');g.click('text=Next');print('archive',t,'->',g.inner_text('#dh'));g.keyboard.press('Escape');g.fill('#s','roblox');print(g.evaluate("[...document.querySelectorAll('.room li:not([hidden]) b')].filter(e=>e.offsetParent).map(e=>e.textContent)"));print('err',g.er)
    for i in ['headgate','poems','tape','trevvin','eyes','dea','museum','wedjat']: g.goto('about:blank');g.goto(B+'#'+i);g.wait_for_url('**/world.html#'+i);g.wait_for_timeout(500);print(i,g.title()[:20],g.evaluate("(document.querySelector('main:not([hidden]) h1,main:not([hidden]) h2')||{}).textContent"),end=' | ')
    print('\nerr',[e for e in g.er if '11434' not in e])
    g=pg()
    for n in ['model-citizen','terminus','old-blood','proper-conduct','flyting','cartographers-table','the-draw','novares','dept-of-buttons','kemetropolis','flop-trot','stillfall','extinction-run','fractal']: g.goto(B+n+'/play/');g.wait_for_timeout(900)
    print('play pages',g.er)
    for k in ['flyting','extinction-run']:
        d=tempfile.mkdtemp();zipfile.ZipFile(R+f'{k}/download/{k}-offline.zip').extractall(d);g=pg();q=[]
        g.on('request',lambda r:q.append(r.url) if r.url.startswith('http') else None);fail=[];g.on('requestfailed',lambda r:fail.append(r.url[-60:]))
        f=d+('/Flyting/index.html' if k=='flyting' else '/Extinction Run/Extinction Run.html');g.goto('file://'+f);g.wait_for_timeout(900)
        if k=='flyting': g.click('text=Meet the rivals');g.wait_for_timeout(600);print(g.url[-24:],g.locator('.rival').count())
        print(k,'offline errors',g.er,'web calls',q,'failed',fail)
