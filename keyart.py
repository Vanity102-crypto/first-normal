"""One idea per game. A(k) -> (background, svg drawn in 1000x1000). Icons are drawn separately in 240x240 so they stay simple."""
import math,random
sin,cos,pi=math.sin,math.cos,math.pi
def P(d,f='none',s=None,w=0,e=''): return f'<path d="{d}" fill="{f}"'+(f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '')+f' {e}/>'
def C(x,y,r,f,s=None,w=0,e=''): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f}"'+(f' stroke="{s}" stroke-width="{w}"' if s else '')+f' {e}/>'
def R(x,y,w,h,f,s=None,k=0,e=''): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}"'+(f' stroke="{s}" stroke-width="{k}" stroke-linejoin="round"' if s else '')+f' {e}/>'
def G(s,t): return f'<g transform="{t}">{s}</g>'
def px(rows,m,u,x=0,y=0): return ''.join(R(x+i*u,y+j*u,u+.6,u+.6,m[c]) for j,r in enumerate(rows) for i,c in enumerate(r) if c in m)
INK='#2a1630'
def thumb(x,y,s,face=0,shoe='#e8402f'):
    b='M-16 0C-18 -16 -13 -22 -15 -34C-18 -58 -8 -68 2 -68C14 -68 18 -56 15 -36C13 -24 18 -14 16 0C10 5 -10 5 -16 0Z'
    i=f'c{int(x*7+y)}'
    return G(''.join([P(f'M{q} -14V-4',s=INK,w=4)+f'<ellipse cx="{q+3}" cy="-2" rx="7" ry="4.500" fill="{shoe}" stroke="{INK}" stroke-width="4"/>' for q in(-7,7)])+G(P(b,'#fff4df')+f'<clipPath id="{i}"><path d="{b}"/></clipPath><g clip-path="url(#{i})">'+R(-20,-72,11,80,INK,e='opacity=".1"')+f'<ellipse cx="1" cy="-69" rx="22" ry="10" fill="#2b3fd6"/></g>'+P(b,s=INK,w=4)+P('M-8 -17Q0 -14 8 -17M-6 -12Q0 -9.500 6 -12',s=INK,w=2.6)+C(face-5,-42,2.8,INK)+C(face+5,-42,2.8,INK)+P(f'M{face-4} -33H{face+4}',s=INK,w=2.6),'translate(0 -12) scale(1.18 1.08)'),f'translate({x} {y}) scale({s})')
def whistler(x,y,s):
    t=thumb(0,0,1,face=5,shoe='#2b3fd6').replace('M1 -33H9','M0 0')
    return G(t+G(C(6,-31,3.2,INK),'translate(0 -12) scale(1.18 1.08)')+''.join(P(f'M{a} {b}V{b-17}l9 3',s=INK,w=3.2)+f'<ellipse cx="{a-3}" cy="{b}" rx="4.2" ry="3.2" fill="{INK}"/>' for a,b in((32,-46),(43,-66))),f'translate({x} {y}) scale({s})')
def finger(x,y,s): return G(P('M-46 -1500L-46 -60C-46 -8 -24 8 0 8C26 8 46 -10 46 -60L46 -1500Z','#e8402f',INK,7)+R(20,-1500,22,1440,INK,e='opacity=".14"')+''.join(P(f'M-28 {q}Q0 {q+9} 28 {q}',s=INK,w=5) for q in(-150,-164,-330,-344))+''.join(f'<ellipse cx="{e}" cy="-84" rx="12" ry="16" fill="#fff" stroke="{INK}" stroke-width="5"/>'+C(e,-77,6,INK) for e in(-15,15))+P('M-30 -108L-6 -100M30 -108L6 -100',s=INK,w=7),f'translate({x} {y}) rotate(4) scale({s})')
def drop(x,y,s,c1='#cfe6df',top='#eef7f2',mid='#4e9a97',low='#2c6b70'):
    d='M0 -110C40 -50 72 -10 72 34A72 72 0 0 1 -72 34C-72 -10 -40 -50 0 -110Z'
    return G(f'<clipPath id="dp{int(x)}"><path d="{d}"/></clipPath><g clip-path="url(#dp{int(x)})">'+R(-90,-120,180,240,c1)+C(-16,6,19,top)+P('M-90 40Q-40 8 6 40T90 34V130H-90Z',mid)+P('M-90 74Q-30 48 20 74T90 66V130H-90Z',low)+'</g>',f'translate({x} {y}) scale({s})')
