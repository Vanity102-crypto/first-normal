import sys;from playwright.sync_api import sync_playwright as S;from PIL import Image
sys.path.insert(0,'/fnw/po');import importlib,P,W
ks=sys.argv[1:] or list(P.D)
import os
os.makedirs('/fnw/po/out',exist_ok=True)
if not os.path.exists('/fnw/fn/__fs'): os.symlink('/fnw/node_modules/@fontsource','/fnw/fn/__fs')
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--disable-web-security','--disable-background-networking'])
    c=b.new_context(viewport={'width':1200,'height':1800},device_scale_factor=1.5);L=[]
    for k in ks:
        bg,h=P.fix(k,*P.D[k]);open(f'/fnw/po/{k}.html','w').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{P.FN}*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:1800px;background:{bg};position:relative;overflow:hidden}}</style><body>{h}</body>')
        g=c.new_page();g.on('pageerror',lambda e:print(k,'ERR',e));g.goto(f'file:///fnw/po/{k}.html');g.wait_for_load_state('networkidle');g.evaluate('window.go');g.evaluate('document.fonts.ready');g.wait_for_timeout(300);g.screenshot(path=f'/fnw/po/out/{k}.png');L.append(Image.open(f'/fnw/po/out/{k}.png').convert('RGB').resize((600,900),1));g.close()
c=Image.new('RGB',(606*len(L),900),'#888')
for i,a in enumerate(L): c.paste(a,(i*606,0))
c.save('/tmp/z.png')
os.remove('/fnw/fn/__fs')
