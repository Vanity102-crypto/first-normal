import sys,time,base64;sys.path.insert(0,'/fnw/tr');from rec import pipe
from playwright.sync_api import sync_playwright as S
src=open('/fnw/in/so2.py').read();exec("def op"+src.split("def op")[1].split("def shot")[0])
BT=open('/tmp/so4d.py').read().split('BOT="""')[1].split('"""')[0]
# same bot, but one step at a time so every step can be filmed
i=BT.index('while(t<240');j=BT.index('return[log');B=BT[:i]+"window.__one=()=>{for(let once=0;once<1;once++){"+BT[BT.index('{',i)+1:BT.rindex('}',0,j)]+"}return [g.story.stage,i,Math.round(t),deaths]}}"
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=op(b,1600,1000);g.set_default_timeout(300000);g.evaluate(f"({B})(0)")
    def skip(s):g.evaluate("n=>{let r;for(let i=0;i<n;i++)r=__one();return r}",int(s*60))
    def roll(nm,k):
        t=time.time();P=pipe(f'/fnw/tr/c60/slightly-off_{nm}.mp4')
        for i in range(int(k*60)):
            d=g.evaluate("()=>{__one();game.draw();return document.getElementById('c').toDataURL('image/jpeg',.94)}");P.stdin.write(base64.b64decode(d.split(',')[1]))
        P.stdin.close();P.wait();print('slightly-off',nm,round(time.time()-t),g.evaluate("__one()"),flush=True)
    skip(2);roll('sun',3.2);skip(9);roll('sun2',3.6);b.close()
