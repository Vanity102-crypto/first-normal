import re
from playwright.sync_api import sync_playwright as S
PL=re.search('PL="""(.*?)"""',open('/fnw/owl/shot.py').read(),re.S).group(1)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    g=b.new_page(viewport={'width':800,'height':500});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/terminus/play/');g.wait_for_timeout(900)
    g.evaluate("f=>{const F=eval(f);window.__i=setInterval(F,16);__owl.fast=1.6}",PL)
    for n in map(int,__import__("sys").argv[1].split(",") if len(__import__("sys").argv)>1 else range(10)):
        k=g.evaluate("n=>{__owl.dare(__owl.DARE[n]);return __owl.DARE[n].k}",n);g.wait_for_timeout(300)
        if g.locator('text=Go to work').count(): g.click('text=Go to work')
        try:g.wait_for_function("__owl.R()&&__owl.R().over===2",timeout=90000);print(k,g.evaluate("(()=>{const r=__owl.R();return [r.ok,r.can,r.max]})()"),g.inner_text('#ov h1'))
        except Exception as x: print(k,'stuck',g.inner_text('#ov')[:200])
