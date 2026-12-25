from playwright.sync_api import sync_playwright as S
import json,base64,re
B='http://localhost:8201/'
CL="t=>{const b=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.offsetParent&&!e.disabled).find(e=>new RegExp(t,'i').test(e.textContent));if(b)b.click();return !!b}"
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    c=b.new_context(viewport={'width':1280,'height':800});g=c.new_page()
    def rt(r):
        t=open('/fnw/fn/extinction-run/play/index.html').read();print(re.findall(r'.{30}devicePixelRatio.{40}',t)[:5]);t=re.sub(r'Math\.min\(\s*2\s*,\s*(?:window\.)?devicePixelRatio[^)]*\)|(?:window\.)?devicePixelRatio\s*\|\|\s*1|\bDPR\s*=\s*[^,;]+',lambda m:'DPR=6' if m.group(0).startswith('DPR') else '6',t);r.fulfill(body=t,content_type='text/html')
    g.route('**/extinction-run/play/',rt);g.goto(B+'extinction-run/play/');g.wait_for_timeout(1200)
    f=lambda q,i=0:g.evaluate("([p,i])=>{const e=[...document.querySelectorAll('[data-act]')].filter(e=>e.dataset.act.startsWith(p)&&e.offsetParent)[i];e&&e.click()}",[q,i])
    f('newgame');g.wait_for_timeout(300);f('plan',1);f('tostarter');g.wait_for_timeout(5000)
    for k in('trilo','squirt','wiggles'):
        d=g.evaluate("k=>{const c=document.getElementById('stc-'+k);return [c.width,c.toDataURL()]}",k);print(k,d[0]);open(f'cr-{k}.png','wb').write(base64.b64decode(d[1].split(',')[1]))
    c.close()
    c=b.new_context(viewport={'width':800,'height':1200},device_scale_factor=2);g=c.new_page();g.goto(B+'flop-trot/play/');g.wait_for_timeout(800);g.evaluate(CL,'^Play');g.wait_for_timeout(1500);g.evaluate("(()=>{const w=document.getElementById('world');let e=w;while(e&&e!==document.body){for(const s of e.parentElement.children)if(s!==e&&!/SCRIPT|STYLE/.test(s.tagName))s.style.visibility='hidden';e=e.parentElement}})()");g.wait_for_timeout(1200);g.screenshot(path='flop0.png')
    c.close()
    d=b.new_page();d.goto(B+'the-draw/play/');d.wait_for_timeout(800);json.dump(d.evaluate("[JSON.parse(document.getElementById('d-paths').textContent).counties,JSON.parse(document.getElementById('d-data').textContent).rows.map(r=>[r.id,r.k,r.n,r.s])]"),open('draw.json','w'))
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    for n in range(3):
        c=b.new_context(viewport={'width':800,'height':1340},device_scale_factor=2);g=c.new_page();g.goto(B+'flop-trot/play/');g.wait_for_timeout(800);g.evaluate(CL,'^Play');g.wait_for_timeout([1300,2300,3200][n])
        g.evaluate("(()=>{const w=document.getElementById('world');let e=w;while(e&&e!==document.body){for(const s of e.parentElement.children)if(s!==e&&!/SCRIPT|STYLE/.test(s.tagName))s.style.visibility='hidden';e=e.parentElement}})()")
        g.screenshot(path='/tmp/f.png')
        # find the doll's near hand by its glove-ish skin: use the orange hair as an anchor
        from PIL import Image;import numpy as np
        a=np.asarray(Image.open('/tmp/f.png').convert('RGB')).astype(int);m=(abs(a-[226,116,62]).sum(2)<50);ys,xs=np.nonzero(m);hx,hy=np.median(xs)/2,np.median(ys)/2;print('hair',hx,hy)
        g.mouse.move(hx,hy+20);g.mouse.down()
        for q in range(30): g.mouse.move(hx+(560-hx)*q/29*.7,hy+20+(150-hy-20)*q/29);g.wait_for_timeout(18)
        g.wait_for_timeout(400);g.screenshot(path=f'flop{n+1}.png');c.close()
