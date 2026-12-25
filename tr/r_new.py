import sys,re,json;sys.path.insert(0,'/fnw/tr');from rec import R
W=sys.argv[1:]
if 'pc' in W:
    BOT=open('/tmp/bs.py').read().split('BOT="""')[1].split('"""')[0]
    r=R('proper-conduct','proper-conduct/play/',w=1280,h=800);r.js("document.getElementById('full').hidden=true;document.getElementById('fg').style.visibility='';__pc.S().name='Callum';__pc.ff(0).then(v=>window.__r=v);0")
    e=lambda i:r.js(f"({BOT})(.3)")
    r.skip(40);r.open('boss1');r.go(76,1,e);r.close()
    for i in range(24*14):r.skip(1);e(0)
    print(r.js("[__pc.fight.left,__pc.fight.hits,__pc.fight.ph]"));r.open('boss2');r.go(80,1,e);r.close()
    for i in range(24*14):r.skip(1);e(0)
    print(r.js("[__pc.fight.left,__pc.fight.hits,__pc.fight.ph]"));r.open('boss3');r.go(80,1,e);r.close();r.end()
if 'ct' in W:
    r=R('cartographers-table','cartographers-table/play/',w=960,h=600,dsf=2);r.click('^Make me a world')
    for i in range(3):r.click('^Simulate Era');r.skip(20)
    r.js("[...document.querySelectorAll('.toast,#toast')].forEach(e=>e.classList.remove('show'))");r.open('peace');r.go(4);r.click('^Make peace');r.go(34);print(r.js("(()=>{const b=document.querySelector('#betBox [data-k=free]')||document.querySelector('#betBox [data-k]');b&&b.click();return !!b})()"));r.go(50);r.click('^The book');r.go(30);r.close();r.end()
if 'ft' in W:
    r=R('flop-trot','flop-trot/play/#debug',w=960,h=600,init="localStorage.setItem('flop-trot-dolls',JSON.stringify({bt:9999,own:{},dares:{},look:'calico',walked:0,total:9999,taught:1}))")
    r.click('^Play');r.live(500);r.js("()=>{__ft.SHOP.forEach(w=>__ft.save.own[w.key]=1);__ft.setTool('grab')}");r.css('#hint,.hint,.desk,.letgo{display:none!important}');r.g.mouse.move(4,4);r.skip(30);r.js("document.getElementById('btnBed').click()");r.js("(()=>{const h=__ft.hero(),p=h.pos();__ft.mountRide(h,__ft.createProp('trolley',p.x,p.y,0,0))})()");r.js("document.getElementById('toast').classList.remove('show')");r.open('bed');r.go(60);r.close();r.js("__ft.go(__ft.G.bed.at-3.5)");r.js("__ft.G.bed.t=__ft.G.bed.T*.86");r.skip(30);r.open('bed2');r.go(130);r.close();r.end()
if 'fr' in W:
    sv=json.dumps({'v':2,'seed':'41','stage':6,'mode':'run','hard':False,'shifting':False,'times':[60]*5,'losses':[0]*5,'logs':[],'hardBank':0,'hardLeft':0,'runId':None})
    JS=re.search(r'def fractal.*?pts=ev\(g,"""(.*?)"""',open('/fnw/film.py').read(),16).group(1).replace('\\\\','\\')
    r=R('fractal','fractal/play/',w=960,h=600,init="localStorage.setItem('sgp:run',%s)"%json.dumps(sv));print(r.js("[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.innerText).join('|')"));r.js("document.getElementById('cont').click()");r.live(300)
    def e(i):
        if i%7==0:
            q=r.js("(()=>{const L=[...document.querySelectorAll('#pips>*')].map(e=>e.getBoundingClientRect()).filter(b=>b.width);if(!L.length)return null;const T=[...document.querySelectorAll('#towns>*')].map(e=>e.getBoundingClientRect());let b=null,d=1e9;for(const p of L)for(const t of T){const k=Math.hypot(p.x-t.x,p.y-t.y);if(k<d&&k>4){d=k;b=p}}b=b||L[0];return[b.x+b.width/2,b.y+b.height/2]})()")
            if q:r.g.mouse.move(*q);r.g.mouse.down();r.g.mouse.up()
    [(r.skip(1),e(i)) for i in range(24*6+6)];r.open('trouble');r.go(90,1,e);r.close();print(r.js("document.getElementById('trbl').childElementCount"));r.end()
if 'er' in W: pass