def form(x,y,s,coat='#d8402b',skin='#f3e6c3',ink='#14211d',tag=True): # a shop dummy: no head, no face, just a coat on a stand
    return G(R(-5,70,10,96,ink)+f'<ellipse cx="0" cy="168" rx="46" ry="11" fill="{ink}"/>'+P('M-14 -112H14V-90C40 -88 62 -80 64 -62L56 6L74 84H-74L-56 6L-64 -62C-62 -80 -40 -88 -14 -90Z',coat)+R(-14,-120,28,32,skin)+f'<ellipse cx="0" cy="-120" rx="14" ry="6" fill="{ink}"/>'+P('M0 -88L-20 -66L0 -20L20 -66Z',skin)+P('M0 -20V84',s=ink,w=4)+(''.join(C(12,q,4.5,ink) for q in(6,34,62)))+(G(P('M-24 -16L0 -34L24 -16V40H-24Z','#ffa51f')+C(0,-16,5,coat),'translate(-50 4) rotate(12)') if tag else ''),f'translate({x} {y}) scale({s})')
BULL=["..h....h..............","..hh..hh..............","...hhhh...............","..bbbbbb..............",".bbebbbbbb............","bbbbbbbbbbbbbbbbbbb...","bbbbbbbbbbbbbbbbbbbbt.",".bb.bbbbbbbbbbbbbbbbt.","....bbbbbbbbbbbbbbbbt.","....bbbbbbbbbbbbbbbbt.",".....bbbbbbbbbbbbbbbtt","....bbbb..bbb..bbbb...","....bb.b..bb....bbb...","....bb.bb.bb....bb.b..","....ss.ss.ss....ss.ss."]
def bull(u,x,y): return px(BULL,{'b':'#f0ad2e','h':'#fff6e0','c':'#fff6e0','s':'#fff6e0','e':'#0f2550','t':'#c4552c'},u,x,y)
def bricks(w,h,u,c): return ''.join(R(0,j*u,w,3,c) for j in range(int(h/u)+1))+''.join(R(i*u*2+(u if j%2 else 0),j*u,3,u,c) for j in range(int(h/u)+1) for i in range(int(w/u/2)+1))
def btn(x,y,s): return G(f'<ellipse cx="0" cy="34" rx="104" ry="52" fill="#14121a"/><ellipse cx="0" cy="26" rx="92" ry="42" fill="#c9c4d4"/>'+P('M-72 20V-8A72 34 0 0 1 72 -8V20A72 34 0 0 1 -72 20Z','#a81c0e','#14121a',10)+f'<ellipse cx="0" cy="-10" rx="72" ry="34" fill="#e5321f" stroke="#14121a" stroke-width="10"/>'+P('M-44 -18Q-30 -30 -8 -31',s='#fff',w=8),f'translate({x} {y}) scale({s})')
def sweat(x,y,s,r=0): return G(P('M0 -40C18 -12 26 0 26 14A26 26 0 0 1 -26 14C-26 0 -18 -12 0 -40Z','#fff','#14121a',9),f'translate({x} {y}) rotate({r}) scale({s})')
def fish(x,y,s): return G(P('M-88 6C-62 -48 20 -58 62 -14L98 -44L92 6L104 44L60 26C18 62 -62 56 -88 6Z','#46a85a','#2b2624',9)+''.join(P(f'M{q} -34Q{q+10} 4 {q-2} 36',s='#2f7d40',w=7) for q in(-22,6,34))+P('M-30 52L-26 72M10 50L14 70',s='#2b2624',w=9)+C(-52,-8,15,'#fff','#2b2624',7)+C(-50,-13,5,'#2b2624'),f'translate({x} {y}) scale({s})')
def rock(x,y,s): return G(P('M-20 -90L-52 -200M20 -84L30 -214M-60 -60L-130 -150',s='#ffb21a',w=20)+P('M-46 -34L-6 -58L42 -40L56 6L28 50L-26 52L-58 14Z','#d8342c','#2b2624',9)+C(-10,-10,9,'#a3201a')+C(18,16,12,'#a3201a'),f'translate({x} {y}) scale({s})')
def bub(x,y,s,f,flip=1,ln='#f5e8cb'): return G(P('M-110 -70H110V60H10L-52 118L-46 60H-110Z',f,'#1a120c',12)+''.join(P(f'M-74 {q}H{w}',s=ln,w=14) for q,w in((-32,74),(-2,44),(28,64))),f'translate({x} {y}) scale({s*flip} {s})')
def hat(x,y,s,r=0): return G(P('M-92 20C-96 -44 -40 -74 22 -66C78 -58 100 -20 92 20Z','#c9302a','#1a120c',11)+P('M-104 14C-60 40 60 40 106 12L104 38C50 62 -52 62 -106 40Z','#8c1c1a','#1a120c',11)+P('M52 -34C70 -104 112 -138 158 -150C158 -96 126 -44 70 -14Z','#fff6e0','#1a120c',10)+P('M62 -24C88 -70 116 -106 146 -136',s='#1a120c',w=6),f'translate({x} {y}) rotate({r}) scale({s})')
def leg(x,y,s,r): return G(R(-26,-20,52,260,'#fff6e6','#1c1c2e',9)+''.join(R(-22,q,44,24,'#d62f36') for q in(8,56,104,152,200))+P('M-34 -18V-74H10C44 -74 82 -58 82 -18Z','#2e4a9e','#1c1c2e',10)+P('M-34 -34H78',s='#1c1c2e',w=7),f'translate({x} {y}) rotate({r}) scale({s})')
KEP=["..gggg..","dgggwwgd","gggwkwgg","gggwwwgg","ggggggkk","dgggggg.",".gggggg.",".dd..dd."]
def kep(u,x,y): return px(KEP,{'g':'#8fbf2c','w':'#ffffff','k':'#1b1440','d':'#5f8a1c'},u,x,y)
def psun(u,x,y,n=13):
    s=''
    for j in range(n):
        for i in range(n):
            d=math.hypot(i-n/2+.5,j-n/2+.5)
            if d<n/2: s+=R(x+i*u,y+j*u,u+.6,u+.6,'#fff0b0' if i<n*.42 and j<n*.36 and d<n*.44 else '#f39a1f' if j>n*.66 or d>n*.44 and i>n*.6 else '#ffd34d')
    return s
