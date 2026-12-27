// The sea you can see into and dive under, and space. Everything the parts of a made level need that the worlds never had.
// sections.js says where the parts are and what land and water each has. This blends their skies as you go, draws the water, the reef, the fish,
// the bubbles and light under it, and out in space the near stars, drifting rocks and planets. It also makes the water hold you up, and space let go of you a little.
import * as THREE from './three.module.js';
import { HEAD, GROUND, UNDER } from './shaders.js';
import { amp, height, sea, chop } from './terrain.js';
import { WORLDS, MADE } from './worlds.js';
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
const CORAL = ['#ff5d8f', '#ff9a52', '#ffd25e', '#6fe6c4', '#a98bff', '#45c2f0', '#f2367e', '#ff6a5a'].map(col);
const DEEPB = col('#0a3f8a'), NIGHTB = col('#06102e'); // the water's own colour in the twilight, and in the dark
const FISH = [['#ffd23a', '#fff4b0'], ['#2f7dff', '#bfe4ff'], ['#ff7a2a', '#ffffff'], ['#c8d4e0', '#ffffff'], ['#ff5aa8', '#ffd6ea'], ['#29d6b4', '#d8fff4'], ['#8f6aff', '#e6dcff'], ['#ff3d3d', '#ffe0c8']];

// ---- shaders
// whirlpools on the water: x, s, how wide, how deep (0 when there is none). The sheet sinks into each funnel the way the droplet does (tide.js whirlH), and leaves its middle to the whirl's own finer mesh (tidefx.js)
const WH = `uniform vec4 uWh[4]; float whd(vec2 p){ float d=0.; for(int i=0;i<4;i++){ vec4 w=uWh[i]; if(w.w<=0.) continue; float u=max(0.,1.-distance(p,w.xy)/w.z); d-=w.w*pow(u,2.4); } return d; }
float whin(vec2 p){ float k=1.; for(int i=0;i<4;i++){ vec4 w=uWh[i]; if(w.w<=0.) continue; k*=smoothstep(.82,1.04,distance(p,w.xy)/w.z); } return k; }`;
const sheetVS = `${HEAD}${UNDER}${WH}uniform vec3 uC,uSwP; varying vec3 vP; varying float vL,vK; varying vec2 vG;
void main(){ vec2 g=position.xy, q=sign(g)*pow(abs(g),vec2(2.3))*7000., p=vec2(uC.x,uC.z)+q; vec2 W=wlev2(p.y); vL=W.y<.02?-1e4:W.x; vK=W.y;
  // a long slow swell on top of the ripples, gone by the time it is far off. vG is which way it leans, for the light
  float k=uDeep.z*smoothstep(2600.,400.,length(q)); vec2 a=vec2(.031,.017), b=vec2(-.013,.041), c=vec2(.06,-.045); float pa=dot(p,a)+uSwP.x, pb=dot(p,b)+uSwP.y, pc=dot(p,c)+uSwP.z; // the same swell you ride (sections.js SWELL), its clock and the far origin kept in uSwP
  float h=k*(sin(pa)*.55+sin(pb)*.35+sin(pc)*.15); vG=k*(a*cos(pa)*.55+b*cos(pb)*.35+c*cos(pc)*.15); vP=vec3(p.x,W.x+h+whd(p),-p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const sheetFS = `${HEAD}${UNDER}${WH}uniform vec4 uRip; varying vec3 vP; varying float vL,vK; varying vec2 vG;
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
    vec3 R=refract(-V,-N,1.33); float win=dot(R,R)>.01?1.:0.; vec3 up=skyBase(normalize(vec3(R.x,abs(R.y)+.05,R.z)))*1.3+uSunC*pow(max(dot(R,uSun),0.),40.)*2.;
    // outside the window the top of the water is a mirror, and what it shows is the deep under you. The window's edge burns a little
    vec3 dn=reflect(-V,-N), tir=skyBase(normalize(vec3(dn.x,0.,dn.z)))*.85+uWat.rgb*uAmb*.25; float e=win*smoothstep(0.,.05,R.y)*smoothstep(.22,.04,R.y);
    vec3 c=mix(mix(uWat.rgb*(uAmb*.8+uSunC*.3)*1.1,tir,(1.-win)*.6),up,win*smoothstep(0.,.25,R.y))+uSunC*mix(uWat.rgb,vec3(1.),.5)*pow(max(1.-length(s)*1.4,0.),5.)*.35+up*e*.35;
    gl_FragColor=vec4(fogged(c,rp,0.),1.);
  } }`;
const coralVS = `${HEAD}attribute vec4 iP,iS; attribute float aH; uniform vec4 uDeepS; varying vec3 vP,vN,vL; varying float vH; varying vec4 vS;
void main(){ float c=cos(iP.w), s=sin(iP.w); vec3 p=position*iS.x, n=normal; p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz;
  float sw=iS.z*aH*aH*iS.x; p.x+=sin(uTime*.8+iP.x*.07+iP.z*.05+aH*1.5)*sw; p.z+=cos(uTime*.6+iP.x*.05-aH)*sw*.7;
  vP=iP.xyz+p; if((iS.w>.5&&iS.w<1.5)||(iS.w>3.5&&iS.w<4.5)){ vec2 d=vP.xz-uDeepS.xz; float k=smoothstep(4.+4.*iS.x,1.5,length(d))*smoothstep(6.+aH*6.*iS.x,1.,abs(uDeepS.y-vP.y)); vP.xz+=normalize(d+.001)*k*aH*aH*iS.x*2.2; vP.y-=k*aH*aH*iS.x*.6; } // weed and fans bend away as you pass through
  vN=n; vL=position; vH=aH; vS=iS; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const coralFS = `${HEAD}${UNDER}uniform vec3 uCor[8]; varying vec3 vP,vN,vL; varying float vH; varying vec4 vS;
void main(){ vec3 rp=vP-cameraPosition; vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; float k=vS.w; vec3 b=k>3.5&&k<4.5?mix(vec3(.22,.42,.12),vec3(.62,.52,.16),fract(vS.y*.37)):uCor[int(vS.y)]; // weed is green and gold, coral is anything
  if(k>.5&&k<1.5){ float h=tx(vL.xy*.9+vS.y).r*.6+tx(vL.xy*2.3).g*.4; if(abs(h-.5)>.17&&length(vL.xy-vec2(0.,.5))<.9) discard; } // the fan is lace
  float g=k>1.5&&k<2.5?smoothstep(.04,.0,abs(tx(vL.xz*.7+vL.y*.3).r-.5))*.6:0.; // the brain has its folds
  vec3 al=mix(b*.38,b,smoothstep(0.,1.,vH))*(1.-g)+b*.15*g; float nl=max(dot(N,uSun),0.)*.8+.2;
  vec3 c=al*(uSunC*nl*.6+uAmb*1.2+.18*uDeep.x)+b*(.08+pow(vH,4.)*.45)*uDeep.x; c=underL(c,vP,N,al); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
const fishVS = `${HEAD}attribute vec4 iA,iB; attribute float aT; varying vec3 vP,vN,vL; varying vec4 vB;
void main(){ float a=iA.w+uTime*iB.y, r=iB.x; vec3 c=iA.xyz+vec3(cos(a)*r,sin(a*2.+iA.w*3.)*r*.14,-sin(a)*r*.62);
  vec3 f=normalize(vec3(-sin(a)*r,cos(a*2.+iA.w*3.)*r*.28,-cos(a)*r*.62)*sign(iB.y)), sd=normalize(cross(vec3(0.,1.,0.),f)), up=cross(f,sd);
  vec3 p=position*iB.z; p.x+=sin(uTime*(9.+abs(iB.y)*6.)+iA.w*5.-aT*2.6)*aT*aT*.22*iB.z;
  vP=c+sd*p.x+up*p.y+f*p.z; vN=sd*normal.x+up*normal.y+f*normal.z; vL=position; vB=iB; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const fishFS = `${HEAD}${UNDER}uniform vec3 uFa[8],uFb[8]; varying vec3 vP,vN,vL; varying vec4 vB;
void main(){ vec3 rp=vP-cameraPosition; vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; int i=int(vB.w); vec3 a=uFa[i], b=uFb[i];
  float belly=smoothstep(.05,-.12,vL.y), st=i==2||i==7?smoothstep(.2,.1,abs(fract(vL.z*1.6+.3)-.5)):0.; vec3 al=mix(a,b,max(belly,st*.9));
  float nl=max(dot(N,uSun),0.)*.75+.25; vec3 V=-normalize(rp); float sp=pow(max(dot(reflect(-uSun,N),V),0.),30.);
  vec3 c=al*(uSunC*nl*.55+uAmb*1.15+.15*uDeep.x)+uSunC*sp*.4; c=underL(c,vP,N,al); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// little lights in a box round the camera: bubbles under the water, stars out in space
const dotVS = `attribute vec4 iR; uniform vec4 uB,uK; uniform float uTime; varying vec2 vU; varying float vA,vT;
void main(){ vU=position.xy; vec3 B=uK.xyz, cm=uB.xyz; vec3 o=iR.xyz*B; float t=uTime;
  if(uK.w<.5) o+=vec3(sin(t*1.7+iR.w*40.)*.4,t*(1.2+iR.w*2.6),cos(t*1.3+iR.w*30.)*.4); else o+=vec3(t*.6,0.,t*1.4)*iR.w;
  vec3 P=cm+(fract((o-cm)/B)-.5)*B; vec3 d=(P-cm)/(B*.5); float edge=1.-smoothstep(.65,1.,max(abs(d.x),max(abs(d.y),abs(d.z))));
  vA=edge*(uK.w<.5?step(P.y,uB.w)*step(cm.y,uB.w+.5)*smoothstep(1.5,5.,length(P-cameraPosition)):1.); vT=iR.w; vec4 v=viewMatrix*vec4(P,1.); float sz=uK.w<.5?.018+iR.w*.04:max(.4+iR.w*iR.w*2.6,-v.z*.0016);
  v.xy+=position.xy*sz; gl_Position=projectionMatrix*v; }`;
const dotFS = `uniform vec4 uK; uniform vec3 uCol; uniform float uTime; varying vec2 vU; varying float vA,vT; void main(){ float r=length(vU); if(r>1.) discard;
  float a; vec3 c=uCol; if(uK.w<.5) a=smoothstep(1.,.78,r)*smoothstep(.42,.8,r)*.9+smoothstep(.35,.0,length(vU-vec2(-.35,.35)))*.8; else { a=exp(-r*r*9.)*1.6+exp(-r*r*60.)*3.; c=mix(vec3(.75,.82,1.),vec3(1.,.86,.62),fract(vT*7.))*(.7+.3*sin(uTime*(2.+vT*5.)+vT*90.)); }
  c*=uK.w<.5?1.:uCol.x; gl_FragColor=vec4(c*a*vA,0.); }`;
// the trail of bubbles off the droplet, and spray, all placed from here
const trailVS = `attribute vec4 iP; varying vec2 vU; varying float vA; void main(){ vU=position.xy; vA=min(iP.w,1.); vec4 v=viewMatrix*vec4(iP.xyz,1.); v.xy+=position.xy*(.12+.25*(1.-vA)); gl_Position=projectionMatrix*v; }`;
const trailFS = `varying vec2 vU; varying float vA; uniform vec3 uCol; void main(){ float r=length(vU); if(r>1.) discard; float a=smoothstep(1.,.75,r)*smoothstep(.35,.8,r)+smoothstep(.3,0.,length(vU-vec2(-.3,.3)))*.7; gl_FragColor=vec4(uCol*a*vA,0.); }`;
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
const domeFS = `${HEAD}varying vec3 vD; void main(){ vec3 d=normalize(vD); gl_FragColor=vec4(skyBase(vec3(d.x,max(d.y,0.)+.012,d.z)),0.); }`;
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

// ---- shapes. Each vertex knows how far up it is (aH), so it can sway and take its colour
function join(list) { const P = [], N = [], H = []; for (const [g, h] of list) { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); const p = q.attributes.position.array, n = q.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); H.push(typeof h === 'function' ? h(p[i], p[i + 1], p[i + 2]) : h); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1)); return g; }
function limb(a, b, r0, r1, n = 5, cap = false) { const d = new V3().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n, 1, !cap); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); return g; }
function shapes() {
  const R = hash(7, 3), hy = (top) => (x, y) => clamp(y / top, 0, 1);
  // branches, forking as they climb
  const br = [], grow = (a, d, r, n) => { const L = 0.8 + R() * 0.7, b = a.clone().addScaledVector(d, L * (n + 1.4) * 0.42); br.push(limb(a, b, r, r * (n ? 0.72 : 0.35), 5, !n)); if (n <= 0) return; const k = n > 1 ? 3 : 2; for (let i = 0; i < k; i++) { const e = new V3(d.x + (R() - 0.5) * 1.3, d.y + 0.2, d.z + (R() - 0.5) * 1.3).normalize(); grow(b, e, r * 0.72, n - 1); } };
  for (let i = 0; i < 3; i++) { const t = i / 3 * TAU + R(); grow(new V3(Math.cos(t) * 0.25, -0.3, Math.sin(t) * 0.25), new V3(Math.cos(t) * 0.45, 1, Math.sin(t) * 0.45).normalize(), 0.24, 2); } const branch = join(br.map((g) => [g, hy(4.5)]));
  const fan = join([[new THREE.CircleGeometry(1.6, 26).scale(1, 1.15, 1).translate(0, 1.55, 0), hy(3.3)], [limb(new V3(0, -0.3, 0), new V3(0, 0.6, 0), 0.16, 0.12), 0]]);
  const brain = join([[new THREE.IcosahedronGeometry(1.4, 3).scale(1.15, 0.72, 1).translate(0, 0.25, 0), hy(1.3)]]);
  const tubes = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R(), d = i ? 0.55 + R() * 0.5 : 0, h = 1.2 + R() * 2.4, r = 0.28 + R() * 0.2, g = new THREE.CylinderGeometry(r, r * 0.8, h, 9, 1, true).translate(Math.cos(a) * d, h / 2 - 0.2, Math.sin(a) * d); tubes.push([g, hy(3.6)]); }
  const tube = join(tubes);
  const kelp = []; for (let i = 0; i < 5; i++) { const a = R() * TAU, h = 8 + R() * 10, g = new THREE.PlaneGeometry(0.7 + R() * 0.4, h, 1, 14).translate(0, h / 2 - 0.3, 0); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j); p.setX(j, p.getX(j) * (1 - 0.35 * y / h) + Math.sin(y * 0.5 + i) * 0.35); } g.rotateY(a).translate(Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6); kelp.push([g, hy(16)]); }
  const weed = join(kelp);
  const table = join([[limb(new V3(0, -0.3, 0), new V3(0, 1.2, 0), 0.35, 0.25, 7), 0.2], [new THREE.CylinderGeometry(2.2, 1.1, 0.4, 16).translate(0, 1.35, 0), 1]]);
  // a fish, nose forward. aT is how far back along it a vertex is, for the tail
  const body = new THREE.SphereGeometry(1, 10, 6).scale(0.17, 0.34, 0.62), tail = new THREE.BufferGeometry(); tail.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, 0, 0.3, -0.95, 0, -0.3, -0.95, 0, 0.28, 0.05, 0, 0.55, -0.25, 0, 0.26, -0.35], 3));
  const fish = join([[body, (x, y, z) => clamp(-z / 0.62, 0, 1) * 0.6], [tail, (x, y, z) => clamp(-z, 0, 1)]]); fish.setAttribute('aT', fish.attributes.aH);
  const rock = new THREE.IcosahedronGeometry(1, 1); { const p = rock.attributes.position, R2 = hash(5, 9); const seen = new Map(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (!seen.has(k)) seen.set(k, 0.72 + R2() * 0.5); const m = seen.get(k); p.setXYZ(i, p.getX(i) * m * 1.25, p.getY(i) * m * 0.8, p.getZ(i) * m); } rock.computeVertexNormals(); }
  return { coral: [branch, fan, brain, tube, weed, table], fish, rock };
}
const inst = (geo, n, attrs) => { const g = new THREE.InstancedBufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (geo.index) g.setIndex(geo.index); const A = {}; for (const [k, w] of attrs) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * w), w).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); } g.instanceCount = 0; return [g, A]; };
const quadG = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); return g; };
const rnd4 = (n, R = Math.random) => Float32Array.from({ length: n * 4 }, R);

export class Deep {
  // what the shaders need, put in with everything else before any material is made
  static uniforms(v) { return { uSeaX: v(sea.x), uSecN: v(0), uSecW: v(MELT), uSecS: v(new Float32Array(MAXP)), uSecL: v(Array.from({ length: MAXP * 3 }, () => new V4())), uWat: v(new V4(0.1, 0.55, 0.6, 0.7)), uWat2: v(new V4(0, 1, 0, 0)), uDeep: v(new V4(1, 0, 0, 0)), uDeepS: v(new V4()), uDeepC: v(new V3(0.6, 0.9, 1)), uDeepP: v([0, 1, 2, 3].map(() => new V4())), uDeepQ: v([0, 1, 2, 3].map(() => new V3())) }; }
  constructor(V, put, pal) {
    V.U.uDeepS.value = V.U.uShip.value; // the droplet, under the name the water's shaders know it by
    this.V = V; this.pal = pal; this.w = null; this.k = []; this.kp = []; this.ev = () => {}; const U = V.U, mat = V.mat, v = (value) => ({ value }), q = V.q;
    const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    const G = shapes(); this.G = G;
    // the surface. A sheet round the camera, fine near you and coarse far off
    { const n = 150, P = [], I = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) P.push(x / n * 2 - 1, y / n * 2 - 1, 0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x; I.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
      this.sheetU = { uC: v(new V3()), uRip: v(new V4()), uSwP: v(new V3()), uWh: v([0, 1, 2, 3].map(() => new V4())) }; this.sheet = put(new THREE.Mesh(g, mat(sheetVS, sheetFS, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, this.sheetU)), 9); this.sheet.visible = false; }
    // the reef
    this.corU = { uCor: v(CORAL) }; const cm = mat(coralVS, coralFS, { side: THREE.DoubleSide }, this.corU); this.cor = G.coral.map((geo) => { const [g, A] = inst(geo, 220, [['iP', 4], ['iS', 4]]); const m = put(new THREE.Mesh(g, cm), 1); m.visible = false; return { g, A, m }; });
    { const [g, A] = inst(G.fish, 520, [['iA', 4], ['iB', 4]]); this.fishU = { uFa: v(FISH.map((f) => col(f[0]))), uFb: v(FISH.map((f) => col(f[1]))) }; this.fish = { g, A, m: put(new THREE.Mesh(g, mat(fishVS, fishFS, { side: THREE.DoubleSide }, this.fishU)), 1) }; this.fish.m.visible = false; }
    // bubbles drifting up all round you, and stars out in space: one box of points that wraps round the camera
    const dot = (n, k, c) => { const g = new THREE.InstancedBufferGeometry(), b = quadG(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); g.setAttribute('iR', new THREE.InstancedBufferAttribute(rnd4(n), 4)); g.instanceCount = n; const u = { uB: v(new V4()), uK: v(k), uCol: v(c), uTime: U.uTime }; const m = put(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: dotVS, fragmentShader: dotFS, uniforms: u, ...add })), 12); m.visible = false; return { g, u, m, n }; };
    this.bub = dot(34, new V4(46, 34, 46, 0), new V3(0.55, 0.75, 0.8)); /* a few bubbles, small, not a cloud of dots */ this.star = dot(1600, new V4(1400, 900, 1400, 1), new V3(1, 1, 1));
    { const n = this.tn = 90, g = new THREE.InstancedBufferGeometry(), b = quadG(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); this.tA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', this.tA); g.instanceCount = n; this.trail = put(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: trailVS, fragmentShader: trailFS, uniforms: { uCol: v(new V3(0.7, 0.9, 1)) }, ...add })), 12); this.trail.visible = false; this.tp = Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0, s: 0, t: 0, vy: 0 })); this.ti = 0; }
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
  secU(f, O) { const U = this.V.U, L = f.L, P = f.P, b = f.at ?? amp.s0; U.uSecN.value = P.length; U.uSecW.value = f.W || MELT; for (let i = 0; i < MAXP; i++) { const j = Math.min(i, P.length - 1), l = L[j]; U.uSecS.value[i] = b + P[j].at - O; U.uSecL.value[i * 3].set(l[0], l[1], l[2], l[3]); U.uSecL.value[i * 3 + 1].set(l[4], l[5], l[6], l[7]); U.uSecL.value[i * 3 + 2].set(l[8], l[9], l[10], l[11]); } }
  // before the sky is worked out: mix the parts' skies, and the sea's clock and chop, for wherever the camera is
  frame(st, dt) {
    const V = this.V, U = V.U, w = WORLDS[V.world]?.own ? WORLDS[V.world] : WORLDS[MADE]; if (w !== this.w) this.setup(w); if (st.p?.s != null && V.world === MADE) this.last = { s: st.p.s, x: st.p.x }; // where the droplet got to, for the maker
    if (!this.on()) this.cos?.off();
    if (!this.on()) { if (this.was) { this.was = false; U.uSecN.value = 0; sea.k = 1; sea.warp = false; chop(0); this.show(0, 0, 0); this.sub = 0; U.uWat2.value.x = 0; U.uDeep.value.set(1, 0, 0, 0); this.abyss?.off(); } if (amp.sec?.own) this.secU(amp.sec, V.O); return; }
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
    const Qc = amp.sec(c.s), lv = Qc[9], sub = Qc[10] > 0.02 ? ss((lv - c.y + 0.4) / 1.6) * ss((Qc[10] - 0.25) / 0.5) : 0; this.sub = sub; this.lv = lv; this.space = sp;
    const mk = Qc[10] > 0.5 ? 1 - clamp(Qc[13], 0, 1) : 0; this.murk = mk; // water you can not see into
    U.uWat.value.set(wl.x, wl.y, wl.z, cl); U.uWat2.value.set(sub, wv, ch, mk);
    if (sub > 0) { const u = this.wet(A, wl, cl, clamp((lv - c.y) / 60, 0, 1), Math.max(0, lv - c.y)); if (mk > 0) { u.uFog += 0.034 * mk; u.uMist = Math.min(1, u.uMist + 0.5 * mk); u.uSunC.multiplyScalar(1 - 0.45 * mk); } lerpPal(A, A, u, sub); lerpPal(B, B, u, sub); }
    // for the shaders: how much of the sun's light got down to the camera, how bright the droplet is down here, how big the swell on the top is, and that the deep is on
    this.dm = sub > 0 ? Math.max(0, lv - c.y) : 0; U.uDeep.value.set(sub > 0 ? 1 + ((this.gC ?? 1) - 1) * sub : 1, (0.12 + 1.15 * ss((this.dm - 25) / 260)) * sub, Qc[14] || (w.own ? 0.9 : 0.35), 1);
    { const T = sea.t, ph = (b, w) => ((b * O + w * T) % TAU + TAU) % TAU; this.sheetU.uSwP.value.set(ph(SWELL[0][1], SWELL[0][2]), ph(SWELL[1][1], SWELL[1][2]), ph(SWELL[2][1], SWELL[2][2])); } // the swell's phase, kept small for the picture U.uDeepC.value.copy(U.uCore.value);
  }
  // the palette under the water, made from the one above it
  wet(A, c, cl, dp, dm = 0) {
    const u = this.up || (this.up = {}), { lerpPal } = this.pal; lerpPal(u, A, A, 0); const W = (x, k) => x.clone().set(c.x * k, c.y * k, c.z * k);
    u.uZen.set(c.x * 1.5 + 0.12, c.y * 1.5 + 0.16, c.z * 1.5 + 0.18); u.uMid = W(c, 0.75); u.uHor = W(c, 0.32); u.uAmb.set(c.x * 0.9 + 0.08, c.y * 0.9 + 0.1, c.z * 0.9 + 0.12); u.uSunC.multiply(new V3(0.6 - 0.15 * dp, 0.9 - 0.08 * dp, 0.97)).multiplyScalar(0.85 - 0.35 * dp); u.uAmb.multiplyScalar(1.25 - 0.35 * dp);
    u.uSun.set(A.uSun.x * 0.3, Math.max(0.9, A.uSun.y), A.uSun.z * 0.3); u.uFog = 0.0021 + (1 - cl) * 0.011; u.uMist = 0.4; u.uStar = 0; u.uCloud = 0; u.uAur = 0; u.uBH = 0; u.uGlow = 0.25; u.uDisc = 0; u.uNebK = 0; u.uPl.w = 0; u.uRing.set(0, 0, 0, 0); u.uDeck.z = 0;
    // and deeper: the red goes first, then the blue thins out, and past the twilight there is nothing but what makes its own light (abyss.js)
    const g = Math.exp(-dm * 0.0075), t0 = ss(dm / 120), t1 = ss(dm / 230), t2 = ss((dm - 260) / 330), bc = (this._bc || (this._bc = new V3())).set(c.x, c.y, c.z).lerp(DEEPB, t1).lerp(NIGHTB, t2), gz = Math.pow(g, 0.5) * 1.6 + 0.004, gm = Math.pow(g, 0.8);
    u.uZen.lerp(bc.clone().multiplyScalar(gz), t0); u.uMid.lerp(bc.clone().multiplyScalar(0.8 * gm + 0.002), t0); u.uHor.lerp(bc.clone().multiplyScalar(0.34 * g + 0.0012), t0); this.gC = Math.max(0.025, g);
    u.uSunC.multiplyScalar(this.gC); u.uAmb.lerp(bc.clone().multiplyScalar(0.9 * gm + 0.01), t0).multiplyScalar(Math.max(0.03, gm)); u.uFog += 0.0008 * t1; u.uMist *= 1 - 0.5 * t1; u.uGlow *= g; return u;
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
  show(w, u, s) { this.sheet.visible = !!w; if (!w) this.dome.visible = false; this.cor.forEach((o) => { o.m.visible = !!w && o.g.instanceCount > 0; }); this.fish.m.visible = !!w && this.fish.g.instanceCount > 0; this.bub.m.visible = this.shaft.visible = !!u; this.trail.visible = !!w; this.star.m.visible = this.rock.m.visible = !!s; if (!s) { this.planets.forEach((m) => { m.visible = false; }); this.ring.visible = false; } }
  // everything this draws, for this frame
  draw(st, dt) {
    const V = this.V, U = V.U, P = this.parts, c = st.cam, O = V.O, q = V.q, near = 1500; let wet = false, sp = false; const y = c.s - this.b0();
    for (const p of P) { const a = p.at - near, b = (P[P.indexOf(p) + 1]?.at ?? 1e9) + near; if (y > a && y < b) { if (p.lake) wet = true; if (p.q.kind === 4) sp = true; } }
    this.show(wet, wet && this.sub > 0.02, sp && this.space > 0.01); this.dome.visible = wet && this.sub > 0.6; if (V.O !== this.wasO) { this.wasO = V.O; this.cell = { cor: null, fish: null, rock: null }; }
    if (wet) { this.sheetU.uC.value.set(c.x, c.y, c.s - O); this.reef(c, O, q); this.school(c, O, q); this.bubbles(st, dt, O); }
    if (wet && this.sub > 0.02) { const gk = U.uDeep.value.x; this.bub.u.uCol.value.set(0.55, 0.75, 0.8).multiplyScalar(Math.max(0.1, gk)); this.trail.material.uniforms.uCol.value.set(0.7, 0.9, 1).multiplyScalar(Math.max(0.35, gk)); this.bub.u.uB.value.set(c.x, c.y, -(c.s - O), this.lv - 0.3); this.shaftU.uB.value.set(c.x, 0, -(c.s - O), this.lv); this.shaftU.uCol.value.copy(U.uSunC.value).multiplyScalar(0.11 * this.sub).multiply(U.uWat.value.clone().addScalar(0.5)); }
    if (sp) this.cosmos(c, O, q);
    this.cos.draw(st, dt, sp ? this.space : 0);
    if (wet) this.abyss.draw(st, dt); else this.abyss.off();
    if (wet) this.reefK.draw(st, dt); else this.reefK.off(); // grass, flowercups, coils and mantles (reef.js)
    const R = this.sheetU.uRip.value; if (R.w > 0) { R.z += dt * 9; R.w = Math.max(0, R.w - dt * 0.7); }
  }
  // a patch of reef in every square of ground under the water, the same each time you pass
  reef(c, O, q) {
    const S = 26, cx = Math.floor(c.x / S), cs = Math.floor(c.s / S), key = cx + ',' + cs + ',' + q; if (this.cell.cor === key) return; this.cell.cor = key; const r = [6, 8, 10][q], cap = [90, 160, 220][q], n = this.cor.map(() => 0);
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const X = cx + i, Z = cs + j; if (i * i + j * j > r * r) continue; const R = hash(X, Z), s0 = (Z + R()) * S; const kk = this.at(s0, this.kp), cor = this.parts.reduce((a, p, m) => a + p.q.cor * (p.lake ? 1 : 0) * kk[m], 0), kl = this.parts.reduce((a, p, m) => a + (p.q.kelp || 0) * (p.lake ? 1 : 0) * kk[m], 0); let m = Math.floor((0.6 + R() * 5) * cor + kl * (1 + R() * 4)); if (Math.abs(X * S) > 900) m = 0;
      for (let t = 0; t < m; t++) { const x = (X + R()) * S, s = (Z + R()) * S, g = height(x, s), Q = amp.sec(s), d = Q[10] > 0.6 ? Q[9] - g : 0; if (d < 1.5) { R(); R(); R(); continue; } const kind = d > 14 && R() < 0.28 + 0.62 * kl ? 4 : [0, 0, 1, 2, 2, 3, 5][Math.floor(R() * 7)], o = this.cor[kind], at = n[kind]; if (at >= cap) continue; const sc = (kind === 4 ? Math.min((0.7 + R() * 0.8) * (1 + kl * 0.9), (d - 2.5) / 17) : 0.6 + R() * 1.3) * Math.min(1, d / 5); n[kind]++;
        o.A.iP.array.set([x, g - 0.2, -(s - O), R() * TAU], at * 4); o.A.iS.array.set([sc, Math.floor(R() * 8), kind === 4 ? 0.9 : kind === 1 ? 0.12 : 0.03, kind], at * 4); } }
    this.cor.forEach((o, i) => { o.g.instanceCount = n[i]; o.A.iP.needsUpdate = o.A.iS.needsUpdate = true; o.m.visible = n[i] > 0; });
  }
  // schools of fish, each going round and round its own spot. They do not follow you
  school(c, O, q) {
    if (this.w.own) { this.fish.g.instanceCount = 0; this.fish.m.visible = false; return; } // the deep has its own (abyss.js)
    const S = 80, cs = Math.floor(c.s / S), key = cs + ',' + q; if (this.cell.fish === key) return; this.cell.fish = key; const cap = [220, 380, 520][q], A = this.fish.A; let n = 0;
    for (const j of [0, 1, -1, 2, 3, -2, 4, 5, -3, 6, 7, -4, 8, 9]) { if (n >= cap) break; const Z = cs + j, R = hash(Z, 77), s0 = (Z + 0.5) * S, kk = this.at(s0, this.kp), fd = this.parts.reduce((a, p, m) => a + p.q.fish * (p.lake ? 1 : 0) * kk[m], 0), m = Math.floor(R() * 2 + fd * 0.35);
      for (let t = 0; t < m && n < cap; t++) { const s = (Z + R()) * S, x = pathX(s) + (R() - 0.5) * R() * 640, g = height(x, s), Q = amp.sec(s), d = Q[10] > 0.6 ? Q[9] - g : 0; const kind = Math.floor(R() * FISH.length), many = 8 + Math.floor(R() * 22), big = 0.8 + R() * 1.4, rr = 3 + R() * 6, sp = (0.25 + R() * 0.35) * (R() < 0.5 ? -1 : 1), yy = g + 2 + R() * Math.max(0, d - 6); if (d < 5) continue;
        for (let f = 0; f < many && n < cap; f++, n++) { A.iA.array.set([x + (R() - 0.5) * 3, yy + (R() - 0.5) * rr * 0.5, -(s - O) + (R() - 0.5) * 3, R() * TAU], n * 4); A.iB.array.set([rr * (0.55 + R() * 0.6), sp * (0.9 + R() * 0.2), big * (0.8 + R() * 0.4), kind], n * 4); } } }
    this.fish.g.instanceCount = n; A.iA.needsUpdate = A.iB.needsUpdate = true; this.fish.m.visible = n > 0;
  }
  bubbles(st, dt, O) {
    const p = st.p, T = this.tp, A = this.tA.array; if (dt > 0 && p.y != null && this.under) { const n = 1 + Math.floor(Math.min(4, Math.hypot(p.vs || 0, p.vy || 0) / 25)); for (let i = 0; i < n; i++) { const o = T[this.ti++ % T.length]; Object.assign(o, { x: p.x + (Math.random() - 0.5) * 1.2, y: p.y + (Math.random() - 0.5) * 1.2, s: p.s - Math.random() * 2, t: 1.6 + Math.random() * 1.6, vy: 1 + Math.random() * 2 }); } }
    T.forEach((o, i) => { if (o.t > 0) { o.t -= dt; o.vy += dt * 2; o.y += o.vy * dt; o.x += Math.sin(o.t * 6 + i) * dt * 0.5; if (o.y > this.lp - 0.2) o.t = 0; } A.set([o.x, o.y, -(o.s - O), Math.max(0, o.t)], i * 4); }); this.tA.needsUpdate = true;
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
  camWater(x, s, p) { if (!this.on() || typeof amp.sec !== 'function' || p.uw) return null; const Q = amp.sec(s); if (Q[10] < 0.5) return null; const t = Q[9] + swell(x, s, sea.t, Q[14])[0]; return p.y >= t - 0.5 ? t : null; }
  // the droplet in the water, and in space. Called after each step of the droplet
  move(p) {
    if (!this.on() || typeof amp.sec !== 'function') return; const Qp = amp.sec(p.s), lv = Qp[10] > 0.5 ? Qp[9] : NONE, k = this.at(p.s, this.kp); let gr = 0; this.parts.forEach((q, i) => { gr += q.q.grav * k[i]; }); this.lp = lv;
    const g = p.fall ? FALL_G : FLOAT_G, d = lv - p.y, was = this.under; this.under = lv > NONE + 1 && d > 0;
    if (this.under) { // it floats you up, and lets you dive when you hold
      // deep down the water holds you less and you go slower, the way everything does down there
      const dk = ss((d - 50) / 450), want = p.fall ? 20 + 6 * dk : -(this.w.own ? 17 : 30) * ss(d / 3.5) * (1 - 0.45 * dk), dr = Math.exp(-DT * (p.fall ? 0.9 : 1.6)); p.vy += (g - want) * DT; p.vy *= dr; p.vx *= Math.exp(-DT * 0.8); if (p.vs < 46) p.vs += (46 - p.vs) * DT * 1.2; p.vs *= Math.exp(-DT * 0.05); p.water = Math.min(1, p.water + DT * 0.06);
      const tv = 41 - 6 * dk; if (p.vs > tv && !(p.boost > 0) && !(p.cur > 0.3)) p.vs += (tv - p.vs) * DT * 2.4;
    } else if (gr < 0.999 && !p.grounded && !p.ride) p.vy += Math.min(g, p.gNow ?? g) * (1 - Math.max(0, gr)) * DT; // out past the sky things weigh less
    if (this.w.own) fmove(p, DT); else p.cur = 0; // the currents, in the deep (fathom.js)
    if (was !== this.under && lv > NONE + 1) { const v = Math.abs(p.vy); this.sheetU.uRip.value.set(p.x, p.s - this.V.O, 0, Math.min(1.4, 0.3 + v * 0.03)); if (v > 3) { this.V.burst(p.x, lv + 0.3, p.s, Math.round(10 + v), 6 + v * 0.3, new V3(0.85, 0.95, 1).multiplyScalar(1.1), 0, 0.35, 0.8, p.vs * 0.6, 22); this.ev('split', { v: Math.min(1.5, 0.4 + v * 0.03), wet: 1 }); } }
  }
}
