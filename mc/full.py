# a whole game at real speed, following the arrows in the light and doing the cards outside it
from playwright.sync_api import sync_playwright as P
from PIL import Image
import sys
im=Image.new('RGB',(1810,1140),'#888')
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio']);g=b.new_page(viewport={'width':1360,'height':850});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8201/model-citizen/play/');g.wait_for_timeout(700);g.click('#st')
    g.evaluate("""window.k=0;window.R=setInterval(()=>{if(mode!=='play')return;const b=S.me,p=b.J.p;let a=8,t=S.t;if(b.lit&&p){let m=0;for(let i=1;i<9;i++)if(p[i]>p[m])m=i;a=m}else if(S.job&&!S.job.done){const j=S.job.k;if(j=='circle')a=k=(k+1)%8;else if(j=='pace')a=Math.floor(t/5)%2?0:4;else if(j=='zig')a=Math.floor(t/2)%2?1:7;else if(j=='corner'){a=dir(70-b.x,70-b.y);if(b.x<200&&b.y<190)a=8}else{const m=S.job.m||new Set();a=!m.has(1)?4:!m.has(3)?6:!m.has(2)?0:2}if(a<8&&hit(S.rm,b.x+DX[a]*30,b.y+DY[a]*30))a=k=Math.random()*8|0}else a=worker(S.rm,b,t,b.mm||(b.mm={idle:0}));joy=a==8?null:{on:1,x:DX[a]*50,y:DY[a]*50,sx:-99,sy:-99};const q=target();if(q&&q.odd>.6)point(q)},166)""")
    def snap(x,y,w):
        g.screenshot(path='/tmp/a.png');q=Image.open('/tmp/a.png').convert('RGB');im.paste(q.resize((w,round(q.height*w/q.width))),(x,y))
    for n in range(5):
        for _ in range(520):
            g.wait_for_timeout(100)
            if n in(0,3) and g.evaluate("mode=='play'&&S.me.lit&&S.me.meter>1") and n not in er: snap(0 if n==0 else 910,0,900);er.append(n)
            if g.evaluate("mode!=='play'"): break
        if n<4: g.wait_for_selector('#nx:not([disabled])');g.wait_for_timeout(1800);n==0 and snap(0,570,900);print(n+1,g.evaluate("[S.score,S.over,S.found,S.wrong,S.job&&S.job.done,Math.round(S.guess[S.n]*100)]"));g.click('#nx')
    g.wait_for_timeout(900);snap(910,570,560);print(g.evaluate("[S.score,S.clean,S.found,S.wrong,title()]"),[e for e in er if isinstance(e,str)])
    g.evaluate("(()=>{const c=pic();c.id='zz';document.body.append(c);c.style.cssText='position:fixed;inset:0;z-index:99;width:600px;height:600px'})()");g.screenshot(path='/tmp/a.png');im.paste(Image.open('/tmp/a.png').convert('RGB').crop((0,0,600,600)).resize((330,330)),(1475,570))
im.save('/tmp/x.png')
