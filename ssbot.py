from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page();g.goto('http://localhost:8201/static-shift/play/');g.wait_for_timeout(500)
    print(g.evaluate("""()=>{const o=[];for(const smart of[1,.7,0])for(let n=0;n<5;n++){let w=0,pw=0;for(let k=0;k<60;k++){__ss.start(n);const S=__ss.S;let i=0;while(__ss.mode==='play'&&i<4000){i++;
     if(smart&&i%40===0&&!S.black){for(const d of['L','R']){__ss.light(d,1);const here=S.w.some(q=>q.at===d);if(here&&Math.random()<smart&&!S.shut[d])__ss.door(d);if(!here&&S.shut[d])__ss.door(d)}__ss.light('R',1)}
     if(i%40===4)__ss.light('L',0);
     __ss.tick(.1)}if(__ss.mode==='win'){w++;pw+=S.pw}}o.push([smart,n+1,w+'/60',Math.round(pw/(w||1))])}return o.join(' | ')}"""))
