# every game: a few moments of real play, driven by simple input, so I can see what a new person sees
import sys
from playwright.sync_api import sync_playwright as S
from PIL import Image,ImageDraw
K=sys.argv[1].split(',');W,H=(1280,760)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=Image.new('RGB',(4*484,len(K)*306),'#808');d=ImageDraw.Draw(c)
    for i,k in enumerate(K):
        g=b.new_page(viewport={'width':W,'height':H});g.on('pageerror',lambda e:print(k,'ERR',str(e)[:200]));g.add_init_script("try{localStorage['fn.intro.%s']=1}catch(e){}"%k);g.goto(f'http://localhost:8201/{k}/play/');g.wait_for_timeout(2600)
        for j in range(4):
            g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB').resize((480,285));c.paste(a,(j*484,i*306+18));d.text((j*484+4,i*306+3),f'{k} {j}',fill='#fff')
            g.evaluate("""()=>{const B=[...document.querySelectorAll('button,[role=button],a.btn')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!(r.width>20&&r.height>16&&r.top>=0&&r.bottom<=innerHeight+2&&s.visibility!=='hidden'&&!e.disabled))return false;const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return t&&(e===t||e.contains(t))});B.sort((a,b)=>{const A=a.getBoundingClientRect(),C=b.getBoundingClientRect();return C.width*C.height-A.width*A.height});const x=B.find(e=>/play|start|begin|go|new|next|continue|clock|open|run|enter|ok/i.test(e.textContent))||B[0];x?.click()}""")
            g.wait_for_timeout(700);g.mouse.click(W*.5,H*.55);g.keyboard.press('Space');g.wait_for_timeout(1700)
        g.close()
    c.save(sys.argv[2])
