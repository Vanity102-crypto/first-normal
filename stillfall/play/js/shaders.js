import { glsl, seaGlsl } from './terrain.js';
export const HEAD = `
#define PI 3.14159265
uniform float uTime; uniform vec3 uSun,uSunC,uZen,uMid,uHor,uAmb; uniform float uGlow,uDisc,uFog,uMist,uFlash;
uniform float uStar,uNebK,uCloud,uAur,uBH; uniform vec3 uNeb1,uNeb2,uCloudC,uPlA,uPlB,uPlC,uPlL; uniform vec4 uPl,uRing; uniform sampler2D uTex;
vec4 tx(vec2 p){ return texture2D(uTex,p); }
vec4 ts(vec2 p){ return textureLod(uTex,p,0.); } // no derivatives, so it is safe in loops and branches
vec3 skyBase(vec3 d){ float y=max(d.y,0.); vec3 c=mix(uHor,uMid,smoothstep(0.,.20,y)); c=mix(c,uZen,smoothstep(.10,.72,y));
  float s=max(dot(d,uSun),0.); return c+uSunC*uGlow*(pow(s,5.)*.075+pow(s,40.)*.16+pow(s,320.)*.35); }
uniform sampler2D uPanA,uPanB,uMapN,uMapF,uTrk; uniform float uPanK,uBHd; uniform vec2 uMapC;
// the sky is painted into a panorama a slice at a time, and everything reads it from there
vec3 skyMap(vec3 d){ float az=atan(d.x,-d.z); if(abs(az)>1.7453) az=sign(az)*(3.4907-abs(az)); vec2 q=vec2(az/3.4907+.5,pow(asin(clamp(d.y,0.,1.))/1.5708,.74)*.996+.002); return mix(textureLod(uPanA,q,0.).rgb,textureLod(uPanB,q,0.).rgb,uPanK); }
// height, slope and sunlight of the ground, baked into two scrolling maps: one near and fine, one far
@SEA@
// the real clouds: a layer with a floor and a ceiling. Everything under it asks it for shade, and water and mirrors ask it for a reflection
uniform vec4 uDeck,uBolt; uniform vec3 uDeckC,uDeckE,uFlashC; uniform float uCity;
float deckC(vec2 p){ if(uDeck.z<.01) return 0.; float n=ts(p*.00048828125+vec2(uTime*.0009,uTime*.0004)).r*.64+ts(p*.002197265625+vec2(uTime*.0016,-uTime*.0008)).g*.36; return smoothstep(1.-uDeck.z,1.24-uDeck.z,n); }
float cloudSh(vec3 P){ float h=uDeck.x+uDeck.y*.35-P.y; if(uDeck.z<.01||h<0.) return 1.; vec2 q=vec2(P.x,-P.z)+vec2(uSun.x,-uSun.z)/max(uSun.y,.17)*h; return 1.-deckC(q)*min(uDeck.w,1.)*.78*smoothstep(0.,30.,h); }
vec3 deckLit(float li){ return uSunC*li*.62+uDeckC*(uAmb*1.15+uMid*.28+uHor*.12); }
vec3 deckRef(vec3 c,vec3 P,vec3 R){ if(uDeck.z<.01||R.y<.02||P.y>uDeck.x) return c; float t=(uDeck.x+uDeck.y*.2-P.y)/R.y; vec2 q=vec2(P.x+R.x*t,-P.z-R.z*t); float a=deckC(q); return mix(c,deckLit(.25+.75*(1.-deckC(q+vec2(uSun.x,-uSun.z)*60.)))+uDeckE*.6,a*.82*exp(-t*uFog*1.6)); }
vec3 boltL(vec3 P,vec3 N){ if(uFlash<.01) return vec3(0.); vec3 q=uBolt.xyz-P; float d=length(q); return uFlashC*uFlash*(.10*(.5+.5*N.y)+uBolt.w*1.5*max(dot(N,q/d),.15)*exp(-d*.0035)); }
float mapK(vec2 p){ vec2 a=abs(p-uMapC); return 1.-smoothstep(205.,245.,max(a.x,a.y)); }
vec4 land(vec2 p){ float k=mapK(p); vec4 f=vec4(0.); if(k<1.) f=textureLod(uMapF,p/4096.,0.); if(k<=0.) { vec4 s=seaF(p); return vec4(f.xyz+s.xyz,f.w); } f=mix(f,textureLod(uMapN,p/512.,0.),k); vec4 s=seaF(p); return vec4(f.xyz+s.xyz,f.w); }
float h21(vec2 p){ uvec2 q=uvec2(ivec2(floor(p+.5))+65536); uint n=q.x*1597334677u^q.y*3812015801u; n=(n^(n>>15u))*2246822519u; n=(n^(n>>13u))*3266489917u; n^=n>>16u; return float(n>>8u)/16777216.; }
vec3 stars(vec3 d){ vec3 a=abs(d); vec2 uv; if(a.z>a.x&&a.z>a.y) uv=d.xy/d.z; else if(a.x>a.y) uv=d.zy/d.x+7.; else uv=d.xz/d.y+13.; vec3 c=vec3(0.);
  for(int i=0;i<2;i++){ float k=i==0?46.:110.; vec2 g=uv*k, id=floor(g), f=fract(g)-.5; float r=h21(id+float(i)*17.), r2=h21(id+91.7); vec2 o=(vec2(r2,fract(r*37.))-.5)*.6; float m=step(.80,r)*(i==0?1.:.5); float q=length(f-o);
    float tw=.7+.3*sin(uTime*(1.+r2*3.)+r*60.); c+=m*tw*(smoothstep(.075,.0,q)*1.6+.02/(q*q*60.+.12))*mix(vec3(.7,.8,1.),vec3(1.,.8,.6),r2)*fract(r*91.); } return c; }
#ifdef FULLSKY
vec4 hole(vec3 d){ // light bent round a black hole: march the ray, watch for the disc
  vec3 D=normalize(vec3(0.,.37,-1.)); float b=dot(d,D); if(b<.62) return vec4(0.,0.,0.,1.);
  vec3 p=-D*uBHd, v=d; vec3 n=normalize(vec3(.20,.985,.12)); vec3 hv=cross(p,v); float h2=dot(hv,hv); vec3 col=vec3(0.); float T=1.; float sd=dot(p,n);
  for(int i=0;i<64;i++){ float r2=dot(p,p), r=sqrt(r2); if(r<1.02){ T=0.; break; } if(r>uBHd+2.&&i>4) break; float dt=clamp(r*.13,.05,3.); v+=-1.5*h2*p/(r2*r2*r)*dt; vec3 q=p+v*dt; float s2=dot(q,n);
    if(sd*s2<0.){ vec3 c=mix(p,q,sd/(sd-s2)); float R=length(c); if(R>2.7&&R<12.){ vec3 t=normalize(cross(n,c)); float a=atan(c.z,c.x); float w=ts(vec2(R*.21-uTime*.004, a*.4775+uTime*.05/R*3.)).r*1.0+ts(vec2(R*.75,a*.9549+uTime*.09)).g*.5; float k=(R-2.7)/9.3; float e=pow(1.-k,2.1)*smoothstep(0.,.06,k)*(.25+w*w*1.5); float dop=1.+.62*dot(t,normalize(v)); dop=dop*dop*dop;
        vec3 hc=mix(vec3(1.,.28,.07),vec3(1.,.86,.66),clamp(e*1.5,0.,1.)); col+=T*hc*e*dop*2.7; T*=1.-clamp(e*.9,0.,.85); } }
    p=q; sd=s2; }
  return vec4(col,T); }
vec3 sky(vec3 d){
  vec3 c=skyBase(d); float up=smoothstep(-.01,.12,d.y); vec3 far=vec3(0.);
  if(uStar>.01||uNebK>.01){ far+=stars(d)*uStar*up;
    vec2 q=d.xy/(1.4-d.z*.6)*1.1; vec4 a=ts(q*.55+.13), b=ts(q*1.3-a.rg*.22); float band=exp(-pow((d.y*.8-d.x*.55-.18)*2.3,2.)); float n=smoothstep(.36,.86,a.r*.6+b.g*.5)*(.25+band*1.3); float dk=smoothstep(.45,.75,ts(q*.9+a.ba*.2+.5).b);
    far+=(mix(uNeb1,uNeb2,smoothstep(.35,.7,b.b))*n*1.15+vec3(.8,.85,1.)*band*pow(b.a,3.)*.5)*(1.-dk*.65)*uNebK*up; }
  float T=1.;
  if(uBH>.01){ vec4 h=hole(d); far=far*mix(1.,h.a,uBH)+h.rgb*uBH; c*=mix(1.,.35+.65*h.a,uBH); }
  // the planet and its ring
  if(uPl.w>.001){ vec3 C=uPl.xyz; float r=uPl.w,b=dot(d,C),q=b*b-1.+r*r; vec3 A=normalize(uRing.xyz); float tp=1e9; vec3 add=vec3(0.);
    float limb=sqrt(max(1.-b*b,0.))/r;
    if(q>0.&&b>0.){ tp=b-sqrt(q); vec3 n=(d*tp-C)/r; float la=dot(n,A); vec3 X=normalize(cross(A,vec3(0.,0.,1.))),Z=cross(X,A); float lo=atan(dot(n,X),dot(n,Z)); vec2 uv=vec2(lo*.159155*2.+uTime*.0015,la*.9); vec4 w=ts(uv*vec2(1.,.6)); float bd=la*8.+(w.r-.5)*2.6+(ts(uv*vec2(2.,3.)).g-.5)*1.3; float s1=.5+.5*sin(bd),s2=.5+.5*sin(bd*2.7+w.b*4.);
      vec3 pc=mix(uPlA,uPlB,s1); pc=mix(pc,uPlC,s2*s2*.55); float l=dot(n,uPlL), lit=smoothstep(-.12,.75,l); float rim=pow(1.-max(dot(n,-d),0.),3.); add=pc*(lit*1.05)+uPlA*rim*lit*.7; float ed=smoothstep(0.,.05,sqrt(q)/r); far*=1.-ed; add*=ed; c=mix(c,c*(.55+.45*lit),ed*.55);
      if(uRing.w>.01){ vec3 P=n*r; float tt=-dot(P,A)/max(dot(uPlL,A)*sign(-dot(P,A)),1e-3)*sign(-dot(P,A)); vec3 H=P+uPlL*abs(tt); float R=length(H-A*dot(H,A))/r; if(dot(P,A)*dot(uPlL,A)<0.&&R>1.4&&R<2.3) add*=.62; } }
    else if(b>0.) add+=uPlA*exp(-max(limb-1.,0.)*16.)*.16*smoothstep(-.4,.7,dot(normalize(d*1.-C*b),uPlL));
    if(uRing.w>.01){ float t=dot(C,A)/dot(d,A); if(t>0.&&t<tp){ vec3 Q=d*t-C; float R=length(Q)/r; if(R>1.36&&R<2.42){ float g=ts(vec2(R*.83,.37)).r*.7+ts(vec2(R*3.1,.71)).g*.6; float al=smoothstep(1.36,1.42,R)*smoothstep(2.42,2.3,R)*smoothstep(.3,.9,g)*(1.-.9*smoothstep(.03,.0,abs(R-1.98))); vec3 S=Q-uPlL*dot(Q,uPlL); float sh=dot(Q,uPlL)<0.?smoothstep(.93,1.05,length(S)/r):1.; add=mix(add,mix(uPlA,uPlB,g)*(.25+.95*sh),al*.8*uRing.w); far*=1.-al*.6; } } }
    c+=add*smoothstep(-.02,.17,d.y); }
  c+=far;
  if(uDisc>.01){ float s=dot(d,uSun); float a=acos(min(s,1.)); float R=.0115*uDisc; c+=uSunC*smoothstep(R,R*.86,a)*(uDisc>2.5?1.5:5.)*smoothstep(-.012,.012,d.y); }
  if(uAur>.01&&d.y>.02){ vec3 au=vec3(0.); for(int i=0;i<14;i++){ float f=float(i)/14.; vec2 p=d.xz/(d.y+.12)*(.5+f*.26); float w=ts(p*.055+vec2(uTime*.0012,0.)).r; float e=abs(ts(p*.085+w*.35+vec2(0.,uTime*.002)).g-.5); float l=exp(-e*46.)*smoothstep(.32,.62,ts(p*.21+uTime*.004).b+.12); au+=l*exp(-f*2.4)*mix(vec3(.12,1.,.62),vec3(.75,.22,1.),f*1.25); } c+=au*.17*uAur*smoothstep(.02,.22,d.y)*smoothstep(1.,.45,d.y); }
  if(uCloud>.01&&d.y>.0){ vec2 p=d.xz/(d.y+.16)*.17; p.y-=uTime*.0011; vec4 a=ts(p*.9), b=ts(p*2.3+a.rg*.13+uTime*.0007); float n=a.r*.62+b.g*.30+ts(p*6.1+b.rg*.1).b*.13; float th=mix(.78,.34,uCloud); float dn=smoothstep(th,th+.26,n); vec2 L=normalize(uSun.xz)*.016; float n2=ts((p+L)*.9).r*.62+ts((p+L)*2.3+a.rg*.13+uTime*.0007).g*.30; float li=clamp(.5+(n-.07-n2)*4.5,0.,1.); float s=max(dot(d,uSun),0.);
    vec3 cc=mix(uCloudC*.9,mix(uCloudC,vec3(1.),.35)*(uSunC*.26+uHor*.5),li)+uSunC*pow(s,9.)*.30*(1.-dn*.6); c=mix(c,cc,dn*smoothstep(.0,.16,d.y)*.92); }
  float hz=exp(-max(d.y,0.)*15.); return mix(c,skyBase(d),hz*.85);
}
#endif
vec3 fogged(vec3 c, vec3 rp, float h){ // rp: from the camera; h: height over the valley floor
  float D=length(rp); vec3 d=rp/D; float f=1.-exp(-pow(D*uFog,1.35)); float low=exp(-max(h+uFogY,0.)*.03); f=1.-(1.-f)*exp(-D*.0011*uMist*low); vec3 fd=d; fd.y=max(fd.y,.0)+.012; return mix(c,skyBase(normalize(fd)),clamp(f,0.,1.)); }
`.replace('uniform sampler2D uTex;', 'uniform sampler2D uTex; uniform float uFogY;').replace("@SEA@", seaGlsl());

