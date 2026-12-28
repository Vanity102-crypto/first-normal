// Drawing the things out to get you (see foes.js), the way each one shows you what it is about to do, and what flies when anything at all hits you or you hit it.
// Every hit throws what the thing is made of: rock chips off the climbers, glass off the fins and the twins, water off anything in the sea, sparks off the fire ones.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { height, floorAt, glsl } from './terrain.js';
import { WORLDS } from './worlds.js';
import { WHO, MAW, mawShut, mawAng, HOLD, holdAt, FIN, finAt, finTop, EMB, emberAt } from './foes.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, R = Math.random, r = (a, b) => a + R() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const NC = 24; // how many points of cracks one sheet of ice remembers
// the ice. A sheet laid on the snow, the sky in it, something dark moving slowly underneath, and cracks that follow you across it
const IVS = `${S.HEAD}${glsl()}uniform vec4 uIce,uIa; varying vec3 vP; varying vec2 vU;
void main(){ vec2 u=position.xy; vec2 p=uIce.xy+vec2(u.x*uIce.z*uIa.x-u.y*uIce.w*uIa.y,u.x*uIce.z*uIa.y+u.y*uIce.w*uIa.x); float h=(length(p-vec2(cameraPosition.x,-cameraPosition.z))<62.?terrF(p,1.)+seaF(p).x:land(p).x)+.22; vP=vec3(p.x,h,-p.y); vU=u; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const IFS = `${S.HEAD}${S.GROUND}uniform vec4 uIce,uIa,uIb; uniform vec4 uCr[${NC}]; varying vec3 vP; varying vec2 vU;
float seg(vec2 p,vec2 a,vec2 b){ vec2 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-3),0.,1.); return length(pa-ba*h); }
void main(){ vec2 p=vec2(vP.x,-vP.z); vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D, N=vec3(0.,1.,0.); float e=length(vU);
  float n1=tx(p*.011).r, n2=tx(p*.043+.3).g, n3=tx(p*.17).b; N=normalize(N+vec3(n2-.5,0.,n3-.5)*.08);
  float fr=.05+.95*pow(1.-max(dot(N,V),0.),5.); vec3 sky=skyBase(reflect(-V,N)), deep=mix(vec3(.05,.13,.20),vec3(.16,.32,.40),n1)*(uAmb*.9+uSunC*.18);
  // something under it, slow and long, that never comes up
  vec2 sp=vec2(sin(uTime*.07+uIb.w)*.45,cos(uTime*.05+uIb.w*1.7)*.5), q=(vU-sp)/vec2(.22,.5); float sh=smoothstep(1.,.2,length(q))*(.55+.45*sin(uTime*.6+q.y*3.));
  deep*=1.-sh*.75; deep+=vec3(.3,.8,1.)*smoothstep(.12,0.,abs(length(q-vec2(.05,.55))-.06))*sh*.5;
  vec3 c=mix(deep,sky,fr*.8+.12)+uSunC*pow(max(dot(reflect(-uSun,N),V),0.),180.)*1.4;
  // bubbles and old frozen lines
  c+=vec3(.75,.9,1.)*smoothstep(.022,0.,abs(n2-.5))*.10+vec3(.9)*smoothstep(.92,.97,n3)*.08;
  // the cracks: along the way you went, and spreading out from it the more weight it has taken
  float d=99., age=99., st=0.; for(int i=0;i<${NC - 1};i++){ vec4 a=uCr[i],b=uCr[i+1]; if(a.w<0.||b.w<0.) continue; float s=seg(p,a.xy,b.xy); if(s<d){ d=s; age=b.z; st=b.w; } }
  float k=smoothstep(.0,.3,age)*1.; float web=smoothstep(.05,0.,abs(tx(p*.055).r-.5)+abs(tx(p*.13+.7).g-.5)*.35-.025), reach=2.5+st*18.+uIa.w*6.;
  float cr=max(smoothstep(.8,.08,d)*k,web*smoothstep(reach,reach*.25,d)*smoothstep(0.,.25,age)); c=mix(c,vec3(.9,.97,1.)*(uAmb+uSunC*.6)*1.25,cr*.92); c+=vec3(.3,.7,1.)*smoothstep(2.5,0.,d)*k*.12*(1.-cr);
  // broken: dark open water where it gave way, the edges of it in pieces
  float bk=uIb.z; if(bk>0.){ float bd=length(p-uIb.xy)+(n2-.5)*6., br=min(14.,4.+bk*40.); float o=smoothstep(br,br-2.5,bd); float fl=smoothstep(.04,0.,abs(tx(p*.09+.2).r-.5)); c=mix(c,vec3(.01,.03,.05)+sky*.08,o*(1.-fl*.5)); c=mix(c,vec3(.8,.92,1.)*uAmb*1.2,smoothstep(br+4.,br,bd)*smoothstep(br-3.,br,bd)*.6); }
  // the edge of it goes back into snow
  float rim=smoothstep(.80,1.,e+(n1-.5)*.25); c=mix(c,uSandA*(uSunC*.55+uAmb),rim); float al=smoothstep(1.,.92,e+(n1-.5)*.12);
  c=fogged(c,rp,vP.y+30.); gl_FragColor=vec4(c*al,al); }`;
// what each kind is made of, for what flies off it when it is hit. col: a colour or a word for one, k how solid (0 is light), n how many, v how hard, g how fast it falls, z how big
const MAT = { rock: { k: 0.9, n: 22, v: 16, g: 30, z: [0.25, 0.7] }, dust: { k: 0.5, n: 26, v: 10, g: 4, z: [0.8, 1.8] }, glass: { k: 0, n: 30, v: 22, g: 22, z: [0.12, 0.35], lit: 1 }, water: { k: 0.35, n: 30, v: 14, g: 24, z: [0.3, 0.9] },
  fire: { k: 0, n: 26, v: 18, g: -4, z: [0.15, 0.45], lit: 1 }, glow: { k: 0, n: 24, v: 9, g: -1, z: [0.15, 0.4], lit: 1 }, fluff: { k: 0.55, n: 14, v: 7, g: 2, z: [0.4, 0.9] }, feather: { k: 0.55, n: 12, v: 9, g: 3, z: [0.3, 0.7] },
  bone: { k: 0.8, n: 20, v: 15, g: 28, z: [0.25, 0.6] }, earth: { k: 0.85, n: 28, v: 14, g: 30, z: [0.3, 0.9] }, slime: { k: 0.7, n: 16, v: 12, g: 26, z: [0.3, 0.7] }, vapor: { k: 0.35, n: 16, v: 8, g: -1, z: [1, 2.2] }, ice: { k: 0.6, n: 26, v: 14, g: 26, z: [0.2, 0.6] } };
const KIND = { climber: 'rock', whirl: 'feather', twin: 'glass', keeper: 'slime', delver: 'earth', worm: 'earth', turtle: 'water', serpent: 'water', jelly: 'glow', puff: 'fluff', pip: 'fluff', snail: 'glow', crawler: 'fire', ram: 'rock', titan: 'dust', longneck: 'dust', strider: 'dust', grazer: 'dust', moa: 'feather', ray: 'vapor', maw: 'bone', fin: 'glass', holder: 'vapor', ember: 'fire', ice: 'ice',
  spire: 'rock', stone: 'rock', ruin: 'rock', beam: 'fire' };
export class Foes {
  constructor(V, mat, put, pre) {
    this.V = V; this.ev = null; this.q = [0, 0, 0, 0]; this.a = new V3(); this.b = new V3();
    // the worlds that need these bodies ask for them as soon as the world is chosen
    const c0 = V.cast.bind(V); V.cast = (i) => { const l = c0(i), w = WORLDS[i], k = w && WHO[w.name]; if (!k) return l; if (k.maw) l.push('mawBase', 'mawPlate'); if (k.holder) l.push('holder'); if (k.fin) l.push('fin'); if (k.ember) l.push('ember'); return [...new Set(l)]; };
    const v = (value) => ({ value }); { const P = [], I = [], NR = 16, NA = 56; P.push(0, 0, 0); for (let i = 1; i <= NR; i++) for (let j = 0; j < NA; j++) { const a = j / NA * Math.PI * 2, e = i / NR; P.push(Math.cos(a) * e, Math.sin(a) * e, 0); }
      for (let j = 0; j < NA; j++) I.push(0, 1 + j, 1 + (j + 1) % NA); for (let i = 1; i < NR; i++) for (let j = 0; j < NA; j++) { const a = 1 + (i - 1) * NA + j, b = 1 + (i - 1) * NA + (j + 1) % NA; I.push(a, a + NA, b, b, a + NA, b + NA); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
      this.ice = [0, 1].map(() => { const u = { uIce: v(new V4()), uIa: v(new V4(1, 0, 0, 0)), uIb: v(new V4()), uCr: v(Array.from({ length: NC }, () => new V4(0, 0, 0, -1))) }; let m = null; try { m = put(new THREE.Mesh(g, mat(IVS, IFS, { ...pre, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { uOrg: v(new THREE.Vector2()), uCell: v(1.1), ...u })), 2); m.visible = false; m.u = u; } catch { m = null; } return m; }).filter(Boolean); }
  }
  put(...a) { this.V.wild.put(...a); }
  update(st, dt) {
    const V = this.V, p = st.p, c = st.cam; if (!p || !st.items || dt == null) return; const t = p.t || 0; let ni = 0;
    { const U = V.U, sc = U.uSunC.value, am = U.uAmb.value; this.dk = clamp(1 - ((sc.x + sc.y + sc.z) * 0.15 + (am.x + am.y + am.z) * 0.33) / 0.55, 0, 1); } // how dark the world is now: in the dark the things out to get you carry their own light, so you always see them coming
    for (let i = st.cur || 0; i < st.items.length; i++) { const o = st.items[i]; if (o.s > c.s + 1300) break; if (!o.foe || o.s < c.s - 200) continue;
      if (o.t === 'maw') this.maw(o, t, dt, p); else if (o.t === 'holder') this.holder(o, t, dt, p); else if (o.t === 'fin') this.fin(o, t, dt, p); else if (o.t === 'embers') this.embers(o, t, dt, p); else if (o.t === 'ice' && ni < this.ice.length) this.sheet(o, t, this.ice[ni++]); }
    for (let i = ni; i < this.ice.length; i++) this.ice[i].visible = false;
  }
  // ---------- the mouth. Six plates round a pit with an eye in it. Lying open they make a pale star on the ground you can see from a long way off
  maw(o, t, dt, p) {
    const V = this.V, z = o.z, d = Math.hypot(o.x - p.x, o.s - p.s); if (d > 1100) return; const u = mawShut(o, t), w = o.w || 0, T = o.ts != null ? t - o.ts : 9, R0 = MAW.R * z, L = MAW.L * z;
    const dk = this.dk || 0, br = 0.5 + 0.5 * Math.sin(t * 1.3 + o.ph), gl = 0.25 + dk * (0.6 + 0.5 * br) + w * (1.6 + dk * 1.2) * (0.8 + 0.2 * Math.sin(t * 9)) + (T < 0.5 ? 3 * (1 - T * 2) : 0) + (o.caught && T < 2 ? 1.5 : 0) + 0.15 * Math.sin(t * 2.2 + o.ph);
    // the eye at the bottom of the pit turns to follow you as you come over
    { const k = d < 260 ? ss(260, 120, d) : 0, da = Math.atan2(p.x - o.x, p.s - o.s) - Math.PI, an = Math.PI + k * Math.atan2(Math.sin(da), Math.cos(da)), fx = Math.sin(an), fs = Math.cos(an); this.put('mawBase', o.x, o.gy - 0.25 * z, o.s, fx, 0, fs, 0, 1, 0, z, 0, 0, gl, o.ph); }
    if (!o.oa) { o.oa = []; for (let k = 0; k < 6; k++) { const a = o.ph + k * 1.0472, x = o.x + Math.cos(a) * R0, s = o.s + Math.sin(a) * R0, gy = floorAt(x, s) - 0.15, tx = o.x + Math.cos(a) * (R0 + L), ts = o.s + Math.sin(a) * (R0 + L); o.oa.push([x, gy, s, Math.PI - Math.asin(clamp((height(tx, ts) + 0.55 - gy) / L, -0.6, 0.6)), Math.cos(a), Math.sin(a)]); } }
    for (let k = 0; k < 6; k++) { const [x, gy, s, th0, ca, sa] = o.oa[k], tr = o.ts == null ? (w > 0.3 ? Math.sin(t * 37 + k * 2) * 0.03 * w : 0) - Math.max(0, Math.sin(t * 0.9 - k * 1.047 + o.ph)) ** 3 * 0.05 * (1 - w) : 0, th = th0 + (MAW.shut - th0) * u + tr, ix = -ca, is = -sa, cf = Math.cos(th), sf = Math.sin(th);
      this.put('mawPlate', x, gy, s, ix * cf, sf, is * cf, -ix * sf, cf, -is * sf, z, 0, 0, gl * 0.8, o.ph + k); }
    if (!(dt > 0) || d > 520) return; const sand = V.sandCol(1), em = V.U.uEmis.value;
    // the tell: sand runs in over the edge of the pit and light rises off the plates
    if (w > 0.05 && o.ts == null) { const n = Math.floor(dt * 70 * w * V.sand.rate() + R()); for (let i = 0; i < n; i++) { const a = R() * 6.283, rr = R0 * r(0.9, 1.4); V.part(o.x + Math.cos(a) * rr, o.gy + 0.4, o.s + Math.sin(a) * rr, -Math.cos(a) * r(2, 5), r(0.3, 1.5), -Math.sin(a) * r(2, 5), sand, 0.6, r(0.25, 0.6), r(0.5, 1), 4, 0); }
      if (R() < dt * 14 * w) { const a = R() * 6.283, rr = R0 + r(2, L); V.part(o.x + Math.cos(a) * rr, o.gy + 1, o.s + Math.sin(a) * rr, 0, r(2, 5), 0, em, 0, r(0.2, 0.4), r(0.8, 1.4), -1, 0); } }
    if (o.ts != null && T < 0.3 && !o.dust) { o.dust = 1; V.sand.fan(V.sand.room(260), () => { const a = R() * 6.283, rr = R0 + r(0, L * 0.8), v = r(4, 16); V.sand.add(o.x + Math.cos(a) * rr, o.gy + 0.5, o.s + Math.sin(a) * rr, Math.cos(a) * v, r(6, 20), Math.sin(a) * v, sand, 0.11, 1.8); }); }
    if (o.ts == null) o.dust = 0;
  }
  // ---------- the cloud on the rising air
  holder(o, t, dt, p) {
    const V = this.V, z = o.z, d = Math.hypot(o.x - p.x, o.s - p.s); if (d > 1300) return; const h = holdAt(o, t), bob = Math.sin(t * 0.7 + o.ph) * 1.2, rd = h.ready * (1 - h.out);
    const sq = h.out ? -0.18 * h.k : 0.10 - rd * 0.22 + Math.sin(t * 30) * 0.02 * rd, gl = h.out ? 1 + 2.2 * h.k : 0.15 + rd * 1.8 * (0.7 + 0.3 * Math.sin(t * 18)), yw = Math.sin(t * 0.13 + o.ph) * 0.4;
    this.put('holder', o.x, o.y + bob, o.s, Math.sin(yw), 0, -Math.cos(yw), 0, 1, 0, z * (h.out ? 1 + 0.08 * h.k : 1), t, sq, gl, o.ph);
    if (d < 700) this.V.wild.shadow(o.x, o.y, o.s, 9 * z); if (!(dt > 0) || d > 700) return; const wc = this.wc || (this.wc = new V3(0.9, 0.88, 0.95)), em = V.U.uEmis.value, cr = o.cr * 0.8, top = o.y - 4 * z;
    // the tell: while it holds, the air in the column under it sinks. As it lets go, it all goes up at once
    if (!h.out) { const n = Math.floor(dt * 26 * V.sand.rate() + R()); for (let i = 0; i < n; i++) { const a = R() * 6.283, rr = Math.sqrt(R()) * cr, y = r(o.cy + 6, top); V.part(o.cx + Math.cos(a) * rr, y, o.cs + Math.sin(a) * rr, 0, r(-9, -4), 0, wc, 0.25, r(0.8, 1.8), r(1.2, 2.2), 0, 1.2); } }
    else { const n = Math.floor(dt * 120 * h.k * V.sand.rate() + R()); for (let i = 0; i < n; i++) { const a = R() * 6.283, rr = Math.sqrt(R()) * cr, y = r(o.cy + 4, top); V.part(o.cx + Math.cos(a) * rr, y, o.cs + Math.sin(a) * rr, -Math.sin(a) * 6, r(28, 50), Math.cos(a) * 6, wc, 0.3, r(0.6, 1.6), r(0.8, 1.6), 0, 1.5); } }
    if (rd > 0.1 && R() < dt * 30 * rd) { const a = R() * 6.283; V.part(o.x + Math.cos(a) * 4 * z, o.y - 4 * z, o.s + Math.sin(a) * 4 * z, 0, r(-3, -1), 0, em, 0, r(0.2, 0.4), r(0.6, 1), 0, 0); }
  }
  // ---------- the row of glass fins
  fin(o, t, dt, p) {
    const V = this.V, z = o.z, d = Math.hypot(o.x - p.x, o.s - p.s); if (d > 1100) return; const fx = Math.cos(o.a), fs = Math.sin(o.a), q = this.q, wc = this.wc2 || (this.wc2 = new V3(0.62, 0.78, 0.82)), em = this.fc || (this.fc = new V3(0.5, 1.3, 1.2));
    o.up0 = o.up0 || [];
    for (let i = 0; i < FIN.n; i++) { if (o.bk && o.bk[i]) { const kb = (t - o.bk[i]) / 0.9; if (kb < 0 || kb >= 1) continue; finAt(o, i, q); const tl = kb * 0.9 * (i % 2 ? 1 : -1), top = q[1] + finTop(q[3], z) * (1 - kb * 0.4) - kb * kb * 15 * z; // a broken one keels over and sinks, it does not just go
        this.put('fin', q[0], top - 12.6 * z, q[2], fx, 0, fs, -fs * Math.sin(tl), Math.cos(tl), fx * Math.sin(tl), z, 0, 0, 0.3 + 2.4 * (1 - kb), o.ph + i); continue; }
      finAt(o, i, q); const top = q[1] + finTop(q[3], z), was = o.up0[i] ?? q[3]; o.up0[i] = q[3];
      this.put('fin', q[0], top - 12.6 * z, q[2], fx, 0, fs, Math.sin(t * 0.8 + i) * 0.04, 1, 0, z, 0, 0, 0.3 + q[3] * 1.6, o.ph + i);
      // coming up, it throws the sea off both sides of it
      if (dt > 0 && d < 500 && q[3] > was + 0.002 && q[3] > 0.15) { const n = Math.floor(dt * 90 * V.sand.rate() + R()); for (let k = 0; k < n; k++) { const sd = R() < 0.5 ? -1 : 1, al = r(-4, 4) * z; V.part(q[0] + fx * al - fs * sd * 0.8, q[1] + 0.5, q[2] + fs * al + fx * sd * 0.8, -fs * sd * r(3, 9), r(5, 13), fx * sd * r(3, 9), wc, 0.35, r(0.3, 0.8), r(0.6, 1.1), 24, 1); } }
      if (dt > 0 && d < 400 && R() < dt * 3) V.part(q[0], top - 0.3, q[2], 0, r(0.5, 2), 0, em, 0, r(0.2, 0.35), r(0.6, 1.2), 0, 0); }
  }
  // ---------- the embers
  embers(o, t, dt, p) {
    const V = this.V, q = this.q, d0 = Math.hypot(o.x - p.x, o.s - p.s); if (d0 > 1100) return; const fc = this.ec || (this.ec = new V3(2.2, 0.8, 0.25));
    for (const e of o.e) { if (e.gone) continue; emberAt(o, e, t, q); const f = e.f != null ? clamp((t - e.f) / EMB.fuse, 0, 1) : 0, de = Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.s), wm = e.f == null ? ss(EMB.near * e.z * 3.4, EMB.near * e.z * 1.1, de) : 1; // it warms as you come: brighter, swelling with each breath, cracks opening, well before it can flare
      const sc = e.z * (1 + wm * 0.12 * (0.5 + 0.5 * Math.sin(t * 7 + e.ph)) + f * 0.7 + (f > 0 ? Math.sin(t * 60) * 0.06 * f : 0)), gl = 0.7 + 0.4 * Math.sin(t * 3 + e.ph) + wm * (1.2 + 0.8 * Math.sin(t * 7 + e.ph)) + f * 6;
      this.put('ember', q[0], q[1], q[2], Math.sin(e.ph), 0, Math.cos(e.ph), 0, 1, 0, sc, t, -f * 0.25, gl, e.ph);
      if (!(dt > 0) || d0 > 600) continue; if (R() < dt * (1.5 + wm * 10 + f * 70)) { const a = R() * 6.283, v = f ? r(6, 16) : r(0.5, 2); V.part(q[0], q[1], q[2], Math.cos(a) * v, r(1, 4) + (f ? v * 0.4 : 0), Math.sin(a) * v, fc, 0, r(0.15, 0.35), r(0.5, 1.2), -2, 0); } }
  }
  // ---------- the ice
  sheet(o, t, m) {
    const V = this.V, u = m.u, O = V.O; m.visible = true; u.uIce.value.set(o.x, o.s - O, o.A, o.B); u.uIa.value.set(Math.cos(o.a), Math.sin(o.a), 0, o.ss && o.st ? o.ss : 0); u.uIb.value.set(o.bx ?? 0, (o.bs ?? 0) - O, o.br != null ? t - o.br : 0, (o.ph ??= R() * 6.28));
    const C = u.uCr.value, L = o.cr.length; for (let i = 0; i < NC; i++) { const c = o.cr[L - NC + i]; if (c) C[i].set(c[0], c[1] - O, t - c[2], c[3]); else C[i].w = -1; }
  }
  // ---------- what flies when something happens. It answers [shake, blur, camera dip, hit pause]
  fx(n, d, p, chill) {
    const V = this.V; if (!d) return Z; const near = d.x != null ? clamp(1 - Math.hypot(d.x - p.x, d.s - p.s) / 500, 0, 1) : 1, em = V.U.uEmis.value, g = chill ? 0.6 : 1;
    if (n === 'bounce' || n === 'hurt') return this.impact(n, d, p, chill);
    if (n === 'fo_wake') { V.pulse(d.x, d.s, 0.7, 26); return Z; }
    if (n === 'fo_snap') { V.pulse(d.x, d.s, 1.1, 70); const c = V.sandCol(1.05); for (let i = 0; i < 26; i++) { const a = R() * 6.283, v = r(6, 18); V.part(d.x + Math.cos(a) * MAW.R * d.z, d.y + 1, d.s + Math.sin(a) * MAW.R * d.z, Math.cos(a) * v, r(8, 22), Math.sin(a) * v, c, 0.6, r(0.6, 1.4), r(0.8, 1.6), 20, 1.2); } return [0.35 * near, 0, 0, 0]; }
    if (n === 'fo_bite') { this.spray('bone', p, d, 1.6); this.spray('earth', p, d, 1); V.burst(p.x, p.y, p.s, 30, 26, em.clone().multiplyScalar(0.7), 0, 0.5, 0.6, p.vs * 0.9, 10); V.pulse(d.x, d.s, 1.6, 110); return [1.3 * g, 0.7, 12, 0.1 * g]; }
    if (n === 'fo_graze') { const c = d.k === 'ice' ? new V3(0.9, 1.1, 1.3) : d.k === 'ember' ? new V3(2.0, 0.9, 0.3) : d.k === 'fin' ? new V3(0.6, 1.4, 1.3) : em.clone();
      for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; V.part(p.x + Math.cos(a) * 1.6, p.y + Math.sin(a) * 1.6, p.s, Math.cos(a) * 9, Math.sin(a) * 9, p.vs * 0.85, c, 0, r(0.15, 0.3), r(0.4, 0.7), 0, 0); } return [0.12, 0.55, -7, 0]; }
    if (n === 'fo_out') { if (near > 0) V.burst(d.x, d.y - 4, d.s, 50, 26, new V3(0.9, 0.88, 0.95), 0.3, 1.6, 1.4, 0, -2, 1.4); return [0.25 * near * near, 0, 0, 0]; }
    if (n === 'fo_lift') { V.burst(p.x, p.y, p.s, 40, 24, new V3(0.95, 0.92, 1), 0.3, 1.0, 0.7, p.vs * 0.9, -6, 1.2); V.burst(p.x, p.y, p.s, 24, 20, em.clone().multiplyScalar(0.8), 0, 0.4, 0.7, p.vs * 0.9, -4); return [0.45, 0.9, -14, 0.04]; }
    if (n === 'fo_damp') { this.spray('vapor', p, d, 1.4); return [0.55 * g, 0.3, 6, 0.06 * g]; }
    if (n === 'fo_fin') { this.spray('glass', p, d, 1.8); this.spray('water', p, d, 1.2); return [1.1 * g, 0.6, 9, 0.09 * g]; }
    if (n === 'fo_flare') { V.burst(d.x, d.y, d.s, 8, 10, new V3(2.4, 1, 0.3), 0, 0.3, 0.5, 0, -2); return Z; }
    if (n === 'fo_pop') { const k = clamp(1 - (d.d || 0) / 90, 0, 1); V.burst(d.x, d.y, d.s, 40, 26, new V3(2.6, 1.0, 0.3), 0, 0.6, 0.7, 0, -3); V.burst(d.x, d.y, d.s, 10, 9, new V3(0.12, 0.09, 0.09), 0.7, 2.2, 1.6, 0, -4, 1.5); V.burst(d.x, d.y, d.s, 16, 18, new V3(0.9, 0.4, 0.15), 0, 1.5, 0.35, 0, 0, 1);
      if (d.y - height(d.x, d.s) < 30) V.pulse(d.x, d.s, 0.6, 60); return [0.7 * k * g, 0.3 * k, 0, 0]; }
    if (n === 'fo_burn') { this.spray('fire', p, d, 1.6); V.burst(p.x, p.y, p.s, 14, 10, new V3(0.85, 0.85, 0.9), 0.3, 1.2, 0.7, p.vs * 0.9, -6, 1.5); return [1.1 * g, 0.6, 9, 0.08 * g]; }
    if (n === 'fo_crack') { const c = new V3(0.85, 0.92, 1.0), k = d.hard ? 3 : 1; for (let i = 0; i < 4 * k; i++) V.part(d.x + r(-1, 1), height(d.x, d.s) + 0.4, d.s + r(-1, 1), r(-3, 3), r(2, 6) * k * 0.7, r(-3, 3) + p.vs * 0.4, c, 0.6, r(0.1, 0.25), r(0.5, 0.9), 26, 0); return [0.06 * k, 0, d.hard ? 4 : 0, d.hard ? 0.03 : 0]; }
    if (n === 'fo_break') { this.spray('ice', p, d, 2.2); this.spray('water', p, d, 1.4); V.pulse(d.x, d.s, 1.3, 80); return [1.3 * g, 0.5, 12, 0.1 * g]; }
    if (n === 'fo_ice') { for (let i = 0; i < 10; i++) V.part(p.x, p.y - 1, p.s, r(-4, 4), r(1, 4), p.vs * 0.5, new V3(1, 1.1, 1.3), 0, r(0.08, 0.18), r(0.3, 0.6), 0, 0); return Z; }
    return Z;
  }
  // ---------- anything that hits you, or you it. What it is made of comes off it, thrown up and away from where you are looking. A short stop when it lands
  impact(n, d, p, chill) {
    const k = n === 'hurt' ? KIND[d.t] || 'rock' : KIND[d.k] || 'dust', wet = this.V.U.uWet.value.x > 0.5, m = k === 'earth' && (wet || d.sea) ? 'water' : k === 'dust' && wet ? 'water' : k;
    const big = n === 'hurt' ? 1.3 : d.big ? 1.5 : 1; this.spray(m, p, d, big); const g = chill ? 0.6 : 1;
    if (n === 'hurt') return [0, 0, 0, 0.085 * g]; return [0, 0, 0, (d.side ? 0.04 : d.big ? 0.05 : 0.03) * g];
  }
  spray(m, p, d, big = 1) { // pieces of something, thrown from where it was hit. They go out and on ahead of you, never back at the camera
    const V = this.V, M = MAT[m] || MAT.dust, em = V.U.uEmis.value, bx = d.bx ?? d.x ?? p.x, bs = d.bs ?? d.s ?? p.s, x0 = (p.x + bx) / 2, s0 = (p.s + bs) / 2, y0 = p.y - 0.5;
    let c; if (m === 'rock' || m === 'earth') c = V.sandCol(m === 'rock' ? 0.7 : 0.85); else if (m === 'dust') c = V.sandCol(1.1); else if (m === 'water') c = this.wc3 || (this.wc3 = new V3(0.62, 0.76, 0.82)); else if (m === 'glass') c = new V3(0.7, 1.5, 1.45); else if (m === 'fire') c = new V3(2.4, 0.9, 0.25);
    else if (m === 'glow') c = em.clone().multiplyScalar(0.9); else if (m === 'bone') c = new V3(0.9, 0.85, 0.74); else if (m === 'slime') c = new V3(0.35, 0.6, 0.45); else if (m === 'ice') c = new V3(0.85, 0.93, 1.05); else c = new V3(0.95, 0.93, 0.9);
    if (m === 'glass' && d.k === 'twin') c = new V3(1.6, 1.25, 0.35);
    const n = Math.round(M.n * big * (0.5 + 0.5 * V.sand.rate())), dx = p.x - bx, ds = p.s - bs, l = Math.hypot(dx, ds) || 1;
    for (let i = 0; i < n; i++) { const a = R() * 6.283, v = M.v * r(0.4, 1.1) * big, out = r(0.3, 1); V.part(x0 + r(-0.8, 0.8), y0 + r(-0.5, 0.8), s0 + r(-0.8, 0.8), (dx / l * out + Math.cos(a) * 0.7) * v, r(0.3, 1.1) * v * 0.8, Math.abs(ds / l * out + Math.sin(a) * 0.5) * v * 0.6 + p.vs * r(0.8, 1.0), c, M.k, r(M.z[0], M.z[1]) * (m === 'dust' || m === 'vapor' ? big : 1), r(0.35, 0.8) * (m === 'vapor' || m === 'dust' ? 1.4 : 1), M.g, m === 'vapor' || m === 'dust' ? 1.4 : 0); }
    if (M.lit) for (let i = 0; i < 4 * big; i++) V.part(x0, y0, s0, r(-6, 6), r(2, 8), p.vs * 0.9, c, 0, r(0.4, 0.7), r(0.15, 0.3), 0, 0);
    if (m === 'rock' || m === 'bone' || m === 'earth' || m === 'ice') V.sand.fan(14 * big, () => V.sand.add(x0, y0, s0, r(-6, 6), r(2, 10), p.vs * r(0.8, 1.0), c, 0.07, 0.9));
  }
}
const Z = [0, 0, 0, 0];
