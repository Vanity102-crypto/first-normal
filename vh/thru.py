# go through the whole game in a real page: every fight, every card, the ending, night shift, losing. stepped by hand.
from playwright.sync_api import sync_playwright as S
from PIL import Image
sh=[]
def main(p):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for vw in ((1120,700),(390,760)):
        g=b.new_page(viewport={'width':vw[0],'height':vw[1]});g.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        g.add_init_script("window.requestAnimationFrame=()=>0;window.__q=[];const st=setTimeout;window.setTimeout=(f,m)=>{__q.push([f,(window.__n||0)+(m||0)]);return __q.length};window.clearTimeout=i=>{if(__q[i-1])__q[i-1][0]=null};window.__run=(n)=>{for(let i=0;i<n;i++){__n=(window.__n||0)+16.67;__vh.tick(1/60);for(const e of __q)if(e[0]&&e[1]<=__n){const f=e[0];e[0]=null;f()}}}")
        g.goto('http://localhost:8201/visiting-hours/play/')
        g.evaluate("__vh.mute();document.querySelectorAll('body>div').forEach(e=>{if(e.id!=='ui')e.remove()})")
        def snap(n):
            g.evaluate("__vh.draw()");g.wait_for_timeout(60);g.evaluate("__vh.draw()");g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');sh.append((vw[0],n,a))
        g.evaluate("""()=>{let la=null,nh=0;window.__auto=()=>{const V=__vh,f=V.F;if(f&&f.fin===1)V.act('S');if(!f||f.over)return;if(f.fuel>=f.need)V.act('B');const fl=Math.cos(f.tk||0)<0,go=m=>V.act(fl?({L:'R',R:'L'}[m]||m):m),a=f.a;if(a&&a!==la&&a.ph==='tell'&&a.real&&!a.slip&&a.t>.3){const m={L:'R',R:'L',H:'D',D:'L'}[a.real];if(f.lock[m])go(m);else{go(m);la=a}}else if((f.open>0||f.vul>0||f.frz>0)&&f.t>nh){V.act('S');V.release();nh=f.t+.28}if(nh>f.t+1)nh=0;if(f.mode==='shots'&&Math.abs(f.ring)<.05)V.act('S');if(f.mode==='hold'&&f.hold>=1&&window.__hit)V.act('S')}}""")
        snap('title');g.evaluate('''document.querySelector('#b1').click()''');g.evaluate("__run(60)");snap('hall')
        for i in range(11):
            g.evaluate("__run(300)")
            if i==0 and vw[0]>500: # lose once on purpose
                g.evaluate('__vh.F.first=false;__vh.fight("flu");__vh.F.lights=1')
                for _ in range(60):
                    if g.evaluate("__vh.F&&__vh.F.over==='lost'"): break
                    g.evaluate("__run(60)")
                g.evaluate("__run(100)")
                if g.locator('#card h2').count(): snap('lost');g.evaluate('__vh.fight("cold")')
                else: print('could not lose',g.evaluate("[__vh.scene,__vh.F&&__vh.F.lights,__vh.F.t]"))
            g.evaluate("__run(60)") if i else None
            if i==5: g.evaluate("for(let i=0;i<200;i++){__auto();__run(1)}");snap('mid');g.evaluate("document.getElementById('pz').click()");snap('pause');g.evaluate("document.getElementById('b1').click()")
            g.evaluate("window.__hit=%d"%(i%2 if vw[0]<500 else 0))
            for _ in range(200):
                r=g.evaluate("()=>{for(let i=0;i<60;i++){__auto();__run(1)}return[__vh.scene,__vh.F&&__vh.F.over,document.getElementById('card').hidden,__vh.F&&__vh.F.k,__vh.F&&__vh.F.hp]}")
                if not r[2]: break
                if r[3]=='yours' and r[4]<=0: break
            print(vw[0],i,r)
            if i in(0,1,4,8): snap('won'+str(i))
            if r[3]=='yours': break
            g.evaluate('''document.querySelector('#card [data-t]').click()''') if g.locator('#card [data-t]').count() else g.evaluate('''document.querySelector('#b1').click()''')
        print(g.evaluate('[__vh.F.over,__vh.F.mode,__vh.scene]'));g.evaluate("__run(260)");snap('sat');g.evaluate("__run(380)");
        snap('locks')
        for _ in range(6): g.evaluate("__vh.act('S');__run(25)")
        g.evaluate("__run(60)");snap('out');print(g.evaluate('[__vh.F.over,__vh.F.mode,__vh.scene,__vh.pl.cool,document.getElementById("sub").textContent,__q.slice(-6).map(e=>[!!e[0],e[1]-__n])]'));g.set_default_timeout(3000);g.evaluate("__run(560)");snap('end')
        print('END',g.evaluate('[__vh.scene,document.getElementById("card").innerText,document.getElementById("card").hidden]'))
        g.evaluate('''document.querySelector('#b3').click()''');snap('rounds');g.evaluate('''document.querySelector('#b1').click()''');snap('title2');g.evaluate('''document.querySelector('#b2').click()''');g.evaluate("__run(100)");snap('night')
        print(g.evaluate("[__vh.F.night,__vh.F.hp,localStorage['visiting.v1']]"));g.close()
with S() as p:
    try: main(p)
    except Exception as e: print('STOPPED',str(e)[:200])
W=[x for x in sh if x[0]>500];N=[x for x in sh if x[0]<500]
c=Image.new('RGB',(5*390,-(-len(W)//5)*246+2*330),'#808')
for i,(_,n,a) in enumerate(W):a.thumbnail((386,242),1);c.paste(a,(i%5*390,i//5*246))
y=-(-len(W)//5)*246
for i,(_,n,a) in enumerate(N):a.thumbnail((166,326),1);c.paste(a,(i%11*172,y+i//11*330))
c.save('/tmp/z.png')
