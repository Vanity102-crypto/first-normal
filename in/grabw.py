from playwright.sync_api import sync_playwright as S
CL="t=>{const b=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.offsetParent&&!e.disabled).find(e=>new RegExp(t,'i').test(e.textContent));if(b)b.click();return !!b}"
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':960,'height':540},device_scale_factor=2);c.add_init_script("localStorage.setItem('flop-trot-dolls',JSON.stringify({bt:9999,own:{},dares:{},look:'calico',walked:0,total:9999}))");g=c.new_page();g.goto('http://localhost:8201/flop-trot/play/');g.wait_for_timeout(900);g.evaluate(CL,'^Play');g.wait_for_timeout(700)
    print(g.evaluate("[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).filter(Boolean).slice(0,80)"))
    g.evaluate(CL,'^Places');g.wait_for_timeout(400);print(g.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(b=>b.textContent.trim()).filter(Boolean).slice(0,40)"))
    g.evaluate(CL,'^(The )?Roof');g.wait_for_timeout(2600)
    g.evaluate("(()=>{const w=document.getElementById('world');let e=w;while(e&&e!==document.body){for(const s of e.parentElement.children)if(s!==e&&!/SCRIPT|STYLE/.test(s.tagName))s.style.visibility='hidden';e=e.parentElement}})()");g.wait_for_timeout(300);g.screenshot(path='in/flop-wide.png');c.close()
    c=b.new_context(viewport={'width':1600,'height':900});c.add_init_script("try{localStorage.setItem('stillfall1',JSON.stringify({open:5,cip:{},echo:{},best:0,fin:0,runs:1,set:{music:0,fx:0,q:2,sway:1},taught:true}))}catch(e){}")
    g=c.new_page();g.goto('http://localhost:8201/stillfall/play/');g.wait_for_timeout(7000);g.add_style_tag(content='.scr,#hud,#boot,#card,#say,#tip,#lore{display:none!important}');g.wait_for_timeout(1500);g.screenshot(path='in/still-wide.png',timeout=120000)
