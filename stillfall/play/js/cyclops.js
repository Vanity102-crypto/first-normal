// The giant of the soul stage, from Callum's drawing. It wanders its part of the lake on its own, in slow arcs, and never hurries.
// Every step it takes, the foot comes down and stays down until the other one has landed (no sliding), the body sinks into it and rises over it,
// the long needle arms swing and their points drag two lines through the water behind it, and the one eye looks about and turns to you when you go by.
// The body is sculpted in cyclopsbody.js (off to one side, in a worker). Here: the bones, the walk, its light, and what it does to the ground.
// API, for soul.js: new Cyclops(V); obj goes in the scene; place(x, s, ground) puts it down (ground(x, s) is the height of the ground or water);
// update(dt, T, p) every frame, p is the player. Optional: water (the height of a mirror under it, or null), on(kind, data) to hear its steps, hit (spheres to bump into).
import * as THREE from './three.module.js';
import { HEAD, GROUND } from './shaders.js';
import { BN, B, J, TIP, EYEC, EYEA, WC, build, geometry } from './cyclopsbody.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ex = (dt, r) => 1 - Math.exp(-dt * r), fr = (x) => x - Math.floor(x), turn = (a) => a - Math.round(a / TAU) * TAU;
const NB = BN.length;
// K: model metres to world metres (it is about 96 model metres tall). S: one step, in model metres. SW: how much of each step a foot is off the ground
// it was 2.6. Now it towers: about 420 metres, the river runs between its feet and you fly past under its knees. A bigger thing walks slower
const K = 4.4, S = 13.5, SW = 0.38, TC = 9.4, LIFT = 4.2, LOOK = 2400;

