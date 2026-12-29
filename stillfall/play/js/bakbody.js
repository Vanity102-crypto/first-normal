// What the Bakunawa is made of (bak.js says where it is and what it does). Miles of body drawn as a few long lengths of it at a time: the neck with the head on its end,
// and the coils that rise out of the sea, each one a line of points the skin is wrapped round on the graphics card, so it can pour through its own curves.
// Hide of overlapping scales, a pale plated belly, a tall fin down its back, and down each side a row of marks: the moon in every one of its phases.
// The moon it has swallowed shows through from inside, wherever along it the moon has got to.
import * as THREE from './three.module.js';
import { HEAD, UNDER } from './shaders.js';
import { head as sculptHead, teeth, EYES, EYR, HINGE, OPEN0 } from './bakhead.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const NS = 8, NP = 96; // how many lengths of it at once, and how many points along each
// ---- the shared parts of the shaders
export const BU = `uniform vec4 uBk,uLump,uSea,uEcl; uniform vec3 uGlowC,uMoonL; uniform float uGhost,uMirror;
// uBk: x how bright its marks are, y how wet, z a flash of pain, w a pulse running down it. uLump: which length, where along it, how wide, how bright (the moon inside it)
// uSea: x the sea's level, y how deep the light goes, z 1 when the camera is under it. uEcl: x how dark it is, y the glow in the water
`;
const BF = `float HY=0.; // how high over the sea this bit is
vec3 EM=vec3(0.); // light of its own, which carries further through water than what it reflects
float bfade(vec3 rp){ float q=length(rp); return smoothstep(4.,16.,q); }
vec3 bumpH(vec3 N,vec3 P,float h,float k){ vec3 a=dFdx(P),b=dFdy(P),r=cross(b,N),t=cross(N,a); float d=dot(a,r); vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*t); if(abs(d)<1e-12) return N; float l=length(g), m=abs(d)*1.4; g*=min(1.,m/max(l*k,1e-9)); return normalize(abs(d)*N-g*k); }
// the same from how the height changes along two smooth coordinates, so it never steps from pixel to pixel
vec3 bumpQ(vec3 N,vec3 P,vec2 g,vec2 q,float k){ vec3 a=dFdx(P),b=dFdy(P),r=cross(b,N),t=cross(N,a); float d=dot(a,r); vec3 gr=sign(d)*(dot(g,dFdx(q))*r+dot(g,dFdy(q))*t); if(abs(d)<1e-12) return N; float l=length(gr), m=abs(d)*1.5; gr*=min(1.,m/max(l*k,1e-9)); return normalize(abs(d)*N-gr*k); }
// one scale over another. q: across and along, in scales. x: its height, y: how far to its edge, zw: which one
vec4 scl(vec2 q){ float r=floor(q.y), f=q.y-r; vec2 o=vec2(q.x+.5*mod(r-1.,2.),r-1.); float lx=fract(o.x)-.5, tip=.82*sqrt(max(1.-4.*lx*lx,0.)); float e=tip-f;
  if(e>0.) return vec4(.62+.38*(1.+f)*.55-lx*lx*1.3,e,floor(o.x),r-1.); float l2=fract(q.x+.5*mod(r,2.))-.5; return vec4((.62+.38*f*.55-l2*l2*1.3)-.55*smoothstep(.34,.0,-e),-e*.6,floor(q.x+.5*mod(r,2.)),r); }
// the light on wet hide: the moon, the sky, the edge of it against the light behind
vec3 hide(vec3 al,vec3 N,vec3 V,float gl,float ao,float irid){ float nl=dot(N,uSun), nv=max(dot(N,V),0.), iv=1.-nv; vec3 H=normalize(V+uSun); float nh=max(dot(N,H),0.);
  vec3 am=uAmb*(.55+.45*N.y)+mix(uHor,uMid,.5+.5*N.y)*.22; vec3 c=al*(uSunC*smoothstep(-.12,.9,nl)*1.05+am)*ao; vec3 R=reflect(-V,N); R.y=abs(R.y)+.02;
  float fr=.035+.965*iv*iv*iv*iv*iv; vec3 sk=skyBase(normalize(R)); vec3 ir=mix(vec3(.10,.55,.62),vec3(.50,.26,.78),.5+.5*sin(iv*5.+irid*6.28)); c+=ir*iv*iv*(uAmb*.9+uSunC*.10)*.42*ao;
  c+=sk*fr*.75*ao*gl+uSunC*(pow(nh,34.)*.30+pow(nh,240.)*2.0*smoothstep(.05,.45,nv))*gl*smoothstep(-.05,.25,nl)*ao;
  float bk=pow(max(dot(-V,uSun),0.),3.); c+=uSunC*pow(iv,3.6)*(.10+.9*bk)*ao*(.35+.65*gl);
  // with the moon gone it is the sea that lights it: cold from below, and a thin edge all round
  float up=exp(-max(HY,0.)*.0021), dn=smoothstep(.75,-.75,N.y); c+=uEcl.x*(vec3(.045,.15,.25)*(pow(iv,2.6)*.95+.02*gl)+al/(.6+2.2*dot(al,vec3(.33)))*vec3(.42,.98,1.35)*(.10+.90*dn)*mix(.20,1.,up)+vec3(.10,.34,.46)*pow(max(dot(N,normalize(V+vec3(0.,-.9,0.))),0.),22.)*gl*(.25+.75*up))*ao*.80; return c; }
// what is under the top of the sea, seen from over it, or from inside it
vec4 inSea(vec3 c,vec3 P,vec3 rp,vec3 V,float al){ float d=uSea.x-P.y; return vec4(c,al); }
`;
const TEXG = `uniform highp sampler2D uSp; vec4 sp(int i,int r){ return texelFetch(uSp,ivec2(clamp(i,0,${NP - 1}),r),0); }
void spine(float u,int s,out vec3 p,out float r,out vec3 T,out vec3 U,out float w){ float x=u*${(NP - 1).toFixed(1)}; int i=int(floor(min(x,${(NP - 1.001).toFixed(3)}))); float f=x-float(i); vec4 a=sp(i-1,s*2),b=sp(i,s*2),c=sp(i+1,s*2),d=sp(i+2,s*2);
  vec4 q=.5*((2.*b)+(-a+c)*f+(2.*a-5.*b+4.*c-d)*f*f+(-a+3.*b-3.*c+d)*f*f*f); p=q.xyz; r=max(q.w,0.); T=normalize(.5*((-a.xyz+c.xyz)+2.*(2.*a.xyz-5.*b.xyz+4.*c.xyz-d.xyz)*f+3.*(-a.xyz+3.*b.xyz-3.*c.xyz+d.xyz)*f*f)+1e-5);
  vec4 g=sp(i,s*2+1),h=sp(i+1,s*2+1); U=mix(g.xyz,h.xyz,f); U=normalize(U-T*dot(U,T)); w=mix(g.w,h.w,f); }
`;
const bodyVS = `${HEAD}${BU}${TEXG}attribute vec2 iS; varying vec3 vP,vN; varying vec4 vQ; varying vec2 vS;
void main(){ vec3 p,T,U; float r,w; int s=int(iS.x); spine(position.x,s,p,r,T,U,w); vec3 B=cross(T,U); float a=position.y; float c=cos(a), n=sin(a);
  // a deep oval, keeled along the back, flat along the belly
  float k=1.+.13*pow(max(c,0.),6.)-.10*pow(max(-c,0.),3.); vec2 e=vec2(n*.94,c*1.05)*k; vec3 N=normalize(B*n/.94+U*c/1.05); vP=p+(B*e.x+U*e.y)*r; vN=N; vQ=vec4(w,a,r,position.x); vS=iS; if(uMirror>.5) vP.y=2.*uSea.x-vP.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); if(r<.02) gl_Position=vec4(2.,2.,2.,1.); }`;
