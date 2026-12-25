from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1280,'height':800})
    g.goto('http://localhost:8201/extinction-run/play/');g.wait_for_timeout(1500);D='/fnw/er/'
    def a(pfx,i=0,t=600): g.evaluate("([p,i])=>{const e=[...document.querySelectorAll('[data-act]')].filter(e=>e.dataset.act.startsWith(p)&&e.offsetParent)[i];e.click()}",[pfx,i]);g.wait_for_timeout(t)
    g.screenshot(path=D+'title.png');a('newgame');a('plan',1);a('tostarter',0,3500);g.screenshot(path=D+'s1.png');a('pick',0,900);a('begin',0,4500);g.screenshot(path=D+'cover.png')
    for i in range(60):
        A=g.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent&&!e.disabled).map(e=>e.dataset.act)")
        if any(x.startswith('r:fight') for x in A): g.wait_for_timeout(2500);g.screenshot(path=D+'s2.png');print('fight',i);break
        A=[x for x in A if x not in('mute','menu','quiz') and not x.startswith('inspect')]
        if not A: g.wait_for_timeout(900);continue
        d=[x for x in A if x.startswith('door')];a((d[1] if len(d)>1 else A[0]),0,1300)
