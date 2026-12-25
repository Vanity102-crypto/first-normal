"""first grade printing. ball and stick, drawn as strokes and then given a crayon's width"""
import math,random
from svgpathtools import parse_path
from shapely.geometry import LineString
from shapely.ops import unary_union
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
# y is down, 0 is the top line, 100 is the floor, 50 is the dotted line. width is worked out
o=lambda x,y,rx,ry=None:(lambda ry:f'M{x} {y-ry}C{x-rx*1.4} {y-ry*1.02} {x-rx*1.25} {y+ry*1.08} {x+2} {y+ry}C{x+rx*1.42} {y+ry*.9} {x+rx*1.2} {y-ry*1.1} {x-6} {y-ry*.96}')(ry or rx)
G={'A':'M2 100L32 2L64 101 M12 66L55 64','B':'M6 1L4 100 M3 4C62 -4 58 46 7 47C74 46 66 104 3 98','C':'M60 18C44 -10 2 6 3 52C4 104 48 112 63 82','D':'M5 0L6 100 M1 4C82 4 80 98 4 99','E':'M7 0L4 100 M5 3L56 0 M5 48L46 50 M3 98L58 99','F':'M7 0L5 102 M5 3L58 2 M6 49L44 47','G':'M60 18C42 -10 2 8 3 54C4 106 62 112 60 60 M36 60L70 58','H':'M5 0L4 100 M58 2L60 101 M4 50L60 47','I':'M4 2L40 1 M22 2L21 99 M2 100L42 98','J':'M14 2L64 0 M42 2C46 66 44 100 24 100C8 100 2 88 3 76','K':'M5 0L6 101 M54 2L8 56 M16 48L58 101','L':'M7 0L4 99L56 97','M':'M3 101L10 2L40 66L68 0L76 100','N':'M4 100L7 1L58 98L60 0','O':o(36,50,32,49),'P':'M6 0L5 101 M4 4C74 -2 68 58 7 55','Q':o(36,50,32,49)+'M44 70L72 106','R':'M6 0L5 101 M4 4C70 -2 66 54 7 52 M22 54L60 101','S':'M56 14C40 -8 4 2 8 26C12 50 60 46 58 74C56 106 14 108 2 82','T':'M1 3L64 1 M33 2L31 101','U':'M4 0C2 72 6 101 32 101C60 101 60 66 60 1','V':'M2 1L32 100L62 0','W':'M2 1L20 99L40 34L58 100L80 0','X':'M4 2L60 101 M60 0L2 99','Y':'M2 1L32 50L62 0 M32 50L30 101','Z':'M4 4L60 1L3 98L62 99',
'a':o(26,76,22,24)+'M49 50L50 101','b':'M6 2L5 100 '+o(28,76,22,24),'c':'M46 60C36 46 4 48 4 76C4 104 38 106 48 90','d':o(26,76,22,24)+'M49 2L50 101','e':'M5 76L49 73C50 42 6 44 4 74C3 106 40 106 50 90','f':'M44 14C38 -4 18 0 19 24L18 101 M2 50L38 48','g':o(26,76,22,24)+'M49 50C52 128 48 134 26 132C12 131 6 124 6 118','h':'M6 2L5 100 M6 70C16 44 46 44 46 68L47 100','i':'M8 52L8 100 M8 30L9 32','j':'M26 52C28 124 26 132 4 130 M26 30L27 32','k':'M6 2L5 100 M40 52L8 78 M16 72L44 101','l':'M7 2L8 100','m':'M5 52L5 100 M6 66C14 44 36 46 36 66L36 100 M37 66C44 44 68 46 67 68L68 100','n':'M5 51L5 100 M6 68C16 44 46 46 45 68L46 100','o':o(27,76,23,24),'p':'M5 52L6 134 '+o(28,76,22,24),'q':o(26,76,22,24)+'M49 51L50 134L60 126','r':'M5 51L6 100 M6 70C12 52 26 46 38 54','s':'M42 58C30 44 6 50 8 62C10 76 44 72 43 88C42 104 12 106 3 92','t':'M20 18L20 100 M3 48L40 46','u':'M5 52C4 86 6 100 24 100C40 100 46 86 46 52L47 101','v':'M3 52L24 100L46 51','w':'M2 52L16 100L32 62L46 100L62 51','x':'M4 52L44 101 M44 51L3 100','y':'M3 52L24 92 M48 51L14 134','z':'M4 53L44 51L4 99L46 98',
'0':o(30,50,26,48),'1':'M8 20L24 2L23 100 M6 100L42 99','2':'M4 24C8 -8 58 -4 54 28C52 52 18 74 3 99L60 97','3':'M4 12C24 -10 62 6 52 30C46 44 30 46 22 46C62 44 68 82 46 96C28 106 10 100 2 84','4':'M46 101L44 1L3 66L64 64','5':'M56 3L12 4L8 44C40 30 64 52 56 78C48 104 14 106 3 86','6':'M48 4C16 14 2 48 4 74C6 108 56 106 54 74C52 46 14 46 5 72','7':'M3 4L58 1L22 101','8':'M30 48C-4 34 4 0 30 1C58 2 60 34 28 48C-6 62 0 100 30 100C62 100 62 62 30 48','9':o(28,30,24,28)+'M52 24C54 60 50 84 40 101',
'.':'M6 98L8 100','!':'M10 0L9 72 M9 97L11 99','?':'M4 22C6 -8 56 -4 50 28C46 48 26 48 26 72 M26 97L28 99',',':'M10 94C12 104 8 112 2 116',"'":'M10 0L8 22','’':'M10 0L8 22','“':'M8 2L6 22 M24 2L22 22','”':'M8 2L6 22 M24 2L22 22','"':'M8 2L6 22 M24 2L22 22',':':'M6 58L8 60 M6 96L8 98','-':'M4 60L36 58','–':'M4 60L40 58','+':'M4 60L52 58 M28 34L27 86','%':o(14,20,11)+'M54 2L8 100 '+o(50,82,11),'(':'M24 -4C0 30 2 76 24 108',')':'M4 -4C28 30 26 76 4 108','/':'M44 0L4 104','&':'M60 100C20 50 6 30 20 10C30 -4 48 6 42 24C36 42 4 52 4 78C6 108 50 106 58 62','·':'M8 60L10 62','×':'M4 40L40 84 M40 40L4 84','#':'M20 10L14 94 M46 10L40 94 M2 38L58 36 M2 68L58 66','=':'M4 46L48 45 M4 70L48 69','>':'M4 34L40 58L4 84','<':'M40 34L4 58L40 84','é':'M5 76L49 73C50 42 6 44 4 74C3 106 40 106 50 90 M24 34L38 18','…':'M6 98L8 100 M30 98L32 100 M54 98L56 100','$':'M56 20C40 0 4 6 8 30C12 50 60 48 58 74C56 102 14 102 2 82 M32 -8L30 110','*':'M20 4L20 44 M2 14L38 34 M38 14L2 34','_':'M0 108L60 108'}
W=11.5;S=7;rnd=random.Random(4);UPM=1000;ASC=820;gl={'.notdef':None,'space':None};cm={32:'space',160:'space'};adv={'.notdef':(400,0),'space':(300,0)}
def poly(d,ch):
    r=random.Random(ord(ch)*7+3);out=[];p1,p2=r.random()*6,r.random()*6;sh=(r.random()-.5)*.07;dy=(r.random()-.5)*13;sc=.93+r.random()*.15
    for sub in parse_path(d).continuous_subpaths():
        n=max(2,int(sub.length()/4));P=[]
        for i in range(n+1):
            z=sub.point(min(.9999,i/n));x,y=z.real,z.imag;x+=1.5*math.sin(y*.09+p1)+.8*math.sin(y*.21+p2)+(100-y)*sh;y+=1.4*math.sin(x*.1+p2);P.append((x*sc,100-(100-y)*sc+dy*.6))
        # the crayon is not the same width all the way along
        L=LineString(P) if len(P)>1 else None;seg=[]
        for i in range(len(P)-1):
            w=W/2*(1+.13*math.sin(i*.35+p1)+.06*math.sin(i*1.1+p2));seg.append(LineString(P[i:i+2]).buffer(w,quad_segs=5))
        out.append(unary_union(seg))
    return unary_union(out).simplify(.35)
