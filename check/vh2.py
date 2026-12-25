import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
J=[('gout','L','tell',.6),('gout','D','tell',.95),('gout','R','go',.6),('gout','H','tell',.5)]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']);g=b.new_page(viewport={'width':960,'height':600});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.add_init_script("localStorage['fn.intro.visiting-hours']=1");g.goto('http://localhost:8201/visiting-hours/play/');g.wait_for_timeout(2500);g.evaluate("document.querySelectorAll('[style*=\"2147483647\"]').forEach(e=>e.remove());__vh.stop();__vh.mute()");g.wait_for_timeout(300)
    o=Image.new('RGB',(4*484,4*304),'#777');n=0
    def sh():
        global n
        o.paste(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((480,300)),(n%4*484,n//4*304));n+=1
    for k,d,ph,pr in J:
        g.evaluate(f"(()=>{{__vh.fight('{k}');__vh.F.first=false;for(let i=0;i<20;i++)__vh.tick(1/60);const f=__vh.F;f.a={{k:'{d}',real:'{d}',ph:'{ph}',t:.1,d:.3,p:{pr}}};f.gl='{ph}'==='tell'?.13:0;f.glk='{d}';f.st=3;f.hp-=5;f.po=.6;if('{k}'==='vertigo'&&'{d}'==='R')f.tk=Math.PI;if('{k}'==='gout')f.lock.L=3;f.hop='{k}'==='hiccups'?.8:0;document.querySelector('#sub').classList.remove('on');__vh.draw();const q=document.querySelector('#hp')}})()");g.wait_for_timeout(120);sh()
    g.evaluate("(()=>{__vh.walk(3);for(let i=0;i<40;i++)__vh.tick(1/60);__vh.draw()})()");g.wait_for_timeout(200);sh()
    g.evaluate("(()=>{__vh.title();for(let i=0;i<40;i++)__vh.tick(1/60);__vh.draw()})()");g.wait_for_timeout(200);sh()
    print(er);o.save('/tmp/vhs.png')
