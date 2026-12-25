import io,sys;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':900,'height':640});L=[];g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.extinction-run']=1");g.goto('http://localhost:8201/extinction-run/play/');g.wait_for_timeout(1500);sh=lambda:L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((750,533)))
    sh()
    seen=set()
    for k in range(70):
        t=g.evaluate("""(()=>{const e=[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetWidth&&!e.disabled&&!/^(menu|mute|sound|resume|toss|setup|index|supplies|board|mfreeze|mroll|prune|how)/.test(e.dataset.act));const go=e.filter(x=>/door|btn go|deal/.test(x.className));const r=(go.length?go:e)[Math.floor(Math.random()*(go.length||e.length))];if(r)r.click();return r?r.dataset.act:''})()""");g.wait_for_timeout(420)
        k2=t.split(':')[0]+g.evaluate("(document.querySelector('main .label,main h2')||{}).innerText||''")[:9]
        if k2 not in seen:
            seen.add(k2);
            if len(L)<10:sh()
    print(len(seen),sorted(seen)[:40])
    o=Image.new('RGB',(1510,2690))
    for i,m in enumerate(L):o.paste(m,(i%2*755,i//2*538))
    o.save('/tmp/er.png')
