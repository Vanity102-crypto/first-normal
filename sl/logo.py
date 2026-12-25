import math;from fontTools.ttLib import TTFont;from fontTools.pens.svgPathPen import SVGPathPen;from fontTools.pens.transformPen import TransformPen;from fontTools.pens.boundsPen import BoundsPen
f=TTFont('/fnw/node_modules/@fontsource/jost/files/jost-latin-700-normal.woff2');gs=f.getGlyphSet();cm=f.getBestCmap();out=[];Z=.30
x=0;B=[1e9,1e9,-1e9,-1e9]
# still stands still. f a l l go over one at a time, and the last one is down
FALL={5:(0,0),6:(10,7),7:(32,15),8:(74,25)}
def add(gn,ox,oy,rot,px):
    r=math.radians(rot);c,s=math.cos(r),math.sin(r);t=(Z*c,Z*s,Z*s,-Z*c,ox-px*Z*c,oy-px*Z*s)
    p=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.'));gs[gn].draw(TransformPen(p,t));b=BoundsPen(gs);gs[gn].draw(TransformPen(b,t))
    if b.bounds:
        for i in(0,1):B[i]=min(B[i],b.bounds[i]);B[i+2]=max(B[i+2],b.bounds[i+2])
    out.append(p.getCommands())
for i,ch in enumerate('stillfall'):
    gn=cm[ord(ch)] if ch!='i' else cm.get(0x131,cm[ord('i')]);adv=f['hmtx'][gn][0]*Z
    dy,rot=FALL.get(i,(0,0))
    if i==6:x+=2
    if i==7:x+=8
    if i==8:x+=10
    add(gn,x,dy,rot,0)
    if ch=='i':
        cx=x+adv/2;y=-236 # the dot is the droplet, needle up
        q=lambda *v:' '.join(f'{(cx+a if i%2==0 else y+a):.1f}' for i,a in enumerate(v));out.append('M'+q(0,-84)+'C'+q(4,-48,22,-24,25,-6)+'L'+q(50,-20,28,10)+'A27 27 0 0 1 '+q(-28,10)+'L'+q(-50,-20,-25,-6)+'C'+q(-22,-24,-4,-48,0,-84)+'Z');B[1]=min(B[1],y-84)
    x+=adv-1
m=8;vb=(B[0]-m,B[1]-m,B[2]-B[0]+2*m,B[3]-B[1]+2*m)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.0f} {vb[1]:.0f} {vb[2]:.0f} {vb[3]:.0f}" role="img" aria-label="Stillfall"><path fill="#2A1020" d="{"".join(out)}"/></svg>'
open('/fnw/sl/logo.svg','w').write(svg);print(vb,0x131 in cm)
