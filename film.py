import base64,subprocess,os,sys,shutil,time
from playwright.sync_api import sync_playwright as P
B='http://localhost:8201/';OUT='/fnw/vid/'
def ev(g,js,a=None):
    try: return g.evaluate(js,a)
    except Exception as e: print('  js',str(e)[:110])
CL="t=>{const b=[...document.querySelectorAll('button,a,[role=button]')].filter(e=>e.offsetParent&&!e.disabled).find(e=>new RegExp(t,'i').test(e.textContent));if(b)b.click();return !!b}"
def drag(g,pts,step=10,wait=8):
    g.mouse.move(*pts[0]);g.mouse.down()
    for a,b in zip(pts,pts[1:]):
        for i in range(1,step+1): g.mouse.move(a[0]+(b[0]-a[0])*i/step,a[1]+(b[1]-a[1])*i/step);g.wait_for_timeout(wait)
    g.mouse.up()
def oldblood(g,go):
    ev(g,CL,'Begin the camp');g.wait_for_timeout(200);ev(g,CL,'March with');g.wait_for_timeout(200);ev(g,CL,'March to');g.wait_for_timeout(500);go()
    for i in range(3): g.locator('.trayb').first.click();g.wait_for_timeout(420);g.locator('.tile.ok').nth([0,1,3][i]%max(1,g.locator('.tile.ok').count())).click();g.wait_for_timeout(420)
    ev(g,CL,'Begin the siege');g.wait_for_timeout(900)
    for i in range(5): ev(g,CL,'^Clash');g.wait_for_timeout(1250)
def static(g,go):
    g.fill('#nm0','Sam');ev(g,CL,'Start the job');g.wait_for_timeout(400);ev(g,"__pc.T.slow=0");ev(g,CL,'Let her drive');g.wait_for_timeout(500);go()
    g.wait_for_function("document.querySelectorAll('.tog.on').length==3",timeout=20000);g.wait_for_timeout(900);g.click('#cut');g.wait_for_timeout(1300);ev(g,CL,'Turn the third one off');g.wait_for_timeout(2600)
PLO=__import__('re').search('PL="""(.*?)"""',open('/fnw/owl/shot.py').read(),16).group(1)
def terminus(g,go):
    g.evaluate("__owl.start({...__owl.N[6],g:1.5,v:.3},6)");g.evaluate("f=>{const F=eval(f);window.__i=setInterval(F,30)}",PLO);g.wait_for_timeout(3600);go();g.wait_for_timeout(10900)
def novares(g,go):
    ev(g,nvstart);g.wait_for_timeout(5200);go();g.wait_for_timeout(500);g.mouse.move(640,500)
    for i in range(8): g.mouse.wheel(0,60);g.wait_for_timeout(50)
    for i in range(4): ev(g,"i=>document.querySelectorAll('.task')[i]?.click()",i);g.wait_for_timeout(650)
    ev(g,"document.querySelector('.settle')?.click()");g.wait_for_timeout(1700)
    for i in range(26): g.mouse.wheel(0,55);g.wait_for_timeout(45)
nvstart="document.querySelectorAll('input').forEach(i=>{i.value='Kep';i.dispatchEvent(new Event('input',{bubbles:true}))});document.querySelector('.ob-open').click()"
import math,random
def carto(g,go):
    ev(g,"document.querySelector('.canvas-wrap').style.outline=''");g.keyboard.press('b');ev(g,"[...document.querySelectorAll('.tool-btn')][1].click()");g.wait_for_timeout(200);go()
    def blob(cx,cy,r):
        pts=[(cx+math.cos(a/2.2)*r*(a/34)*(1+.25*math.sin(a)),cy+math.sin(a/2.2)*r*.8*(a/34)) for a in range(35)];drag(g,pts,2,3)
    ev(g,"(()=>{const r=document.querySelector('.dock input[type=range]');if(r){r.value=r.max;r.dispatchEvent(new Event('input',{bubbles:true}))}})()")
    for n,(x,y,r) in enumerate([(330,300,95),(520,260,80),(470,470,100),(700,400,95)]):
        blob(x,y,r);ev(g,CL,'New (nation|province|realm)|\\+ (nation|new)');g.wait_for_timeout(120)
        ev(g,"n=>{const s=document.querySelectorAll('.dock .swatch');s[(n*3+2)%s.length]?.click()}",n);g.wait_for_timeout(120)
    g.wait_for_timeout(700)
def draw(g,go):
    go();g.wait_for_timeout(500)
    for i in range(3): ev(g,CL,'^Draw a birth');g.wait_for_timeout(1700)
    for v in ('10th','50th','90th'): ev(g,CL,'^'+v);g.wait_for_timeout(800)