// the marks down its side: a disc for each day of the moon, from a thread to full and back again
const MARK = `float marks(float w,float a,out float hal){ float k=w/2.35, m=floor(k); vec2 q=vec2((fract(k)-.5)*2.35,(abs(a)-1.30)*1.0); float R=.27, d=length(q), ph=mod(m,14.)/14.; hal=exp(-max(d-R,0.)*4.5); float of=(ph<.5?ph*2.:(1.-ph)*2.)*2.05*R; float sd=length(q-vec2(ph<.5?of:-of,0.)); float disc=smoothstep(R,R-.05,d), cut=ph>.46&&ph<.54?0.:smoothstep(R,R-.05,sd);
  float rim=smoothstep(.05,.0,abs(d-R)); return clamp(disc*(1.-cut)+rim*.55,0.,1.); }
`;
const seen = `
  // under the water: seen down through it, or from inside it
  float dp=uSea.x-vP.y; if(uMirror>.5){ if(dp<0.) discard; }
  if(uGhost>.5){ if(dp<.0||uSea.z>.5) discard; float path=dp*(1.+min(.55/max(V.y,.10),4.)); vec3 k=vec3(.0060,.0026,.0021); vec3 t=exp(-path*k); float fr=pow(1.-clamp(V.y,0.,1.),4.); vec2 rq=vec2(vP.x,-vP.z)*.011; float rip=.75+.5*tx(rq+uTime*.02).r; col=col*t*rip+uWat.rgb*(uAmb*.4)*(1.-t)*.6; float a=(1.-fr)*max(t.g,t.b)*smoothstep(0.,14.,dp)*smoothstep(30.,260.,length(rp))*.92; gl_FragColor=vec4(fogged(col,rp,40.)*a,a); return; }
  if(dp>0.&&uSea.z>.5) col=underL(col,vP,N,al);
  gl_FragColor=vec4(clamp(fogged(col,rp,max(vP.y,0.)+30.)+(dp>0.&&uSea.z>.5?EM*exp(-length(rp)*vec3(.0026,.0010,.0008))*1.5:vec3(0.)),0.,60.),uMirror>.5?1.:0.);`;
