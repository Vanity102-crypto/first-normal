import sys;from playwright.sync_api import sync_playwright as S
B="""([seed,rnd])=>{const cc=document.createElement('canvas');cc.width=cc.height=2;stain=()=>cc;splat=()=>{};soft=()=>{};Math.random=RNG(seed);const b=__bl;b.start('');let d=0;while(!b.ended&&d<900){const c=b.cur;if(c){let best=null;for(const q of b.B)if(q.s===c.s&&(!best||q.y<best.y))best=q;let x;if(best&&Math.random()>rnd)x=best.x;else{let lo=-1;for(let k=0;k<9;k++){const X=20+k*45;let top=490;for(const q of b.B)if(Math.abs(q.x-X)<b.RAD[q.s]+b.RAD[c.s]*.6)top=Math.min(top,q.y-b.RAD[q.s]);if(top>lo){lo=top;x=X}}x+=Math.random()*20}b.at(x);b.step(.45);b.drop();d++}for(let k=0;k<20;k++)b.step(.034);}return[d,b.score]}"""
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto('http://localhost:8201/blot/play/');g.wait_for_timeout(1000)
    for r in(.05,.3):
        L=[g.evaluate(B,[i+1,r]) for i in range(10)];print(r,sorted(x[0] for x in L),sorted(x[1] for x in L))
