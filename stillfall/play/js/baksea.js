// The night sea of Ebb and what hangs over it (bakview.js puts it all together): the water, the moon, and the six dark rings where the other moons were.
// The water is bent by the same numbers the droplet rides (ebb.js), it really reflects the moon and the beast (a small upside down picture of them, drawn first),
// and in the dark everything that stirs it wakes a cold light in it, the way a real sea does on some nights.
import * as THREE from './three.module.js';
import { HEAD, UNDER, EDDY } from './shaders.js';
import { SHAPE, NBUL, NRING, push } from './ebb.js';
import { BU } from './bakbody.js';
import { SWELL } from './sections.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const NPRC = 14;
const SW = `vec4 swF(vec2 p){ float k=uDeep.z*smoothstep(3200.,500.,length(p-uC.xz)); vec2 a=vec2(.031,.017), b=vec2(-.013,.041), c=vec2(.06,-.045); float pa=dot(p,a)+uSwP.x, pb=dot(p,b)+uSwP.y, pc=dot(p,c)+uSwP.z; return vec4(k*(sin(pa)*.55+sin(pb)*.35+sin(pc)*.15),k*(a*cos(pa)*.55+b*cos(pb)*.35+c*cos(pc)*.15),0.); }
`;
const seaVS = `${HEAD}${UNDER}${SHAPE}uniform vec3 uC,uSwP; uniform vec4 uSea; varying vec3 vP; varying float vK; ${SW}
void main(){ vec2 g=position.xy, q=sign(g)*pow(abs(g),vec2(2.5))*8600., p=vec2(uC.x,uC.z)+q; vec2 W=wlev2(p.y); vK=W.y; vec3 s=shapeF(p); vP=vec3(p.x,W.x+swF(p).x+s.x,-p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const seaFS = `${HEAD}${UNDER}${EDDY}${SHAPE}uniform vec3 uC,uSwP,uGlowC,uFoamC; uniform vec4 uSea,uEcl,uPrc[${NPRC}],uSv,uRip,uMn; uniform sampler2D uRefl; uniform vec2 uRes; uniform float uStreak; uniform vec4 uLane,uLine; varying vec3 vP; varying float vK; ${SW}
vec2 rip(vec2 p,float t,float D){ vec2 a=vec2(t*.035,t*.021), b=vec2(-t*.027,t*.034); float n=smoothstep(260.,20.,D); vec2 q=mat2(.812,.584,-.584,.812)*p, w=mat2(-.39,.921,-.921,-.39)*p; return (tx(p*.0043+a*.4).rg-.5)*.42+(tx(p*.011+a).gb-.5)*.50*smoothstep(3800.,500.,D)+(tx(q*.029+b).gb-.5)*.42*smoothstep(1500.,120.,D)+(tx(w*.083-a*1.9).rb-.5)*.34*n+(tx(q*.33+b*5.).gr-.5)*.30*smoothstep(150.,8.,D); }
void main(){ if(vK<.02) discard; float pk=smoothstep(.0,.7,vK); vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D; vec2 p=vec2(vP.x,-vP.z); float t=uTime*uWat2.y;
  vec3 sh=shapeF(p); vec2 sl=rip(p,t,D)*mix(1.,.30,smoothstep(200.,4200.,D)); vec4 sw=swF(p); sl+=sw.yz*1.4+sh.yz;
  float fo=0., gw=0.; // foam, and how much the water is stirred
  // where something stands up out of the sea or goes into it: white water round it, streaming off it
  for(int i=0;i<${NPRC};i++){ vec4 b=uPrc[i]; if(b.w<=0.) continue; vec2 d=p-b.xy; float l=length(d); if(l>b.z*3.2) continue; float e=l-b.z; float n=tx(p*.0061+vec2(0.,uTime*.012)).r*.6+tx(p*.019-uTime*.01).g*.4; float a=smoothstep(b.z*1.1,0.,e-n*b.z*.55)*smoothstep(-b.z*.5,-b.z*.05,e+n*b.z*.2); fo+=a*b.w*(.35+.9*n); gw+=smoothstep(b.z*2.1,0.,abs(e))*b.w*.6; sl+=d/max(l,1.)*sin(l*.16-uTime*2.2)*.12*smoothstep(b.z*2.2,0.,abs(e))*b.w; }
  for(int i=0;i<${NRING};i++){ vec4 b=uRng[i]; if(b.w<=0.) continue; float l=length(p-b.xy)-b.z, w=uRgW[i]; float n=tx(p*.013).r*.6+tx(p*.041+uTime*.01).g*.4; fo+=smoothstep(w*1.3,0.,abs(l-w*.15))*smoothstep(2.,14.,b.w)*smoothstep(.30,.72,n+.18)*.9; gw+=smoothstep(w*1.7,0.,abs(l))*smoothstep(0.,8.,b.w); }
  if(uWhl.w>.5){ vec2 d=p-uWhl.xy; float l=length(d)/uWhl.z; if(l<1.35){ float an=atan(d.y,d.x), e1=eddy(an,l,uTime,p*.0061), k=smoothstep(1.35,.75,l), st=smoothstep(.52,.76,e1+.10*smoothstep(1.,.3,l)), n=tx(p*.0137+uTime*.004).g; // it turns: torn foam winding in, a broken white lip where the sea starts to go over, and churned water at the bottom
    fo+=st*k*1.15+smoothstep(.22,0.,abs(l-.95+(n-.5)*.22))*smoothstep(.42,.62,e1*.6+n*.5)*.9+smoothstep(.20,.05,l+(n-.5)*.12)*.8; gw+=(st*2.4+.3)*k; sl+=vec2(-d.y,d.x)/max(length(d),1.)*(e1-.5)*.55*k+d/max(length(d),1.)*(n-.5)*.35*k; } }
  if(uStreak>.01){ vec4 w1=tx(p*.00083+.2), w2=tx(p*.0031+.6); float ty=p.y*.0011-uTime*.16*uStreak; vec2 q=vec2(p.x*.0043+w1.r*1.3+w2.g*.22,ty*.8); float st=smoothstep(.50,.78,tx(q).r*.42+tx(vec2(p.x*.0117-w1.g*.9,ty*1.7+.3)).g*.33+tx(vec2(p.x*.037+w2.r*.6,ty*5.)).b*.25+(w1.b-.5)*.45); fo+=st*uStreak*.42; gw+=st*uStreak*.10; } // the sea running out toward it
  // the shadow of its tail before it lands: a dark way across the water with a cold edge, narrowing as it comes. uLane: x, from, to, how close it is
  float shd=0.; if(uLane.w>.001){ float w=mix(150.,62.,uLane.w), dx=abs(p.x-uLane.x), in1=smoothstep(-20.,60.,p.y-uLane.y)*smoothstep(40.,-60.,p.y-uLane.z); float q=dx/w; shd=smoothstep(1.05,.55,q)*in1*min(uLane.w*1.6,.85); float ed=exp(-abs(q-1.)*14.)*in1; gw+=ed*(1.5+1.5*uLane.w)*(.65+.35*sin(uTime*(10.+14.*uLane.w)-p.y*.03)); fo+=ed*.35*uLane.w; }
  // the line where the raked light meets the sea. It boils
  if(uLine.w>.001){ float e=p.y-uLine.x, n=tx(p*.03+uTime*.2).r; fo+=exp(-abs(e)/(7.+9.*n))*uLine.w*1.2*smoothstep(uLine.y*1.05,uLine.y*.9,abs(p.x-uLine.z)); shd-=exp(-abs(e)/70.)*uLine.w*.0; }
  // your own wake
  float vf=0.; { vec2 d=p-vec2(uDeepS.x,-uDeepS.z), nr=vec2(-uSv.y,uSv.x); float L=-dot(d,uSv.xy), lat=dot(d,nr), al=abs(lat); if(uSv.w>.02&&L>-3.&&L<240.){ float e=al-1.2-L*.30, w=1.2+L*.045, k=uSv.w*exp(-e*e/(w*w))*exp(-L*.012)*smoothstep(-3.,2.,L); sl+=nr*sign(lat)*sin(e*2.4/(1.+L*.012))*k*.6; vf=k*.55+uSv.w*exp(-al*al*.35)*exp(-L*.025)*step(0.,L)*.6; } }
  if(uRip.w>0.){ float d=distance(p,uRip.xy), e=d-uRip.z; sl+=normalize(p-uRip.xy+.001)*sin(e*1.3)*exp(-e*e*.02)*uRip.w*.5; }
  vec3 N=normalize(vec3(-sl.x,1.5,sl.y)); float dark=uEcl.x;
  if(uSea.z<.5){
    float nv=max(dot(N,V),0.), fr=.02+.98*pow(1.-nv,5.); vec3 R=reflect(-V,N); R.y=max(R.y,.015); vec3 rf=deckRef(skyBase(normalize(R)),vP,R);
    // the picture of what stands over it, broken up by the ripples
    vec2 uv=gl_FragCoord.xy/uRes, of=vec2(N.x,N.z)*vec2(.10,.16)*mix(1.,.55,smoothstep(300.,5000.,D)); vec4 m=vec4(0.); for(int i=0;i<3;i++){ vec2 q=uv+of*(.55+.45*float(i))+vec2(0.,-.010*float(i)); m+=texture2D(uRefl,clamp(q,vec2(.002),vec2(.998))); } m/=3.; rf=mix(rf,m.rgb/max(m.a,.01),m.a);
    // the moon's road
    float sd=max(dot(R,uSun),0.); float gl=pow(sd,900.)*26.+pow(sd,140.)*2.6+pow(sd,24.)*.16; float sk=tx(p*.17+vec2(uTime*.05,0.)).r*tx(p*.23-vec2(0.,uTime*.06)).g; vec3 sp=uSunC*gl*(.55+2.2*smoothstep(.30,.55,sk)*smoothstep(900.,60.,D))*uMn.w;
    float fl=land(p).x, dep=max(vP.y-fl,0.), th=dep/max(V.y,.07), a=1.-exp(-th*mix(.11,.014,uWat.w)); vec3 bc=uWat.rgb*(uAmb*.55+uSunC*max(uSun.y,0.)*.5)*.55, c=bc*a*(1.-fr)+rf*fr+sp; float A=a*(1.-fr)+fr;
    c+=uWat.rgb*vec3(.6,1.5,1.4)*uSunC*pow(max(dot(-V,uSun),0.),3.)*smoothstep(4.,26.,sh.x)*.5; // moonlight through the thin top of a wave
    float n1=tx(p*.055+vec2(uTime*.01,0.)).r, n2=tx(p*.17-uTime*.012).g, n3=tx(mat2(.81,.58,-.58,.81)*p*.0127+tx(p*.0017).rg*.8-uTime*.003).b, lace=mix(.24+.42*tx(p*.0023+.4).g,smoothstep(.38,.72,n1*.42+n2*.30+n3*.28),smoothstep(420.,60.,D)); fo=clamp(fo+vf*(.3+.9*lace),0.,1.6); float f1=clamp(fo*(.45+.75*lace),0.,1.); vec3 fc=(uSunC*(.20+.45*max(uSun.y,0.))*uMn.w+uAmb*1.15)*vec3(.92,.98,1.05); c=mix(c,fc*max(A,.6),f1*.9); A=max(A,f1*.9);
    float shr=smoothstep(1.8,0.,dep)*(.55+.45*sin(uTime*1.1-dep*3.+n1*8.)); c+=fc*shr*.3*(1.-f1); A=max(A,shr*.3);
    // the cold light in it, where it is stirred
    c*=1.-shd*.8; if(uLine.w>.001) c+=vec3(1.5,1.35,1.02)*exp(-abs(p.y-uLine.x)/34.)*uLine.w*.5*smoothstep(uLine.y*1.05,uLine.y*.9,abs(p.x-uLine.z));
    float gm=uEcl.y; if(gm>.01){ float fine=mix(.10,smoothstep(.50,.82,tx(mat2(.812,.584,-.584,.812)*p*.62+uTime*.02).b*.55+n2*.45),smoothstep(240.,40.,D)), pat=smoothstep(.45,.75,tx(p*.0037-uTime*.003).r*.6+n1*.4); vec3 g=uGlowC*gm*((gw*.11+fo*.34+vf*2.4)*(.16+1.5*fine*fine+.45*lace)+.045*pat*fine*fine*.7*smoothstep(900.,60.,D)+smoothstep(.25,1.,length(sw.yz)*4.)*fine*.10*smoothstep(700.,60.,D)); c+=g; }
    { vec3 q=uDeepS.xyz-vP; float l=dot(q,q); c+=uDeepC*.10/(1.+l*.02)*(.3+fr); }
    c=fogged(c/max(A,.001),rp,vP.y+30.); A*=pk; gl_FragColor=vec4(c*A,A);
  } else {
    vec3 R=refract(-V,-N,1.33); float win=dot(R,R)>.01?1.:0.; vec3 up=skyBase(normalize(vec3(R.x,abs(R.y)+.05,R.z)))*1.3+uSunC*(pow(max(dot(R,uSun),0.),60.)*5.+pow(max(dot(R,uSun),0.),900.)*30.)*uMn.w; vec3 dn=reflect(-V,-N), tir=skyBase(normalize(vec3(dn.x,0.,dn.z)))*.85+uWat.rgb*uAmb*.25; float e=win*smoothstep(0.,.05,R.y)*smoothstep(.22,.04,R.y);
    vec3 c=mix(mix(uWat.rgb*(uAmb*.8+uSunC*.3),tir,(1.-win)*.6),up,win*smoothstep(0.,.25,R.y))+uSunC*mix(uWat.rgb,vec3(1.),.5)*pow(max(1.-length(sl)*1.4,0.),5.)*.25*uMn.w+up*e*.35; c+=uGlowC*uEcl.y*(gw*.25+fo*.5+.05)*(.4+tx(p*.09).r); if(uLine.w>.001) c+=vec3(1.5,1.35,1.02)*(exp(-abs(p.y-uLine.x)/26.)*1.3+exp(-abs(p.y-uLine.x)/160.)*.3)*uLine.w; gl_FragColor=vec4(fogged(c,rp,0.),1.);
  } }`;
// ---- the moon: the last of the seven. The dark marks on it are the bamboo that was planted there so the serpent could not eat it whole
const moonVS = `uniform vec4 uM; uniform float uMirror,uLv; varying vec3 vO,vP; varying vec2 vU; void main(){ vO=normalize(position); vec3 f=normalize(cameraPosition-uM.xyz), x=normalize(cross(vec3(0.,1.,0.),f)), y=cross(f,x); vec3 n=x*vO.x+y*vO.y+f*vO.z; vP=uM.xyz+n*uM.w; vU=position.xy; if(uMirror>.5) vP.y=2.*uLv-vP.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const moonFS = `${HEAD}uniform vec4 uM,uMk,uBit[6]; uniform vec3 uMc; uniform float uMirror,uLv; varying vec3 vO,vP; varying vec2 vU;
float leaf(vec2 p,vec2 a,float an,float l){ p-=a; float c=cos(an),s=sin(an); p=vec2(p.x*c+p.y*s,-p.x*s+p.y*c); float u=clamp(p.x/l,0.,1.); return smoothstep(.012,.0,abs(p.y)-.016*sin(u*3.14159)*(1.-u*.4))*step(0.,p.x)*step(p.x,l); }
float bamboo(vec2 p){ float o=0.; for(int i=0;i<6;i++){ float f=float(i), x0=-.30+f*.115+.03*sin(f*2.3), top=.42+.18*sin(f*1.7+.6), b=.10*(f-2.5)*.35; float y=p.y+.62, x=p.x-x0-b*y*y*.9-.02*sin(y*3.+f); if(y>0.&&y<top+.62){ float nd=fract(y*(4.6+.4*sin(f))+f*.3); o=max(o,smoothstep(.022,.012,abs(x)*(1.+y*.35))*smoothstep(.0,.05,nd)*smoothstep(1.,.95,nd)); }
    for(int j=0;j<5;j++){ float g=float(j), yy=-.10+g*.15+.05*sin(f*3.+g*2.)-.02; if(yy>top) continue; float yb=yy+.62, xx=x0+b*yb*yb*.9; float d=mod(g+f,2.)<.5?1.:-1.; vec2 a=vec2(xx,yy); o=max(o,leaf(p,a,d>0.?-.35-.2*sin(g+f):3.49+.2*sin(g*2.+f),.16+.05*sin(f+g*3.))); o=max(o,leaf(p,a,d>0.?-.95:4.09,.12)); } } return o; }
void main(){ if(uMk.x<.002) discard; float hot=0.; for(int i=0;i<6;i++){ vec4 b=uBit[i]; if(b.w<=0.) continue; float d=length(vO-b.xyz)-b.w-(tx(vO.xy*1.3+float(i)*.3).r-.5)*.14; if(d<0.) discard; hot+=smoothstep(.13,.0,d); }
  vec2 m=vO.xy; float z=vO.z; vec2 q=m/(1.+max(z,0.))*1.7; float n1=ts(q*.31+.11).r*.6+ts(q*.83+.4).g*.4, n2=ts(q*2.3+.7).b, n3=ts(q*5.7).r; float sea=smoothstep(.44,.62,n1), cr=smoothstep(.62,.78,n2)*.6+smoothstep(.70,.82,n3)*.4; float ba=bamboo(m*1.02)*smoothstep(.98,.75,length(m));
  float limb=.62+.38*pow(max(z,0.),.42); vec3 c=uMc*mix(vec3(1.02,1.,.95),vec3(.60,.64,.72),sea*.75)*(1.-cr*.17+n3*.10)*limb; c*=mix(1.,.40,ba*.80); c+=vec3(1.7,.55,.16)*hot*uMk.y; c*=uMk.x; vec3 rp=vP-cameraPosition; float lo=smoothstep(-.01,.10,normalize(rp).y); c*=mix(vec3(.85,.62,.42),vec3(1.),lo); gl_FragColor=vec4(c,uMirror>.5?1.:0.); }`;
const haloVS = `uniform vec4 uM; uniform float uSz; varying vec2 vU; void main(){ vU=position.xy; vec3 f=normalize(cameraPosition-uM.xyz), x=normalize(cross(vec3(0.,1.,0.),f)), y=cross(f,x); vec3 P=uM.xyz+(x*position.x+y*position.y)*uM.w*uSz; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const haloFS = `uniform vec4 uMk; uniform vec3 uMc; uniform float uSz; varying vec2 vU; void main(){ float r=length(vU)*uSz; if(r>uSz) discard; float e=max(r-1.,0.); float a=(exp(-e*3.4)*.16+exp(-e*.8)*.045)*smoothstep(uSz,uSz*.45,r); a+=smoothstep(.10,.0,abs(r-2.55))*.012; gl_FragColor=vec4(uMc*a*uMk.x,0.); }`;
// ---- where the other six were: a ring of thin light round nothing. Each lights when you ring a gong. uE: how lit, a flash, how far away the sky is
const ringVS = `attribute vec4 iR; uniform float uD; varying vec2 vU; varying float vI; void main(){ vU=position.xy*1.9; vI=iR.w; vec3 d=normalize(iR.xyz), x=normalize(cross(vec3(0.,1.,0.),-d)), y=cross(-d,x); vec3 P=cameraPosition+d*uD+(x*vU.x+y*vU.y)*uD*.030; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const ringFS = `${HEAD}uniform float uE[6],uFl[6]; uniform float uA; varying vec2 vU; varying float vI; void main(){ int i=int(vI+.5); float r=length(vU), a=atan(vU.y,vU.x), l=uE[i], f=uFl[i]; if(r>1.88) discard; float n=ts(vec2(a*.8+vI,r*.3+uTime*.01)).r; float ln=smoothstep(.05,.0,abs(r-1.)-.004)*(.22+.5*pow(.5+.5*sin(a*1.+vI*1.7),2.)); float co=exp(-max(r-1.,0.)*(7.-3.*n))*step(1.,r);
  vec3 cold=vec3(.35,.50,.80), warm=vec3(1.9,1.65,1.15); vec3 c=mix(cold*(ln*.55+co*.07),warm*(ln*2.2+co*(.55+.5*n)),l)+warm*f*(co+ln)*2.5; float in1=smoothstep(1.,.96,r); gl_FragColor=vec4(c*uA,in1*.75*uA); }`;

// ---- the clouds: thin moonlit ones, painted straight onto the sky at full sharpness. When it breathes in to swallow the moon it winds them round its mouth
const cloudVS = `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position*8600.,1.); }`;
const cloudFS = `${HEAD}uniform vec4 uM,uMk,uSuck,uEcl; varying vec3 vD; // uSuck: where its mouth is in the sky (x, y), how far the clouds have wound round it, how hard it is breathing in
vec2 pl(vec3 d){ return vec2(d.x,-d.z)/(max(d.y,0.)+.13); }
float fb(vec2 p){ vec2 w=tx(p*.053+uTime*.0004).rg-.5; p+=w*1.5; float n=tx(p*.081+vec2(uTime*.0007,0.)).r*.46+tx(p*.19-w*.2+vec2(uTime*.0011,.3)).g*.27; vec2 q=mat2(.8,.6,-.6,.8)*p; n+=tx(q*.43+.2).b*.15+tx(p*.97-w*.4).r*.075+tx(q*2.3).g*.04; return n; }
void main(){ vec3 d=normalize(vD); if(d.y<.004) discard; vec3 md=normalize(uM.xyz-cameraPosition); vec2 p=pl(d), m=pl(normalize(vec3(md.x,max(md.y,.02),md.z)));
  if(uSuck.w>.001){ vec2 c=pl(normalize(vec3(uSuck.xy,-1.))), e=p-c; float r=length(e), a=uSuck.z*exp(-r*.42); float co=cos(a), si=sin(a); p=c+mat2(co,si,-si,co)*e*(1.+uSuck.w*.55*exp(-r*.8)); }
  float mu=max(dot(d,md),0.), an=acos(min(mu,1.)); float n=fb(p); float th=.525+.05*sin(p.x*.21)*cos(p.y*.17)+.10*exp(-an*an*42.)*uMk.x; float c=smoothstep(th,th+.17,n); if(c<.004) discard;
  vec2 L=normalize(m-p+1e-4); float s1=smoothstep(th,th+.2,fb(p+L*.16)), s2=smoothstep(th,th+.2,fb(p+L*.42)); float li=exp(-(s1*1.0+s2*.7)*1.15), sil=(1.-smoothstep(.15,.95,c))*(.35+.65*li);
  float g=pow(mu,5.)*.55+pow(mu,40.)*1.0+pow(mu,300.)*1.4; vec3 col=mix(uMid,uZen,.5)*.55+uAmb*.16+uHor*.14; col+=uSunC*(li*(.055+.16*g)+sil*(.05+.55*g))*(.75+.5*n); col+=vec3(.02,.09,.13)*uEcl.x*smoothstep(.32,.0,d.y)*(.5+n)*1.3;
  float al=c*mix(.50,.88,c)*smoothstep(.012,.10,d.y); al*=mix(1.,.55,exp(-an*an*160.)*uMk.x); gl_FragColor=vec4(col*al,al); }`;

export class BakSea {
  constructor(V, put, body) {
    const U = V.U, v = (value) => ({ value }), mat = V.mat; this.V = V; this.body = body; const pre = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, add = { ...pre, blendDst: THREE.OneFactor };
    this.refl = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, depthBuffer: true });
    this.M = v(new V4(0, 900, -6000, 600)); this.Mk = v(new V4(1, 0, 0, 0)); this.Mc = v(new V3(1.02, 1.0, 0.95)); this.bit = v(Array.from({ length: 6 }, () => new V4()));
    this.U = { uC: v(new V3()), uSwP: V.deep.sheetU.uSwP, uRip: V.deep.sheetU.uRip, uBul: v(Array.from({ length: NBUL }, () => new V4())), uRng: v(Array.from({ length: NRING }, () => new V4())), uRgW: v(new Float32Array(NRING).fill(1)), uRgw: v(new V4()), uWhl: v(new V4()), uSea: body.S.uSea, uEcl: body.S.uEcl, uGlowC: v(new V3(0.10, 0.62, 0.95)), uFoamC: v(new V3(1, 1, 1)), uPrc: v(Array.from({ length: NPRC }, () => new V4())), uRefl: v(this.refl.texture), uRes: v(new THREE.Vector2(1, 1)), uStreak: v(0), uLane: v(new V4()), uLine: v(new V4()), uMn: v(new V4(0, 0, 0, 1)) };
    { const n = V.q ? 230 : 150, P = [], I = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) P.push(x / n * 2 - 1, y / n * 2 - 1, 0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x; I.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.sheet = put(new THREE.Mesh(g, mat(seaVS, seaFS, { ...pre, side: THREE.DoubleSide }, this.U)), 9); }
    const mu = { uM: this.M, uMk: this.Mk, uMc: this.Mc, uBit: this.bit, uLv: v(0) }; this.lv = mu.uLv; const sg = new THREE.SphereGeometry(1, 64, 40); this.moon = put(new THREE.Mesh(sg, mat(moonVS, moonFS, {}, { ...mu, uMirror: v(0) })), 1); this.moonR = put(new THREE.Mesh(sg, mat(moonVS, moonFS, {}, { ...mu, uMirror: v(1) })), 1); this.moonR.layers.set(5);
    this.halo = put(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat(haloVS, haloFS, add, { ...mu, uSz: v(7) })), 6);
    this.suck = v(new V4()); this.clouds = put(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 14, 0, TAU, 0, Math.PI / 2), mat(cloudVS, cloudFS, { ...pre, side: THREE.BackSide }, { ...mu, uSuck: this.suck, uEcl: body.S.uEcl })), 5);
    { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.setAttribute('position', q.attributes.position); g.setIndex(q.index); const rad = Math.PI / 180, A = []; [[-58, 25], [-41, 34], [-21, 40], [27, 40], [46, 33.5], [62, 24]].forEach(([a, e], i) => A.push(Math.sin(a * rad) * Math.cos(e * rad), Math.sin(e * rad), -Math.cos(a * rad) * Math.cos(e * rad), i)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(Float32Array.from(A), 4)); g.instanceCount = 6; this.ru = { uE: v(new Float32Array(6)), uFl: v(new Float32Array(6)), uD: v(8000), uA: v(1) }; this.rings = put(new THREE.Mesh(g, mat(ringVS, ringFS, pre, this.ru)), 6); }
  }
  show(on) { this.sheet.visible = this.moon.visible = this.moonR.visible = this.halo.visible = this.rings.visible = this.clouds.visible = on; }
  update(c, lv) { const V = this.V, U = this.U; U.uC.value.set(c.x, c.y, c.s - V.O); push(U, V.O); this.lv.value = lv; }
  // the small upside down picture of what the water shows
  mirror() {
    const V = this.V, r = V.r, w = V.W >> [2, 1, 1][V.q], h = V.H >> [2, 1, 1][V.q]; if (this.refl.width !== w || this.refl.height !== h) this.refl.setSize(w, h); this.U.uRes.value.set(V.W, V.H);
    const c = r.getClearColor(this._cc || (this._cc = new THREE.Color())), a = r.getClearAlpha(); V.cam.layers.set(5); r.setRenderTarget(this.refl); r.setClearColor(0x000000, 0); r.clear(true, true, false); const held = V.hold(5); r.render(V.scene, V.cam); for (const o of held) o.visible = true; V.cam.layers.set(0); r.setClearColor(c, a); r.setRenderTarget(null);
  }
}