export const GROUND = `
uniform vec3 uSandA,uSandB,uSand2A,uSand2B,uVeinA,uVeinB; uniform vec2 uWet,uSpark; uniform vec4 uFront; uniform vec4 uPulse[6]; uniform vec4 uShip; uniform vec3 uShipL; uniform vec4 uOcc[10]; uniform float uOch[10]; uniform vec4 uBeam; uniform vec4 uBst[12]; uniform float uCap,uBand;
float front(vec2 p){ if(uFront.w<=0.) return 0.; float d=distance(p,uFront.xy)+(tx(p*0.00390625).r-.5)*60.; return smoothstep(uFront.z,uFront.z-70.,d); }
`;
// world position of a texel: gl_FragCoord plus where this strip belongs
export const bakeFS = `${HEAD}${glsl()}uniform vec2 uShift; uniform float uTexel,uDk; uniform vec4 uOcc[24]; uniform float uOch[24];
void main(){ vec2 p=(gl_FragCoord.xy+uShift)*uTexel; float e=max(uTexel*.5,.45); float h=terrF(p,uDk); vec2 g=vec2(terrF(p+vec2(e,0.),uDk)-terrF(p-vec2(e,0.),uDk),terrF(p+vec2(0.,e),uDk)-terrF(p-vec2(0.,e),uDk))/(2.*e);
  vec3 P=vec3(p.x,h+.6,-p.y); float s=1.,t=4.; for(int i=0;i<9;i++){ vec3 q=P+uSun*t; s=min(s,clamp((q.y-smoothH(vec2(q.x,-q.z)))/t*11.+.75,0.,1.)); t*=1.68; }
  if(uTexel<2.){ vec2 L=normalize(uSun.xz); float tn=uSun.y/length(uSun.xz); for(int i=0;i<24;i++){ vec4 o=uOcc[i]; if(o.w<=0.) continue; vec2 q=o.xz-P.xz; float d=dot(q,L); if(d<-o.w||d>420.) continue; float lat=abs(q.x*L.y-q.y*L.x), y=P.y+d*tn, H=uOch[i], fa=1.-smoothstep(230.,410.,d);
    if(H>0.){ float u=(y-o.y)/H; if(u<1.){ float w=o.w*(1.-max(u,0.)*.8); s*=1.-fa*smoothstep(w+1.+d*.03,w*.55,lat)*smoothstep(1.,.93,u)*smoothstep(-o.w,o.w*.3,d); } }
    else { float dd=length(vec2(lat,(y-o.y)*cos(atan(tn)))); s*=1.-fa*smoothstep(o.w*1.15+d*.02,o.w*.55,dd)*step(0.,d); } } }
  gl_FragColor=vec4(h,g,s); }`;
