import sys,math,random,json,re
sys.path.insert(0,'/fnw')
from lib import *
LOGO=json.load(open('/fnw/logo.json'))
D=open(__import__('glob').glob('/tmp/claude-tool-results/*/*eb802038.html')[0]).read()
SP=re.search(r"const spiral = '([^']+)'",D).group(1)
PIX='/fnw/f1.woff2'
def G(b,x=0,y=0,s=1,r=0,cx=0,cy=0,ex=''): return f'<g transform="translate({x:g} {y:g}) scale({s:g}) rotate({r:g} {cx:g} {cy:g})" {ex}>{b}</g>'
def S(d,c,w,ex=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {ex}/>'
def C(x,y,r,f,ex=''): return f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{f}" {ex}/>'
def runs(rows,u,x0,y0,pal):
    out={}
    for j,r in enumerate(rows):
        i=0
        while i<len(r):
            k=r[i];n=i
            while n<len(r) and r[n]==k:n+=1
            if k in pal: out.setdefault(k,[]).append(f'M{x0+i*u:g} {y0+j*u:g}h{(n-i)*u:g}v{u:g}h{-(n-i)*u:g}z')
            i=n
    return ''.join(P(''.join(v),pal[k],'shape-rendering="crispEdges"') for k,v in out.items())
def spiral(x,y,s,c,w): return G(S(SP,c,w),x,y,s)
W,H=1200,540
rnd=random.Random(7)
A={}
# ---------- 1 first normal
def m_fn(): return R(0,0,240,240,'#F3EEE5')+runs(LOGO,5,27,25,{'#':'#1B1A17'})
def h_fn():
    b=R(0,0,W,H,'#F3EEE5')
    u=10
    b+=runs(LOGO,u,90,78,{'#':'#1B1A17'})
    for x,y,c in ((257,34,'#FBF8F2'),(486,250,'#B8432F'),(257,484,'#E2B13C'),(34,250,'#1B1A17')): b+=R(x,y,30,30,'#1B1A17')+R(x+5,y+5,20,20,c)
    b+=P(text(PIX,'first',560,262,162,-3),'#1B1A17')+P(text(PIX,'normal',560,400,162,-3),'#1B1A17')
    return b
# ---------- 2 dayboat
HULL='M14 146C40 176 74 190 120 190C166 190 200 176 226 146C222 192 178 214 120 214C62 214 18 192 14 146Z'
def m_day(ink='#2B211B',bg='#EDE3CC',hull='#B9552B'): return R(0,0,240,240,bg)+spiral(48,20,1.42,ink,7.6)+P(HULL,hull)
def h_day():
    b=R(0,0,W,H,'#EDE3CC')
    b+=G(spiral(48,20,1.42,'#2B211B',7.6)+P(HULL,'#B9552B'),70,110,1.32)
    b+=P(text('limelight','DAYBOAT',426,318,133,3),'#2B211B')
    b+=P(text('jost:600','the first normal clothing',432,382,36,.5),'#2B211B')
    b+=R(1096,0,22,96,'#A9E000')
    return b
# ---------- 3 forum
def seats(u,ox,oy,ink,you):
    g=[['.']*30 for _ in range(30)]
    for r,n in ((6.4,6),(9.8,9),(13.2,12)):
        for k in range(n):
            a=math.radians(180*k/(n-1));cx=15+r*math.cos(a);cy=22-r*math.sin(a)
            i=round(cx-1);j=round(cy-1)
            i=min(28,max(0,i))
            for q in (0,1):
                for w in (0,1): g[j+q][i+w]='s'
            if n==4: pass
    for j in range(19,23):
        for i in range(13,17): g[j][i]='y'
    return runs([''.join(r) for r in g],u,ox,oy,{'s':ink,'y':you})
def m_for(): return R(0,0,240,240,'#E2B13C')+seats(7.4,9,10,'#1B1A17','#B8321F')
def h_for():
    b=R(0,0,W,H,'#E2B13C')+seats(16,30,40,'#1B1A17','#B8321F')
    b+=P(text(PIX,'first normal',566,212,74,0),'#1B1A17')+P(text(PIX,'forum',560,360,178,-4),'#1B1A17')
    b+=P(text('jost:600','write the law, then live with it',568,446,36),'#1B1A17')
    return b
# ---------- 4 fractal
def tri(x,y,s): h=s*.866;return f'M{x:.1f} {y-h:.1f}L{x+s/2:.1f} {y:.1f}L{x-s/2:.1f} {y:.1f}Z'
def dtri(x,y,s): h=s*.866;return f'M{x:.1f} {y:.1f}L{x+s/2:.1f} {y-h:.1f}L{x-s/2:.1f} {y-h:.1f}Z'
def frac(l='#C6FF3D',d='#8FBF22',r='#FF4B2E',gap=5):
    s=84;h=s*.866;cx,by=112,190;b=P(tri(cx,by-h-gap,s),l)+P(tri(cx-s/2-gap*.5,by,s),l)+P(dtri(cx,by,s),d)
    t=s/2-3;hh=t*.866;q=P(tri(0,-hh-3,t),l)+P(tri(-t/2-1.5,0,t),l)+P(dtri(0,0,t),d)
    b+=G(q,cx+s/2+16,by+12,1,9)+G(P(tri(0,0,t),r),cx+s/2+50,by+34,1,34)
    return b
def m_fra(): return R(0,0,240,240,'#1A1712')+G(frac(),0,18,.92)
def h_fra():
    b=R(0,0,W,H,'#1A1712');s=120;hh=s*.866
    r=random.Random(4)
    for j in range(6):
        for i in range(-1,22):
            x=i*s/2;y=(j)*hh
            if x<640+ r.random()*160 : continue
            c=r.choice(['#24211A','#2B281F','#201D17','#312E22'])
            b+=P(tri(x,y+hh,s) if (i+j)%2 else dtri(x,y+hh,s),c)
    b+=G(frac(),60,70,1.62)
    f=text('unbounded:900','Frac',476,326,138,-4);w=width('unbounded:900','Frac',138,-4)
    b+=P(f,'#C6FF3D')
    b+=P(text('unbounded:900','tal',476+w+10,342,138,-4,rot=3,fn=lambda i,c,x:{'dy':i*7}),'#A3D62A')
    b+=P(text('jost:600','take the land, then try to hold it',476,424,34),'#F3F7E6')
    return b
# ---------- 5 stillfall
DROP='M120 14C150 74 196 104 196 152A76 76 0 0 1 44 152C44 104 90 74 120 14Z'
def drop(i=0):
    return f'<clipPath id="dr{i}"><path d="{DROP}"/></clipPath><g clip-path="url(#dr{i})">'+R(0,0,240,240,'#CFE6DF')+C(98,122,20,'#F7F1DF')+P('M30 176C70 120 120 128 150 166C170 192 190 190 210 176V240H30Z','#4E9A97')+P('M30 206C80 168 120 196 150 208C176 218 196 212 210 200V240H30Z','#1D4A50')+'</g>'
def m_sti(): return R(0,0,240,240,'#F2A33C')+drop('m')
def h_sti():
    b=R(0,0,W,H,'#F2A33C')+C(960,150,64,'#FBEBD0')
    dune=lambda x:350+0 if x<560 else 350+95*(1-math.cos(min(1,(x-560)/470)*math.pi))/2
    pts=' '.join(f'L{x} {dune(x)+26:.1f}' for x in range(0,1210,20))
    b+=P(f'M0 540{pts}L1200 540Z','#B8432A')+P('M0 540V452C260 420 420 520 700 500C900 486 1040 520 1200 496V540Z','#5E2338')
    # letters: still stands, fall slides; the l's drop through
    f='jost:600';x=110;sz=230;ink='#2A1020'
    for i,c in enumerate('stillfall'):
        gw=width(f,c,sz)
        cx=x+gw/2;y=dune(cx)+6
        ang=0
        if i>=5: ang=math.degrees(math.atan2(dune(cx+20)-dune(cx-20),40))
        p,a=glyph(f,c,x,y,sz,rot=ang);b+=P(p,ink);x+=a+(4 if i<5 else 9)
    b+=G(drop('h'),992,268,.62,58,120,120)
    return b
# ---------- 6 dept of buttons
def btn(x,y,s=1):
    return G(P('M-46 18C-44 40 44 41 46 17L45 2L-45 3Z','#8E1A12')+S('M-46 18C-44 40 44 41 46 17L45 2L-45 3Z','#14121A',8)+P('M-44 3C-46 -36 45 -39 45 2C40 19 -40 20 -44 3Z','#E5321F')+S('M-44 3C-46 -36 45 -39 45 2C40 19 -40 20 -44 3Z','#14121A',8)+S('M-22 -14C-14 -21 -4 -22 4 -22','#FFFFFF',7),x,y,s)
def sweat(x,y,s=1): return G(P('M0 -18C8 -4 12 2 11 9C10 19 -10 19 -11 8C-11 1 -6 -6 0 -18Z','#FFFFFF')+S('M0 -18C8 -4 12 2 11 9C10 19 -10 19 -11 8C-11 1 -6 -6 0 -18Z','#14121A',6),x,y,s)
def face():
    return btn(68,104,1.02)+btn(172,100,1.02)+S('M54 178C66 164 78 192 92 177C104 164 116 191 130 176C142 163 156 190 168 176C176 168 182 172 188 180','#14121A',10)+sweat(214,42,1.1)+sweat(24,46,.85)+S('M96 34C100 24 104 18 110 14M122 32C124 22 130 16 136 12M146 36C150 28 156 24 164 20','#14121A',8)
def m_but(): return R(0,0,240,240,'#5DB7F5')+face()
def h_but():
    b=R(0,0,W,H,'#5DB7F5')
    for j in range(9):
        for i in range(0,62): b+=C(i*20+(j%2)*10,250+j*20,1.2+j*.75,'#FFFFFF')
    b+=P('M0 432C300 424 700 440 1200 428V540H0Z','#4FBF62')+S('M-10 432C300 424 700 440 1210 428','#14121A',8)
    b+=G(face(),70,96,1.5)
    b+=P('M492 92L1128 84L1134 394L488 400Z','#FFFFFF')+S('M492 92L1128 84L1134 394L488 400Z','#14121A',9)
    j=lambda i,c,x:{'rot':(-2,1.5,-1,2,0,-1.5,1)[i%7],'dy':(0,3,-3,2,-1)[i%5]}
    b+=P(text('londrina-solid:900','DEPT. OF',524,226,128,2,fn=j),'#14121A')+P(text('londrina-solid:900','BUTTONS',522,368,164,2,fn=j),'#E5321F')
    b+=P('M650 446L970 441L972 502L648 505Z','#C9B6EA')+S('M650 446L970 441L972 502L648 505Z','#14121A',7)+P(text('londrina-solid:400','starring Peter',810,488,44,1,'m'),'#14121A')
    return b
# ---------- 7 kemet
def kep(u,x,y):
    r=[]
    def q(a,b,w,h,c): r.append(R(x+a*u,y+b*u,w*u,h*u,c,'shape-rendering="crispEdges"'))
    q(-5,-4,3,4,'#4a6a14');q(2,-4,3,4,'#4a6a14')
    for j in range(-19,-2):
        t=1-((j+.5+11)/8)**2
        if t>0: n=round(9*math.sqrt(t));q(-n,j,2*n,1,'#8fbf2c')
    q(-4,-16,3,2,'#c4e65a');q(-7,-4,2,4,'#8fbf2c');q(1,-16,5,5,'#fff');q(-6,-13,4,4,'#fff');q(4,-14,2,2,'#000');q(-4,-11,2,2,'#000');q(-3,-8,8,2,'#2a3a08')
    return ''.join(r)
def sunb(u,x,y,rad):
    o=''
    for j in range(-rad,rad):
        n=round(math.sqrt(max(0,rad*rad-(j+.5)**2)))
        c='#FFD34D' if j<rad*.2 else '#F2992E'
        if n:o+=R(x-n*u,y+j*u,2*n*u,u,c,'shape-rendering="crispEdges"')
    o+=R(x-rad*u*.55,y-rad*u*.6,3*u,2*u,'#FFF3C4')+R(x-rad*u*.7,y-rad*u*.6+2*u,2*u,2*u,'#FFF3C4')
    return o
def m_kem(): return R(0,0,240,240,'#1B1440')+R(0,204,240,36,'#0E0A26')+kep(6,70,204)+sunb(6,170,150,9)
def h_kem():
    u=8;b=R(0,0,W,H,'#1B1440')
    for i in range(46): b+=R(rnd.randrange(0,150)*8,rnd.randrange(0,30)*8,4,4,'#6C5CB0')
    # tower lettering from the pixel face, each letter its own height
    from fontTools.pens.boundsPen import BoundsPen
    f='press-start-2p';word='KEMETROPOLIS';hts=[30,24,35,27,38,26,22,30,0,28,24,32];cols=['#FFE9B0','#F2992E'];x=56;base=432;cw=11
    F,gs,cm,em=font(f)
    from fontTools.pens.pointInsidePen import PointInsidePen
    bp=BoundsPen(gs);gs[cm[ord('E')]].draw(bp);YO=em/8-bp.bounds[1]
    def bit(c):
        g=gs[cm[ord(c)]];o=[]
        for r in range(7):
            row=''
            for k in range(7):
                p=PointInsidePen(gs,((k+.5)*em/8,(7-r+.5)*em/8-YO));g.draw(p);row+='#' if p.getResult() else '.'
            o.append(row)
        return o
    for i,c in enumerate(word):
        gx=x+i*91
        if i==8: continue
        rows=bit(c);h=hts[i]
        # stretch middle rows
        ex=h-7*2
        seq=[]
        for r in range(7): seq+= [rows[r]]*2
        # insert stretch on the row that is mostly stems
        k=min(range(1,6),key=lambda r:(rows[r].count('#'),abs(r-4)))
        pos=2*k+1;seq=seq[:pos]+[rows[k]]*ex+seq[pos:]
        U=11.4
        b+=runs(seq,U,gx,base-len(seq)*U*.8 if False else base-len(seq)*8,{'#':'#FFE9B0'}) if False else ''
        for j,row in enumerate(seq):
            q=0
            while q<7:
                if row[q]!='#': q+=1;continue
                n=q
                while n<7 and row[n]=='#': n+=1
                b+=R(gx+q*12,base-(len(seq)-j)*8,(n-q)*12,8.2,'#FFE9B0','shape-rendering="crispEdges"');q=n
        top=base-len(seq)*8
        for w in range(int(ex/4)): 
            if row and (i+w)%2==0: 
                sx=[q for q in range(7) if rows[k][q]=='#']
                b+=R(gx+sx[0]*12+8,top+ (2*k+3)*8+w*32,8,8,'#2FD6C3')
    b+=sunb(7,56+8*91+42,base-49,7)
    b+=R(0,base,W,108,'#0E0A26')+R(0,base,W,8,'#2FD6C3')
    b+=kep(5,600,base+88)+sunb(5,672,base+58,6)
    b+=P(text('press-start-2p','THE BALLAD OF KEP',56,base+70,26),'#FFE9B0')
    return b
# ---------- 8 spiral timer
def dots(cx,cy,R0,c='#2A1A0F',l='#A8361C',big=1.3):
    o=''
    for k in range(15):
        a=math.radians(-90+k*33);r=R0*(.13+.87*(k/14));o+=C(cx+r*math.cos(a),cy+r*math.sin(a),R0*(.035+.062*k/14)*big,l if k==14 else c)
    return o
def m_spi(): return R(0,0,240,240,'#CFAC7F')+dots(120,120,84)
def h_spi():
    b=R(0,0,W,H,'#CFAC7F')+dots(300,270,196)
    f='overpass:800';b+=P(text(f,'sp',560,330,210,-6),'#2A1A0F');x=560+width(f,'sp',210,-6)-6
    p,a=glyph(f,'i',x,330,210)
    parts=[q for q in re.split(r'(?=M)',p) if q];ys=[float(re.match(r'M([-\d.]+)[ ,]([-\d.]+)',q).group(2)) for q in parts]
    parts=[q for _,q in sorted(zip(ys,parts))];
    b+=P(parts[1],'#2A1A0F')+C(x+a/2,330-164,19,'#A8361C')
    b+=P(text(f,'ral',x+a-6,330,210,-6),'#2A1A0F')+P(text(f,'25:00',566,416,54),'#2A1A0F')
    return b
# ---------- 9 paradollia
BL='M52 66C44 34 84 14 112 34C126 44 134 30 154 26C190 18 214 46 200 78C192 96 206 106 210 128C216 164 188 176 170 172C152 168 150 196 126 210C98 226 60 210 62 178C63 160 42 156 34 134C26 110 58 98 52 66Z'
H1='M124 64C142 56 160 66 160 84C160 104 172 112 158 124C142 136 124 122 122 104C120 88 108 72 124 64Z';H2='M84 116C92 112 100 118 96 127C92 136 80 133 79 125C78 120 80 118 84 116Z';H3='M108 176C116 172 126 178 120 184C114 190 102 184 108 176Z'
def shape(a,b_,c,f): return G(f'<path fill-rule="evenodd" d="{BL}" fill="{c}"/>',9,10)+f'<path fill-rule="evenodd" d="{BL}{H1}{H2}{H3}" fill="{a}"/>'+P('M52 66C44 34 84 14 112 34L96 78L58 96C56 84 55 76 52 66Z',f)+P('M210 128C216 164 188 176 170 172L176 142Z',f)
def m_par(): return R(0,0,240,240,'#3A1D66')+shape('#F58AC6','','#3F6BE0','#FFC2E2')
def h_par():
    b=R(0,0,W,H,'#3A1D66')
    # torn paper tide
    r=random.Random(12)
    for base,amp,c in ((330,60,'#4C2C8C'),(404,46,'#3F6BE0'),(462,34,'#F58AC6')):
        d=f'M0 540L0 {base}'
        for x in range(0,1221,30): d+=f'L{x} {base+amp*math.sin(x/170+base)+r.uniform(-9,9):.1f}'
        b+=P(d+'L1200 540Z',c)
    b+=G(shape('#F58AC6','','#3F6BE0','#FFC2E2'),36,36,1.32)
    rot=(-4,3,-2,5,-3,2,-5,3,-2,4);dy=(0,6,-4,3,8,-6,4,-3,6,0)
    f=lambda i,c,x:{'rot':rot[i],'dy':dy[i]}
    b+=P(text('caprasimo','Paradollia',392,296,135,0,fn=f),'#23104A','transform="translate(7 9)"')
    L=text('caprasimo','Paradollia',392,296,135,0,fn=f)
    for i,p in enumerate(L): b+=P(p,('#FFF6FB','#FFC2E2','#FFF6FB','#BFD0FF')[i%4])
    return b
# ---------- 10 headgate
def gate(post='#F0DDAE',plank='#B4442B',water='#4FA39A',ink='#15161F'):
    b=''
    for x in (44,152): b+=P(f'M{x-12} 22H{x+56}V44H{x+44}V196H{x+56}V218H{x-12}V196H{x}V44H{x-12}Z',post)
    b+=R(110,34,20,40,post)+R(96,26,48,12,post)
    b+=R(88,70,64,50,plank)+R(88,86,64,4,ink)+R(88,103,64,4,ink)
    b+=P('M88 150C98 142 110 142 120 150S142 158 152 150V196H88Z',water)+S('M96 170C104 164 112 164 120 170S136 176 144 170',ink,4)
    return b
def m_hea(): return R(0,0,240,240,'#1E2A5A')+gate()
def h_hea():
    b=R(0,0,W,H,'#1E2A5A')+C(985,150,92,'#F0DDAE')
    b+=P('M0 330L130 262L250 300L420 226L560 288L760 238L900 300L1040 260L1200 316V540H0Z','#172046')
    b+=G(gate(),48,96,1.36)
    f='sancreek';b+=P(text(f,'EADGATE',384,384,176,3),'#15161F','transform="translate(7 7)"')+P(text(f,'EADGATE',384,384,176,3),'#F0DDAE')
    d='M0 424C30 412 60 412 90 424'+''.join(f'S{150+i*90-0} 436 {180+i*90} 424' if i%2==0 else f'S{150+i*90} 412 {180+i*90} 424' for i in range(14))
    b+=P(d+'V540H0Z','#4FA39A')
    b+=P(text('smythe','Book One: East Tongue',388,498,54,1),'#15161F')
    return b
# ---------- 11 perfect crime
def tag(i=0):
    b=S('M120 52C96 10 150 -8 146 30C142 58 120 50 120 52','#A8281E',5)
    b+=P('M82 30H158L188 66V216H52V66Z','#D8B478')+C(120,58,17,'#A8281E')+C(120,58,8,'#2C443D')
    b+=R(70,112,100,5,'#2B2118')+R(70,144,100,5,'#2B2118')+R(70,176,62,5,'#2B2118')
    return b
def slice_(b,i,x0,x1,cuts,shift):
    o='';e=[x0]+cuts+[x1]
    for k in range(len(e)-1): o+=f'<clipPath id="c{i}{k}"><rect x="{e[k]+1.5}" y="-50" width="{e[k+1]-e[k]-3}" height="700"/></clipPath><g transform="translate(0 {shift[k]})"><g clip-path="url(#c{i}{k})">{b}</g></g>'
    return o
def m_cri(): return R(0,0,240,240,'#2C443D')+G(tag(),6,14,.95,11,120,120)
def h_cri():
    b=R(0,0,W,H,'#C6D6C6')+R(0,404,W,136,'#2C443D')+R(0,398,W,6,'#F2F0E4')
    f='six-caps';z=392*1040/width(f,'THE PERFECT CRIME',392,3)
    b+=P(text(f,'THE PERFECT CRIME',74,404,z,3),'#1C2A26')
    b+=G(tag(),975,398,.62,8,120,40)
    b+=P(text('jost:400','a novel by Callum Campbell',78,486,38),'#F2F0E4')
    return b
# ---------- 12 wedjat
def ball(cx,cy,r,seam='#F4EBD6',i=0):
    q=[('#F4EBD6',-90),('#D13B2A',0),('#EDB52E',90),('#15130F',180)];b=''
    for c,a in q:
        def pt(rr,ang): a_=math.radians(ang);return cx+rr*math.cos(a_),cy+rr*math.sin(a_)
        x1,y1=pt(r,a-45);x2,y2=pt(r,a+45);k1=pt(r*.55,a-45-38);k2=pt(r*.55,a+45-38)
        b+=P(f'M{cx} {cy}Q{k1[0]:.1f} {k1[1]:.1f} {x1:.1f} {y1:.1f}A{r} {r} 0 0 1 {x2:.1f} {y2:.1f}Q{k2[0]:.1f} {k2[1]:.1f} {cx} {cy}Z',c)
    b+=f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{seam}" stroke-width="{r*.05:.1f}"/>'
    e=r*.8;b+=P(f'M{cx-e} {cy}Q{cx} {cy-e*.86} {cx+e} {cy}Q{cx} {cy+e*.86} {cx-e} {cy}Z','#10231F')+S(f'M{cx-e} {cy}Q{cx} {cy-e*.86} {cx+e} {cy}Q{cx} {cy+e*.86} {cx-e} {cy}Z',seam,r*.06)
    b+=C(cx,cy,r*.27,seam)+C(cx,cy,r*.13,'#10231F')
    return b
def m_wed(): return R(0,0,240,240,'#10231F')+ball(120,120,92)
def h_wed():
    b=R(0,0,W,H,'#10231F')
    for k in range(1,9): b+=f'<ellipse cx="270" cy="270" rx="{26*k}" ry="212" fill="none" stroke="#2F5A4E" stroke-width="2"/>'
    for k in range(-4,5):
        yy=270+k*46;rr=math.sqrt(max(0,212**2-(k*46)**2));b+=S(f'M{270-rr:.0f} {yy}H{270+rr:.0f}','#2F5A4E',2)
    b+=ball(270,270,150)
    L={'W':'M0 0L22 100L48 30L74 100L96 0','E':'M62 0H0V100H62M0 50H50','D':'M0 0H26C88 0 88 100 26 100H0Z','J':'M54 0V66C54 112 0 112 0 70','A':'M0 100L42 0L84 100M15 66H69','T':'M0 0H76M38 0V100'}
    adv={'W':96,'E':62,'D':72,'J':54,'A':84,'T':76};x=546;s=1.0
    for ch in 'WEDJAT':
        g=S(L[ch],'#F4EBD6',21)+S(L[ch],'#10231F',12)+S(L[ch],'#F4EBD6',1.8)
        b+=G(g,x,212,s);x+=(adv[ch]+(40 if ch=="W" else 32))*s*.92
    for i,c in enumerate(('#F4EBD6','#D13B2A','#EDB52E','#15130F')): b+=R(546+i*62,372,50,14,c,'stroke="#F4EBD6" stroke-width="2"')
    return b
# ---------- 13 flop trot
def st(d,c='#FFF3DA',w=4): return S(d,c,w,'stroke-dasharray="11 9"')
def bt(x,y,r,c,th='#2B2233'): 
    o=C(x,y,r,c)+f'<circle cx="{x}" cy="{y}" r="{r*.72:.1f}" fill="none" stroke="{th}" stroke-opacity=".35" stroke-width="3"/>'
    for a in (45,135,225,315): o+=C(x+r*.32*math.cos(math.radians(a)),y+r*.32*math.sin(math.radians(a)),r*.13,th)
    q=r*.32*.707;return o+S(f'M{x-q:.1f} {y-q:.1f}L{x+q:.1f} {y+q:.1f}M{x+q:.1f} {y-q:.1f}L{x-q:.1f} {y+q:.1f}',th,3.5)
def doll():
    b=''
    for i,(x,y,dx,dy) in enumerate(((60,66,-30,-22),(80,48,-18,-34),(104,40,-6,-34),(130,40,8,-34),(154,48,22,-30),(174,66,34,-18),(70,56,-34,-4),(164,56,38,-4))): b+=S(f'M{x} {y}Q{x+dx*.2:.0f} {y+dy} {x+dx} {y+dy*.6:.0f}','#D9541E',13)
    d='M62 74C80 38 158 36 178 74C192 104 190 150 170 182C148 212 94 214 72 184C50 152 48 106 62 74Z'
    b+=P(d,'#E9C18C')+st('M70 82C86 52 152 50 170 80C182 106 180 148 162 174C144 198 98 200 80 176C60 148 58 108 70 82Z','#9A6A3A',4)
    b+=bt(92,112,24,'#2E7FC2')+bt(150,106,19,'#5BA84A')
    b+=S('M84 160C104 180 142 178 162 154','#2B2233',6)+S('M94 156L90 174M110 164L108 182M128 164L130 181M146 156L152 172','#2B2233',5)+P('M116 128L128 128L122 140Z','#C93A2C')
    return b
def ging(w,h,a,c,s=60):
    b=R(0,0,w,h,a)
    for x in range(0,w,s*2): b+=R(x,0,s,h,c,'fill-opacity=".5"')
    for y in range(0,h,s*2): b+=R(0,y,w,s,c,'fill-opacity=".5"')
    return b
def m_flo(): return R(0,0,240,240,'#2E7D68')+''.join(C(x*46+(y%2)*23,y*46,9,'#3B8D76') for y in range(6) for x in range(6))+G(doll(),0,4)
def h_flo():
    b=R(0,0,W,H,'#2E7D68')
    for y in range(0,13):
        for x in range(0,28): b+=C(x*46+(y%2)*23,y*46,9,'#3B8D76')
    return b+G(doll(),24,96,1.45,-8,120,120)
# ---------- 14 waterlogged
def hull(b_fn,cid,w,h,y,top='#17191C',bot='#B23A26'):
    return f'<clipPath id="{cid}t"><rect x="0" y="0" width="{w}" height="{y}"/></clipPath><clipPath id="{cid}b"><rect x="0" y="{y}" width="{w}" height="{h-y}"/></clipPath><g clip-path="url(#{cid}t)">{b_fn(top)}</g><g clip-path="url(#{cid}b)">{b_fn(bot)}</g>'
def m_wat():
    f=lambda c:P(text('saira-stencil-one','W',120,184,222,0,'m'),c)
    b=R(0,0,240,128,'#17191C')+R(0,128,240,112,'#B23A26')+R(0,124,240,7,'#EDEBE2')
    return b+f('#EDEBE2')+R(0,124,240,7,'#17191C','opacity="0"')
def h_wat():
    y=322;b=R(0,0,W,y,'#17191C')+R(0,y,W,H-y,'#B23A26')+R(0,y-5,W,10,'#EDEBE2')
    f='saira-stencil-one';w=width(f,'WATERLOGGED',150,2)
    def wm(dx,c): return P(text(f,'WATERLOGGED',150+dx,368,128,2),c)
    b+=f'<clipPath id="wa"><rect x="0" y="0" width="1200" height="{y-5}"/></clipPath><clipPath id="wb"><rect x="0" y="{y+5}" width="1200" height="300"/></clipPath><g clip-path="url(#wa)">{wm(0,"#EDEBE2")}</g><g clip-path="url(#wb)">{wm(16,"#F3B9A4")}</g>'
    for i,n in enumerate(('50','40','30','20','10')):
        yy=90+i*96;b+=P(text(f,n,34,yy+15,44),'#EDEBE2')
    b+=P(text(f,'LITERS DRAWN SO FAR',154,470,36,2),'#EDEBE2')
    # rivets
    for x in range(150,1200,75): b+=C(x,40,5,'#2B2F34')+C(x,512,5,'#8E2A1A')
    return b
ITEMS=['fn','day','for','fra','sti','but','kem','spi','par','hea','cri','wed','flo','wat']
if __name__=='__main__':
    import os
    os.makedirs('out',exist_ok=True)
    for k in ITEMS:
        open(f'out/{k}-mark.svg','w').write(svg(240,240,globals()['m_'+k]()));open(f'out/{k}-hero.svg','w').write(svg(W,H,globals()['h_'+k]()))
    h='<body style="margin:0;background:#888"><div style="display:grid;grid-template-columns:repeat(2,800px);gap:10px">'+''.join(f'<div style="display:flex;gap:6px;align-items:end"><img src="out/{k}-hero.svg" width=640><div><img src="out/{k}-mark.svg" width=120><br><img src="out/{k}-mark.svg" width=28></div></div>' for k in ITEMS)+'</div>'
    open('prev.html','w').write(h)
