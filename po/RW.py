import sys,os;sys.path.insert(0,'/fnw/po');from playwright.sync_api import sync_playwright as S;from PIL import Image
import P,W as M
w,h,D,o=(1920,1080,M.D,'wide') if sys.argv[1]=='w' else (1200,1800,M.B2,'out2')
ks=sys.argv[2:] or list(D);os.makedirs('/fnw/po/'+o,exist_ok=True)
if not os.path.exists('/fnw/fn/__fs'): os.symlink('/fnw/node_modules/@fontsource','/fnw/fn/__fs')
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--disable-web-security','--disable-background-networking']);c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1 if o=='wide' else 1.5);L=[]
    for k in ks:
        bg,x=D[k]
        if o=='out2': x+='<div style="position:absolute;z-index:9;inset:0">'+P.mark(1096,1698,56,M.MC[k])+'</div>'
        open(f'/fnw/po/_{k}.html','w').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{P.FN}*{{box-sizing:border-box;margin:0}}body{{width:{w}px;height:{h}px;background:{bg};position:relative;overflow:hidden}}</style><body>{x}</body>')
        g=c.new_page();g.on('pageerror',lambda e:print(k,'ERR',e));g.goto(f'file:///fnw/po/_{k}.html');g.wait_for_load_state('networkidle');g.evaluate('window.go');g.evaluate('document.fonts.ready');g.wait_for_timeout(300);g.screenshot(path=f'/fnw/po/{o}/{k}.png');L.append(Image.open(f'/fnw/po/{o}/{k}.png').convert('RGB').resize((480,270) if o=='wide' else (400,600),1));g.close()
os.remove('/fnw/fn/__fs')
n=4 if o=='wide' else 5;a,bb=L[0].size;c=Image.new('RGB',(n*(a+6),-(-len(L)//n)*(bb+6)),'#888')
for i,a_ in enumerate(L): c.paste(a_,((i%n)*(a+6),(i//n)*(bb+6)))
c.save('/tmp/z.png')
