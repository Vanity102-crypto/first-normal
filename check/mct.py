import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
L=[]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    for w,h in((1280,800),(390,780)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.model-citizen']=1");g.goto('http://localhost:8201/model-citizen/play/');g.wait_for_timeout(2600)
        sh=lambda:L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        sh();g.click('#st');g.wait_for_timeout(2600);sh()
        if w>500:
            g.keyboard.down('ArrowUp');g.wait_for_timeout(1500);g.keyboard.up('ArrowUp')
            u=g.evaluate("(()=>{const m=Array.from({length:270},()=>Math.random()*9|0).join('');const r={room:1,start:7,moves:m,nick:55};const s=packWalk(r),o=openWalk(s);return [s.length,o.moves===m,o.nick,s]})()");print(u[:3]);g.goto('http://localhost:8201/model-citizen/play/#w='+u[3]);g.wait_for_timeout(200);g.reload();g.wait_for_timeout(1800);sh()
    o=Image.new('RGB',(1300,820),'#888');x=0
    for i,a in enumerate(L[:3]): o.paste(a.resize((640,400)),(i%2*645,i//2*405))
    for i,a in enumerate(L[3:]): o.paste(a.resize((200,400)),(645+i*205,405))
    o.save('/tmp/mc.png')