def owl(x,y,s): # three lines, two stations
    return G(P('M-70 -84L0 -18L70 -84',s='#d8402b',w=26)+P('M-78 -40V50L-40 92H0',s='#3c66b0',w=26)+P('M78 -40V50L40 92H0',s='#3c66b0',w=26)+C(-36,-2,32,'#fff','#111',14)+C(36,-2,32,'#fff','#111',14)+C(-36,-2,11,'#111')+C(36,-2,11,'#111')+P('M0 22V48',s='#d8402b',w=22),f'translate({x} {y}) scale({s})')
def ticket(x,y,s,r=-14,txt=True):
    o='M-190 -84H190V-30A30 30 0 0 0 190 30V84H-190V30A30 30 0 0 0 -190 -30Z';cs=['#8a4a0c','#bd7e2c','#e0c07c','#a8d8ce','#48a39a']
    return G(P(o,'#fffaf0')+''.join(R(-166+i*22,-58,22,116,c) for i,c in enumerate(cs))+''.join(R(-34,q,6,12,'#0e6a66') for q in range(-76,80,22))+(f'<text x="80" y="-4" text-anchor="middle" font-family="BSD" font-size="66" fill="#10201f">ADMIT</text><text x="80" y="54" text-anchor="middle" font-family="BSD" font-size="66" fill="#10201f">ONE LIFE</text>' if txt else R(4,-44,150,30,'#10201f')+R(4,6,104,30,'#10201f')),f'translate({x} {y}) rotate({r}) scale({s})')
