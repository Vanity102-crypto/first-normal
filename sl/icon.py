import numpy as np,cairocffi as C,math;from PIL import Image,ImageFilter
N=1024
def ship(k,size):
    z=np.load(f'/fnw/sl/{k}.npz');x=np.maximum(z['x'],0)*1.5;a=z['a'];t=np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
    im=Image.fromarray((np.dstack([t,a])*255).astype(np.uint8),'RGBA').rotate(180,resample=3);im=im.crop(im.getbbox());s=size/im.height;return im.resize((round(im.width*s),size),1)
def bg(N=1024,planet=1):
    s=C.ImageSurface(C.FORMAT_ARGB32,N,N);c=C.Context(s);c.scale(N/1024)
    g=C.LinearGradient(0,0,0,1024)
    for p,h in((0,'3b2a6b'),(.34,'8a4a8c'),(.62,'ee8a63'),(.8,'ffd08c')):g.add_color_stop_rgb(p,*[int(h[i:i+2],16)/255 for i in(0,2,4)])
    c.set_source(g);c.paint()
    # the planet and its ring
    cx,cy,r=512,470,330
    def ring(front):
        c.save();c.translate(cx,cy);c.rotate(-.24);c.scale(1,.2)
        if front:c.rectangle(-900,0,1800,900)
        else:c.rectangle(-900,-900,1800,900)
        c.clip()
        for q,w,al in((455,34,.5),(510,46,.75),(566,16,.45)):
            c.new_path();c.arc(0,0,q,0,7);c.set_line_width(w);c.set_source_rgba(1,.9,.8,al);c.stroke()
        c.restore()
    if planet:
        ring(0);c.arc(cx,cy,r,0,7);g=C.LinearGradient(cx-200,cy-300,cx+180,cy+300);g.add_color_stop_rgb(0,1,.93,.84);g.add_color_stop_rgb(.55,.98,.72,.66);g.add_color_stop_rgb(1,.72,.36,.5);c.set_source(g);c.fill()
        c.save();c.arc(cx,cy,r,0,7);c.clip();c.translate(cx,cy);c.rotate(-.24)
        for y,h,al in((-190,38,.16),(-96,22,.22),(-20,54,.14),(92,26,.2),(170,60,.12)):c.set_source_rgba(.6,.22,.42,al);c.rectangle(-400,y,800,h);c.fill()
        c.restore();ring(1)
    # dunes
    for pts,h in(((0,860,300,770,620,850,1024,790),'c14a24'),((0,930,360,860,700,960,1024,880),'7c2418')):
        c.move_to(0,1024);c.line_to(pts[0],pts[1]);c.curve_to(pts[2]-100,pts[3],pts[2]+60,pts[3],(pts[2]+pts[4])/2,(pts[3]+pts[5])/2);c.curve_to(pts[4],pts[5]+20,pts[4]+120,pts[5]+10,pts[6],pts[7]);c.line_to(1024,1024);c.close_path();c.set_source_rgb(*[int(h[i:i+2],16)/255 for i in(0,2,4)]);c.fill()
    a=np.frombuffer(s.get_data(),np.uint8).reshape(N,-1,4)[:,:N,:3][:,:,::-1];return Image.fromarray(a.copy()).convert('RGBA')
def icon(k='w0',N=1024):
    b=bg(N);sh=ship(k,int(N*.86));x=(N-sh.width)//2;y=int(N*.055)
    # light where it is about to land
    L=Image.new('RGBA',(N,N),(0,0,0,0));s=C.ImageSurface(C.FORMAT_ARGB32,N,N);c=C.Context(s);c.scale(N/1024)
    for i,(rx,al) in enumerate(((400,.35),(300,.6),(200,1))):
        c.save();c.translate(512,930);c.scale(1,.17);c.new_path();c.arc(0,0,rx,0,7);c.restore();c.set_line_width(12);c.set_source_rgba(1,.95,.8,al);c.stroke()
    a=np.frombuffer(s.get_data(),np.uint8).reshape(N,-1,4)[:,:N][:,:,[2,1,0,3]].copy();rings=Image.fromarray(a,'RGBA')
    b.alpha_composite(rings.filter(ImageFilter.GaussianBlur(N/50)));b.alpha_composite(rings)
    al=sh.split()[3];sd=Image.new('RGBA',(N,N),(0,0,0,0));sd.paste(Image.new('RGBA',sh.size,(46,12,50,150)),(x,y),al);b.alpha_composite(sd.filter(ImageFilter.GaussianBlur(N/42)))
    ed=Image.new('RGBA',(N,N),(0,0,0,0));ed.paste(Image.new('RGBA',sh.size,(38,10,48,255)),(x,y),al);ed=ed.filter(ImageFilter.GaussianBlur(N/300));b.alpha_composite(ed);b.alpha_composite(ed);b.alpha_composite(ed);b.alpha_composite(sh,(x,y));return b.convert('RGB')
if __name__=='__main__':
    o=Image.new('RGB',(1500,560),'#222');
    for i,k in enumerate(('w0','w1')):
        m=icon(k);m.save(f'/tmp/icon_{k}.png');o.paste(m.resize((512,512),1),(i*530+10,10))
        for j,q in enumerate((128,64,40)):o.paste(m.resize((q,q),1),(1080+i*160,20+[0,150,240][j]))
    o.save('/tmp/c.png')
