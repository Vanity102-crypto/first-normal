import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':520,'height':420});g.on('pageerror',lambda e:print('ERR',str(e)[:200]));g.add_init_script("localStorage['fn.intro.dept-of-buttons']=1");H=open('/fnw/fn/dept-of-buttons/play/index.html',encoding='utf8').read();i=H.index("const SHIFT=10;");H=H[:i]+'window.__d={get IDS(){return IDS},get D(){return D},get cut(){return cut}};'+H[i:];g.route('**/dept-of-buttons/play/',lambda r:r.fulfill(body=H,content_type='text/html'));g.goto('http://localhost:8201/dept-of-buttons/play/');g.wait_for_timeout(1800)
    ids=g.evaluate("__d.IDS.slice(__d.IDS.indexOf('moonrent'))");print(len(ids),g.evaluate("__d.IDS.length"),ids[-1]);L=[]
    ids=[i for i in ids if i in 'moonrent sun2 horse alarm museum artist2 echo glue tall secretary thursday2 lost statue statue2 quietgame spoon tunnel2 cloudpet museumguard elevator lawn pantsday'.split()]
    for i in ids:
        for w in 'AB':
            g.evaluate("([i,w])=>{__d.cut([__d.D[i][w].s[0]],()=>{})}",[i,w]);g.wait_for_timeout(950);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((260,210)))
    o=Image.new('RGB',(8*263,-(-len(L)//8)*213),'#888')
    for i,a in enumerate(L): o.paste(a,(i%8*263,i//8*213))
    o.save('/tmp/dq.png')
