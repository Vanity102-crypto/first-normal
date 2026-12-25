from playwright.sync_api import sync_playwright as S
import json
B='http://localhost:8201/'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    # creatures
    c=b.new_context(viewport={'width':1280,'height':800},device_scale_factor=4);g=c.new_page();g.goto(B+'extinction-run/play/');g.wait_for_timeout(900)
    f=lambda q,i=0:g.evaluate("([p,i])=>{const e=[...document.querySelectorAll('[data-act]')].filter(e=>e.dataset.act.startsWith(p)&&e.offsetParent)[i];e&&e.click()}",[q,i])
    f('newgame');g.wait_for_timeout(300);f('plan',1);f('tostarter');g.wait_for_timeout(900)
    r=g.evaluate("[...document.querySelectorAll('canvas,svg,img')].map(e=>{const r=e.getBoundingClientRect();return [e.tagName,r.x|0,r.y|0,r.width|0,r.height|0,e.outerHTML.slice(0,120)]}).filter(x=>x[3]>90)")
    for x in r[:8]: print(x)
    c.close()
    # flyting faces
    g=b.new_page();g.goto(B+'flyting/play/');g.wait_for_timeout(600);print(g.evaluate("Object.keys(window).filter(k=>/face|FLY|draw/i.test(k)).slice(0,20)"))
    # draw data
    g.goto(B+'the-draw/play/');g.wait_for_timeout(1500);print(g.evaluate("Object.keys(window).slice(-40)"))
    g.goto(B+'flop-trot/play/');g.wait_for_timeout(1500);print(g.evaluate("[Object.keys(window).slice(-30),[...document.querySelectorAll('canvas,svg')].map(e=>[e.tagName,e.id,e.className.baseVal||e.className,e.getBoundingClientRect().width|0]).slice(0,12)]"))
