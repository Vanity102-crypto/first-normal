import io,sys;from playwright.sync_api import sync_playwright as S;from PIL import Image
sys.path.insert(0,'/fnw/con')
K="blot,copy-it-wrong,from-zero,visiting-hours,old-blood,slightly-off".split(",")
fast='f' in sys.argv
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--autoplay-policy=no-user-gesture-required']);o=Image.new('RGB',(4*(4*150+10),-(-len(K)//4)*98),'#777')
    for i,k in enumerate(K):
        g=b.new_page(viewport={'width':960,'height':600});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8201/privacy/');g.add_script_tag(path='/fnw/fn/games/intro.js')
        g.evaluate("([k,f])=>{document.body.innerHTML='<div id=q style=\"position:fixed;inset:0;z-index:99\"></div>';const s=document.createElement('style');s.textContent='@font-face{font-family:Pix;src:url(../games/f/pix-700.woff2)}';document.head.append(s);window.T0=0;return document.fonts.load('700 20px Pix').then(()=>{T0=performance.now();FNIntro(document.getElementById('q'),k,{fast:f,done:()=>window.DN=performance.now()-T0})})}",[k,1 if fast else 0])
        for j in range(4):
            g.wait_for_timeout(160 if fast else 560);o.paste(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((148,93)),(i%4*610+j*150,i//4*98))
        g.wait_for_timeout(300 if fast else 1500);print(k,er,round(g.evaluate('window.DN||-1')),end=' | ');g.close()
    o.save('/tmp/in.png')