// ---------- its skin and its light
const VS = `attribute vec4 aC,aBi,aBw; uniform mat4 uB[${NB}]; uniform float uWl; uniform vec4 uLg[12]; varying vec3 vP,vN,vL,vM; varying vec4 vC;
void main(){ mat4 S=uB[int(aBi.x)]*aBw.x+uB[int(aBi.y)]*aBw.y+uB[int(aBi.z)]*aBw.z+uB[int(aBi.w)]*aBw.w; vec4 q0=S*vec4(position,1.);
  // the cloth lies over the legs: where a thigh or a shin would come through it, it is lifted outward onto them and falls away on both sides
  if(aC.a>=2.&&aC.a<3.){ vec3 o=normalize(vec3(position.x*.75,0.,position.z)); float top=smoothstep(39.3,36.,position.y);
    for(int i=0;i<6;i++){ vec4 A=uLg[i*2],E=uLg[i*2+1]; for(int j=0;j<2;j++){ vec3 e=E.xyz-A.xyz; float t=clamp(dot(q0.xyz-A.xyz,e)/dot(e,e),0.,1.), r=mix(A.w,E.w,t); vec3 w=q0.xyz-A.xyz-e*t; float b=dot(w,o), di=b*b-dot(w,w)+r*r;
      q0.xyz+=o*max(0.,sqrt(max(di,0.))-b)*smoothstep(-r*r*.7,r*r*.35,di)*top; } } }
  vec4 q=modelMatrix*q0; vec3 n=mat3(modelMatrix)*(mat3(S)*normal);
  vL=position; vM=normal; vC=aC;
#ifdef MIRROR
  q.y=2.*uWl-q.y; n.y=-n.y;
#endif
  vP=q.xyz; vN=n; gl_Position=projectionMatrix*viewMatrix*q;
#ifdef MIRROR
  { float t=(cameraPosition.y-uWl)/max(cameraPosition.y-q.y,1e-3); vec3 H=cameraPosition+(q.xyz-cameraPosition)*clamp(t,0.,1.); vec4 hc=projectionMatrix*viewMatrix*vec4(H,1.); gl_Position.z=(hc.z/hc.w-2e-5)*gl_Position.w; }
#endif
}`;
const FS = `${HEAD}${GROUND}uniform float uLook,uGy,uK,uBlink,uLake; uniform vec3 uEyeC,uEyeA,uWC; uniform vec4 uPL[2]; uniform vec3 uPC[2]; varying vec3 vP,vN,vL,vM; varying vec4 vC;
vec3 bumq(vec3 N,vec3 P,vec2 dh,float k){ vec3 a=dFdx(P),b=dFdy(P),r=cross(b,N),t=cross(N,a); float d=dot(a,r); vec3 g=sign(d)*(dh.x*r+dh.y*t); float l=length(g), m=abs(d)*.62; if(m<1e-12) return N; g*=min(1.,m/max(l*k,1e-9)); return normalize(abs(d)*N-g*k); }
// the same noise a little out of focus, for the bumps: read at full sharpness its slope is only speckle
float nb(vec3 p,vec3 n){ vec3 w=pow(abs(n)+.001,vec3(4.)); w/=w.x+w.y+w.z; return texture2D(uTex,p.zy,2.).r*w.x+texture2D(uTex,p.xz+.37,2.).g*w.y+texture2D(uTex,p.xy+.71,2.).b*w.z; }
#define DS(h) vec2(dFdx(h),dFdy(h))
float nz(vec3 p,vec3 n){ vec3 w=pow(abs(n)+.001,vec3(4.)); w/=w.x+w.y+w.z; return tx(p.zy).r*w.x+tx(p.xz+.37).g*w.y+tx(p.xy+.71).b*w.z; }
void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D, N=normalize(vN), M=normalize(vM);
  { float k=smoothstep(3.,14.,D); if(k<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k) discard; }
  float kd=floor(vC.a+.001), ao=clamp(fract(vC.a)*2.,0.,1.); vec3 al=pow(vC.rgb,vec3(2.2)); if(kd>1.5&&kd<2.5&&dot(N,V)<0.) N=-N;
  float sp=0., sh=24., wet=0.; vec3 em=vec3(0.); float fw=length(fwidth(vL)), near=smoothstep(1.2,.25,fw), fine=smoothstep(.35,.08,fw);
  if(kd<.5||kd>3.5&&kd<4.5){
    // skin: ash grey, mottled and bruised in places, dust on what faces up, the creases deep, and wet and dark where it stands in the water
    float m1=nz(vL*.021,M), m2=nb(vL*.083,M), m3=nb(vL*.37,M);
    al*=.74+.5*m1; al=mix(al,al*vec3(.86,.80,.82),smoothstep(.52,.78,m2)*.6); al=mix(al,al*vec3(1.06,1.03,.98)+.015,smoothstep(.35,.9,N.y)*smoothstep(.4,.6,m3)*.6);
    al*=mix(vec3(.42,.34,.36),vec3(1.),pow(ao,.8)); wet=uLake*smoothstep(8.,4.,vL.y+(m2-.5)*3.); al*=mix(1.,.5,wet); sp=.16+.5*wet; sh=mix(10.,60.,wet);
    // the skin folding at the elbows
    // the chest drawn the way he drew it: the hard lower edge of the chest muscles, a groove down the middle, and a line under the collarbones
    float ax=abs(vL.x), fm=smoothstep(-6.,-9.,vL.z)*smoothstep(17.,12.,ax), pe=vL.y-(65.2+.075*(ax-6.8)*(ax-6.8)+(m2-.5)*.5), st=exp(-ax*ax/.7)*smoothstep(60.,64.,vL.y)*smoothstep(82.,76.,vL.y), cb=exp(-pow((vL.y-(79.6+ax*.12))/.9,2.))*smoothstep(3.,6.,ax)*smoothstep(17.,12.,ax);
    float ln=(exp(-pe*pe/.55)*smoothstep(15.5,12.,ax)+st*.8+cb*.45)*fm; al*=1.-ln*.42;
    float el=exp(-pow((vL.y-53.)/2.6,2.))*smoothstep(22.,25.,abs(vL.x)), fo=el*(.5+.5*sin(vL.y*5.+m2*4.));
    // old thick skin: long shallow folds running round the body and limbs, finer ones between, gone before they get smaller than a pixel
    float w1=1.-abs(nb(vL*vec3(.020,.085,.020)+m1*.10,M)*2.-1.), w2=1.-abs(nb(vL*vec3(.07,.27,.07)+m1*.2,M)*2.-1.), wr=pow(w1,7.)*near+pow(w2,8.)*fine*.35;
    al*=1.-wr*.22; al*=mix(.78,1.06,smoothstep(6.,70.,vL.y)); // darker toward the feet, lighter up on the shoulders
    al*=1.-fo*.25;
    float h=(m2-.5)*.22+(m3-.5)*.05*fine-wr*.09+fo*.18+(smoothstep(-1.6,.6,pe)*smoothstep(15.5,11.,ax)*.55-st*.4-cb*.25)*fm; N=bumq(N,vP,DS(h*uK),1.);
    if(kd>3.5) al*=.92;
  } else if(kd<1.5){
    // the needles: black and hard, ringed like horn, a dull shine along them
    float r=.5+.5*sin(vL.y*2.1+nb(vL*.06,M)*5.), m=nb(vL*.2,M), t=clamp((22.-vL.y)/22.,0.,1.); al*=(.75+.5*m)*(.8+.3*r)*mix(1.,.22,t*t); sp=.55; sh=70.; float h=r*.12*near+(m-.5)*.1*fine; N=bumq(N,vP,DS(h*uK),1.);
  } else if(kd<2.5){
    // the cloth: old, heavy and worn through at the bottom
    float m=nb(vL*.05,M), w=nb(vL*vec3(.5,.12,.5),M), weave=.92+.08*sin(vL.y*9.)*sin(vL.x*7.+vL.z*7.); al*=(.7+.55*m)*mix(1.,weave,fine)*(.85+.3*w); al=mix(al,al*1.6+.02,smoothstep(.65,.95,ao)*.6); sp=.03;
    float h=(m-.5)*.8+(w-.5)*.35*fine; N=bumq(N,vP,DS(h*uK),1.);
  } else if(kd>4.5&&kd<5.5){
    // the world it carries: dark stone, seas a shade darker, and a few warm lights scattered over it. A thin cold air round its edge
    vec3 e=normalize(vL-uWC); float la=nz(e*1.25+nz(e*3.,e)*.35,e), sea=smoothstep(.50,.46,la), m=nz(e*9.,e); al=mix(al*(.75+.5*m),al*vec3(.55,.62,.75),sea*.8); sp=sea*.4; sh=50.;
    float ci=nb(e*17.,e), cl=nz(e*4.3+.2,e), land=(1.-sea)*smoothstep(.45,.53,la), dots=smoothstep(.54,.66,ci)*smoothstep(.5,.66,cl)*land; em=vec3(1.,.62,.3)*dots*mix(.5,2.2,fine)+vec3(1.,.66,.36)*smoothstep(.48,.7,cl)*land*.10;
    em+=vec3(.25,.42,.75)*pow(1.-max(dot(N,V),0.),3.)*.9; al=mix(al,al*1.5+.03,smoothstep(.2,.9,N.y)*.5);
  } else if(kd>5.5){
    // the thin ring of cold light round the world
    al*=.2; em=vec3(.45,.7,1.)*(.5+.5*nz(vL*.4,M))*.9; sp=0.;
  } else {
    // the eye: wet, white going red at the back, a cold pale ring of iris that glows, and a black pupil that narrows when it sees you
    vec3 e=normalize(vL-uEyeC); float c=dot(e,uEyeA), th=acos(clamp(c,-1.,1.)); vec3 X=normalize(cross(uEyeA,vec3(0.,1.,0.))), Y=cross(X,uEyeA); float an=atan(dot(e,Y),dot(e,X));
    float ir=.50, pu=.20*(1.-.4*uLook), fib=tx(vec2(an*.95,th*1.7)).r*.6+tx(vec2(an*2.3,th*3.)).g*.4, vein=smoothstep(.62,.68,tx(vec2(an*1.3,th*.8)+.3).r)*smoothstep(.75,1.4,th);
    vec3 scl=mix(vec3(.80,.78,.74),vec3(.62,.36,.34),vein*.35+smoothstep(1.,1.7,th)*.3), irc=mix(vec3(.30,.55,.78),vec3(.75,.92,1.),fib)*(1.+.3*uLook);
    float iri=smoothstep(ir+.03,ir-.02,th), pup=smoothstep(pu+.025,pu-.01,th), lim=exp(-pow((th-ir)/.035,2.));
    al=mix(scl,irc*(.55+.45*smoothstep(pu,ir,th)),iri); al=mix(al,vec3(.01),pup); al*=1.-lim*.85; al=pow(al,vec3(2.2))*2.;
    em=irc*iri*(1.-pup)*(.22+.35*fib)*(.55+1.1*uLook)*(1.-uBlink)+vec3(.6,.85,1.)*exp(-th*th*90.)*.4*uLook; sp=1.; sh=180.; ao=1.;
  }
  float nl=smoothstep(-.25,.9,dot(N,uSun))*mix(.35,1.,cloudSh(vP)), ns=dot(N,uSun);
  vec3 c=al*(uSunC*nl*.95*mix(1.,ao,.45)+(uAmb*(.72+.35*N.y)+uHor*.12)*mix(.3,1.,ao)+mix(uSandA,uSandB,front(vec2(vP.x,-vP.z)))*uSunC*.10*max(-N.y,0.));
  if(kd<.5||kd>3.5&&kd<4.5) c+=al*uSunC*vec3(.22,.08,.05)*smoothstep(-.5,.05,ns)*smoothstep(.45,-.05,ns)*ao; // a little red where the light gets in at the edge of its shadow
  float NV=max(dot(N,V),0.), rim=pow(1.-NV,3.), fs=.04+.96*pow(1.-NV,5.); c+=(uSunC*.30*pow(max(dot(-V,uSun),0.),2.)+uHor*.30)*rim*(al+.15)*ao;
  c+=uSunC*pow(max(dot(N,normalize(V+uSun)),0.),sh)*sp*.35*nl+min(skyBase(reflect(-V,N)),vec3(4.))*fs*sp*.5*ao;
  // at night a cold light from high behind it, and its edges catch the sky, so it never goes flat black
  { float lum=dot(uSunC*.35+uAmb,vec3(.3,.6,.1)), ng=smoothstep(.45,.06,lum), k=soulK(vec2(vP.x,-vP.z)); c+=al*vec3(.10,.13,.20)*ng*max(dot(N,normalize(vec3(-.35,.7,.62))),0.)*mix(.4,1.,ao)+(al+.06)*vec3(.16,.24,.36)*pow(1.-NV,2.6)*max(ng*.7,k*.9)*mix(.5,1.,ao);
    if(k>.002) c+=k*al*soulLit(vP,N)*1.4; }
  for(int i=0;i<2;i++){ vec4 L=uPL[i]; vec3 q=L.xyz-vP; float d2=dot(q,q); c+=al*uPC[i]*L.w*max(dot(N,q*inversesqrt(d2+1.))*.85+.15,0.)/(1.+d2/(uK*uK*(i==0?70.:1500.)))*(kd>2.5&&kd<3.5||kd>4.5?0.:1.); }
  c+=al*boltL(vP,N)*1.6; { vec3 q=uShip.xyz-vP; float l=dot(q,q); if(l<30000.) c+=(al+.02)*uShipL*5./(1.+l*.012)*max(.2,dot(N,q/sqrt(l+.01))); }
  c*=mix(.5,1.,smoothstep(0.,7.*uK,vP.y-uGy)); c+=em;
#ifdef MIRROR
  gl_FragColor=vec4(fogged(c*.62,rp,30.)*.80,.80); }
#else
  gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }
#endif
`;
// rings where its feet come down, its shadow, and the two lines its needles draw: flat on the ground, light at the edge and dark in the middle
const DVS = `attribute vec4 iA,iB; varying vec2 vU; varying vec4 vB; varying vec3 vP; void main(){ vU=position.xy; vB=iB; vec3 w=iA.xyz+vec3(position.x,0.,position.y)*iA.w; vec4 q=modelMatrix*vec4(w,1.); vP=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`;
const DFS = `${HEAD}uniform vec3 uLc; varying vec2 vU; varying vec4 vB; varying vec3 vP; void main(){ float r=length(vU); if(r>1.) discard; float a=0.; vec3 l=vec3(0.);
  if(vB.x<.5){ float w=vB.z, e=exp(-pow((r-1.+w)/w,2.)*2.), e2=exp(-pow((r-1.+w*3.2)/(w*1.4),2.)*2.); l=uLc*(e*1.2+e2*.35)*vB.y; a=(e2*.18+e*.08)*vB.y; }
  else { float s=smoothstep(1.,.15,r); a=s*s*vB.y; }
  vec3 rp=vP-cameraPosition; float f=exp(-length(rp)*uFog*.8); gl_FragColor=vec4(l*f,a*f); }`;
