// The sea you can see into and dive under, and space. Everything the parts of a made level need that the worlds never had.
// sections.js says where the parts are and what land and water each has. This blends their skies as you go, draws the water, the reef, the fish,
// the light under it, and out in space the near stars, drifting rocks and planets. It also makes the water hold you up, and space let go of you a little.
import * as THREE from './three.module.js';
import { HEAD, GROUND, UNDER, HIDE, SURGE } from './shaders.js';
import { WAVES, soften } from './aqua.js'; // the waves the light under water is made from
import { amp, height, floorAt, sea, chop } from './terrain.js';
import { WORLDS, MADE, DEEP } from './worlds.js';
import { MELT, NONE, MAXP, weights, SWELL, swell } from './sections.js';
import { TideFx } from './tidefx.js'; // moving water: tidal waves, wave pools, whirlpools, and the splash where you touch any water
import { Reef } from './reef.js'; // what grows and lives in open water you can go under
import { FLOAT_G, FALL_G, DT } from './sim.js';
import { pathX } from './course.js';
import { move as fmove } from './fathom.js';
import { Abyss } from './abyss.js';
import { Space } from './space.js'; // out in space: worlds, rocks, gas, comets, a black hole and a star
const V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const col = (h) => { const c = new THREE.Color(h); return new V3(c.r, c.g, c.b); };
const hash = (a, b) => { let n = (Math.imul(a | 0, 1597334677) ^ Math.imul(b | 0, 3812015801)) >>> 0; n = Math.imul(n ^ (n >>> 15), 2246822519) >>> 0; n = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0; return () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// reef colours, and the colours a school of fish can be
const CORAL = ['#d9607c', '#d68a4c', '#cda650', '#8fa66a', '#a57a9c', '#b79a78', '#b8385a', '#d2624a'].map(col);
const RINGS = []; for (let i = -10; i <= 10; i++) for (let j = -3; j <= 10; j++) RINGS.push([i, j]); RINGS.sort((a, b) => a[0] * a[0] + a[1] * a[1] - b[0] * b[0] - b[1] * b[1]); // the squares of reef, nearest first, none far behind you
const DEEPB = col('#0a3f8a'), NIGHTB = col('#0d3c70'); // the water's own colour in the twilight, and in the dark
const FISH = [['#ffd23a', '#fff4b0'], ['#2f7dff', '#bfe4ff'], ['#ff7a2a', '#ffffff'], ['#c8d4e0', '#ffffff'], ['#ff5aa8', '#ffd6ea'], ['#29d6b4', '#d8fff4'], ['#8f6aff', '#e6dcff'], ['#ff3d3d', '#ffe0c8']];

// ---- shaders
// whirlpools on the water: x, s, how wide, how deep (0 when there is none). The sheet sinks into each funnel the way the droplet does (tide.js whirlH), and leaves its middle to the whirl's own finer mesh (tidefx.js)
const WH = `uniform vec4 uWh[4]; float whd(vec2 p){ float d=0.; for(int i=0;i<4;i++){ vec4 w=uWh[i]; if(w.w<=0.) continue; float u=max(0.,1.-distance(p,w.xy)/w.z); d-=w.w*u*u*(3.-2.*u); } return d; }
float whin(vec2 p){ float k=1.; for(int i=0;i<4;i++){ vec4 w=uWh[i]; if(w.w<=0.) continue; k*=smoothstep(.82,1.04,distance(p,w.xy)/w.z); } return k; }`;
const sheetVS = `${HEAD}${UNDER}${WH}uniform vec3 uC,uSwP; varying vec3 vP; varying float vL,vK; varying vec2 vG;
void main(){ vec2 g=position.xy, q=sign(g)*pow(abs(g),vec2(2.3))*7000., p=vec2(uC.x,uC.z)+q; vec2 W=wlev2(p.y); vL=W.y<.02?-1e4:W.x; vK=W.y;
  // a long slow swell on top of the ripples, gone by the time it is far off. vG is which way it leans, for the light
  float k=uDeep.z*smoothstep(2600.,400.,length(q)); vec2 a=vec2(.031,.017), b=vec2(-.013,.041), c=vec2(.06,-.045); float pa=dot(p,a)+uSwP.x, pb=dot(p,b)+uSwP.y, pc=dot(p,c)+uSwP.z; // the same swell you ride (sections.js SWELL), its clock and the far origin kept in uSwP
  float h=k*(sin(pa)*.55+sin(pb)*.35+sin(pc)*.15); vG=k*(a*cos(pa)*.55+b*cos(pb)*.35+c*cos(pc)*.15); vP=vec3(p.x,W.x+h+whd(p),-p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const sheetFS = `${HEAD}${UNDER}${WAVES}${WH}uniform vec3 uSkZ,uSkH,uSkS; uniform vec4 uRip; varying vec3 vP; varying float vL,vK; varying vec2 vG;
vec2 rip(vec2 p,float t){ float c=1.+uWat2.z*1.6; vec2 a=vec2(t*.035,t*.021), b=vec2(-t*.027,t*.034); return (tx(p*.011+a).rg-.5)*.55+(tx(p*.029+b).gb-.5)*.45*c+(tx(p*.083-a*1.9).rb-.5)*.32*c*c; }
void main(){ if(vK<.02) discard; float pk=smoothstep(.0,.7,vK); vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D; vec2 p=vec2(vP.x,-vP.z); float t=uTime*uWat2.y;
  vec2 s=rip(p,t)*mix(1.,.12,smoothstep(60.,1600.,D)); if(uRip.w>0.){ float d=distance(p,uRip.xy), e=d-uRip.z; s+=normalize(p-uRip.xy+.001)*sin(e*1.3)*exp(-e*e*.02)*uRip.w*.7; }
  s+=vG*1.5; vec3 N=normalize(vec3(-s.x,1.5,s.y));
  if(cameraPosition.y>vL){
    float nv=max(dot(N,V),0.), fr=.02+.98*pow(1.-nv,5.); vec3 R=reflect(-V,N); R.y=max(R.y,.02); vec3 rf=deckRef(skyBase(normalize(R)),vP,R); float sd=max(dot(R,uSun),0.); vec3 sp=uSunC*(pow(sd,300.)*9.+pow(sd,26.)*.22);
    float fl=land(p).x, dep=max(vL-fl,0.), th=dep/max(V.y,.07), a=1.-exp(-th*mix(mix(.11,.014,uWat.w),.9,uWat2.w)); // murky water hides what is under it
    vec3 body=uWat.rgb*(uAmb*.6+uSunC*max(uSun.y,0.)*.4)*.55, c=body*a*(1.-fr)+rf*fr+sp; float A=a*(1.-fr)+fr;
    float sh=smoothstep(1.6,0.,dep)*(.55+.45*sin(uTime*1.4-dep*3.+tx(p*.04).r*8.)); c+=(uSunC*.25+uAmb*.6)*sh*.35; A=max(A,sh*.35);
    c=fogged(c/max(A,.001),rp,vP.y+30.); A*=pk*whin(p); gl_FragColor=vec4(c*A,A);
  } else {
    // from below: inside a circle over your head you see out, the whole sky squeezed into it. Outside it the water is a mirror of the deep. The waves tear at the edge of the two
    vec3 I=-V; float fw=D*.0016/max(abs(I.y),.03); vec2 w1=wavs(p,uUw.w,fw), w2=wavs(mat2(.8,.6,-.6,.8)*p*.71+91.,uUw.w*.84,fw*.71); vec2 g=mix(w1,w2*mat2(.8,.6,-.6,.8),smoothstep(.3,.7,tx(p*.0031).r))*1.25+(tx(p*.21+t*.03).rg-.5)*.16*smoothstep(60.,8.,D)+vG*.5; if(uRip.w>0.){ float d=distance(p,uRip.xy), e=d-uRip.z; g+=normalize(p-uRip.xy+.001)*sin(e*1.3)*exp(-e*e*.02)*uRip.w*.5; }
    N=normalize(vec3(-g.x,1.,g.y)); float ci=max(dot(I,N),.001), s2=1.7689*(1.-ci*ci); vec3 dn=reflect(I,-N); dn.y=min(dn.y,-.02); vec3 mir=watL(normalize(dn))*1.15+uUwU*.10; vec3 c;
    if(s2<1.){ float ct=sqrt(1.-s2); vec3 T=normalize(I*1.33+N*(ct-1.33*ci)); float fr=.02+.98*pow(1.-ct,5.); float ty=max(T.y,0.); vec3 up=mix(uSkH,uSkZ,smoothstep(0.,.75,ty)); vec3 S=normalize(uSkS); float sd=max(dot(T,S),0.); up+=uSunC*(pow(sd,220.)*16.+pow(sd,18.)*.55+pow(sd,4.)*.12); c=mix(up*exp(-max(vL-cameraPosition.y,0.)*vec3(.018,.006,.005)),mir,clamp(fr,0.,1.)); c+=uUwU*smoothstep(.16,.0,ct)*.5; }
    else c=mir+uUwU*smoothstep(1.35,1.,s2)*.55; // the edge of the window burns
    float cu=1.-length(g)*2.2; c+=uUwU*pow(max(cu,0.),6.)*.16;
    gl_FragColor=vec4(fogged(c,rp,0.),1.);
  } }`;
const coralVS = `${HEAD}${UNDER}${SURGE}attribute vec4 iP,iS; attribute float aH; varying vec3 vP,vN,vL,vM; varying float vH,vG; varying vec4 vS;
void main(){ float c=cos(iP.w), s=sin(iP.w); vec3 p=position*iS.x, n=normal; p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz; vM=normal; vG=p.y;
  float sw=iS.z*aH*aH*iS.x; // soft things lean with the water the waves are pushing about over them, the long ones a little behind at the top. Hard coral does not move
  if(sw>0.){ vec3 at=iP.xyz+p, su=surge(at-vec3(0.,0.,aH*6.),wlev(-iP.z)-at.y); float t=uTime; vec2 fl=vec2(sin(t*1.3+iP.x*.4+aH*7.),cos(t*1.1+iP.z*.4+aH*6.))*.16; vec2 o=(su.xz*2.6+fl+vec2(.35,-.2))*sw; p.xz+=o; p.y-=dot(o,o)/max(position.y*iS.x*2.,1.); }
  vP=iP.xyz+p; if((iS.w>.5&&iS.w<1.5)||(iS.w>3.5&&iS.w<4.5)){ vec2 d=vP.xz-uDeepS.xz; float k=smoothstep(4.+4.*iS.x,1.5,length(d))*smoothstep(6.+aH*6.*iS.x,1.,abs(uDeepS.y-vP.y)); vP.xz+=normalize(d+.001)*k*aH*aH*iS.x*2.2; vP.y-=k*aH*aH*iS.x*.6; } vN=n; vL=position; vH=aH; vS=iS; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const coralFS = `${HEAD}${UNDER}${HIDE}uniform vec3 uCor[8],uSandA; varying vec3 vP,vN,vL,vM; varying float vH,vG; varying vec4 vS;
void main(){ vec3 rp=vP-cameraPosition, N=normalize(vN); if(!gl_FrontFacing) N=-N; uwSh=cloudSh(vP); float D=length(rp); vec3 V=-rp/D; if(D<9.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(1.8,4.6,D)) discard;
  int k=int(vS.w+.5), ci=int(floor(vS.y+.02)); bool wd=k==4; float id=fract(vS.y*.37+vS.x*7.1), nr=smoothstep(90.,14.,D)*(1.-smoothstep(.006,.026,length(fwidth(vL)))); vec3 mn=normalize(vM); float v0=tx(vL.xz*.13+vL.y*.09+id*3.).g; vec3 b=mix(uCor[ci],uCor[(ci*3+5)%8],smoothstep(.40,.72,v0+(id-.5)*.3)*.6)*1.9; // no colony is one colour all over
  vec3 al, tip=mix(b,vec3(.95,.88,.74),.55); float h=0., pit=1.;
  if(wd){ vec3 g=mix(vec3(.10,.15,.045),vec3(.34,.29,.075),id); al=mix(g*.4,g,smoothstep(0.,1.,vH))*(.70+.60*tx(vP.xz*.35+vP.y*.21).g); }
  else { vec4 A=hid(vL,mn,.34), B=hid(vL,mn,1.15); float mo=tx(vL.xz*.17+vL.y*.13+id).r;
    if(k==2){ float n=tx(vL.xy*.21+vL.z*.17+id).r*.6+tx(vL.zy*.33+vL.x*.11).g*.4, w=abs(fract(n*9.)-.5)*2.; h=smoothstep(.12,.75,w); pit=mix(1.,.34+.66*h,nr); h*=.9; al=mix(b*.62,mix(b,tip,.25),h); } // folds that wander and never cross
    else { pit=mix(1.,mix(.64,1.,smoothstep(.02,.22,B.r)),nr); h=smoothstep(.0,.25,B.r)*.35; al=mix(b*.55,b,smoothstep(.0,.8,vH))*(.80+.5*B.g); al=mix(al,tip,(k==0?smoothstep(.70,1.,vH)*.75:k==5?smoothstep(.45,.9,mn.y)*.25:k==3?smoothstep(.55,1.,vH)*.35:.15)); } // small cups all over it, and pale new growth at the ends
    { float an=atan(vL.z,vL.x), m1=tx(vec2(an*.8,vL.y*.23+id)).b*.55+tx(vL.xz*.71+vL.y*.53).r*.45, m2=tx(vL.xy*1.9+vL.z*1.3).g; al*=.68+.62*smoothstep(.28,.70,m1)+.34*(m2-.3); al=mix(al,al.gbr*.55+al*.45,smoothstep(.62,.80,m1)*.25); } // ridges, scars and grain that still show from a way off
    al*=(.85+.60*mo)*pit; al=mix(al,vec3(.30,.32,.20)*(.5+.7*B.a),smoothstep(.62,.85,mo+(.30-vH)*.35)*.5); } // and where it has died back, weed has moved in
  if(!wd&&D<120.){ vec3 g=hgr(vL,mn,1.15,vec2(.018,.0))*nr; g-=mn*dot(g,mn); // the cups tip the surface
    if(k==2){ vec2 e=vec2(dFdx(h),dFdy(h)); vec3 a=dFdx(vP),q=dFdy(vP),r1=cross(q,N),r2=cross(N,a); float dt=dot(a,r1); vec3 g2=sign(dt)*(e.x*r1+e.y*r2); N=normalize(abs(dt)*N-g2*min(1.,abs(dt)*1.2/max(length(g2)*.10*vS.x,1e-9))*.10*vS.x*nr); } N=normalize(N-g); }
  float ao=wd?mix(.45,1.,smoothstep(0.,.35,vH)):mix(.46,1.,smoothstep(-.1,.9*vS.x,vG))*mix(.72,1.,N.y*.5+.5), bk=max(dot(-V,uSun),0.), nl=max(dot(N,uSun),0.), rim=pow(1.-abs(dot(N,V)),3.); // dark down between things, and the light finds the edges
  float wr=max((dot(N,uSun)+.45)/1.45,0.); vec3 c=al*(uSunC*((wd?nl*.95:mix(nl,wr*wr,.55)*.92)*uwSh+.04)+uAmb*(.75+.45*N.y)+uSandA*uSunC*max(-N.y,0.)*.14+.05*uDeep.x)*ao+al*(uSunC*(wd?.45+1.8*bk*bk:(.05+.35*bk*bk)*smoothstep(.2,1.,vH))+uUwU*(wd?.8:.10))*(1.-nl*.5)*ao*(wd?vec3(1.2,1.1,.45):vec3(1.1,.9,.8))+(uUwU*.30+uSunC*.08)*rim*(al+.05)*ao+uSunC*pow(max(dot(N,normalize(V+uSun)),0.),30.)*pit*.10*ao;
  if(!wd){ float sd=smoothstep(.45,-.05,vG+tx(vP.xz*.31).r*.7-.25); c=mix(c,uSandA*(uSunC*nl*.6+uAmb),sd); al=mix(al,uSandA,sd); } // sand has drifted up round its foot
  c=underL(c,vP,N,al); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
const fishVS = `${HEAD}${UNDER}${SURGE}attribute vec4 iA,iB; attribute float aT,aH; varying vec3 vP,vN,vL; varying vec4 vB; varying float vH;
void main(){ float a=iA.w+uTime*iB.y, r=iB.x; vec3 c=iA.xyz+vec3(cos(a)*r,sin(a*2.+iA.w*3.)*r*.14,-sin(a)*r*.62); c+=surge(c,wlev(-c.z)-c.y)*1.5;
  vec3 f=normalize(vec3(-sin(a)*r,cos(a*2.+iA.w*3.)*r*.28,-cos(a)*r*.62)*sign(iB.y));
  { vec3 d=c-uDeepS.xyz; float l=length(d), k=max(0.,1.-l/17.); c+=d/max(l,.01)*k*k*22.; f=normalize(f+d/max(l,.01)*k*1.6); vec3 e=c-cameraPosition; l=length(e); c+=e/max(l,.01)*max(0.,9.-l); } // they scatter from you, and come together again behind
  vec3 sd=normalize(cross(vec3(0.,1.,0.),f)), up=cross(f,sd); float w=uTime*(6.+abs(iB.y)*5.)+iA.w*5.;
  vec3 p=position*iB.z; p.x+=(sin(w-aT*3.0)*aT*aT*.16+aH*sin(w*.7-aT*4.-position.y*5.)*.05)*iB.z; vec3 n=normal; n.z+=cos(w-aT*3.)*aT*.5*n.x;
  vP=c+sd*p.x+up*p.y+f*p.z; vN=sd*n.x+up*n.y+f*n.z; vL=position; vB=iB; vH=aH; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const fishFS = `${HEAD}${UNDER}uniform sampler2D uHid; uniform vec3 uFa[8],uFb[8]; varying vec3 vP,vN,vL; varying vec4 vB; varying float vH;
void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(!gl_FrontFacing) N=-N; int i=int(floor(vB.w+.02)); vec3 a=uFa[i], b=uFb[i]; float D=length(rp), nv=abs(dot(N,V)), bk=max(dot(-V,uSun),0.), fn=smoothstep(.0,.08,vH), nr=smoothstep(60.,8.,D);
  vec4 sc=texture2D(uHid,vL.zy*vec2(1.35,1.6)+vB.x); float ed=smoothstep(.02,.16,sc.r); vec3 al=mix(a*.55,b,smoothstep(.16,-.14,vL.y)); al=mix(al,mix(a,b,.5+.5*sin(vL.z*13.+vL.y*6.+vB.x*9.)),.35)*mix(1.,.55+.55*ed,nr); // dark back, pale belly, small scales
  float nl=max(dot(N,uSun),0.)*.8+.2; vec3 ir=.5+.5*cos(6.283*(nv*.9+sc.g*.25+vec3(0.,.33,.67))); // the skin changes colour with the angle, like oil
  vec3 c=al*(uSunC*nl*.55+uAmb*1.2+.10*uDeep.x)+(uUwU*.9+uSunC*.12)*ir*pow(1.-nv,2.)*.45+uSunC*pow(max(dot(N,normalize(V+uSun)),0.),40.)*ed*.35;
  float ray=.55+.45*sin(vL.y*70.+vL.z*22.); vec3 q=mix(a,b,.35+.5*vH)*(uSunC*(.16+.9*bk*bk)+uAmb*.8+uUwU*.55)*(.55+.45*ray)+b*smoothstep(.80,1.,vH)*uUwU*.5; c=mix(c,q,fn);
  float ey=length((vL.zy-vec2(.44,.045))*vec2(1.,1.)); if(fn<.5&&abs(vL.x)>.02) c=mix(c,vec3(.01)+uSunC*pow(max(dot(N,normalize(V+uSun)),0.),80.),smoothstep(.050,.038,ey)); // an eye
  c=underL(c,vP,N,al); float cov=mix(1.,mix(.85,.22,vH)*(.6+.4*ray),fn)*smoothstep(2.5,7.,D); if(cov<.995&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>cov) discard; gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// the near stars, out in space, in a box round the camera
const dotVS = `attribute vec4 iR; uniform vec4 uB,uK; uniform float uTime; varying vec2 vU; varying float vA,vT;
void main(){ vU=position.xy; vec3 B=uK.xyz, cm=uB.xyz; vec3 o=iR.xyz*B+vec3(uTime*.6,0.,uTime*1.4)*iR.w; vec3 P=cm+(fract((o-cm)/B)-.5)*B; vec3 d=(P-cm)/(B*.5); vA=1.-smoothstep(.65,1.,max(abs(d.x),max(abs(d.y),abs(d.z)))); vT=iR.w;
  vec4 v=viewMatrix*vec4(P,1.); v.xy+=position.xy*max(.4+iR.w*iR.w*2.6,-v.z*.0016); gl_Position=projectionMatrix*v; }`;
const dotFS = `uniform vec3 uCol; uniform float uTime; varying vec2 vU; varying float vA,vT; void main(){ float r=length(vU); if(r>1.) discard; float a=exp(-r*r*9.)*1.6+exp(-r*r*60.)*3.; vec3 c=mix(vec3(.75,.82,1.),vec3(1.,.86,.62),fract(vT*7.))*(.7+.3*sin(uTime*(2.+vT*5.)+vT*90.))*uCol.x; gl_FragColor=vec4(c*a*vA,0.); }`;
// light coming down through the water in sheets
const shaftVS = `attribute vec4 iR; uniform vec4 uB; uniform float uTime; varying vec2 vU; varying float vK;
void main(){ vU=position.xy; float a=iR.x*6.283+uTime*.01, d=18.+iR.y*110.; vec3 base=vec3(uB.x+cos(a)*d,uB.w,uB.z+sin(a)*d); float L=70.+iR.z*80., W=2.5+iR.w*8.;
  vec3 dn=normalize(vec3(.18,-1.,.1)); vec3 cd=normalize(vec3(cameraPosition.x-base.x,0.,cameraPosition.z-base.z)), sd=normalize(cross(dn,cd));
  vec3 P=base+dn*(position.y*.5+.5)*L+sd*position.x*W; vK=(.5+.5*sin(uTime*(.4+iR.w*.5)+iR.x*40.))*smoothstep(0.,15.,distance(P.xz,cameraPosition.xz)); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const shaftFS = `uniform vec3 uCol; varying vec2 vU; varying float vK; void main(){ float a=pow(max(1.-abs(vU.x),0.),2.)*pow(1.-(vU.y*.5+.5),1.6)*smoothstep(-1.,-.6,-vU.y)*vK; gl_FragColor=vec4(uCol*a,0.); }`;
const rockVS = `${HEAD}attribute vec4 iP,iQ; varying vec3 vP,vN,vL; vec3 rot(vec3 v,vec3 k,float a){ return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a)); }
void main(){ vec3 k=normalize(iQ.xyz); float a=iQ.w+uTime*.05*(.5+fract(iQ.w*3.)); vec3 p=rot(position,k,a)*iP.w; vN=rot(normal,k,a); vL=position; vP=iP.xyz+p+vec3(0.,sin(uTime*.2+iQ.w)*3.,0.); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const rockFS = `${HEAD}uniform vec3 uStone; varying vec3 vP,vN,vL; void main(){ vec3 rp=vP-cameraPosition; vec3 N=normalize(vN); float g=tx(vL.xy*.5+vL.z*.3).r; vec3 al=mix(vec3(.30,.28,.33),vec3(.55,.52,.58),g)*.9;
  float nl=max(dot(N,uSun),0.); vec3 V=-normalize(rp); float rim=pow(1.-max(dot(N,V),0.),3.); vec3 c=al*(uSunC*nl*.7+uAmb*.6)+uNeb2*rim*.25; gl_FragColor=vec4(fogged(c,rp,200.),0.); }`;
const domeVS = `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position*8200.,1.); }`;
const domeFS = `${HEAD}varying vec3 vD; void main(){ gl_FragColor=vec4(watL(normalize(vD)),0.); }`;
const planetVS = `varying vec3 vN,vW; void main(){ vN=normalize(normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const planetFS = `uniform vec3 uSun,uSunC,uAmb; uniform sampler2D uTex; uniform vec3 uA,uB; uniform vec4 uK; varying vec3 vN,vW;
void main(){ vec3 n=normalize(vN), V=normalize(cameraPosition-vW); float lat=n.y, lon=atan(n.x,n.z); vec3 c;
  if(uK.x<.5){ float t=texture2D(uTex,vec2(lon*.08,lat*.6)+vec2(uK.y,0.)).r; float b=sin(lat*14.+t*5.+uK.y*9.)*.5+.5; c=mix(uA,uB,b)*(.8+.4*texture2D(uTex,vec2(lon*.4,lat*3.)).g); }
  else { float h=texture2D(uTex,vec2(lon*.3,lat*.9)+uK.y).r*.6+texture2D(uTex,vec2(lon*1.1,lat*2.6)).g*.4, cr=smoothstep(.05,.0,abs(texture2D(uTex,vec2(lon*.6,lat*1.7)+.3).b-.5)); c=mix(uA,uB,smoothstep(.3,.7,h))*(1.-cr*.35); }
  vec3 Ld=normalize(normalize(uSun)*.35+vec3(-.6,.45,.65)); float nl=dot(n,Ld), d=smoothstep(-.15,.4,nl), rim=pow(1.-max(dot(n,V),0.),3.);
  vec3 o=c*(uSunC*.55*d+uAmb*.12)+mix(uA,vec3(.7,.8,1.),.5)*rim*smoothstep(-.3,.3,nl)*.9; gl_FragColor=vec4(o*uK.z,uK.z); }`;
const ringFS = `uniform vec3 uSun,uSunC,uAmb; uniform sampler2D uTex; uniform vec3 uA,uB; uniform vec4 uK; varying vec3 vN,vW; varying vec2 vR;
void main(){ float r=vR.x; if(r<1.45||r>2.35) discard; float b=texture2D(uTex,vec2(r*.9,.5)).r*.7+texture2D(uTex,vec2(r*3.1,.2)).g*.3, a=smoothstep(1.45,1.6,r)*smoothstep(2.35,2.15,r)*(.35+.65*b);
  vec3 c=mix(uA,uB,b)*(uSunC*.5+uAmb*.4); gl_FragColor=vec4(c*a*uK.z,a*uK.z); }`;
const ringVS = `varying vec3 vN,vW; varying vec2 vR; void main(){ vR=vec2(length(position.xy),0.); vN=vec3(0.,0.,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;

// ---- rock standing out of the sea floor. One sum says how high it is at any place on it, so what grows on it is rooted in it, and you can not go through it
const RV = 3, RT = [0, 0.22, 0.42, 0.58, 0.7, 0.79, 0.86, 0.92, 0.97, 1.02, 1.2];
const rockR = (v, a) => 1 + 0.17 * Math.sin(a * 2 + v * 2.1) + 0.11 * Math.sin(a * 3 + v * 4.3) + 0.06 * Math.sin(a * 7 + v);
function rockY(v, x, z) { const r = Math.hypot(x, z), a = Math.atan2(z, x), t = r / rockR(v, a); if (t >= 1.2) return -0.6; if (t > 1) return -(t - 1) * 3; const q = Math.pow(t, [4.2, 3.0, 5.5][v]), n = Math.sin(x * 2.3 + v * 3 + Math.sin(z * 1.9)) * Math.sin(z * 2.7 + v * 5 + Math.sin(x * 1.7 + 2)), st = ss((n + 0.15) / 0.3); return (1 - q) * (0.66 + 0.24 * st + 0.10 * Math.sin(x * 6.1 + z * 4.7 + v)) + (1 - q) * 0.05 * Math.sin(x * 13 - z * 11); }
function rockG(v) { const N = 28, P = [], H = [], I = []; RT.forEach((t, j) => { for (let i = 0; i < N; i++) { const a = i / N * TAU, r = t * rockR(v, a), x = Math.cos(a) * r, z = Math.sin(a) * r, y = rockY(v, x, z); P.push(x, y, z); H.push(y); if (j) { const b = j * N + i, c = j * N + (i + 1) % N, d = b - N, e = c - N; I.push(b, d, c, c, d, e); } } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1)); g.setIndex(I); g.computeVertexNormals(); return g; }
const reefRockVS = `${HEAD}attribute vec4 iP,iS; attribute float aH; varying vec3 vP,vN; varying float vH,vG; varying vec2 vC; void main(){ float c=cos(iP.w), s=sin(iP.w); vec3 k=vec3(iS.x,iS.y,iS.x), p=position*k, n=normalize(normal/k); p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz; vP=iP.xyz+p; vN=n; vH=aH; vG=p.y; vC=iS.zw; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const reefRockFS = `${HEAD}${UNDER}${HIDE}uniform vec3 uCor[8],uSandA,uStone; varying vec3 vP,vN; varying float vH,vG; varying vec2 vC;
void main(){ vec3 rp=vP-cameraPosition, N=normalize(vN); float D=length(rp); vec3 V=-rp/D; if(D<7.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(1.6,4.,D)) discard; uwSh=cloudSh(vP); float nr=smoothstep(110.,18.,D);
  vec4 a=hid(vP,N,.115), b=mix(vec4(.3,.5,0.,.5),hid(vP,N,.52),nr); vec2 bg=vec2(tx(vP.xz*.061+vP.y*.05).r,tx(vP.zx*.17+vP.y*.13).g); float ly=tx(vec2(vP.y*.16+bg.x*.5,vC.x)).r, up=N.y;
  vec3 al=mix(uStone*1.1+vec3(.05,.055,.05),vec3(.36,.34,.29),.55)*(.60+.55*b.a)*(.70+.5*ly)*(1.-.45*smoothstep(.62,.9,a.b))*mix(.86,1.,smoothstep(0.,.18,a.r))*(.72+.5*tx(vP.xz*.09+vP.y*.17).b); // bare rock in layers, pitted and cracked
  vec3 cr=uCor[int(vC.y+.5)]; al=mix(al,mix(cr*.55,vec3(.42,.20,.26),.45),smoothstep(.52,.72,bg.y+(.5-up)*.18)*.65); // a pink and rust crust of living things on it
  float tu=smoothstep(.35,.85,up)*smoothstep(.38,.62,bg.x+b.g*.12); al=mix(al,vec3(.17,.21,.075)*(.65+.7*b.a),tu*.8); // short weed on what faces the light
  float sd=clamp(smoothstep(.5,-.02,vG+bg.y*1.1-.55)+smoothstep(.93,.99,up)*smoothstep(.55,.7,bg.y)*.7,0.,1.); al=mix(al,uSandA,sd); // and sand drifted up round its foot and lying in its hollows
  if(D<110.) N=bumq(N,vP,DH((hgr(vP,N,.115,vec2(.08,.5))+hgr(vP,N,.52,vec2(.03,.12))*nr)*(1.-sd*.8),vP),.8);
  float nl=max(dot(N,uSun),0.), ao=mix(.38,1.,smoothstep(-.2,1.4,vG))*mix(.55,1.,N.y*.5+.5), rim=pow(1.-max(dot(N,V),0.),3.);
  vec3 c=al*(uSunC*(nl*.95*uwSh+.03)+uAmb*(.72+.5*N.y)+uSandA*uSunC*max(-N.y+.2,0.)*.10+.05*uDeep.x)*ao+(uUwU*.22+uSunC*.05)*rim*(al+.04)*ao; c=underL(c,vP,N,al); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// ---- shapes. Each vertex knows how far up it is (aH), so it can sway and take its colour
function join(list) { const P = [], N = [], H = []; for (const [g, h] of list) { const q = soften(g); const p = q.attributes.position.array, n = q.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); H.push(typeof h === 'function' ? h(p[i], p[i + 1], p[i + 2]) : h); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1)); return g; }
function limb(a, b, r0, r1, n = 5, cap = false) { const d = new V3().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n, 1, !cap); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); return g; }
function shapes() {
  const R = hash(7, 3), hy = (top) => (x, y) => clamp(y / top, 0, 1);
  const ns = (x, y, z) => (Math.sin(x * 2.1 + y * 1.3 + z * 0.7) + Math.sin(y * 3.3 - z * 2.9 + x * 1.1 + 2) * 0.6 + Math.sin(z * 4.7 + x * 3.9 - y * 1.7 + 5) * 0.4) / 2, warp = (g, k, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = ns(x * f, y * f, z * f) * k, l = Math.hypot(x, z) || 1; p.setXYZ(i, x + x / l * n, y + n * 0.5, z + z / l * n); } return g; };
  const horn = (a, b, c, r0, r1, n = 6, m = 7, end = true) => { const cv = new THREE.QuadraticBezierCurve3(a, b, c), g = new THREE.TubeGeometry(cv, n, 1, m, false), p = g.attributes.position; for (let i = 0; i <= n; i++) { const t = i / n, o = cv.getPoint(t), r = (r0 + (r1 - r0) * t) * (i === n && end ? 0.35 : 1); for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j; p.setXYZ(k, o.x + (p.getX(k) - o.x) * r, o.y + (p.getY(k) - o.y) * r, o.z + (p.getZ(k) - o.z) * r); } } return g; };
  // staghorn: a thicket of arms that fork and curl up toward the light, blunt at the ends
  const br = [], grow = (a, d, r, n) => { const L = (0.55 + R() * 0.5) * (0.7 + n * 0.22), e = new V3(d.x * 0.75, d.y + 0.35, d.z * 0.75).normalize(), m = a.clone().addScaledVector(d, L * 0.55), b = m.clone().addScaledVector(e, L * 0.55); br.push(horn(a, m, b, r, r * (n ? 0.78 : 0.5), 6, 7, n <= 0)); if (n <= 0) return; const k = 2 + (R() < 0.45 ? 1 : 0); for (let i = 0; i < k; i++) { const t = R() * TAU; grow(b, new V3(e.x + Math.cos(t) * 0.85, e.y * 0.8 + 0.1, e.z + Math.sin(t) * 0.85).normalize(), r * 0.78, n - 1); } };
  for (let i = 0; i < 5; i++) { const t = i / 5 * TAU + R(); grow(new V3(Math.cos(t) * 0.35, -0.35, Math.sin(t) * 0.35), new V3(Math.cos(t) * 0.8, 1, Math.sin(t) * 0.8).normalize(), 0.17, 2); } const branch = join(br.map((g) => [g, hy(3.2)]));
  // sea fan: one flat tree, every twig forking in the same plane until it is a net
  const fb = [], net = (x, y, a, L, r, n) => { const x1 = x + Math.sin(a) * L, y1 = y + Math.cos(a) * L; fb.push(horn(new V3(x, y, Math.sin(x * 1.4) * 0.12), new V3((x + x1) / 2 + Math.cos(a) * L * 0.08, (y + y1) / 2, Math.sin((x + x1) * 0.7) * 0.12), new V3(x1, y1, Math.sin(x1 * 1.4) * 0.12), r, r * 0.72, 2, 4, n <= 0)); if (n <= 0) return; net(x1, y1, a * 0.9 - 0.30 - R() * 0.22, L * 0.82, r * 0.72, n - 1); net(x1, y1, a * 0.9 + 0.30 + R() * 0.22, L * 0.82, r * 0.72, n - 1); };
  net(0, -0.3, 0, 0.75, 0.10, 6); net(0.02, 0.1, -0.75, 0.6, 0.07, 5); net(-0.02, 0.1, 0.75, 0.6, 0.07, 5); const fan = join(fb.map((g) => [g, hy(3.6)]));
  // brain: a lumpy boulder of it, sunk in the sand, with smaller ones grown against it. The folds are in the shader
  const lump = (r, x, z, q) => { const g = new THREE.IcosahedronGeometry(r, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let a = p.getX(i), b = p.getY(i), c = p.getZ(i); const k = 1 + 0.17 * ns(a * 1.5 / r + q, b * 1.5 / r, c * 1.5 / r) + 0.06 * ns(a * 4 / r, b * 4 / r + q, c * 4 / r); a *= k * 1.12; b *= k * 0.78; c *= k; const u = clamp(-b / r * 1.3, 0, 1); p.setXYZ(i, a * (1 - 0.35 * u) + x, b + r * 0.18, c * (1 - 0.35 * u) + z); } return g; };
  const brain = join([[lump(1.35, 0, 0, 0), hy(1.4)], [lump(0.62, 1.35, 0.5, 3), hy(1.4)], [lump(0.45, -1.1, 0.95, 7), hy(1.4)]]);
  // vase sponges: a family of them leaning apart, ribbed, open at the top, no two the same height
  const tubes = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + R() * 0.6, d = i ? 0.42 + R() * 0.35 : 0, h = 1.0 + R() * 2.0, r = 0.20 + R() * 0.16, g = new THREE.LatheGeometry([[0.45, 0], [0.62, 0.12], [0.74, 0.34], [0.90, 0.62], [1.10, 0.86], [1.18, 0.97], [1.10, 1.0], [0.92, 0.95], [0.74, 0.75], [0.52, 0.42]].map(([x, y]) => new V2(x * r, y * h)), 22), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), an = Math.atan2(z, x), w = 1 + 0.07 * Math.sin(an * 7 + i) + 0.10 * ns(x * 2 + i * 3, y * 1.4, z * 2), l = y / h * (d ? 0.38 : 0.08); p.setXYZ(k, x * w + Math.cos(a) * (d + l * h * 0.55), y - 0.25, z * w + Math.sin(a) * (d + l * h * 0.55)); } tubes.push([g, hy(3)]); }
  const tube = join(tubes);
  // kelp: a few long stems that lean and wander, each with ruffled blades all the way up it, smaller toward the top
  const kelp = []; { const Q = (P, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; }; for (let i = 0; i < 3; i++) { const a0 = i / 3 * TAU + R(), h = 11 + R() * 6, px = R() * 6, at = (y) => new V3(Math.cos(a0) * (0.35 + y * 0.05) + Math.sin(y * 0.42 + px) * 0.4 * Math.min(1, y * 0.3), y - 0.3, Math.sin(a0) * (0.35 + y * 0.05) + Math.cos(y * 0.36 + px) * 0.4 * Math.min(1, y * 0.3));
      { const P = [], I = [], n = 14; for (let k = 0; k <= n; k++) { const c = at(h * k / n), r = 0.075 * (1 - 0.7 * k / n); for (let m = 0; m < 4; m++) P.push(c.x + Math.cos(m / 4 * TAU) * r, c.y, c.z + Math.sin(m / 4 * TAU) * r); if (k < n) for (let m = 0; m < 4; m++) { const u = k * 4 + m, v = k * 4 + (m + 1) % 4; I.push(u, u + 4, v, v, u + 4, v + 4); } } kelp.push([Q(P, I), hy(16)]); }
      for (let y = 1.2, k = 0; y < h; y += 0.40 + R() * 0.2, k++) { const c = at(y), an = k * 2.4 + R() * 0.7, up = y / h, L = (2.5 - 1.3 * up) * (0.75 + R() * 0.5), w = 0.19 * (1 - 0.35 * up), P = [], I = [], n = 5, dx = Math.cos(an), dz = Math.sin(an), ph = R() * 6; for (let m = 0; m <= n; m++) { const t = m / n, r = L * t * 0.85, yy = L * (0.55 * t - 0.75 * t * t) + 0.05, wd = w * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)) ** 0.7, rf = Math.sin(t * 9 + ph) * 0.09 * t; P.push(c.x + dx * r - dz * wd, c.y + yy + rf + wd * 0.25, c.z + dz * r + dx * wd, c.x + dx * r, c.y + yy, c.z + dz * r, c.x + dx * r + dz * wd, c.y + yy - rf + wd * 0.25, c.z + dz * r - dx * wd); if (m < n) for (const o of [0, 1]) { const u = m * 3 + o; I.push(u, u + 3, u + 1, u + 1, u + 3, u + 4); } } kelp.push([Q(P, I), hy(16)]); } } }
  const weed = join(kelp);
  // table coral: thin shelves grown out from one foot, one over another, with torn wavy edges
  const shelf = (r, y, x, z, q) => { const N = 40, M = 8, P = [], I = []; for (const top of [1, 0]) { const b = P.length / 3; for (let i = 0; i <= M; i++) for (let k = 0; k < N; k++) { const a = k / N * TAU, t = i / M, e = 1 + 0.16 * Math.sin(a * 3 + q) + 0.10 * Math.sin(a * 7 + q * 3) + 0.05 * Math.sin(a * 15 + q), rr = r * t * (1 + (e - 1) * t); P.push(x + Math.cos(a) * rr, y + 0.30 * r * t * t * 0.5 + 0.05 * r * t * Math.sin(a * 5 + q) + (top ? 0.05 * (1 - t * 0.6) : -0.10 * (1 - t)), z + Math.sin(a) * rr); if (i < M) { const v = b + i * N + k, w = b + i * N + (k + 1) % N; top ? I.push(v, w, v + N, w, w + N, v + N) : I.push(v, v + N, w, w, v + N, w + N); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
  const table = join([[warp(new THREE.CylinderGeometry(0.22, 0.55, 1.9, 14, 6).translate(0, 0.55, 0), 0.10, 1.6), hy(2.6)], [shelf(2.1, 1.35, 0.1, 0, 1), 0.85], [shelf(1.45, 0.75, -0.75, 0.35, 4), 0.55], [shelf(0.95, 1.95, 0.35, -0.25, 7), 1]]);
  // a veilfish, nose forward: a slim body and long sheer fins that trail off it. aT is how far back along it a vertex is, aH is 0 on the body and up to 1 out on a fin
  const P = [], I = [], T = [], H = [], hh = (u) => 0.27 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(u, 0.62) * 0.94 + 0.03)), 0.85) + 0.012; { const n = 16, m = 12; for (let i = 0; i <= n; i++) { const u = i / n, r = hh(u), z = 0.62 - u * 1.2; for (let k = 0; k < m; k++) { const a = k / m * TAU; P.push(Math.cos(a) * r * 0.46, Math.sin(a) * r * (Math.sin(a) < 0 ? 0.85 : 1), z); T.push(clamp(u * 0.8, 0, 1)); H.push(0); if (i < n) { const v = i * m + k, w = i * m + (k + 1) % m; I.push(v, v + m, w, w, v + m, w + m); } } } }
  const fin = (n, m, f) => { const b = P.length / 3; for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) { const [x, y, z] = f(i / n, k / m); P.push(x, y, z); T.push(clamp(0.5 - z * 0.62, 0, 1.6)); H.push(0.05 + 0.95 * k / m); if (i < n && k < m) { const v = b + i * (m + 1) + k; I.push(v, v + 1, v + m + 1, v + 1, v + m + 2, v + m + 1); } } };
  for (const d of [1, -1]) fin(4, 7, (u, v) => [0, d * (0.03 + v * (0.10 + 0.42 * u)), -0.52 - v * (0.62 + 0.55 * u * u)]); // the tail, two long halves
  fin(9, 4, (u, v) => { const z = 0.30 - u * 0.72, r = hh((0.62 - z) / 1.2); return [0, r * 0.9 + v * 0.34 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.12)), z - v * (0.18 + 0.42 * u)]; }); fin(8, 4, (u, v) => { const z = 0.08 - u * 0.52, r = hh((0.62 - z) / 1.2); return [0, -r * 0.78 - v * 0.30 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.14)), z - v * (0.16 + 0.40 * u)]; });
  for (const d of [1, -1]) fin(3, 5, (u, v) => [d * (0.09 + v * 0.30), -0.05 - v * 0.12 - u * 0.05, 0.22 - u * 0.12 - v * (0.16 + 0.22 * u)]);
  const fish = new THREE.BufferGeometry(); fish.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); fish.setAttribute('aT', new THREE.Float32BufferAttribute(T, 1)); fish.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1)); fish.setIndex(I); fish.computeVertexNormals();
  const rock = new THREE.IcosahedronGeometry(1, 1); { const p = rock.attributes.position, R2 = hash(5, 9); const seen = new Map(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (!seen.has(k)) seen.set(k, 0.72 + R2() * 0.5); const m = seen.get(k); p.setXYZ(i, p.getX(i) * m * 1.25, p.getY(i) * m * 0.8, p.getZ(i) * m); } rock.computeVertexNormals(); }
  return { coral: [branch, fan, brain, tube, weed, table], fish, rock };
}
const inst = (geo, n, attrs) => { const g = new THREE.InstancedBufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (geo.index) g.setIndex(geo.index); const A = {}; for (const [k, w] of attrs) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * w), w).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); } g.instanceCount = 0; return [g, A]; };
const quadG = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); return g; };
const rnd4 = (n, R = Math.random) => Float32Array.from({ length: n * 4 }, R);

export class Deep {
  // what the shaders need, put in with everything else before any material is made
  static uniforms(v) { return { uSeaX: v(sea.x), uSwP: v(new V3()), uSecN: v(0), uSecW: v(MELT), uSecS: v(new Float32Array(MAXP)), uSecL: v(Array.from({ length: MAXP * 3 }, () => new V4())), uSecR: v(Array.from({ length: MAXP }, () => new V4())), uWat: v(new V4(0.1, 0.55, 0.6, 0.7)), uWat2: v(new V4(0, 1, 0, 0)), uDeep: v(new V4(1, 0, 0, 0)), uDeepS: v(new V4()), uDeepC: v(new V3(0.6, 0.9, 1)), uDeepP: v([0, 1, 2, 3].map(() => new V4())), uDeepQ: v([0, 1, 2, 3].map(() => new V3())) }; }
  constructor(V, put, pal) {
    V.U.uDeepS.value = V.U.uShip.value; // the droplet, under the name the water's shaders know it by
    this.V = V; this.pal = pal; this.w = null; this.k = []; this.kp = []; this.ev = () => {}; const U = V.U, mat = V.mat, v = (value) => ({ value }), q = V.q;
    const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    const G = shapes(); this.G = G;
    // the surface. A sheet round the camera, fine near you and coarse far off
    { const n = 150, P = [], I = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) P.push(x / n * 2 - 1, y / n * 2 - 1, 0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x; I.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
      this.sheetU = { uSkZ: v(new V3()), uSkH: v(new V3()), uSkS: v(new V3(0, 1, 0)), uC: v(new V3()), uRip: v(new V4()), uSwP: U.uSwP, uWh: v([0, 1, 2, 3].map(() => new V4())) }; this.sheet = put(new THREE.Mesh(g, mat(sheetVS, sheetFS, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, this.sheetU)), 9); this.sheet.visible = false; }
    const put0 = put; put = (m, o) => { m.userData.late = true; return put0(m, o); }; // none of what follows is on the start screen, so its shaders are built after the game has opened (warm in view.js)
    // the reef
    this.corU = { uCor: v(CORAL) }; const cm = mat(coralVS, coralFS, { side: THREE.DoubleSide }, this.corU); { const rm = mat(reefRockVS, reefRockFS, {}, this.corU); this.rocks = [0, 1, 2].map((v) => { const [g, A] = inst(rockG(v), 110, [['iP', 4], ['iS', 4]]); const m = put(new THREE.Mesh(g, rm), 1); m.visible = false; m.castShadow = true; return { g, A, m }; }); }
    this.cor = G.coral.map((geo) => { const [g, A] = inst(geo, 220, [['iP', 4], ['iS', 4]]); const m = put(new THREE.Mesh(g, cm), 1); m.visible = false; m.castShadow = true; m.userData.near = 30; return { g, A, m }; });
    { const [g, A] = inst(G.fish, 520, [['iA', 4], ['iB', 4]]); this.fishU = { uFa: v(FISH.map((f) => col(f[0]))), uFb: v(FISH.map((f) => col(f[1]))) }; this.fish = { g, A, m: put(new THREE.Mesh(g, mat(fishVS, fishFS, { side: THREE.DoubleSide }, this.fishU)), 1) }; this.fish.m.visible = false; }
    // stars out in space: one box of points that wraps round the camera
    const dot = (n, k, c) => { const g = new THREE.InstancedBufferGeometry(), b = quadG(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); g.setAttribute('iR', new THREE.InstancedBufferAttribute(rnd4(n), 4)); g.instanceCount = n; const u = { uB: v(new V4()), uK: v(k), uCol: v(c), uTime: U.uTime }; const m = put(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: dotVS, fragmentShader: dotFS, uniforms: u, ...add })), 12); m.visible = false; return { g, u, m, n }; };
    this.star = dot(1600, new V4(1400, 900, 1400, 1), new V3(1, 1, 1));
    { const n = 22, g = new THREE.InstancedBufferGeometry(), b = quadG(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); g.setAttribute('iR', new THREE.InstancedBufferAttribute(rnd4(n), 4)); g.instanceCount = n; this.shaftU = { uB: v(new V4()), uTime: U.uTime, uCol: v(new V3()) }; this.shaft = put(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: shaftVS, fragmentShader: shaftFS, uniforms: this.shaftU, ...add, side: THREE.DoubleSide })), 12); this.shaft.visible = false; }
    // space: rocks drifting about, and planets close enough to see the weather on
    { const [g, A] = inst(G.rock, 90, [['iP', 4], ['iQ', 4]]); this.rock = { g, A, m: put(new THREE.Mesh(g, mat(rockVS, rockFS)), 1) }; this.rock.m.visible = false; }
    const pm = (fs, vs, o) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { uSun: U.uSun, uSunC: U.uSunC, uAmb: U.uAmb, uTex: U.uTex, uA: v(new V3()), uB: v(new V3()), uK: v(new V4()) }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, ...o });
    this.planets = [0, 1, 2].map(() => { const m = put(new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), pm(planetFS, planetVS)), 6); m.visible = false; return m; });
    this.ring = put(new THREE.Mesh(new THREE.RingGeometry(1.4, 2.4, 96, 1), pm(ringFS, ringVS, { side: THREE.DoubleSide })), 6); this.ring.visible = false;
    // under the water the sky is the water, all the way round
    this.dome = put(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), mat(domeVS, domeFS, { side: THREE.BackSide, depthWrite: true })), 0); this.dome.visible = false;
    this.abyss = new Abyss(this, V, put); // snow, your own light, and what lives in the deep
    this.tfx = new TideFx(this, V, put); this.reefK = new Reef(this, V, put);
    this.cos = new Space(this, V, put); // and what is out in space (space.js)
    this.cell = { cor: null, fish: null, rock: null }; this.wasO = null; this.sub = 0; this.space = 0; this.under = false; this.lp = 1e9; this.top = 0;
  }
  // a new level came in. Make every part's sky once, so flying through them only mixes numbers
  setup(w) {
    this.w = w; this.idx = w ? WORLDS.indexOf(w) : -1; const { palette } = this.pal; if (!w || !w.sec) { this.parts = null; return; } this.W = w.sec.W || MELT;
    this.parts = w.parts.map((p) => { const L = { ...p.w, ...p.w.late }; return { at: p.at, q: p.q, lake: p.lake, P: palette(p.w), L: palette(L), wet: p.q.land[8] > 3 ? 1 : p.w.wet, sp: p.w.spark, wc: col(p.wc), wat: p.wat, storm: p.w.storm, flash: p.w.flash, rays: p.w.rays, lay: p.w.lay, like: p.w.like, chaos: p.w.chaos, late: p.q.day === 2 }; });
    this.cell = { cor: null, fish: null, rock: null };
  }
  // a made level only while nothing else is coming in. A world of its own (fathom.js) stays on through the light into the next one
  on() { const V = this.V; return !!this.parts && V.world === this.idx && (this.idx === MADE ? V.to === MADE : amp.sec === this.w.sec); }
  b0() { return this.w?.sec?.at ?? amp.s0; } // where the parts are counted from
  // how much of each part there is at s
  at(s, k) { return weights(this.parts, s - this.b0(), k, this.W); }
  // the ground's parts, for the shaders. A world's own parts stay under the ground after it is gone, until the next world puts its own land down (main.js amps)
  secU(f, O) { const U = this.V.U, L = f.L, P = f.P, b = f.at ?? amp.s0; U.uSecN.value = P.length; U.uSecW.value = f.W || MELT; for (let i = 0; i < MAXP; i++) { const j = Math.min(i, P.length - 1), l = L[j]; U.uSecS.value[i] = b + P[j].at - O; U.uSecL.value[i * 3].set(l[0], l[1], l[2], l[3]); U.uSecL.value[i * 3 + 1].set(l[4], l[5], l[6], l[7]); U.uSecL.value[i * 3 + 2].set(l[8], l[9], l[10], l[11]); U.uSecR.value[i].set(l[15], l[16], l[17], l[18]); } }
  // before the sky is worked out: mix the parts' skies, and the sea's clock and chop, for wherever the camera is
  frame(st, dt) {
    const V = this.V, U = V.U, w = WORLDS[V.world]?.own ? WORLDS[V.world] : WORLDS[MADE]; if (w !== this.w) this.setup(w); if (st.p?.s != null && V.world === MADE) this.last = { s: st.p.s, x: st.p.x }; // where the droplet got to, for the maker
    if (!this.on()) this.cos?.off();
    if (!this.on()) { if (this.was) { this.was = false; U.uUw.value.x = 0; U.uSecN.value = 0; sea.k = 1; sea.warp = false; chop(0); this.show(0, 0, 0); this.sub = 0; U.uWat2.value.x = 0; U.uDeep.value.set(1, 0, 0, 0); this.abyss?.off(); } if (amp.sec?.own) this.secU(amp.sec, V.O); return; }
    this.was = true; const P = this.parts, c = st.cam, p = st.p, O = V.O, k = this.at(c.s, this.k), kp = this.at(p.s ?? c.s, this.kp), { PAL, LATE, lerpPal } = this.pal;
    // the ground's parts, for the shaders
    this.secU(this.idx === MADE && amp.sec ? amp.sec : this.w.sec, O);
    // the sky: each part's, by how much of it there is round the camera
    const A = PAL[this.idx], B = LATE[this.idx]; lerpPal(A, P[0].P, P[0].P, 0); lerpPal(B, P[0].L, P[0].L, 0); let f = 1; for (let i = 1; i < P.length; i++) { const t = ss((c.s - this.b0() - P[i].at) / this.W + 0.5); if (t <= 0) break; lerpPal(A, A, P[i].P, t); lerpPal(B, B, P[i].L, t); }
    // the weather follows the part you are in
    let storm = 0, rays = 0, top = 0, wv = 0, ch = 0, gr = 0, sp = 0, cl = 0, wl = new V3(); for (let i = 0; i < P.length; i++) { const q = P[i], a = k[i], b = kp[i]; storm += q.storm * a; rays += q.rays * b; if (a > k[top]) top = i; wv += q.q.wv * b; ch += q.q.ch * b; sp += (q.q.kind === 4 ? 1 : 0) * a; cl += q.q.cl * a; wl.addScaledVector(q.wc, a); }
    w.storm = storm * (1 - this.sub); w.flash = w.storm > 0.2 ? 1 : 0; w.rays = Math.round(rays); w.lay = P[top].lay; w.like = this.sub > 0.5 ? 2 : P[top].like; w.airK = this.sub > 0.5 ? 15 : undefined; w.chaos = P[top].chaos; this.top = top;
    sea.warp = true; sea.k = wv; chop(ch); const Q = amp.sec(p.s ?? c.s); w.land[8] = Q[8];
    // under the water: the light goes green and close, the sun comes from above through it
    const Qc = amp.sec(c.s), lv = Qc[9] + (sea.up ? sea.up(c.x, c.s) : 0), sub = Qc[10] > 0.02 ? ss((lv - c.y + 0.4) / 1.6) * ss((Qc[10] - 0.25) / 0.5) : 0; this.sub = sub; this.lv = lv; this.space = sp;
    const mk = Qc[10] > 0.5 ? 1 - clamp(Qc[13], 0, 1) : 0; this.murk = mk; // water you can not see into
    U.uWat.value.set(wl.x, wl.y, wl.z, cl); U.uWat2.value.set(sub, wv, ch, mk);
    if (sub > 0) { const u = this.wet(A, wl, cl, clamp((lv - c.y) / 60, 0, 1), Math.max(0, lv - c.y)); if (mk > 0) { u.uFog += 0.034 * mk; u.uMist = Math.min(1, u.uMist + 0.5 * mk); u.uSunC.multiplyScalar(1 - 0.45 * mk); } lerpPal(A, A, u, sub); lerpPal(B, B, u, sub); }
    { const Uw = U.uUw.value, vx = p.vx || 0, vy = p.vy || 0, vs = p.vs || 40, l = Math.hypot(vx, vy, vs) || 1, L = this.lamp || (this.lamp = new V3(0, 0, -1)), kk = 1 - Math.exp(-dt * 3.2); Uw.x = sub; Uw.y = lv; Uw.z = sub * (1 - mk) * 0.115 * Math.exp(-Math.max(0, lv - c.y) * 0.0012); if (mk > 0) { U.uUwE.value.x += 0.034 * mk; U.uUwE.value.y += 0.034 * mk; U.uUwE.value.z += 0.034 * mk; }
      L.x += (vx / l * 0.7 - L.x) * kk; L.y += (vy / l * 0.6 - 0.16 - L.y) * kk; L.z += (-vs / l - L.z) * kk; const n = L.length() || 1; U.uUwD.value.set(L.x / n, L.y / n, L.z / n, sub * ss((lv - c.y - 70) / 200)); } // your lamp comes on as the sun goes, and points where you are going
    // for the shaders: how much of the sun's light got down to the camera, how bright the droplet is down here, how big the swell on the top is, and that the deep is on
    this.dm = sub > 0 ? Math.max(0, lv - c.y) : 0; U.uDeep.value.set(sub > 0 ? 1 + ((this.gC ?? 1) - 1) * sub : 1, (0.12 + 1.15 * ss((this.dm - 25) / 260)) * sub, Qc[14] || (w.own ? 0.9 : 0.35), 1);
    { const T = sea.t, ph = (b, w) => ((b * O + w * T) % TAU + TAU) % TAU; this.sheetU.uSwP.value.set(ph(SWELL[0][1], SWELL[0][2]), ph(SWELL[1][1], SWELL[1][2]), ph(SWELL[2][1], SWELL[2][2])); } /* the swell's phase, kept small for the picture */ U.uDeepC.value.copy(U.uCore.value);
  }
  // the palette under the water, made from the one above it. dm: metres down
  wet(A, c, cl, dp, dm = 0) {
    const u = this.up || (this.up = {}), { lerpPal } = this.pal, U = this.V.U; lerpPal(u, A, A, 0); const sl = clamp((A.uSunC.x * 0.3 + A.uSunC.y * 0.6 + A.uSunC.z * 0.1) / 2.4, 0.25, 1.15);
    this.sheetU.uSkZ.value.copy(A.uZen).lerp(A.uMid, 0.35).multiplyScalar(1.5); this.sheetU.uSkH.value.copy(A.uHor).multiplyScalar(1.25); { const S = this.sheetU.uSkS.value.copy(A.uSun); S.y = Math.max(S.y, 0.62); S.normalize(); }
    // the red goes first, then the green, then the blue thins out, and past the twilight there is little but what makes its own light (abyss.js). It never goes quite black: a film lit for night still has a blue in it
    const g = Math.exp(-dm * 0.0062), t1 = ss(dm / 210), t2 = ss((dm - 230) / 330), bc = (this._bc || (this._bc = new V3())).set(c.x, c.y, c.z).lerp(DEEPB, t1).lerp(NIGHTB, t2), lv = sl * (Math.pow(g, 0.9) * 0.50 + 0.10 + 0.24 * t1 + 1.45 * t2), up = sl * (Math.pow(g, 0.7) * 1.25 + 0.24 + 0.15 * t1 + 1.0 * t2), cu = this._cu || (this._cu = new V3());
    U.uUwC.value.copy(bc).multiplyScalar(lv); cu.copy(bc).lerp(this._sf || (this._sf = new V3(0.42, 0.86, 0.90)), 0.30 * (1 - t1)); U.uUwU.value.copy(cu).multiplyScalar(up); U.uUwE.value.set(0.016 - 0.004 * t1 + (1 - cl) * 0.02, 0.0066 - 0.0014 * t1 + (1 - cl) * 0.012, 0.0054 - 0.0014 * t1 + (1 - cl) * 0.011, 0.012); this.gC = Math.max(0.03, g);
    u.uZen.copy(U.uUwU.value); u.uMid.copy(U.uUwC.value).lerp(U.uUwU.value, 0.35); u.uHor.copy(U.uUwC.value); u.uSunC.multiply(new V3(0.62 - 0.2 * dp, 0.92 - 0.06 * dp, 0.97)).multiplyScalar(0.95 * this.gC); u.uAmb.set(bc.x * 0.8 + 0.035, bc.y * 0.8 + 0.05, bc.z * 0.8 + 0.06).multiplyScalar(sl * (Math.pow(g, 0.8) + 0.02));
    u.uSun.set(A.uSun.x * 0.42, Math.max(0.9, A.uSun.y), A.uSun.z * 0.42); u.uFog = 0.0021 + (1 - cl) * 0.011 + 0.0008 * t1; u.uMist = 0.4 - 0.2 * t1; u.uStar = 0; u.uCloud = 0; u.uAur = 0; u.uBH = 0; u.uGlow = 0; u.uDisc = 0; u.uNebK = 0; u.uPl.w = 0; u.uRing.set(0, 0, 0, 0); u.uDeck.z = 0; if (u.uMoon) u.uMoon.w = 0; return u;
  }
  // after the sky is worked out: the ground's colour changes where one part meets the next, the same way two worlds meet
  after(st, dt) {
    this.tfx.draw(st, dt); // moving water and splashes, in any world
    if (!this.on()) { this.reefK.off(); return; } const V = this.V, U = V.U, P = this.parts, c = st.cam, y = c.s - this.b0(); let i = 0; while (i + 1 < P.length && P[i + 1].at <= y) i++;
    let b = i; if (i + 1 < P.length && P[i + 1].at - y < y - P[i].at) b = i + 1; const A = P[Math.max(0, b - 1)], B = P[b], at = this.b0() + P[b].at, R = 1e6, pr = this.pr(V.pr);
    if (b === 0) U.uFront.value.set(0, 0, -9999, 0); else U.uFront.value.set(0, at - V.O + R, R, 1);
    const mix = (q, k) => q.late ? q.P[k].clone().lerp(q.L[k], pr) : q.P[k]; for (const [k, n] of [['sa', 'uSand'], ['sb', 'uSand2'], ['sv', 'uVein']]) { U[n + 'A'].value.copy(mix(b === 0 ? B : A, k)); U[n + 'B'].value.copy(mix(B, k)); }
    U.uWet.value.set(b === 0 ? B.wet : A.wet, B.wet); U.uSpark.value.set(b === 0 ? B.sp : A.sp, B.sp); U.uSeaA.value.set(Math.max(A.q.land[8], B.q.land[8]), Math.max(A.q.land[8], B.q.land[8]), -1e5, 1);
    this.draw(st, dt);
  }
  pr(v) { const t = clamp(((v ?? 0) - 0.22) / 0.56, 0, 1); return t * t * (3 - 2 * t); }
  show(w, u, s) { this.sheet.visible = !!w; if (!w) this.dome.visible = false; for (const l of [this.cor, this.rocks]) l.forEach((o) => { o.m.visible = !!w && o.g.instanceCount > 0; }); this.fish.m.visible = !!w && this.fish.g.instanceCount > 0; this.shaft.visible = false; /* the shafts are drawn from the waves now (aqua.js) */ this.star.m.visible = this.rock.m.visible = !!s; if (!s) { this.planets.forEach((m) => { m.visible = false; }); this.ring.visible = false; } }
  // everything this draws, for this frame
  draw(st, dt) {
    const V = this.V, U = V.U, P = this.parts, c = st.cam, O = V.O, q = V.q, near = 1500; let wet = false, sp = false; const y = c.s - this.b0();
    for (const p of P) { const a = p.at - near, b = (P[P.indexOf(p) + 1]?.at ?? 1e9) + near; if (y > a && y < b) { if (p.lake) wet = true; if (p.q.kind === 4) sp = true; } }
    this.show(wet, wet && this.sub > 0.02, sp && this.space > 0.01); this.dome.visible = wet && this.sub > 0.6; if (V.O !== this.wasO) { this.wasO = V.O; this.cell = { cor: null, fish: null, rock: null }; }
    if (wet) { this.sheetU.uC.value.set(c.x, c.y, c.s - O); this.reef(c, O, q); this.school(c, O, q); this.silt(st, dt); }
    if (wet && this.sub > 0.02) { this.shaftU.uB.value.set(c.x, 0, -(c.s - O), this.lv); this.shaftU.uCol.value.copy(U.uSunC.value).multiplyScalar(0.11 * this.sub).multiply(U.uWat.value.clone().addScalar(0.5)); }
    if (sp) this.cosmos(c, O, q);
    this.cos.draw(st, dt, sp ? this.space : 0);
    if (wet) this.abyss.draw(st, dt); else this.abyss.off();
    if (wet) this.reefK.draw(st, dt); else this.reefK.off(); // grass, flowercups, coils and mantles (reef.js)
    const R = this.sheetU.uRip.value; if (R.w > 0) { R.z += dt * 9; R.w = Math.max(0, R.w - dt * 0.7); }
  }
  // a patch of reef in every square of ground under the water, the same each time you pass
  // Under the water only what is ahead of you is drawn. From above, only what the water lets you see: the surface hides the floor once the way down to it is long enough (sheetFS works it out the same way)
  reef(c, O, q) {
    const S = 26, cx = Math.floor(c.x / S), cs = Math.floor(c.s / S), up = c.y - this.lv, above = this.sub <= 0 && up > 3, hb = above ? Math.ceil(up / 4) : 0, W = this.V.U.uWat, W2 = this.V.U.uWat2.value, mixy = (a, b, t) => a + (b - a) * t, kw = mixy(mixy(0.11, 0.014, W.value.w), 0.9, W2.w), key = cx + ',' + cs + ',' + q + ',' + hb + ',' + Math.round(Math.log2(kw) * 4); if (this.cell.cor === key) return; if (this.cell.cor == null || this.cellsOf !== this.w) { this.cells = new Map(); this.cellsOf = this.w; } this.cell.cor = key; if (this.cells.size > 1600) this.cells.clear(); const r = [6, 8, 10][q], cap = [90, 160, 220][q], n = this.cor.map(() => 0), rn = [0, 0, 0], rcap = [36, 70, 110][q];
    for (const [i, j] of RINGS) { if (i * i + j * j > r * r) break; const L = this.patch(cx + i, cs + j);
      for (const k of L.rocks) { if (above) { const D = Math.hypot(k[0] - c.x, k[2] - c.s, up); if (k[9] * kw * D / (hb * 4) > 5) continue; } const o = this.rocks[k[6]], at = rn[k[6]]; if (at >= rcap) continue; rn[k[6]]++; o.A.iP.array.set([k[0], k[1], -(k[2] - O), k[3]], at * 4); o.A.iS.array.set([k[4], k[5], k[7], k[8]], at * 4); }
      for (const p of L) { if (above) { const D = Math.hypot(p[0] - c.x, p[2] - c.s, up); if (p[7] * kw * D / (hb * 4) > 5) continue; } const o = this.cor[p[6]], at = n[p[6]]; if (at >= cap) continue; n[p[6]]++; o.A.iP.array.set([p[0], p[1], -(p[2] - O), p[3]], at * 4); o.A.iS.array.set([p[4], p[5], p[6] === 4 ? 0.9 : p[6] === 1 ? 0.14 : 0, p[6]], at * 4); } }
    this.rocks.forEach((o, i) => { o.g.instanceCount = rn[i]; o.A.iP.needsUpdate = o.A.iS.needsUpdate = true; o.m.visible = rn[i] > 0; });
    this.cor.forEach((o, i) => { o.g.instanceCount = n[i]; o.A.iP.needsUpdate = o.A.iS.needsUpdate = true; o.m.visible = n[i] > 0; });
  }
  // what stands and grows in one square. Rocks first: x, foot, s, turn, how wide, how high, which shape, a number of its own, colour, how deep.
  // Then what grows: x, floor, s, turn, size, colour, kind, how deep. Nearly all of the coral is on rock, the way it is in the sea, and everything goes down into what it stands on, on its low side as well
  patch(X, Z) {
    const id = X + ',' + Z, old = this.cells.get(id); if (old) return old; const S = 26, L = []; L.rocks = []; this.cells.set(id, L); const R = hash(X, Z), s0 = (Z + R()) * S; const kk = this.at(s0, this.kp), sum = (f) => this.parts.reduce((a, p, m) => a + f(p.q) * (p.lake ? 1 : 0) * kk[m], 0), cor = sum((q) => q.cor), kl = sum((q) => q.kelp || 0); let m = Math.floor((1 + R() * 7) * cor + kl * (1 + R() * 4)); if (Math.abs(X * S) > 900) return L;
    const deepAt = (x, s) => { const Q = amp.sec(s); return Q[10] > 0.6 ? Q[9] - floorAt(x, s) : 0; }, low = (f, x, s, r, n) => { let g = f(x, s); for (let i = 0; i < n; i++) g = Math.min(g, f(x + Math.cos(i / n * TAU) * r, s + Math.sin(i / n * TAU) * r)); return g; }; // the lowest ground anywhere under its foot
    const field = 0.5 + 0.5 * Math.sin(X * 0.53 + Math.sin(Z * 0.31) * 1.7) * Math.cos(Z * 0.41 + X * 0.17); // they come in fields, with open sand between
    const rn = R() < 0.12 + 0.78 * field * Math.min(1, 0.35 + cor + kl * 0.4) ? 1 + Math.floor(R() * 3.2 * (0.3 + 0.7 * field)) : 0; for (let t = 0; t < rn; t++) { const x = (X + 0.15 + R() * 0.7) * S, s = (Z + 0.15 + R() * 0.7) * S, d = deepAt(x, s), a = R(), b = R(), c = R(), e = R(), hu = R(); if (d < 5) continue;
      const off = Math.abs(x - pathX(s)), w = (1.6 + a * a * 5.5) * (off < 30 ? 0.7 : 1) * (d > 90 ? 1.7 : 1), h = Math.min(w * (0.38 + b * 0.75), d * 0.4, off < 26 ? 1.7 : 99); const g0 = low(floorAt, x, s, w * 1.25, 8) - 0.12; if (floorAt(x, s) - g0 > h * 0.55) continue; /* too steep: a rock would have slid down it */ L.rocks.push([x, g0, s, c * TAU, w, h, Math.floor(e * RV), hu, Math.floor(hu * 8), d]); }
    const stand = (x, s) => { let g = floorAt(x, s); for (const k of L.rocks) { const dx = (x - k[0]) / k[4], dz = -(s - k[2]) / k[4]; if (dx * dx + dz * dz > 1.7) continue; const c = Math.cos(k[3]), n = Math.sin(k[3]), t = rockY(k[6], c * dx - n * dz, n * dx + c * dz); if (t > 0) g = Math.max(g, k[1] + t * k[5]); } return g; }; // sand or rock, whichever is on top
    for (let t = 0; t < m; t++) { let x = (X + R()) * S, s = (Z + R()) * S; const a = R(), b = R(), c = R(), e = R(), f = R(), hue = Math.floor(R() * 8), kr = R(); let d = deepAt(x, s); if (d < 1.5) continue;
      const weed = d > 14 && a < 0.28 + 0.62 * kl, kind = weed ? 4 : [0, 0, 1, 2, 2, 3, 5][Math.floor(b * 7)], sc = (weed ? Math.min((0.7 + c * 0.8) * (1 + kl * 0.9), (d - 2.5) / 17) : 0.6 + c * 1.3) * Math.min(1, d / 5), foot = [0.75, 0.3, 1.7, 1.0, 0.7, 0.6][kind] * sc;
      if (L.rocks.length && kr < (weed ? 0.5 : 0.92)) { const k = L.rocks[Math.floor(f * L.rocks.length)], q = Math.sqrt(e) * 0.8, an = kr * 97, u = Math.cos(an) * q, v = Math.sin(an) * q, cc = Math.cos(k[3]), sn = Math.sin(k[3]), wx = cc * u + sn * v, wz = -sn * u + cc * v; x = k[0] + wx * k[4]; s = k[2] - wz * k[4]; d = deepAt(x, s); }
      else if (!weed && kr > 0.35) continue; // hardly any coral starts on bare sand
      const y = low(stand, x, s, foot, 8) - 0.06 - 0.12 * sc; if (stand(x, s) - y > [1.0, 0.7, 1.1, 0.9, 2.2, 0.9][kind] * sc) continue; /* nothing that would have to stand half buried or half in the water */ L.push([x, y, s, f * TAU, sc, hue, kind, d]); }
    return L;
  }
  // the top of the rock at x, s, if there is one there
  rockTop(x, s) { const S = 26, cx = Math.floor(x / S), cs = Math.floor(s / S); let top = -1e9; if (!this.cells || this.cellsOf !== this.w) return top; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const L = this.cells.get((cx + i) + ',' + (cs + j)); if (!L) continue; for (const k of L.rocks) { const dx = (x - k[0]) / k[4], dz = -(s - k[2]) / k[4]; if (dx * dx + dz * dz > 1.7) continue; const c = Math.cos(k[3]), n = Math.sin(k[3]), y = rockY(k[6], c * dx - n * dz, n * dx + c * dz); if (y > 0) top = Math.max(top, k[1] + y * k[5]); } } return top; }
  // schools of fish, each going round and round its own spot. They do not follow you
  school(c, O, q) {
    if (this.w.own) { this.fish.g.instanceCount = 0; this.fish.m.visible = false; return; } // the deep has its own (abyss.js)
    const S = 80, cs = Math.floor(c.s / S), key = cs + ',' + q; if (this.cell.fish === key) return; this.cell.fish = key; const cap = [220, 380, 520][q], A = this.fish.A; let n = 0;
    for (const j of [0, 1, -1, 2, 3, -2, 4, 5, -3, 6, 7, -4, 8, 9]) { if (n >= cap) break; const Z = cs + j, R = hash(Z, 77), s0 = (Z + 0.5) * S, kk = this.at(s0, this.kp), fd = this.parts.reduce((a, p, m) => a + p.q.fish * (p.lake ? 1 : 0) * kk[m], 0), m = Math.floor(R() * 2 + fd * 0.35);
      for (let t = 0; t < m && n < cap; t++) { const s = (Z + R()) * S, x = pathX(s) + (R() - 0.5) * R() * 640, g = height(x, s), Q = amp.sec(s), d = Q[10] > 0.6 ? Q[9] - g : 0; const kind = Math.floor(R() * FISH.length), many = 8 + Math.floor(R() * 22), big = 0.8 + R() * 1.4, rr = 3 + R() * 6, sp = (0.25 + R() * 0.35) * (R() < 0.5 ? -1 : 1), yy = g + 2 + R() * Math.max(0, d - 6); if (d < 5) continue;
        for (let f = 0; f < many && n < cap; f++, n++) { A.iA.array.set([x + (R() - 0.5) * 3, yy + (R() - 0.5) * rr * 0.5, -(s - O) + (R() - 0.5) * 3, R() * TAU], n * 4); A.iB.array.set([rr * (0.55 + R() * 0.6), sp * (0.9 + R() * 0.2), big * (0.8 + R() * 0.4), kind], n * 4); } } }
    this.fish.g.instanceCount = n; A.iA.needsUpdate = A.iB.needsUpdate = true; this.fish.m.visible = n > 0;
  }
  // low over the sea floor your wake lifts the fine sand off it. It hangs, spreads and drifts with the water
  silt(st, dt) {
    const p = st.p; if (!(dt > 0) || p.y == null || !this.under || st.hide) return; const V = this.V, h = p.y - floorAt(p.x, p.s), k = clamp(1 - (h - 1.5) / 9, 0, 1) * clamp(((p.vs || 0) - 14) / 26, 0, 1); if (k <= 0) return;
    const c = V.sandCol(0.8), g = this._sg || (this._sg = [0]); g[0] += dt * 34 * k * [0.5, 0.8, 1][V.q]; while (g[0] > 1) { g[0]--; const d = Math.random() < 0.5 ? -1 : 1, b = Math.random() * dt, x = p.x + d * (0.6 + Math.random() * 2.6), s = p.s - 3 - Math.random() * 5 - p.vs * b; V.part(x, floorAt(x, s) + 0.3 + Math.random() * 0.8, s, d * (1.2 + 2.4 * Math.random()), 0.6 + 1.4 * Math.random() * k, p.vs * 0.10, c, 0.07 + 0.07 * k, 1.1 + 1.6 * Math.random(), 2.2 + 2 * Math.random(), 0.15, 1.7); }
  }
  // the near stars, rocks and planets
  cosmos(c, O, q) {
    const U = this.V.U, sp = this.space; this.star.u.uB.value.set(c.x, c.y, -(c.s - O), 0); this.star.g.instanceCount = Math.round([700, 1100, 1600][q] * sp); this.star.u.uCol.value.setScalar(sp);
    const S = 260, cs = Math.floor(c.s / S), key = cs + ',' + q; if (this.cell.rock !== key) { this.cell.rock = key; const A = this.rock.A; let n = 0; for (let j = -6; j <= 12; j++) { const Z = cs + j, R = hash(Z, 31), s0 = (Z + 0.5) * S, kk = this.at(s0, this.kp), rk = this.parts.reduce((a, p, m) => a + p.q.rk * (p.q.kind === 4 ? 1 : 0) * kk[m], 0), m = Math.round(R() * 6 * rk);
      for (let t = 0; t < m && n < 90; t++, n++) { const side = R() < 0.5 ? -1 : 1, x = side * (90 + R() * 900), s = (Z + R()) * S, g = Math.max(height(x, s), height(0, s)), big = R() < 0.15 ? 25 + R() * 45 : 3 + R() * 14; A.iP.array.set([x, g + 60 + R() * 520, -(s - O), big], n * 4); A.iQ.array.set([R() - 0.5, R() - 0.5, R() - 0.5, R() * TAU], n * 4); } }
      this.rock.g.instanceCount = n; A.iP.needsUpdate = A.iQ.needsUpdate = true; }
    // planets ride along with the sky, far enough off to be behind everything
    const top = this.parts[this.top].q, np = top.kind === 4 ? top.pl : 0, cam = this.V.cam.position, pw = this.parts[this.top], dirs = [[0.42, 0.16, -0.9], [-0.8, 0.1, -0.6], [0.1, 0.36, -0.93]], size = [1900, 900, 520], Uc = [pw.P.uPlA, pw.P.uPlB, pw.P.uPlC, pw.P.uNeb1, pw.P.uNeb2];
    this.planets.forEach((m, i) => { m.visible = i < np; if (!m.visible) return; const d = new V3(...dirs[i]).normalize(), D = 6800; m.position.copy(cam).addScaledVector(d, D); m.scale.setScalar(size[i]); m.rotation.set(0.3 + i, U.uTime.value * 0.004 * (i + 1), 0.2 * i); const u = m.material.uniforms; u.uA.value.copy(Uc[i % 5]); u.uB.value.copy(Uc[(i + 2) % 5]).lerp(new V3(1, 1, 1), 0.25); u.uK.value.set(i === 1 ? 1 : 0, i * 0.37, sp, 0); });
    this.ring.visible = np > 0; if (np) { const m = this.planets[0]; this.ring.position.copy(m.position); this.ring.scale.setScalar(size[0]); this.ring.rotation.set(-1.15, 0.25, 0.3); const u = this.ring.material.uniforms; u.uA.value.copy(Uc[0]); u.uB.value.copy(Uc[3]); u.uK.value.set(0, 0, sp * 0.85, 0); }
  }
  // the top of the water at x, s if the droplet is on top of it (not under it), for the camera. Null if there is none
  camWater(x, s, p) { if (!this.on() || typeof amp.sec !== 'function' || p.uw) return null; const Q = amp.sec(s); if (Q[10] < 0.5) return null; const t = Q[9] + swell(x, s, sea.t, Q[14])[0] + (sea.up ? sea.up(x, s) : 0); return p.y >= t - 0.5 ? t : null; }
  // the droplet in the water, and in space. Called after each step of the droplet
  move(p) {
    if (!this.on() || typeof amp.sec !== 'function') return; const Qp = amp.sec(p.s), lv = Qp[10] > 0.5 ? Qp[9] + (sea.up ? sea.up(p.x, p.s) : 0) : NONE, k = this.at(p.s, this.kp); let gr = 0; this.parts.forEach((q, i) => { gr += q.q.grav * k[i]; }); this.lp = lv;
    const g = p.fall ? FALL_G : FLOAT_G, d = lv - p.y, was = this.under; this.under = lv > NONE + 1 && d > 0;
    if (this.under) { const rt = this.rockTop(p.x, p.s) + 1.3; if (p.y < rt) { p.y += (rt - p.y) * (1 - Math.exp(-DT * 16)); if (p.vy < 4) p.vy = 4; } } // rock is rock: you ride up over it
    if (this.under) { // it floats you up, and lets you dive when you hold
      // deep down the water holds you less and you go slower, the way everything does down there
      const dk = ss((d - 50) / 450), want = p.fall ? 20 + 6 * dk : -(this.w.own ? 17 : 30) * ss(d / 3.5) * (1 - 0.45 * dk), dr = Math.exp(-DT * (p.fall ? 0.9 : 1.6)); p.vy += (g - want) * DT; p.vy *= dr; p.vx *= Math.exp(-DT * 0.8); if (p.vs < 46) p.vs += (46 - p.vs) * DT * 1.2; p.vs *= Math.exp(-DT * 0.05); p.water = Math.min(1, p.water + DT * 0.06);
      const tv = 41 - 6 * dk; if (p.vs > tv && !(p.boost > 0) && !(p.cur > 0.3)) p.vs += (tv - p.vs) * DT * 2.4;
    } else if (gr < 0.999 && !p.grounded && !p.ride) p.vy += Math.min(g, p.gNow ?? g) * (1 - Math.max(0, gr)) * DT; // out past the sky things weigh less
    if (this.w === WORLDS[DEEP]) fmove(p, DT); else p.cur = 0; // the currents, in the deep (fathom.js)
    if (was !== this.under && lv > NONE + 1) { const v = Math.abs(p.vy); this.sheetU.uRip.value.set(p.x, p.s - this.V.O, 0, Math.min(1.4, 0.3 + v * 0.03)); if (v > 3) { this.V.burst(p.x, lv + 0.3, p.s, Math.round(10 + v), 6 + v * 0.3, new V3(0.85, 0.95, 1).multiplyScalar(1.1), 0, 0.35, 0.8, p.vs * 0.6, 22); this.ev('split', { v: Math.min(1.5, 0.4 + v * 0.03), wet: 1 }); } }
  }
}
