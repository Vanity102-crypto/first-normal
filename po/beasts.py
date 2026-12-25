"""Animals built the way animals are built: a spine, a rib cage, joints that bend the right way. Then flattened into a shape."""
import math
def cap(a,b,r1,r2,c):# tapered limb between two joints
    (x1,y1),(x2,y2)=a,b;d=math.hypot(x2-x1,y2-y1) or 1;t=math.atan2(y2-y1,x2-x1);k=max(-1,min(1,(r1-r2)/d));o=math.acos(k)
    P=[(x1+r1*math.cos(t+s*o),y1+r1*math.sin(t+s*o)) for s in(1,-1)]+[(x2+r2*math.cos(t+s*o),y2+r2*math.sin(t+s*o)) for s in(-1,1)]
    return f'<circle cx="{x1:.1f}" cy="{y1:.1f}" r="{r1:.1f}" fill="{c}"/><circle cx="{x2:.1f}" cy="{y2:.1f}" r="{r2:.1f}" fill="{c}"/><path fill="{c}" d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in P)+'Z"/>'
def chain(p,r,c,n=14):# smooth curve through joints with a changing thickness
    Q=[]
    for i in range(len(p)-1):
        p0,p1,p2,p3=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)]
        for k in range(n):
            t=k/n;f=lambda j:.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t**3);Q.append((f(0),f(1),r[i]+(r[i+1]-r[i])*(t*t*(3-2*t))))
    Q.append((*p[-1],r[-1]));return ''.join(cap(a[:2],b[:2],a[2],b[2],c) for a,b in zip(Q,Q[1:]))
def hound(F='#fff',B='#000',leap=0,far=None):
    """facing right, body about 1000 wide, ground at y 0. far: colour for the two far legs"""
    far=far or F;leg=lambda j,r,c:chain(j,r,c,8)
    if leap:
        sp=[(-430,-560),(-300,-640),(-80,-690),(160,-640),(330,-560)]
        hf=[(-400,-560),(-560,-420),(-500,-250),(-690,-110),(-770,-120)];hn=[(-350,-540),(-420,-350),(-610,-290),(-640,-90),(-560,-60)]
        ff=[(300,-560),(480,-470),(620,-540),(760,-470),(820,-490)];fn=[(250,-520),(360,-360),(540,-330),(650,-210),(720,-215)]
        nk=[(300,-600),(440,-700),(560,-780)];hd=(580,-790);ha=12;tail=[(-450,-580),(-620,-640),(-760,-600),(-880,-700),(-960,-690)]
    else:
        sp=[(-400,-470),(-280,-520),(-60,-500),(180,-520),(330,-480)]
        hf=[(-370,-470),(-250,-320),(-330,-190),(-210,-40),(-140,-24)];hn=[(-390,-450),(-470,-290),(-600,-190),(-600,-40),(-520,-24)]
        ff=[(300,-450),(230,-290),(150,-180),(90,-50),(150,-24)];fn=[(280,-430),(380,-270),(420,-160),(500,-40),(575,-24)]
        nk=[(290,-520),(400,-640),(520,-700)];hd=(540,-710);ha=8;tail=[(-420,-490),(-560,-430),(-660,-500),(-690,-640),(-610,-720)]
    s=leg(hf,[84,62,34,26,34],far)+leg(ff,[80,52,34,28,36],far)
    s+=chain(tail,[40,24,20,22,40],F)+chain(sp,[118,128,122,172,150],F)+chain(nk,[150,122,92],F)
    gap=lambda j,r:chain(j,[v+13 for v in r],B,8)
    s+=gap(hn,[112,74,36,28,36])+leg(hn,[118,74,36,28,36],F)+gap(fn,[84,56,36,29,38])+leg(fn,[106,56,36,29,38],F)
    # head: skull, long upper jaw, open lower jaw, teeth, ears back, one eye
    h=f'<path d="M-96 -58Q-60 -118 24 -112Q90 -108 128 -76L282 -40Q306 -30 300 0L292 18L120 26L70 48L-60 74Z" fill="{F}"/><path d="M-30 40L84 66L236 104Q258 112 248 132L236 140L80 118Q-20 112 -70 70Z" fill="{F}"/>'
    h+=''.join(f'<path d="M{118+i*36} 22l12 {34-i*3}l12 -{36-i*3}z" fill="{F}"/><path d="M{104+i*36} {76+i*9}l13 -{28-i*3}l11 {33-i*3}z" fill="{F}"/>' for i in range(5))
    h+=f'<path d="M-70 -70L-150 -214Q-60 -190 -6 -106Z" fill="{F}"/><path d="M-20 -96L-40 -252Q44 -196 60 -104Z" fill="{F}" stroke="{B}" stroke-width="12"/><path d="M28 -66Q66 -88 104 -60Q70 -30 28 -66Z" fill="{B}"/><circle cx="272" cy="-24" r="10" fill="{B}"/>'
    s+=f'<g transform="translate({hd[0]} {hd[1]}) rotate({ha})">{h}</g>'
    # mane, ribs, shoulder and thigh, cut as grooves
    g=lambda d,w=13:f'<path d="{d}" fill="none" stroke="{B}" stroke-width="{w}" stroke-linecap="round"/>'
    (nx,ny),(mx,my)=nk[0],nk[2]
    for i in range(6):
        t=i/5;x,y=nx+(mx-nx)*t-30,ny+(my-ny)*t;s+=g(f'M{x-70:.0f} {y-96+t*30:.0f}Q{x-10:.0f} {y-30:.0f} {x-46+t*20:.0f} {y+66-t*20:.0f}',11)
    for i in range(4):
        x=60-i*62;y=sp[2][1];s+=g(f'M{x} {y-50+i*6}Q{x-34} {y+20} {x+2} {y+88-i*16}',10)
    return s
if __name__=='__main__':
    from playwright.sync_api import sync_playwright as S
    with S() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1500,'height':560});g.set_content('<body style="margin:0;background:#1c4490"><svg width="1500" height="560" viewBox="-1000 -1060 4000 1200" preserveAspectRatio="xMidYMid meet"><g>'+hound('#f0ad2e','#1c4490')+'</g><g transform="translate(2000 0)">'+hound('#f0ad2e','#1c4490',1)+'</g></svg>');g.screenshot(path='/tmp/zz.png')