ISLE=["....lll....","..lllllll..",".lllgglllll",".llgggglll.","llgggggglls","lllggggllss",".lllggllls.","..lllllss..","....sss...."]
def isle(u,x,y,flag=True): return px(ISLE,{'l':'#7fb069','g':'#4d8a4a','s':'#f3d48a'},u,x,y)+(R(x+5*u,y-1.6*u,u*.4,u*4.6,'#2a1c14')+R(x+5.4*u,y-1.6*u,u*2.6,u*1.7,'#d8402b') if flag else '')
def coil(cx,cy,r0,r1,n,w,c,turn=0,f=None):
    pts=[];N=int(n*60)
    for i in range(N+1):
        t=i/N;a=turn+t*n*2*pi;r=r0+(r1-r0)*t;pts.append((cx+cos(a)*r,cy+sin(a)*r))
    return P('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts),s=c,w=w)
def oneline(cx,cy,rad,n,ink,shade): # one line, thicker where it's dark
    s='';N=n*90;gap=rad/n;prev=None
    for i in range(N+1):
        a=i/90*2*pi;r=gap*i/90+1;x,y=cx+cos(a)*r,cy+sin(a)*r
        if prev: s+=f'<path d="M{prev[0]:.1f} {prev[1]:.1f}L{x:.1f} {y:.1f}" stroke="{ink}" stroke-width="{gap*(.16+.72*shade((x-cx)/rad,(y-cy)/rad)):.1f}" stroke-linecap="round"/>'
        prev=(x,y)
    return s
def ridge(x,y):
    if math.hypot(x,y)<.2: return 0
    a=.36-.5*max(0,1-abs(x+.5)/.55);b=.42-.34*max(0,1-abs(x-.55)/.5)
    if y>max(.62,.0): return 1
    if y>min(a,b): return .72 if (x+.5>0 and a<b) or (b<=a and x>.55) else .98
    return .2+.16*max(0,y+.9)
def ridge2(x,y): return .12 if math.hypot(x,y)<.3 else 1.05 if y>.5-.62*max(0,1-abs(x+.42)/.55) or y>.5-.5*max(0,1-abs(x-.5)/.5) else .3
def man(x,y,s,f='#ffffff',o='#d9d9d9',head=0): # the figure: arms too long, head too small
    return G(P('M-13 -8L-11 -92M13 -8L11 -92',s=o,w=17)+P('M-13 -8L-11 -92M13 -8L11 -92',s=f,w=13)+P('M-24 -170L-31 -108L-33 -58M24 -170L31 -108L33 -66',s=o,w=13)+P('M-24 -170L-31 -108L-33 -58M24 -170L31 -108L33 -66',s=f,w=9.5)+P('M-26 -176Q0 -186 26 -176L16 -92H-16Z',f,o,3.5)+P(f'M0 -176L{head*.4:.0f} -206',s=o,w=12)+P(f'M0 -176L{head*.4:.0f} -206',s=f,w=9)+f'<ellipse cx="{head*.5:.0f}" cy="-216" rx="11.500" ry="15" fill="{f}" stroke="{o}" stroke-width="3.500"/>',f'translate({x} {y}) scale({s})')
def shadow(x,y,s,ang,l,c='#c4c4c4'): return f'<g transform="translate({x} {y}) matrix({s} 0 {-sin(ang)*l*s:.3f} {cos(ang)*l*s:.3f} 0 0)">'+P('M-13 -4L-11 -92M13 -4L11 -92',s=c,w=15)+P('M-24 -170L-31 -108L-33 -58M24 -170L31 -108L33 -66',s=c,w=11)+P('M-26 -176Q0 -186 26 -176L16 -92H-16Z',c)+P('M0 -176V-206',s=c,w=10)+f'<ellipse cx="0" cy="-216" rx="12" ry="15" fill="{c}"/></g>'
def shard(pts,c): return P('M'+'L'.join(f'{a} {b}' for a,b in pts)+'Z',c)
def dots(cx,cy,u,seat='#b8321f',ink='#1b1a17'):
    s=''
    for ro,(r,n) in enumerate(((3.1,7),(4.9,11),(6.7,15))):
        for i in range(n):
            a=pi+pi*(i+.5)/n;s+=R(cx+cos(a)*r*u-u*.34,cy+sin(a)*r*u-u*.34,u*.68,u*.68,ink)
    return s+R(cx-u*.62,cy-u*.7,u*1.24,u*1.24,seat)
def tri(cx,cy,r,rot=0): return [(round(cx+r*cos(-pi/2+rot+i*2*pi/3)),round(cy+r*sin(-pi/2+rot+i*2*pi/3))) for i in range(3)]
def art(k):
    if k=='model-citizen': return ''.join(thumb(130+i*185,930,2.5) for i in(0,1,3,4))+f'<ellipse cx="500" cy="930" rx="150" ry="40" fill="#fff6b8" opacity=".75"/>'+thumb(500,930,2.5,shoe='#2b3fd6')+finger(500,640,2.6)
    if k=='stillfall': return C(500,360,250,'#ffd07a')+P('M-2400 700Q-1600 860 -900 760Q-200 640 300 760T1900 700V2200H-2400Z','#e0793a')+P('M-2400 900Q-1600 760 -900 860Q0 740 520 870T1900 800V2200H-2400Z','#b8432a')+P('M-2400 900Q-1600 1040 -900 960Q200 860 700 970T1900 920V2200H-2400Z','#5e2338')+drop(500,420,2.1)
    if k=='static-shift': return R(-2400,800,5000,1400,'#235241')+''.join(form(x,640,1.45,c) for x,c in((120,'#d8402b'),(880,'#e0a72c')))+R(492,742,16,140,'#14211d')+f'<ellipse cx="500" cy="884" rx="72" ry="17" fill="#14211d"/>'+G(P('M-34 -22L0 -48L34 -22V58H-34Z','#ffa51f')+C(0,-22,7,'#235241'),'translate(620 890) rotate(74) scale(1.3)')
    if k=='fractal':
        return shard([(500,90),(210,592),(500,592)],'#c6ff3d')+shard([(500,90),(500,592),(790,592)],'#8fbf22')+shard([(170,640),(20,900),(320,900)],'#c6ff3d')+shard([(410,640),(270,884),(552,890)],'#8fbf22')+shard([(650,660),(560,820),(748,812)],'#c6ff3d')+shard([(842,690),(800,850),(948,780)],'#ff4b2e')+shard([(700,900),(660,985),(764,972)],'#ff4b2e')+shard([(884,900),(868,962),(938,936)],'#ff4b2e')
    if k=='dept-of-buttons': return btn(270,620,2.1)+btn(730,620,2.1)+sweat(150,250,1.5,18)+sweat(500,200,2.1)+sweat(850,250,1.5,-18)
    if k=='old-blood': return bull(42,40,250)
    if k=='extinction-run': return rock(690,300,2.1)+fish(420,740,3.1)
    if k=='flyting': return bub(300,480,2.1,'#a3271f')+bub(700,700,2.1,'#1f4a60',-1)+hat(290,290,1.9,-6)
    if k=='flop-trot': return leg(390,330,1.9,-16)+leg(610,300,1.9,14)
    if k=='kemetropolis': return psun(44,360,120)+kep(26,170,560)+''.join(R(-2400,768,5000,46,'#ffe9b0' if i==0 else '#e6bf6a') for i in range(1))+''.join(R(-2400,814+i*60,5000,60,['#3a2b78','#2b2060','#221a50'][i%3]) for i in range(24))
    if k=='terminus': return owl(500,430,3.6)
    if k=='school': return dots(500,790,66)
    if k=='the-draw': return ticket(500,430,2.3)
    if k=='cartographers-table': return isle(76,82,250)
    if k=='novares': return coil(560,360,24,330,2.6,38,'#2b1a12',-pi*1.06)+P('M-900 1010C-200 960 640 1080 880 440',s='#2b1a12',w=38)+C(250,985,30,'#9c1f1a')
    if k=='one-line-world': return oneline(500,500,470,30,'#13161b',ridge)
    if k=='slightly-off': return R(60,250,170,300,'#ececec')+R(186,250,44,300,'#d8d8d8')+P('M60 550H230L120 600H-60Z','#d3d3d3')+shadow(520,900,2.6,1.05,1.35,'#bdbdbd')+man(520,900,2.6,o='#c6c6c6',head=-14)
    if k=='spiral':
        s='';
        for i in range(15):
            a=i*.62+1.2;r=70+i*26;s+=C(500+cos(a)*r,500+sin(a)*r,16+i*1.9,'#a8361c' if i==14 else '#2a1a0f')
        return s
    if k=='waterlogged': return P('M-2400 550Q-1600 590 -900 560Q-500 530 -100 560T700 560T1900 548V2300H-2400Z','#b23a26')+P('M60 260H250L330 640L410 330H590L670 640L750 260H940L780 860H570L500 590L430 860H220Z','#edebe2')+f'<clipPath id="wl"><path d="M-2400 550Q-1600 590 -900 560Q-500 530 -100 560T700 560T1900 548V2300H-2400Z"/></clipPath><g clip-path="url(#wl)">'+P('M60 260H250L330 640L410 330H590L670 640L750 260H940L780 860H570L500 590L430 860H220Z','#f3b9a4')+'</g>'
BG={'model-citizen':'#f7a6be','stillfall':'#f2a33c','static-shift':'#2f6b57','fractal':'#1a1712','dept-of-buttons':'#5db7f5','old-blood':'#1c4490','extinction-run':'#fffdf6','flyting':'#cfa36a','flop-trot':'#2e7d68','kemetropolis':'#1b1440','terminus':'#ffb21a','school':'#e2b13c','the-draw':'#0e6a66','cartographers-table':'#4f97a3','novares':'#d0a672','one-line-world':'#f4efe5','slightly-off':'#ffffff','spiral':'#cfac7f','waterlogged':'#17191c'}
def under(k,w,h): # quiet texture that belongs to the game, or nothing
    if k=='old-blood': return bricks(w,h,40,'#17397c')
    if k=='extinction-run': return ''.join(R(0,q,w,3,'#d9e6f5') for q in range(50,int(h),50))+R(84,0,4,h,'#f4b3b3')
    if k=='model-citizen': return ''.join(R(x*200,y*200,200,200,'#f390ae') for x in range(int(w/200)+1) for y in range(int(h/200)+1) if (x+y)%2)
    return ''
def icon(k):
    q={'model-citizen':lambda:whistler(98,218,2.35),'static-shift':lambda:form(120,150,1.18),'old-blood':lambda:bull(9.6,14,48),'flyting':lambda:G(bub(124,158,.86,'#1f4a60')+hat(100,84,.72,-8),'translate(18 36) scale(.84)'),'flop-trot':lambda:leg(88,92,.72,-15)+leg(156,84,.72,13),'the-draw':lambda:ticket(120,120,.6,-24,False),'cartographers-table':lambda:isle(20,10,38),'one-line-world':lambda:oneline(120,120,112,5,'#13161b',ridge2),'spiral':lambda:''.join(C(118+cos(i*.78+.9)*(20+i*7.6),122+sin(i*.78+.9)*(20+i*7.6),5+i*1.45,'#a8361c' if i==10 else '#2a1a0f') for i in range(11)),'school':lambda:''.join(R(120+cos(pi+pi*(i+.5)/n)*r-w/2,176+sin(pi+pi*(i+.5)/n)*r-w/2,w,w,'#1b1a17') for r,n,w in((62,4,25),(100,7,28)) for i in range(n))+R(99,164,42,42,'#b8321f'),'novares':lambda:coil(128,102,8,74,2.1,17,'#2b1a12',pi*.02)+P('M22 214C70 226 150 214 196 128',s='#2b1a12',w=17),'extinction-run':lambda:fish(112,162,1.02)+G(rock(0,0,.62),'translate(182 74)'),'dept-of-buttons':lambda:btn(80,164,.68)+btn(162,92,.68),'fractal':lambda:G(art('fractal'),'translate(8 -2) scale(.226)'),'terminus':lambda:owl(120,118,.98),'slightly-off':lambda:shadow(172,206,1.0,-1.02,1.0,'#26262a')+man(172,206,.86,f='#ffffff',o='#26262a',head=-10)}
    b={'terminus':'#ffffff','the-draw':'#0e6a66','flyting':'#cfa36a','slightly-off':'#ffffff'}.get(k,BG[k])
    return b,q[k]() if k in q else None
def svg(inner,w,h,vb=None): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb or f"0 0 {w} {h}"}" style="display:block">{inner}</svg>'
