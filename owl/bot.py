
import re
from playwright.sync_api import sync_playwright as S
PL=re.search('PL="""(.*?)"""',open('/fnw/owl/shot.py').read(),re.S).group(1)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    g=b.new_page(viewport={'width':800,'height':500});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/terminus/play/');g.wait_for_timeout(900)
    g.evaluate("f=>{const F=eval(f);window.__i=setInterval(F,16);__owl.fast=1}",PL)
    g.click('text=Put on the hat');g.evaluate("__owl.fast=2.2")
    for n in range(7):
        g.click('text=Go to work');g.wait_for_function("document.querySelector('#hud').hidden",timeout=120000);r=g.evaluate("(()=>{const r=__owl.R();return [r.ok,r.can,r.bs,Math.round(r.t)]})()");print(n+1,r,g.inner_text('#ov h1'))
        if g.locator('.car button').count(): g.locator('.car button').first.click()
    g.click('text=Take the branch');g.wait_for_timeout(200);print(g.inner_text('#ov h1'));g.click('text=long mail');g.wait_for_function("document.querySelector('#hud').hidden",timeout=300000);print(g.inner_text('#ov h1'))
