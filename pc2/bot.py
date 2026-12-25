import sys
from playwright.sync_api import sync_playwright as S
from PIL import Image
mode=sys.argv[1];vw,vh=map(int,sys.argv[2].split('x'))
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[];er=[]
    g=b.new_page(viewport={'width':vw,'height':vh});g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(500)
    ov="(()=>{const o=[];document.querySelectorAll('#task *,#note *,#full *,#bar *,#toast *').forEach(e=>{if(e.closest('svg')||!e.offsetParent)return;const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+2||r.left<-2)||e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).overflowX==='visible'&&getComputedStyle(e).display!=='inline')o.push(e.tagName+'.'+e.className+':'+(e.textContent||'').slice(0,20))});return o})()"
    def sh():
        g.screenshot(path='/tmp/a_%s.png'%mode);L.append(Image.open('/tmp/a_%s.png'%mode).convert('RGB'));o=g.evaluate(ov)
        if o: print('OVER',len(L),o[:4])
    g.evaluate('__pc.T.nonight=1');g.fill('#nm0','Sam');g.click('text=Start the job')
    seen=None;st=0
    for q in range(6000):
        g.wait_for_timeout(35)
        if g.evaluate("!document.querySelector('#full').hidden&&/Let her drive/.test(document.querySelector('#full').textContent)"):
            g.wait_for_timeout(200);w=g.inner_text('#full h1');g.click('text=Let her drive')
            if w=='Fold': break
            continue
        if g.evaluate("!document.querySelector('#full').hidden&&/While you were asleep/.test(document.querySelector('#full').textContent)"):
            g.evaluate("(()=>{const b=[...document.querySelectorAll('#full button')];b[b.length-1].click()})()");continue
        if mode=='cut': g.evaluate("__pc.SW().forEach(s=>!s.k.ok&&s.fill&&s.d.click())")
        k=g.evaluate("(()=>{const k=__pc.k(),t=document.querySelector('#task');return k&&t?[k.s,k.ok||0,document.querySelector('#cut').disabled?1:0,document.querySelector('.go.arm')?1:0,document.querySelectorAll('.opt').length,k.o?k.o[0]:'']:null})()")
        if not k: continue
        if k[0]!=seen: seen=k[0];st=0
        g.evaluate("v=>__pc.T.fast=v",0 if (not k[1] and st==0) else 1)
        if not k[1] and k[3] and not k[2] and st==0:
            g.wait_for_timeout(500);sh();st=1
            if mode=='cut': g.click('#cut')
        if k[4] and st==1: g.wait_for_timeout(120);sh();st=2;g.get_by_role('button',name=k[5],exact=True).click()
        elif not k[1] and mode=='let' and k[3] and k[2] and st==1: st=2;g.wait_for_timeout(60);sh()
    print(g.evaluate("__pc.S()"))
    g.evaluate("__pc.T.fast=0");g.wait_for_timeout(600);sh();c=g.locator('.call');c.focus()
    for i in range(24): g.keyboard.press('ArrowRight')
    g.wait_for_timeout(400);sh();g.wait_for_timeout(6500);sh();g.wait_for_function('window.__pc.fight&&window.__pc.fight.over===0',timeout=40000);g.wait_for_timeout(2500);sh();g.evaluate('v=>{__pc.T.bossend=v;__pc.T.fast=1}',1 if mode=='cut' else 0);g.wait_for_timeout(150);g.evaluate('__pc.T.fast=0');mode=='cut' and g.wait_for_selector('#fold',timeout=40000);g.wait_for_timeout(500);sh()
    if mode=='cut':
        m=min(vw*.9,vh*.66);sz=[m,m];cy=(vh-90)/2+20
        for i in range(4):
            v=i%2;x=vw/2-(0 if v else sz[0]/2)+(0);y=cy-(sz[1]/2 if v else 0);D=sz[v]*.8;g.mouse.move(x+4,y+4);g.mouse.down()
            for z in range(1,9):
                g.mouse.move(x+4+(0 if v else D*z/8),y+4+(D*z/8 if v else 0));g.wait_for_timeout(16)
                if z==5 and i<2: sh()
            g.mouse.up();sz[v]/=2;g.wait_for_timeout(350)
        g.wait_for_selector('text=Now what');g.wait_for_timeout(300);sh();g.locator('.bt.o').last.click()
    else: g.wait_for_selector('text=Signed in',timeout=30000)
    g.wait_for_timeout(500);sh();print('ERR',er);w=320 if vw>800 else 150;h=round(w*vh/vw);n=6 if vw>800 else 12
    c=Image.new('RGB',(n*(w+5),(len(L)+n-1)//n*(h+5)),'#888')
    for i,a in enumerate(L): c.paste(a.resize((w,h),1),(i%n*(w+5),i//n*(h+5)))
    c.save(sys.argv[3])
