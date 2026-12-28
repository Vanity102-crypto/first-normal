// What moving water looks like (tide.js says where it is and what it does). A tidal wave is one long wall of water drawn from its own profile,
// rebuilt each frame from where the wave is in its life: a dark line far off, then the sea drawing back in front of it, then a face that steepens
// under a lip of foam, and at the end the lip throwing itself forward and coming down in white. Wave pools are patches of rolling crests,
// whirlpools a turning funnel with foam arms you can see from far off. And wherever the droplet touches any water: rings, a wake, and spray.
import * as THREE from './three.module.js';
import { HEAD, GROUND, UNDER } from './shaders.js';
import { amp, height } from './terrain.js';
import { wetOf, tideAt, tideH, TIDE, FACE, HOL } from './tide.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const NR = 46; // rows in the wave's profile
// the water's base under anything: the lake's top with its swell, or the sea, or the ground
const BASE = `uniform vec3 uSwP; float swl(vec2 p){ vec2 a=vec2(.031,.017), b=vec2(-.013,.041), c=vec2(.06,-.045); return uDeep.z*(sin(dot(p,a)+uSwP.x)*.55+sin(dot(p,b)+uSwP.y)*.35+sin(dot(p,c)+uSwP.z)*.15); }
float wbase(vec2 p){ float g=land(p).x; vec2 W=wlev2(p.y); return W.y>.5?max(g,W.x+swl(p)):g; }`;
// ---- the tidal wave. aR: which row of the profile (uP: along, up, foam, which strip), x is across
const waveVS = `${HEAD}${GROUND}${UNDER}${BASE}attribute float aR; uniform vec4 uP[${NR}]; uniform vec4 uT,uT2; varying vec3 vP; varying float vF,vU,vH,vK;
void main(){ float x=uT2.x+position.x*uT2.y, dx=x-uT2.x, e=1.-pow(abs(dx)/uT2.y,4.); vec4 r=uP[int(aR)];
  float cs=uT.x+.00011*dx*dx, Hx=uT.y*max(e,0.)*(.86+.14*sin(dx*.0093+uT2.z)), s=cs+r.x*uT.z, y=wbase(vec2(x,s))+r.y*Hx;
  vP=vec3(x,y,-s); vF=r.z; vU=r.x; vH=r.y; vK=r.w*smoothstep(0.,.08,e); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const waveFS = `${HEAD}${GROUND}${UNDER}uniform vec4 uT,uT3; uniform vec3 uBody; varying vec3 vP; varying float vF,vU,vH,vK;
