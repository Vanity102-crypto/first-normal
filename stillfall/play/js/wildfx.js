// Drawing the wild ones (see wild.js) and everything any creature does to the ground it is on: what a foot kicks up in each world,
// prints near you, wakes in the water, the ground stirred under the ones that fly, rock off the cliffs, the wind turning under the ring of fliers,
// and the long one that comes up out of the ground at night with the ground bulging before it.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { height, glsl } from './terrain.js';
import { WORLDS } from './worlds.js';
import { BEASTS } from './sim.js';
import { KIN, climbAt, birdAt, twistAt, spin, delveAt, spine, trackAt, SEG, nightLate, twinAt, sad, keep, BLADE } from './wild.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, R = Math.random, r = (a, b) => a + R() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const NR = 16, NA = 22, NT = 3; // the funnel: rings up it, round each ring, how many at once
// what the ground is made of, world by world. It decides what a foot throws up
const SOIL = { Amber: 'sand', Tide: 'sea', Bloom: 'glow', Cinder: 'ash', Hush: 'snow', Horizon: 'dust', Lull: 'grass', Crown: 'rock', Shelf: 'sand', Squall: 'sea', Vigil: 'snow', Made: 'sand', River: 'none' };
// where the feet are on each one that walks: [across, along, when it comes down], and how big a foot is
const FEET = { strider: [[[4.9, -5, 0], [-4.9, -5, 3.14], [4.9, 5, 3.14], [-4.9, 5, 0]], 0.9], grazer: [[[1.5, -2.4, 0], [-1.5, -2.4, 3.14], [1.5, 2.4, 3.14], [-1.5, 2.4, 0]], 0.7], ram: [[[1.5, -2, 0], [-1.5, -2, 3.14], [1.55, 2.5, 3.14], [-1.55, 2.5, 0]], 0.6],
  moa: [[[1.2, 0.7, 0], [-1.2, 0.7, 3.14]], 0.6], pip: [[[0.62, -0.3, 0], [-0.62, -0.3, 3.14]], 0.4], crawler: [[1, -1].flatMap((d) => [0, 1, 2].map((i) => [d * 8.2, i * 3.9 - 4.2, i * 2.1 + (d > 0 ? 0 : 3.14)])), 0.7] };
