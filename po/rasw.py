import numpy as np,sys,json,re,math,random
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
from playwright.sync_api import sync_playwright as S
sys.path[:0]=['/fnw','/fnw/po'];BY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+.03
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def shot(html,w,h,f=None):
    with S() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--disable-web-security','--allow-file-access-from-files']);g=b.new_page(viewport={'width':w,'height':h})
        (g.goto(f) if f else g.set_content(html));g.wait_for_timeout(700);g.screenshot(path='/tmp/sh.png')
    return Image.open('/tmp/sh.png').convert('RGB')
def noise(w,h,s,seed,o=4):
    r=np.random.default_rng(seed);t=np.zeros((h,w));a=1;q=0
    for i in range(o):
        n=max(2,int(math.ceil(max(w,h)/s*2**i))+3);g=r.random((n,n));t+=a*nd.zoom(g,(max(w,h)+s)/ (n-1),order=1)[:h,:w] if False else a*np.asarray(Image.fromarray((g*255).astype('uint8')).resize((int(n*s/2**i),int(n*s/2**i)),Image.BICUBIC))[:h,:w]/255.;q+=a;a*=.5
    return t/q
def kem():
    W,H=200,300;y,x=np.mgrid[0:H,0:W].astype(float);D=np.tile(BY,(H//4+1,W//4+1))[:H,:W]
    st=[hx(c) for c in('#150f38','#2c1a5c','#5a2470','#a03468','#e0583f','#ffa03a','#ffd76a')]
    v=np.clip((y-6)/205,0,.999)*(len(st)-1);k=v.astype(int);f=v-k;k2=np.minimum(k+(f>D),len(st)-1);im=np.array(st)[k2]
    r=np.random.default_rng(3)
    for _ in range(70):
        a,b=r.integers(0,W),r.integers(0,95);im[b,a]=hx('#ffe9b0') if r.random()<.6 else hx('#8f6bd8')
    cx,cy,R=112,150,66;d=np.hypot(x-cx,y-cy)
    for i,q in enumerate((22,14,7)):
        ring=(d<R+q)&(d>=R)&(D<.16+.2*i);im[ring]=hx('#ffd76a')
    sun=d<R;sh=np.clip((y-cy+x*.25-28)/(2*R)+.5,0,.999)*4;c=np.array([hx(c) for c in('#fff6c4','#ffe27a','#ffc23d','#f79327','#d9601f')]);k=sh.astype(int);im[sun]=c[np.minimum(k+((sh-k)>D),4)][sun]
    for q in(26,38,48,56,62): im[sun&(abs(y-(cy+q))<(1 if q<40 else 1.6))]=hx('#e0583f') if q<50 else hx('#a03468')
    im[(d<R)&(d>=R-1.4)]=hx('#5c1f1a')
    # city behind the slope
    r=np.random.default_rng(8);X=-4
    while X<W:
        w=int(r.integers(9,20));h=int(r.integers(22,74));t=236-h;m=(x>=X)&(x<X+w)&(y>=t)&~sun if X>40 else (x>=X)&(x<X+w)&(y>=t);im[m&(y>=t)]=hx('#1d1338');
        for a in range(X+2,X+w-2,3):
            for b in range(t+3,236,4):
                if 0<=a<W and r.random()<.42 and m[b,a]: im[b:b+2,a]=hx('#35e6e0') if r.random()<.6 else hx('#ffce4a')
        if 0<=X+w//2<W and r.random()<.6 and not sun[t-7:t,X+w//2].any(): im[t-7:t,X+w//2]=hx('#1d1338')
        X+=w+int(r.integers(0,4))
    # the slope, in steps, and him at the bottom of the sun
    top=lambda a:np.clip(268-np.floor(a/8)*4.0,0,999)
    s=y>=top(x);im[s]=hx('#6a4a78');st2=(np.floor(x/8)*8);im[s&(y<top(x)+2)]=hx('#ffc23d');im[s&(y>=top(x)+2)&(y<top(x)+4)]=hx('#b0607a')
    br=s&(y>=top(x)+4);im[br&((y.astype(int)%8==0)|(((x+(y//8)%2*8).astype(int)%16)==0))]=hx('#3d2850');im[br&(D<np.clip((y-210)/140,0,.9))&(y.astype(int)%8!=0)]=hx('#4d345e')
    KEP=["....gggg....","..gggggggg..",".ggggwwggww.",".gggwkkgwkk.","ggggwkkgwkk.","gggggwwggww.","gggggggggggg","ggdddddddggg","ggddddddgggg",".gggggggggg.","..kk...kk...",".kkk..kkk..."]
    P={'g':'#8fdc2f','w':'#ffffff','k':'#120c22','d':'#4e9a1e'};ox,oy=57,int(top(np.array(66.))-11)
    for j,rw in enumerate(KEP):
        for i,c in enumerate(rw):
            if c!='.': im[oy+j,ox+i]=hx(P[c])
    for i in range(5): im[oy+3:oy+5,ox+12+i]=hx('#8fdc2f')
    for a,b in((ox-5,oy-1),(ox-8,oy+3),(ox-3,oy-6)): im[b:b+2,a]=hx('#35e6e0')
    Image.fromarray(im.astype('uint8')).resize((1200,1800),0).save('kem-bg.png')
def ob():
    W,H=1800,2700;ob=json.load(open('/fnw/in/ob.json'));from opts import beast
    b=shot(f'<body style="margin:0;background:#000"><svg width="1800" height="2700">{beast(0,-60,380,31,"#fff","#000")}</svg>',W,H);M=np.asarray(b)[:,:,0]/255.
    F="@font-face{font-family:ob;src:url(http://localhost:8201/games/f/old-blood.woff2)}"
    t=np.asarray(shot(f'<style>{F}</style><body style="margin:0;background:#000;color:#fff;font:400 392px/.8 ob;text-align:center;white-space:nowrap"><div style="position:absolute;left:0;width:1800px;top:2170px">Old Blood</div>',W,H,None))[:,:,0]/255.
    from opts import star
    z=np.asarray(shot('<body style="margin:0;background:#000"><svg width="1800" height="2700">'+''.join(star(112+i*225,132,96,'#fff').replace('#f0ab2a','#fff') for i in range(8))+'</svg>',W,H))[:,:,0]/255.
    bw,bh=150,75;y,x=np.mgrid[0:H,0:W];ro=y//bh;xo=x+(ro%2)*bw//2;co=xo//bw;r=np.random.default_rng(2);tn=r.random((200,40))[ro,co];jx=np.minimum(xo%bw,bw-1-xo%bw);jy=np.minimum(y%bh,bh-1-y%bh);jd=np.minimum(jx,jy)
    dist=nd.distance_transform_edt(M>.5);dist2=nd.distance_transform_edt(t>.5);dz=nd.distance_transform_edt(z>.5)
    rise=lambda d,w,h:h*np.sqrt(np.clip(1-(1-np.clip(d/w,0,1))**2,0,1))
    hgt=nd.gaussian_filter(rise(dist,95,78)+rise(dist2,7,5)+rise(dz,12,7),1.6)+nd.gaussian_filter(np.clip(jd/7.,0,1)*7,1.0)+noise(W,H,26,5,3)*5+tn*4
    gy,gx=np.gradient(hgt);n=1/np.sqrt(gx**2+gy**2+1);L=np.array([-.55,-.62,.56]);L/=np.linalg.norm(L);df=np.clip((-gx*L[0]-gy*L[1]+L[2])*n,0,1);hv=L+np.array([0,0,1]);hv/=np.linalg.norm(hv);sp=np.clip((-gx*hv[0]-gy*hv[1]+hv[2])*n,0,1)**60
    cr=noise(W,H,60,11,5)[:,:,None];blue=hx('#1b4a9e')*(1-.0)+(tn[:,:,None]-.5)*np.array([14,30,46]);blue=blue*(.74+cr*.55);gold=hx('#e9a52b')+(tn[:,:,None]-.5)*np.array([40,40,24]);gold=gold*(.78+cr*.42);cream=hx('#fff3d6')*(.98+cr*.22)
    C=np.where((M>.5)[:,:,None],gold,blue);band=(y<270)[:,:,None];C=np.where(band,hx('#0f2a66')*(.8+cr*.4),C);C=np.where((z>.5)[:,:,None],cream,C);C=np.where((t>.5)[:,:,None],cream,C)
    sq=((y>262)&(y<292)|(y>2030)&(y<2060))[:,:,None];C=np.where(sq,gold,C)
    im=C*(.46+.72*df)[:,:,None]+sp[:,:,None]*70;im*=(1-.62*np.clip(1-jd/3.2,0,1))[:,:,None];chip=(noise(W,H,18,21,4)>.72)&(noise(W,H,120,7,2)>.55);im=np.where(chip[:,:,None],hx('#b08a5c')*(.55+.6*df)[:,:,None],im);vg=1.05-.35*np.hypot((x/W-.42),(y/H-.4)*1.1)**1.5
    Image.fromarray(np.clip(im*vg[:,:,None],0,255).astype('uint8')).save('ob-bg.png')
def cart():
    W,H=150,225;u=8;n=noise(W,H,58,31,5);y,x=np.mgrid[0:H,0:W].astype(float);e=n+.10*np.cos((x-70)/150*3.4)*np.cos((y-88)/225*4.2)-.02-.5*np.clip((y-168)/90,0,1);n2=noise(W,H,34,77,4);im=np.zeros((H,W,3))
    q=np.quantile(e,[.46,.52,.555,.58]);im[:]=hx('#4f97a3');im[e>q[0]]=hx('#7fc0c4');im[e>q[1]]=hx('#a9d9cf');im[e>q[2]]=hx('#f0d58c');L=e>q[3];g=L&(n2>.0);im[g]=hx('#8dba62');im[L&(n2>.52)]=hx('#6fa05a');im[L&(n2<.40)]=hx('#d9b865')
    deep=(e<np.quantile(e,.2));im[deep]=hx('#3f8290')
    # shoreline ink
    ed=L^nd.binary_erosion(L);im[ed&(np.roll(L,-1,0)==0)]=hx('#5c7a3a')
    # nations: nearest capital, borders dotted, a wash of color
    r=random.Random(5);la=np.argwhere(L&nd.binary_erosion(L,iterations=5));caps=[]
    while len(caps)<7:
        c=la[r.randrange(len(la))]
        if all(np.hypot(*(c-d))>34 for d in caps): caps.append(c)
        elif r.random()<.0005: break
    dd=np.stack([np.hypot(x-c[1]+(n-.5)*70,y-c[0]+(n2-.5)*70) for c in caps]);ow=dd.argmin(0);TN=['#c8412e','#2f6b9a','#e0a32e','#7d4591','#2c6a5f','#d8743a','#3a3f8a']
    for i,c in enumerate(TN): m=L&(ow==i);im[m]=im[m]*.74+hx(c)*.26
    bd=L&((ow!=np.roll(ow,1,0))|(ow!=np.roll(ow,1,1)));im[bd&(((x+y).astype(int)%3)<2)]=hx('#2a241b')
    img=Image.fromarray(im.astype('uint8')).resize((1200,1800),0);d=ImageDraw.Draw(img);px=lambda X,Y,rows,m,s=4:[d.rectangle((X+i*s,Y+j*s,X+i*s+s-1,Y+j*s+s-1),fill=m[c]) for j,rw in enumerate(rows) for i,c in enumerate(rw) if c in m]
    TR=["..g..",".ggg.","ggggd",".ggd.","..k.."];MT=["....k.....","...kwk....","..kwwbk...",".kwbwbbk..","kbbbbbbbk."];KM={'g':'#3f7a3c','d':'#2c5a2c','k':'#2a241b','w':'#fff6dc','b':'#a58b6a'};it=[]
    ds=nd.distance_transform_edt(L)
    for _ in range(9000):
        a,b=r.randrange(W-6),r.randrange(H-6)
        if not L[b+3,a+2] or ds[b+3,a+2]<3 or bd[b:b+5,a:a+5].any(): continue
        if any(abs(a-p)<5 and abs(b-w)<4 for p,w,_ in it) or any(abs(a-c[1])<11 and abs(b-c[0])<9 for c in caps): continue
        if ds[b+3,a+2]>11 and n[b,a]>.56 : it.append((a,b,1))
        elif n2[b+2,a+2]>.545: it.append((a,b,0))
    for a,b,k in sorted(it,key=lambda t:t[1]): px(a*u,b*u,MT if k else TR,KM,5 if k else 6)
    # rivers and roads
    CS=["k.k.k.k","kkkkkkk","kcckcck","kckkkck","kkk.kkk"];
    pts=[(int(c[1])*u,int(c[0])*u) for c in caps]
    for i in range(len(pts)):
        j=min((q for q in range(len(pts)) if q!=i),key=lambda q:math.dist(pts[i],pts[q]));a,b=pts[i],pts[j];N=int(math.dist(a,b)//18)
        for t in range(2,N-1):
            f=t/N;X=a[0]+(b[0]-a[0])*f+math.sin(f*6+i)*18;Y=a[1]+(b[1]-a[1])*f+math.cos(f*5+i)*14
            if L[min(H-1,int(Y)//u),min(W-1,int(X)//u)]: d.rectangle((X,Y,X+9,Y+7),fill='#fff6dc',outline='#2a241b')
    for i,(X,Y) in enumerate(pts): px(X-28,Y-24,CS,{'k':'#2a241b','c':TN[i]},8);d.rectangle((X-4,Y-56,X-1,Y-24),fill='#2a241b');d.rectangle((X,Y-56,X+22,Y-42),fill=TN[i])
    # sea things
    sea=np.argwhere(nd.binary_erosion(~L,iterations=11)&(y<160)&(x>14)&(x<130));SHIP=["....w....","...kww...","...kwww..","...kwwww.","...k.....","ccccccccc",".ccccccc."];WY=["...ss........","..ssss...ss..","..seks..ssss.","...sss.ss..ss","....sssss...s"]
    for i,(rows,m,s) in enumerate(((SHIP,{'w':'#fff6dc','k':'#2a241b','c':'#8a4a2c'},9),(WY,{'s':'#2c6a5f','e':'#fff6dc','k':'#2a241b'},9),(SHIP,{'w':'#c8412e','k':'#2a241b','c':'#8a4a2c'},7))):
        if len(sea): c=sea[int(len(sea)*(.12+.36*i))];px(int(c[1])*u-40,int(c[0])*u-40,rows,m,s)
    # compass, square one
    X,Y=1010,1600;d.rectangle((X-96,Y-96,X+96,Y+96),fill='#fff6dc',outline='#2a241b',width=10)
    for i in range(9): w=8*(8-i)//8*2+0;d.rectangle((X-(9-i)*3,Y-8*i-8,X+(9-i)*3,Y-8*i),fill='#c8412e');d.rectangle((X-(9-i)*3,Y+8*i,X+(9-i)*3,Y+8*i+8),fill='#2a241b')
    d.rectangle((X-74,Y-5,X-32,Y+5),fill='#2a241b');d.rectangle((X+32,Y-5,X+74,Y+5),fill='#2a241b')
    img.save('cart-bg.png')
def wl():
    W,H=1800,2700;t=1-np.asarray(shot(None,W,H,'file:///fnw/po/wl.html'))[:,:,0]/255.
    y,x=np.mgrid[0:H,0:W].astype(np.float32);sf=760+34*np.sin(x*.0052+.6)+16*np.sin(x*.0131+2)+7*np.sin(x*.03);dp=np.clip((y-sf)/(H-760),0,1);n=noise(W,H,360,4,4)-.5;m=noise(W,H,240,9,4)-.5
    dx=(np.sin(y*.013+n*9)*26+n*190)*dp**.55*1.35;dy=(np.sin(x*.009+m*8)*20+m*150)*dp**.7;w=nd.map_coordinates(t,[np.clip(y+dy,0,H-1),np.clip(x+dx,0,W-1)],order=1);bl=[w]+[nd.gaussian_filter(w,s) for s in(3,8,17)];k=np.clip(dp*3.2,0,2.999);i=k.astype(int);f=k-i;S_=np.stack(bl);w=np.take_along_axis(S_,i[None],0)[0]*(1-f)+np.take_along_axis(S_,np.minimum(i+1,3)[None],0)[0]*f
    paper=hx('#edebe2');ink=hx('#17191c');air=paper*(1-t[:,:,None])+ink*t[:,:,None];c1,c2=hx('#d2553c'),hx('#5e130d');base=c1*(1-dp[:,:,None]**.8)+c2*dp[:,:,None]**.8
    # caustics
    q=np.zeros((H,W));
    for s,sc in((13,300),(29,210)):
        a=noise(W,H,sc,s,2);b=noise(W,H,sc,s+50,2);q=np.maximum(q,np.exp(-np.abs(a-b)*62))
    base=base+q[:,:,None]*(1-dp[:,:,None])**1.6*np.array([92,82,64]);wat=base*(1-w[:,:,None]*(.85-.62*dp[:,:,None]))+hx('#2a0806')*w[:,:,None]*(.85-.62*dp[:,:,None]);im=np.where((y>sf)[:,:,None],wat,air);ln=np.abs(y-sf)<5;im[ln]=hx('#fff4ea');im[(y>sf+5)&(y<sf+22)]*=1.14
    r=np.random.default_rng(4)
    I=Image.fromarray(np.clip(im,0,255).astype('uint8'));d=ImageDraw.Draw(I,'RGBA')
    for _ in range(58):
        a,b=r.integers(0,W),r.integers(860,H);z=int(4+r.random()**3*30);d.ellipse((a-z,b-z,a+z,b+z),outline=(255,240,228,120),width=3)
    try: from fontTools.ttLib import TTFont
    except Exception: pass
    I.save('wl-bg.png')
def obw():
    from beasts import hound
    HOUNDS='<g transform="translate(1160 990) rotate(-6) scale(.78)">'+hound(leap=1)+'</g>'
    W,H=1920,1080;ob=json.load(open('/fnw/in/ob.json'));from opts import beast
    b=shot(f'<body style="margin:0;background:#000"><svg width="1920" height="1080">{HOUNDS}</svg>',W,H);M=np.asarray(b)[:,:,0]/255.
    F="@font-face{font-family:ob;src:url(http://localhost:8201/games/f/old-blood.woff2)}"
    t=np.zeros((H,W))
    from opts import star
    z=np.asarray(shot('<body style="margin:0;background:#000"><svg width="1920" height="1080">'+''.join(star(60+i*120,62,46,'#fff').replace('#f0ab2a','#fff') for i in range(16))+'</svg>',W,H))[:,:,0]/255.
    bw,bh=120,60;y,x=np.mgrid[0:H,0:W];ro=y//bh;xo=x+(ro%2)*bw//2;co=xo//bw;r=np.random.default_rng(2);tn=r.random((200,60))[ro,co];jx=np.minimum(xo%bw,bw-1-xo%bw);jy=np.minimum(y%bh,bh-1-y%bh);jd=np.minimum(jx,jy)
    dist=nd.distance_transform_edt(M>.5);dist2=nd.distance_transform_edt(t>.5);dz=nd.distance_transform_edt(z>.5)
    rise=lambda d,w,h:h*np.sqrt(np.clip(1-(1-np.clip(d/w,0,1))**2,0,1))
    hgt=nd.gaussian_filter(rise(dist,95,78)+rise(dist2,7,5)+rise(dz,12,7),1.6)+nd.gaussian_filter(np.clip(jd/7.,0,1)*7,1.0)+noise(W,H,26,5,3)*5+tn*4
    gy,gx=np.gradient(hgt);n=1/np.sqrt(gx**2+gy**2+1);L=np.array([-.55,-.62,.56]);L/=np.linalg.norm(L);df=np.clip((-gx*L[0]-gy*L[1]+L[2])*n,0,1);hv=L+np.array([0,0,1]);hv/=np.linalg.norm(hv);sp=np.clip((-gx*hv[0]-gy*hv[1]+hv[2])*n,0,1)**60
    cr=noise(W,H,60,11,5)[:,:,None];blue=hx('#1b4a9e')*(1-.0)+(tn[:,:,None]-.5)*np.array([14,30,46]);blue=blue*(.74+cr*.55);gold=hx('#e9a52b')+(tn[:,:,None]-.5)*np.array([40,40,24]);gold=gold*(.78+cr*.42);cream=hx('#fff3d6')*(.98+cr*.22)
    C=np.where((M>.5)[:,:,None],gold,blue);band=(y<124)[:,:,None];C=np.where(band,hx('#0f2a66')*(.8+cr*.4),C);C=np.where((z>.5)[:,:,None],cream,C);C=np.where((t>.5)[:,:,None],cream,C)
    sq=((y>120)&(y<138)|(y>1000)&(y<1018))[:,:,None];C=np.where(sq,gold,C)
    im=C*(.46+.72*df)[:,:,None]+sp[:,:,None]*70;im*=(1-.62*np.clip(1-jd/3.2,0,1))[:,:,None];chip=(noise(W,H,18,21,4)>.72)&(noise(W,H,120,7,2)>.55);im=np.where(chip[:,:,None],hx('#b08a5c')*(.55+.6*df)[:,:,None],im);vg=1.05-.35*np.hypot((x/W-.7),(y/H-.45)*.8)**1.5
    Image.fromarray(np.clip(im*vg[:,:,None],0,255).astype('uint8')).save('obw.png')
def cartw():
    W,H=240,135;u=8;n=noise(W,H,58,31,5);y,x=np.mgrid[0:H,0:W].astype(float);e=n+.10*np.cos((x-160)/150*3.0)*np.cos((y-66)/225*4.2)-.02-.55*np.clip((95-x)/60,0,1);n2=noise(W,H,34,77,4);im=np.zeros((H,W,3))
    q=np.quantile(e,[.46,.52,.555,.58]);im[:]=hx('#4f97a3');im[e>q[0]]=hx('#7fc0c4');im[e>q[1]]=hx('#a9d9cf');im[e>q[2]]=hx('#f0d58c');L=e>q[3];g=L&(n2>.0);im[g]=hx('#8dba62');im[L&(n2>.52)]=hx('#6fa05a');im[L&(n2<.40)]=hx('#d9b865')
    deep=(e<np.quantile(e,.2));im[deep]=hx('#3f8290')
    # shoreline ink
    ed=L^nd.binary_erosion(L);im[ed&(np.roll(L,-1,0)==0)]=hx('#5c7a3a')
    # nations: nearest capital, borders dotted, a wash of color
    r=random.Random(5);la=np.argwhere(L&nd.binary_erosion(L,iterations=5));caps=[]
    while len(caps)<7:
        c=la[r.randrange(len(la))]
        if all(np.hypot(*(c-d))>34 for d in caps): caps.append(c)
        elif r.random()<.0005: break
    dd=np.stack([np.hypot(x-c[1]+(n-.5)*70,y-c[0]+(n2-.5)*70) for c in caps]);ow=dd.argmin(0);TN=['#c8412e','#2f6b9a','#e0a32e','#7d4591','#2c6a5f','#d8743a','#3a3f8a']
    for i,c in enumerate(TN): m=L&(ow==i);im[m]=im[m]*.74+hx(c)*.26
    bd=L&((ow!=np.roll(ow,1,0))|(ow!=np.roll(ow,1,1)));im[bd&(((x+y).astype(int)%3)<2)]=hx('#2a241b')
    img=Image.fromarray(im.astype('uint8')).resize((1920,1080),0);d=ImageDraw.Draw(img);px=lambda X,Y,rows,m,s=4:[d.rectangle((X+i*s,Y+j*s,X+i*s+s-1,Y+j*s+s-1),fill=m[c]) for j,rw in enumerate(rows) for i,c in enumerate(rw) if c in m]
    TR=["..g..",".ggg.","ggggd",".ggd.","..k.."];MT=["....k.....","...kwk....","..kwwbk...",".kwbwbbk..","kbbbbbbbk."];KM={'g':'#3f7a3c','d':'#2c5a2c','k':'#2a241b','w':'#fff6dc','b':'#a58b6a'};it=[]
    ds=nd.distance_transform_edt(L)
    for _ in range(9000):
        a,b=r.randrange(W-6),r.randrange(H-6)
        if not L[b+3,a+2] or ds[b+3,a+2]<3 or bd[b:b+5,a:a+5].any(): continue
        if any(abs(a-p)<5 and abs(b-w)<4 for p,w,_ in it) or any(abs(a-c[1])<11 and abs(b-c[0])<9 for c in caps): continue
        if ds[b+3,a+2]>11 and n[b,a]>.56 : it.append((a,b,1))
        elif n2[b+2,a+2]>.545: it.append((a,b,0))
    for a,b,k in sorted(it,key=lambda t:t[1]): px(a*u,b*u,MT if k else TR,KM,5 if k else 6)
    # rivers and roads
    CS=["k.k.k.k","kkkkkkk","kcckcck","kckkkck","kkk.kkk"];
    pts=[(int(c[1])*u,int(c[0])*u) for c in caps]
    for i in range(len(pts)):
        j=min((q for q in range(len(pts)) if q!=i),key=lambda q:math.dist(pts[i],pts[q]));a,b=pts[i],pts[j];N=int(math.dist(a,b)//18)
        for t in range(2,N-1):
            f=t/N;X=a[0]+(b[0]-a[0])*f+math.sin(f*6+i)*18;Y=a[1]+(b[1]-a[1])*f+math.cos(f*5+i)*14
            if L[min(H-1,int(Y)//u),min(W-1,int(X)//u)]: d.rectangle((X,Y,X+9,Y+7),fill='#fff6dc',outline='#2a241b')
    for i,(X,Y) in enumerate(pts): px(X-28,Y-24,CS,{'k':'#2a241b','c':TN[i]},8);d.rectangle((X-4,Y-56,X-1,Y-24),fill='#2a241b');d.rectangle((X,Y-56,X+22,Y-42),fill=TN[i])
    # sea things
    sea=np.argwhere(nd.binary_erosion(~L,iterations=11)&(y>14)&(y<120)&(x>70)&(x<225));SHIP=["....w....","...kww...","...kwww..","...kwwww.","...k.....","ccccccccc",".ccccccc."];WY=["...ss........","..ssss...ss..","..seks..ssss.","...sss.ss..ss","....sssss...s"]
    for i,(rows,m,s) in enumerate(((SHIP,{'w':'#fff6dc','k':'#2a241b','c':'#8a4a2c'},9),(WY,{'s':'#2c6a5f','e':'#fff6dc','k':'#2a241b'},9),(SHIP,{'w':'#c8412e','k':'#2a241b','c':'#8a4a2c'},7))):
        if len(sea): c=sea[int(len(sea)*(.12+.36*i))];px(int(c[1])*u-40,int(c[0])*u-40,rows,m,s)
    img.save('cartw.png')

def wlw():
    W,H=1920,1080;t=1-np.asarray(shot(None,W,H,'file:///fnw/po/wlw.html'))[:,:,0]/255.
    y,x=np.mgrid[0:H,0:W].astype(np.float32);sf=470+34*np.sin(x*.0052+.6)+16*np.sin(x*.0131+2)+7*np.sin(x*.03);dp=np.clip((y-sf)/(H-470),0,1);n=noise(W,H,360,4,4)-.5;m=noise(W,H,240,9,4)-.5
    dx=(np.sin(y*.013+n*9)*26+n*190)*dp**.55*1.35;dy=(np.sin(x*.009+m*8)*20+m*150)*dp**.7;w=nd.map_coordinates(t,[np.clip(y+dy,0,H-1),np.clip(x+dx,0,W-1)],order=1);bl=[w]+[nd.gaussian_filter(w,s) for s in(3,8,17)];k=np.clip(dp*3.2,0,2.999);i=k.astype(int);f=k-i;S_=np.stack(bl);w=np.take_along_axis(S_,i[None],0)[0]*(1-f)+np.take_along_axis(S_,np.minimum(i+1,3)[None],0)[0]*f
    paper=hx('#edebe2');ink=hx('#17191c');air=paper*(1-t[:,:,None])+ink*t[:,:,None];c1,c2=hx('#d2553c'),hx('#5e130d');base=c1*(1-dp[:,:,None]**.8)+c2*dp[:,:,None]**.8
    # caustics
    q=np.zeros((H,W));
    for s,sc in((13,300),(29,210)):
        a=noise(W,H,sc,s,2);b=noise(W,H,sc,s+50,2);q=np.maximum(q,np.exp(-np.abs(a-b)*62))
    base=base+q[:,:,None]*(1-dp[:,:,None])**1.6*np.array([92,82,64]);wat=base*(1-w[:,:,None]*(.85-.62*dp[:,:,None]))+hx('#2a0806')*w[:,:,None]*(.85-.62*dp[:,:,None]);im=np.where((y>sf)[:,:,None],wat,air);ln=np.abs(y-sf)<5;im[ln]=hx('#fff4ea');im[(y>sf+5)&(y<sf+22)]*=1.14
    r=np.random.default_rng(4)
    I=Image.fromarray(np.clip(im,0,255).astype('uint8'));d=ImageDraw.Draw(I,'RGBA')
    for _ in range(58):
        a,b=r.integers(0,W),r.integers(540,H);z=int(4+r.random()**3*30);d.ellipse((a-z,b-z,a+z,b+z),outline=(255,240,228,120),width=3)
    try: from fontTools.ttLib import TTFont
    except Exception: pass
    L=np.clip((np.arange(W)-420)/700,0,1)[None,:,None];im2=np.asarray(I).astype(float);pl=np.where((y>sf)[:,:,None],base,paper);im2=pl*(1-L)*.94+im2*(1-(1-L)*.94);I=Image.fromarray(np.clip(im2,0,255).astype('uint8'));I.save('wlw.png')
for k in sys.argv[1:]: globals()[k]();print(k)
