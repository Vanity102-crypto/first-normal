from playwright.sync_api import sync_playwright as P
from PIL import Image
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio','--disable-features=WebRtcHideLocalIpsWithMdns']);c=b.new_context(viewport={'width':1100,'height':700});G=[c.new_page() for _ in range(3)];er=[]
    for i,g in enumerate(G): g.on('pageerror',lambda e,i=i:er.append((i,str(e),(e.stack or '')[:200])));g.goto('http://localhost:8201/model-citizen/play/')
    h=G[0];h.click('#fr');h.click('#mk');h.wait_for_timeout(700);code=h.evaluate('Live.code');print('code',code)
    G[1].goto(f'http://localhost:8201/model-citizen/play/#{code}');G[1].reload();G[2].click('#fr');G[2].fill('#cd',code.lower());G[2].click('text=Join')
    h.wait_for_timeout(5000);print('lobby',h.evaluate("document.querySelector('.bd').innerText"));h.click('#gg');h.wait_for_timeout(1500)
    for g in G: g.evaluate("window.K=setInterval(()=>{const a=Math.random()*8|0;joy=Math.random()<.3?null:{on:1,x:DX[a]*50,y:DY[a]*50}},700)")
    h.wait_for_timeout(9000)
    print([g.evaluate("({role:S.role,t:S.t,n:S.B.length,me:[S.me.x|0,S.me.y|0],i:S.B.indexOf(S.me),q:S.inbox.length,l:S.lights.length,net:S.net.w[5]})") for g in G]);print('host copies',h.evaluate("S.peers.map(p=>[p.b.x|0,p.b.y|0,p.q.length])"))
    j=G[1].evaluate("S.B.map(b=>[b.x|0,b.y|0])");k=h.evaluate("S.B.map(b=>[b.x|0,b.y|0])");print('bodies apart by',max(abs(a[0]-b[0])+abs(a[1]-b[1]) for a,b in zip(j,k)))
    # guest 1 points at guest 2: move host copy next to him
    h.evaluate("S.peers[0].b.x=S.peers[1].b.x+20;S.peers[0].b.y=S.peers[1].b.y");i=h.evaluate("S.B.indexOf(S.peers[1].b)");G[1].evaluate(f"Live.up({{point:{i}}})");h.wait_for_timeout(600);print('victim',G[2].evaluate("[S.over,$('tip').textContent]"),'pointer score',G[1].evaluate("[S.score,S.found]"))
    G[1].screenshot(path='/tmp/g1.png');h.evaluate("S.t=TT-3");h.wait_for_timeout(1200);print([g.evaluate("[mode,S.t]") for g in G]);h.wait_for_timeout(4500);print([g.evaluate("[mode,document.querySelector('#card h2')?.textContent]") for g in G]);h.click('#nx');h.wait_for_timeout(2500);print([g.evaluate("[mode,S.n,S.t,S.net.w[5]]") for g in G])
    for n in range(4):
        h.evaluate("S.t=TT-3");h.wait_for_timeout(6500)
        if n<3: h.click('#nx');h.wait_for_timeout(1200)
    print([g.evaluate("[mode,document.querySelector('.bd')?.innerText]") for g in G]);G[2].screenshot(path='/tmp/g2.png');print(er[:4])