export const panFS = `#define FULLSKY
${HEAD}varying vec2 v; void main(){ float az=(v.x-.5)*3.4907, e=pow(clamp((v.y-.002)/.996,0.,1.),1./.74)*1.5708; gl_FragColor=vec4(min(sky(vec3(sin(az)*cos(e),sin(e),-cos(az)*cos(e))),vec3(40.)),1.); }`;
// what the droplet writes in the sand: r a groove, g the thrown-up edge, b how fresh it is
export const trkVS = `uniform vec2 uA,uB,uOff; uniform float uW; varying vec2 v; void main(){ vec2 d=uB-uA; float l=max(length(d),.01); d/=l; vec2 n=vec2(-d.y,d.x); float e=uW*.35; vec2 p=mix(uA-d*e,uB+d*e,position.y*.5+.5)+n*position.x*uW+uOff; v=position.xy; gl_Position=vec4(p/64.-1.,0.,1.); }`;
export const trkFS = `varying vec2 v; uniform vec4 uKind; void main(){ if(uKind.x>.5){ float r=length(v); if(r>1.) discard; gl_FragColor=vec4(smoothstep(.66,.1,r)*uKind.y,exp(-pow((r-.76)*8.,2.))*uKind.y,smoothstep(1.,.5,r)*uKind.y,0.); } else { float x=v.x+uKind.z*.12, a=abs(x); gl_FragColor=vec4(smoothstep(.34,.08,a)*uKind.y,(exp(-pow((a-.46)*8.5,2.))+uKind.w*exp(-pow((v.x*sign(uKind.z)-.72)*7.,2.))*.6)*uKind.y,smoothstep(1.,.2,a)*uKind.y,0.); } }`;
export const terrainVS = `${HEAD}${glsl()}uniform vec2 uOrg; uniform float uCell; varying vec3 vP;
void main(){ vec2 g=position.xy; float e=max(abs(g.x),abs(g.y))/64.; float k=smoothstep(.70,.92,e); vec2 f=fract((g+64.)*.5)*2.; vec2 p=(g-f*k)*uCell+uOrg; float h=uCell<2.5?terrF(p,1.)+seaF(p).x:land(p).x; vP=vec3(p.x,h,-p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const terrainFS = `${HEAD}${GROUND}uniform vec3 uEmis; varying vec3 vP;
vec3 trk(vec2 p){ return textureLod(uTrk,p/128.,0.).rgb; }
void main(){ vec3 P=vP, rp=P-cameraPosition; float D=length(rp); vec3 V=-rp/D; vec2 p=vec2(P.x,-P.z); float near=smoothstep(420.,40.,D);
  vec4 m=land(p); vec2 g=m.yz; float sh=clamp(m.w,0.,1.)*cloudSh(P), w=front(p), wet=mix(uWet.x,uWet.y,w); vec4 big=tx(p*0.001220703125), md=tx(p*0.00634765625);
  float grain=.5, blow=0.;
  if(D<620.){ if(wet<.5){ vec2 q=p*vec2(0.02099609375,0.054931640625)+tx(p*0.012939453125).rg*.12; float a=tx(q).r; g+=vec2(a-tx(q+vec2(.004,0.)).r,a-tx(q+vec2(0.,.004)).r)*3.2*near; grain=tx(p*vec2(0.090087890625,0.2099609375)).b;
      // loose grains always on the move, streaming down the wind and over the crests
      float cr=smoothstep(.0,.35,md.r-.35); vec2 wq=p*vec2(0.054931640625,0.01611328125)+vec2(md.b*.16,-uTime*.21); blow=smoothstep(.56,.86,tx(wq).g*.65+tx(wq*2.7+.3).r*.42)*(.35+cr)*smoothstep(300.,20.,D); }
    else { vec2 u1=p*0.015625+vec2(uTime*.010,-uTime*.021), u2=p*0.047119140625-vec2(uTime*.018,uTime*.012); float a=tx(u1).r,b=tx(u2).g; g+=(vec2(a-tx(u1+vec2(.006,0.)).r,a-tx(u1+vec2(0.,.006)).r)*1.9+vec2(b-tx(u2+vec2(.008,0.)).g,b-tx(u2+vec2(0.,.008)).g)*.8)*smoothstep(900.,60.,D); } }
  // the track
  vec3 T=vec3(0.); float tk=0.; { vec2 a=abs(p-vec2(uShip.x,-uShip.z)); tk=1.-smoothstep(48.,60.,max(a.x,a.y)); if(tk>0.){ T=trk(p)*tk; float h0=T.g*.8-T.r; vec3 t1=trk(p+vec2(.30,0.)),t2=trk(p+vec2(0.,.30)); float hx=t1.g*.8-t1.r, hs=t2.g*.8-t2.r; g+=vec2(hx*tk-h0,hs*tk-h0)*1.5*(1.-wet*.55); } }
  vec3 N=normalize(vec3(-g.x,1.,g.y));
  vec3 sA=mix(uSandA,uSandB,w), sB=mix(uSand2A,uSand2B,w), vn=mix(uVeinA,uVeinB,w);
  vec3 alb=mix(sB,sA,smoothstep(.25,.72,big.r*.6+md.g*.4));
  float stp=length(m.yz); if(uBand>.01){ float y=P.y+md.r*5.; float s=sin(y*.62)*.5+sin(y*.23+1.7)*.5; alb=mix(alb,mix(sB*.72,mix(sA,vec3(.93,.80,.62),.55),smoothstep(-.25,.55,s)),uBand*smoothstep(.20,.55,stp)); }
  if(uCap>.01) alb=mix(alb,vec3(.88,.91,1.),uCap*smoothstep(0.,16.,P.y-14.+(big.g-.5)*50.+(md.r-.5)*34.)*smoothstep(1.25,.70,stp+(grain-.5)*.35));
  alb*=.88+.24*mix(.5,grain,near); alb*=1.-T.r*.30+T.g*.16;
  float nl=dot(N,uSun), dif=smoothstep(-.10,.62,nl);
  float ss=0.; if(D<220.){ vec3 q=uShip.xyz-P; float tt=dot(q,uSun); if(tt>-2.){ float dd=length(q-uSun*tt); ss=smoothstep(2.6+tt*.03,.4,dd)*.85*exp(-tt*.012);} float dn=length(q.xz); ss=max(ss,smoothstep(3.6,.2,dn)*.5*exp(-max(q.y,0.)*.16)); }
  if(D<900.) for(int i=0;i<12;i++){ vec4 b=uBst[i]; if(b.w<=0.) break; vec3 q=b.xyz-P; float l=length(q.xz); if(l>b.w*9.) continue; float tt=dot(q,uSun), dd=length(q-uSun*tt); ss=max(ss,smoothstep(b.w*1.06,b.w*.62,dd)*step(0.,tt)*.72*smoothstep(b.w*9.,b.w*5.,l)); ss=max(ss,smoothstep(b.w*1.5,b.w*.2,l)*.42*exp(-max(q.y-b.w,0.)*.10)); }
  sh*=1.-ss;
  vec3 am=uAmb*(.62+.38*N.y)+uHor*.10*(1.-N.y)+mix(uHor,uMid,.5+.4*N.x)*.15; am*=(1.-ss*.5)*(1.-T.r*.28);
  vec3 col=alb*(uSunC*dif*sh+am);
  float bk=max(dot(-V,uSun),0.); bk*=bk*bk; float nv=max(dot(N,V),0.), iv=1.-nv; col+=alb*uSunC*bk*sh*(1.-dif*.6)*iv*iv*.55;
  col+=(sA*.75+.12)*(uSunC*(.10+.42*sh*(.35+bk))+uAmb*.35)*blow*.42;
  vec3 Rf=reflect(-V,N); Rf.y=abs(Rf.y)+.01; float fr=iv*iv; fr=fr*fr*iv; vec3 Hh=normalize(V+uSun); float nh=max(dot(N,Hh),0.);
  if(wet<.5){ col+=uSunC*sh*pow(nh,28.)*.10; if(fr>.01) col+=mix(uHor,uMid,smoothstep(0.,.3,Rf.y))*fr*.24; }
  float sp=mix(uSpark.x,uSpark.y,w); if(sp>.01&&D<260.&&wet<.7){ vec2 c=floor(p*7.); float r0=h21(c+11.); if(r0>.55){ vec3 rn=normalize(vec3(h21(c),h21(c+3.),h21(c+7.))*2.-1.); vec2 cf=fract(p*7.)-.5; col+=(uSunC*(.25+sh)+uAmb)*pow(max(dot(rn,normalize(Hh+N*.35)),0.),90.)*smoothstep(.45,.1,length(cf))*sp*2.2*smoothstep(260.,30.,D); } }
  if(wet>.02){ vec3 rs=wet>.5?deckRef(skyMap(normalize(Rf)),P,normalize(Rf)):skyBase(Rf); float k=wet*(.06+.94*pow(iv,3.2)); vec3 deep=alb*(uSunC*(.12+.35*dif*sh)+am*.9)+sA*uSunC*pow(max(P.y*.012+.25,0.),2.)*bk*.8; col=mix(col,mix(deep,min(rs,vec3(14.)),k),smoothstep(0.,1.,wet>.5?1.:wet*1.4)); col+=uSunC*pow(nh,420.)*wet*sh*3.; col+=(uSunC*.22*(.4+sh)+uAmb*.8)*wet*(T.g*.75+T.b*smoothstep(.45,.8,tx(p*0.159912109375-uTime*.02).r)*.5); }
  // the sea: light comes through the thin tops, and they break
  if(wet>.5&&uSeaA.x+uSeaA.y>.5){ float tp=seaF(p).w; float th=smoothstep(.30,.80,tp); col+=(sA*2.2+vec3(.02,.10,.09))*(uSunC*(.10+.55*bk+.30*sh)+uAmb*.25)*th*(1.-iv*.5); float fn=tx(p*vec2(.0439453125,.02685546875)+vec2(uTime*.008,0.)).r*.6+tx(p*.1201171875-uTime*.013).g*.4; float fo=smoothstep(.62,.95,tp*.72+fn*.52)+smoothstep(.70,.86,fn)*.10*smoothstep(.2,.6,tp); col=mix(col,(uSunC*(.22+.5*sh)+uAmb*1.1)*.85,clamp(fo,0.,1.)*smoothstep(1500.,200.,D)*.9); }
  col+=alb*boltL(P,N);
  // light in the ground: veins, rings from landings and nodes, and whatever the droplet cuts open
  float ring=0.; for(int i=0;i<6;i++){ vec4 u=uPulse[i]; if(u.w<=0.) continue; float d=distance(p,u.xy)-u.z; ring+=u.w*(exp(-d*d*.018)+.35*exp(-max(-d,0.)*.035)*step(d,0.)); }
  float vl=max(vn.r,max(vn.g,vn.b)); if(D<1500.&&vl>.02){ vec4 a=tx(p*0.0078125), b=tx(p*0.02099609375+a.rg*.3); float v=smoothstep(.026,.0,abs(b.r-.5))*smoothstep(.42,.70,a.g)*1.2; v+=smoothstep(.020,0.,abs(tx(p*0.052001953125+b.gb*.12).g-.5))*.35*smoothstep(.35,.6,a.b)+smoothstep(.16,0.,abs(b.r-.5))*smoothstep(.45,.75,a.g)*.05; float fl=.45+.55*sin(uTime*.7+a.r*26.); col+=vn*v*(.40*fl+ring*3.)*smoothstep(1500.,200.,D)+vn*ring*.10+vn*(T.r*.85+T.g*.10)*(.6+.6*grain); }
  col+=(vl>.02?vn:uSunC*.35+.1)*ring*.16;
  // the city is paved in sixes, and some of the stones are lit
  if(uCity>.01&&D<1500.){ vec2 q=p/23.648, r=vec2(1.,1.7320508), a=mod(q,r)-r*.5, b=mod(q-r*.5,r)-r*.5, c=dot(a,a)<dot(b,b)?a:b; float e=.5-max(dot(abs(c),vec2(.5,.8660254)),abs(c).x); float ln=smoothstep(.030+D*.00016,.006,e); float id=h21(floor((q-c)*4.+.5)); float on=step(.80,id)*(.5+.5*sin(uTime*(.6+id)+id*90.)); alb*=1.-ln*.4; col*=1.-ln*.35*uCity; vec3 lc=mix(uEmis,vec3(.25,1.1,1.5),step(.9,id)); col+=uCity*(lc*(ln*(.20+ring*2.2)+on*smoothstep(.0,.42,e)*.34)+lc*smoothstep(.10,.0,e)*.05)*smoothstep(1500.,250.,D); }
  if(D<160.){ float q=length(uShip.xyz-P); col+=(alb*.8+.03)*uShipL/(1.+q*q*.045)*max(.25,dot(N,normalize(uShip.xyz-P))); }
  if(uBeam.w>0.){ float d=distance(p,uBeam.xy); float k=uBeam.w; if(k<1.){ float r=uBeam.z*(1.+2.2*(1.-k)*(1.-k)); col+=vec3(1.,.35,.12)*(smoothstep(1.4,.0,abs(d-r))*2.5+smoothstep(r,0.,d)*.35*k)*(.6+.4*sin(uTime*(12.+k*30.))); } else col+=vec3(1.,.55,.3)*exp(-d*.028)*3.*(3.-k)*.5; }
  if(uFront.w>0.){ float edge=distance(p,uFront.xy)+(tx(p*0.00390625).r-.5)*60.-uFront.z; col+=(uSunC*.5+vec3(.6))*exp(-abs(edge+35.)*.06)*uFront.w*1.6; }
  col=fogged(col,rp,P.y+38.-big.g*46.);
  gl_FragColor=vec4(clamp(col,0.,60.),0.); }`;
export const skyVS = `varying vec3 vD; void main(){ vec4 p=vec4(position.xy,1.,1.); vec4 v=inverse(projectionMatrix)*p; vD=transpose(mat3(viewMatrix))*(v.xyz/v.w); gl_Position=vec4(position.xy,1.,1.); }`;
export const skyFS = `${HEAD}varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=d.y<0.?skyBase(d):skyMap(d); if(uFlash>.01){ vec2 q=d.xz/(max(d.y,0.)+.16)*.17; c+=uFlashC*uFlash*.6*(.10+tx(q).b*.9)*smoothstep(.35,.7,tx(q*1.3).g)*smoothstep(0.,.2,d.y); } gl_FragColor=vec4(c,1.); }`;
export const skyLiveFS = `#define FULLSKY
${HEAD}varying vec3 vD; void main(){ gl_FragColor=vec4(min(sky(normalize(vD)),vec3(40.)),1.); }`;

// monoliths, frames, stones: one dark material, lit edges
export const objVS = `${HEAD}attribute float aE; attribute float aS; varying vec3 vP,vN; varying float vE,vG,vS; uniform float uSpin;
void main(){ vec4 q=vec4(position,1.); vec3 n=normal;
#ifdef USE_INSTANCING
 q=instanceMatrix*q; n=mat3(instanceMatrix)*n;
#endif
 q=modelMatrix*q; n=mat3(modelMatrix)*n; vP=q.xyz; vN=n; vE=aE; vS=aS; vG=q.y-land(vec2(q.x,-q.z)).x; gl_Position=projectionMatrix*viewMatrix*q; }`;
export const objFS = `${HEAD}${GROUND}uniform vec3 uStone,uEmis; uniform float uLit; varying vec3 vP,vN; varying float vE,vG,vS;
void main(){ vec3 rp=vP-cameraPosition; { float q=length(rp), k=smoothstep(3.,11.,q); vec3 sv=uShip.xyz-cameraPosition; float sl=length(sv); if(sl<90.&&q<sl-1.) k=min(k,mix(.16,1.,smoothstep(.975,.90,dot(rp,sv)/(q*sl)))); if(k<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k) discard; } vec3 V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec4 a=tx(vP.xy*.031+vP.zz*.023), b=tx(vP.zy*.12+vP.x*.05); N=normalize(N+(vec3(a.r,a.g,b.r)-.5)*.16);
  float nl=smoothstep(-.1,.8,dot(N,uSun))*cloudSh(vP); vec3 al=uStone*(.65+.7*a.b)*(.85+.3*b.g); vec3 c=al*(uSunC*nl+uAmb*(.6+.4*N.y)+uHor*.2);
  float fr=pow(1.-max(dot(N,V),0.),4.); c+=skyBase(reflect(-V,N))*(.05+.55*fr); c+=uSunC*pow(max(dot(N,normalize(V+uSun)),0.),60.)*.5;
  float w=front(vec2(vP.x,-vP.z)); vec3 sd=mix(uSandA,uSandB,w)*(uSunC*nl*.7+uAmb); c=mix(sd,c,smoothstep(0.,5.,vG+a.r*3.-1.)*.92+.08*step(6.,vG));
  c+=al*boltL(vP,N)*2.; if(vS>1.5&&uCity>.01){ vec3 g=normalize(vN); float D=length(rp); vec2 u=vec2(dot(vP.xz,vec2(-g.z,g.x))/3.4,vP.y/4.6), id=floor(u), f=abs(fract(u)-.5); float r=h21(id), tw=h21(floor(vec2(u.x*.12,u.y*.04))+40.); float on=step(.50+tw*.22,r)*step(abs(g.y),.4)*smoothstep(2.,9.,vG); float wn=smoothstep(.40,.32,f.x)*smoothstep(.36,.28,f.y); wn=mix(wn,.42,smoothstep(300.,900.,D)); vec3 wc=mix(vec3(1.5,.86,.42),mix(vec3(1.4,.36,.95),vec3(.32,1.05,1.4),step(.5,fract(r*17.))),step(.72,fract(r*7.))); c=mix(c,c*.5+skyBase(reflect(-V,g))*.22,wn*.8*step(abs(g.y),.4)); c+=wc*on*wn*(.55+.6*fract(r*31.))*uCity; }
  c+=uEmis*vE*uLit*(.75+.25*sin(uTime*1.3+vP.y*.08+vS*6.)); c=fogged(c,rp,vP.y+30.); gl_FragColor=vec4(c,0.); }`;
// the droplet: a true mirror. Each pixel follows its reflection out over the dunes.
export const dropVS = `varying vec3 vP,vN,vO; void main(){ vec4 q=modelMatrix*vec4(position,1.); vP=q.xyz; vO=position; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*q; }`;
export const dropFS = `${HEAD}${GROUND}uniform vec3 uTint,uCore; uniform float uRough,uCharge; varying vec3 vP,vN,vO;
void main(){ vec3 V=normalize(cameraPosition-vP), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 R=reflect(-V,N); vec3 c; float hit=0.; vec3 q=vP;
  if(R.y<.45){ float t=1.2; for(int i=0;i<18;i++){ q=vP+R*t; float h=q.y-land(vec2(q.x,-q.z)).x; if(h<.05*t*.2){ hit=1.; break; } t+=max(h*.7,.35+t*.05); if(t>1400.) break; } }
  if(hit>.5){ vec4 g=land(vec2(q.x,-q.z)); vec3 n=normalize(vec3(-g.y,1.,g.z)); float w=front(vec2(q.x,-q.z)); vec3 al=mix(uSandA,uSandB,w); float wet=mix(uWet.x,uWet.y,w); c=al*(uSunC*smoothstep(-.1,.62,dot(n,uSun))*g.w+uAmb*.9); c=mix(c,skyBase(reflect(R,n)),wet*.55); c+=mix(uVeinA,uVeinB,w)*.12; c=fogged(c,q-vP,q.y+30.); }
  else { vec3 Q=normalize(vec3(R.x,max(R.y,.004),R.z)); c=deckRef(skyMap(Q),vP,Q); }
  c+=uFlashC*uFlash*.12;
  c=min(c,vec3(9.))*(.80+.20*N.y); float fr=pow(1.-max(dot(N,V),0.),5.); c=c*mix(uTint,vec3(1.),fr); c+=uSunC*pow(max(dot(reflect(-uSun,N),V),0.),180.)*2.;
  float seam=smoothstep(.035,.012,abs(abs(vO.y)-.0))*smoothstep(1.7,.2,vO.z)*smoothstep(-1.7,-.6,vO.z); c+=uCore*seam*(1.2+uCharge*5.); gl_FragColor=vec4(c,0.); }`;
export const glowFS = `${HEAD}uniform vec3 uCore; uniform float uK; varying vec3 vP,vN,vO; void main(){ gl_FragColor=vec4(uCore*uK,0.); }`;
// lights to gather
export const moteVS = `attribute vec4 iP; attribute vec3 iC; varying vec2 vU; varying vec3 vC; varying float vK; uniform float uTime; void main(){ vU=uv*2.-1.; vK=iP.w; vC=iC; vec4 v=viewMatrix*vec4(iP.xyz+vec3(0.,sin(uTime*2.+iP.x+iP.z*.2)*.35,0.),1.); float s=3.4*abs(iP.w)*(1.+max(0.,-v.z-120.)*.0045); v.xy+=position.xy*s; gl_Position=projectionMatrix*v; }`;
export const moteFS = `varying vec2 vU; varying vec3 vC; varying float vK; void main(){ float r=length(vU); if(r>1.) discard; float c=smoothstep(.20,.12,r)*3.2+exp(-r*r*16.)*.9+pow(1.-r,3.)*.28; vec2 a=abs(vU); float st=exp(-a.x*26.)*exp(-a.y*3.6)+exp(-a.y*26.)*exp(-a.x*3.6); gl_FragColor=vec4(vC*(c+st*.55*(1.-r)),0.); }`;
export const partVS = `attribute vec4 aC; attribute float aZ; varying vec4 vC; uniform float uPx; void main(){ vC=aC; vec4 v=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=min(aZ*uPx/max(-v.z,.5),220.); }`;
export const partFS = `varying vec4 vC; void main(){ float r=length(gl_PointCoord*2.-1.); if(r>1.) discard; float a=(1.-r); a=a*a*(3.-2.*a); gl_FragColor=vec4(vC.rgb*a,max(vC.a,0.)*a); }`;
// drifting air: dust, spores, embers, snow, wrapped round the camera
export const airVS = `${HEAD}uniform float uPx,uAirK,uAirM,uSpd; uniform vec3 uAirC; varying vec3 vC; varying float vA; void main(){ vec3 B=vec3(120.,64.,150.); vec3 v0=uAirM<.5?vec3(-3.,.3,9.):uAirM<1.5?vec3(1.2,.7,1.):uAirM<2.5?vec3(2.,5.,7.):uAirM<3.5?vec3(-3.,-3.6,5.):vec3(-14.,-44.,16.); vec3 p=position*B+v0*uTime+vec3(sin(uTime*.6+position.y*40.),cos(uTime*.5+position.x*50.),0.)*1.6; vec3 c=cameraPosition+vec3(0.,4.,-58.); p=mod(p-c+B*.5,B)-B*.5+c; vec4 v=viewMatrix*vec4(p,1.); float d=-v.z; gl_Position=projectionMatrix*v; float z=fract(position.x*77.7); gl_PointSize=clamp((.16+z*.2)*uPx/max(d,.5),1.,16.); float tw=uAirM>.5&&uAirM<2.5?.45+.55*sin(uTime*2.+position.z*90.):1.; vA=smoothstep(1.,9.,d)*smoothstep(90.,40.,d)*uAirK*tw; vC=uAirC; }`;
export const airFS = `varying vec3 vC; varying float vA; void main(){ float r=length(gl_PointCoord*2.-1.); gl_FragColor=vec4(vC*vA*smoothstep(1.,.1,r)*.6,0.); }`;
export const reedVS = `${HEAD}${GROUND}attribute vec4 iR; varying vec3 vP; varying float vT,vK; varying float vR; uniform vec2 uReed; void main(){ float A=150.; vec2 c=vec2(cameraPosition.x,-cameraPosition.z+A*.80); vec2 p=mod(iR.xy*A*2.-c,A*2.)-A+c; float t=position.y; vec4 n=tx(p*0.004150390625); float H=uReed.y*(.45+iR.z)*smoothstep(.40,.62,n.r+uReed.x*.28-.10)*step(iR.w,uReed.x+.02); vec3 g=land(p).xyz; vec2 d=p-vec2(uShip.x,-uShip.z); float dd=length(d); float push=exp(-dd*dd*.02)*smoothstep(9.,1.,uShip.y-g.x);
  float wv=sin(uTime*1.7+p.x*.06+p.y*.09)+.6*sin(uTime*3.1+iR.z*20.+p.y*.21); float la=iR.z*40.; vec2 b=(vec2(.16*wv+.18,.10*wv)*.5+vec2(sin(la),cos(la))*.38)*H+d/max(dd,.3)*push*H*1.3; float R=0.; for(int i=0;i<6;i++){ vec4 u=uPulse[i]; if(u.w<=0.) continue; float e=distance(p,u.xy)-u.z; R+=u.w*exp(-e*e*.02); } vR=R;
  vec2 side=vec2(cos(iR.z*40.),sin(iR.z*40.))*position.x*(.026+.0009*distance(p,c))*(1.-t*.85); vec2 q=p+side+b*t*t; float fade=smoothstep(A,A*.7,distance(p,c)); vec3 P=vec3(q.x,g.x-.05+t*H*fade*(1.-push*.55),-q.y); vP=P; vT=t; vK=smoothstep(.05,.3,H); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
export const reedFS = `${HEAD}uniform vec3 uRc1,uRc2; uniform float uRg; varying vec3 vP; varying float vT,vK,vR; void main(){ if(!(vK>.1)) discard; float vt=clamp(vT,0.,1.); vec3 rp=vP-cameraPosition; float bk=pow(max(dot(normalize(rp),uSun),0.),2.); vec3 c=mix(uRc1,uRc2,vt*vt)*(uSunC*(.35+.6*bk)+uAmb); c+=uRc2*uRg*vt*vt*vt*vt*vt*(.35+vR*2.4); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// the animals on the ground. iG: walk, squash, glow, seed
export const beastVS = `${HEAD}attribute float aE,aM; attribute vec4 aG,iG; attribute vec2 iL; varying vec3 vP,vN,vL; varying float vE,vG,vY;
void rot(inout vec3 p,inout vec3 n,float a){ float c=cos(a),s=sin(a); p.yz-=aG.yz; p.yz=mat2(c,s,-s,c)*p.yz; p.yz+=aG.yz; n.yz=mat2(c,s,-s,c)*n.yz; }
void main(){ vec3 p=position,n=normal; vL=position; if(aM>.5&&aM<1.5){ float g=iG.x+aG.x; rot(p,n,sin(g)*aG.w); p.y+=max(0.,cos(g))*aG.w*1.3*smoothstep(aG.y,0.,position.y); } else if(aM>1.5&&aM<2.5){ rot(p,n,(sin(uTime*.5+iG.w*9.)*.7+.3*sin(uTime*1.7+iG.w*5.))*aG.w*(1.-.6*abs(iL.y))+iG.y*.5+iL.y*aG.x); float a=iL.x,c=cos(a),s=sin(a); p.z-=aG.z; p.xz=mat2(c,-s,s,c)*p.xz; p.z+=aG.z; n.xz=mat2(c,-s,s,c)*n.xz; }
  else if(aM>3.5&&aM<4.5){ float d=sign(aG.x); float a=(d*.12*sin(uTime*1.3+iG.w*7.)-d*iL.y*(2.25+.42*sin(uTime*8.+iG.w*9.))*step(.5,d)); a*=aG.w; float c=cos(a),s=sin(a); p.xy-=aG.xy; p.xy=mat2(c,-s,s,c)*p.xy; p.xy+=aG.xy; n.xy=mat2(c,-s,s,c)*n.xy; }
  else if(aM>4.5&&aM<5.5){ float a=uTime*aG.w+iG.w*3.+iG.y*6.,c=cos(a),s=sin(a); p.y-=aG.y; p.xy=mat2(c,-s,s,c)*p.xy; p.y+=aG.y; n.xy=mat2(c,-s,s,c)*n.xy; }
  else if(aM>5.5){ float w=sin(uTime*1.6+iG.w*9.+aG.x-(aG.y-p.y)*.35); p.x+=w*aG.w*max(aG.y-p.y,0.); p.xz*=1.+.10*sin(uTime*1.6+iG.w*9.)*step(aG.w,.001); }
  else if(aM>2.5) rot(p,n,sin(uTime*2.3+iG.w*20.+aG.x)*aG.w-iG.y*1.2);
  p.y*=1.-iG.y*.55; p.xz*=1.+iG.y*.35; vY=position.y; vec4 q=instanceMatrix*vec4(p,1.); vN=mat3(instanceMatrix)*n; vP=q.xyz; vE=aE<0.?aE:aE+iG.z*step(.05,aE); vG=q.y-land(vec2(q.x,-q.z)).x; gl_Position=projectionMatrix*viewMatrix*q; }`;
export const beastFS = `${HEAD}${GROUND}uniform vec3 uEmis,uBc1,uBc2; varying vec3 vP,vN,vL; varying float vE,vG,vY;
void main(){ vec3 rp=vP-cameraPosition; { float q=length(rp), k=smoothstep(3.,11.,q); vec3 sv=uShip.xyz-cameraPosition; float sl=length(sv); if(sl<90.&&q<sl-1.) k=min(k,mix(.16,1.,smoothstep(.975,.90,dot(rp,sv)/(q*sl)))); if(k<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k) discard; } vec3 V=-normalize(rp),N=normalize(vN); float fz=tx(vL.xz*.047+vL.y*.031).r*.7+tx(vL.zy*.13+vL.x*.09).g*.3-.5; N=normalize(N+vec3(fz,0.,-fz)*.25); vec3 al=mix(uBc2,uBc1,smoothstep(-.35,.75,N.y+fz*.6)); float nl=smoothstep(-.25,.9,dot(N,uSun))*mix(.35,1.,cloudSh(vP)); vec3 c=al*(uSunC*nl*.95+uAmb*(.72+.35*N.y)+uHor*.12);
  float rim=pow(1.-max(dot(N,V),0.),3.); c+=(uSunC*.22*pow(max(dot(-V,uSun),0.),2.)+uHor*.30)*rim*(al+.15); c*=mix(.55,1.,smoothstep(-1.,4.,vG)); float w=front(vec2(vP.x,-vP.z)); c=mix(mix(uSandA,uSandB,w)*(uSunC*nl*.6+uAmb),c,smoothstep(-.3,.9,vG)); c+=al*boltL(vP,N)*1.6; if(vE<-.5) c=mix(vec3(.015,.012,.02),vec3(1.)*(uSunC*.35+uAmb),step(1.2,-vE)); else c+=uEmis*vE*(.75+.25*sin(uTime*2.+vP.x*.2)); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// air tearing past when you are low: long thin lines that stand still in the world while you do not
export const rushVS = `attribute vec4 iP; attribute float iL; uniform vec2 uDir; varying vec2 vU; varying float vK; void main(){ vec3 d=normalize(vec3(uDir.x,0.,-uDir.y)); vec3 c=iP.xyz+d*position.y*iL; vec3 s=normalize(cross(d,cameraPosition-c)); float D=length(cameraPosition-c); vec3 P=c+s*position.x*(.035+D*.0011); vU=position.xy; vK=iP.w*smoothstep(4.,16.,D); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
export const rushFS = `varying vec2 vU; varying float vK; uniform vec3 uCol; void main(){ float a=max(1.-abs(vU.x),0.)*pow(max(1.-abs(vU.y),0.),1.4)*vK; gl_FragColor=vec4(uCol*a,0.); }`;
// the long ones. A tube bent over the path like a bridge, coming out of the ground at one end and going back in at the other
// uW0 middle of the arch and how far it reaches, uW1 which way it runs, how high, how far along the head is, uW2 how long, how thick, mouth, fins
export const wormVS = `${HEAD}attribute vec4 aQ; uniform vec4 uW0,uW1,uW2; varying vec3 vP,vN; varying vec4 vQ;
void main(){ vec3 q=position; float u=max(q.z,0.), th=q.x, r=uW2.y, k=aQ.x; vec3 dir=vec3(uW1.x,0.,uW1.y), side=vec3(uW1.y,0.,-uW1.x);
  float ph=uW1.w-u*uW2.x; vec3 T=normalize(dir*sin(ph)*uW0.w+vec3(0.,cos(ph)*uW1.z,0.)); vec3 c=uW0.xyz-dir*cos(ph)*uW0.w+vec3(0.,sin(ph)*uW1.z,0.); float wg=sin(u*11.-uW1.w*3.5)*r*.9*smoothstep(0.,.25,u); c+=side*wg; vec3 B=cross(side,T); vec3 n; vec3 P;
  if(k<.5){ float tp=pow(max(1.-u,0.),.42)*(1.-.22*exp(-u*26.))*(1.+.10*sin(u*7.+uTime*1.4)); float rg=1.-.10*pow(abs(sin(u*3.14159*46.)),7.)*uW2.z; vec3 d=side*cos(th)+B*sin(th); n=normalize(d+T*.22*cos(u*3.14159*46.)*uW2.z*.6); P=c+d*r*tp*rg*q.y; }
  else if(k<1.5){ float a=aQ.y+q.x*(.62-.42*q.y), l=q.y, op=uW2.z*(1.+.12*sin(uTime*2.2+aQ.y)); vec3 d=side*cos(a)+B*sin(a); float fw=sin(l*1.45)*1.5*mix(1.25,.72,op), rr=.80+sin(l*2.1)*op*.95-l*l*(1.-op)*.72; P=c+T*r*fw+d*r*rr*(1.-.0*q.x); n=normalize(d*(.6+op*.4)-T*(op*.9)+side*0.); if(aQ.z>.5){ P+=(-d*.45*r+T*.12*r)*aQ.w; } }
  else if(k<2.5){ vec3 d=side*cos(th)+B*sin(th); float tp=pow(max(1.-u,0.),.42); P=c+d*r*(tp*.92+q.y*uW2.w*aQ.y)-T*r*aQ.z*uW2.w*q.y; n=normalize(side*sign(cos(th)+.001)+B*.3); }
  else { vec3 d=side*aQ.y*.80+B*.62; P=c+d*r+(side*q.x+B*q.y+T*(aQ.z-.4))*r*.17*aQ.w; n=normalize(side*q.x+B*q.y+T*aQ.z); }
  vP=P; vN=n; vQ=vec4(k,u,th,k>.5&&k<1.5?q.y+aQ.z*4.:q.y); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
export const wormFS = `${HEAD}${GROUND}uniform vec3 uEmis,uBc1,uBc2,uStone; uniform vec4 uW2,uW3; varying vec3 vP,vN; varying vec4 vQ;
void main(){ vec3 rp=vP-cameraPosition; { float q=length(rp), k=smoothstep(3.,11.,q); vec3 sv=uShip.xyz-cameraPosition; float sl=length(sv); if(sl<90.&&q<sl-1.) k=min(k,mix(.16,1.,smoothstep(.975,.90,dot(rp,sv)/(q*sl)))); if(k<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k) discard; } vec3 V=-normalize(rp),N=normalize(vN); if(dot(N,V)<0.) N=-N; float g=tx(vec2(vQ.z*.31831,vQ.y*9.)).r, g2=tx(vP.xy*.021+vP.z*.017).g; N=normalize(N+(vec3(g,g2,g)-.5)*.35); float up=sin(vQ.z); vec3 al=mix(uBc2,uBc1,smoothstep(-.5,.8,-up*uW3.x+(g2-.5)*.9))*(.72+.5*g); float in1=0.;
  if(vQ.x<.5){ float s=abs(sin(vQ.y*3.14159*46.)); al*=mix(1.,.38,smoothstep(.72,1.,s)*uW2.z); } else if(vQ.x<1.5){ in1=smoothstep(.95,.1,vQ.w); al=vQ.w>3.5?vec3(.62,.56,.44):mix(al*.7,uBc2*.45,smoothstep(.0,.8,vQ.w)); }
  float sh=cloudSh(vP), nl=smoothstep(-.25,.95,dot(N,uSun)); vec3 c=al*(uSunC*nl*sh*.98+uAmb*(.72+.35*N.y)+uHor*.14); float rim=pow(1.-max(dot(N,V),0.),2.6); c+=(uSunC*.55*pow(max(dot(-V,uSun),0.),2.)*sh+uHor*.32)*rim*(al+.2); c+=al*boltL(vP,N)*2.2;
  if(vQ.x<.5) c+=uEmis*uW3.y*smoothstep(.10,.02,abs(abs(cos(vQ.z))-.86))*(.35+.65*smoothstep(.2,.8,sin(vQ.y*90.-uTime*3.)))*(1.-vQ.y); else if(vQ.x<1.5&&vQ.w<3.5) c+=uEmis*(uW3.z*in1*in1*.5); else if(vQ.x>1.5&&vQ.x<2.5) c+=uEmis*uW3.y*vQ.w*.12+uSunC*al*pow(max(dot(-V,uSun),0.),2.)*.7*sh; else if(vQ.x>2.5) c=uEmis*1.6+.3;
  float gy=vP.y-land(vec2(vP.x,-vP.z)).x; float w=front(vec2(vP.x,-vP.z)); vec3 sd=mix(uSandA,uSandB,w)*(uSunC*nl*.6+uAmb); c=mix(sd,c,smoothstep(0.,14.,gy+g*9.)*.75+.25); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// lightning. A line with a hot middle
export const boltVS = `attribute vec2 aB; varying vec2 vB; void main(){ vB=aB; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
export const boltFS = `varying vec2 vB; uniform vec3 uFlashC; uniform float uBk; void main(){ float x=max(1.-abs(vB.x),0.); if(x<.35) discard; gl_FragColor=vec4((uFlashC*pow(x,2.)*1.6+vec3(4.)*pow(x,14.))*uBk*vB.y,0.); }`;
// beams that sweep over the city
export const searchFS = `${HEAD}varying vec3 vP,vN,vO; uniform vec3 uCol; void main(){ vec3 V=normalize(cameraPosition-vP); float f=pow(abs(dot(normalize(vN),V)),2.4); float y=vO.y; gl_FragColor=vec4(uCol*f*pow(max(1.-y,0.),1.7)*smoothstep(0.,.02,y)*(.5+tx(vec2(y*1.6-uTime*.05,.3)).r),0.); }`;
// the cloud layer, marched at half size and laid over the finished picture by how far away things are
export const cloudFS = `${HEAD}varying vec2 v; uniform sampler2D dep; uniform mat4 uInv; uniform vec3 uCam; uniform vec4 uShip; uniform float uSteps;
float dens(vec3 p,float near){ float h=(p.y-uDeck.x)/uDeck.y; if(h<0.||h>1.) return 0.; vec2 q=vec2(p.x,-p.z); float c=deckC(q); if(c<.01) return 0.; float tp=.30+.70*c; float d=c*smoothstep(0.,.16,h)*smoothstep(tp,tp*.45,h); float e=ts(q*.010986328125+vec2(h*.55,-h*.41)+uTime*.003).b*.62+ts(q*.0341796875+vec2(-h*.9,h*1.3)).r*.38; if(near>.01) e=mix(e,e*.7+ts(q*.102783203125+vec2(h*2.7,-h*3.1)-uTime*.006).g*.36,near); return clamp((d-e*.60)*2.9,0.,1.); }
void main(){ float z=textureLod(dep,v,0.).r; vec4 w=uInv*vec4(v*2.-1.,z*2.-1.,1.); vec3 rd=w.xyz/w.w-uCam; float D=length(rd); rd/=D; if(z>=.99999) D=9000.; float ry=abs(rd.y)<.0006?.0006:rd.y; float a=(uDeck.x-uCam.y)/ry,b=(uDeck.x+uDeck.y-uCam.y)/ry; float t0=max(min(a,b),0.), t1=min(max(a,b),D); t1=min(t1,t0+2400.); if(t1<=t0||t0>7500.){ gl_FragColor=vec4(0.,0.,0.,1.); return; }
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 col=vec3(0.); float T=1.,wd=0.; float mu=dot(rd,uSun); float ph=.42+.75*pow(max(mu,0.),6.)+2.6*pow(max(mu,0.),60.); vec3 L=normalize(vec3(uSun.x,max(uSun.y,.12),uSun.z)); float sg=.030*uDeck.w, pt=t0;
  for(float i=0.;i<uSteps;i++){ float u=(i+j)/uSteps, t=t0+(t1-t0)*mix(u,u*u,.65), dt=t-pt; pt=t; vec3 p=uCam+rd*t; float nr=smoothstep(420.,60.,t); float d=dens(p,nr); if(d<.01) continue; float q=distance(p,uShip.xyz); d*=smoothstep(5.,24.,q)*(.25+.75*smoothstep(0.,22.,t)); float h=(p.y-uDeck.x)/uDeck.y;
    float s=dens(p+L*uDeck.y*.16,0.)*.55+dens(p+L*uDeck.y*.42,0.)*.75; float li=exp(-s*1.9)*(1.-exp(-d*7.-h*1.5))*(.45+.75*h); vec3 c=uSunC*li*ph*1.15+uDeckC*(uAmb*1.05+uMid*.25)*mix(.42,1.12,h)+uHor*.10+uDeckE*(1.-h)*(1.-h);
    if(uFlash>.01){ float bd=distance(p,vec3(uBolt.x,uDeck.x+uDeck.y*.4,uBolt.z)); c+=uFlashC*uFlash*(.07+.95*uBolt.w*exp(-bd*.0052)); } float al=1.-exp(-d*sg*max(dt,1.)); col+=T*al*c; wd+=T*al*t; T*=1.-al; if(T<.015){ T=0.; break; } }
  float A=1.-T; if(A>.001){ float f=1.-exp(-pow(wd/A*uFog*.72,1.35)); vec3 fd=rd; fd.y=max(fd.y,0.)+.012; col=mix(col,skyBase(normalize(fd))*A,f); } float cap=max(col.r,max(col.g,col.b)); col*=min(1.,14./max(cap,.001)); gl_FragColor=vec4(col,T); }`;
export const compFS = `varying vec2 v; uniform sampler2D a,c,dep; uniform vec2 px; float ld(vec2 p){ return 1./max(1.-textureLod(dep,p,0.).r,1e-5); } void main(){ vec4 s=texture2D(a,v); float z=ld(v); vec4 k=vec4(0.); float w=0.; for(int i=0;i<4;i++){ vec2 o=(vec2(float(i&1),float(i>>1))-.5)*px; float d=ld(v+o); float q=1./(1.+abs(d-z)*60./z)+.001; k+=texture2D(c,v+o)*q; w+=q; } k/=w; if(!(k.r+k.g+k.b<5e4)) k=vec4(0.,0.,0.,1.); gl_FragColor=vec4(s.rgb*k.a+k.rgb,s.a*k.a); }`;
// the film look: what is out of focus, long blue streaks off anything bright, and the bars
export const dofFS = `varying vec2 v; uniform sampler2D a,dep; uniform vec2 px; uniform float uFoc,uAp; float dist(vec2 p){ float z=textureLod(dep,p,0.).r*2.-1.; return 9000./(9000.5-z*8999.5); } float coc(float d){ return clamp(abs(d-uFoc)/max(d,.5)*uAp*(d<uFoc?1.7:.40*smoothstep(uFoc*2.,uFoc*30.,d)),0.,1.); }
void main(){ float d0=dist(v), c0=coc(d0); vec4 s=texture2D(a,v); vec3 col=s.rgb; float w=1.; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283; for(int i=1;i<22;i++){ float f=float(i), r=sqrt(f/22.), an=f*2.39996+j; vec2 o=vec2(cos(an)*.78,sin(an))*r; float d=dist(v+o*px*9.); float c=coc(d); c=d>d0?min(c,c0):c; float k=smoothstep(r*.86-.06,r*.86+.10,c); vec3 q=texture2D(a,v+o*px*9.).rgb; q=min(q,vec3(24.)); if(!(q.r+q.g+q.b<5e4)) k=0.; col+=q*k; w+=k; } gl_FragColor=vec4(col/w,s.a); }`;
export const streakFS = `varying vec2 v; uniform sampler2D a; uniform float px; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-14;i<=14;i++){ float f=float(i), k=exp(-abs(f)*.17); vec3 q=texture2D(a,v+vec2(f*px,0.)).rgb; float l=max(q.r,max(q.g,q.b)); c+=q*smoothstep(.55,2.4,l)*k; w+=k; } gl_FragColor=vec4(c/w,1.); }`;
// sky whales and flocks
export const rayVS = `${HEAD}attribute vec4 iA; attribute vec4 iB; varying vec3 vP,vN; varying vec2 vQ; vec3 body(vec2 q,float ph){ float w=min(abs(q.x),1.), t=q.y*.5+.5; float le=-.62+.95*pow(w,1.45), ch=1.04*pow(1.-w,.72)*(1.-.30*sin(w*3.14))+.012; float fl=sin(uTime*.95+ph-w*1.5); float th=sin(3.14159*min(t*1.02,1.)); float y=.17*th*exp(-w*w*20.)+.03*th*(1.-w)+fl*w*w*.36+.05*w; return vec3(q.x*1.02,y,le+t*ch); }
void main(){ vec2 q=position.xy; vec3 p=body(q,iA.w), a=body(q+vec2(.02,0.),iA.w), b=body(q+vec2(0.,.02),iA.w); vec3 n=normalize(cross(b-p,a-p)); float tail=position.z; if(tail>0.){ p=vec3(q.x*.022*(1.-tail*.8),.02+sin(uTime*1.1+iA.w-tail*3.)*.10*tail,.40+tail*.9); n=vec3(0.,1.,0.);} float cs=cos(iB.y),sn=sin(iB.y); mat3 Rz=mat3(cs,sn,0.,-sn,cs,0.,0.,0.,1.); p=Rz*p; n=Rz*n; vP=iA.xyz+p*iB.x; vN=n; vQ=q; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const rayFS = `${HEAD}uniform vec3 uStone,uEmis; varying vec3 vP,vN; varying vec2 vQ; void main(){ vec3 rp=vP-cameraPosition,V=-normalize(rp),N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 c=mix(uStone,uAmb,.25)*(uSunC*smoothstep(-.2,.9,dot(N,uSun))*.9+uAmb); c+=skyBase(reflect(-V,N))*pow(1.-max(dot(N,V),0.),3.)*.4; float th=pow(max(dot(-V,uSun),0.),3.)*abs(vQ.x); c+=uSunC*th*.22; vec2 g=vec2(abs(vQ.x)*17.,(vQ.y*.5+.5)*3.); vec2 f=fract(g)-.5; float s=smoothstep(.20,.04,length(f*vec2(1.,.55)))*step(.9,floor(g.y)*step(floor(g.y),1.5))*smoothstep(1.,.15,abs(vQ.x)); c+=uEmis*s*(.5+.5*sin(uTime*1.4-abs(vQ.x)*7.))*.8; gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
export const birdVS = `${HEAD}attribute vec4 iR; uniform vec4 uFlock; uniform float uScat; varying float vL; varying vec3 vP; void main(){ float t=uTime*.55+iR.w*6.28; vec3 o=vec3(sin(t+iR.x*6.)*16.+iR.x*24.,sin(t*1.7+iR.y*9.)*5.+iR.y*9.,cos(t*.8+iR.z*7.)*16.+iR.z*26.)*(1.+uScat*1.6); vec3 v=normalize(vec3(cos(t+iR.x*6.)*8.,cos(t*1.7+iR.y*9.)*4.,-26.)); vec3 r=normalize(cross(v,vec3(0.,1.,0.))),u=cross(r,v); float f=sin(uTime*9.+iR.w*30.)*.7; float s=.9+iR.w*.5; vec3 p=r*position.x*cos(f)*s+u*(abs(position.x)*sin(f))*s+v*position.y*s; vP=uFlock.xyz+o+p; vL=f; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const birdFS = `${HEAD}varying float vL; varying vec3 vP; void main(){ vec3 rp=vP-cameraPosition; vec3 c=mix(vec3(1.),uHor,.4)*(uSunC*(.30+.25*vL)+uAmb*.8); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// the watchers' ring: thousands of hollow triangles strung round the planet
export const arcVS = `${HEAD}attribute vec4 iR; varying float vG; varying vec3 vD; varying vec3 vN; uniform vec3 uArc; void main(){ float a=iR.x; vec3 X=vec3(1.,0.,0.),Y=normalize(vec3(uArc.x,.80,-.62)); vec3 c=(X*cos(a)*1.25+Y*sin(a))*3600.; c.z-=700.; float r=uTime*.05*(iR.z-.5)+iR.y*6.28; float s=iR.w*74.; vec3 p=position; float cs=cos(r),sn=sin(r); p.xz=mat2(cs,-sn,sn,cs)*p.xz; float b=iR.y*.8-.4; p.xy=mat2(cos(b),-sin(b),sin(b),cos(b))*p.xy; vN=normal; vN.xz=mat2(cs,-sn,sn,cs)*vN.xz; vec3 P=cameraPosition+c+vec3(0.,(iR.z-.5)*70.,(iR.y-.5)*70.)+p*s; vD=P-cameraPosition; vG=iR.y; vec4 q=projectionMatrix*viewMatrix*vec4(P,1.); q.z=q.w*.99999; gl_Position=q; }`;
export const arcFS = `${HEAD}varying float vG; varying vec3 vD,vN; uniform vec3 uEmis; void main(){ vec3 d=normalize(vD); if(d.y<.0) discard; vec3 N=normalize(vN); float l=.5+.5*dot(N,uSun); vec3 b=skyBase(d); vec3 c=b*.55+uSunC*pow(l,3.)*.30+uHor*.12; float fl=pow(max(0.,sin(uTime*.35+vG*80.)),40.); c+=uEmis*fl*.8; c=mix(b,c,smoothstep(.02,.24,d.y)*.85); gl_FragColor=vec4(c,1.); }`;
export const beamFS = `${HEAD}varying vec3 vP,vN,vO; uniform vec3 uCol; uniform float uK; void main(){ vec3 V=normalize(cameraPosition-vP); float f=pow(abs(dot(normalize(vN),V)),1.6); float a=atan(vO.x,vO.z)*.1592; float n=tx(vec2(a*2.+vO.y*.6,vO.y*2.2-uTime*1.7)).r; n=.25+1.6*n*n+smoothstep(.62,.9,tx(vec2(a*3.-vO.y,vO.y*4.-uTime*3.)).g)*1.6; gl_FragColor=vec4(uCol*(f*n+pow(f,7.)*.8)*uK*smoothstep(.5,.2,vO.y),0.); }`;
export const liftFS = `${HEAD}varying vec3 vP,vN,vO; uniform vec3 uCol; void main(){ vec3 V=normalize(cameraPosition-vP); float f=abs(dot(normalize(vN),V)); f=f*f*(3.-2.*f); float a=atan(vO.x,vO.z)*.1592, y=vO.y+.5; float n=tx(vec2(a*2.+y*.7,y*1.1-uTime*.16)).r, m=tx(vec2(a*3.-y*.5,y*2.3-uTime*.3)).g; float k=smoothstep(.46,.80,n)*.8+smoothstep(.62,.9,m)*.5+.05; gl_FragColor=vec4(uCol*f*k*pow(max(1.-y,0.),1.2)*smoothstep(0.,.03,y)*smoothstep(8.,60.,length(cameraPosition-vP)),0.); }`;
export const beaconFS = `${HEAD}varying vec3 vP,vN,vO; uniform vec3 uCol; void main(){ vec3 V=normalize(cameraPosition-vP); float f=pow(abs(dot(normalize(vN),V)),2.); float y=vO.y+.5; gl_FragColor=vec4(uCol*f*pow(max(1.-y,0.),1.6)*(.55+.2*sin(uTime*1.6-y*30.)),0.); }`;
export const portalFS = `${HEAD}varying vec3 vP,vN,vO; uniform vec3 uN1,uN2,uN3; uniform float uK; void main(){ vec2 p=vO.xy; float w=tx(p*0.89990234375+vec2(uTime*.013,-uTime*.02)).r; float w2=tx(p*2.1+w*.3-uTime*.02).g; float y=clamp(p.y*.9+.45+(w-.5)*.5,0.,1.); vec3 c=mix(uN1,uN2,smoothstep(0.,.45,y)); c=mix(c,uN3,smoothstep(.4,1.,y)); c+=uN1*pow(w2,3.)*2.2; float st=step(.985,h21(floor(p*90.+floor(uTime*.4))))*.9; c+=st; float D=length(vP-cameraPosition); c=mix(c,skyBase(normalize(vP-cameraPosition)),1.-exp(-pow(D*uFog*.55,1.35))); gl_FragColor=vec4(c*uK,.88); }`;
export const trailVS = `attribute vec4 aT; varying vec4 vT; void main(){ vT=aT; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
export const trailFS = `varying vec4 vT; uniform vec3 uCol; void main(){ float e=1.-abs(vT.y); float a=vT.x*vT.x*vT.z; gl_FragColor=vec4(uCol*a*(e*e*.8+smoothstep(.75,1.,e)*1.3),0.); }`;

const Q = `varying vec2 v; uniform sampler2D a; `;
export const quadVS = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
export const downFS = `${Q}uniform vec2 px; uniform float first; vec3 S(vec2 o){ vec3 c=texture2D(a,v+o*px).rgb; if(first>.5){ if(!(c.r+c.g+c.b<4e4)) c=vec3(0.);  float l=max(c.r,max(c.g,c.b)); c*=clamp((l-.75)/1.6,0.,1.)*.9+.05; c=c/(1.+l*.05); } return c; }
void main(){ vec3 c=S(vec2(0.))*.125+(S(vec2(-1.,-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.,1.)))*.125+(S(vec2(-2.,0.))+S(vec2(2.,0.))+S(vec2(0.,-2.))+S(vec2(0.,2.)))*.0625+(S(vec2(-2.,-2.))+S(vec2(2.,-2.))+S(vec2(-2.,2.))+S(vec2(2.,2.)))*.03125; gl_FragColor=vec4(c,1.); }`;
export const upFS = `${Q}uniform sampler2D b; uniform vec2 px; uniform float k; void main(){ vec3 c=texture2D(a,v).rgb*4.; c+=(texture2D(a,v+px*vec2(1.,0.)).rgb+texture2D(a,v-px*vec2(1.,0.)).rgb+texture2D(a,v+px*vec2(0.,1.)).rgb+texture2D(a,v-px*vec2(0.,1.)).rgb)*2.; c+=texture2D(a,v+px).rgb+texture2D(a,v-px).rgb+texture2D(a,v+px*vec2(1.,-1.)).rgb+texture2D(a,v+px*vec2(-1.,1.)).rgb; gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*k,1.); }`;
export const raysFS = `${Q}uniform vec2 sun; uniform float k; void main(){ vec2 d=(sun-v)*.92/28.; vec2 p=v; float w=1.; vec3 c=vec3(0.); for(int i=0;i<28;i++){ p+=d; vec4 s=texture2D(a,p); if(!(s.r+s.g+s.b<5e4)) s=vec4(0.); float l=max(s.r,max(s.g,s.b)); c+=s.rgb*s.a*smoothstep(.55,2.2,l)*w/(1.+l*.25); w*=.955; } gl_FragColor=vec4(c/28.*k,1.); }`;
export const finalFS = `${Q}uniform sampler2D b,r; uniform vec2 res; uniform sampler2D st; uniform float uBl,uRad,uDark,uT,uFade,uExp,uCine,uBar,uVio; uniform vec3 uGr,uFlC; varying vec2 vv;
vec3 tone(vec3 x){ x*=.62; vec3 c=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return clamp(c,0.,1.); }
void main(){ vec2 c=v-.5; vec3 col; if(uRad>.004){ col=vec3(0.); float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); for(int i=0;i<12;i++){ float f=(float(i)+j)/12.*uRad*.11; vec2 q=.5+c*(1.-f); float e=uRad*.006*dot(c,c)*4.; col+=vec3(texture2D(a,q+c*e).r,texture2D(a,q).g,texture2D(a,q-c*e).b); } col/=12.; } else col=texture2D(a,v).rgb;
  vec3 bl=texture2D(b,v).rgb; if(!(col.r+col.g+col.b<5e4)) col=bl; col=mix(col,bl,.055)+bl*uBl+texture2D(r,v).rgb; if(uCine>.01) col+=(texture2D(st,v).rgb*vec3(.30,.55,1.25)*.85+max(bl-.35,0.)*vec3(.16,.05,.02))*uCine; col*=uExp; col=tone(col*mix(1.,1.06,uCine)); { float y=dot(col,vec3(.2126,.7152,.0722)); vec3 sp=mix(vec3(.955,1.0,1.05),vec3(1.035,1.0,.955),smoothstep(.10,.72,y)); col*=mix(sp,sp*sp*sp*mix(vec3(.93,1.0,1.03),vec3(1.02),smoothstep(0.,.4,y)),uCine); vec3 k=col*col*(3.-2.*col); col=mix(col,k,mix(.10,.40,uCine)); col+=vec3(.010,.013,.018)*uCine; } float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,mix(1.12,.12,uDark)); col*=mix(1.,.45,uDark*uDark); col=pow(col,1./(uGr*1.));
  float vg=dot(c*vec2(1.,.9),c*vec2(1.,.9)); col*=1.-vg*mix(.62,.95,uCine); col+=vec3(.30,.06,.62)*uVio*smoothstep(.10,.62,vg); col=mix(col,uFlC,uFade); col=pow(max(col,0.),vec3(1./2.2)); float n=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453); col+=(n-.5)*mix(.016,.040,uCine); if(uBar>.0005) col*=smoothstep(uBar-.0012,uBar,v.y)*smoothstep(uBar-.0012,uBar,1.-v.y); gl_FragColor=vec4(col,1.); }`;