const bodyFS = `${HEAD}${UNDER}${BU}${BF}${MARK}varying vec3 vP,vN; varying vec4 vQ; varying vec2 vS;
void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>bfade(rp)) discard; vec3 V=-rp/D, N=normalize(vN), N0=N; if(uMirror>.5) N.y=-N.y; float a=vQ.y, r=vQ.z, w=vQ.x;
  float NV=38., px=length(fwidth(vP))+.001; vec2 q=vec2(a/6.2831853*NV,w/(6.2831853/NV*.92)); float cell=6.2831853*r/NV, nr=smoothstep(.34,.07,px/cell)*smoothstep(.06,.46,abs(dot(N0,V))); vec4 s=scl(q); float id=fract(sin(dot(s.zw,vec2(12.98,78.23)))*43758.5);
  float be=smoothstep(2.05,2.35,abs(a)+(tx(vec2(w*.21,.3)).r-.5)*.25); // the belly
  float pw=w*2.6, pf=fract(pw), ph=pf*.8+.25*smoothstep(1.,.9,pf)-.9*smoothstep(.14,.0,pf); // its plates
  vec4 g1=tx(vec2(a*1.1,w*.9)), g2=tx(vP.xz*.021+vP.y*.017), g3=tx(vP.zy*.083+vP.x*.05), g4=tx(q*.43);
  float h=mix(s.x+.06*g3.r,ph*.8,be); vec3 al=mix(vec3(.016,.030,.044),vec3(.050,.082,.092),id*.75+g1.r*.35); al=mix(al,al*vec3(.55,.75,1.1),smoothstep(.9,.1,abs(a))); // darker along the back
  al*=mix(1.,mix(.22,1.,smoothstep(.0,.16,s.y))*(.78+.5*g4.r),nr*(1.-be)); al=mix(al,vec3(.24,.28,.30)*(.55+.35*g1.g+.3*g4.g)*mix(1.,mix(.35,1.,smoothstep(.0,.14,pf)),smoothstep(.5,.1,px/(r*.4))),be*.9);
  // growths on it, where it has lain on the sea bed for an age
  float ba=smoothstep(.70,.86,g1.b*.6+g2.g*.5)*(1.-be); al=mix(al,vec3(.17,.20,.18)*(.4+g3.g),ba*.5);
  HY=vP.y-uSea.x; vec2 sk=vec2(a,w)*r; // metres over the skin, round it and along it
  // each belly plate is a slab: rounded across, split into shields, worn smooth in the middle and dirty in the joints
  float ab=3.14159-abs(a), fine=smoothstep(2.6,.4,px), wob=(tx(vec2(a*.9,w*.31)).g-.5)*.10; float jn=smoothstep(.0,.11,pf)*smoothstep(1.,.95,pf), js=mix(1.,smoothstep(.0,.05,abs(ab-.52-wob)),.55)*mix(1.,smoothstep(.0,.03,abs(ab-.86-wob*.6)),.35);
  vec4 g6=tx(sk*.0127+.3), g7=tx(vec2(sk.x*.011,sk.y*.047)), g8=tx(sk*.061); al*=mix(1.,(.30+.70*jn)*(.45+.55*js)*(.45+.75*g6.r+.45*(g7.g-.4))*(.72+.5*g8.b),be); al=mix(al,al*vec3(.62,.80,.74),be*smoothstep(.45,.75,g6.g));
  // old wounds: long pale scars, closed over, with a dark lip
  float sc1=abs(tx(vec2(sk.x*.0031+sk.y*.0021,sk.y*.0007)).r-.5), sc=smoothstep(.022,.004,sc1)*smoothstep(.50,.66,g6.b+.12)*fine; al=mix(al,vec3(.22,.21,.22),sc*.55); al*=1.-smoothstep(.040,.022,sc1)*smoothstep(.018,.026,sc1)*smoothstep(.50,.66,g6.b+.12)*.55;
  { vec2 e=vec2(.05,0.); vec2 hg=vec2(scl(q+e.xy).x-scl(q-e.xy).x,scl(q+e.yx).x-scl(q-e.yx).x)*10.; hg=clamp(hg,-3.,3.)*(1.-be)*nr; N=bumpQ(N,vP,hg*cell*.34,q,1.); float bq=be*smoothstep(.5,.1,px/(r*.4)); vec2 gb=vec2(0.,(pf<.16?9.*(1.-pf/.16):0.)-3.2*(pf-.45)-(pf>.86?6.*(pf-.86)/.14:0.))*bq; N=bumpQ(N,vP,gb*r*.030,vec2(a,pw),1.); { vec2 c3=sk*.0127, eg=vec2(.012,0.); vec2 lu=vec2(tx(c3+eg.xy).g-tx(c3-eg.xy).g,tx(c3+eg.yx).g-tx(c3-eg.yx).g)/.024; N=bumpQ(N,vP,lu*3.6*bq,c3,1.); } }
  // barnacles and worm shells, in crusts where it has lain longest. Each is a little cone with a dark mouth
  float bar=0.; { float crust=smoothstep(.52,.70,g6.a*.55+g1.b*.45+.10*smoothstep(.5,1.4,abs(a))); for(int k=0;k<2;k++){ float cs=k<1?.085:.21; vec2 z=sk*cs+float(k)*7.3, c0=floor(z), f=fract(z)-.5; vec2 hh=fract(sin(vec2(dot(c0,vec2(127.1,311.7)),dot(c0,vec2(269.5,183.3))))*43758.5); float sz=.18+.30*hh.x; vec2 o=f-(hh.yx-.5)*(1.-2.*sz)*.9; float d=length(o)/sz, on=step(1.-crust*.95,hh.y)*smoothstep(.55,.12,px*cs)*step(d,1.); if(on>0.){ float rib=.8+.2*sin(atan(o.y,o.x)*9.); float hole=smoothstep(.34,.22,d); al=mix(al,mix(vec3(.30,.31,.27)*rib,vec3(.018),hole)*(.55+.6*smoothstep(1.,.5,d)),on*.92); N=bumpQ(N,vP,-o/max(length(o),.01)*on*(d>.3?1.:-1.2)*.55/cs,z,1.); bar=max(bar,on); } } al*=1.-crust*.28*(1.-bar); }
  { vec2 c2=vec2(a,w)*r*.034; float e=.012; vec2 hg=vec2(tx(c2+vec2(e,0.)).r-tx(c2-vec2(e,0.)).r,tx(c2+vec2(0.,e)).r-tx(c2-vec2(0.,e)).r)/(2.*e); N=bumpQ(N,vP,hg*(.5+1.2*ba)*(1.-be*.6),c2,smoothstep(3.2,.5,px)); } // wear and growths, small ones, gone before they can shimmer
  if(dot(N,V)<0.&&dot(N0,V)>0.) N=normalize(N-V*dot(N,V)*1.05);
  N=normalize(mix(N0*(dot(N0,V)<0.?-1.:1.),N,smoothstep(.0,.30,abs(dot(N0,V))))); if(uMirror>.5) N.y=abs(N.y);
  float ao=mix(1.,.55+.45*smoothstep(.0,.3,s.y),nr*(1.-be)); float wet=clamp(vS.y,0.,1.)*smoothstep(.30,.62,tx(vec2(sk.x*.0083,vP.y*.0013)).r+.12); vec3 col=hide(al,N,V,mix(.75,.50,be)*(1.-ba*.6)*(1.-bar*.8)+wet*.55,ao,id*.3+w*.02);
  // water running off it, for a while after it comes up
  float run=vS.y; if(run>.01&&dp0(vP.y)>0.){ vec2 f=vec2(w*2.3+a*1.7,vP.y*.0011+uTime*.16); float st=smoothstep(.60,.90,tx(f*vec2(1.9,.9)).r*.6+tx(f*vec2(6.1,1.7)+.3).g*.45); col=mix(col,(uSunC*(.16+.4*max(dot(N0,uSun),0.))+uAmb*.9)*.8,st*run*.30*(1.-nr*.35)); }
  float hal, m=marks(w,a,hal), pu=.65+.35*sin(w*.55-uTime*1.7); pu+=uBk.w*2.2*exp(-pow((fract(w*.012-uTime*.5)-.5)*9.,2.)); vec3 gc=uGlowC*uBk.x*pu; EM=gc*(m*(.35+.75*smoothstep(-.05,.3,s.y))*(.7+.6*g4.b)+hal*hal*.09*(1.-be)); col+=EM;
  // the moon inside it, lighting it from within: strongest where the hide is thinnest, between the scales
  if(uLump.w>.001&&abs(uLump.x-vS.x)<.5){ float e=(w-uLump.y)/uLump.z, k=exp(-e*e); float thin=mix(.16+1.7*smoothstep(.20,.0,s.y)*nr+.35*(1.-nr),.9+.8*smoothstep(.16,.0,pf),be); col+=uMoonL*uLump.w*k*thin*(.55+.45*max(dot(N0,V),0.))*(.8+.4*g1.r); }
  col+=vec3(1.,.5,.25)*uBk.z*(.12+.6*pow(1.-max(dot(N,V),0.),2.));
${seen} }`.replace('void main(){ vec3 rp', 'float dp0(float y){ return y-uSea.x; }\nvoid main(){ vec3 rp');
// ---- the fin down its back, and the small ones either side: skin stretched on rays
const finVS = `${HEAD}${BU}${TEXG}attribute vec2 iS; attribute float aW; varying vec3 vP,vN; varying vec4 vQ; varying vec2 vS;
void main(){ vec3 p,T,U; float r,w; int s=int(iS.x); spine(position.x,s,p,r,T,U,w); vec3 B=cross(T,U); float h=position.y; float ray=w*3.4, sc=abs(sin(ray*3.14159)); // rays, and the skin sagging between them
  float H=(aW<.5?.62*(.72+.28*sin(w*.37)):.26)*(1.-.30*pow(sc,1.5)*h); float sw=(sin(w*1.1-uTime*1.5)*.5+sin(w*.43-uTime*.8))*.16*h*h; float an=aW<.5?sw:(aW<1.5?1.9:-1.9)+sw*.8; vec3 dr=U*cos(an)+B*sin(an); float R0=aW<.5?1.08:.93;
  vP=p+dr*r*(R0+h*H)-T*h*h*r*.42*(aW<.5?1.:.8); vN=normalize(cross(T,dr)); vQ=vec4(w,h,r,sc); vS=vec2(iS.x,aW); if(uMirror>.5) vP.y=2.*uSea.x-vP.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); if(r<.02) gl_Position=vec4(2.,2.,2.,1.); }`;
