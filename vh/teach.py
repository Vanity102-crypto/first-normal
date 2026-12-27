# does the tutorial with real keys, then with real touches
import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
ims=[]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for ph in(0,1):
        c=b.new_context(viewport={'width':390,'height':760} if ph else {'width':1120,'height':700},has_touch=bool(ph));g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///home/claude/vh-preview.html');g.wait_for_timeout(900);cd=c.new_cdp_session(g)
        def run(n): g.evaluate("n=>{for(let i=0;i<n;i++)__vh.tick(1/60)}",n)
        def tch(t,x,y): cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y}]})
        def do(k):
            if not ph: g.keyboard.press({'L':'ArrowLeft','R':'ArrowRight','D':'ArrowDown','S':' ','B':'w','Q':'q'}[k]);return
            if k=='Q': tch('touchStart',330,715);tch('touchEnd',0,0);return
            x,y=195,430;dx,dy={'L':(-70,0),'R':(70,0),'D':(0,70),'B':(0,-70),'S':(0,0)}[k];tch('touchStart',x,y)
            if k!='S': tch('touchMove',x+dx,y+dy)
            tch('touchEnd',0,0)
        def hold(n):
            if ph: tch('touchStart',195,430);run(n);snap();tch('touchEnd',0,0)
            else: g.keyboard.down(' ');run(n);snap();g.keyboard.up(' ')
        def snap():
            g.evaluate("__vh.draw()");g.wait_for_timeout(120);g.evaluate("__vh.draw()");ims.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        def step(): return g.evaluate("(document.getElementById('tc').hidden?'-':document.getElementById('tc').innerText.replace(/\\n+/g,' | '))")
        g.wait_for_timeout(500);g.locator('#b1').tap() if ph else g.keyboard.press('Enter');run(90)
        for a in [['R','L'],['D'],['L'],['S','S','S']]:
            for i,k in enumerate(a):
                if i==0:snap()
                print(step());run(90 if a[0]!='S' else 20);do(k);run(75 if a[0]!='S' else 20)
            run(60)
        run(40);print(step());hold(40);run(110);print(step());run(30);hold(36);run(110);print(step());snap();do('B');run(170);print(step());snap();do('Q');run(200)
        g.wait_for_timeout(300);print(g.evaluate("[document.getElementById('card').innerText.slice(0,40),__vh.SV.taught]"));snap();g.wait_for_timeout(300);g.locator('#b1').click();run(20);g.wait_for_timeout(300);snap();c.close()
n=len(ims)//2;C=Image.new('RGB',(4*544,3*344+2*560),'#808')
for i,a in enumerate(ims[:n]):C.paste(a.resize((540,338)),(i%4*544,i//4*342))
for i,a in enumerate(ims[n:]):C.paste(a.resize((283,552)),(i%7*288,1030+i//7*556))
C.save('/tmp/t.png')
