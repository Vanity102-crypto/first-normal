from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[]
    for w,h in((1280,800),(390,844)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto('http://localhost:8201/from-zero/play/');g.wait_for_timeout(1700)
        def sh(): g.screenshot(path='/tmp/a.png');L.append(Image.open('/tmp/a.png').convert('RGB'))
        sh();g.evaluate("__fz.start('b')");g.wait_for_timeout(200);sh()
        for i in range(9): g.evaluate("__fz.ans(__fz.right())");g.wait_for_timeout(560);g.evaluate("__fz.next()")
        g.evaluate("__fz.ans(__fz.right())");g.wait_for_timeout(700);sh()
        g.evaluate("__fz.next()")
        for i in range(2): g.evaluate("__fz.ans((__fz.right()+1)%4)");g.wait_for_timeout(560);(i and sh());g.evaluate("__fz.next()")
        g.evaluate("while(1){const q=__fz.EV();__fz.G.qs=null;__fz.G.pool=[];break}");g.evaluate("__fz.end()");g.wait_for_timeout(900);sh();g.close()
    o=Image.new('RGB',(3*644,2*404+440),'#888')
    for i,a in enumerate(L[:5]): o.paste(a.resize((640,400)),(i%3*644,i//3*404))
    for i,a in enumerate(L[5:]): o.paste(a.resize((200,433)),(i*206,812))
    o.save('/tmp/zz.png')
