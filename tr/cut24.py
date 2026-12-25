import cv2,numpy as np,os,sys,subprocess,json,re,random
sys.path.insert(0,'/fnw/con');from data import NAME,ART,mark
from playwright.sync_api import sync_playwright
W,H,FPS=960,600,24;CD='/fnw/tr/c/';WD='/fnw/po/wide/';OD='/fnw/po/out/';O2='/fnw/po/out2/'
FN=''.join(f"@font-face{{font-family:'{n}';src:url(games/f/{f}.woff2)}}" for n,f in [('Pix','pix-700'),('Rb','hand'),('Vh','visiting-hours')]+[(k,k) for k in NAME if os.path.exists(f'/fnw/fn/games/f/{k}.woff2')])
_DF={'blot':'games/f/blot','flyting':'flyting/fonts/gotisch-900','fractal':'fractal/fonts/unbounded-900','spiral':'spiral/fonts/karla-800','waterlogged':'waterlogged/fonts/hull','extinction-run':'games/f/extinction-run','headworks':'games/f/headworks','slightly-off':'games/f/slightly-off','stillfall':'games/f/jost-600','from-zero':'games/f/from-zero'}
FN+=''.join(f"@font-face{{font-family:'T{k}';src:url({_DF.get(k,k+'/fonts/display')}.woff2)}}" for k in NAME)+"@font-face{font-family:Jo;src:url(games/f/jost-600.woff2)}"
LOOP=bool(os.environ.get('LOOP'))
# the loop sits behind a title, so cut out the bits of screen that are only words
LZ={'kemetropolis':(.5,.45,.76),'visiting-hours':(.5,.4,.66),'dept-of-buttons':(.5,.45,.78),'terminus':(.5,.42,.8),'the-draw':(.36,.5,.8)}
LC={('kemetropolis','Walk'):(.305,.68,.36),('blot','chain'):(.5,.76,.42),('from-zero','run'):(.7,.5,.62)}
LS={'headworks':['ext'],'old-blood':['title'],'from-zero':['title'],'the-draw':['pct'],'flyting':[]}
_pg=[None]
def page():
    if not _pg[0]:
        p=sync_playwright().start();b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);_pg[0]=b.new_page(viewport={'width':W,'height':H});_pg[0].goto('http://localhost:8201/privacy/')
    return _pg[0]
def shot(html,css=''):
    g=page();g.set_content(f'<base href="http://localhost:8201/"><style>{FN}*{{box-sizing:border-box;margin:0}}html,body{{width:{W}px;height:{H}px;overflow:hidden;background:transparent}}{css}</style>{html}');g.wait_for_load_state('networkidle');g.evaluate('document.fonts.ready');g.wait_for_timeout(120)
    a=np.frombuffer(g.screenshot(omit_background=True),np.uint8);return cv2.imdecode(a,cv2.IMREAD_UNCHANGED)
