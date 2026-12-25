"""Transparent wordmarks, icons and share pictures for every project."""
import sys,os
sys.path.insert(0,'/fnw')
import art;from art import *
def crop(x,y,w,h,body,label): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" role="img" aria-label="{label}">{body}</svg>'
def after(k,cut):
    """a hero without its ground: drop the first pieces up to the marker"""
    s=getattr(art,'h_'+k)();i=s.index(cut);return s[i:]
W={}
# sign with Peter's face
s=h_but();i=s.index('<path d="M492 92');W['but']=crop(480,76,664,436,s[i:],'Dept. of Buttons, starring Peter')
W['but-face']=crop(-6,0,252,206,face(),'')
# towers
s=h_kem();a=s.index('<rect x="56');b=s.index('<rect x="0" y="432"');W['kem']=crop(50,120,1100,316,s[a:b],'KEMETROPOLIS')
f='overpass:800';s=h_spi();i=s.index('<path');W['spi']=crop(552,140,560,242,s[i:s.rindex('<path')],'Spiral')
W['for']=crop(14,150,1110,372,seats(16,20,150,'#1B1A17','#B8321F')+P(text(PIX,'first normal',566,268,74,0),'#1B1A17')+P(text(PIX,'forum',560,420,178,-4),'#1B1A17'),'First Normal Forum')
def still(ink):
    out='';x=110;sz=230;f='jost:600';dune=lambda x:350 if x<560 else 350+95*(1-math.cos(min(1,(x-560)/470)*math.pi))/2
    for i,c in enumerate('stillfall'):
        gw=width(f,c,sz);cx=x+gw/2;ang=0
        if i>=5: ang=math.degrees(math.atan2(dune(cx+20)-dune(cx-20),40))
        p,a=glyph(f,c,x,dune(cx)+6,sz,rot=ang);out+=P(p,ink);x+=a+(4 if i<5 else 9)
    return out
W['sti']=crop(104,170,764,250,still('#fff'),'Stillfall')
W['sti-dark']=crop(104,170,764,250,still('#2A1020'),'Stillfall')
W['hea']=crop(60,112,1068,302,G(gate(),48,96,1.36)+P(text('sancreek','EADGATE',384,384,176,3),'#15161F','transform="translate(7 7)"')+P(text('sancreek','EADGATE',384,384,176,3),'#F0DDAE'),'Headgate')
s=h_wed();i=s.index('<g',10);W['wed']=crop(40,40,1120,460,s[s.index('<ellipse'):],'Wedjat')
W['fra']=crop(0,0,240,240,G(frac(),0,18,.92),'')
f='saira-stencil-one'
def wl(y=100):
    t=lambda dx,c:P(text(f,'WATERLOGGED',4+dx,y+46,128,2),c)
    return crop(0,0,1060,200,f'<clipPath id="wa"><rect width="1100" height="{y-4}"/></clipPath><clipPath id="wb"><rect y="{y+4}" width="1100" height="200"/></clipPath><g clip-path="url(#wa)">{t(0,"#EDEBE2")}</g><g clip-path="url(#wb)">{t(14,"#F3B9A4")}</g>','Waterlogged')
W['wat']=wl()
W['day']=crop(76,120,1070,300,G(spiral(48,20,1.42,'#2B211B',7.6)+P(HULL,'#B9552B'),70,110,1.32)+P(text('limelight','DAYBOAT',426,318,133,3),'#2B211B'),'Dayboat')
os.makedirs('/fnw/br',exist_ok=True)
for k,v in W.items(): open(f'/fnw/br/{k}.svg','w').write(v)
from playwright.sync_api import sync_playwright as PW
if __name__=='__main__':
    with PW() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        def shot(sv,w,h,out,**k):
            g=b.new_page(viewport={'width':w,'height':h});g.set_content('<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>'+sv);g.screenshot(path=out,**k);g.close()
        for k in ITEMS:
            m=svg(240,240,getattr(art,'m_'+k)());open(f'/fnw/br/{k}-icon.svg','w').write(m)
            for z in (16,32,48,128,180,192,512): shot(m,z,z,f'/fnw/br/{k}-{z}.png')
            inner=svg(240,240,getattr(art,'m_'+k)())
            strip=R(0,540,1200,90,'#1B1A17')+runs(LOGO,1.7,40,553,{'#':'#F3EEE5'})+P(text(PIX,'first normal',122,598,36,0),'#F3EEE5')
            shot(svg(1200,630,getattr(art,'h_'+k)()+strip),1200,630,f'/fnw/br/{k}-share.jpg',type='jpeg',quality=88)
        h='<body style="margin:0;background:#777;display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;width:1500px">'+''.join(f'<div>{k}{v}</div>' for k,v in W.items())
        g=b.new_page(viewport={'width':1500,'height':1300});g.set_content(h);g.screenshot(path='/fnw/br/all.png')
