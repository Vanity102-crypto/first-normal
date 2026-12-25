from playwright.sync_api import sync_playwright as P
from PIL import Image
B='http://localhost:8201/';A=[]
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def go(n,W,H,fs):
        g=b.new_page(viewport={'width':W,'height':H});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(B+n+'/play/');g.wait_for_timeout(1300);o=[]
        for i,f in enumerate(fs):
            if f:
                try: g.evaluate(f)
                except Exception as e: print(n,str(e)[:100])
                g.wait_for_timeout(1100)
            q=f'/tmp/q_{n}_{W}_{i}.png';g.screenshot(path=q);o.append(q)
        print(n,W,er,g.evaluate('document.documentElement.scrollWidth-innerWidth'));return o
    nv=["","document.querySelectorAll('input').forEach(i=>{i.value='Kep';i.dispatchEvent(new Event('input',{bubbles:true}))});document.querySelector('.ob-open').click()","scrollTo(0,900)","scrollTo(0,2600)"]
    tm=["document.querySelectorAll('.pri')[document.querySelectorAll('.pri').length-1].click();for(const x of document.querySelectorAll('button'))if(/Wake up/.test(x.textContent))x.click()"]
    cz=[""];dr=["","scrollTo(0,900)"]
    A.append(go('novares',1280,800,nv));A.append(go('cartographers-table',1280,800,cz)+go('the-draw',1280,800,dr)+go('terminus',1280,800,tm))
    M=go('novares',390,800,nv[:3])+go('cartographers-table',390,800,cz)+go('the-draw',390,800,dr)
im=Image.new('RGB',(1600,1050))
for r,R in enumerate(A):
    for i,f in enumerate(R[:4]): im.paste(Image.open(f).convert('RGB').resize((400,250)),(i*400,r*250))
for i,f in enumerate(M): im.paste(Image.open(f).convert('RGB').resize((258,530)),(i*266,510))
im.save('/tmp/x.png')
