import glob,json,math,re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
_c={}
def font(n):
    if n not in _c:
        p=n if n.endswith('.woff2') else (glob.glob(f'/fnw/node_modules/@fontsource/{n}-*'.replace(n+'-*',n))[0] if '@' in n else None)
        if p is None:
            fam,_,w=n.partition(':');w=w or '400';p=f'/fnw/node_modules/@fontsource/{fam}/files/{fam}-latin-{w}-normal.woff2'
        f=TTFont(p);_c[n]=(f,f.getGlyphSet(),f.getBestCmap(),f['head'].unitsPerEm)
    return _c[n]
def glyph(n,ch,x,y,size,rot=0,sx=1,sy=1,skew=0):
    f,gs,cm,u=font(n);g=gs[cm[ord(ch)]];s=size/u;a=math.radians(rot);c,d=math.cos(a),math.sin(a)
    pen=SVGPathPen(gs,ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.') if '.' in '%.1f'%v else str(v))
    A,B,C,Dd=s*sx,0,skew*s*sy,-s*sy
    T=(A*c-B*d,A*d+B*c,C*c-Dd*d,C*d+Dd*c,x,y)
    g.draw(TransformPen(pen,T));return pen.getCommands(),g.width*s*sx
def width(n,t,size,ls=0):
    f,gs,cm,u=font(n);return sum(gs[cm[ord(c)]].width for c in t)*size/u+ls*(len(t)-1)
def text(n,t,x,y,size,ls=0,anchor='l',fn=None,**k):
    w=width(n,t,size,ls);x=x-w/2 if anchor=='m' else x-w if anchor=='r' else x;out=[]
    for i,c in enumerate(t):
        kw=dict(k);dx=dy=0
        if fn: e=fn(i,c,x) or {};dx=e.pop('dx',0);dy=e.pop('dy',0);kw.update(e)
        p,a=glyph(n,c,x+dx,y+dy,size,**kw)
        out.append(p);x+=a+ls
    return out
def P(d,fill,extra=''):
    if isinstance(d,list): d=' '.join(d)
    return f'<path d="{d}" fill="{fill}" {extra}/>'
def R(x,y,w,h,f,extra=''): return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" fill="{f}" {extra}/>'
def svg(w,h,body,bg=None,label='',extra=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{label}" {extra}>'+(R(0,0,w,h,bg) if bg else '')+body+'</svg>'