def buttons(g,go):
    ev(g,CL,'Start my shift');g.wait_for_timeout(700)
    for i in range(14):
        if not ev(g,CL,'^(Next|Go on|OK|Skip|Continue)'): g.mouse.click(1100,740)
        g.wait_for_timeout(260)
    go()
    for i in range(3): g.wait_for_timeout(1300);g.keyboard.press(['ArrowLeft','ArrowRight'][i%2]);g.wait_for_timeout(1900);ev(g,CL,'^(Next|Go on|OK|Continue)')
def kem(g,go):
    N="n=>{window.KEMET_NOPAUSE=1;const G=KEMET.G;G.go(n);G.chap=null;G.cut=null;KEMET.step(8,1/30);for(let i=0;i<14&&G.scene.dialogue;i++){dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));KEMET.step(3);dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));KEMET.step(3)}G.chap=null;G.cut=null}"
    ev(g,N,'Walk');g.wait_for_timeout(400);go();g.keyboard.down('d');g.wait_for_timeout(2600);g.keyboard.up('d')
    for n in('Condor','NileDrift','Valley','Raymi'): ev(g,N,n);g.keyboard.down('d');g.wait_for_timeout(1000);g.keyboard.up('d');g.keyboard.down('a');g.wait_for_timeout(1000);g.keyboard.up('a')
def flop(g,go):
    ev(g,CL,'^Play');g.wait_for_timeout(1500);go();g.wait_for_timeout(2000);drag(g,[(640,400),(700,180),(900,200),(760,420)],14,16);g.wait_for_timeout(1300);drag(g,[(560,430),(480,160),(820,140)],14,16);g.wait_for_timeout(2200)
def flyting(g,go):
    g.click('.rival');g.wait_for_timeout(900);go();
    for k in range(2):
        w=(ev(g,"[...document.querySelectorAll('mark')].pop()?.textContent") or '').strip(' .,!?').lower();L={'ditch':'You reek so bad the fleas on you all itch','goat':'Your singing sticks like gravel in your throat','ago':'You talk so slow my beard began to grow','head':'Your brother sold your wits to buy some bread'};g.locator('textarea').press_sequentially(L.get(w,'You brag and bleat and badly miss the beat'),delay=42);g.wait_for_timeout(300);g.keyboard.press('Enter');g.wait_for_timeout(2300)
def ext(g,go):
    f=lambda p,i=0:ev(g,"([p,i])=>{const e=[...document.querySelectorAll('[data-act]')].filter(e=>e.dataset.act.startsWith(p)&&e.offsetParent)[i];e&&e.click()}",[p,i])
    f('newgame');g.wait_for_timeout(300);f('plan',1);f('tostarter');g.wait_for_timeout(400);go();g.wait_for_timeout(2000);f('pick');g.wait_for_timeout(500);f('begin');g.wait_for_timeout(2300)
    for i in range(4): f('door',i%2);g.wait_for_timeout(1200);ev(g,"(()=>{const e=[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent&&!/mute|menu|quiz|inspect|door|index|suppl|board|aband/.test(e.dataset.act))[0];e&&e.click()})()");g.wait_for_timeout(900)
def fractal(g,go):
    ev(g,CL,'^New run');g.wait_for_timeout(3500)
    for rnd in range(3):
        pts=ev(g,"""()=>{const T=[...document.querySelectorAll('#map path.t[data-i]')].map(e=>({v:(e.getAttribute('d').match(/-?[\\d.]+[ ,]-?[\\d.]+/g)||[]),e})),N=T.map((t,i)=>T.map((u,k)=>k!==i&&t.v.filter(q=>u.v.includes(q)).length>=2?k:-1).filter(k=>k>=0));const C=T.map(t=>{const p=t.v.map(q=>q.split(/[ ,]/).map(Number));return[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length]});
         const at=e=>{const b=e.getBBox();const x=b.x+b.width/2,y=b.y+b.height/2;let m=0,d=1e9;C.forEach((c,i)=>{const q=Math.hypot(c[0]-x,c[1]-y);if(q<d){d=q;m=i}});return m};const W=[...document.querySelectorAll('#map path.tring')].map(at);const own=document.querySelector('#paint path[data-i]');let a=own?T.findIndex(t=>t.e.dataset.i===own.dataset.i):W[0];const b=W[0],pv=new Map([[a,-1]]),q=[a];for(let h=0;h<q.length;h++){for(const k of N[q[h]])if(!pv.has(k)){pv.set(k,q[h]);q.push(k)}}let c=b,r=[];while(c>=0&&c!=null){r.push(c);c=pv.get(c)}r.reverse();r.shift();let r2=[];if(W[1]!=null){c=W[1];while(c>=0&&c!=null&&c!==a){r2.push(c);c=pv.get(c)}r2.reverse()}const all=r.concat(r2,N[r[0]]||[],N[r[1]]||[]);const m=document.querySelector('#map').getScreenCTM();return [...new Set(all)].map(i=>[C[i][0]*m.a+m.e,C[i][1]*m.d+m.f])}""")
        if rnd==0: go()
        g.wait_for_timeout(250)
        for x,y in (pts or [])[:22]: g.mouse.move(x,y,steps=4);g.mouse.click(x,y);g.wait_for_timeout(230)
        g.wait_for_timeout(1300);ev(g,CL,'^Stage');g.wait_for_timeout(1500)
