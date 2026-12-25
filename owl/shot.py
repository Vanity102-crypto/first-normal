from playwright.sync_api import sync_playwright as S
from PIL import Image
PL="""()=>{const o=__owl,R=o.R(),B=o.B();if(!R)return;B.owls.forEach(o.wake);const c=[...R.carts].filter(c=>!c.h).sort((a,b)=>(b.sg===B.ent?0:1)-(a.sg===B.ent?0:1));for(const c of R.carts){const n=c.sg.b;if(!n.ch||c.s/c.sg.L<.55)continue;const i=B.leafOf(c.k),has=p=>p.ch?p.ch.some(has):p.leaf===i;const d=has(n.ch[0])?0:1;if(n.d!==d)o.flip(n)}}"""
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[]
    for vw,vh in((1280,800),(390,844)):
        g=b.new_page(viewport={'width':vw,'height':vh});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/terminus/play/');g.wait_for_timeout(1200)
        sh=lambda:(g.screenshot(path='/tmp/a.png'),L.append(Image.open('/tmp/a.png').convert('RGB')))
        sh();g.click('text=Put on the hat');g.wait_for_timeout(500);sh();g.click('text=Go to work')
        for n in(0,3,6):
            g.evaluate(f'__owl.start(__owl.N[{n}],{n})')
            for i in range(60): g.wait_for_timeout(100);g.evaluate(PL)
            sh()
        g.evaluate('__owl.ticket()');g.wait_for_timeout(300);sh();g.close()
    c=Image.new('RGB',(1940,820+430),'#888')
    for i,a in enumerate(L[:6]): c.paste(a.resize((640,400)),((i%3)*648,(i//3)*406))
    for i,a in enumerate(L[6:]): c.paste(a.resize((196,424)),(i*204,820))
    c.save('/tmp/og.png')