// the funnel. It is drawn round a line of points worked out in wild.js, the same ones that throw you
const TVS = `${S.HEAD}attribute vec2 aT; uniform vec4 uC[${NR}]; varying vec3 vP,vN; varying vec2 vT; void main(){ int i=int(aT.x); vec4 c=uC[i]; vec3 d=vec3(cos(aT.y),0.,sin(aT.y)); vec3 P=c.xyz+d*c.w; vP=P; vN=d; vT=vec2(aT.x/${NR - 1}.,aT.y); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const TFS = `${S.HEAD}${S.GROUND}uniform vec4 uTw; varying vec3 vP,vN; varying vec2 vT;
void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D, N=normalize(vN); float f=abs(dot(N,V)), u=vT.x, a=vT.y*.15915+uTime*uTw.z*.8; /* one speed all the way up: with two it winds itself into rings */
  float s1=tx(vec2(a*2.+u*1.9,u*.42-uTime*.21)).r, s2=tx(vec2(a*5.+u*4.4,u*.75-uTime*.5)).g, /* long torn wisps wound up it, no rings */ st=smoothstep(.30,.80,s1*.62+s2*.55);
  float al=(.05+.42*pow(1.-f,1.3))*smoothstep(.0,.35,f+.12)*(.15+1.05*st)*smoothstep(0.,.10,u)*smoothstep(1.,.62,u)*uTw.x*smoothstep(2.,9.,D);
  vec3 col=(uSunC*(.30+.25*st)+uAmb*.95+uHor*.18)*mix(vec3(.58,.66,.70),vec3(1.04),st); col=fogged(col,rp,vP.y+30.); gl_FragColor=vec4(col*al,al); }`;
// the long one's body: a tube round the spine wild.js works out, head first
const DVS = `${S.HEAD}attribute vec2 aR; uniform vec4 uSp[${SEG}]; uniform vec3 uSd; varying vec3 vP,vN; varying vec2 vR; void main(){ int i=int(aR.x); vec4 c=uSp[i]; vec3 a=uSp[max(i-1,0)].xyz, b=uSp[min(i+1,${SEG - 1})].xyz; vec3 T=normalize(a-b+vec3(0.,1e-4,0.));
  vec3 B=normalize(cross(uSd,T)), sd=normalize(cross(T,B)); float th=aR.y; vec3 d=sd*cos(th)+B*sin(th); float rg=1.+.20*pow(max(sin(th),0.),14.)*(.7+.3*sin(aR.x*2.3)); vec3 P=c.xyz+d*c.w*rg; vP=P; vN=d; vR=vec2(aR.x/${SEG - 1}.,th); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const DFS = `${S.HEAD}${S.GROUND}uniform vec3 uEmis; uniform vec4 uDv; varying vec3 vP,vN; varying vec2 vR;
void main(){ vec3 rp=vP-cameraPosition; vec3 V=-normalize(rp),N=normalize(vN); float u=vR.x, th=vR.y, up=sin(th), n1=tx(vec2(th*.31831,u*7.)).r, n2=tx(vec2(th*.9,u*31.)).g;
  float sc=smoothstep(.05,.0,abs(fract(u*95.+sin(th*6.)*.25)-.5)-.40)*.35; N=normalize(N+(vec3(n1,n2,n1)-.5)*.3);
  vec3 K=vec3(.045,.042,.058)*(.8+.5*n1), P=vec3(.80,.76,.66)*(.85+.3*n2), al=mix(P,K,smoothstep(-.55,.05,up)); al*=1.-sc;
  float sh=cloudSh(vP), nl=smoothstep(-.25,.95,dot(N,uSun)); vec3 c=al*(uSunC*nl*sh+uAmb*(.75+.35*N.y)+uHor*.12); float fr=pow(1.-max(dot(N,V),0.),2.4);
  c+=(vec3(.05,.10,.16)*(.5+.5*sin(u*20.+th*3.))+uHor*.06)*fr*smoothstep(-.2,.4,up)+uSunC*pow(max(dot(N,normalize(V+uSun)),0.),40.)*.18*nl*smoothstep(-.3,.3,up);
  // the lights down its sides, pulsing from the head back to the tail
  float sp=smoothstep(.30,.16,length(vec2(fract(u*34.+.5*step(0.,cos(th)))-.5,(abs(up)-.12)*5.))), pu=.35+.65*pow(.5+.5*sin(u*28.-uTime*5.),3.);
  c+=uEmis*sp*pu*uDv.x*.9*smoothstep(1.,.85,u);
  float gy=vP.y-land(vec2(vP.x,-vP.z)).x, w=front(vec2(vP.x,-vP.z)); vec3 dirt=mix(uSandA,uSandB,w)*(uSunC*nl*.6+uAmb); c=mix(dirt,c,smoothstep(-.5,4.5,gy+n1*4.)*.82+.18); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// the ground bulging: a patch of the same ground lifted where the long one is coming up under it
const BVS = `${S.HEAD}${glsl()}uniform vec4 uBlg; varying vec3 vP; float blg(vec2 p){ vec2 q=(p-uBlg.xy)/uBlg.z; float d=dot(q,q); return uBlg.w*exp(-d*2.2)*(1.+.25*sin(p.x*.7)*sin(p.y*.6)); }
void main(){ vec2 p=uBlg.xy+position.xy*uBlg.z*1.6; float h=(length(p-vec2(cameraPosition.x,-cameraPosition.z))<62.?terrF(p,1.)+seaF(p).x:land(p).x)+blg(p)-.25; vP=vec3(p.x,h,-p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const bulgeFS = () => { const f = S.terrainFS, a = f.indexOf('void main(){'), b = 'vec4 m=land(p);'; if (a < 0 || !f.includes(b)) return null; return f.slice(0, a) + 'uniform vec4 uBlg; vec2 bgr(vec2 p){ vec2 q=(p-uBlg.xy)/uBlg.z; float d=dot(q,q); return -4.4*q/uBlg.z*uBlg.w*exp(-d*2.2); }\n' + f.slice(a).replace(b, b + ' m.yz+=bgr(p);'); };

export class Wild {
  constructor(V, mat, put, pre) {
    this.V = V; this.M = new THREE.Matrix4(); this.a = new V3(); this.b = new V3(); this.c = new V3(); this.t = 0; this.ev = (k, d) => V.alive.ev?.(k, d);
    // the worlds that need these bodies ask for them as soon as the world is chosen
    const c0 = V.cast.bind(V); V.cast = (i) => { const l = c0(i), w = WORLDS[i]; if (!w) return l; if (w.name === 'Shelf' || w.name === 'Crown') l.push('climber'); if (w.name === 'Squall') l.push('whirl'); if (w.name === 'Lull') l.push('twin', 'twinSad', 'thread'); if (w.name === 'Hush') l.push('keeper'); if (nightLate(w)) l.push('delverHead'); return [...new Set(l)]; };
    const v = (value) => ({ value });
    { const P = [], I = []; for (let i = 0; i < NR; i++) for (let j = 0; j <= NA; j++) P.push(i, j / NA * Math.PI * 2); for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j; I.push(a, a + 1, a + NA + 1, a + 1, a + NA + 2, a + NA + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('aT', new THREE.Float32BufferAttribute(P, 2)); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length / 2 * 3), 3)); g.setIndex(I);
      this.tw = Array.from({ length: NT }, () => { const u = { uC: v(Array.from({ length: NR }, () => new V4())), uTw: v(new V4()) }, m = put(new THREE.Mesh(g, mat(TVS, TFS, { ...pre, side: THREE.DoubleSide }, u)), 11); m.visible = false; m.u = u; return m; }); }
    { const P = [], I = [], A = 18; for (let i = 0; i < SEG; i++) for (let j = 0; j <= A; j++) P.push(i, j / A * Math.PI * 2 - Math.PI / 2); for (let i = 0; i < SEG - 1; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j; I.push(a, a + A + 1, a + 1, a + 1, a + A + 1, a + A + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('aR', new THREE.Float32BufferAttribute(P, 2)); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length / 2 * 3), 3)); g.setIndex(I);
      this.du = { uSp: v(Array.from({ length: SEG }, () => new V4())), uSd: v(new V3(1, 0, 0)), uDv: v(new V4(1, 0, 0, 0)) }; this.dm = put(new THREE.Mesh(g, mat(DVS, DFS, {}, this.du)), 1); this.dm.visible = false; }
    { const fs = bulgeFS(); if (fs) { const n = 44, P = [], I = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) P.push(x / n * 2 - 1, y / n * 2 - 1, 0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x; I.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
      this.bu = { uBlg: v(new V4()) }; try { this.bm = put(new THREE.Mesh(g, mat(BVS, fs, { side: THREE.DoubleSide }, { uOrg: v(new THREE.Vector2()), uCell: v(1.1), ...this.bu })), 2); this.bm.visible = false; } catch { this.bm = null; } } }
    { const P = [], I = [], n = 96; for (let i = 0; i <= n; i++) P.push(i / n * Math.PI * 2, -1, 0, i / n * Math.PI * 2, 1, 0); for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
      // the keeper's reach, drawn on the ground while it winds up
      this.ru = { uRg: v(new V4()), uRc: v(new V3(2.4, 0.55, 0.22)) }; this.rm = put(new THREE.Mesh(g, mat(`${S.HEAD}uniform vec4 uRg; varying float vW; void main(){ vec2 p=uRg.xy+vec2(sin(position.x),cos(position.x))*(uRg.z+position.y*1.6); vW=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(p.x,land(p).x+.7,-p.y,1.); }`, `uniform vec4 uRg; uniform vec3 uRc; varying float vW; void main(){ float a=min(1.,(1.-vW*vW)*uRg.w); gl_FragColor=vec4(uRc*a,a*.85); }`, { ...pre, side: THREE.DoubleSide }, this.ru)), 12); this.rm.visible = false; }
    this.sp = []; this.q = [0, 0, 0, 0, 0];
  }
  // one more of a kind, after the herds have been put out for this frame. Its matrix from which way it faces and which way is up
  put(k, x, y, s, fx, fy, fs, ux, uy, us, sc, g = 0, sq = 0, gl = 0, sd = 0, lk = 0, wv = 0, zs = 1) {
    const V = this.V, m = V.zoo[k]; if (!m || !V.made[k] || m.count >= 64) return; const i = m.count++, Z = this.a.set(-fx, -fy, fs), Y = this.b.set(ux, uy, -us).normalize(), X = this.c.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y);
    this.M.makeBasis(X.multiplyScalar(sc), Y.multiplyScalar(sc), Z.multiplyScalar(sc * zs)).setPosition(x, y, -(s - V.O)); m.setMatrixAt(i, this.M); const G = m.geometry.attributes; G.iG.setXYZW(i, g, sq, gl, sd); G.iL.setXY(i, lk, wv); m.visible = true; m.instanceMatrix.needsUpdate = G.iG.needsUpdate = G.iL.needsUpdate = true; }
  // how far a face turns to watch you go past, eased so it never snaps: none far off, up to mx as you come by, and back as you leave
  look(o, q, p, dt, i, mx) { const L = o.lk || (o.lk = {}), dx = p.x - q[0], ds = p.s - q[2], d = Math.hypot(dx, ds), e = Math.atan2(dx, -ds) - o.a, w = d < 240 && ds < 30 ? Math.atan2(Math.sin(e), Math.cos(e)) * ss(240, 90, d) : 0, want = clamp(w, -mx, mx);
    L[i] = (L[i] ?? 0) + (want - (L[i] ?? 0)) * (1 - Math.exp(-(dt > 0 ? dt : 0) * 2.2)); return L[i]; }
  shadow(x, y, s, rr) { const S_ = this.V.U.uBst?.value; if (!S_) return; let i = 0; while (i < 12 && S_[i].w > 0) i++; if (i >= 12) return; S_[i].set(x, y, -(s - this.V.O), rr); if (i + 1 < 12) S_[i + 1].w = 0; }
  update(st, dt) {
    const V = this.V, p = st.p, c = st.cam; if (!p || !st.items || dt == null) return; const t = p.t || 0; this.t += dt; this.soil = V.skC != null ? 'none' : SOIL[WORLDS[V.to]?.name] || 'sand'; this.wet = V.U.uWet.value.x > 0.5; if (this.wet && this.soil !== 'none') this.soil = 'sea';
    let nt = 0, dv = null, dd = 1e9; this.bv = 0; this.rm.visible = false;
    for (let i = st.cur || 0; i < st.items.length; i++) { const o = st.items[i]; if (o.s > c.s + 1100) break; if (!o.wild || o.s < c.s - 300) continue;
      if (o.t === 'climber') this.climber(o, t, dt, p);
      else if (o.t === 'flock') { if (nt < NT) this.flock(o, t, dt, p, this.tw[nt++]); }
      else if (o.t === 'twins') this.twins(o, t, dt, p);
      else if (o.t === 'keeper') this.keeper(o, t, dt, p);
      else if (o.t === 'delver' && o.t0 != null) { const d = Math.abs(o.cs - p.s); if (d < dd) { dd = d; dv = o; } } }
    for (let i = nt; i < NT; i++) this.tw[i].visible = false;
    this.delver(dv, t, dt, p); if (this.bm) { this.bm.visible = this.bv > 0.05; }
    this.ground(st, dt, t);
  }
  // ---------- the one on the cliffs
  climber(o, t, dt, p) {
    const V = this.V, d = Math.hypot(o.x - p.x, o.s - p.s); if (d > 900) return; climbAt(o, t); const z = o.z, h = o.hit != null ? t - o.hit : 9, sq = h < 1.6 ? Math.exp(-h * 3.2) * Math.cos(h * 15) : 0, gl = h < 2 ? 2.5 * Math.exp(-h * 2) : 0;
    this.put('climber', o.bx, o.gy - 0.3 * z, o.bs, o.mx, 0, o.ms, o.nx, o.ny, o.ns, z, o.gt, sq, gl, o.ph); if (d < 500) this.shadow(o.bx + o.nx * 2 * z, o.gy + o.ny * 2 * z, o.bs + o.ns * 2 * z, 4.5 * z);
    // where an arm comes down on the rock, a little of the rock comes away and runs down the face
    if (d > 420 || !(dt > 0)) return; const F = [[3.1, -9.2, 0], [-3.1, -9.2, 3.14], [5.2, 6.8, 3.14], [-5.2, 6.8, 0]], f = this.b.set(o.mx, 0, o.ms), n = this.a.set(o.nx, o.ny, o.ns); f.addScaledVector(n, -f.dot(n)).normalize(); const sx = n.y * f.z - n.z * f.y, sy = n.z * f.x - n.x * f.z, sz = n.x * f.y - n.y * f.x;
    o.fp = o.fp || []; F.forEach(([ax, az, ph], i) => { const k = Math.floor((o.gt + ph - 1.5708) / 6.2832); if (o.fp[i] == null) { o.fp[i] = k; return; } if (k === o.fp[i]) return; o.fp[i] = k;
      const x = o.bx + (sx * ax - f.x * az) * z, s = o.bs + (sz * ax - f.z * az) * z, g = height(x, s), col = V.sandCol(0.85), dk = V.sandCol(0.6);
      V.sand.fan(14, () => V.sand.add(x + r(-1, 1), g + 0.3, s + r(-1, 1), r(-3, 3) + o.nx * 4, r(1, 5), r(-3, 3) + o.ns * 4, col, r(0.09, 0.2), r(2, 3.5)));
      for (let j = 0; j < 4; j++) V.part(x, g + 0.5, s, o.nx * r(2, 6) + r(-2, 2), r(2, 6), o.ns * r(2, 6) + r(-2, 2), dk, 0.85, r(0.25, 0.6), r(1.2, 2.2), 30, 0);
      V.part(x, g + 1, s, o.nx * 2, 1.5, o.ns * 2, col, 0.4, r(1.6, 2.6) * z, r(1.4, 2), -1, 2.2);
      if (R() < 0.12) { const big = V.sandCol(0.7); for (let j = 0; j < 3; j++) V.part(x, g + 1, s, o.nx * r(5, 10), r(3, 8), o.ns * r(5, 10), big, 0.9, r(0.8, 1.4), r(2.4, 3.4), 34, 0); } }); }
  // ---------- the ring of fliers and the wind they spin up under them
  flock(o, t, dt, p, tw) {
    const V = this.V, d = Math.hypot(o.x - p.x, o.s - p.s), k = spin(o, p.s), q = this.q; if (d > 1100) { tw.visible = false; return; }
    for (let i = 0; i < o.n; i++) { birdAt(o, i, t, p.s, q); const h = o.hit != null && o.hb === i ? t - o.hit : 9, sq = h < 1.6 ? Math.exp(-h * 3.2) * Math.cos(h * 15) : 0, gl = (h < 2 ? 2.5 * Math.exp(-h * 2) : 0) + k * 0.4, yw = q[3], rl = q[4], cy = Math.cos(yw), sy = Math.sin(yw);
      this.put('whirl', q[0], q[1], q[2], sy, 0, cy, Math.sin(rl) * cy, Math.cos(rl), -Math.sin(rl) * sy, o.z, t * 3 + i, sq, gl, o.ph + i * 1.3); }
    tw.visible = k > 0.02; if (!tw.visible) return; const C = tw.u.uC.value; for (let i = 0; i < NR; i++) { const u = i / (NR - 1), [x, y, s, rr] = twistAt(o, t, p.s, u); C[i].set(x, y, -(s - V.O), rr); } tw.u.uTw.value.set(k, 0, 1.6 + k, 0);
    // the bottom of it, where it pulls the sea up into itself
    if (!(dt > 0) || d > 700) return; const [bx, , bs, br] = twistAt(o, t, p.s, 0.04), g = height(bx, bs), k2 = ss(0.6, 1, k), wc = this.wc || (this.wc = new V3(0.62, 0.74, 0.80)), n = Math.floor(dt * 170 * k2 * V.sand.rate() + R());
    for (let i = 0; i < n; i++) { const a = R() * 6.283, rr = br * r(0.6, 1.8), up = r(14, 34) * k, tg = r(14, 26) * o.dir; V.part(bx + Math.cos(a) * rr, g + r(0, 2), bs + Math.sin(a) * rr, -Math.sin(a) * tg + Math.cos(a) * 6, up, Math.cos(a) * tg + Math.sin(a) * 6, wc, 0.35, r(0.6, 1.8), r(1.0, 2.2), 6, 1.6); }
    if (R() < dt * 3 * k2) V.alive.puff(bx, g + 3, bs, br * 2.4, 0.5 * k2, 2.2, 0, 6, 0, 7); if (R() < dt * 0.9 * k2) V.pulse(bx, bs, 0.4 * k2, 40);
    V.sand.fan(dt * 260 * k2, () => { const a = R() * 6.283, rr = br * r(1, 2.4); V.sand.add(bx + Math.cos(a) * rr, g + 0.5, bs + Math.sin(a) * rr, -Math.sin(a) * 18 * o.dir, r(10, 30) * k, Math.cos(a) * 18 * o.dir, wc, 0.12, 1.6, 1); });
    if (!o.heard && k > 0.3) { o.heard = 1; this.ev('spout', { d }); } }
  // ---------- the yellow twins. The thread between them shines until somebody spoils it
  twins(o, t, dt, p) {
    const V = this.V, d = Math.abs(o.s - p.s); if (d > 1000) return; const S_ = sad(o, t), k = S_ ? 'twinSad' : 'twin', A = twinAt(o, 1, t, this.ta || (this.ta = [0, 0, 0])), B = twinAt(o, -1, t, this.tb || (this.tb = [0, 0, 0])), g = o.got != null ? t - o.got : 9;
    for (const [q, i] of [[A, 1], [B, -1]]) { const h = o.hit != null && o.hk === i ? t - o.hit : 9, sq = h < 1.6 ? Math.exp(-h * 3.2) * Math.cos(h * 15) : 0, lk = this.look(o, q, p, dt, i, 0.7), sp = (g < 1.2 ? ss(0, 1.2, g) * 6.2832 : 0) * i + Math.sin(t * 0.7 + o.ph + i) * 0.12 * (1 - Math.abs(lk) / 0.7), a = o.a + sp + lk, rl = Math.sin(t * 1.1 + o.ph * i) * 0.08;
      this.put(k, q[0], q[1], q[2], Math.sin(a), 0, -Math.cos(a), Math.sin(rl) * Math.cos(a), Math.cos(rl), Math.sin(rl) * Math.sin(a), o.z, 0, sq, h < 2 ? 2 * Math.exp(-h * 2) : g < 2 ? 1.5 * Math.exp(-g * 1.5) : 0, o.ph + i); }
    const c = Math.cos(o.a), sn = Math.sin(o.a), e = 4.85 * o.z, ax = A[0] - c * e, as = A[2] - sn * e, bx = B[0] + c * e, bs = B[2] + sn * e, L = Math.hypot(ax - bx, A[1] - B[1], as - bs);
    this.put('thread', ax, A[1], as, bx - ax, B[1] - A[1], bs - as, 0, 1, 0, 1, 0, 0, S_ ? -1.5 : g < 2 ? 3 * Math.exp(-g * 2) : 0.3 * Math.sin(t * 3 + o.ph), 0, 0, 0, L);
    if (dt > 0 && !S_ && d < 500 && R() < dt * 14) { const u = R(), em = V.U.uEmis.value; V.part(ax + (bx - ax) * u, A[1] + (B[1] - A[1]) * u, as + (bs - as) * u, r(-1, 1), r(-1, 1), r(-1, 1), em, 0, r(0.15, 0.35), r(0.6, 1.2), 0, 0); }
    if (d < 400) this.shadow((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, 4 * o.z); }
  // ---------- the keeper
  keeper(o, t, dt, p) {
    const V = this.V, d = Math.hypot(o.x - p.x, o.s - p.s); if (d > 1200) return; const st = keep(o, t), z = o.z, h = o.hit != null ? t - o.hit : 9; let yaw = st.yaw;
    // when it is calm it watches whatever else is about, the blade turned towards it
    if (st.k === 'idle' && Math.hypot(p.x - o.x, p.s - o.s) < 190) { const want = Math.atan2(p.x - o.x, p.s - o.s), b = o.lw ?? yaw, df = Math.atan2(Math.sin(want - b), Math.cos(want - b)); o.lw = b + clamp(df, -1.3, 1.3) * (1 - Math.exp(-dt * 1.6)); yaw = o.lw; } // you come close and it turns its head to you, slowly, the way something that size would
    else if (st.k === 'idle' && V.herd) { let best = null, bd = 140; for (const b of V.herd) { if (b.bx == null) continue; const e = Math.hypot(b.bx - o.x, b.bs - o.s); if (e < bd) { bd = e; best = b; } } const want = best ? Math.atan2(best.bx - o.x, best.bs - o.s) : null; o.lw = o.lw ?? yaw; if (want != null) { const df = Math.atan2(Math.sin(want - o.lw), Math.cos(want - o.lw)); o.lw += df * (1 - Math.exp(-dt * 0.8)); } else o.lw += Math.atan2(Math.sin(yaw - o.lw), Math.cos(yaw - o.lw)) * (1 - Math.exp(-dt * 0.8)); yaw = o.lw; } else if (st.k === 'wind' && o.lw != null) { o.lw += Math.atan2(Math.sin(yaw - o.lw), Math.cos(yaw - o.lw)) * (1 - Math.exp(-dt * 6)); yaw = o.lw; } else o.lw = yaw; // it turns back to its guard as it winds up, so the spin starts where the blade really is
    const sq = (h < 1.6 ? Math.exp(-h * 3.2) * Math.cos(h * 15) * 0.4 : 0) + (st.k === 'wind' ? 0.2 * ss(0, 0.6, st.u) : st.k === 'spin' ? 0.2 * (1 - st.u) - 0.1 * Math.sin(st.u * Math.PI) : 0), gl = st.k === 'wind' ? 2.4 * st.u : st.k === 'spin' ? 2.4 : st.k === 'rest' ? 2.4 * (1 - st.u) : 0;
    this.put('keeper', o.x, o.gy - 0.3 * z, o.s, Math.sin(yaw), 0, Math.cos(yaw), 0, 1, 0, z, 0, sq, gl, o.ph); if (d < 600) this.shadow(o.x, o.gy + 4 * z, o.s, 7 * z);
    const bl = BLADE * z, by = o.gy + 6 * z, rk = st.k === 'wind' ? ss(0, 0.35, st.u) * (0.6 + 0.4 * Math.sin(t * 22)) : st.k === 'spin' ? 1 - st.u * 0.5 : st.k === 'rest' ? 0.5 * (1 - st.u) : 0; if (rk > 0.01) { this.rm.visible = true; this.ru.uRg.value.set(o.x, o.s - V.O, bl, rk * 1.6); }
    if (!(dt > 0) || d > 800) return; const em = this.red || (this.red = new V3(2.4, 0.55, 0.22));
    // the tell: a ring of light on the ground as far as the blade reaches, and the blade starts to shine
    if (st.k === 'wind') { if (o.rg !== st.n) { o.rg = st.n; V.pulse(o.x, o.s, 1.2, bl / 1.0); } const n = Math.floor(dt * 160 * V.sand.rate() + R()); for (let i = 0; i < n; i++) { const a = R() * 6.2832, x = o.x + Math.sin(a) * bl, s = o.s + Math.cos(a) * bl; V.part(x, height(x, s) + 0.6, s, 0, r(1, 3), 0, em, 0, r(0.4, 0.8), r(0.35, 0.6), 0, 0); } }
    if (st.k === 'wind' || st.k === 'spin') for (const e of [1]) { const a = yaw + Math.PI / 2 * e, tip = 15.8 * z; if (R() < dt * 40) V.part(o.x + Math.sin(a) * tip, by, o.s + Math.cos(a) * tip, r(-2, 2), r(-1, 2), r(-2, 2), em, 0, r(0.4, 0.9), r(0.3, 0.6), 0, 0); }
    // as it spins, the blade cuts the air: a ring of it left behind, and snow thrown off the ground under it
    if (st.k === 'spin') { const n = Math.floor(dt * 260 * V.sand.rate() + R()); for (let i = 0; i < n; i++) { const a = yaw - r(0, 0.5) + Math.PI / 2 * (R() < 0.5 ? 1 : -1), rr = r(0.3, 1) * bl, x = o.x + Math.sin(a) * rr, s = o.s + Math.cos(a) * rr; V.part(x, by + r(-0.5, 0.5), s, Math.cos(a) * 6, r(-1, 1), -Math.sin(a) * 6, rr > bl * 0.6 ? em : V.sandCol(1.2), rr > bl * 0.6 ? 0 : 0.5, r(0.3, 0.8), r(0.3, 0.6), 0, 1); } if (R() < dt * 30) this.kick(o.x + r(-bl, bl) * 0.7, o.s + r(-bl, bl) * 0.7, 1.4, false, 0.5); } }
  // ---------- the one under the ground
  delver(o, t, dt, p) {
    const V = this.V; this.dm.visible = !!o; if (!o) return; if (p.s > o.s + 55) o.h = (o.h ?? 0) + dt * 42; else delveAt(o, t, p.s); const h = o.h; if (h > o.end + o.len + 20) { this.dm.visible = false; return; }
    const sp = spine(o, h, this.sp), U = this.du.uSp.value, O = V.O; for (let i = 0; i < SEG; i++) U[i].set(sp[i][0], sp[i][1], -(sp[i][2] - O), sp[i][3]); this.du.uSd.value.set(o.ds, 0, o.dx); this.du.uDv.value.x = 1;
    // the head: on the front of the spine, looking along it. At the top of the first rise it stops and has a look round
    const a = sp[0], b = sp[2], fx = a[0] - b[0], fy = a[1] - b[1], fs = a[2] - b[2], l = Math.hypot(fx, fy, fs) || 1, ap = o.arch[0][0] + o.arch[0][1] * 0.5, look = ss(4, 0, Math.abs(h - ap - 1)) * Math.sin((t - o.t0) * 1.9) * 0.75;
    const lx = fx / l, ly = fy / l, ls = fs / l, c = Math.cos(look), sn = Math.sin(look), hx = lx * c - ls * sn, hs = ls * c + lx * sn, H = o.hit != null ? t - o.hit : 9;
    const T3 = this.a.set(hx, ly, -hs), Bv = this.c.crossVectors(this.b.set(o.ds, 0, o.dx), T3), ux = Bv.x, uy = Bv.y, us = -Bv.z; // its back is the side away from the line it travels
    if (a[1] > height(a[0], a[2]) - o.r * 1.6) this.put('delverHead', a[0] + lx * o.r * 0.4, a[1], a[2] + ls * o.r * 0.4, hx, ly, hs, ux, uy, us, o.z * 1.05, 0, H < 1.6 ? Math.exp(-H * 3.2) * Math.cos(H * 15) * 0.3 : 0, H < 2 ? 2 * Math.exp(-H * 2) : 0, o.ph);
    // where the body goes in and out of the ground, the ground is thrown up. And ahead of the head, while it is still under, the ground bulges
    if (!(dt > 0)) return; const d = Math.hypot(a[0] - p.x, a[2] - p.s), col = V.sandCol(1), dk = V.sandCol(0.7), em = V.U.uEmis.value, hot = this.soil === 'ash' || this.soil === 'glow';
    let prev = null; for (let i = 0; i < SEG; i++) { const q = sp[i], g = height(q[0], q[2]), up = q[1] > g; if (prev != null && up !== prev && d < 900) { const n = Math.floor(dt * 90 * V.sand.rate() + R()); for (let j = 0; j < n; j++) { const an = R() * 6.283, rr = q[3] * r(0.8, 1.6); V.part(q[0] + Math.cos(an) * rr, g + 0.5, q[2] + Math.sin(an) * rr, Math.cos(an) * r(3, 10), r(6, 22), Math.sin(an) * r(3, 10), j % 3 ? col : dk, 0.5, r(0.5, 1.6), r(0.8, 1.8), 30, 1.2); } V.sand.fan(V.sand.room(dt * 500), () => { const an = R() * 6.283, rr = q[3] * r(0.9, 1.5); V.sand.add(q[0] + Math.cos(an) * rr, g + 0.4, q[2] + Math.sin(an) * rr, Math.cos(an) * r(4, 14), r(8, 26), Math.sin(an) * r(4, 14), col, 0.11, 2.2, this.wet ? 1 : 0); }); if (hot && R() < dt * 30) V.part(q[0], g + 1, q[2], r(-4, 4), r(10, 24), r(-4, 4), em, 0, r(0.3, 0.7), r(1, 2), 14, 0); } prev = up; }
    const g0 = height(a[0], a[2]), dep = g0 - a[1]; if (dep > -o.r && dep < o.r * 2.6 + 5) { const k = ss(o.r * 2.6 + 5, o.r * 0.3, dep) * (dep > 0 ? 1 : ss(-o.r, 0, dep)); this.bv = k; this.bu.uBlg.value.set(a[0] + lx * 3, a[2] + ls * 3 - V.O, 8.5 * o.z, 3.2 * o.z * k); if (k > 0.1 && R() < dt * 22 * k) { const an = R() * 6.283, rr = r(2, 9) * o.z; V.part(a[0] + Math.cos(an) * rr, g0 + 3 * k, a[2] + Math.sin(an) * rr, Math.cos(an) * 3, r(1, 4), Math.sin(an) * 3, dk, 0.6, r(0.3, 0.8), r(0.8, 1.4), 20, 0); } }
    // the moment it breaks out: rock and earth thrown up, a ring in the ground, and you hear it
    const out = a[1] > g0 + 0.5; if (out && !o.wasOut && d < 1000) { V.pulse(a[0], a[2], 1.4, 90); V.alive.puff(a[0], g0 + 6, a[2], 12 * o.z, 0.7, 2.6, 0, 8, 0, 10); for (let j = 0; j < 46; j++) { const an = R() * 6.283, v = r(6, 22); V.part(a[0] + Math.cos(an) * 3, g0 + 1, a[2] + Math.sin(an) * 3, Math.cos(an) * v, r(14, 40), Math.sin(an) * v, j % 4 ? dk : col, 0.85, r(0.5, 1.8), r(1.6, 3), 34, 0); } if (hot) for (let j = 0; j < 30; j++) V.part(a[0], g0 + 1, a[2], r(-12, 12), r(18, 50), r(-12, 12), em, 0, r(0.3, 0.8), r(1.2, 2.4), 22, 0); V.sand.fan(V.sand.room(900), () => { const an = R() * 6.283, v = r(4, 26); V.sand.add(a[0] + Math.cos(an) * 4, g0 + 1, a[2] + Math.sin(an) * 4, Math.cos(an) * v, r(16, 50), Math.sin(an) * v, col, 0.13, 3.2); }); this.ev('impact', { x: a[0], s: a[2], d }); }
    if (!out && o.wasOut === undefined && dep < o.r * 2) { o.wasOut = false; this.ev('rumble', { d }); } if (o.wasOut !== undefined || out) o.wasOut = out; }
  // ---------- every creature and the ground it is on
  kick(x, s, w, near, big = 0) { // one foot coming down: what it throws up depends on the world
    const V = this.V, so = this.soil, g = height(x, s), rt = V.sand.rate(); if (so === 'none') return;
    if (so === 'sea') { const wc = this.wc || (this.wc = new V3(0.62, 0.74, 0.80)), n = Math.round((8 + 16 * big) * rt); for (let i = 0; i < n; i++) { const a = R() * 6.283, v = r(2, 7) * w; V.part(x + Math.cos(a) * w, g + 0.3, s + Math.sin(a) * w, Math.cos(a) * v, r(5, 14) * (0.6 + w * 0.4), Math.sin(a) * v, wc, 0.35, r(0.3, 0.9) * w, r(0.6, 1.2), 26, 1); } return; }
    const snow = so === 'snow', ash = so === 'ash', c = V.sandCol(snow ? 1.15 : ash ? 0.75 : 0.95), n = Math.round((5 + 7 * w) * rt * (snow ? 1.6 : 1));
    for (let i = 0; i < n; i++) { const a = (i + R()) / n * 6.283, v = r(2, 5) * w * (snow ? 1.3 : 1); V.part(x + Math.cos(a) * w * 0.8, g + 0.4, s + Math.sin(a) * w * 0.8, Math.cos(a) * v, r(0.6, 2.4) * (snow ? 1.8 : 1), Math.sin(a) * v, c, snow ? 0.55 : 0.32, r(0.6, 1.4) * w, r(0.7, 1.4) * (snow ? 1.4 : 1), snow ? 0.6 : 1.5, 1.8); }
    V.sand.fan((snow ? 14 : 8) * w, () => { const a = R() * 6.283, v = r(2, 6) * w; V.sand.add(x + Math.cos(a) * w, g + 0.2, s + Math.sin(a) * w, Math.cos(a) * v, r(2, 6), Math.sin(a) * v, V.sandCol(snow ? 1.4 : 1.15), 0.06, 1.2); });
    if (ash && R() < 0.6) { const em = V.U.uEmis.value; for (let i = 0; i < 2 + big * 6; i++) V.part(x + r(-w, w), g + 0.5, s + r(-w, w), r(-2, 2), r(3, 9), r(-2, 2), em, 0, r(0.15, 0.4), r(0.8, 2), -3, 0); }
    if (so === 'glow') { const em = V.U.uEmis.value; for (let i = 0; i < 3 + big * 8; i++) V.part(x + r(-w, w), g + 0.3, s + r(-w, w), r(-1.5, 1.5), r(1, 4), r(-1.5, 1.5), em, 0, r(0.2, 0.45), r(1.4, 2.8), -1.5, 0); if (near && R() < 0.3) V.pulse(x, s, 0.25 + big * 0.3, 26); }
    if (so === 'grass') { const pc = this.pc || (this.pc = new V3(1.1, 1.05, 0.7)); for (let i = 0; i < 2 + big * 4; i++) V.part(x + r(-w, w), g + 0.8, s + r(-w, w), r(-2, 2), r(1, 4), r(-2, 2), pc, 0.5, r(0.2, 0.4), r(1.5, 3), -0.5, 0); }
    if (near) V.stamp(x, s, x, s + 0.01, w * (snow ? 1.5 : 1.2), snow ? 0.7 : 0.45, 0, 0, 1); }
  ground(st, dt, t) {
    const V = this.V, p = st.p, c = st.cam; if (!(dt > 0) || !V.herd || this.soil === 'none') return; let budget = 10;
    for (const o of V.herd) { if (o.bx == null) continue; const B = BEASTS[o.k]; if (!B) continue; const d = Math.hypot(o.bx - c.x, o.bs - c.s), near = Math.abs(o.bx - p.x) < 56 && Math.abs(o.bs - p.s) < 56;
      if (B.big) { if (d > 700 || !B.legs) continue; const F = B.legs.map((l) => Math.floor((o.gt + l[3] - 1.5708) / 6.28318)), was = o.wf; o.wf = F; if (!was) continue; F.forEach((n, i) => { if (n === was[i]) return; const [lx, lz, rr, ph] = B.legs[i], cc = Math.cos(o.hd), q = Math.sin(o.hd), al = (-lz + Math.sin(Math.sin(o.gt + ph) * B.sw) * B.hip) * o.z, ac = lx * o.z, x = o.bx + al * q + ac * cc, s = o.bs + al * cc - ac * q, w = rr * o.z * 0.9, fn = Math.abs(x - p.x) < 58 && Math.abs(s - p.s) < 58; this.kick(x, s, w * 0.5, false, 1); if (fn) V.stamp(x, s, x, s + 0.01, w * 1.3, 0.8, 0, 0, 1); }); continue; }
      if (d > 260) continue; const z = o.z, cc = Math.cos(o.hd), q = Math.sin(o.hd), at = (lx, lz) => [o.bx - lz * z * q + lx * z * cc, o.bs - lz * z * cc - lx * z * q];
      const FT = FEET[o.k]; if (FT) { const [L, w] = FT; o.wf = o.wf || []; L.forEach(([lx, lz, ph], i) => { const n = Math.floor((o.gt + ph - 1.5708) / 6.28318); if (o.wf[i] == null) { o.wf[i] = n; return; } if (n === o.wf[i]) return; o.wf[i] = n; if (budget-- <= 0 || o.v < 0.3) return; const [x, s] = at(lx, lz); this.kick(x, s, w * z, near); }); continue; }
      if (o.k === 'puff') { const lo = o.up < 0.1; if (lo && o.wu === false && budget-- > 0) { this.kick(o.bx, o.bs, 2.4 * z, near, 0.5); if (near) V.stamp(o.bx, o.bs, o.bx, o.bs + 0.01, 3 * z, 0.6, 0, 0, 1); } o.wu = lo; continue; }
      if (o.k === 'snail') { if (near && o.ws) V.stamp(o.ws[0], o.ws[1], o.bx, o.bs, 2.2 * z, 0.35); if (!o.ws || Math.hypot(o.ws[0] - o.bx, o.ws[1] - o.bs) > 1.5) o.ws = [o.bx, o.bs]; if (R() < dt * 3) { const [x, s] = at(r(-2, 2), r(-4, 5)); V.part(x, height(x, s) + 0.3, s, 0, r(0.5, 1.5), 0, V.U.uEmis.value, 0, r(0.12, 0.25), r(1, 2), 0, 0); } continue; }
      if (o.k === 'turtle' || o.k === 'serpent') { // a wake: water pushed up at the front and left in a V behind
        const v = o.v || 0; if (!this.wet || v < 0.2) continue; const wc = this.wc || (this.wc = new V3(0.62, 0.74, 0.80)), rr = B.r * z * (o.k === 'serpent' ? 0.6 : 1), n = Math.floor(dt * v * 14 * V.sand.rate() + R()); for (let i = 0; i < n; i++) { const sd = R() < 0.5 ? -1 : 1, [x, s] = at(sd * rr * r(0.4, 1), -rr * r(0.6, 1.1)), g = height(x, s), vx = (sd * cc) * r(2, 6) - q * v, vs = (-sd * q) * r(2, 6) - cc * v; V.part(x, g + 0.3, s, vx, r(2, 7), vs, wc, 0.35, r(0.4, 1.2), r(0.7, 1.4), 24, 1.2); } if (R() < dt * 0.5 && d < 200) V.pulse(o.bx, o.bs, 0.18, 20); continue; }
      if (B.fly) { // anything flying low stirs up what is under it
        const g = height(o.bx, o.bs), hh = o.by - g; if (hh > 32) continue; const k = 1 - hh / 32, n = Math.floor(dt * 40 * k * V.sand.rate() + R()), cl = this.wet ? (this.wc || (this.wc = new V3(0.62, 0.74, 0.80))) : V.sandCol(1); for (let i = 0; i < n; i++) { const a = R() * 6.283, rr = r(1, 7) * z; V.part(o.bx + Math.cos(a) * rr, g + 0.4, o.bs + Math.sin(a) * rr, Math.cos(a) * 4 - Math.sin(a) * 5, r(0.5, 3), Math.sin(a) * 4 + Math.cos(a) * 5, cl, this.wet ? 0.35 : 0.3, r(0.6, 1.6), r(0.8, 1.6), 1, 2); } } }
  }
}