import json,sys
if __name__=='__main__': json.dump({k:[[[round(z.real,1),round(z.imag,1)] for z in [sub.point(min(.9999,i/max(6,int(sub.length()/7)))) for i in range(max(6,int(sub.length()/7))+1)]] for sub in parse_path(d).continuous_subpaths()] for k,d in G.items()},open('/fnw/kid/strokes.json','w'))
glyphs={}
def blank():
    return TTGlyphPen(None).glyph()
glyphs['.notdef']=blank();glyphs['space']=blank();order=['.notdef','space']
for ch,d in G.items():
    n='u%04X'%ord(ch);P=poly(d,ch);x0,_,x1,_=P.bounds;pen=TTGlyphPen(None)
    for g in (P.geoms if P.geom_type=='MultiPolygon' else [P]):
        for ring,ccw in [(g.exterior,False)]+[(i,True) for i in g.interiors]:
            c=list(ring.coords)[:-1]
            if ring.is_ccw!=ccw: c=c[::-1]
            q=[(round((x-x0)*S+36),round((100-y)*S)) for x,y in c];q=q[::-1];pen.moveTo(q[0]);[pen.lineTo(z) for z in q[1:]];pen.closePath()
    glyphs[n]=pen.glyph();order.append(n);cm[ord(ch)]=n;adv[n]=(round((x1-x0)*S+36+(46 if ch not in "il.,'!" else 40)),36)
fb=FontBuilder(UPM,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap(cm);fb.setupGlyf(glyphs);fb.setupHorizontalMetrics(adv);fb.setupHorizontalHeader(ascent=ASC,descent=-260);fb.setupNameTable({'familyName':'First Grade','styleName':'Regular'});fb.setupOS2(sTypoAscender=ASC,sTypoDescender=-260,usWinAscent=ASC,usWinDescent=280);fb.setupPost();fb.font.flavor='woff2';fb.save('/fnw/kid/kid.woff2');print(len(G),'letters')
