import sys,random;from playwright.sync_api import sync_playwright as S;from PIL import Image
BOT="""(n)=>{const b=__bl;let d=0;for(let i=0;i<n&&!b.ended;i++){const c=b.cur;if(c){let best=null;for(const q of b.B)if(q.s===c.s&&(!best||q.y<best.y))best=q;let x=best?best.x:Math.random()*b.JW;b.at(x);b.step(.45);b.drop();d++}for(let k=0;k<26;k++)b.step(.03)}return[d,b.score,Math.max(...b.B.map(q=>q.s)),b.ended]}"""
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);L=[]
    for vw,vh in((1280,800),(390,844)):
        c=b.new_context(viewport={'width':vw,'height':vh},has_touch=vw<500);g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.on('console',lambda m:m.type=='error' and print('CON',m.text[:200]));g.goto('http://localhost:8201/blot/play/');g.wait_for_timeout(1500);sh=lambda:(g.screenshot(path='/tmp/a.png'),L.append(Image.open('/tmp/a.png').convert('RGB')))
        sh();print(vw,g.evaluate(BOT,45));g.wait_for_timeout(700);sh();print(g.evaluate(BOT,900));g.wait_for_timeout(1500);sh();g.evaluate("document.getElementById('ac').onclick();document.getElementById('ab').onclick()");g.wait_for_timeout(300);sh() if vw>500 else 0
        c.close()
    b.close()
o=Image.new('RGB',(1932,1000+0),'#888');x=y=0
for i,a in enumerate(L[:4]): o.paste(a.resize((800,500)),(i%2*804,i//2*504))
for i,a in enumerate(L[4:]): o.paste(a.resize((150*2,650)).resize((154,333)) if 0 else a.resize((154*2,667)).crop((0,0,308,333+0)) if 0 else a.resize((154,333)),(1612+0,i*334))
o.save('/tmp/zz.png');[a.save(f'/tmp/bl{i}.png') for i,a in enumerate(L)]
