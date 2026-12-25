from playwright.sync_api import sync_playwright as S
from PIL import Image
CL="t=>{const b=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.offsetParent&&!e.disabled).find(e=>new RegExp(t,'i').test(e.textContent));if(b)b.click();return !!b}"
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    c=b.new_context(viewport={'width':960,'height':540},device_scale_factor=2);c.add_init_script("localStorage.setItem('flop-trot-dolls',JSON.stringify({bt:9999,own:{},dares:{},look:'calico',taught:1,walked:0,total:9999}))");g=c.new_page();g.route('**/flop-trot/play/',lambda r:r.fulfill(body=open('/fnw/fn/flop-trot/play/index.html').read().replace("const ORDER = ['street', 'farm', 'roofs'","const ORDER = ['roofs', 'farm', 'street'").replace("SET_LEN, 'street', 0)","SET_LEN, 'roofs', 0)").replace('drawPurse(); drawCoach();','').replace('const ORDER = [\'street\'','const ORDER = [\'street\''),content_type='text/html'));g.goto('http://localhost:8201/flop-trot/play/');g.wait_for_timeout(900);g.evaluate(CL,'^Play');g.wait_for_timeout(700);print(g.evaluate("typeof regions"))
    g.evaluate("(()=>{const w=document.getElementById('world');let e=w;while(e&&e!==document.body){for(const s of e.parentElement.children)if(s!==e&&!/SCRIPT|STYLE/.test(s.tagName))s.style.visibility='hidden';e=e.parentElement}document.getElementById('hint').style.display='none'})()")
    from math import sin
    import numpy as np
    g.screenshot(path='/tmp/f.png');a=np.asarray(Image.open('/tmp/f.png').convert('RGB')).astype(int);m=(abs(a-[226,116,62]).sum(2)<50);ys,xs=np.nonzero(m);hx,hy=np.median(xs)/2,np.median(ys)/2;print(hx,hy);g.mouse.move(hx,hy+20);g.mouse.down()
    for q in range(30): g.mouse.move(hx+q*9,hy+20-q*5);g.wait_for_timeout(18)
    g.mouse.up();g.mouse.move(5,5)
    o=Image.new('RGB',(4*484,2*274))
    for i in range(8): g.wait_for_timeout(1700);g.screenshot(path=f'/tmp/f{i}.png');o.paste(Image.open(f'/tmp/f{i}.png').convert('RGB').resize((480,270)),((i%4)*484,(i//4)*274))
    o.save('/tmp/z.png')
