import sys
from playwright.sync_api import sync_playwright as P
from PIL import Image
# out cols w h full urls...
out,cols,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);urls=sys.argv[5:]
ims=[]
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    for u in urls:
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block');g=c.new_page();er=[]
        g.on('pageerror',lambda e:er.append(str(e)[:160]));g.goto('http://localhost:8201/'+u,wait_until='commit');g.wait_for_timeout(2500);g.screenshot(path='/tmp/c.png');ims.append(Image.open('/tmp/c.png').convert('RGB').copy());print(u,g.title(),er,g.evaluate('document.documentElement.scrollHeight'));c.close()
s=1600/cols/w;W,H=int(w*s),int(h*s);im=Image.new('RGB',(W*cols,H*((len(ims)+cols-1)//cols)))
for i,x in enumerate(ims): im.paste(x.resize((W,H)),((i%cols)*W,(i//cols)*H))
im.save(out)