const TVS = `attribute vec4 aT; varying vec4 vT; varying vec3 vP; void main(){ vT=aT; vec4 q=modelMatrix*vec4(position,1.); vP=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`;
const TFS = `${HEAD}uniform vec3 uLc; varying vec4 vT; varying vec3 vP; void main(){ float x=abs(vT.y), k=vT.x; if(k<=.001) discard; float core=exp(-x*x*9.), edge=exp(-pow((x-.62)*5.,2.)); float n=tx(vP.xz*.013).r;
  vec3 rp=vP-cameraPosition; float f=exp(-length(rp)*uFog*.8); gl_FragColor=vec4(uLc*edge*k*(.5+.6*n)*f,core*.42*k*f); }`;
const PRE = { side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 };

// ---------- little bits of rotation
const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _q = new Q4(), _m = new M4(), _n = new M4(), X1 = new V3(1, 0, 0), Y1 = new V3(0, 1, 0), Z1 = new V3(0, 0, 1);
// the turn that takes one direction (with a second one to fix the twist) onto another
function aim(q, d0, p0, d1, p1) { const a = _a.copy(d0).normalize(), b = _b.copy(p0).addScaledVector(a, -p0.dot(a)).normalize(), c = _c.crossVectors(a, b); _m.makeBasis(a, b, c);
  const e = _d.copy(d1).normalize(), f = new V3().copy(p1).addScaledVector(e, -p1.dot(e)).normalize(), g = new V3().crossVectors(e, f); _n.makeBasis(e, f, g); _n.multiply(_m.transpose()); return q.setFromRotationMatrix(_n); }
const J0H = new V3(...J[B.hip]), rx = (q, a) => q.setFromAxisAngle(X1, a), ry = (q, a) => q.setFromAxisAngle(Y1, a), rz = (q, a) => q.setFromAxisAngle(Z1, a);

