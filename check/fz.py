import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[]
    for w,h in((1000,640),(390,760)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.from-zero']=1;localStorage['fn.ach']='{\"site:in\":1}'");g.goto('http://localhost:8201/from-zero/play/');g.wait_for_timeout(2200);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        if w>500:
            for m in 'bcvaegwd':print(m,g.evaluate("""m=>{__fz.start(m);const s={};for(let i=0;i<(m==='d'?10:300);i++){const q=__fz.G.qs?__fz.G.qs[i]:__fz.G.q;s[q[0]]=(s[q[0]]||0)+1;if(new Set(q[3]).size!==4||q[3].some(x=>/NaN\\b|undef/.test(x)))throw Error(JSON.stringify(q));if(m!=='d'){__fz.G.wait=0;__fz.G.k++;__fz.next&&0;__fz.G.nx=0;(function(){})();document.querySelector('#q')&&0;__fz.start(m)}}return JSON.stringify(s)}""",m))
        g.evaluate("__fz.start('a')");g.wait_for_timeout(400);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'));print([g.evaluate("(()=>{__fz.start('a');const q=__fz.G.q;return q[2]+' => '+q[3].join(' | ')})()") for _ in range(26 if w>500 else 1)]);g.close()
    o=Image.new('RGB',(1800,1290));o.paste(L[0],(0,0));o.paste(L[1],(0,645));o.paste(L[2],(1005,0));o.paste(L[3],(1400,0));o.save('/tmp/fz.png')