def spiral(g,go):
    go();g.wait_for_timeout(7000)
def water(g,go):
    go();g.wait_for_timeout(400)
    for i in range(6): ev(g,CL,'^Send a prompt');g.wait_for_timeout(1300)
def model(g,go):
    g.evaluate("""()=>{document.querySelector('#st').click();const L=[];const rm=ROOMS[0],b=body(rm,12);let k=0,mv=[];for(let t=0;t<270;t++){let a=t%2?(k=(k+1)%8):k;mv.push(a);move(rm,b,a,t)}const D=lessons(rm,12,mv,1);for(let e=0;e<14;e++)S.net.learn(D.concat(workers(3,270,0)),.004);S.score=340;begin(1);for(let i=0;i<34;i++)if(S.B[i].src==='bot')S.B[i].style=i%5<3?1:0;S.lights[0].wait=9;for(let i=0;i<24;i++)step();window.R=setInterval(()=>{if(mode!=='play')return;const b=S.me,p=b.J.p;let a=8;if(b.lit&&p){let m=0;for(let i=1;i<9;i++)if(p[i]>p[m])m=i;a=m}else a=worker(S.rm,b,S.t,b.mm||(b.mm={idle:0}));joy=a==8?null:{on:1,x:DX[a]*50,y:DY[a]*50,sx:-99,sy:-99}},160)}""");g.wait_for_timeout(2300);go();g.wait_for_timeout(10800)
JOBS={'model-citizen':(model,'model-citizen/play/'),'old-blood':(oldblood,'old-blood/play/'),'proper-conduct':(static,'proper-conduct/play/'),'terminus':(terminus,'terminus/play/'),'novares':(novares,'novares/play/'),'cartographers-table':(carto,'cartographers-table/play/'),'the-draw':(draw,'the-draw/play/'),'dept-of-buttons':(buttons,'dept-of-buttons/play/'),'kemetropolis':(kem,'kemetropolis/play/'),'flop-trot':(flop,'flop-trot/play/'),'flyting':(flyting,'flyting/play/'),'extinction-run':(ext,'extinction-run/play/'),'fractal':(fractal,'fractal/play/'),'spiral':(spiral,'spiral/'),'waterlogged':(water,'waterlogged/')}
if __name__=='__main__':
    with P() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for k in sys.argv[1:] or JOBS:
            fn,u=JOBS[k];c=b.new_context(viewport={'width':1280,'height':800},service_workers='block');g=c.new_page();g.goto(B+u);g.wait_for_timeout(1500);fr=[];s=c.new_cdp_session(g)
            def on(e): fr.append((e['metadata']['timestamp'],e['data']));s.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
            s.on('Page.screencastFrame',on);go=lambda:s.send('Page.startScreencast',{'format':'jpeg','quality':88,'maxWidth':1280,'maxHeight':800})
            try: fn(g,go)
            except Exception as x: print(k,'ERR',str(x)[:160])
            s.send('Page.stopScreencast');d=f'/tmp/fr_{k}';shutil.rmtree(d,1);os.makedirs(d);L=[]
            for i,(t,x) in enumerate(fr): open(f'{d}/{i:04}.jpg','wb').write(base64.b64decode(x))
            for i,(t,_) in enumerate(fr): L.append(f"file '{d}/{i:04}.jpg'\nduration {max(.001,min(1.2,(fr[i+1][0]-t) if i+1<len(fr) else .6)):.4f}")
            open(d+'/l.txt','w').write('\n'.join(L)+f"\nfile '{d}/{len(fr)-1:04}.jpg'\n")
            subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',d+'/l.txt','-t','11','-vf','scale=960:600:flags=lanczos,fps=24,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','27','-movflags','+faststart','-an',OUT+k+'.mp4'],check=True)
            print(k,len(fr),'frames',os.path.getsize(OUT+k+'.mp4')//1024,'KB');c.close()
