// Out in space: everything you fly past up there. spacelay.js says where it all is and what it does to you, this draws it.
// Worlds with air that glows at the edge where the sun gets round it, rings that throw their shadow on the world and catch its shadow back,
// moons going round, belts of rocks that turn as they drift, clouds of gas to fly into, comets, a black hole that bends the light round it,
// a star close enough to burn, stars far off that flare, and now and then one that falls. deep.js calls in here, so it only runs in a made level.
import * as THREE from './three.module.js';
import { HEAD } from './shaders.js';
import { WORLDS, MADE } from './worlds.js';
import { sync, lay, moonAt, rockAt, cometAt, rnd, move as spmove } from './spacelay.js';
import { SpaceSound } from './spacesnd.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const col = (h) => { const c = new THREE.Color(h); return new V3(c.r, c.g, c.b); };
// the colours of each kind of world: ground, the other ground, a third for storms and spots, and its air
const PK = [
  [['#d9b48a', '#8c5a3c', '#f4e2c4', '#ffcf9a'], ['#9fb8d8', '#4a5f8c', '#e8f0ff', '#9cc8ff'], ['#c9a6d8', '#6a4a8c', '#f4e8ff', '#d6b0ff']], // gas
  [['#e8d6a8', '#a8865a', '#fff4dc', '#ffe0a8'], ['#d8c8b8', '#8a7466', '#fff8ee', '#ffd8c0']], // ringed
  [['#8a8490', '#4a4652', '#b8b2bc', '#a8b8ff'], ['#a08068', '#5a4436', '#d0b8a0', '#ffc8a0']], // stone
  [['#dceeff', '#8ab4dc', '#ffffff', '#a8e4ff'], ['#d8f4f0', '#6cb0b8', '#f0ffff', '#9cf0e8']], // ice
  [['#3a2a2a', '#1c1418', '#ff7a2a', '#ff9a5a'], ['#2e2a34', '#16121a', '#ff5a3a', '#ff8a6a']], // ember
].map((v) => v.map((q) => q.map(col)));

// ---- shaders
const LIGHT = `uniform vec4 uLP; uniform vec3 uLPC,uKL;
vec3 near(vec3 P,vec3 N){ if(uLP.w<=0.) return vec3(0.); vec3 q=uLP.xyz-P; float d=length(q); return uLPC*uLP.w*max(dot(N,q/d)*.8+.2,0.)/(1.+d*d*.00004); }
vec4 tri(vec3 p,vec3 n,float k){ vec3 w=pow(abs(n),vec3(4.)); w/=w.x+w.y+w.z; return tx(p.yz*k)*w.x+tx(p.zx*k+.31)*w.y+tx(p.xy*k+.67)*w.z; }
float ringD(float u,float sd){ float g=ts(vec2(u*1.7+sd,.37)).r*.45+ts(vec2(u*5.3+sd*.3,.71)).g*.35+ts(vec2(u*9.7+sd*.7,.19)).b*.18; g=smoothstep(.25,.85,g); g*=.35+.65*smoothstep(.0,.035,abs(u-.63))+.0; g*=1.-.7*smoothstep(.02,.0,abs(u-.28)); return g*smoothstep(0.,.06,u)*smoothstep(1.,.9,u); }`;
const plVS = `varying vec3 vW,vO,vN; void main(){ vO=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const plFS = `${HEAD}${LIGHT}uniform vec3 uCa,uCb,uCc,uAc; uniform vec4 uK,uC,uRg; uniform vec3 uRn; varying vec3 vW,vO,vN;
void main(){ vec3 N=normalize(vN), rp=vW-cameraPosition; float D=length(rp); vec3 Vd=-rp/D, L=uKL, o=normalize(vO); int k=int(uK.x+.5); float sd=uK.y, fine=smoothstep(uC.w*9.,uC.w*2.,D);
  vec4 a=tri(o+sd,o,.55), b=tri(o*2.3+sd,o,.9); vec3 al; float em=0.;
  if(k<=1){ // bands of weather, pulled about by the storms in them, and one great storm
    float lat=o.y+(a.r-.5)*.09*(k==1?.6:1.)+(b.g-.5)*.035, bd=sin(lat*(k==1?19.:13.)+sd*7.)*.5+.5, b2=sin(lat*41.+a.g*3.)*.5+.5; al=mix(uCa,uCb,smoothstep(.15,.85,bd)); al=mix(al,uCc,b2*b2*.35);
    vec3 sp=normalize(vec3(cos(sd*9.),-.32+.1*sin(sd*5.),sin(sd*9.))); float e=length((o-sp)*vec3(1.,2.2,1.)); al=mix(al,uCc*1.05,smoothstep(.2,.08,e+(b.r-.5)*.08)*.8); al*=.9+.2*b.b; }
  else if(k==2){ float m=smoothstep(.42,.6,a.r+b.g*.3); al=mix(uCa,uCb,m*.8); vec4 c=tri(o*4.+sd,o,1.); float cr=smoothstep(.70,.78,c.r), rim=smoothstep(.62,.7,c.r)*(1.-cr); al=al*(1.-cr*.35)+uCc*rim*.35*fine+uCc*.1*fine*(tri(o*11.,o,1.).g-.5); }
  else if(k==3){ al=mix(uCa,uCb,smoothstep(.45,.75,a.g)*.6); float cr=smoothstep(.035,.0,abs(b.r-.5))+smoothstep(.02,.0,abs(tri(o*3.1,o,1.).g-.5))*.6*fine; al=mix(al,uCb*.55,cr*.7); }
  else { float v=smoothstep(.06,.0,abs(a.r-.5)+(b.g-.5)*.04)+smoothstep(.04,.0,abs(b.r-.5))*.5; al=mix(uCa,uCb,smoothstep(.3,.7,b.b))*.6; em=v; }
  // the sun on it, soft where day goes to night, and where the ring is between it and the sun, the ring's shadow
  float nl=dot(N,L), lit=smoothstep(-.06,.5,nl)*(k<=1?mix(.62,1.,pow(max(dot(N,Vd),0.),.35)):1.);
  if(uRg.z>.5){ float dn=dot(L,uRn); if(abs(dn)>.01){ float t=dot(uC.xyz-vW,uRn)/dn; if(t>0.){ float r=length(vW+L*t-uC.xyz); float u=(r-uRg.x)/(uRg.y-uRg.x); if(u>0.&&u<1.) lit*=1.-.72*ringD(u,sd); } } }
  vec3 c=al*(uSunC*lit*1.05+uAmb*.10+uAc*.035+near(vW,N))+uAc*uAmb*.05;
  if(k==3){ vec3 H=normalize(L+Vd); c+=uSunC*pow(max(dot(N,H),0.),60.)*.5*lit; }
  if(k==4) c+=uCc*em*(1.6-lit*1.1)*(.7+.3*sin(uTime*.7+a.b*20.));
  // the thin air at the edge, lit where the sun gets round
  float rim=pow(1.-max(dot(N,Vd),0.),2.6); c+=uAc*rim*smoothstep(-.3,.4,nl)*.55;
  c=mix(skyBase(normalize(rp)),c,uK.w); gl_FragColor=vec4(c,0.); }`;
// the air round a world, worked out along every ray through it, so it glows thickest at the edge and you can fly in it
const airVS = `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const airFS = `${HEAD}uniform vec4 uC,uAt; uniform vec3 uAc,uKL; varying vec3 vW;
void main(){ vec3 ro=cameraPosition-uC.xyz, rd=normalize(vW-cameraPosition); float A=uAt.x, R=uC.w, b=dot(ro,rd), h=b*b-dot(ro,ro)+A*A; if(h<0.) discard; h=sqrt(h); float t0=max(-b-h,0.), t1=-b+h;
  float h2=b*b-dot(ro,ro)+R*R; if(h2>0.){ float tp=-b-sqrt(h2); if(tp>0.) t1=min(t1,tp); } if(t1<=t0) discard;
  float H=(A-R)*.38, sum=0., li=0., e0=exp(-(A-R)/H); vec3 L=uKL; for(int i=0;i<6;i++){ vec3 p=ro+rd*mix(t0,t1,(float(i)+.5)/6.); float r=length(p), d=max(exp(-max(r-R,0.)/H)-e0,0.)/(1.-e0); sum+=d; li+=d*(.1+.9*smoothstep(-.42,.42,dot(p/r,L))); }
  float seg=(t1-t0)/6., od=sum*seg/(A-R), lk=li/max(sum,1e-4); float mie=1.+pow(max(dot(rd,L),0.),7.)*3.;
  vec3 c=uAc*(uSunC*.9*lk*mie+uAmb*.4)*(1.-exp(-od*1.3))*uAt.z*1.4; gl_FragColor=vec4(c,0.); }`;
