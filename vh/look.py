import sys
from playwright.sync_api import sync_playwright as S
from PIL import Image
# one still per boss at a chosen moment, clock driven by hand
SH=[('cold','L',0),('cold','burn',0),('flu','char',0),('flu','H',0),('migraine','burn',0),('yours','both',0),('cold','L',1),('flu','burn',1)]
if len(sys.argv)>1: SH=[x for x in SH if x[0] in sys.argv[1].split(',')]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=Image.new('RGB',(4*484,-(-len(SH)//4)*304),'#808')
    for i,(k,m,ph) in enumerate(SH):
        g=b.new_page(viewport={'width':390,'height':760} if ph else {'width':1120,'height':700});g.on('pageerror',lambda e:print(k,'ERR',str(e)[:300]));g.on('console',lambda e:print(k,e.text[:300]) if e.type=='error' else None);g.add_init_script("window.__raf=requestAnimationFrame;window.requestAnimationFrame=()=>0");g.goto('http://localhost:8201/visiting-hours/play/');g.wait_for_timeout(500)
        g.evaluate("""([k,m])=>{const V=__vh;document.querySelectorAll('.fn-intro').forEach(e=>e.parentElement.remove());V.mute();const T=(n)=>{for(let i=0;i<n;i++)V.tick(1/60)};if(k==='title')return T(100);if(k==='walk'){V.walk(m);return T(60)}V.fight(k,{});V.F.fuel=2;T(40);const f=V.F;f.over='x';f.first=false;const A=(q,ph,p,o={})=>{f.a={k:q,real:q,ph,t:0,d:1,p,...o}};f.lights=4;f.goneK=0;
         if('LRHD'.includes(m)&&m)A(m,m==='H'?'go':'tell',m==='H'?.45:.95);if(m==='hold'){f.hold=1;f.mode='hold'}if(m==='blue'){f.coat=1;f.open=1;f.od=1}if(m==='dark'){f.dk=1;f.open=1}if(m==='slip'){A('R','tell',1);f.slip=1}if(m==='open'){f.open=1;f.talkT=0;f.talk('open',2)}if(m==='burn'){f.burn=1.2;f.fuel=0;f.talk('burn',2);f.over=''}if(m==='fin'){f.over='';f.hp=0;f.win('hit')}if(m==='char'){f.over='';f.hp=0;f.win('hit');f.light();f.char=.45;f.dead=0}if(m==='both'){f.both=1;f.fuel=0}if(m==='H')f.fuel=5;if(k==='rabies'){f.far=.32;f.ring=.5;f.mode='shots';f.over=''}if(k==='migraine'&&m==='L')f.auraK=1;f.fever=k==='malaria'?1:0;f.clock=.3;f.len=58}""",[k,m])
        g.evaluate("()=>{if(__vh.F&&__vh.F.fuel===5)document.getElementById('tb').className='rd';if(__vh.F){document.getElementById('tb').style.setProperty('--f',__vh.F.fuel/5)}__vh.draw()}");g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');a.thumbnail((480,300),1);c.paste(a,((i%4)*484,(i//4)*304));g.close()
    c.save('/tmp/z.png')
