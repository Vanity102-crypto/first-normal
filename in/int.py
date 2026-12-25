import sys
from playwright.sync_api import sync_playwright as S
from PIL import Image
K=sys.argv[1].split(',');T=[250,500,800,1100,1400,1700,2300,2700]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);c=Image.new('RGB',(len(T)*244,len(K)*154),'#888')
    for j,k in enumerate(K):
        g=b.new_page(viewport={'width':960,'height':600});g.on('pageerror',lambda e:print(k,e));g.goto('http://localhost:8201/privacy/');g.set_content('<style>@font-face{font-family:Pix;src:url(http://localhost:8201/games/f/pix-700.woff2)}</style><body style="margin:0;background:#0b0b0c;font-family:Pix">.<div id=b style="position:fixed;inset:0"></div>');g.add_script_tag(url='http://localhost:8201/games/intro.js');g.wait_for_timeout(200)
        # drive the clock by hand so every frame is exact
        g.evaluate("""k=>{let q=[];window.__n=1000;const rp=performance.now.bind(performance);window.requestAnimationFrame=f=>{q.push(f);return 1};window.__to=t=>{while(__n<1000+t){__n+=16;const z=q;q=[];z.forEach(f=>f(__n))}};FNIntro(document.getElementById('b'),k,{to:()=>({x:22,y:10,w:30,h:31,ink:'#fbf8f2'})})}""",k)
        for i,t in enumerate(T): g.evaluate("t=>__to(t)",t);g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((240,150),1),(i*244,j*154))
        g.close()
    c.save('/tmp/z.png')
