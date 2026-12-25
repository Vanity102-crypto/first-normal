from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':1280,'height':800},service_workers='block');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.goto('http://localhost:8201/extinction-run/play/');g.wait_for_timeout(1200);n=0
    import random;random.seed(11);seen={}
    for i in range(420):
        A=g.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent&&!e.disabled).map(e=>e.dataset.act)")
        A2=[a for a in A if a not in('mute','menu','index','supplies','board','abandon','quiz') and not a.startswith(('inspect','narr'))]
        if not A2:
            A2=[a for a in A if a in ("quiz",)] or A
            if not A or i>400: break
        if 'again' in A: print('ended at',i);g.wait_for_timeout(2500);g.screenshot(path='/fnw/er/end.png');break
        a='newgame' if 'newgame' in A2 else random.choice(A2)
        key=a.split(':')[0];
        if key=='r' and 'r' not in seen: g.wait_for_timeout(2500);g.screenshot(path='/fnw/er/s2.png')
        if key not in seen or key=='brace' or i%12==0: seen[key]=i;g.screenshot(path=f'/tmp/er{i:03}.jpg',quality=60,type='jpeg')
        g.evaluate("a=>{const e=[...document.querySelectorAll('[data-act]')].find(e=>e.dataset.act===a&&e.offsetParent);e&&e.click()}",a);g.wait_for_timeout(9000 if key.startswith('brace') else 330)
    print(seen,er)
