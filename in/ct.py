from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);o=Image.new('RGB',(1930,810));k=0
    for w,h in((1280,800),(1280,800),(390,780)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',e));g.add_init_script("try{localStorage['fn.intro.cartographers-table']=1}catch(e){}");g.goto('http://localhost:8201/cartographers-table/play/');g.wait_for_timeout(2500)
        def sn():
            global k
            g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');a.thumbnail((640,400));o.paste(a,(k%3*644,k//3*404));k+=1
        if k==0: sn()
        t=g.evaluate("(()=>{const t=performance.now();document.getElementById('mkW').click();return performance.now()-t})()");g.wait_for_timeout(600);print(round(t),'ms');sn()
        if k==2:
            for _ in range(4): g.click('#simulateBtn');g.wait_for_timeout(700)
            sn();g.reload();g.wait_for_timeout(2500);print('kept',g.evaluate("document.getElementById('emptyHint').style.display"))
    o.save('/tmp/zz.png')
