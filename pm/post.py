# the four short ones as broadsides
import sys;sys.path.insert(0,'/fnw/pm');from build import P,W,SH,R,e;import json,base64,io
from playwright.sync_api import sync_playwright as S;from PIL import Image
MK=json.load(open('/fnw/mark.json'))['d'];L=[]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    for k,t,bg,ink,_,x in P:
        if k not in SH: continue
        g=b.new_page(viewport={'width':1200,'height':1800},device_scale_factor=1.5)
        open('/tmp/pp.html','w').write(f'''<meta charset=utf-8><style>@font-face{{font-family:Al;font-weight:700;src:url(file://{R}poems/al-700.woff2)}}@font-face{{font-family:Al;font-weight:500;src:url(file://{R}poems/al-500.woff2)}}*{{margin:0}}body{{background:{bg};color:{ink};width:1200px;height:1800px;overflow:hidden;position:relative}}canvas{{position:absolute;inset:0;width:1200px;height:1800px}}div{{position:absolute;left:90px;top:1130px}}h1{{font:700 170px/.9 Al;letter-spacing:-.02em;margin-bottom:44px}}p{{font:500 68px/1.32 Al}}</style><canvas id=c width=2400 height=3600></canvas><div><h1>{e(t)}</h1><p>{"<br>".join(e(l) for l in x.strip().splitlines())}</p></div><svg style="position:absolute;left:1096px;top:1698px" width=56 height=58 viewBox="0 0 37 38" shape-rendering=crispEdges><path fill="{ink}" d="{MK}"/></svg><script>{open('/fnw/pm/scenes.js').read()}
const x=c.getContext('2d');x.scale(2,2);SCENES['{W[k]}'](x,1200,{2120 if k!="ravines" else 2020},2.4,{.62 if k=="glass" else .8},null,{{}})</script>''')
        g.goto('file:///tmp/pp.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(250);d=g.screenshot();a=Image.open(io.BytesIO(d)).convert('RGB');a.save(R+f'posters/img/poem-{k}.jpg',quality=90);a.resize((640,960),1).save(R+f'posters/img/poem-{k}.webp',quality=84);L.append(a.resize((480,720),1));g.close()
c=Image.new('RGB',(1940,720))
for i,a in enumerate(L): c.paste(a,(i*485,0))
c.save('/tmp/zz.png')