const ringVS = `uniform vec4 uC,uRg; uniform vec3 uRn; varying vec3 vW; varying float vU;
void main(){ vec3 n=normalize(uRn), e1=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))), e2=cross(n,e1); float r=length(position.xy); vec2 d=position.xy/r; float R=mix(uRg.x,uRg.y,r-1.); vU=r-1.;
  vW=uC.xyz+(e1*d.x+e2*d.y)*R; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const ringFS = `${HEAD}${LIGHT}uniform vec4 uC,uRg,uK; uniform vec3 uRn,uCa,uCb; varying vec3 vW; varying float vU;
void main(){ float u=vU, w=fwidth(u)*3.; float g=ringD(u,uK.y); g=mix(g,.4*smoothstep(0.,.06,u)*smoothstep(1.,.9,u),clamp(w*8.,0.,1.)); float a=g*.5*smoothstep(12.,90.,length(vW-cameraPosition)); if(a<.004) discard;
  vec3 L=uKL, rp=vW-cameraPosition, rd=normalize(rp), oc=vW-uC.xyz; float b=dot(oc,L), h=b*b-dot(oc,oc)+uC.w*uC.w, sh=(h>0.&&b<0.)?.12:1.; // the world's shadow across it
  float li=(.25+.55*abs(dot(normalize(uRn),L)))*sh, back=pow(max(dot(rd,L),0.),6.)*.8*sh; vec3 c=mix(mix(uCa,uCb,ts(vec2(u*9.,.5)).r),vec3(.9,.88,.84),.35)*(uSunC*(li+back)*.42+uAmb*.3+near(vW,normalize(uRn)))*uK.w; c*=.85+.3*ts(vW.xz*.05).r;
  gl_FragColor=vec4(c*a,a*uK.w); }`;
// moons and rocks: hard stone in a hard light. Rocks turn as they go
const rockVS = `${HEAD}attribute vec4 iP,iQ; varying vec3 vW,vN,vL; varying float vT; vec3 rot(vec3 v,vec3 k,float a){ return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a)); }
void main(){ vec3 k=normalize(iQ.xyz+1e-4); float a=iQ.w; vec3 p=rot(position,k,a)*iP.w; vN=rot(normal,k,a); vL=position; vT=fract(iQ.x*13.7+iQ.z*7.3); vW=iP.xyz+p; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const rockFS = `${HEAD}${LIGHT}uniform vec3 uTint; varying vec3 vW,vN,vL; varying float vT;
void main(){ vec3 N=normalize(vN), rp=vW-cameraPosition, Vd=-normalize(rp), L=uKL; vec4 a=tri(vL*1.3+vT*7.,N,.5), b=tri(vL*4.1,N,.8);
  vec3 al=mix(vec3(.16,.15,.16),vec3(.36,.33,.31),smoothstep(.3,.75,a.r))*mix(vec3(1.),uTint,.35+.3*vT); al*=.82+.3*b.g; al=mix(al,al*.55,smoothstep(.62,.72,b.r)*.6);
  float nl=dot(N,L), lit=smoothstep(-.02,.35,nl); float rim=pow(1.-max(dot(N,Vd),0.),3.);
  vec3 c=al*(uSunC*lit*.8+uAmb*.35+near(vW,N))+uNeb2*rim*.22*(1.-lit)+uSunC*rim*lit*.18; gl_FragColor=vec4(fogged(c,rp,200.),0.); }`;
// soft billboards: the clouds of gas, comet heads and other glows
const puffVS = `attribute vec4 iP,iC; varying vec2 vU; varying vec4 vC; varying float vF;
void main(){ vU=position.xy; vC=iC; vec4 v=viewMatrix*vec4(iP.xyz,1.); float D=-v.z; vF=smoothstep(iP.w*.06,iP.w*.5,D)*smoothstep(8800.,6000.,D); float c=cos(iC.z*6.283), s=sin(iC.z*6.283); v.xy+=mat2(c,-s,s,c)*position.xy*iP.w; gl_Position=projectionMatrix*v; }`;
const puffFS = `${HEAD}uniform vec3 uN1,uN2; varying vec2 vU; varying vec4 vC; varying float vF;
void main(){ float r=length(vU); if(r>1.||vF<.003) discard; vec2 q=vU*.38+vC.zx*3.1; float n=tx(q+uTime*.002).r*.62+tx(q*2.3-vec2(uTime*.003,0.)).g*.48; float a=smoothstep(1.,.15,r)*smoothstep(.3,.95,n+(1.-r)*.35)*vF;
  if(vC.w>1.5){ // a glow: a hot middle and a soft halo, with four little spikes
    float k=exp(-r*r*40.)*3.+exp(-r*r*6.)*.6+exp(-r*3.)*.25+(exp(-abs(vU.x)*40.)+exp(-abs(vU.y)*40.))*exp(-r*2.5)*.4; gl_FragColor=vec4(mix(uN1,uN2,vC.x)*k*vC.y*vF,0.); return; }
  vec3 c=mix(uN1,uN2,smoothstep(.3,.8,n+vC.x*.5-.25)); float dark=step(.5,vC.w); gl_FragColor=vec4(c*a*vC.y*(1.-dark),a*.55*dark+a*.04); }`;
// comet tails: one straight and blue, pushed off by the sun, one wide and pale that curves behind
const tailVS = `attribute vec4 iH,iA,iB; varying vec2 vU; varying float vK,vF;
void main(){ float u=position.y+.5; vec3 c=iH.xyz+iA.xyz*u+iB.xyz*u*u, tg=normalize(iA.xyz+2.*iB.xyz*u+1e-4), vd=normalize(cameraPosition-c), sd=normalize(cross(tg,vd)); float w=iA.w*(.18+pow(u,.6)*1.4);
  vU=vec2(position.x,u); vK=iB.w; vF=iH.w; gl_Position=projectionMatrix*viewMatrix*vec4(c+sd*position.x*w,1.); }`;
const tailFS = `${HEAD}varying vec2 vU; varying float vK,vF; void main(){ float u=vU.y, x=vU.x; float n=tx(vec2(x*.6+vK*.3,u*.5-uTime*.22)).r*.7+tx(vec2(x*1.7,u*1.4-uTime*.4)).g*.5; float a=pow(1.-u,1.6)*smoothstep(1.,.1,abs(x))*(.45+.7*n)*smoothstep(0.,.04,u)*vF;
  vec3 c=vK<.5?vec3(.45,.75,1.35):vec3(1.25,1.08,.85); gl_FragColor=vec4(c*a*(vK<.5?.9:.6),0.); }`;
// a falling star: a short line, bright at its head
const fallVS = `attribute vec4 iA,iB; varying vec2 vU; varying float vA; void main(){ vec4 h=viewMatrix*vec4(iA.xyz,1.), t=viewMatrix*vec4(iB.xyz,1.); vec2 d=normalize(h.xy/h.z-t.xy/t.z+1e-5), n=vec2(-d.y,d.x); float u=position.y+.5; vec4 v=mix(t,h,u); v.xy+=n*position.x*iB.w*(-v.z)*.0016; vU=vec2(position.x,u); vA=iA.w; gl_Position=projectionMatrix*v; }`;
const fallFS = `varying vec2 vU; varying float vA; void main(){ float a=pow(vU.y,2.2)*smoothstep(1.,0.,abs(vU.x))*vA; gl_FragColor=vec4(vec3(.85,.92,1.2)*a*2.4,0.); }`;
// the stars far off that flare now and then
const flareVS = `attribute vec4 iD; uniform float uK,uTime; varying vec2 vU; varying float vB,vS; void main(){ vU=position.xy; vec3 P=cameraPosition+normalize(iD.xyz)*7600.; vec4 v=viewMatrix*vec4(P,1.); float t=uTime*(.25+iD.w*.3)+iD.w*61.; float f=pow(max(sin(t),0.),36.); vB=(.55+.45*sin(uTime*(2.+iD.w*3.)+iD.w*40.)*.3+f*2.2)*uK; vS=iD.w;
  v.xy+=position.xy*(-v.z)*(.006+.012*f+.004*iD.w); gl_Position=projectionMatrix*v; }`;
const flareFS = `varying vec2 vU; varying float vB,vS; void main(){ vec2 q=vU; float r=length(q); if(r>1.) discard; float c=exp(-r*r*90.)*2.5+exp(-r*r*14.)*.35, sp=(exp(-abs(q.x)*60.)*exp(-abs(q.y)*2.6)+exp(-abs(q.y)*60.)*exp(-abs(q.x)*2.6)); vec2 g=mat2(.707,-.707,.707,.707)*q; sp+=(exp(-abs(g.x)*90.)*exp(-abs(g.y)*5.)+exp(-abs(g.y)*90.)*exp(-abs(g.x)*5.))*.35;
  vec3 col=mix(vec3(.72,.82,1.15),vec3(1.15,.9,.7),fract(vS*7.)); gl_FragColor=vec4(col*(c+sp*.7)*vB*smoothstep(1.,.6,r),0.); }`;
// a black hole. Every ray that passes near it is bent, so the sky behind it wraps round, and the disc of light round it shows over the top and under the bottom
const holeVS = `uniform vec4 uC; varying vec3 vW; void main(){ vec3 c=uC.xyz, f=normalize(cameraPosition-c), r=normalize(cross(vec3(0.,1.,0.),f)), u=cross(f,r); vW=c+(r*position.x+u*position.y)*uC.w*18.+f*uC.w*2.; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const holeFS = `${HEAD}uniform vec4 uC,uK; uniform vec3 uHn; varying vec3 vW;
void main(){ vec3 rd=normalize(vW-cameraPosition), p=(cameraPosition-uC.xyz)/uC.w; float b=dot(p,rd), h=b*b-dot(p,p)+256.; if(h<0.) discard; float t0=max(-b-sqrt(h),0.); p+=rd*t0; vec3 v=rd; vec3 n=normalize(uHn);
  vec3 hv=cross(p,v); float h2=dot(hv,hv), sd=dot(p,n), T=1.; vec3 col=vec3(0.); int N=int(uK.x);
  for(int i=0;i<64;i++){ if(i>=N) break; float r2=dot(p,p), r=sqrt(r2); if(r<1.){ T=0.; break; } if(r>16.5&&dot(p,v)>0.) break; float dt=clamp(r*.16,.04,2.6); v+=-1.5*h2*p/(r2*r2*r)*dt; vec3 q=p+v*dt; float s2=dot(q,n);
    if(sd*s2<0.){ vec3 x=mix(p,q,sd/(sd-s2)); float R=length(x); if(R>2.4&&R<9.){ vec3 tg=normalize(cross(n,x)); float an=atan(dot(x,cross(n,tg)),dot(x,tg)); float w=ts(vec2(R*.23-uTime*.02,an*.318+uTime*.15/R)).r*1.1+ts(vec2(R*.8,an*.955-uTime*.3/R)).g*.5; float k=(R-2.4)/6.6; float e=pow(1.-k,2.2)*smoothstep(0.,.08,k)*(.3+w*w*1.4); float dop=1.+.55*dot(tg,normalize(v)); dop*=dop*dop;
        col+=T*mix(vec3(1.4,.42,.12),vec3(1.5,1.25,.95),clamp(e*1.4,0.,1.))*e*dop*2.2; T*=1.-clamp(e*.85,0.,.8); } }
    p=q; sd=s2; }
  vec3 o=normalize(v); float bent=1.-dot(o,rd); vec3 bg=(skyBase(o)+stars(o)*1.4)*T; float a=T<.5?1.:smoothstep(.0008,.02,bent)*smoothstep(15.,9.,length(cross((cameraPosition-uC.xyz)/uC.w,rd)));
  vec3 c=col+bg*a; gl_FragColor=vec4(c*uK.w,a*uK.w); }`;
// a star you fly past. Its face boils, its edge is darker, and fire loops up off it into the corona
const sunVS = `uniform vec4 uC; varying vec3 vW; void main(){ vec3 c=uC.xyz, f=normalize(cameraPosition-c), r=normalize(cross(vec3(0.,1.,0.),f)), u=cross(f,r); vW=c+(r*position.x+u*position.y)*uC.w*4.2+f*uC.w; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const sunFS = `${HEAD}${LIGHT}uniform vec4 uC,uK; varying vec3 vW;
void main(){ vec3 ro=cameraPosition-uC.xyz, rd=normalize(vW-cameraPosition); float R=uC.w, b=dot(ro,rd), h=b*b-dot(ro,ro)+R*R; vec3 cl=normalize(ro-rd*b); float m=length(ro-rd*b)/R; // how far off the middle this ray goes, in radii
  float an=atan(dot(cross(cl,rd),vec3(0.,1.,0.)),cl.y); vec3 c; float a;
  if(h>0.&&b<0.){ vec3 n=normalize(ro+rd*(-b-sqrt(h))); float mu=max(dot(n,-rd),0.); vec3 m=n+vec3(uTime*.004,0.,0.); float gr=tri(m*7.,n,1.).r*.55+tri(m*17.,n,1.).g*.45, sp=smoothstep(.8,.86,tri(m*1.4+uK.y,n,1.).b);
    c=mix(vec3(2.9,1.15,.35),vec3(3.3,2.6,1.7),pow(mu,.6))*(.82+.28*gr)*(.45+.55*pow(mu,.5)); c*=1.-sp*.55; c+=vec3(.6,.3,.1)*smoothstep(.2,.0,mu)*gr; a=1.; }
  else { float e=max(m-1.,0.); float st=ts(vec2(an*.95+uK.y,e*.6-uTime*.03)).r*.7+ts(vec2(an*2.9,e*1.4-uTime*.05)).g*.4; float co=exp(-e*3.2)*(.5+st*.9)+exp(-e*12.)*1.2;
    float lp=exp(-e*40.)*(.6+.8*st); // the thin bright edge just off the face
    c=vec3(1.5,.6,.2)*co+vec3(2.6,1.2,.5)*lp; a=0.; }
  gl_FragColor=vec4(c*uK.w,a*uK.w); }`;

// ---- shapes
// a cloud of gas, laid out once: 56 puffs, some of them dark dust, and three young stars glowing inside
function puffs(o) { const R2 = rnd(o.seed, 5), out = [];
  for (let i = 0; i < 56; i++) { const a = R2() * TAU, rr = Math.sqrt(R2()) * o.R, y = (R2() - 0.5) * o.R * 0.55, dk = R2() < 0.2 ? 1 : 0, sz = (dk ? 0.35 : 0.42) * o.R * (0.5 + R2()); out.push([o.x + Math.cos(a) * rr, o.y + y, o.s + Math.sin(a) * rr * 1.4, sz, [clamp(o.hue + (R2() - 0.5) * 0.8, 0, 1), dk ? 0.3 : 0.38 + R2() * 0.3, R2(), dk]]); }
  for (let i = 0; i < 3; i++) { const a = R2() * TAU, rr = R2() * o.R * 0.7; out.push([o.x + Math.cos(a) * rr, o.y + (R2() - 0.5) * o.R * 0.3, o.s + Math.sin(a) * rr, 9 + R2() * 10, [R2(), 0.5 + R2() * 0.5, R2(), 2]]); } return out; }
const quad = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); return g; };
function inst(base, n, attrs) { const g = new THREE.InstancedBufferGeometry(); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); if (base.index) g.setIndex(base.index); const A = {}; for (const [k, w] of attrs) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * w), w).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); } g.instanceCount = 0; return [g, A]; }
// value noise in 3D, for sculpting the rocks once at the start
function noise3(seed) { const R = rnd(seed, 3), P = Float32Array.from({ length: 512 }, R), f = (x) => x * x * (3 - 2 * x), h = (i, j, k) => P[(Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) & 511];
  return (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = f(x - i), v = f(y - j), w = f(z - k), l = (a, b, t) => a + (b - a) * t;
    return l(l(l(h(i, j, k), h(i + 1, j, k), u), l(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), l(l(h(i, j, k + 1), h(i + 1, j, k + 1), u), l(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w); }; }
// a rock: lumpy, with a few flat faces where it broke and a crater or two, smooth between
function sculpt(seed) {
  const src = new THREE.IcosahedronGeometry(1, 4), p = src.attributes.position, R = rnd(seed, 17), n = noise3(seed), key = new Map(), pos = [], idx = [];
  const sq = [0.9 + R() * 0.5, 0.65 + R() * 0.3, 0.8 + R() * 0.3], cuts = Array.from({ length: 2 + Math.floor(R() * 3) }, () => { const v = new V3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(); return [v, 0.55 + R() * 0.3]; }), pits = Array.from({ length: 1 + Math.floor(R() * 3) }, () => [new V3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), 0.25 + R() * 0.25]);
  const v = new V3(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; let j = key.get(k);
    if (j == null) { v.set(p.getX(i), p.getY(i), p.getZ(i)); const d = v.clone(); let r = 1 + (n(v.x * 1.6, v.y * 1.6, v.z * 1.6) - 0.5) * 0.55 + (n(v.x * 4 + 9, v.y * 4, v.z * 4) - 0.5) * 0.16;
      for (const [c, w] of pits) { const a = Math.acos(clamp(d.dot(c), -1, 1)) / w; if (a < 1.25) r += a < 1 ? -0.13 * (1 - a * a) : 0.05 * (1 - (a - 1) / 0.25); }
      v.multiplyScalar(r); v.set(v.x * sq[0], v.y * sq[1], v.z * sq[2]); for (const [c, w] of cuts) { const e = v.dot(c) - w; if (e > 0) v.addScaledVector(c, -e * 0.9); }
      j = pos.length / 3; key.set(k, j); pos.push(v.x, v.y, v.z); } idx.push(j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}

export class Space {
  constructor(D, V, put) {
    this.D = D; this.V = V; const U = V.U, mat = V.mat, v = (value) => ({ value }); this.snd = new SpaceSound(); this.t = 0; this.tick = -1; this.fall = []; this.fallT = 3; this.on = false;
    const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    const pre = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    this.LP = v(new V4()); this.LPC = v(new V3(1.6, 0.8, 0.35)); this.KL = v(new V3(0, 1, 0)); const light = { uLP: this.LP, uLPC: this.LPC, uKL: this.KL };
    // worlds: a sphere each, its air, and its ring
    const sph = new THREE.SphereGeometry(1, 96, 64), shell = new THREE.SphereGeometry(1, 48, 32), rg = new THREE.RingGeometry(1, 2, 192, 2);
    this.pl = Array.from({ length: 5 }, () => { const u = { uCa: v(new V3()), uCb: v(new V3()), uCc: v(new V3()), uAc: v(new V3()), uK: v(new V4()), uC: v(new V4()), uRg: v(new V4()), uRn: v(new V3(0, 1, 0)), uAt: v(new V4()), ...light };
      const m = put(new THREE.Mesh(sph, mat(plVS, plFS, {}, u)), 1), a = put(new THREE.Mesh(shell, mat(airVS, airFS, { ...add, side: THREE.BackSide }, u)), 7), r = put(new THREE.Mesh(rg, mat(ringVS, ringFS, { ...pre, side: THREE.DoubleSide }, u)), 8);
      m.visible = a.visible = r.visible = false; return { m, a, r, u, o: null }; });
    // moons and rocks. Four rocks of their own shape each, and the moons are round
    const rockM = mat(rockVS, rockFS, {}, { uTint: v(new V3(1, 0.92, 0.86)), ...light });
    this.rk = [11, 23, 37, 51].map((sd) => { const [g, A] = inst(sculpt(sd), 160, [['iP', 4], ['iQ', 4]]); const m = put(new THREE.Mesh(g, rockM), 1); m.visible = false; return { g, A, m }; });
    { const b = new THREE.IcosahedronGeometry(1, 4); const [g, A] = inst(b, 24, [['iP', 4], ['iQ', 4]]); this.moon = { g, A, m: put(new THREE.Mesh(g, mat(rockVS, rockFS, {}, { uTint: v(new V3(0.95, 0.95, 1.05)), ...light })), 1) }; this.moon.m.visible = false; }
    // clouds of gas, and glows
    { const [g, A] = inst(quad(), 220, [['iP', 4], ['iC', 4]]); this.puffU = { uN1: v(new V3()), uN2: v(new V3()) }; this.puff = { g, A, m: put(new THREE.Mesh(g, mat(puffVS, puffFS, pre, this.puffU)), 10) }; this.puff.m.visible = false; }
    { const [g, A] = inst(quad(), 24, [['iP', 4], ['iC', 4]]); this.glowU = { uN1: v(new V3(0.6, 1.2, 1.1)), uN2: v(new V3(1.4, 0.9, 0.5)) }; this.glow = { g, A, m: put(new THREE.Mesh(g, mat(puffVS, puffFS, add, this.glowU)), 11) }; this.glow.m.visible = false; }
    { const [g, A] = inst(new THREE.PlaneGeometry(2, 1, 1, 24), 8, [['iH', 4], ['iA', 4], ['iB', 4]]); this.tail = { g, A, m: put(new THREE.Mesh(g, mat(tailVS, tailFS, { ...add, side: THREE.DoubleSide })), 11) }; this.tail.m.visible = false; }
    { const [g, A] = inst(new THREE.PlaneGeometry(2, 1), 4, [['iA', 4], ['iB', 4]]); this.fallM = { g, A, m: put(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: fallVS, fragmentShader: fallFS, ...add, side: THREE.DoubleSide })), 11) }; this.fallM.m.visible = false; }
    { const n = 26, R = rnd(5, 77), g = new THREE.InstancedBufferGeometry(), b = quad(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); const d = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = R() * TAU, y = 0.08 + Math.pow(R(), 1.4) * 0.9, r = Math.sqrt(1 - y * y); d.set([Math.cos(a) * r, y, Math.sin(a) * r, R()], i * 4); }
      g.setAttribute('iD', new THREE.InstancedBufferAttribute(d, 4)); g.instanceCount = n; this.flareU = { uK: v(0), uTime: U.uTime }; this.flare = put(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: flareVS, fragmentShader: flareFS, uniforms: this.flareU, ...add })), 4); this.flare.visible = false; this.flareN = n; }
    // the black hole and the star: one each at a time is plenty
    this.hole = put(new THREE.Mesh(quad(), mat(holeVS, holeFS, pre, { uC: v(new V4()), uK: v(new V4(48, 0, 0, 1)), uHn: v(new V3(0.2, 0.97, 0.15)) })), 9); this.hole.visible = false;
    this.sun = put(new THREE.Mesh(quad(), mat(sunVS, sunFS, pre, { uC: v(new V4()), uK: v(new V4()) })), 9); this.sun.visible = false;
    this.v4 = [0, 0, 0, 0];
    // what happens when you hit or skim something: the dust, the light and the sound
    lay.fx = (k, d) => this.fx(k, d);
  }
  off() { if (!this.on) return; this.on = false; for (const o of this.pl) o.m.visible = o.a.visible = o.r.visible = false; this.rk.forEach((r) => { r.m.visible = false; }); for (const k of ['moon', 'puff', 'glow', 'tail', 'fallM']) this[k].m.visible = false; this.flare.visible = this.hole.visible = this.sun.visible = false; this.snd.quiet(); }
  // everything for this frame. sp is how much space there is round the camera
  draw(st, dt, sp) {
    const D = this.D, V = this.V, U = V.U, c = st.cam, O = V.O, q = V.q; if (D.idx !== MADE) { this.off(); lay.B = []; lay.key = ''; return; }
    const L = sync(WORLDS[MADE], D.b0()); if (!L.B.length && sp < 0.01) { this.off(); return; } this.on = true;
    // the clock: the droplet's own while you fly, so what you see is where things are. In the maker it just runs
    if (L.tick !== this.tick) { this.tick = L.tick; this.t = L.t; } else this.t += dt; const t = this.t, v = this.v4, cs = c.s, Z = (s) => -(s - O);
    // the old flat rocks and painted planets of deep.js make way for these
    D.rock.m.visible = false; D.planets.forEach((m) => { m.visible = false; }); D.ring.visible = false;
    let np = 0, nr = [0, 0, 0, 0], nm = 0, npf = 0, ng = 0, nt = 0, hole = null, sun = null, lite = null, ld = 1e9; const puffA = this.puff.A, glowA = this.glow.A, tailA = this.tail.A;
    const PA = D.parts?.[D.top]?.P || {}, n1 = PA.uNeb1 || U.uNeb1.value, n2 = PA.uNeb2 || U.uNeb2.value;
    for (const o of L.B) {
      const ds = o.s - cs; if (ds < -2200 || ds > (o.far ? 7500 : o.k === 'belt' ? 3200 : 5200)) continue;
      if (o.k === 'pl' && np < this.pl.length) { const P = this.pl[np++], u = P.u, pal = PK[o.kind][Math.floor(o.hue * PK[o.kind].length)], R = o.R, fade = o.far ? ss((7500 - ds) / 1800) * ss((ds + 2200) / 600) : ss((5200 - ds) / 900);
        P.m.visible = P.a.visible = true; P.m.position.set(o.x, o.y, Z(o.s)); P.m.scale.setScalar(R); P.m.rotation.set(0.2 + o.hue, t * 0.01 * (o.far ? 0.3 : 1) + o.seed, 0.12); P.a.position.copy(P.m.position); P.a.scale.setScalar(o.A);
        u.uCa.value.copy(pal[0]); u.uCb.value.copy(pal[1]); u.uCc.value.copy(pal[2]); u.uAc.value.copy(pal[3]); u.uK.value.set(o.kind, (o.seed % 97) * 0.173, 0, fade); u.uC.value.set(o.x, o.y, Z(o.s), R); u.uAt.value.set(o.A, R, fade * (o.kind === 2 ? 0.6 : 1), 0);
        if (o.ring) { P.r.visible = true; u.uRg.value.set(o.ring[0], o.ring[1], 1, 0); u.uRn.value.set(o.rn[0], o.rn[1], -o.rn[2]); } else { P.r.visible = false; u.uRg.value.z = 0; }
        for (const m of o.moons) { if (nm >= 24) break; moonAt(o, m, t, v); this.moon.A.iP.array.set([v[0], v[1], Z(v[2]), m.r], nm * 4); this.moon.A.iQ.array.set([0.3, 1, 0.2, m.ph + t * 0.02], nm * 4); nm++; } }
      else if (o.k === 'belt') for (const r of o.rocks) { rockAt(o, r, t, v); if (v[3] < 0.05) continue; const g = this.rk[r.sh], i = nr[r.sh]; if (i >= 160) continue; nr[r.sh]++; const a = g.A.iP.array, b = g.A.iQ.array, j = i * 4; a[j] = v[0]; a[j + 1] = v[1]; a[j + 2] = Z(v[2]); a[j + 3] = v[3]; b[j] = r.ax[0]; b[j + 1] = r.ax[1]; b[j + 2] = r.ax[2]; b[j + 3] = r.ph + t * r.w; }
      else if (o.k === 'neb') { const P = o.pf || (o.pf = puffs(o)), n = [26, 40, 56][q]; for (let i = 0; i < n && npf < 220; i++, npf++) { const f = P[i], j = npf * 4; puffA.iP.array[j] = f[0]; puffA.iP.array[j + 1] = f[1] + Math.sin(t * 0.05 + i) * 3; puffA.iP.array[j + 2] = Z(f[2]); puffA.iP.array[j + 3] = f[3]; puffA.iC.array.set(f[4], j); }
        for (let i = 56; i < 59 && ng < 24; i++, ng++) { const f = P[i]; glowA.iP.array.set([f[0], f[1], Z(f[2]), f[3]], ng * 4); glowA.iC.array.set(f[4], ng * 4); } }
      else if (o.k === 'com' && nt < 8) { cometAt(o, t, v); if (v[3] < 0.02) continue; const hx = v[0], hy = v[1], hs = v[2], sn = U.uSun.value, l = o.L, f = v[3];
        // the ion tail points straight away from the sun, the dust tail lags behind where it has been
        const mx = -o.dir[0], my = -o.dir[1], mz = o.dir[2], ax = mx * 0.8 - sn.x * 0.3, ay = my * 0.8 + 0.28, az = mz * 0.8 - sn.z * 0.3, al = Math.hypot(ax, ay, az) || 1; tailA.iH.array.set([hx, hy, Z(hs), f], nt * 4); tailA.iA.array.set([ax / al * l, ay / al * l, az / al * l, o.r * 2.6], nt * 4); tailA.iB.array.set([0, 0, 0, 0], nt * 4); nt++;
        tailA.iH.array.set([hx, hy, Z(hs), f], nt * 4); tailA.iA.array.set([mx * l * 0.7, (my + 0.05) * l * 0.7, mz * l * 0.7, o.r * 4], nt * 4); tailA.iB.array.set([-ax / al * l * 0.05, -l * 0.16, -az / al * l * 0.05, 1], nt * 4); nt++;
        if (ng < 24) { glowA.iP.array.set([hx, hy, Z(hs), o.r * 7], ng * 4); glowA.iC.array.set([0.25, 1.4 * f, 0, 2], ng * 4); ng++; } }
      else if (o.k === 'bh' && !hole) { hole = o; const d = Math.hypot(o.x - c.x, o.y - c.y, ds); if (d < ld) { ld = d; lite = [o.x, o.y, Z(o.s), 0.5 * o.R, 1.5, 0.75, 0.4]; } }
      else if (o.k === 'sun' && !sun) { sun = o; const d = Math.hypot(o.x - c.x, o.y - c.y, ds); if (d < ld) { ld = d; lite = [o.x, o.y, Z(o.s), 3.2 * o.R, 1.7, 0.95, 0.6]; } }
    }
    for (let i = np; i < this.pl.length; i++) { const P = this.pl[i]; P.m.visible = P.a.visible = P.r.visible = false; }
    this.rk.forEach((r, i) => { r.g.instanceCount = nr[i]; r.A.iP.needsUpdate = r.A.iQ.needsUpdate = true; r.m.visible = nr[i] > 0; });
    const fin = (o, n) => { o.g.instanceCount = n; for (const k in o.A) o.A[k].needsUpdate = true; o.m.visible = n > 0; }; fin(this.moon, nm); fin(this.puff, npf); fin(this.glow, ng); fin(this.tail, nt);
    this.puffU.uN1.value.copy(n1).multiplyScalar(1.3); this.puffU.uN2.value.copy(n2).multiplyScalar(1.3);
    // the light out here: mostly from over your shoulder, a little from wherever the sun of the place is, so the worlds you pass show their day side and the edge of their night
    { const u = U.uSun.value; this.KL.value.set(u.x * 0.3 - 0.85, u.y * 0.3 + 0.5, u.z * 0.3 + 0.3).normalize(); }
    // a near light: the star, or the hot disc round the black hole, lights the rocks and worlds near it
    if (lite) { this.LP.value.set(lite[0], lite[1], lite[2], lite[3]); this.LPC.value.set(lite[4], lite[5], lite[6]); } else this.LP.value.w = 0;
    this.hole.visible = !!hole; if (hole) { const u = this.hole.material.uniforms; u.uC.value.set(hole.x, hole.y, Z(hole.s), hole.R); u.uK.value.set([28, 40, 56][q], 0, 0, ss((5200 - (hole.s - cs)) / 800)); }
    this.sun.visible = !!sun; if (sun) { const u = this.sun.material.uniforms; u.uC.value.set(sun.x, sun.y, Z(sun.s), sun.R); u.uK.value.set(0, (sun.seed % 37) * 0.31, 0, ss((5200 - (sun.s - cs)) / 900)); }
    // far stars that flare, and now and then one that falls
    this.flare.visible = sp > 0.02; this.flareU.uK.value = sp; this.flare.geometry.instanceCount = Math.round(this.flareN * clamp(0.4 + (D.parts?.[D.top]?.q.st ?? 0.8) * 0.6, 0, 1));
    this.falls(c, dt, sp, O);
    this.snd.update(D.snd, L, st, sp, dt, this);
  }
  falls(c, dt, sp, O) {
    const A = this.fallM.A; if (sp > 0.3 && dt > 0) { this.fallT -= dt; if (this.fallT <= 0) { this.fallT = 2.5 + Math.random() * 6; const a = (Math.random() - 0.5) * 2.2, y = 0.18 + Math.random() * 0.35, d = [Math.sin(a), y, -Math.cos(a)], P = [c.x + d[0] * 2600, c.y + d[1] * 2600, -(c.s - O) + d[2] * 2600], b = Math.random() * TAU, w = [Math.cos(b), -0.4 - Math.random() * 0.5, Math.sin(b)];
      this.fall.push({ P, w, sp: 700 + Math.random() * 600, t: 0, life: 0.5 + Math.random() * 0.5 }); if (this.fall.length > 4) this.fall.shift(); if (Math.random() < 0.35) this.snd.fall(); } }
    let n = 0; for (const f of this.fall) { f.t += dt; if (f.t > f.life) continue; const u = f.t / f.life, a = Math.sin(u * Math.PI) * sp, h = f.P.map((x, i) => x + f.w[i] * f.sp * f.t), l = f.sp * 0.16; A.iA.array.set([h[0], h[1], h[2], a], n * 4); A.iB.array.set([h[0] - f.w[0] * l, h[1] - f.w[1] * l, h[2] - f.w[2] * l, 1.6], n * 4); n++; }
    this.fall = this.fall.filter((f) => f.t <= f.life); this.fallM.g.instanceCount = n; A.iA.needsUpdate = A.iB.needsUpdate = true; this.fallM.m.visible = n > 0;
  }
  // the dust, light and sound when you touch something out here
  fx(k, d) {
    const V = this.V, S = this.snd; if (k === 'crunch') { const c = new V3(0.62, 0.58, 0.56); V.burst(d.x + d.nx * d.r, d.y + d.ny * d.r, d.s + d.ns * d.r, 22, 9, c, 0.8, 1.3, 1.4, 0, 0, 1.6); V.burst(d.px, d.py, d.ps, 10, 16, new V3(1.6, 1.3, 0.9), 0, 0.3, 0.35, 0, 0); S.ev('crunch', d); }
    else if (k === 'graze') { const o = d.o, c = PK[o.kind][0][3].clone().multiplyScalar(1.2); V.burst(d.x, d.y, d.s, 30, 14, c, 0.4, 1.2, 1.2, 0, 0, 1.2); S.ev('graze', d); }
    else if (k === 'ring') { const c = new V3(1.3, 1.2, 1.05); V.burst(d.x, d.y, d.s, 46, 18, c, 0, 0.35, 1.0, 0, 0); S.ev('ring', d); }
    else if (k === 'skim') { S.ev('skim', d); this.D.kick?.(0.45, 0.08); }
    else if (k === 'fling') { V.burst(d.x, d.y, d.s, 80, 60, new V3(2.2, 1.2, 0.5), 0, 0.8, 1.2, 0, 0); S.ev('fling', d); this.D.kick?.(1.6, 1.0); }
    else if (k === 'burn') { V.burst(d.x, d.y, d.s, 60, 40, new V3(2.6, 1.1, 0.3), 0, 0.9, 0.9, 0, -4); S.ev('burn', d); }
    else if (k === 'tail') { S.ev('tail', d); this.D.kick?.(0.5, 0.2); }
  }
  move(p, ev, chill) { if (!this.on) return; spmove(p, ev, chill); this.after(p); }
  // the droplet, after each step: what space does to it, and the light off it as it skims the air of a world
  after(p) { if (!this.on) return; const V = this.V; if (lay.skim > 0.05 && Math.random() < lay.skim) { const c = new V3(1.1, 1.0, 1.3).multiplyScalar(0.6 + lay.skim); V.part(p.x + (Math.random() - 0.5) * 1.5, p.y + (Math.random() - 0.5) * 1.5, p.s, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, p.vs * 0.7, c, 0, 0.2 + Math.random() * 0.25, 0.3 + Math.random() * 0.3, 0, 0); }
    if (lay.tail > 0.05 && Math.random() < 0.7) V.part(p.x, p.y, p.s, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, p.vs * 0.6, new V3(0.7, 1.1, 1.8), 0, 0.25, 0.4, 0, 0);
    if (lay.heat > 0.1 && Math.random() < lay.heat) V.part(p.x + (Math.random() - 0.5) * 3, p.y - 1, p.s, (Math.random() - 0.5) * 4, 4 + Math.random() * 6, p.vs * 0.8, new V3(2.4, 0.9, 0.25), 0, 0.15, 0.4, -6, 0); }
}
