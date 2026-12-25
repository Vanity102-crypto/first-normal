from playwright.sync_api import sync_playwright as S
from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=Image.new('RGB',(1920,810));n=0;er=[]
    def shot(g,w=640,h=400):
        global n
        g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');a.thumbnail((w,h));c.paste(a,((n%3)*640,(n//3)*405));n+=1
    g=b.new_page(viewport={'width':1280,'height':800});g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8201/static-shift/play/');g.evaluate("localStorage.setItem('staticshift.nights','7')");g.reload();g.wait_for_timeout(900);shot(g)
    g.evaluate("__ss.start(6);__ss.S.next=.1");g.wait_for_timeout(900);shot(g);g.keyboard.press('f');g.wait_for_timeout(500);print(g.inner_text('#say'));g.evaluate("__ss.S.dimAt=.01");g.wait_for_timeout(350);shot(g)
    g.keyboard.press(' ');g.wait_for_timeout(500);shot(g);g.evaluate("__ss.die()");g.wait_for_timeout(2000);shot(g);g.wait_for_timeout(2200)
    # speed bot: does each night still end in a win for a decent player?
    r=g.evaluate("""()=>{const o=[];for(const n of [0,2,4,5,6]){let w=0;for(let t=0;t<30;t++){__ss.start(n);let k=0,tm=0;while(__ss.mode==='play'&&k++<9000){__ss.tick(1/30);tm+=1/30;const s=__ss.S;if(!s)break;if(k%12)continue;const d=s.w.filter(q=>q.at==='L'||q.at==='R').map(q=>q.at);for(const x of['L','R']){const want=d.includes(x)&&Math.random()<.45;if(want&&!s.shut[x])__ss.door(x);else if(!d.includes(x)&&s.shut[x])__ss.door(x)}}if(__ss.mode==='win')w++}o.push([n,w])}return o}""");print('bot wins of 30',r);g.wait_for_timeout(300)
    g=b.new_page(viewport={'width':390,'height':800});g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8201/static-shift/play/');g.wait_for_timeout(600);g.evaluate("__ss.start(5);__ss.S.next=.1");g.wait_for_timeout(700);shot(g)
    print(er);c.save('/tmp/z.png')