void main(){ if(vK<.01) discard; vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D; vec3 N=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(N,V)<0.) N=-N;
  vec2 q=vec2(vP.x,-vP.z); float t=uTime; vec2 fl=vec2(q.x*.045,vH*3.-t*.35);
  // streaks of foam running down the face, the lip white, and the body lit through where it is thin
  float st=smoothstep(.45,.85,tx(fl*vec2(1.,.6)).r*.7+tx(q*.02+vec2(0.,t*.05)).g*.5)*smoothstep(.15,.7,vH)*(1.-step(.5,vU))*1.35; // streaks of foam pulled down the face
  float cr=smoothstep(.72,.95,vH)*(1.-step(.5,vU))*(.55+.45*tx(vec2(q.x*.03,t*.2)).r); // a broken white line along the crest, so the wall's top reads from far off
  float fo=clamp(vF+st*.55+cr,0.,1.); fo*=.65+.35*tx(q*.11+t*.04).b;
  float nv=max(dot(N,V),0.), fr=.04+.96*pow(1.-nv,5.); vec3 R=reflect(-V,N); R.y=abs(R.y); vec3 sky=skyBase(R), sp=uSunC*pow(max(dot(R,uSun),0.),120.)*3.;
  float thin=smoothstep(.55,1.,vH)*(1.-fo), back=pow(max(dot(-V,uSun),0.),3.)*.8+.25; vec3 body=uBody*(uAmb*.7+uSunC*max(uSun.y,0.)*.35);
  body+=uBody*vec3(.5,1.4,1.2)*uSunC*thin*back*.9; // light through the top of it, green as glass
  body+=uBody*vec3(.35,1.1,1.)*(uAmb*.8+uSunC*.3)*smoothstep(.35,.9,vH)*(1.-fo)*.55; // and the light caught in the water of its upper face whatever the sun does, so the wall is never one flat dark band
  body*=mix(.5,1.3,smoothstep(.0,.95,vH))*(.85+.3*tx(vec2(q.x*.012,vH*.8-t*.05)).g); // dark at its foot, brighter up the face, never one even colour
  vec3 c=mix(body,sky,fr*.8)+sp; vec3 foam=(uSunC*max(dot(N,uSun),0.)*.6+uAmb*1.1)*vec3(.92,.97,1.); c=mix(c,foam,fo);
  c*=1.-.25*uT3.x*(1.-vH); // in its shadow before it breaks
  float k=vK*smoothstep(3.,16.,D); if(k<.03) discard; // close to the camera it thins to spray, so riding up its face never puts the view inside a solid wall
  gl_FragColor=vec4(fogged(c,rp,vP.y+30.)*k,k); }`;
// ---- the draw back: a dark glassy band sucked out in front of the wave, with foam lines rushing toward it
const drawVS = `${HEAD}${GROUND}${UNDER}${BASE}uniform vec4 uT,uT2; uniform float uDB; varying vec3 vP; varying float vA,vV;
void main(){ float x=uT2.x+position.x*uT2.y, dx=x-uT2.x, e=clamp(1.-pow(abs(dx)/uT2.y,4.),0.,1.), cs=uT.x+.00011*dx*dx, F=uT.z*1.05, s=cs-F-position.y*uDB, y=wbase(vec2(x,s))+.7;
  vP=vec3(x,y,-s); vA=e*smoothstep(0.,.12,position.y)*smoothstep(1.,.55,position.y); vV=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const drawFS = `${HEAD}uniform vec4 uT3; uniform vec3 uBody; varying vec3 vP; varying float vA,vV;
void main(){ vec3 rp=vP-cameraPosition; vec3 V=-normalize(rp); vec2 q=vec2(vP.x,-vP.z); float t=uTime;
  float ln=smoothstep(.62,.9,tx(vec2(q.x*.012,vV*2.+t*.6)).r)*smoothstep(.1,.5,vV); vec3 R=reflect(-V,vec3(0.,1.,0.)); vec3 c=skyBase(R)*.75+uSunC*pow(max(dot(R,uSun),0.),60.)*1.5+uAmb*ln*.8; // the sea pulled flat and glassy, streaked as it runs out
  float a=vA*uT3.y*(.3+ln*.45); gl_FragColor=vec4(fogged(c,rp,vP.y+30.)*a,a); }`;
// ---- a wave pool: crests rolling over a patch of water
const poolVS = `${HEAD}${GROUND}${UNDER}${BASE}uniform vec4 uQ,uQ2; varying vec3 vP; varying float vH,vE,vF;
float ph(vec2 p){ float u=abs(p.y-uQ.y)/uQ.z, v=abs(p.x-uQ.x)/uQ.w; float env=smoothstep(0.,1.,clamp((1.-u)*5.,0.,1.))*smoothstep(0.,1.,clamp((1.-v)*4.,0.,1.)); vE=env; float q=uQ2.y*p.y+uQ2.z; q+=.6*sin(q); vF=cos(q); return env*exp(2.2*(sin(q)-1.)); }
void main(){ vec2 p=vec2(uQ.x+position.x*uQ.w,uQ.y+position.y*uQ.z); float h=ph(p); vH=h; vP=vec3(p.x,wbase(p)+h*uQ2.x,-p.y); vP.y+=.003*length(vP-cameraPosition); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const poolFS = `${HEAD}${GROUND}${UNDER}uniform vec3 uBody; varying vec3 vP; varying float vH,vE,vF;
void main(){ if(vE<.01) discard; vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D; vec3 N=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(N,V)<0.) N=-N; vec2 q=vec2(vP.x,-vP.z);
  float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); R.y=abs(R.y); vec3 body=uBody*(uAmb*.7+uSunC*max(uSun.y,0.)*.35)*(1.+vH*.6);
  // the steep face is glass lit through near its top, the white spills down it from the crest, and the long back trails streaks of old foam
  float fw=smoothstep(.0,.6,vF), n1=tx(q*vec2(.05,.14)+vec2(0.,uTime*.08)).r, n2=tx(q*.21-uTime*.03).g;
  float fo=smoothstep(.72,.97,vH)*(.55+.45*n1)*mix(.5,1.,fw)+smoothstep(.35,.8,vH)*fw*smoothstep(.62,.9,n1*.6+n2*.6)*.7+smoothstep(.1,.5,vH)*(1.-fw)*smoothstep(.7,.85,n2)*.35;
  vec3 c=mix(body,skyBase(R),fr*.8)+uSunC*pow(max(dot(R,uSun),0.),90.)*2.; c+=uBody*vec3(.5,1.4,1.2)*uSunC*smoothstep(.4,.9,vH)*fw*(1.-fo)*.6; c=mix(c,(uSunC*.5+uAmb*1.1)*.95,clamp(fo,0.,1.));
  float a=smoothstep(.0,.25,vE)*smoothstep(.0,.04,vH); gl_FragColor=vec4(fogged(c,rp,vP.y+30.)*a,a); }`;
// ---- a whirlpool: rings round its eye. uW: x, s, how wide, how deep. uW2: which way round, how deep it goes (0 on the open sea), how strong
const whirlVS = `${HEAD}${GROUND}${UNDER}${BASE}uniform vec4 uW,uW2; varying vec3 vP; varying vec2 vR;
void main(){ float r=position.x, a=position.y; vec2 p=vec2(uW.x+cos(a)*r*uW.z*1.25,uW.y+sin(a)*r*uW.z*1.25); float u=max(0.,1.-r*1.25), d=-uW.w*u*u*(3.-2.*u)*uW2.y;
  vP=vec3(p.x,wbase(p)+d+.2,-p.y); vP.y+=.004*length(vP-cameraPosition); vR=vec2(r*1.25,a); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const whirlFS = `${HEAD}${GROUND}${UNDER}uniform vec4 uW,uW2; uniform vec3 uBody; varying vec3 vP; varying vec2 vR;
void main(){ vec3 rp=vP-cameraPosition; vec3 V=-normalize(rp); vec3 N=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(N,V)<0.) N=-N; float r=vR.x, t=uTime*uW2.x;
  // arms of foam winding in, turning faster near the middle
  float w=log(max(r,.02))*.9+t*(.05+.09/(r+.25)), sp=(vR.y*.15915+w)*8., f1=tx(vec2((vR.y*.15915+w)*3.,r*1.7)).r, f2=tx(vec2((vR.y*.15915+w)*9.,r*4.3+.3)).g, f3=tx(vec2(vP.x,-vP.z)*.09).b, k=f1*.5+f2*.34+f3*.16; // foam pulled out into long torn streaks by the turning
  float fo=smoothstep(.50,.70,k+.10*smoothstep(.9,.2,r))*smoothstep(1.12,.80,r)*.85+smoothstep(.62,.80,k)*smoothstep(1.2,1.,r)*.4; fo*=uW2.z; vec3 R=reflect(-V,N); R.y=abs(R.y); float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);
  // a turning dish of water: long streaks winding in, foam gathered in a ring where it is quickest, a little darker toward the middle but water all the way
  vec3 body=uBody*(uAmb*.6+uSunC*max(uSun.y,0.)*.3)*mix(.55,1.,smoothstep(.0,.6,r)); float wall=smoothstep(.1,.35,r)*smoothstep(.9,.5,r)*uW2.y; vec3 c=mix(body,skyBase(R),fr*mix(.7,.28,wall)); fo*=mix(.5,1.,smoothstep(.3,.85,r)); /* down the throat the water is deep, not a mirror of the sky, and the foam thins */ c+=uSunC*pow(max(dot(R,uSun),0.),60.)*1.2*wall;
  float st=0.; c=mix(c,(uSunC*.5+uAmb*1.1)*.95,clamp(fo+st,0.,1.)); { float n=f3, eye=smoothstep(.20,.03,r+(n-.5)*.10); c=mix(c,(uSunC*.4+uAmb)*.9,eye*(.35+.5*n)); } // streaks on the slope, and churned white in the middle
  float a=smoothstep(1.25,1.02,r)*mix(.75+.25*fo,1.,uW2.y*uW2.w); /* from under the water it stays the thin skin it was */ gl_FragColor=vec4(fogged(c,rp,vP.y+30.)*a,a); }`;
// ---- rings on the water where you touched it, and where you skim it
const ringVS = `attribute vec4 iA,iB; varying vec2 vU; varying float vA; void main(){ vU=position.xy; float s=iB.x*(.4+iB.y*2.); vA=iB.z; vec3 P=iA.xyz+vec3(position.x*s,0.,position.y*s*iB.w); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const ringFS = `uniform vec3 uCol; varying vec2 vU; varying float vA; void main(){ float r=length(vU); if(r>1.) discard; vec2 n=vU/max(r,.01); float w=sin((r-1.)*26.), e=smoothstep(.15,.75,r)*smoothstep(1.,.86,r), lit=pow(max(dot(n,normalize(vec2(.45,-.9)))*w,0.),2.); /* small waves running out, seen only where their faces catch the sky */ gl_FragColor=vec4(uCol*lit*e*vA*.85,0.); }`;

const quad = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); return g; };
// a grid: n columns across (x from -1 to 1, closer together in the middle), and rows given by aR
function strip(nx, rows) { const P = [], R = [], I = []; for (let j = 0; j < rows.length; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1; P.push(Math.sign(u) * Math.pow(Math.abs(u), 1.8), 0, 0); R.push(rows[j]); }
  for (let j = 0; j + 1 < rows.length; j++) { if (rows[j + 1] < 0 || rows[j] < 0) continue; for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(R.map((r) => Math.max(r, 0)), 1)); g.setIndex(I); return g; }
const grid = (nx, ny, f) => { const g = new THREE.PlaneGeometry(2, 2, nx, ny); if (f) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y] = f(p.getX(i), p.getY(i)); p.setXY(i, x, y); } } return g; };

export class TideFx {
  constructor(D, V, put) {
    this.D = D; this.V = V; const U = V.U, mat = V.mat, v = (value) => ({ value }), sw = D.sheetU.uSwP; this.ev = () => {};
    const tr = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    // the wave: the face and its lip in one strip, the back in another (rows past the gap are the back)
    const rows = []; for (let i = 0; i < 32; i++) rows.push(i); rows.push(-1); for (let i = 32; i < NR; i++) rows.push(i);
    this.waves = [0, 1].map(() => { const u = { uP: v(Array.from({ length: NR }, () => new V4())), uT: v(new V4()), uT2: v(new V4()), uT3: v(new V4()), uBody: v(new V3()), uSwP: sw };
      const m = put(new THREE.Mesh(strip(150, rows), mat(waveVS, waveFS, { ...tr, depthWrite: true }, u)), 8); m.visible = false; m.scale.x = 1;
      const du = { uT: u.uT, uT2: u.uT2, uT3: u.uT3, uBody: u.uBody, uSwP: sw, uDB: v(0) }, d = put(new THREE.Mesh(grid(150, 12, (x, y) => [Math.sign(x) * Math.pow(Math.abs(x), 1.8), y * 0.5 + 0.5]), mat(drawVS, drawFS, tr, du)), 9); d.visible = false; return { m, u, d, du, o: null }; });
    // pools and whirlpools lie right on the water: pulled toward the camera in depth so far off they do not flicker in and out under it
    const lie = { ...tr, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 };
    this.pools = [0, 1, 2].map(() => { const u = { uQ: v(new V4()), uQ2: v(new V4()), uBody: v(new V3()), uSwP: sw }, m = put(new THREE.Mesh(grid(90, 120), mat(poolVS, poolFS, lie, u)), 9); m.visible = false; return { m, u }; });
    { const g = new THREE.BufferGeometry(), P = [], I = [], nr = 30, na = 72; for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) P.push(Math.pow(j / nr, 1.6), i / na * TAU, 0); for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i; I.push(a, a + na + 1, a + 1, a + 1, a + na + 1, a + na + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
      this.whirls = [0, 1, 2, 3].map(() => { const u = { uW: v(new V4()), uW2: v(new V4()), uBody: v(new V3()), uSwP: sw }, m = put(new THREE.Mesh(g, mat(whirlVS, whirlFS, lie, u)), 9); m.visible = false; return { m, u }; }); }
    // rings where the water was touched
    { const n = this.rn = 40, g = new THREE.InstancedBufferGeometry(), b = quad(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); this.rA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.rB = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', this.rA); g.setAttribute('iB', this.rB); g.instanceCount = n;
      this.ringU = { uCol: v(new V3(0.8, 0.9, 1)) }; this.rings = put(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: ringVS, fragmentShader: ringFS, uniforms: this.ringU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })), 10); this.rings.rotation.set(0, 0, 0); this.rl = Array.from({ length: n }, () => ({ x: 0, y: 0, s: 0, t: 9, z: 1, k: 0, st: 1 })); this.ri = 0; }
    this.skim = 0; this.ringT = 0; this.foamT = 0;
  }
  // the colour of the water body here: the lake's own, or the sea's
  body(out) { const U = this.V.U, w = U.uWat.value; if (this.D.on()) return out.set(w.x, w.y, w.z).multiplyScalar(0.8); return out.copy(U.uSandA.value).multiplyScalar(0.9).lerp(new V3(0.05, 0.25, 0.32), 0.35); }
  ring(x, y, s, z, k, st = 1) { const o = this.rl[this.ri++ % this.rn]; Object.assign(o, { x, y, s, t: 0, z, k, st }); }
  // the base of the water at x, s, the way the picture finds it
  base(x, s) { const sec = typeof amp.sec === 'function' ? amp.sec(s) : null; return sec && sec[10] > 0.5 ? Math.max(height(x, s), sec[9]) : height(x, s); }
  draw(st, dt) {
    const V = this.V, U = V.U, p = st.p, c = st.cam, O = V.O, items = st.items || [], list = items.length ? wetOf(items) : [], T = p.t ?? 0, bc = this.body(this._b || (this._b = new V3()));
    let wi = 0, pi = 0, hi = 0;
    for (const o of list) { if (Math.abs(o.s - c.s) > 4200) continue;
      if (o.t === 'tide' && wi < 2) { const stt = p.tw?.['k' + Math.round(o.s)]; const w = stt && tideAt(o, stt, T); if (!w) continue; const W = this.waves[wi++]; this.near = w[2] < 0.6 ? ss(1.15 - (w[0] - p.s) / (o.H * 3.2)) * (1 - ss((w[2] - 0.3) / 0.3)) : 0; this.prof(W, o, w); W.u.uT.value.set(w[0] - O, w[1], o.H, 0); W.u.uT2.value.set(o.x, o.W, o.ph, 0); W.u.uBody.value.copy(bc);
        const a = w[3], dk = ss((a - 0.3) / 1.2) * (1 - ss((a - TIDE.lead - 0.6) / 1.5)); W.u.uT3.value.set(ss((a - TIDE.lead + 1.2) / 1) * (1 - w[2]), dk, 0, 0); W.du.uDB.value = o.H * 3.2 * (0.4 + 0.6 * ss(a / 3)); W.m.visible = true; W.d.visible = dk > 0.01; W.o = o;
        if (w[2] > 0.05 && w[2] < 0.95 && Math.random() < dt * 30) for (let k = 0; k < 3; k++) { const x = c.x + (Math.random() - 0.5) * 700, cs = w[0] + 0.00011 * (x - o.x) ** 2 - o.H * w[2] * 0.9, y = this.base(x, cs) + w[1] * (0.4 + Math.random() * 0.4); V.part(x, y, cs, (Math.random() - 0.5) * 12, 10 + Math.random() * 18, -o.c - Math.random() * 20, new V3(0.9, 0.95, 1).multiplyScalar(0.7), 0.2, 3 + Math.random() * 5, 1.2 + Math.random(), 9, 3); } // the white of it coming down
        else if (w[3] > TIDE.line + TIDE.up * 0.5 && Math.random() < dt * (26 + 70 * (this.near || 0))) { const x = c.x + (Math.random() - 0.5) * 500, t4 = tideH(o, w, x, w[0]), cs = t4[1]; V.part(x, this.base(x, cs) + t4[2] * 1.02, cs - 1, (Math.random() - 0.5) * 6, 8 + Math.random() * 10, -o.c * 0.6, new V3(0.9, 0.95, 1).multiplyScalar(0.6), 0.15, 2.5 + Math.random() * 3.5, 1 + Math.random(), 6, 2); } } // spray blown off its top
      else if (o.t === 'pool' && pi < 3 && Math.abs(o.s - c.s) < 1600) { const P = this.pools[pi++]; P.u.uQ.value.set(o.x, o.s - O, o.L, o.Wd); P.u.uQ2.value.set(o.A, o.k, ((o.ph + o.k * O + o.k * o.c * T) % TAU + TAU) % TAU, 0); P.u.uBody.value.copy(bc); P.m.visible = true; }
      else if (o.t === 'whirl' && hi < 4 && Math.abs(o.s - c.s) < 2400) { const H = this.whirls[hi++], sec = typeof amp.sec === 'function' ? amp.sec(o.s) : null; H.u.uW.value.set(o.x, o.s - O, o.R, o.D); const lk = sec && sec[10] > 0.5 ? 1 : 0; H.u.uW2.value.set(o.dir, lk, 1, lk && c.y > sec[9] - 0.5 ? 1 : 0); H.u.uBody.value.copy(bc); H.m.visible = true; this.D.sheetU.uWh.value[hi - 1].set(o.x, o.s - O, o.R, lk ? o.D : 0);
        if (Math.random() < dt * 14) { const a = Math.random() * TAU, r = o.R * (0.85 + Math.random() * 0.3), x = o.x + Math.cos(a) * r, s = o.s + Math.sin(a) * r; V.part(x, this.base(x, s) + 0.5, s, -Math.sin(a) * 14 * o.dir, 3 + Math.random() * 6, Math.cos(a) * 14 * o.dir, new V3(0.85, 0.92, 1).multiplyScalar(0.5), 0.15, 2.5 + Math.random() * 3, 1.4, 4, 2.5); } } } // mist off its rim, so it shows from far off
    // close under the lip: a curtain of spray coming off it and falling in front of you, and drops blown back at you
    if (this.near > 0.15 && dt > 0 && this.waves[0].o) { const o = this.waves[0].o, stt = p.tw?.['k' + Math.round(o.s)], w = stt && tideAt(o, stt, T); if (w) { const n = Math.floor(dt * 70 * this.near + Math.random()), Hs = w[1] / o.H;
      for (let i = 0; i < n; i++) { const x = p.x + (Math.random() - 0.5) * 120, cs = w[0] + 0.00011 * (x - o.x) ** 2, lip = cs - o.H * (0.25 + 0.5 * this.near) * Hs * (0.6 + Math.random() * 0.5), y = this.base(x, lip) + w[1] * (0.95 + Math.random() * 0.2); V.part(x, y, lip, (Math.random() - 0.5) * 5, -2 - Math.random() * 8, -o.c * (0.8 + Math.random() * 0.4), new V3(0.88, 0.94, 1).multiplyScalar(0.55), 0.12, 2 + Math.random() * 4, 1.4 + Math.random() * 0.8, 16, 2.5); }
      if (Math.random() < dt * 18 * this.near) V.part(p.x + (Math.random() - 0.5) * 14, p.y + 4 + Math.random() * 10, p.s + 10 + Math.random() * 25, (Math.random() - 0.5) * 3, -6, -o.c - 25, new V3(0.85, 0.93, 1).multiplyScalar(0.5), 0.1, 0.3 + Math.random() * 0.4, 0.7, 20); } }
    for (let i = wi; i < 2; i++) { this.waves[i].m.visible = this.waves[i].d.visible = false; this.waves[i].o = null; } for (let i = pi; i < 3; i++) this.pools[i].m.visible = false; for (let i = hi; i < 4; i++) { this.whirls[i].m.visible = false; this.D.sheetU.uWh.value[i].w = 0; }
    // skimming: a wake of rings and spray thrown off both sides
    const sk = p.wetT > 0 && p.grounded && !p.ride && !st.hide ? 1 : 0; this.skim += (sk - this.skim) * Math.min(1, dt * 8);
    if (sk && dt > 0) { this.ringT -= dt; const y = p.y - 1.4; if (this.ringT <= 0) { this.ringT = 0.07; this.ring(p.x, y, p.s - 1, 1.4, 0.55, 1.8); }
      const n = Math.floor(dt * 34 * Math.min(1.5, p.vs / 60) + Math.random()); for (let i = 0; i < n; i++) { const d = Math.random() < 0.5 ? -1 : 1, u = Math.random(); V.part(p.x + d * (0.8 + u), y + 0.2, p.s - 2.5 - u * 2, d * (6 + 10 * u) + p.vx * 0.4, 4 + 7 * u, p.vs * (0.4 + 0.3 * u), new V3(0.85, 0.93, 1).multiplyScalar(0.5), 0.22, 0.22 + u * 0.3, 0.35 + 0.3 * u, 18, 1.5); } }
    // the rings
    const A = this.rA.array, B = this.rB.array, k0 = U.uSunC.value, kc = this.ringU.uCol.value.copy(U.uAmb.value).multiplyScalar(0.6).addScaledVector(k0, 0.15); this.rl.forEach((o, i) => { if (o.t < 4) o.t += dt; const L = Math.min(1, o.t / 2.2); A.set([o.x, o.y + 0.08, -(o.s - O), 0], i * 4); B.set([o.z, L * (1 + o.z * 0.3), o.t < 2.2 ? o.k * (1 - L) * (1 - L) : 0, o.st], i * 4); }); this.rA.needsUpdate = this.rB.needsUpdate = true; this.rings.visible = this.rl.some((o) => o.t < 2.2);
  }
  // the wave's profile for this moment: [along, up, foam, strip] for each row, along in units of its full height
  prof(W, o, w) {
    const P = W.u.uP.value, br = w[2], F = FACE, B = 3.4, Hs = w[1] / o.H || 1e-3, gr = ss((w[3] - TIDE.lead + 2.5) / 2.5), th = 1.2 + 0.9 * gr + 0.9 * br; let i = 0;
    const put = (u, h, f, k = 1) => P[i++].set(u, h, f, k);
    // the face, from its foot to the top: rows closer together up high where it turns upright
    for (let j = 0; j < 24; j++) { const v = 1 - Math.pow(1 - j / 23, 1.6); put(-F + F * v, Math.pow(v, HOL), ss((v - 0.75) / 0.25) * 0.9, j ? 1 : 0); } // the same face the droplet rides (tide.js tideH)
    // the lip: thrown up and forward off the top, curling over the hollow face, and when it breaks it falls to the foot. h in units of the height now, u of the full height
    // as it comes down on you the lip throws itself out over your head, so the wall towers from where you are and not only from the side
    const nr = this.near || 0, Lr = 0.12 + 0.16 * gr + 0.3 * br + 0.34 * nr, th2 = th + 0.5 * nr;
    for (let j = 1; j <= 8; j++) { const a = j / 8 * th2, f = j / 8; put(-(Math.sin(a) * Lr * 1.5 + f * 0.06 * gr) * Hs, 1 + Math.sin(Math.min(a, 1.6)) * (0.12 + 0.16 * nr) * (1 - br) - (1 - Math.cos(a)) * Lr - f * f * 0.5 * br, 1, j === 8 ? 0.6 : 1); }
    // the back, from the top down to the sea behind it
    for (let j = 0; j < NR - 32; j++) { const v = j / (NR - 33); put(B * v * v, 1 - ss(v), 0.15 * (1 - v), j === NR - 33 ? 0 : 1); }
  }
  // what moving water does to the picture when something happens. [shake, rush] back to main.js
  fx(n, d, p) {
    const V = this.V, wc = new V3(0.85, 0.94, 1);
    if (n === 'wt_touch') { const v = Math.min(40, Math.abs(d.v)); this.ring(d.x, d.y, d.s, 1.5 + v * 0.06, 0.9, 1.3); if (v > 4) V.burst(d.x, d.y + 0.4, d.s, Math.round(8 + v * 1.2), 5 + v * 0.35, wc.clone().multiplyScalar(0.8), 0.2, 0.45, 0.7, d.vs * 0.5, 22); return [Math.min(0.5, v * 0.012), 0]; }
    if (n === 'wt_dive') { const v = Math.max(6, d.v); this.ring(d.x, d.y, d.s, 2.2, 1, 1); this.ring(d.x, d.y, d.s, 1.2, 0.8, 1); V.burst(d.x, d.y + 0.5, d.s, Math.round(18 + v), 7 + v * 0.3, wc.clone().multiplyScalar(0.95), 0.25, 0.55, 0.9, d.vs * 0.55, 26); for (let i = 0; i < 10; i++) V.part(d.x + (Math.random() - 0.5) * 1.4, d.y + 0.3, d.s + 1, (Math.random() - 0.5) * 4, 14 + Math.random() * 14, d.vs * 0.5, wc.clone().multiplyScalar(0.8), 0.2, 0.7 + Math.random() * 0.6, 0.7, 30); return [0.25, 0.3]; }
    if (n === 'wt_up') { this.ring(d.x, d.y, d.s, 2, 1, 1); V.burst(d.x, d.y + 0.6, d.s, 26, 9, wc.clone().multiplyScalar(0.9), 0.25, 0.6, 0.9, (p?.vs ?? 40) * 0.6, 24); for (let i = 0; i < 14; i++) V.part(d.x + (Math.random() - 0.5) * 2, d.y + 0.5, d.s, (Math.random() - 0.5) * 8, 10 + Math.random() * 16, (p?.vs ?? 40) * 0.7, wc.clone().multiplyScalar(0.75), 0.22, 0.6 + Math.random() * 0.8, 0.9, 26); return [0.2, 0.25]; }
    if (n === 'wt_slam') { V.burst(d.x, d.y, d.s, 120, 34, wc.clone().multiplyScalar(1.1), 0.3, 1.4, 1.4, -10, 14, 2); return [1.3, 1]; }
    if (n === 'wt_eye') { const o = d.o; V.burst(o.x, this.base(o.x, o.s) + 1, o.s, 70, 22, wc.clone(), 0.25, 1, 1.2, 0, d.under ? 8 : 18, 1.5); return [0.6, 0.5]; }
    if (n === 'wt_break') return [0.5, 0.2];
    if (n === 'wt_tide') return [0.15, 0];
    if (n === 'wt_whirl') return [0.2, 0.15];
    return [0, 0];
  }
}
