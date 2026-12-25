from playwright.sync_api import sync_playwright as S
import threading,http.server,functools
H=http.server.ThreadingHTTPServer(('',8208),type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:0,'__init__':lambda s,*a,**k:http.server.SimpleHTTPRequestHandler.__init__(s,*a,directory='/fnw/in/s',**k)}));threading.Thread(target=H.serve_forever,daemon=True).start()
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=b.new_page(viewport={'width':1280,'height':720});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8208/kem.html')
    n=0
    for w in (1500,3000,4000): g.wait_for_timeout(w);g.screenshot(path=f'/tmp/k{n}.png');n+=1
    for i in range(6):
        g.keyboard.press('Enter');g.wait_for_timeout(1400);g.screenshot(path=f'/tmp/k{n}.png');n+=1
    g.close();g=b.new_page(viewport={'width':1280,'height':720});g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8208/flop.html');g.wait_for_timeout(3000);g.screenshot(path='/tmp/k9.png')
    try: g.get_by_role('button',name='Play').first.click(timeout=2000)
    except Exception as e: print(str(e)[:80])
    g.wait_for_timeout(5000);g.screenshot(path='/tmp/k10.png');g.wait_for_timeout(6000);g.screenshot(path='/tmp/k11.png');print(er)
from PIL import Image
c=Image.new('RGB',(1920,1440))
for i in range(12): c.paste(Image.open(f'/tmp/k{i}.png').resize((640,360)),((i%3)*640,(i//3)*360))
c.save('/tmp/z.png')
