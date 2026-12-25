from PIL import Image,ImageDraw,ImageFilter,ImageChops
L=lambda f:Image.open(f'/fnw/sf/{f}.png').convert('RGB')
def gates(bg,base,cx,cy,w0,ratio,imgs,cols,hor,beam=.036,shrink=1.0,off=(0,)*9):
    W,H=bg.size;OX=cx;S=2;out=bg.copy()
    for k,(f,col,(hx,hy)) in enumerate(zip(imgs,cols,hor)):
        w=w0*ratio**k;cx=OX+sum(off[:k+1]);h=w*.866;b=cy+(base-cy)*ratio**k
        def tri(q):  # inset by q px
            return [(cx,b-h+q*2),(cx-w/2+q*1.732,b-q),(cx+w/2-q*1.732,b-q)]
        def mask(P,blur=0):
            m=Image.new('L',(W*S,H*S),0);ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in P],fill=255);m=m.resize((W,H),Image.LANCZOS);return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m
        t=w*beam*.62
        glow=mask(tri(-w*.012),w*.05).point(lambda v:int(v*.34));out=ImageChops.screen(out,Image.composite(Image.new('RGB',(W,H),col),Image.new('RGB',(W,H)),glow))
        # stone: dark outside face, a lighter bevel
        out.paste(Image.new('RGB',(W,H),(30,22,30)),(0,0),mask(tri(0)))
        tr=tri(0);ti=tri(t*.42)
        for a,bb,c in((0,1,(74,58,66)),(0,2,(20,15,22)),(1,2,(46,36,44))):
            out.paste(Image.new('RGB',(W,H),c),(0,0),mask([tr[a],tr[bb],ti[bb],ti[a]]))
        # the world on the other side
        im=L(f);sc=max(w/1000*shrink,.24);im=im.resize((round(im.width*sc),round(im.height*sc)),Image.LANCZOS);lay=out.copy();lay.paste(im,(round(cx-hx*sc),round(cy-hy*sc)));mi=mask(tri(t));out.paste(lay,(0,0),mi)
        # its light on the inside edge
        e=ImageChops.subtract(mi,mask(tri(t+max(1.6,w*.0042))));out=ImageChops.screen(out,Image.composite(Image.new('RGB',(W,H),tuple(min(255,int(c*.55+130)) for c in col)),Image.new('RGB',(W,H)),e))
        eg=e.filter(ImageFilter.GaussianBlur(w*.012)).point(lambda v:min(255,int(v*1.2)));out=ImageChops.screen(out,Image.composite(Image.new('RGB',(W,H),col),Image.new('RGB',(W,H)),eg))
    return out
COL=[(90,215,215),(190,60,230),(255,110,30),(190,205,255),(255,200,130)]
HOR=[(600,915),(700,880),(640,960),(640,1000),(600,830)]
if __name__=='__main__':
    im=gates(L('w0h'),1062,600,930,1060,.665,['w1_3900','w2','w3','w4','w5_2600'],COL,HOR,off=(0,92,-64,44,-26),shrink=1.0)
    sh=L('w0s');m=Image.open('/fnw/sf/mask0.png').convert('L');d=ImageDraw.Draw(m);import math
    # the ship is solid even where it matches the sand behind it
    b=ImageFilter;mm=Image.new('L',m.size,0);ImageDraw.Draw(mm).ellipse((488,1212,708,1446),fill=255);m=ImageChops.lighter(m,mm.filter(ImageFilter.GaussianBlur(1)))
    im.paste(sh,(0,0),m);im.save('/fnw/ka/sgate.png')
