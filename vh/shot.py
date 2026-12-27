# python3 vh/shot.py [name...]   stills of the fights at moments that matter, to /tmp/vs.png. m- in front is a phone
import io,sys
from playwright.sync_api import sync_playwright as S;from PIL import Image
J=sys.argv[1:] or 'cold.L.tell.6 flu.R.tell.8 migraine.H.tell.7 malaria.L.tell.8 tetanus.R.go.5 hiccups.D.tell.9 vertigo.L.tell.8 gout.D.tell.8 ffi.R.tell.8 yours.L.tell.9 rabies.0 title'.split()
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']);ims=[]
    for ph in(0,1):
        L=[j for j in J if j.startswith('m-')==bool(ph)]
        if not L: continue
        g=b.new_page(viewport={'width':390,'height':760} if ph else {'width':1120,'height':700});g.on('console',lambda m:print(m.text[:300]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        g.add_init_script("window.requestAnimationFrame=()=>0;localStorage['fn.intro.visiting-hours']=1");g.goto('http://localhost:8201/visiting-hours/play/');g.wait_for_timeout(700)
        g.evaluate("document.querySelectorAll('[style*=\"2147483647\"],.fn-intro').forEach(e=>e.remove());__vh.mute()")
        for j in L:
            q=j.replace('m-','').split('.')
            g.evaluate("""q=>{const V=__vh;V.clr();const R=n=>{for(let i=0;i<n;i++)V.tick(1/60)};if(q[0]==='title'){V.title();R(40);return V.draw()}if(q[0]==='walk'){V.walk(3);R(60);return V.draw()}V.fight(q[0],{});const f=V.F;f.first=false;R(20);f.say('');document.getElementById('hint').hidden=true;if(q[0]==='rabies'){f.far=.32;f.ring=.5;f.mode='shots'}else if(q[1]==='open'){f.a=null;f.open=1.5;f.od=2}else if(q[1]==='burn'){f.a=null;f.burn=1.2}else{const pr=+('.'+q[3]);f.a={k:q[1],real:q[1],ph:q[2],t:pr*.9,d:.9,p:pr};f.gl=pr>.85?.13:0;f.glk=q[1]}f.hp-=3;f.po=.5;if(q[4]==='coat')f.coat=1;if(q[4]==='flip')f.tk=Math.PI;if(q[4]==='hurt'){f.go=1;f.kick=.8}V.draw()}""",q)
            g.evaluate('__vh.draw()');g.wait_for_timeout(150);g.evaluate('__vh.draw()');r=g.screenshot();ims.append(Image.open(io.BytesIO(r)).convert('RGB'))
    n=3;W=640;y=0;rows=[]
    c=Image.new('RGB',(n*(W+4),2600),'#808');x=0;mh=0
    for a in ims:
        if a.width<500:a=a.resize((312,608))
        else:a=a.resize((W,400))
        if x+a.width>c.width:x=0;y+=mh+4;mh=0
        c.paste(a,(x,y));x+=a.width+4;mh=max(mh,a.height)
    c.crop((0,0,c.width,y+mh)).save('/tmp/vs.png')
