from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    for n,(w,h) in enumerate(((1280,760),(1280,760),(390,780),(1280,760),(390,780))):
        g=b.new_page(viewport={'width':w,'height':h});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
        g.route('**/play/',lambda r:(lambda t:r.fulfill(body=t,content_type='text/html'))(open('/fnw/fn/proper-conduct/play/index.html').read().replace("const take=()=>{","window.__q=()=>({c:cam,L:left.map(i=>SP[i]),play,grace,near,W:RW});const take=()=>{",1)))
        g.goto('http://localhost:8201/proper-conduct/play/');g.wait_for_timeout(500);g.evaluate("n=>{document.querySelectorAll('body>div').forEach(e=>{if(e.style.zIndex==2147483647)e.remove()});document.getElementById('full').hidden=true;__pc.S().name='Sam';window.__d=0;__pc.night(n).then(()=>window.__d=1)}",n);g.wait_for_function("window.__q&&document.querySelector('#night')")
        x=w/2;y=h/2;t=0
        for i in range(2500):
            if not g.locator('#night').count(): break
            q=g.evaluate("__q()");g.wait_for_timeout(16);t+=16
            if not q['play'] or not q['L']: continue
            X,Y=q['L'][0];sx=X-q['c'];tx=max(4,min(w-4,sx));dx=tx-x;dy=Y-y;d=(dx*dx+dy*dy)**.5;m=min(1,24/max(1,d));x+=dx*m;y+=dy*m;g.mouse.move(x,y)
            if abs(sx-x)<12 and abs(Y-y)<12: g.mouse.down();g.mouse.up()
        g.wait_for_timeout(500);print(n,w,'loops',i,g.inner_text('#full h1'),g.evaluate("[__pc.S().notes,__q().near]"),er);g.close()