const finFS = `${HEAD}${UNDER}${BU}${BF}varying vec3 vP,vN; varying vec4 vQ; varying vec2 vS;
void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D, N=normalize(vN); if(dot(N,V)<0.) N=-N; float h=vQ.y, ray=smoothstep(.34,.05,vQ.w); vec4 g=tx(vec2(vQ.x*.9,h*.7)), g5=tx(vec2(vQ.x*3.7,h*.35)); float vein=smoothstep(.10,.02,abs(fract(vQ.x*17.+h*(g5.r-.5)*1.5)-.5))*(1.-h*.5);
  float tear=g5.r*.6+g.b*.25+h*h*.36; if(tear>.80&&ray<.3) discard; ray=max(ray,vein*.45); vec3 al=mix(vec3(.030,.050,.085),vec3(.10,.12,.15),ray); al=mix(al,vec3(.10,.045,.12),h*.5*(1.-ray));
  vec3 col=hide(al,N,V,.55,1.,h*.4); float th=(1.-ray*.8)*(.35+.65*h); float bk=max(dot(-V,uSun),0.); col+=vec3(.13,.24,.42)*uSunC*(pow(bk,4.)*.55+.02)*th*(.35+.9*g.g)*(.6+.8*g5.g); // light comes through the skin of it
  EM=uGlowC*uBk.x*(smoothstep(.90,1.,h)*.55+ray*smoothstep(.2,1.,h)*.28); col+=EM; if(uLump.w>.001&&abs(uLump.x-vS.x)<.5){ float e=(vQ.x-uLump.y)/uLump.z/1.25; col+=uMoonL*uLump.w*exp(-e*e)*.30*(1.-h); }
${seen} }`;
// ---- the head
const HV = `attribute vec4 aH; uniform mat4 uHm; uniform vec4 uJaw; // uJaw: x how far open, y a snarl, z the throat's swell
vec3 rx(vec3 p,float a){ vec3 o=vec3(${HINGE.map((v) => v.toFixed(2)).join(',')}); p-=o; float c=cos(a),s=sin(a); return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+o; } vec3 rn(vec3 n,float a){ float c=cos(a),s=sin(a); return vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c); }
`;
const headVS = `${HEAD}${BU}${HV}varying vec3 vP,vN,vL; varying vec4 vH; void main(){ float a=(uJaw.x-${OPEN0.toFixed(3)})*aH.x; vec3 p=rx(position,a), n=rn(normal,a); // the throat swells as something goes down it
  float t=exp(-pow((p.z+34.)/14.,2.))*uJaw.z; p.xy+=normalize(vec2(p.x,p.y-4.)+1e-4)*t*7.; vL=position; vec4 q=uHm*vec4(p,1.); vP=q.xyz; vN=normalize(mat3(uHm)*n); vH=aH; if(uMirror>.5) vP.y=2.*uSea.x-vP.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const headFS = `${HEAD}${UNDER}${BU}${BF}uniform vec4 uMouth; uniform mat4 uHm; uniform vec4 uJaw; varying vec3 vP,vN,vL; varying vec4 vH; // uMouth: the moon in its mouth: where in the head (y, z), how big, how bright
