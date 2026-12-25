"""the special version of every game's own start screen logo. the whole game shows through the letters.
fn/games/badge/<game>.webp, 720 x 450"""
import sys,io,os;sys.path.insert(0,'/fnw/con');from data import *;from PIL import Image,ImageFilter,ImageChops,ImageDraw;import icons,numpy as np
from playwright.sync_api import sync_playwright as S
OUT=R+'games/badge/';os.makedirs(OUT,exist_ok=True);KS=[k for k in ORDER if os.path.exists(R+f'{k}/play/index.html')]
ONLY=sys.argv[1:] or KS;W,H=720,450
hx=lambda s:tuple(int((s[1:] if len(s)==7 else ''.join(c*2 for c in s[1:]))[i:i+2],16) for i in(0,2,4))
import re;PAL=dict((a or '',(b,c)) for a,b,c in re.findall(r"'?([\w-]*)'?:\['(#\w+)','(#\w+)'\]",open(R+'games/ach.js',encoding='utf8').read().split('const PAL=')[1].split('};')[0]))
FT=''.join(f"@font-face{{font-family:'{n}';src:url(games/f/{f}.woff2)}}" for n,f in [('Rb','hand'),('Vh','visiting-hours'),('Jost','jost-600')]+[(k,k) for k in NAME if os.path.exists(R+f'games/f/{k}.woff2')])
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':1500,'height':900})
    for k in ONLY:
        g.goto('http://localhost:8201/robots.txt');g.set_content(f'<base href="http://localhost:8201/"><style>{FT}*{{margin:0}}body{{background:#0000;font-size:220px;line-height:.9;color:#fff}}#m{{display:inline-block;padding:60px;text-align:center}}#m img{{width:1150px!important;max-width:none!important;height:auto}}#m i{{display:inline-block}}</style><div id="m">{mark(k)}</div>');g.wait_for_timeout(500);g.evaluate("document.fonts.ready")
        im=Image.open(io.BytesIO(g.locator('#m').screenshot(omit_background=True))).convert('RGBA');im=im.crop(im.getbbox());a=im.split()[3]
        if k in('kemetropolis','extinction-run','flop-trot','blot'):lum=1
        else:lum=0
        s=min(610/a.width,250/a.height);a=a.resize((round(a.width*s),round(a.height*s)),1);im=im.resize(a.size,1)
        dk,lt=(hx(x) for x in PAL[k]);lum=lambda c:c[0]*.3+c[1]*.59+c[2]*.11
        if lum(dk)>lum(lt):dk,lt=lt,dk
        bg=Image.new('RGB',(W,H),tuple(int(v*.55) for v in dk));d=ImageDraw.Draw(bg)
        # rays, in blocks
        yy,xx=np.mgrid[0:H//6,0:W//6];an=np.arctan2(yy-H/12+6,xx-W/12);r=((an*12/np.pi).astype(int)%2==0);arr=np.array(bg);big=np.kron(r,np.ones((6,6))).astype(bool);arr[:big.shape[0],:big.shape[1]][big[:H,:W]]=np.clip(np.array(dk)*.82+6,0,255);bg=Image.fromarray(arr.astype(np.uint8))
        x,y=(W-a.width)//2,(H-74-a.height)//2+4
        art=Image.open(R+f'games/wide/{k}.webp').convert('RGB');z=max(a.width/art.width,a.height/art.height)*1.0;art=art.resize((max(a.width,round(art.width*z)),max(a.height,round(art.height*z))),1);ax,ay=(art.width-a.width)//2,(art.height-a.height)//2;art=art.crop((ax,ay,ax+a.width,ay+a.height))
        gold=[(255,241,190),(240,184,62),(156,88,18),(255,226,140),(226,160,40)]
        n=np.linspace(0,4,a.height);G=np.array([[np.interp(v,range(5),[c[i] for c in gold]) for i in range(3)] for v in n]).astype(np.uint8);foil=Image.fromarray(np.repeat(G[:,None],a.width,1))
        A=np.array(art).astype(float);F=np.array(foil).astype(float);L=(A@[.3,.59,.11])[...,None]/255;own=(np.array(im.convert('RGB')).astype(float)@[.3,.59,.11])[...,None]/255
        if k in('kemetropolis','dept-of-buttons','flop-trot','model-citizen','extinction-run'):
            lo,hi=np.percentile(own[np.array(a)>200],[4,96]);L=np.clip((own-lo)/max(.05,hi-lo),0,1)*.82+L*.12
        m=np.clip(F*(.35+.95*L)+A*.12,0,255).astype(np.uint8)
        full=Image.new('L',(W,H),0);full.paste(a,(x,y));o1=full.filter(ImageFilter.MaxFilter(13));o2=full.filter(ImageFilter.MaxFilter(21))
        bg.paste(Image.new('RGB',(W,H),(255,236,170)),(0,0),o2);bg.paste(Image.new('RGB',(W,H),tuple(int(v*.4) for v in dk)),(0,0),o1);sh=ImageChops.offset(full,0,5);bg.paste(Image.new('RGB',(W,H),(94,48,8)),(0,0),sh);bg.paste(Image.fromarray(m),(x,y),a)
        # bright top edge on the letters
        e=ImageChops.subtract(a,ImageChops.offset(a,0,3));bg.paste(Image.new('RGB',a.size,(255,250,222)),(x,y),e)
        ks=list(icons.I[k]);w=48;gx=(W-(w*6+18*5))//2
        for i,q in enumerate(ks):
            q=icons.ras(icons.I[k][q]).resize((w,w),0);bg.paste(Image.new('RGB',(w,w),(255,226,140)),(gx+i*(w+18),H-70),q)
        d=ImageDraw.Draw(bg);d.rectangle([5,5,W-6,H-6],outline=(240,184,62),width=5);d.rectangle([15,15,W-16,H-16],outline=(255,236,170),width=1)
        for cx in(5,W-5-17):
            for cy in(5,H-5-17):d.rectangle([cx,cy,cx+16,cy+16],fill=(255,226,140))
        bg.save(OUT+k+'.webp',quality=86);print(k,end=' ')
o=Image.new('RGB',(5*364,4*229));
for i,k in enumerate(KS):
    if os.path.exists(OUT+k+'.webp'):o.paste(Image.open(OUT+k+'.webp').resize((360,225),1),(i%5*364,i//5*229))
o.save('/tmp/bd.png')
