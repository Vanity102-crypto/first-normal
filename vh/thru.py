# go through the whole game in a real page: every fight, every card, the ending, night shift, losing. stepped by hand.
from playwright.sync_api import sync_playwright as S
from PIL import Image
sh=[]
def main(p):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for vw in ((1120,700),(390,760)):
        g=b.new_page(viewport={'width':vw[0],'height':vw[1]});g.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        g.add_init_script("window.requestAnimationFrame=()=>0;localStorage['fn.intro.visiting-hours']=1;if(!localStorage['visiting.v1'])localStorage['visiting.v1']=JSON.stringify({v:4,taught:1,prev:0});window.__q=[];const st=setTimeout;window.setTimeout=(f,m)=>{__q.push([f,(window.__n||0)+(m||0)]);return __q.length};window.clearTimeout=i=>{if(__q[i-1])__q[i-1][0]=null};window.__run=(n)=>{for(let i=0;i<n;i++){__n=(window.__n||0)+16.67;__vh.tick(1/60);for(const e of __q)if(e[0]&&e[1]<=__n){const f=e[0];e[0]=null;f()}}}")
        g.goto('http://localhost:8201/visiting-hours/play/')
        g.evaluate("__vh.mute();document.querySelectorAll('body>div').forEach(e=>{if(e.id!=='ui')e.remove()})")
        def snap(n):
            g.evaluate("__vh.draw()");g.wait_for_timeout(60);g.evaluate("__vh.draw()");g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');sh.append((vw[0],n,a))
        AUTO="""()=>{let la=null,nh=0;window.__auto=()=>{const V=__vh,f=V.F;if(f&&f.fin===1)V.act('S');if(!f||f.over)return;if(f.fuel>=f.need)V.act('B');const fl=Math.cos(f.tk||0)<0,go=m=>V.act(fl?({L:'R',R:'L'}[m]||m):m),a=f.a;if(a&&a!==la&&a.ph==='tell'&&a.real&&!a.slip&&a.t>.3){const m={L:'R',R:'L',H:'D',D:'D'}[a.real];if(f.lock[m])go(m);else{go(m);la=a}}else if((f.open>0||f.vul>0||f.frz>0)&&f.t>nh){V.act('S');V.release?.();nh=f.t+.28}if(nh>f.t+1)nh=0;if(f.mode==='shots'&&Math.abs(f.ring)<.05)V.act('S');if(f.mode==='hold'&&f.hold>=1&&window.__hit)V.act('S')}}""";g.evaluate(AUTO)
        C="e=>{const b=document.querySelector(e);if(!b||b.disabled)throw Error('no '+e);b.click()}"
        def click(q): g.wait_for_timeout(450);g.evaluate(C,q)
        snap('title');click('#b1');snap('n1');log=[];lost=0;n=0
        while n<95:
            n+=1;h=g.evaluate("document.getElementById('card').className")
            if h=='bo' and g.evaluate("!__vh.run.L"):
                T=g.evaluate("[...document.querySelectorAll('[data-f]')].map(e=>e.textContent)");assert len(T)==10
                k=g.evaluate("__vh.COUNT[__vh.run.n-1]")
                g.wait_for_timeout(450)
                for i in range(k): g.evaluate(C,f'[data-f="{(i*3+n)%10}"]')
                if len(log) in(0,30): snap('feel')
                click('#b1');continue
            if h=='bo':
                r=g.evaluate("[__vh.run.n,__vh.run.turn,__vh.run.l,__vh.run.fl,__vh.run.L.length]");L=g.evaluate("[...document.querySelectorAll('[data-p]:not([disabled])')].map(e=>e.dataset.p)")
                if r[0]==6 and r[1]==2 and vw[0]>500 and not lost:  # come back tomorrow
                    g.reload();g.evaluate(AUTO);g.wait_for_timeout(300);click('#b1');assert g.evaluate("[__vh.run.n,__vh.run.turn,__vh.run.l,__vh.run.fl,__vh.run.L.length]")==r;lost=1;print('reload ok')
                if r[0] in(5,10) and r[1]==1: snap('list')
                click(f'[data-p="{L[len(L)//2]}"]');g.evaluate("__run(300)")
                if r[0]==2 and r[1]==0 and vw[0]>500: g.evaluate("__vh.F.lights=1;__vh.F.fl=0")
                for _ in range(240):
                    x=g.evaluate("()=>{for(let i=0;i<60;i++){if(document.getElementById('card').hidden)__auto();__run(1)}return[document.getElementById('card').hidden,__vh.F&&__vh.F.k,__vh.F&&__vh.F.mode,__vh.F&&__vh.F.lights]}")
                    if not x[0] or x[2]=='sit':break
                log.append((r,x[1],x[3]))
                if x[2]=='sit':
                    g.evaluate("__run(460)");snap('sat')
                    for _ in range(4):g.evaluate("__vh.act('S');__run(25)")
                    g.evaluate("__run(560)");snap('end');print(g.evaluate("[document.getElementById('card').innerText,__vh.SV.nb,__vh.run]"));break
            elif h=='lo': snap('lost');print('fell',log[-1]);click('#b1');g.evaluate("__run(60)");[g.evaluate("()=>{for(let i=0;i<60;i++){if(document.getElementById('card').hidden)__auto();__run(1)}}") for _ in range(90) if g.evaluate("document.getElementById('card').hidden")]
            elif h=='wo':
                t=g.locator('[data-t]').count()
                if t and len(log)<4 or len(log)==1: snap('card')
                click('[data-t]' if t else '#b1')
            else: print('??',h,g.evaluate("document.getElementById('card').innerText"));break
        print(vw,len(log),'patients, last',log[-1]);g.close()
with S() as p:
    try: main(p)
    except Exception as e: print('STOPPED',str(e)[:200])
W=[x for x in sh if x[0]>500];N=[x for x in sh if x[0]<500]
c=Image.new('RGB',(5*390,-(-len(W)//5)*246+2*330),'#808')
for i,(_,n,a) in enumerate(W):a.thumbnail((386,242),1);c.paste(a,(i%5*390,i//5*246))
y=-(-len(W)//5)*246
for i,(_,n,a) in enumerate(N):a.thumbnail((166,326),1);c.paste(a,(i%11*172,y+i//11*330))
c.save('/tmp/z.png')