void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>bfade(rp)) discard; vec3 V=-rp/D, N=normalize(vN), N0=N; if(uMirror>.5) N.y=-N.y; if(dot(N,V)<-.2) N=-N; float S=length(uHm[0].xyz), gum=smoothstep(.35,.65,vH.z), hor=smoothstep(.35,.65,vH.w); vec3 L=vL; float oy=dot(N0,uHm[1].xyz)/S*(vH.x>.5?-1.:1.); // the roof and the floor of the mouth are not hide
  float pal=smoothstep(-.05,-.45,oy)*smoothstep(1.5,-1.5,abs(L.x)-(vH.x>.5?12.:mix(14.,8.,smoothstep(0.,50.,L.z))))*smoothstep(-24.,-16.,L.z)*smoothstep(7.,3.,vH.x>.5?-L.y-9.:L.y)*(1.-hor); gum=max(gum,pal);
  float an=atan(L.x,L.y-2.-L.z*.02), al0=1.; float wz=L.z*.055; vec2 q=vec2(an/6.2831853*38.,-wz/(6.2831853/38.*.92)*mix(1.15,1.7,smoothstep(0.,55.,L.z))); vec4 s=scl(q); float id=fract(sin(dot(s.zw,vec2(12.98,78.23)))*43758.5), px=length(fwidth(L))+.0001, nr=smoothstep(1.3,.3,px);
  vec4 g1=tx(L.xz*.021+L.y*.013), g2=tx(L.zy*.061+L.x*.03), g3=tx(L.xy*.23+L.z*.19); vec3 al=mix(vec3(.018,.032,.046),vec3(.056,.088,.096),id*.7+g1.r*.4); al*=mix(1.,mix(.25,1.,smoothstep(0.,.16,s.y)),nr*.85); float und=smoothstep(.2,-.75,normalize(vec3(L.x,L.y+4.,0.)).y)*step(L.y,2.); al=mix(al,vec3(.27,.31,.32)*(.6+.5*g1.g),und*.75);
  vec3 ho=mix(vec3(.10,.095,.085),vec3(.52,.49,.42),smoothstep(.25,.8,g2.r*.4+length(L.xy-vec2(0.,8.))*.012))*(.65+.5*tx(vec2(atan(L.x,L.y)*.6,length(L)*.02)).g); vec3 gu=mix(vec3(.20,.035,.050),vec3(.34,.08,.09),g2.g)*(.7+.4*g3.r); gu*=mix(1.,.55+.6*smoothstep(-.6,.7,sin(L.z*1.25+abs(L.x)*.55+g2.r*1.5)),pal); al=mix(mix(al,ho,hor),gu,gum);
  float h=mix(mix(g2.r*.6+g3.r*.14,g2.g*.35+tx(vec2(an*2.,length(L)*.06)).r*.6,hor),g2.r*.9+g3.r*.25+pal*.9*sin(L.z*1.25+abs(L.x)*.55+g2.r*1.5),gum); { vec2 e=vec2(.05,0.); vec2 hg=clamp(vec2(scl(q+e.xy).x-scl(q-e.xy).x,scl(q+e.yx).x-scl(q-e.yx).x)*10.,-3.,3.)*nr*(1.-hor)*(1.-gum); N=bumpQ(N,vP,hg*S*.62,q,1.); N=bumpH(N,vP,h*S*.55,nr*.8); } if(dot(N,V)<0.&&dot(N0,V)>0.) N=normalize(N-V*dot(N,V)*1.05);
  float ao=vH.y*mix(1.,.62+.38*smoothstep(0.,.3,s.y),nr*(1.-hor)*(1.-gum)); vec3 col=hide(al,N,V,mix(mix(.8,.55,hor),1.2,gum),ao*ao,id*.25);
  // small lights along the lips and the brow, the same as down its sides
  { float k=(L.z-3.)/7.2, m=floor(k+.5); float zc=m*7.2+3., yc=5.6-zc*.012+(zc<8.?(8.-zc)*.05:0.); float d=length(vec2(L.z-zc,(L.y-yc)*1.25)), sz=1.25-.018*zc; float on=step(-.5,m)*step(m,6.5)*step(5.,abs(L.x))*(1.-gum)*(1.-hor); col+=uGlowC*uBk.x*on*(smoothstep(sz,sz*.55,d)*1.3+exp(-max(d-sz,0.)*1.6)*.12); }
  // light from the moon in its mouth, on everything in there, and through the skin of the cheeks and throat
  if(uMouth.w>.001){ vec3 mq=vec3(0.,uMouth.x,uMouth.y)-L; float ml=length(mq); vec3 Ld=normalize(mat3(uHm)*mq); float fa=1./(1.+pow(max(ml-uMouth.z,0.)/11.,2.)); float nl=max(dot(N,Ld),0.); col+=al*uMoonL*uMouth.w*fa*(nl*4.+.7)*mix(.35,1.6,gum)*step(-.5,dot(N0,Ld)); float th=exp(-max(ml-uMouth.z,0.)*.13)*(1.-hor)*(1.-gum); col+=uMoonL*vec3(1.,.62,.42)*uMouth.w*th*(.10+.55*smoothstep(.2,.0,s.y)*nr)*(.5+.5*max(dot(N0,V),0.)); }
  col+=vec3(1.,.5,.25)*uBk.z*(.10+.5*pow(1.-max(dot(N,V),0.),2.));