export class Cyclops {
  constructor(V) {
    this.V = V; this.obj = new THREE.Group(); this.obj.name = 'cyclops'; this.ready = false; this.water = null; this.on = () => {}; this.hit = []; this.k = K;
    this.x = 0; this.s = 0; this.y = 0; this.hd = 0; this.w = 0; this.v = 0; this.ph = 0; this.T = 0; this.home = null; this.ground = () => 0;
    this.J = J.map((p) => new V3(...p)); this.P = BN.map(() => new V3()); this.Q = BN.map(() => new Q4()); this.M = BN.map(() => new M4());
    const v = (value) => ({ value }); this.u = { uB: v(this.M), uWl: v(0), uLook: v(0), uGy: v(0), uK: v(K), uBlink: v(0), uLake: v(0), uLg: v(Array.from({ length: 12 }, () => new THREE.Vector4())), uEyeC: v(new V3(...EYEC)), uEyeA: v(new V3(...EYEA).normalize()), uWC: v(new V3(...WC)), uPL: v([new THREE.Vector4(), new THREE.Vector4()]), uPC: v([new V3(0.55, 0.8, 1.0), new V3(1.0, 0.62, 0.32)]) };
    this.mat = V.mat(VS, FS, { side: THREE.DoubleSide }, this.u); this.mmat = V.mat('#define MIRROR\n' + VS, '#define MIRROR\n' + FS, { side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, this.u);
    const g0 = new THREE.BufferGeometry(); this.body = new THREE.Mesh(g0, this.mat); this.mirror = new THREE.Mesh(g0, this.mmat); for (const [m, o] of [[this.body, 1], [this.mirror, 2]]) { m.frustumCulled = false; m.renderOrder = o; m.visible = false; this.obj.add(m); }
    // where it has stepped and where its needles have been
    const lc = v(new V3(0.55, 0.62, 0.72)); this.lc = lc.value;
    { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); this.dA = new THREE.InstancedBufferAttribute(new Float32Array(24 * 4), 4).setUsage(THREE.DynamicDrawUsage); this.dB = new THREE.InstancedBufferAttribute(new Float32Array(24 * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', this.dA); g.setAttribute('iB', this.dB); g.instanceCount = 0; this.dG = g;
      this.decal = new THREE.Mesh(g, V.mat(DVS, DFS, PRE, { uLc: lc })); this.decal.frustumCulled = false; this.decal.renderOrder = 3; this.obj.add(this.decal); }
    this.rings = []; this.NT = 220; this.trail = [0, 1].map(() => { const n = this.NT, g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const p = new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage), t = new THREE.BufferAttribute(new Float32Array(n * 8), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', p); g.setAttribute('aT', t); g.setIndex(I); g.setDrawRange(0, 0);
      const m = new THREE.Mesh(g, V.mat(TVS, TFS, PRE, { uLc: lc })); m.frustumCulled = false; m.renderOrder = 3; this.obj.add(m); return { m, p, t, h: [], last: null }; });
    // keep everything in place when the world's origin moves on (view.js rebase)
    this.body.onBeforeRender = () => { if (this.O !== V.O) this.sync(); };
    this.sculpt();
  }
  // sculpt the body off to one side, and fall back to doing it here if that can not happen
  sculpt() {
    const got = (o) => { const g = geometry(o); this.body.geometry = this.mirror.geometry = g; this.ready = true; this.body.visible = true; };
    let w = null; try { w = new Worker(new URL('./cyclopsbody.js', import.meta.url), { type: 'module', name: 'cyclops' }); } catch { w = null; }
    if (!w) { setTimeout(() => got(build(this.det())), 0); return; }
    w.onmessage = ({ data }) => { got(data); w.terminate(); }; w.onerror = () => { w.terminate(); got(build(this.det())); }; w.postMessage(this.det());
  }
  // how finely it is sculpted: 154 thousand triangles on a good machine, about half that on a weak one (V.q is the game's quality setting)
  det() { const q = this.V.q; return q === 0 ? 0.62 : q === 1 ? 0.5 : 0.42; }
  // put it down, home at x s. It wanders round there
  place(x, s, ground) {
    this.ground = ground || (() => 0); this.home = { x, s, R: 650 }; this.x = x; this.s = s; this.hd = this.hd || Math.random() * TAU; this.w = 0; this.ph = 0.05; this.T = 0; this.v = this.vmax(); this.y = this.ground(x, s); this.goal = null; this.px = null; this.rings = []; this.rings2 = [];
    for (const t of this.trail) { t.h = []; t.last = null; }
    const f = this.fwd(this.hd), r = this.right(this.hd); this.feet = [0, 1].map((i) => { const sd = i ? -1 : 1, b = (i ? 0.5 : 0) * S * K * 0, fx = x + r.x * sd * 10.8 * K - f.x * b, fs = s + r.s * sd * 10.8 * K - f.s * b; return { x: fx, s: fs, y: this.ground(fx, fs), yaw: this.hd, up: false, a: null, t: null, pitch: 0 }; });
    this.pel = { y: 28.5, vy: 0, sx: 0, dip: 0 }; this.look = { d: new V3(...EYEA).normalize(), hy: 0, hp: 0, t: 0, idle: new V3(0, -0.2, -1).normalize(), lock: 0, nx: 0, bl: 0, bt: 3, cy: 0, ty: 0, tp: 0 }; this.cloth = [0, 0, 0, 0]; this.arm = [0, 0]; this.ok = true;
    this.pose(0); this.sync();
  }
  fwd(h) { return { x: Math.sin(h), s: Math.cos(h) }; }
  right(h) { return { x: Math.cos(h), s: -Math.sin(h) }; }
  // the world point (x, y, s) in its own model metres, and back
  toM(x, y, s, o) { const dx = (x - this.x) / this.k, dz = -(s - this.s) / this.k, a = this.yaw, c = Math.cos(a), n = Math.sin(a); return o.set(dx * c - dz * n, (y - this.y) / this.k, dx * n + dz * c); }
  toW(m, o) { const a = this.yaw, c = Math.cos(a), n = Math.sin(a), X = m.x * c + m.z * n, Z = -m.x * n + m.z * c; o.x = this.x + X * this.k; o.y = this.y + m.y * this.k; o.s = this.s - Z * this.k; return o; }
  get yaw() { return Math.atan2(-Math.sin(this.hd), Math.cos(this.hd)); }

  // ---------- every frame
  update(dt, T, p) {
    if (!this.home || !this.ok || !(dt > 0)) { if (this.home) this.sync(); return; } dt = Math.min(dt, 0.1); this.T += dt;
    if (this.route) this.river(dt, p); else this.wander(dt); const sp = this.v, f = this.fwd(this.hd);
    this.x += f.x * sp * dt; this.s += f.s * sp * dt; this.hd += this.w * dt; this.y += (this.ground(this.x, this.s) - this.y) * ex(dt, 2);
    const rate = sp / (2 * S * this.k), p0 = this.ph; this.ph += rate * dt;
    for (let i = 0; i < 2; i++) this.foot(i, p0, dt, rate);
    this.pose(dt, p); this.drag(dt); this.marks(dt); this.sync();
  }
  // where it is going: a spot somewhere round home, turned toward in a wide arc. It slows a little on the turns
  wander(dt) {
    const H = this.home; if (!this.goal || Math.hypot(this.goal.x - this.x, this.goal.s - this.s) < 160 || (this.gt -= dt) < 0) { const a = Math.random() * TAU, r = H.R * Math.sqrt(0.15 + 0.85 * Math.random()); this.goal = { x: H.x + Math.cos(a) * r, s: H.s + Math.sin(a) * r }; this.gt = 70 + Math.random() * 50; }
    const want = Math.atan2(this.goal.x - this.x, this.goal.s - this.s), e = turn(want - this.hd), far = Math.hypot(this.x - H.x, this.s - H.s) > H.R * 1.15, wm = (far ? 1.4 : 1) * this.vmax() / 210, wt = clamp(e * 0.25, -wm, wm);
    this.w += (wt - this.w) * ex(dt, 0.35); this.v += (this.vmax() * (1 - 0.25 * Math.min(1, Math.abs(this.w) / (this.vmax() / 210))) - this.v) * ex(dt, 0.5);
  }
  // in the soul stage it walks up the river toward you, one foot either side of it, and times its walk so it meets you at route.meet.
  // route.x(s) is the middle of the river at s. It walks a little faster or slower (never stops) so you pass under it there
  river(dt, p) {
    // as you come near it bends its walk onto your line, slowly, so you go between its feet and not round it
    const R = this.route, vp = p ? Math.max(35, p.vs || 0) : 35, ah = this.s - (p && p.s < this.s ? clamp((this.s - p.s) * this.v / (this.v + vp), 70, 300) : 300), near = p && p.s < this.s ? clamp(1.3 - (this.s - p.s) / 1700, 0, 1) : 0; const off = p ? p.x - R.x(p.s) : 0; this.px = this.px == null ? off : this.px + (off - this.px) * ex(dt, 0.6); // how far off the river's middle you fly
    const tx = R.x(ah) + this.px * near, want = Math.atan2(tx - this.x, ah - this.s), e = turn(want - this.hd), wm = this.vmax() / 110; this.w += (clamp(e * 0.5, -wm, wm) - this.w) * ex(dt, 0.6);
    let v = this.vmax(); if (p && p.s < R.meet - 50) { const tp = (R.meet - p.s) / Math.max(35, p.vs || 0); v = clamp((this.s - R.meet) / Math.max(tp, 1), 0.45 * v, 1.15 * v); } this.v += (v - this.v) * ex(dt, 0.4);
  }
  // what of it you can run into: each leg as two fat bones, hip to knee and knee to ankle, in world metres [ax, ay, as, bx, by, bs, r]
  legs() { const k = this.k, P = this.P, o = [], w = (b) => this.toW(P[b], {}); for (const [t, s, f] of [[B.thL, B.shL, B.ftL], [B.thR, B.shR, B.ftR]]) { const a = w(t), b = w(s), c = w(f); o.push([a.x, a.y, a.s, b.x, b.y, b.s, 5.6 * k], [b.x, b.y, b.s, c.x, c.y, c.s, 4.4 * k]); } return o; }
  vmax() { return 2 * S * this.k / TC; }
  // one foot: down and still, or up and on its way to where the body will be over it
  foot(i, p0, dt, rate) {
    const F = this.feet[i], o = i * 0.5, a = fr(p0 + o), b = fr(this.ph + o), up = b < SW, k = this.k;
    if (up && !F.up) { F.up = true; F.a = { x: F.x, s: F.s, y: F.y, yaw: F.yaw }; this.on('lift', { x: F.x, s: F.s, i }); }
    if (F.up) {
      const u = clamp(b / SW, 0, 1); if (u < 0.8 || !F.t) F.t = this.aimFoot(i, rate > 1e-4 ? (SW + (1 - SW) * 0.5 - b) / rate : 0);
      const e = u * u * u * (u * (u * 6 - 15) + 10), A = F.a, t = F.t; F.x = A.x + (t.x - A.x) * e; F.s = A.s + (t.s - A.s) * e; F.yaw = A.yaw + turn(t.yaw - A.yaw) * e;
      const g = this.ground(F.x, F.s); F.y = Math.max(g, A.y + (t.y - A.y) * e) + LIFT * k * Math.pow(Math.sin(Math.PI * u), 1.3) * (1 - 0.35 * u); F.pitch = -0.3 * Math.sin(Math.PI * Math.min(1, u * 1.7)) + 0.17 * Math.sin(Math.PI * clamp((u - 0.5) / 0.5, 0, 1)); F.y += k * (Math.max(0, -Math.sin(F.pitch)) * 8 + Math.max(0, Math.sin(F.pitch)) * 3);
      // water runs off the foot as it comes up out of the lake, in strings that thin as it rises
      if (u < 0.5 && this.V.part && this.route) { const V = this.V, n = V.q > 1 ? 3 : V.q > 0 ? 2 : 1, c = this.drip || (this.drip = new V3(0.16, 0.2, 0.27)); for (let j = 0; j < n; j++) { if (Math.random() > 1 - u * 1.6) continue; const an = Math.random() * TAU, r = (3 + 3 * Math.random()) * k; V.part(F.x + Math.cos(an) * r, F.y + Math.random() * 3 * k, F.s + Math.sin(an) * r, 0, -2 - Math.random() * 6, 0, c, 0.3, 2.5 + Math.random() * 2.5, 1.2 + Math.random(), 20, 0.6); } }
      if (!up) { F.up = false; F.x = t.x; F.s = t.s; F.y = this.ground(t.x, t.s); F.yaw = t.yaw; F.pitch = 0; this.land(i, F); }
    } else F.pitch *= 1 - ex(dt, 10);
  }
  // where a foot should come down: beside where the body will be at the middle of that foot's stance, on the curve it is turning on
  aimFoot(i, tau) {
    const v = this.v, w = this.w, h = this.hd + w * tau; let x, s; if (Math.abs(w) > 1e-4) { x = this.x + v / w * (Math.cos(this.hd) - Math.cos(h)); s = this.s + v / w * (Math.sin(h) - Math.sin(this.hd)); } else { x = this.x + Math.sin(h) * v * tau; s = this.s + Math.cos(h) * v * tau; }
    const r = this.right(h), f = this.fwd(h), sd = i ? -1 : 1, k = this.k; x += r.x * sd * 10.8 * k - f.x * 0.6 * k; s += r.s * sd * 10.8 * k - f.s * 0.6 * k; return { x, s, y: this.ground(x, s), yaw: h + sd * 0.07 };
  }
  // a foot comes down: the body sinks into it, the ground rings, and anyone listening hears it
  land(i, F) {
    this.pel.dip = 1; const k = this.k, y = F.y, V = this.V, f = this.fwd(F.yaw), cx = F.x - f.x * 2.5 * k, cs = F.s - f.s * 2.5 * k;
    this.rings.push({ x: cx, s: cs, y, t: 0, L: 5.5, r0: 6 * k, r1: 46 * k, w: 0.07 }, { x: cx, s: cs, y, t: -0.18, L: 3.2, r0: 3 * k, r1: 20 * k, w: 0.12 });
    if (V.part) { const wet = this.water != null || (V.soul && V.soul.on > 0.02), c = wet ? new V3(0.2, 0.25, 0.33) : V.sandCol ? V.sandCol(0.9) : new V3(0.5, 0.45, 0.4), n = [26, 44, 70][V.q | 0] || 44; for (let j = 0; j < n; j++) { const a = Math.random() * TAU, u = Math.random(), r = 7 * k * (0.6 + 0.6 * Math.random()); V.part(cx + Math.cos(a) * r, y + 0.5, cs + Math.sin(a) * r, Math.cos(a) * (10 + 22 * u), (wet ? 14 : 5) + (wet ? 30 : 10) * Math.random() * (1 - u * 0.5), Math.sin(a) * (10 + 22 * u), c, 0.32, (wet ? 5 : 9) + 8 * Math.random(), 1.6 + Math.random() * 1.4, wet ? 20 : 2, wet ? 1.2 : 2.4); } }
    this.on('step', { x: cx, s: cs, y, i, k });
  }
  // the bones, from the feet up
  pose(dt, pl) {
    const k = this.k, P = this.P, Q = this.Q, Jb = this.J, pel = this.pel, ph = this.ph, M = (a) => this.toM(a.x, a.y, a.s, new V3());
    const A = this.feet.map((F) => M(F).add(_a.set(0, J[B.ftL][1], 0))); // ankles, in model metres
    // the hips: over the foot that is down, as high as that leg lets them be, sunk for a moment after each landing
    const sx = 1.5 * Math.cos(TAU * (ph - 0.69)), yawP = 0.075 * Math.sin(TAU * (ph - 0.19)), roll = 0.045 * Math.cos(TAU * (ph - 0.69)), Lm = (Jb[B.shL].distanceTo(Jb[B.thL]) + Jb[B.ftL].distanceTo(Jb[B.shL])) * 0.975;
    let top = 27.7 + 1.0 * Math.cos(2 * TAU * (ph - 0.69)); for (let i = 0; i < 2; i++) { const F = this.feet[i], a = A[i], hx = (i ? -9.6 : 9.6) + sx, hz = 0.5, d = Math.hypot(a.x - hx, a.z - hz), y = a.y + Math.sqrt(Math.max(1, Lm * Lm - d * d)) + 1; if (!F.up) top = Math.min(top, y); }
    pel.dip = Math.max(0, pel.dip - dt * 1.6); const want = top - 1.4 * Math.sin(Math.PI * Math.min(1, (1 - pel.dip) * 1.4)) * (pel.dip > 0 ? 1 : 0) + 0.25 * Math.sin(this.T * 0.55);
    if (!dt) pel.y = want; else if (want < pel.y) pel.y = want; else pel.y += (want - pel.y) * ex(dt, 3.5); pel.sx += (sx - pel.sx) * ex(dt || 1, 4);
    Q[B.hip].setFromEuler(new THREE.Euler(0.05, yawP, roll, 'YXZ')); P[B.hip].set(pel.sx, pel.y, Jb[B.hip].z);
    const fk = (i, par, q) => { Q[i].copy(Q[par]).multiply(q); P[i].copy(Jb[i]).sub(Jb[par]).applyQuaternion(Q[par]).add(P[par]); };
    const T = this.T, br = Math.sin(T * 0.62);
    fk(B.spine, B.hip, _q.setFromEuler(new THREE.Euler(0.02 + 0.012 * br, -yawP * 0.9, -roll * 0.8, 'YXZ'))); const L = this.look; this.see(dt, pl); L.cy += (clamp(L.ty * 0.35, -0.34, 0.34) * L.lock - L.cy) * ex(dt || 1, 0.7); // when it watches you it turns its shoulders a little too
    fk(B.chest, B.spine, _q.setFromEuler(new THREE.Euler(0.02 + 0.02 * br, -yawP * 0.8 + L.cy, -roll * 0.5 + 0.02 * Math.sin(TAU * ph), 'YXZ')));
    // the head turns to what the eye wants, the eye goes the rest of the way. It blinks now and then, slowly
    L.hy += (clamp(L.ty * 0.55 - L.cy, -0.62, 0.62) - L.hy) * ex(dt || 1, 1.3); L.hp += (clamp(L.tp * 0.5, -0.55, 0.28) - L.hp) * ex(dt || 1, 1.3);
    fk(B.head, B.chest, _q.setFromEuler(new THREE.Euler(L.hp - 0.04, L.hy + yawP * 0.7, roll * 0.6, 'YXZ'))); // it keeps its head still while the body rolls under it
    { const iq = new Q4().copy(Q[B.head]).invert(), d = _b.copy(L.d).applyQuaternion(iq), e0 = _c.set(...EYEA).normalize(), an = Math.acos(clamp(d.dot(e0), -1, 1)); if (an > 0.75) d.lerp(e0, 1 - 0.75 / an).normalize(); fk(B.eye, B.head, new Q4().setFromUnitVectors(e0, d)); const pit = Math.asin(clamp(d.y, -1, 1)) - Math.asin(e0.y); fk(B.lid, B.head, rx(new Q4(), clamp(pit * 0.6, -0.3, 0.25) - L.bl * 1.35)); }
    // arms hang from the shoulders and swing against the legs, the elbows give a little, and the needles drag their points over the ground behind
    for (let i = 0; i < 2; i++) {
      const sd = i ? -1 : 1, u = i ? B.upR : B.upL, f = i ? B.foR : B.foL, n = i ? B.ndR : B.ndL, sw = Math.cos(TAU * (ph - (i ? 0.40 : 0.90) + 0.06)), ar = this.arm;
      ar[i] += (sw - ar[i]) * ex(dt || 1, 2.2); const yq = new Q4().setFromAxisAngle(Y1, yawP * -0.8), a1 = new Q4().setFromEuler(new THREE.Euler(0.04 + 0.26 * ar[i], 0, sd * (0.05 + 0.02 * Math.max(0, -ar[i])), 'XYZ'));
      Q[u].copy(yq).multiply(a1); P[u].copy(Jb[u]).sub(Jb[B.chest]).applyQuaternion(Q[B.chest]).add(P[B.chest]);
      fk(f, u, rx(_q, 0.08 + 0.14 * Math.max(0, ar[i]) + 0.03 * br));
      const wr = P[n].copy(Jb[n]).sub(Jb[f]).applyQuaternion(Q[f]).add(P[f]), tip = _c.set(TIP[0] * sd, TIP[1], TIP[2]).sub(Jb[n]), Ln = tip.length(), d0 = tip.clone().normalize();
      const ww = this.toW(wr, {}), gy = (this.ground(ww.x, ww.s) - this.y) / k + 0.15, hw = wr.y - gy; let d1;
      if (hw < Ln * 0.995) { const dy = -hw / Ln, bk = Math.sqrt(1 - dy * dy); d1 = new V3(sd * 0.1 * bk, dy, bk * 0.99).normalize(); } else d1 = d0.clone().applyQuaternion(Q[f]);
      Q[n].setFromUnitVectors(d0, d1); this['tip' + i] = this.toW(_d.copy(tip).applyQuaternion(Q[n]).add(wr), this['tip' + i] || {}); this['tip' + i].on = hw < Ln * 0.995;
    }
    // legs reach down to the ankles, knees forward. Feet lie flat on the ground, turned the way they were put down
    for (let i = 0; i < 2; i++) {
      const t = i ? B.thR : B.thL, s = i ? B.shR : B.shL, f = i ? B.ftR : B.ftL, F = this.feet[i]; P[t].copy(Jb[t]).sub(Jb[B.hip]).applyQuaternion(Q[B.hip]).add(P[B.hip]);
      const h = P[t], L1 = Jb[s].distanceTo(Jb[t]), L2 = Jb[f].distanceTo(Jb[s]), at = A[i], dv = _a.copy(at).sub(h); let d = dv.length(); d = clamp(d, Math.abs(L1 - L2) + 0.1, L1 + L2 - 0.05); dv.normalize(); const an = at.clone(); an.copy(h).addScaledVector(dv, d);
      const fy = F.yaw - this.hd, pole = new V3(-Math.sin(fy) * 0.2 + (i ? -0.12 : 0.12), 0, -1).normalize(), pp = pole.addScaledVector(dv, -pole.dot(dv)).normalize(), aa = (L1 * L1 - L2 * L2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, L1 * L1 - aa * aa)), kn = h.clone().addScaledVector(dv, aa).addScaledVector(pp, hh);
      const zb = new V3(0, 0, -1); aim(Q[t], _d.copy(Jb[s]).sub(Jb[t]), zb, kn.clone().sub(h), pp); P[s].copy(kn); aim(Q[s], new V3().copy(Jb[f]).sub(Jb[s]), zb, an.clone().sub(kn), pp); P[f].copy(an);
      Q[f].setFromEuler(new THREE.Euler(F.pitch, -(F.yaw - this.hd), 0, 'YXZ'));
    }
    // the cloth swings behind the legs and settles slowly
    { const c = this.cloth, th = [B.thL, B.thR].map((t) => { const d = _a.copy(P[t === B.thL ? B.shL : B.shR]).sub(P[t]); return Math.atan2(-d.z, -d.y); }), wf = Math.max(0, ...th) * 0.9 + 0.05, wb = Math.min(0, ...th) * 0.45 - 0.03, dtt = dt || 0;
      c[1] += ((wf - c[0]) * 26 - c[1] * 3.2) * dtt; c[0] += c[1] * dtt; c[3] += ((wb - c[2]) * 22 - c[3] * 3) * dtt; c[2] += c[3] * dtt; if (!dt) { c[0] = wf; c[2] = wb; } c[0] = clamp(c[0], -0.15, 0.5); c[2] = clamp(c[2], -0.3, 0.12);
      const yq = new Q4().setFromAxisAngle(Y1, yawP); for (const [b, a] of [[B.clF, c[0]], [B.clB, c[2]]]) { Q[b].copy(yq).multiply(rx(_q, a)); P[b].copy(Jb[b]).sub(Jb[B.hip]).applyQuaternion(Q[B.hip]).add(P[B.hip]); } }
    for (let i = 0; i < NB; i++) this.M[i].compose(P[i], Q[i], _a.set(1, 1, 1)).multiply(_m.makeTranslation(-Jb[i].x, -Jb[i].y, -Jb[i].z));
    // what you bump into: the trunk, the head, the shoulders, and the legs
    const hp = (b, x, y, z, r) => { const o = this.toW(_a.set(x, y, z).sub(Jb[b]).applyQuaternion(Q[b]).add(P[b]), {}); o.r = r * k; return o; }; this.hit = [hp(B.chest, 0, 66, -3, 17), hp(B.spine, 0, 44, -1, 13), hp(B.head, 0, 87, -13, 8), hp(B.chest, 22, 82, -2, 8), hp(B.chest, -22, 82, -2, 8), hp(B.shL, 10.5, 11, 0, 6), hp(B.shR, -10.5, 11, 0, 6)];
  }
  // the eye: little quick looks about when nothing is near, and you, when you come close
  see(dt, pl) {
    const L = this.look, E = this.toW(this.P[B.eye], {}), V = this.V; L.t -= dt;
    let tgt = null; if (pl && pl.s != null) { const d = Math.hypot(pl.x - E.x, pl.y - E.y, pl.s - E.s); if (d < LOOK) tgt = pl; }
    L.lock += ((tgt ? 1 : 0) - L.lock) * ex(dt || 1, tgt ? 2.5 : 0.6); this.u.uLook.value = L.lock;
    let d; if (tgt) { d = this.toM(tgt.x, tgt.y, tgt.s, new V3()).sub(this.P[B.eye]).normalize(); if (!L.seen) { L.seen = true; this.on('see', { x: E.x, s: E.s }); } }
    else { L.seen = false; if (L.t < 0) { L.t = 1.2 + Math.random() * 3.2; const a = (Math.random() - 0.5) * 2.2, e = Math.random() < 0.3 ? -0.55 - Math.random() * 0.3 : (Math.random() - 0.6) * 0.5; L.idle.set(-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); } d = L.idle; }
    L.d.lerp(d, ex(dt || 1, 9)).normalize(); const fl = Math.hypot(d.x, d.z); L.ty = Math.atan2(-d.x, -d.z); L.tp = Math.atan2(d.y, fl) - 0.1;
    L.bt -= dt; if (L.bt < 0) { L.bt = 3.5 + Math.random() * 6 + L.lock * 4; L.blT = 0; } if (L.blT != null) { L.blT += dt; const u = L.blT / 0.55; L.bl = u < 0.35 ? Math.sin(u / 0.35 * Math.PI / 2) : u < 1 ? Math.cos((u - 0.35) / 0.65 * Math.PI / 2) : 0; if (u >= 1) L.blT = null; } this.u.uBlink.value = L.bl;
  }
  // the needle points draw two lines behind it, over water or ground, that fade slowly
  drag(dt) {
    for (let i = 0; i < 2; i++) { const t = this.trail[i], p = this['tip' + i]; if (!p) continue; const g = this.ground(p.x, p.s);
      if (p.on && (!t.last || Math.hypot(p.x - t.last.x, p.s - t.last.s) > 1.6)) { t.h.push({ x: p.x, s: p.s, y: g, a: this.T }); t.last = { x: p.x, s: p.s }; if (t.h.length > this.NT) t.h.shift();
        if (this.V.part && Math.random() < 0.5) { const c = new V3(0.24, 0.29, 0.38), f = this.fwd(this.hd); this.V.part(p.x, g + 0.4, p.s, (Math.random() - 0.5) * 6 + f.x * 3, 3 + Math.random() * 5, (Math.random() - 0.5) * 6 + f.s * 3, c, 0.25, 2 + Math.random() * 3, 0.9 + Math.random() * 0.6, 14, 0.6); }
        if ((t.n = (t.n || 0) + 1) % 9 === 0) this.on('drag', { x: p.x, s: p.s, i }); }
      else if (!p.on) t.last = null; }
  }
  // rings out from the feet, and a soft shadow under it
  marks(dt) {
    for (const r of this.rings) r.t += dt; this.rings = this.rings.filter((r) => r.t < r.L);
  }
  // everything into the picture: bones to the shader, it and its marks to where the world's origin is now
  sync() {
    const V = this.V, O = V.O, k = this.k; this.O = O; if (!this.home) return;
    const vis = this.ready; this.body.visible = vis; this.body.position.set(this.x, this.y, -(this.s - O)); this.body.rotation.set(0, this.yaw, 0); this.body.scale.setScalar(k); this.body.updateMatrixWorld();
    { const e = _a.set(...EYEC).applyMatrix4(this.M[B.eye]).add(_b.set(...EYEA).multiplyScalar(4)).applyMatrix4(this.body.matrixWorld), w = _c.set(WC[0], WC[1] - 14, WC[2] - 4).applyMatrix4(this.M[B.chest]).applyMatrix4(this.body.matrixWorld), L = this.u.uPL.value; L[0].set(e.x, e.y, e.z, 0.5 + 1.3 * this.look.lock); L[1].set(w.x, w.y, w.z, 1.15); } // the eye lights its own face, and the world's lights fall on its shoulders
    const wl = this.water ?? (V.soul && V.soul.on > 0.01 && V.soul.a != null ? V.soul.wl : null); this.mirror.visible = vis && wl != null; if (wl != null) { this.u.uWl.value = wl; this.mirror.position.copy(this.body.position); this.mirror.rotation.copy(this.body.rotation); this.mirror.scale.copy(this.body.scale); this.mirror.updateMatrixWorld(); }
    this.u.uGy.value = this.y; this.u.uLake.value = wl != null ? 1 : 0; [[B.thL, B.shL, 8.0, 6.4], [B.shL, B.ftL, 6.0, 4.6], [B.thR, B.shR, 8.0, 6.4], [B.shR, B.ftR, 6.0, 4.6]].forEach(([a, b, r, q], i) => { const L = this.u.uLg.value, A = this.P[a], E = this.P[b]; L[i * 2].set(A.x, A.y, A.z, r); L[i * 2 + 1].set(E.x, E.y, E.z, q); }); for (const d of [0, 1]) for (const e of [0, 1]) { const v = _d.set(d ? -7 : 7, 30.5 + 4 * e, 5.2 - 2.5 * e).sub(J0H).applyQuaternion(this.Q[B.hip]).add(this.P[B.hip]); this.u.uLg.value[8 + d * 2 + e].set(v.x, v.y, v.z, 8.9 - e); } this.u.uK.value = k;
    // marks are kept round home, so their numbers stay small
    const hx = this.home.x, hs = this.home.s; for (const m of [this.decal, ...this.trail.map((t) => t.m)]) { m.position.set(hx, 0, -(hs - O)); m.updateMatrixWorld(); }
    const A = this.dA.array, Bb = this.dB.array; let n = 0; const put = (x, y, s, r, kind, a, w) => { if (n >= 24) return; A.set([x - hx, y + 0.6, -(s - hs), r], n * 4); Bb.set([kind, a, w, 0], n * 4); n++; };
    put(this.x, this.y, this.s, 30 * k, 1, 0.34, 0); for (const F of this.feet || []) { const h = clamp((F.y - this.ground(F.x, F.s)) / (LIFT * k), 0, 1); put(F.x, this.ground(F.x, F.s), F.s, (9 + 6 * h) * k, 1, 0.42 * (1 - 0.6 * h), 0); }
    for (const r of this.rings) { if (r.t < 0) continue; const u = r.t / r.L, e = 1 - Math.pow(1 - u, 2.2); put(r.x, r.y, r.s, r.r0 + (r.r1 - r.r0) * e, 0, (1 - u) * (1 - u) * Math.min(1, r.t * 8), r.w); }
    this.dG.instanceCount = n; this.dA.needsUpdate = this.dB.needsUpdate = true;
    for (const t of this.trail) { const h = t.h, N = h.length, Pp = t.p.array, Tt = t.t.array, w = 0.9 * k; for (let j = 0; j < N; j++) { const a = h[Math.max(0, j - 1)], b = h[Math.min(N - 1, j + 1)], dx = b.x - a.x, ds = b.s - a.s, l = Math.hypot(dx, ds) || 1, nx = -ds / l * w, ns = dx / l * w, c = h[j], age = this.T - c.a, kk = Math.max(0, 1 - age / 26) * Math.min(1, (N - 1 - j) * 0.08 + 0.3), y = c.y + 0.35;
        Pp.set([c.x + nx - hx, y, -(c.s + ns - hs), c.x - nx - hx, y, -(c.s - ns - hs)], j * 6); Tt.set([kk * kk, -1, 0, 0, kk * kk, 1, 0, 0], j * 8); }
      t.m.geometry.setDrawRange(0, Math.max(0, N - 1) * 6); t.p.needsUpdate = t.t.needsUpdate = true; }
  }
  // gone from the world: nothing drawn
  hide() { this.body.visible = this.mirror.visible = false; this.dG.instanceCount = 0; for (const t of this.trail) t.m.geometry.setDrawRange(0, 0); }
}

// ---------- ?see=cyclops: the giant on its own, walking on a plain floor, with the droplet going past now and then. It is in no menu
// main.js hands over what it has: g.launch(world, o) and g.world (which world to stand it in)
export function seeCyclops(V, sf, g) {
  const cy = new Cyclops(V), W = g.height; V.scene.add(cy.obj); let at = null, mode = 'orbit', a = 0.4, fake = { x: 0, y: 0, s: 0, t: 0 };
  const home = () => { const p = sf.s.p; at = { x: p.x + 0, s: p.s + 900 }; cy.hd = 1e-4; cy.place(at.x, at.s, (x, s) => W(x, s)); };
  const ui = document.createElement('div'); ui.id = 'cySee'; ui.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;z-index:60;font:500 13px system-ui,sans-serif;max-width:96vw';
  for (const [t, k] of [['Orbit', 'orbit'], ['Front', 'front'], ['Side', 'side'], ['Three quarter', 'tq'], ['Follow', 'follow'], ['Feet', 'feet'], ['Eye', 'eye']]) { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'padding:8px 12px;border-radius:9px;border:1px solid #9cc4ff66;background:#0c0f1acc;color:#dfe8ff;cursor:pointer'; b.onclick = () => { mode = k; sf.snd?.start?.(); }; ui.append(b); } document.body.append(ui);
  // its steps and the scrape of its needles, heard from where the camera is (the soul stage plays its own, see soul.js)
  cy.on = (k, d) => { const n = sf.snd; if (!n?.a || n.a.state !== 'running') return; try { const t = n.a.currentTime + 0.01; if (k === 'step') { const c = n.osc('sine', 36, t, 0.05, 2.6, 0.5, [n.fx, n.rev]); c.frequency.exponentialRampToValueAtTime(22, t + 1.8); n.hit(t, 0.3, 120, 0.4, 2.2, 'lowpass', n.rev); n.hit(t + 0.05, 0.08, 900, 0.6, 1.2, 'bandpass', n.rev); } else if (k === 'drag') n.hit(t, 0.025, 2600, 3, 0.5, 'bandpass', n.rev); } catch {} };
  const r0 = V.render.bind(V); let tq = 0;
  V.render = (st, dt) => {
    if (!at || Math.abs(sf.s.p.s - at.s) > 6000 && !cy.lockAt) home(); a += dt * 0.06; tq += dt;
    // the droplet comes round past its face every half minute or so
    const k = cy.k, E = cy.toW(cy.P[B.eye], {}), u = (tq % 32) / 32, ang = (u - 0.5) * 3.4, R = 900 - 700 * Math.exp(-Math.pow((u - 0.5) * 4, 2)), f = cy.fwd(cy.hd);
    fake.x = E.x + Math.sin(cy.hd + ang) * R; fake.s = E.s + Math.cos(cy.hd + ang) * R; fake.y = E.y - 40 + 60 * Math.sin(u * TAU); fake.t = st.p.t;
    if (!cy.noFly) { const q = { ...st.p, x: fake.x, y: fake.y, s: fake.s, vx: 0, vy: 0, vs: 0 }; st = { ...st, p: q }; }
    cy.update(dt, cy.T + dt, cy.noFly ? null : fake);
    const c = { ...st.cam }, H = 96 * k, C = cy.toW(new V3(0, 52, 0), {}); let yaw = cy.hd, D = H * 1.9, h = H * 0.42, ty = C.y;
    if (mode === 'orbit') { yaw += a; D = H * (1.7 + 0.25 * Math.sin(a * 0.7)); } else if (mode === 'front') { yaw += 0; } else if (mode === 'side') { yaw += Math.PI / 2; } else if (mode === 'tq') { yaw += 0.75; } else if (mode === 'follow') { yaw += Math.PI - 0.5; D = H * 1.5; } else if (mode === 'feet') { yaw += 1.1; D = H * 0.75; h = H * 0.06; ty = cy.y + H * 0.12; } else if (mode === 'eye') { yaw += 0.35; D = H * 0.6; const e = cy.toW(cy.P[B.head], {}); h = e.y - cy.y + 30; ty = e.y; C.x = e.x; C.s = e.s; }
    if (cy.cam) [yaw, D, h, ty] = cy.cam(cy, yaw, D, h, ty, C);
    c.x = C.x + Math.sin(yaw) * D; c.s = C.s + Math.cos(yaw) * D; c.y = Math.max(cy.y + h, W(c.x, c.s) + 4); c.tx = C.x; c.ts = C.s; c.ty = ty; c.roll = 0; c.fov = 50; c.b = D;
    r0({ ...st, cam: c, hide: false }, dt);
  };
  window.__cy = cy; return cy;
}
