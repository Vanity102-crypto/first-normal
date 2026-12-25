import re,os,zipfile,tempfile,glob
from playwright.sync_api import sync_playwright as P
B='http://localhost:8201/';R='/fnw/fn/';bad=[]
for d,_,fs in os.walk(R):
    if '.git' in d or '/play' in d or 'index.html' not in fs: continue
    s=re.sub(r'<script.*?</script>','',open(d+'/index.html').read(),flags=re.S)
    for u in re.findall(r'(?:href|src)="([^"#?]+)',s)+re.findall(r'url\((?!["\']?data)["\']?([^)"\']+)',s):
        if re.match(r'(https?:|data:|mailto:|chrome)',u): continue
        p=os.path.normpath(os.path.join(d,u));p=p+'/index.html' if os.path.isdir(p) else p
        if not os.path.exists(p): bad.append((d[len(R):],u))
print('broken',bad)
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def pg(w=1280,h=860,**k):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',**k);g=c.new_page();g.on('pageerror',lambda e:print('  ERR',g.url[-40:],str(e)[:140]));return g
    g=pg();g.goto(B);g.wait_for_timeout(1700);print('film in tile',g.evaluate("!!document.querySelector('#rl video')"))
    for i in range(3): g.keyboard.press('ArrowRight');g.wait_for_timeout(250)
    print('arrows',g.evaluate("[document.querySelector('[aria-selected=true]').dataset.k,document.querySelector('#pl').getAttribute('href'),document.querySelector('#ln').textContent]"))
    for q in ['owl','math','funny','zzz']: g.fill('#s',q);print(q,g.evaluate("[...document.querySelectorAll('.gr li:not([hidden])')].map(e=>e.dataset.k)"),end=' ')
    print();g.fill('#s','');g.click('#dc');g.wait_for_timeout(2600);print('surprise',g.evaluate("document.querySelector('[aria-selected=true]').dataset.k"));g.evaluate("scrollTo(0,0)");g.click('#pl');g.wait_for_timeout(4200)
    print('player',g.url[-30:],'intro gone',g.evaluate("!document.querySelector('.fn-intro')"),'frame',g.frames[1].url[-40:] if len(g.frames)>1 else '-');n=g.get_attribute('#nx','href');g.click('#nx');g.wait_for_timeout(3800);print('next',n,g.url[-30:]);g.click('#mk');g.wait_for_timeout(200);g.keyboard.press('ArrowRight');g.keyboard.press('Escape');print('menu closes',g.evaluate("document.getElementById('mn').hidden"))
    g.click('#mk');g.click('.ac a[href="../"]');g.wait_for_timeout(700);print('keep playing',g.evaluate("[...document.querySelectorAll('#agt b')].map(x=>x.textContent)"),g.evaluate("document.querySelector('[aria-selected=true]').dataset.k"))
    # every game loads in the player and its intro leaves
    ks=re.findall(r'\["([\w-]+)",',re.search(r'const G=(\[\[.*?\]\]),JR',open(R+'player/index.html').read())[1])
    for k in ks:
        q=pg(900,600);q.goto(B+'player/?g='+k);q.wait_for_timeout(4300);f=q.frames[1] if len(q.frames)>1 else None;x=[q.evaluate("!document.querySelector('.fn-intro')"),f and f.evaluate("document.body.innerText.length+document.querySelectorAll('canvas').length*50")];
        if not x[0] or not x[1]: print('  ',k,x)
        q.context.close()
    print('player ok',len(ks))
    # offline copies: open from disk, no network
    for z in sorted(glob.glob(R+'*/download/*-offline.zip')):
        t=tempfile.mkdtemp();zipfile.ZipFile(z).extractall(t);H=[y for y in glob.glob(t+'/**/*.html',recursive=True)];H.sort(key=len);c=b.new_context(viewport={'width':1000,'height':700},offline=True);q=c.new_page();er=[];q.on('pageerror',lambda e:er.append(str(e)[:120]));q.goto('file://'+H[0]);q.wait_for_timeout(700);i=q.evaluate("!!document.querySelector('.fn-intro')");q.wait_for_timeout(2800);j=q.evaluate("!!document.querySelector('.fn-intro')")
        if er or not i or j: print('  zip',os.path.basename(z),'intro',i,'stuck',j,er)
        c.close()
    print('zips done')
    g=pg(390,800,has_touch=True,is_mobile=True);g.goto(B+'terminus/#rate');g.wait_for_timeout(400);g.tap('.rs button:nth-child(5)');g.tap('[data-t=funny]');print('rate ui',g.evaluate("[document.querySelectorAll('.rs .on').length,document.querySelector('[data-t=funny]').getAttribute('aria-pressed')]"));g.goto(B+'posters/#kemetropolis-2');g.wait_for_timeout(500);print('poster',g.evaluate("[document.getElementById('dlg').open,document.getElementById('dn').textContent,document.getElementById('dg').getAttribute('href')]"))