${seen} }`;
// teeth: long, a little clear, brighter with the moon behind them
const toothVS = `${HEAD}${BU}${HV}attribute vec4 iT,iU; varying vec3 vP,vN,vL; varying float vT; void main(){ vec3 p=position; float t=p.y; vT=t; float b=t*t; p.xz*=iU.x; p.y*=iT.w; p.z-=b*iU.z*iT.w; p.x+=b*iU.y*iT.w*.35; vec3 n=normal; if(iU.w<.5){ p.y=-p.y; n.y=-n.y; } p+=iT.xyz; float a=uJaw.x*iU.w; p=rx(p,a); n=rn(n,a); vL=p; vec4 q=uHm*vec4(p,1.); vP=q.xyz; vN=normalize(mat3(uHm)*n); if(uMirror>.5) vP.y=2.*uSea.x-vP.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const toothFS = `${HEAD}${UNDER}${BU}${BF}uniform vec4 uMouth; varying vec3 vP,vN,vL; varying float vT; void main(){ vec3 rp=vP-cameraPosition; vec3 V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 al=mix(vec3(.42,.36,.27),vec3(.80,.80,.74),smoothstep(.05,.6,vT))*(.75+.4*tx(vec2(atan(N.x,N.z)*.5,vT*.6)).r); vec3 col=hide(al*.8,N,V,1.1,smoothstep(-.1,.25,vT)*.6+.4,.0);
  if(uMouth.w>.001){ float ml=length(vec3(0.,uMouth.x,uMouth.y)-vL); col+=al*uMoonL*uMouth.w*(.30+1.1*vT*pow(1.-max(dot(N,V),0.),1.5))/(1.+pow(max(ml-uMouth.z,0.)/12.,2.))*2.2; }
${seen} }`;
// the eyes. Each is an eclipse: a black disc with a thin burning ring round it, and it follows you
const eyeVS = `${HEAD}${BU}${HV}varying vec3 vP,vN,vL; void main(){ vL=normalize(position); vec4 q=uHm*modelMatrix*vec4(position,1.); vP=q.xyz; vN=normalize(mat3(uHm)*mat3(modelMatrix)*normal); if(uMirror>.5) vP.y=2.*uSea.x-vP.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`.replace('attribute vec4 aH;', '');
const eyeFS = `${HEAD}${UNDER}${BU}${BF}uniform vec4 uLook; uniform vec3 uEyeC; varying vec3 vP,vN,vL; // uLook: which way it looks (in the eye's own frame), how lit it is
void main(){ vec3 rp=vP-cameraPosition; vec3 V=-normalize(rp), N=normalize(vN); float c=dot(vL,normalize(uLook.xyz)), a=acos(clamp(c,-1.,1.)); vec4 g=tx(vec2(atan(vL.x,vL.y)*1.5,a*.7+uTime*.01)); vec3 al=vec3(.012,.014,.02); vec3 col=hide(al,N,V,2.2,1.,0.);
  float R=.40, co=exp(-max(a-R,0.)*mix(7.,3.4,g.r))*smoothstep(R-.03,R+.015,a), ri=smoothstep(.05,.0,abs(a-R-.02)); float ray=pow(.5+.5*sin(atan(vL.x,vL.y)*23.+g.g*7.),3.); col+=uEyeC*uLook.w*(ri*3.2+co*(.55+1.1*ray*g.r)); col*=mix(1.,.0,smoothstep(R,R-.04,a)*.85);
${seen} }`;
// the frills behind the jaw, like gills turned inside out, and the feelers off its lips
const frillVS = `${HEAD}${BU}${HV}attribute vec4 iF; varying vec3 vP,vN; varying vec3 vQ; vec3 fr(vec2 u){ float s=sign(iF.x), row=abs(iF.x)-1., an=mix(iF.y,iF.z,u.y), l=iF.w*(.70+.30*sin(u.y*3.1416))*(1.-.16*pow(abs(sin(u.y*28.27)),1.4)*u.x); float br=sin(uTime*.55-row*.5)*.5+.5; float op=.55+row*.16+br*.14+uJaw.y*.35; float wv=sin(u.y*9.-uTime*1.9+row)*u.x*u.x*2.6+sin(u.x*3.-uTime*1.2+u.y*4.)*u.x*1.2;
  vec3 b=vec3(sin(an)*17.5,3.+cos(an)*15.,-27.-row*5.5), o=normalize(vec3(sin(an),cos(an),0.)); vec3 p=b+o*(u.x*l*sin(op))+vec3(0.,0.,-1.)*(u.x*l*cos(op))+o*wv+vec3(0.,-1.,0.)*u.x*u.x*4.; p.x*=s; return p; }
void main(){ vec2 u=position.xy; vec3 p=fr(u), a=fr(u+vec2(.02,0.))-p, b=fr(u+vec2(0.,.02))-p; vQ=vec3(u,abs(iF.x)); vec4 q=uHm*vec4(p,1.); vP=q.xyz; vN=normalize(mat3(uHm)*cross(a,b)); if(uMirror>.5) vP.y=2.*uSea.x-vP.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`.replace('attribute vec4 aH;', '');
const frillFS = `${HEAD}${UNDER}${BU}${BF}varying vec3 vP,vN,vQ; void main(){ vec3 rp=vP-cameraPosition; vec3 V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; float ray=smoothstep(.30,.04,abs(sin(vQ.y*28.27))), h=vQ.x; vec4 g=tx(vec2(vQ.y*2.+vQ.z*.3,h*.8)); if(g.r*.55+g.b*.35+h*.24>.68&&ray<.4&&h>.35) discard;
  vec3 al=mix(mix(vec3(.10,.022,.050),vec3(.030,.035,.085),h),vec3(.09,.10,.12),ray*.8); vec3 col=hide(al,N,V,.6,.55+.45*h,h*.5); float bk=max(dot(-V,uSun),0.); col+=mix(vec3(.55,.12,.16),vec3(.20,.26,.55),h)*uSunC*(pow(bk,3.)*.9+.06)*(1.-ray*.8)*(.5+.6*g.g); col+=uGlowC*uBk.x*(smoothstep(.9,1.,h)*.7+ray*h*h*.35)+uMoonL*vec3(1.,.5,.4)*uLump.w*.05*(1.-h);
${seen} }`;
const barbVS = `${HEAD}${BU}${HV}attribute vec4 iB; varying vec3 vP,vN; varying vec3 vQ; vec3 bc(float t){ float s=iB.x, k=iB.y, L=iB.z; vec3 p=k<.5?vec3(8.6*s,2.2,52.):vec3(4.6*s,-9.,48.); float ph=iB.w; p+=vec3(s*(t*L*.42+sin(t*2.6)*6.),-t*t*L*.22+sin(t*5.-uTime*.9+ph)*t*L*.10,-t*L*.80); p.x+=sin(t*6.5-uTime*1.15+ph)*t*L*.09; return k<.5?p:rx(p,uJaw.x); }
void main(){ float t=position.x; vec3 c=bc(t), d=normalize(bc(t+.01)-c), u=normalize(cross(d,vec3(0.,1.,.01))), v=cross(u,d); float r=(iB.y<.5?1.35:.95)*(1.-t*.88); vec3 n=u*cos(position.y)+v*sin(position.y); vQ=vec3(t,position.y,0.); vec4 q=uHm*vec4(c+n*r,1.); vP=q.xyz; vN=normalize(mat3(uHm)*n); if(uMirror>.5) vP.y=2.*uSea.x-vP.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`.replace('attribute vec4 aH;', '');
const barbFS = `${HEAD}${UNDER}${BU}${BF}varying vec3 vP,vN,vQ; void main(){ vec3 rp=vP-cameraPosition; vec3 V=-normalize(rp), N=normalize(vN); vec3 al=mix(vec3(.05,.075,.085),vec3(.16,.05,.09),vQ.x); vec3 col=hide(al,N,V,.9,1.,vQ.x); col+=uGlowC*uBk.x*(smoothstep(.93,1.,vQ.x)*3.+smoothstep(.8,1.,sin(vQ.x*60.-uTime*2.))*.25);
${seen} }`;

// its head, sculpted in a worker. Asked for as soon as the game has nothing else to do (view.js warmRest), because on a busy computer it can take half a minute, and nobody should ever see a neck without one
let made = null; export function headFor(Q) { const h = [1.5, 1.05, 0.85][Q] ?? 1.05; return (made ||= new Promise((y) => { const here = () => y(sculptHead(h)); try { const w = new Worker(new URL('./bakhead.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => { w.terminate(); y(data); }; w.onerror = () => { w.terminate(); here(); }; w.postMessage(h); } catch { here(); } })); }
export class BakBody {
  constructor(V, put) {
    const U = V.U, v = (value) => ({ value }), mat = V.mat; this.V = V;
    this.sp = new Float32Array(NP * NS * 2 * 4); this.tex = new THREE.DataTexture(this.sp, NP, NS * 2, THREE.RGBAFormat, THREE.FloatType); this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    const S = this.S = { uSp: v(this.tex), uBk: v(new V4(1, 1, 0, 0)), uLump: v(new V4(0, 0, 1, 0)), uSea: v(new V4(0, 100, 0, 0)), uEcl: v(new V4(0, 0, 0, 0)), uGlowC: v(new V3(0.45, 0.85, 1.0)), uMoonL: v(new V3(1.6, 1.35, 0.95)), uHm: v(new THREE.Matrix4()), uJaw: v(new V4(0, 0, 0, 0)), uMouth: v(new V4(-4, 10, 12, 0)), uEyeC: v(new V3(1.0, 0.72, 0.34)) };
    this.solid = []; this.ghost = []; this.group = [];
    // the same thing drawn up to three ways: as it stands, as it shows through the top of the water, and upside down for the water to reflect
    const add = (geo, vs, fs, own = {}, o = {}, gh = true, mir = true) => { const mk = (g, m) => { const x = new THREE.Mesh(geo, mat(vs, fs, { side: THREE.DoubleSide, ...o, ...(g ? { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } : {}) }, { ...S, ...own, uGhost: v(g), uMirror: v(m) })); put(x, g ? 10 : 1); x.visible = false; if (m) x.layers.set(5); return x; }; const l = [mk(0, 0)]; if (gh) l.push(mk(1, 0)); if (mir) l.push(mk(0, 1)); l.g = !!gh; this.group.push(l); return l; };
    // the skin
    const strip = (n, m, f) => { const P = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) P.push(...f(i / n, j / m)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } return [P, I]; };
    const inst = (P, I, extra) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (extra) g.setAttribute('aW', new THREE.Float32BufferAttribute(extra, 1)); g.setIndex(I); g.setAttribute('iS', this.iS); return g; };
    this.iS = new THREE.InstancedBufferAttribute(new Float32Array(NS * 2), 2).setUsage(THREE.DynamicDrawUsage); this.geos = [];
    { const [P, I] = strip([130, 200, 260][V.q], [30, 44, 56][V.q], (u, w) => [u, (w * 2 - 1) * Math.PI, 0]); const g = inst(P, I); this.geos.push(g); this.body = add(g, bodyVS, bodyFS); }
    { const P = [], I = [], W = []; for (const k of [0, 1, 2]) { const [p, q] = strip([220, 340, 420][V.q], [3, 4, 5][V.q], (u, w) => [u, w, 0]), b = P.length / 3; P.push(...p); for (const i of q) I.push(i + b); for (let i = 0; i < p.length / 3; i++) W.push(k); } const g = inst(P, I, W); this.geos.push(g); this.fin = add(g, finVS, finFS); }
    // the head comes when it is sculpted
    this.headG = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['aH', 4]]) this.headG.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), n)); this.head = add(this.headG, headVS, headFS);
    { const T = teeth(), g = new THREE.InstancedBufferGeometry(), c = new THREE.ConeGeometry(1, 1, 9, 6, true).translate(0, 0.5, 0); g.setAttribute('position', c.attributes.position); g.setAttribute('normal', c.attributes.normal); g.setIndex(c.index); g.setAttribute('iT', new THREE.InstancedBufferAttribute(Float32Array.from(T.flatMap((t) => [t[0], t[1], t[2], t[3]])), 4)); g.setAttribute('iU', new THREE.InstancedBufferAttribute(Float32Array.from(T.flatMap((t) => [t[4], t[5], t[6], t[7]])), 4)); g.instanceCount = T.length; this.teeth = add(g, toothVS.replace('attribute vec4 aH;', ''), toothFS); }
    this.eyes = EYES.map((e) => { const l = add(new THREE.SphereGeometry(EYR, 32, 24), eyeVS, eyeFS, { uLook: v(new V4(0, 0, 1, 1)) }, {}, false); l.forEach((m) => { m.position.set(...e); m.updateMatrix(); }); l.at = new V3(...e); return l; });
    { const [P, I] = strip(16, 48, (u, w) => [u, w, 0]), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const F = []; for (const s of [1, -1]) for (let r = 0; r < 3; r++) F.push(s * (1 + r), 0.62 + r * 0.05, 2.62 - r * 0.08, 34 + r * 7); g.setAttribute('iF', new THREE.InstancedBufferAttribute(Float32Array.from(F), 4)); g.instanceCount = 6; this.frill = add(g, frillVS, frillFS); }
    { const [P, I] = strip(60, 7, (u, w) => [u, w * TAU, 0]), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.setAttribute('iB', new THREE.InstancedBufferAttribute(Float32Array.from([1, 0, 150, 0, -1, 0, 142, 1.7, 1, 1, 78, 3.1, -1, 1, 84, 4.4]), 4)); g.instanceCount = 4; this.barb = add(g, barbVS, barbFS); }
    this.ready = false; this.headOn = false; this.strips = Array.from({ length: NS }, () => ({ on: false, wet: 0 }));
  }
  // sculpt the head, off to one side
  grow() {
    if (this.asked) return this.asked; const got = (g) => { this.headG.setAttribute('position', new THREE.BufferAttribute(g.P, 3)); this.headG.setAttribute('normal', new THREE.BufferAttribute(g.N, 3)); this.headG.setAttribute('aH', new THREE.BufferAttribute(g.A, 4)); this.headG.setIndex(new THREE.BufferAttribute(g.I, 1)); this.ready = true; };
    return (this.asked = headFor(this.V.q).then(got));
  }
  // lay one length of it. P: NP points [x, y, s, r]. w0: how far along the beast its first point is, up: which way its back faces (a function of the point, or one direction)
  lay(i, P, w0, up, wet = 0) {
    const a = this.sp, O = this.V.O, R = i * 2 * NP * 4; let w = w0; const t = this._t || (this._t = new V3()), u = this._u || (this._u = new V3());
    for (let k = 0; k < NP; k++) { const p = P[k], q = P[Math.min(NP - 1, k + 1)], o = P[Math.max(0, k - 1)], j = R + k * 4; a[j] = p[0]; a[j + 1] = p[1]; a[j + 2] = -(p[2] - O); a[j + 3] = p[3];
      if (k) w += Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) / Math.max(1, (p[3] + o[3]) / 2); t.set(q[0] - o[0], q[1] - o[1], -(q[2] - o[2])).normalize(); const g = typeof up === 'function' ? up(k, p) : up; u.set(g[0], g[1], -g[2]); u.addScaledVector(t, -u.dot(t)); if (u.lengthSq() < 1e-4) u.set(0, 0, 1); u.normalize(); const z = j + NP * 4; a[z] = u.x; a[z + 1] = u.y; a[z + 2] = u.z; a[z + 3] = w; }
    this.strips[i].on = true; this.strips[i].wet = wet; return w;
  }
  // draw what there is. cam: whether the camera is under the sea, lv: the sea's level
  show(on, lv, sub) {
    let n = 0; if (on) for (let i = 0; i < NS; i++) if (this.strips[i].on) { this.iS.setXY(n++, i, this.strips[i].wet); } this.iS.needsUpdate = true; for (const g of this.geos) g.instanceCount = n; this.tex.needsUpdate = true;
    this.S.uSea.value.set(lv, 100, sub ? 1 : 0, 0); const hd = on && this.headOn && this.ready; for (const l of this.group) { const h = l !== this.body && l !== this.fin, vis = h ? hd : on && n > 0; l.forEach((m, k) => { m.visible = vis && !(l.g && k === 1 && sub); }); }
  }
}
