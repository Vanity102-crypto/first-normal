from playwright.sync_api import sync_playwright as S
import sys
P=['','posters/','jars/','slips/','archive/','poems/','one-line-world/','world.html','privacy/','player/?g=terminus','flyting/','fractal/','school/','spiral/','waterlogged/']+[k+'/' for k in 'terminus proper-conduct kemetropolis dept-of-buttons model-citizen extinction-run flop-trot stillfall old-blood cartographers-table the-draw novares copy-it-wrong visiting-hours'.split()]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    for w in(1440,390):
        g=b.new_page(viewport={'width':w,'height':844})
        for u in P:
            r=g.goto('http://localhost:8201/'+u);g.wait_for_timeout(200)
            if r.status!=200: print(u,r.status);continue
            v=g.evaluate("(()=>{const s=[...document.querySelectorAll('svg')].filter(e=>e.getAttribute('viewBox')==='0 0 37 38').map(e=>e.getBoundingClientRect()).sort((a,b)=>a.y-b.y)[0];return s?[s.x,s.y,s.width].map(Math.round):null})()")
            if v!=[20,12,30]: print(w,u or 'home',v)