ease=lambda t:t*t*(3-2*t)
def crop(im,z):  # z=(cx,cy,w) in fractions of the picture width/height; w is the part of the width that shows
    h,w=im.shape[:2];cw=z[2]*w;ch=cw*H/W
    if ch>h:ch=h;cw=ch*W/H
    x=min(max(z[0]*w-cw/2,0),w-cw);y=min(max(z[1]*h-ch/2,0),h-ch);s=W/cw
    if s<.62: im=cv2.resize(im,None,fx=s*1.25,fy=s*1.25,interpolation=cv2.INTER_AREA);x*=s*1.25;y*=s*1.25;s=1/1.25
    return cv2.warpAffine(im,np.float32([[s,0,-x*s],[0,s,-y*s]]),(W,H),flags=cv2.INTER_LINEAR if s>.8 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
L=lambda a,b,t:tuple(a[i]+(b[i]-a[i])*t for i in range(3))
def over(f,ov,k=1.0,dx=0,dy=0,al=1.0):
    if k!=1 or dx or dy: ov=cv2.warpAffine(ov,np.float32([[k,0,W/2*(1-k)+dx],[0,k,H/2*(1-k)+dy]]),(W,H),flags=cv2.INTER_LINEAR)
    a=ov[:,:,3:].astype(np.uint16)*int(al*256)>>8;return ((f.astype(np.uint16)*(255-a)+ov[:,:,:3].astype(np.uint16)*a)//255).astype(np.uint8)
class Trailer:
    def __init__(s,k,font=None,size=92,ink=None,bg=None,css='',cap=None,wipe='cut',lh=.98,ls='-.02em',accent=None):
        s.k=k;s.F=[];s.font=font or f"400 {size}px/{lh} 'T{k}'";s.bg=bg or ART[k][0];s.ink=ink or ART[k][1];s.css=css;s.ls=ls;s.wipe=wipe;s.cap=cap;s.accent=accent;s.R=random.Random(k);s.pend=None;s.cuts=[]
    def add(s,fr,w=None):
        w=w or s.wipe;s.cuts.append(len(s.F))
        if s.F and w!='cut':
            n=min(10,len(fr)//2);last=s.F[-1]
            for i in range(n):
                m=getattr(s,'w_'+w)((i+1)/(n+1),i);fr[i]=m(last,fr[i]) if callable(m) else np.where(m[:,:,None]>0,fr[i],last)
        s.F+=fr
    # --- pieces
    def clip(s,name,a,b,z=(.5,.5,1),z1=None,sp=1,w=None,cap=None,src=None,pos='bl'):
        if LOOP:
            if name in LS.get(s.k,()): return s
            if (s.k,name)==('kemetropolis','Walk'): a,b=1.72,2.9
            if (s.k,name) in LC: z=LC[s.k,name];z1=(z[0]+.03,z[1],z[2]*.92)
            elif s.k in LZ: q=LZ[s.k];g=lambda v:(q[0]+(v[0]-.5)*q[2],q[1]+(v[1]-.5)*q[2],v[2]*q[2]);z1=g(z1 or z);z=g(z)
        c=cv2.VideoCapture(src or f'{CD}{s.k}_{name}.mp4');fps=c.get(5);n=int(c.get(7));fr=[];N=max(2,int((b-a)*FPS/sp));cur=-1;f=None
        ov=s.caption(cap,pos) if cap and not LOOP else None;c.set(1,max(0,int(a*fps)));cur=int(a*fps)-1
        for i in range(N):
            t=int(a*fps+i*sp*fps/FPS)
            while cur<min(t,n-1):
                ok,g=c.read();cur+=1
                if ok:f=g
            x=crop(f,L(z,z1 or z,ease(i/max(1,N-1))))
            if ov is not None: q=min(1,i/5);x=over(x,ov,1,0,int(26*(1-q)**2),q)
            fr.append(x)
        s.add(fr,w);return s
    def art(s,img,sec,z0,z1,w=None,cap=None,pos='bl'):
        im=cv2.imread(img)if isinstance(img,str)else img;N=int(sec*FPS);ov=s.caption(cap,pos) if cap and not LOOP else None;fr=[]
        for i in range(N):
            x=crop(im,L(z0,z1,i/(N-1)))
            if ov is not None: q=min(1,i/5);x=over(x,ov,1,0,int(26*(1-q)**2),q)
            fr.append(x)
        s.add(fr,w);return s
    def caption(s,t,pos):
        p={'bl':'left:44px;bottom:40px;text-align:left','tl':'left:44px;top:40px;text-align:left','br':'right:44px;bottom:40px;text-align:right','c':'left:0;right:0;top:50%;translate:0 -50%;text-align:center','tr':'right:44px;top:40px;text-align:right','bc':'left:0;right:0;bottom:40px;text-align:center'}[pos]
        return shot(f'<div style="position:absolute;{p};font:{s.font};letter-spacing:{s.ls};{s.cap or f"color:{s.ink}"}"><span style="{"" if s.cap else f"background:{s.bg};box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:.02em .2em .08em"}">{t}</span></div>',s.css)
    def card(s,t,sec=.95,w=None,bg=None,ink=None,step=True):
        if LOOP: return s
        # words land one after another, on the beat
        P=t.split('|');ims=[shot(f'<div style="position:absolute;inset:0;background:{bg or s.bg}"></div><div style="position:absolute;inset:0;padding:0 60px;display:grid;place-items:center;text-align:center;font:{s.font};letter-spacing:{s.ls};color:{ink or s.ink}"><p style="text-wrap:balance;font:inherit">'+''.join(f'<span style="opacity:{1 if j<=i else 0}">{x}</span> ' for j,x in enumerate(P))+'</p></div>',s.css)[:,:,:3] for i in range(len(P))]
        N=int(sec*FPS);per=max(3,int(N*.55/len(P)));fr=[]
        for i in range(N):
            j=min(len(P)-1,i//per);a=i-j*per;k=1+.035*max(0,1-a/4) if j==min(len(P)-1,i//per) else 1;x=ims[j]
            fr.append(cv2.warpAffine(x,np.float32([[k,0,W/2*(1-k)],[0,k,H/2*(1-k)]]),(W,H),borderMode=cv2.BORDER_REPLICATE) if k!=1 else x.copy())
        s.add(fr,w);return s
    def end(s,line,sec=2.4,img=None,w=None,sz=112,box=210,mw=470,sh=.085):
        if LOOP: return s
        a,i=ART[s.k];im=cv2.imread(img or f'{WD}{s.k}.png');h_,w_=im.shape[:2]
        if sh:im=cv2.warpAffine(im,np.float32([[1,0,sh*w_],[0,1,0]]),(w_,h_),borderMode=cv2.BORDER_REPLICATE)
        N=int(sec*FPS)
        ov=shot(f'<div style="position:absolute;inset:0;background:linear-gradient(90deg,{a} 6%,color-mix(in srgb,{a} 82%,transparent) 32%,transparent 62%)"></div><div class="mk">{mark(s.k)}</div><p style="position:absolute;left:46px;bottom:44px;font:700 22px/1 Pix;font-variant-ligatures:none;color:{i}">{line}</p>',f'.mk{{position:absolute;left:44px;bottom:96px;height:{box}px;max-width:{mw}px;font-size:{sz}px;line-height:.94;display:flex;align-items:end;color:{i}}}.mk img{{max-width:100%;max-height:100%;height:100%;width:auto;object-fit:contain;object-position:left bottom}}.mk i{{display:inline-block;font-style:normal}}')
        fr=[]
        for q in range(N):
            x=crop(im,L((.5,.5,1),(.56,.5,.93),q/(N-1)));t=min(1,max(0,(q-3)/7));fr.append(over(x,ov,1+.05*(1-t)**3,0,0,t))
        s.add(fr,w);return s
    # --- wipes, one kind each
    def w_flash(s,t,i): return lambda a,b:cv2.addWeighted(b,1,np.full_like(b,255),max(0,.7*(1-t*1.4)),0)
    def w_slash(s,t,i):
        X=np.arange(W)[None,:]+np.arange(H)[:,None]*.5;return (X<t*(W+H*.5)).astype(np.uint8)
    def w_iris(s,t,i):
        y,x=np.ogrid[:H,:W];return (np.hypot(x-W/2,y-H/2)<t*570).astype(np.uint8)
    def w_pixel(s,t,i):
        r=np.random.RandomState(7);return cv2.resize((r.rand(H//20,W//20)<t).astype(np.uint8),(W,H),interpolation=0)
    def w_tri(s,t,i):
        m=np.zeros((H,W),np.uint8);z=80;h=69;r=random.Random(3)
        for y in range(-1,H//h+2):
            for x in range(-1,2*W//z+3):
                k=r.random()*.5+(x*z/2)/W*.5;q=min(1,max(0,(t-k*.72)/.28))
                if q<=0:continue
                up=(x+y)%2==0;cx=x*z/2;cy=y*h+h/2;R=z*.64*q*1.06;a=[(-90 if up else 90)+120*j for j in range(3)];cv2.fillPoly(m,[np.int32([[cx+R*np.cos(np.radians(v)),cy+(8 if up else -8)+R*np.sin(np.radians(v))] for v in a])],1)
        return m
    def w_scrib(s,t,i):
        m=np.zeros((H,W),np.uint8);n=int(15*t)+1;r=random.Random(4)
        for j in range(n):
            y=-20+j*46;q=1 if j<n-1 else (15*t)%1;a=(-30,int(y+60+r.random()*20));b=(W+30,int(y-40+r.random()*20))
            if j%2:a,b=b,a
            e=(int(a[0]+(b[0]-a[0])*q),int(a[1]+(b[1]-a[1])*q));cv2.line(m,a,e,1,58)
        return m if t<.93 else np.ones_like(m)
    def w_scissor(s,t,i):
        def f(a,b):
            o=b.copy();d=int(t*t*640);saw=((np.abs((np.arange(W)%60)-30)/30*22)+H/2-11).astype(int);yy=np.arange(H)[:,None];M=np.float32([[1,0,0],[0,1,0]])
            top=(yy<saw[None,:]).astype(np.uint8)
            for m,sg in((top,-1),(1-top,1)):
                M[0,2]=sg*d*.12;M[1,2]=sg*d;A=cv2.warpAffine(a,M,(W,H));B=cv2.warpAffine(m,M,(W,H),flags=0);o=np.where(B[:,:,None]>0,A,o)
            return o
        return f
    def w_drip(s,t,i):
        x=np.arange(W);e=t*(H+160)-80+np.sin(x*.02+1)*30+np.sin(x*.057)*18;return (np.arange(H)[:,None]>H-e[None,:]).astype(np.uint8)
    def w_page(s,t,i):
        X=np.arange(W)[None,:]+np.arange(H)[:,None]*.16;return (X>W*1.1*(1-t)).astype(np.uint8)
    def w_dots(s,t,i):
        y,x=np.mgrid[:H,:W];return (np.hypot(x%48-24,y%48-24)<t*36*(.6+.8*(1-x/W)*1)).astype(np.uint8) if t<.9 else np.ones((H,W),np.uint8)
    def w_hatch(s,t,i):
        X=(np.arange(W)[None,:]*.9+np.arange(H)[:,None]*1.0);r=np.random.RandomState(2).rand(200)*.3;b=(X/16).astype(int)%200;return ((X%16)/16<(t*1.4-r[b])).astype(np.uint8)
    def w_push(s,t,i): return lambda a,b:np.hstack([a,b])[:,int(ease(t)*W):int(ease(t)*W)+W]
    def save(s,crf=27,out=None,size=None):
        if LOOP: out=f'/fnw/fn/{s.k}/img/loop.mp4';crf+=3;s.F=s.F[:FPS*14]
        o=out or f'/fnw/fn/{s.k}/img/play.mp4';P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',*(['-vf',f'scale={size}:flags=lanczos'] if size else []),'-c:v','libx264','-preset','slow','-crf',str(crf),'-pix_fmt','yuv420p','-movflags','+faststart',o],stdin=subprocess.PIPE)
        for f in s.F:P.stdin.write(np.ascontiguousarray(f).tobytes())
        P.stdin.close();P.wait();print(s.k,round(len(s.F)/FPS,1),'s',os.path.getsize(o)//1024,'KB',flush=True);return s
