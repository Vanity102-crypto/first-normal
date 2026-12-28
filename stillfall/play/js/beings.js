// The beings from Callum's drawings, in the world: their bones, how they breathe and look at you, and what they do to the air and the sound round them.
// Where they are is in being.js, their bodies in egel.js and sleeper.js, what they are made of in beingkit.js. A body is built in a worker, well before you get there.
import * as THREE from './three.module.js';
import { NB, geometry, beingVS, beingFS, clamp, ss } from './beingkit.js';
import { height } from './terrain.js';
import { WORLDS } from './worlds.js';
import { EGEL, ORDERS, SK, DOZ, deck } from './being.js';
import { puffVS, puffFS, PRE } from './rarekit.js';
import { LIFT } from './soundmix.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, ex = (dt, r) => 1 - Math.exp(-dt * r), X1 = new V3(1, 0, 0), Y1 = new V3(0, 1, 0), Z1 = new V3(0, 0, 1), _q = new Q4(), _r = new Q4(), _a = new V3(), _m = new M4(), one = new V3(1, 1, 1);
// an old eye: nearly black and wet, a wide worn iris that darkens to its edge, a soft pupil, a pale ring that age has left, all of it in the shadow of the lid. The light in it is very low
const OLDEYE = `vec3 e=normalize(vT.xyz); float th=acos(clamp(-e.z,-1.,1.)), A=atan(e.y,e.x)*.1591549, fib=smoothstep(.22,.78,tx(vec2(A*6.,th*.7)).r*.55+tx(vec2(A*17.,th*1.1)).g*.45), pu=.27+.10*(tx(vec2(A*3.,.2)).r-.5)-.03*uLook, ir=.82+.08*(tx(vec2(A*4.,.6)).g-.5);
    float iri=smoothstep(ir+.07,ir-.07,th), pup=smoothstep(pu+.05,pu-.03,th), lid=mix(.09,1.,smoothstep(.40,-.32,e.y)), vn=smoothstep(.60,.70,tx(vec2(A*8.,th*.8)+.3).r); vec3 ic=uEyeC*(.20+.80*fib)*mix(1.,.30,smoothstep(pu+.05,ir,th))+uEyeC*.42*fib*exp(-pow((th-pu*1.7)/.07,2.));
    al=mix(vec3(.040,.030,.028)+vec3(.045,.008,.004)*vn,ic,iri)+vec3(.040,.044,.048)*exp(-pow((th-ir)/.05,2.)); al=mix(al,vec3(.0015),pup); al*=lid*mix(.3,1.,ao); ao*=lid;
    em=uEyeC*uGlowC*(1.-pup)*iri*fib*smoothstep(ir+.05,pu,th)*.42*uLook*lid+(uAmb*.9+uHor*.5)*pow(max(dot(N,normalize(V+normalize(vec3(-.45,.75,.2)))),0.),420.)*.8; sp=.75; sh=240.; `;
const SET = {
  egel: { fs: { eye: OLDEYE, own: `if((kd<.5||kd>3.5&&kd<4.5)&&vL.y>66.){ // the hood's shadow: it lies across his brow and down both sides of his face, and pools round the eyes
    float in_=smoothstep(-24.,-20.,vL.z); vec2 q=vec2(vL.x/23.5,(vL.y-84.)/15.), k=vec2((abs(vL.x)-10.4)/8.4,(vL.y-86.8)/7.2); float s=max(smoothstep(-.35,.80,q.y),smoothstep(.50,1.,length(q))*.9); s=mix(1.,.17,s)*mix(.34,1.,smoothstep(.62,1.15,length(k))); s=mix(1.,s,in_); al*=s; ao*=mix(1.,s,.75); if(kd>3.5) al*=.62; }` }, eye: [0.40, 0.33, 0.17], glow: [1.0, 0.9, 0.6], snow: 0.74, sway: [1.3, 55, -30, 0.35], x: [0, 0, 1, 0] },
  dozer: { fs: { eye: OLDEYE, own: `if(kd>7.5&&vL.y<33.3&&vL.z<-1.&&length(vec2(vL.x/11.7,(vL.y-32.)/6.7))<1.){ // dark where the lid hangs over the face, and black down in the sockets
    float d=min(length(vL.xy-vec2(4.6,32.2)),length(vL.xy-vec2(-3.6,32.4))), s=mix(.05,1.,smoothstep(2.75,3.05,d))*mix(.55,1.,smoothstep(2.9,5.2,d))*mix(.45,1.,smoothstep(33.2,30.6,vL.y)); al*=s; ao*=mix(1.,s,.8); }` }, eye: [0.60, 0.30, 0.11], glow: [1.5, 0.9, 0.5], snow: 0, sway: [0, 0, 1, 0], x: [0, 0, 1, 0] },
  sleeper: { eye: [0.8, 0.8, 0.7], glow: [1, 0.9, 0.7], snow: 0, sway: [0, 0, 1, 0], x: [0, 0, 1, 0] }
};
class Being {
  constructor(V, k, J, PAR) { this.V = V; this.k = k; this.J = J.map((p) => new V3(...p)); this.PAR = PAR; this.P = J.map((p) => new V3(...p)); this.Q = J.map(() => new Q4()); this.M = Array.from({ length: NB }, () => new M4()); const S = SET[k], v = (value) => ({ value });
    this.u = { uB: v(this.M), uK: v(1), uGy: v(0), uLook: v(0), uSnow: v(S.snow), uWetK: v(0), uX: v(new THREE.Vector4(...S.x)), uSway: v(new THREE.Vector4(...S.sway)), uEyeC: v(new V3(...S.eye)), uGlowC: v(new V3(...S.glow)), uPLt: v([new THREE.Vector4(), new THREE.Vector4()]), uPLc: v([new V3(), new V3()]) };
    this.mat = V.mat(beingVS, beingFS(S.fs), { side: THREE.DoubleSide }, this.u); this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.mesh.visible = false; this.mesh.castShadow = true; this.ready = false; V.scene.add(this.mesh); }
  async make() { if (this.asked) return this.asked; return (this.asked = new Promise((y) => { const got = (o) => { this.mesh.geometry = geometry(o); this.ready = true; try { this.V.precompile(this.mist ? [this.mesh, this.mist] : [this.mesh]).then(() => { this.V.meet(this.mesh); this.V.shade?.early([this.mesh]); }); } catch { /* it is met later */ } y(); }, here = () => import('./beingmade.js').then((m) => got(m.MADE[this.k]()));
    try { const w = new Worker(new URL('./beingworker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => { got(data); w.terminate(); }; w.onerror = () => { w.terminate(); here(); }; w.postMessage(this.k); } catch { here(); } })); }
  // a joint, turned this much from how it was drawn
  fk(i, q) { const p = this.PAR[i]; this.Q[i].copy(this.Q[p]).multiply(q); this.P[i].copy(this.J[i]).sub(this.J[p]).applyQuaternion(this.Q[p]).add(this.P[p]); }
  bones() { for (let i = 0; i < this.J.length; i++) this.M[i].compose(this.P[i], this.Q[i], one).multiply(_m.makeTranslation(-this.J[i].x, -this.J[i].y, -this.J[i].z)); }
}
const eul = (x, y, z) => new Q4().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
export class Beings {
  constructor(V) { this.V = V; this.L = {}; this.quiet = 0; this.snd = null; }
  // built ahead, while you are still in the world before
  early(w) { for (const k of ORDERS[WORLDS[w]?.name] || []) this.get(k).then((b) => b.make()); }
  async get(k) { if (this.L[k]) return this.L[k]; const m = await (k === 'egel' ? import('./egel.js') : k === 'dozer' ? import('./dozer.js') : import('./sleeper.js')); return this.L[k] || (this.L[k] = new { egel: Egel, dozer: Dozer, sleeper: Sleeper }[k](this.V, k, m)); }
  update(st, dt) {
    const on = new Set(); let q = 0; deck.L.length = 0; const c = st.cam;
    for (const o of st.items || []) { if (o.t !== 'being') continue; if (o.k === 'sleeper') deck.L.push(o); const b = this.L[o.k]; if (!b) { if (!this['w_' + o.k]) { this['w_' + o.k] = 1; this.get(o.k).then((x) => x.make()); } continue; } if (!b.asked) b.make(); if (!b.ready || o.s - c.s > 7500 || o.s - c.s < -1400) continue; on.add(o.k); q = Math.max(q, b.pose(o, st, dt) || 0); }
    for (const k in this.L) { const q = this.L[k]; q.mesh.visible = on.has(k); if (q.mist) q.mist.visible = q.mesh.visible; }
    this.quiet += (q - this.quiet) * ex(dt, q > this.quiet ? 0.9 : 0.7); if (this.quiet < 0.002) this.quiet = 0; this.V.alive.still = this.quiet; this.hush(); }
  // where he stands, everything goes quiet but him
  hush() { const S = this.snd; if (!S?.a || !S.master) return; if (Math.abs(this.quiet - (this.qw || 0)) < 0.004 && (this.quiet > 0 || !this.qw)) return; this.qw = this.quiet; S.master.gain.setTargetAtTime(LIFT * (1 - 0.965 * this.quiet), S.a.currentTime, 0.08); }
  // what they do that you hear, once each time you come by
  tell(st, o, k, n) { if (o[k]) return; o[k] = 2; if (st.hide || st.p?.dead) return; try { this.snd?.wrap('b_' + n, null, () => this.fx(n, o)); } catch { /* no sound */ } }
  fx(n, d) { const S = this.snd; if (!S?.a || S.a.state !== 'running') return; const t = S.a.currentTime + 0.02; if (!this.out) { this.out = S.a.createGain(); this.out.gain.value = 0.55; this.out.connect(S.cmp || S.a.destination); } const to = [this.out];
    if (n === 'be_egel') { S.breath(t, 0.16, 90, 240, 4.5, 0.6, 0.8, to); const k = S.osc('sine', 41, t, 1.6, 6, 0.22, to); k.frequency.linearRampToValueAtTime(36, t + 5); }
    else if (n === 'be_shh') { S.breath(t + 0.2, 0.30, 2600, 5200, 2.6, 0.28, 0.5, to); S.breath(t + 0.2, 0.10, 6200, 7800, 2.4, 0.3, 0.9, to); for (const [w, v] of [[3.4, 0.24], [3.75, 0.15], [5.5, 0.2], [5.85, 0.12], [7.8, 0.14], [8.15, 0.09]]) S.osc('sine', 44, t + w, 0.02, 0.5, v, to); } // and then only a heart, slowly
    else if (n === 'be_breath') { S.breath(t, 0.26, 70, 210, 4.2, 0.55, 0.9); S.breath(t + 4.4, 0.20, 200, 80, 4.2, 0.35, 0.9); const k = S.osc('sine', 49, t, 1.4, 4.6, 0.10, [S.fx, S.rev]); k.frequency.linearRampToValueAtTime(43, t + 4); }
    else if (n === 'be_wake') { S.breath(t, 0.22, 60, 170, 2.6, 0.4, 1.2); const k = S.osc('triangle', 58, t, 0.5, 2.8, 0.09, [S.fx, S.rev]); k.frequency.linearRampToValueAtTime(82, t + 1.2); k.frequency.linearRampToValueAtTime(66, t + 2.6); for (let i = 0; i < 12; i++) S.hit(t + Math.random() * 1.6, 0.03, 300 + Math.random() * 900, 2, 0.12); }
    else if (n === 'be_thru') { S.deep(t, 0.3, 50, 78, 1.4, 0.1); S.glow(t, [0, 4, 9], 0.035, 2.6, 0.1, 0.08); }
    else if (n === 'be_ride') { S.glow(t, [0, 4, 7, 11, 14], 0.05, 4, 0.1, 0.12); S.breath(t, 0.2, 400, 1400, 2.4, 0.2, 0.5); } }
}
// ---------- Egel. He has seen you long before you see him. As you come the hand rises out of the cloak to his lips, and his eyes go with you as you pass
const NMIST = 20;
class Egel extends Being {
  // mist that hangs about him: low round the cloak, thin across his chest, and some behind him so the hood stands out against it
  fogs() { const V = this.V, q = new THREE.PlaneGeometry(2, 2), g = this.mg = new THREE.InstancedBufferGeometry(), at = (k, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(NMIST * s), s).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; g.setAttribute('position', q.attributes.position); g.setIndex(q.index); g.instanceCount = NMIST; this.mP = at('iP', 4); this.mC = at('iC', 4); const R = at('iR', 1); this.mL = Array.from({ length: NMIST }, (_, i) => { R.setX(i, (i * 0.618) % 1); return i < 5 ? { a: 2.2 + i * 0.45, d: 250, h: 150 + i * 32, r: 120, k: 0.42 } : i < 15 ? { a: (i - 10) * 0.30, d: 235, h: 26 + (i * 37) % 60, r: 88 + (i * 23) % 44, k: 0.62 } : { a: (i - 17) * 0.34, d: 200, h: 135 + (i * 29) % 70, r: 74, k: 0.26 }; });
    const m = this.mist = new THREE.Mesh(g, V.mat(puffVS, puffFS.replace('a=th*vC.w;', 'a=th*vC.w*smoothstep(1.,.6,r);'), PRE)); m.frustumCulled = false; m.renderOrder = 12; m.visible = false; V.scene.add(m); return m; }
  drift(o, yaw) { const V = this.V, c = V.cam.position, L = this.mL.map((q, i) => { const a = yaw + q.a + 0.16 * Math.sin(this.T * 0.045 + i * 2.1), x = o.x - Math.sin(a) * q.d, z = -(o.s - V.O) - Math.cos(a) * q.d, y = this.gy + q.h + 7 * Math.sin(this.T * 0.11 + i * 1.7); return [x, y, z, q.r * (1 + 0.08 * Math.sin(this.T * 0.09 + i)), q.k * ss(110, 330, Math.hypot(x - c.x, y - c.y, z - c.z)), Math.hypot(x - c.x, z - c.z)]; }).sort((a, b) => b[5] - a[5]); L.forEach((q, i) => { this.mP.setXYZW(i, q[0], q[1], q[2], q[3]); this.mC.setXYZW(i, 0.62, 0.68, 0.80, q[4]); }); this.mP.needsUpdate = this.mC.needsUpdate = true; this.mist.visible = true; }
  constructor(V, k, m) { super(V, k, m.EJ, [0, 0, 1, 2, 2, 2, 2, 2, 2, 1, 9]); this.b = m.EB; this.hy = this.hp = this.ey = this.ep = 0; this.arm = 0; this.T = 0; this.bl = 0; this.bt = 3; this.ear = [0, 0]; this.fogs(); }
  pose(o, st, dt) {
    const V = this.V, p = st.p, K = EGEL.K, b = this.b, ds = o.s - p.s, dist = Math.hypot(ds, o.x - p.x); this.T += dt; const T = this.T; if (this.o !== o) { this.o = o; this.arm = 0; this.hy = this.hp = 0; this.gy = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => height(o.x + Math.cos(i * 0.785) * 170, o.s + Math.sin(i * 0.785) * 170)), height(o.x, o.s)); }
    const N = V.beings; if (N) { if (ds < 1750 && ds > 1200) N.tell(st, o, 'felt', 'be_egel'); if (ds < 1050 && ds > 0) N.tell(st, o, 'shh', 'be_shh'); }
    const want = ds < 1900 ? 1 : 0; this.arm = clamp(this.arm + dt * (want ? 0.30 : -0.2), 0, 1); if (st.beArm != null) this.arm = st.beArm; const a = this.arm, A = a * a * a * (a * (a * 6 - 15) + 10);
    // he faces back down the path, to where you come from
    const tx = -o.sd * (EGEL.off - 40), yaw = Math.atan2(-tx, -900); const m = this.mesh; m.position.set(o.x, this.gy + EGEL.base * K, -(o.s - V.O)); m.rotation.set(0, yaw, 0); m.scale.setScalar(K); m.updateMatrixWorld(); this.u.uK.value = K; this.u.uGy.value = this.gy;
    const see = ss(3600, 1900, dist), br = Math.sin(T * 0.62), dl = _a.set(p.x - o.x, p.y - (m.position.y + 86 * K), -(p.s - o.s)).applyQuaternion(_q.setFromAxisAngle(Y1, -yaw)).normalize(), wy = Math.atan2(-dl.x, -dl.z), wp = Math.asin(dl.y), lim = clamp(wy, -1.5, 1.5);
    const idle = Math.sin(T * 0.17) * 0.12; this.hy += (clamp(lim * 0.62, -0.62, 0.62) * see + idle * (1 - see) - this.hy) * ex(dt, 0.75); this.hp += (clamp(wp * 0.55, -0.20, 0.12) * see - 0.05 - this.hp) * ex(dt, 0.6);
    this.ey += (clamp(lim - this.hy, -0.62, 0.62) * see - this.ey) * ex(dt, 3.2); this.ep += (clamp(wp - this.hp, -0.40, 0.18) * see - this.ep) * ex(dt, 3.2);
    this.bt -= dt; if (this.bt < 0) { this.bt = 5 + Math.random() * 5; this.bT = 0; } if (this.bT != null) { this.bT += dt; const u = this.bT / 1.5; this.bl = u < 0.4 ? ss(0, 0.4, u) : u < 1 ? 1 - ss(0.45, 1, u) : 0; if (u >= 1) this.bT = null; }
    this.Q[0].identity(); this.P[0].copy(this.J[0]); this.fk(b.chest, eul(0.012 * br, 0, 0)); this.P[b.chest].y += 0.35 * br; this.fk(b.head, eul(this.hp - 0.012 * br, this.hy, 0.03 * Math.sin(T * 0.21)));
    for (const [e, l] of [[b.eyeL, b.lidL], [b.eyeR, b.lidR]]) { this.fk(e, eul(this.ep, this.ey, 0)); this.fk(l, eul(clamp(this.ep * 0.7, -0.3, 0.12) + 0.10 * (1 - A) * see - 0.13 - 0.62 * this.bl, 0, 0)); }
    [[b.earL, 1], [b.earR, -1]].forEach(([e, d], i) => { this.ear[i] += ((Math.sin(T * 0.9 + i * 2.6) > 0.93 ? 0.10 : 0) - this.ear[i]) * ex(dt, 5); this.fk(e, eul(-0.05 * Math.sin(T * 0.4 + i) + this.ear[i], d * (0.10 * see + this.ear[i]), d * (0.05 * br * 0.4 - 0.10 * (1 - see)))); });
    const dn = 1 - A; this.fk(b.fore, eul(0.35 * dn, 0.5 * dn, -1.55 * dn)); this.fk(b.hand, eul(0.55 * dn, 0, 0.5 * dn)); if (A > 0.9) { const k = (A - 0.9) * 10; this.P[b.hand].x += Math.sin(this.hy) * 3 * k; } this.bones(); this.u.uLook.value = see * 0.55; this.u.uPLt.value[0].w = 0; m.visible = true; this.drift(o, yaw);
    return ss(1500, 700, Math.abs(ds)) * ss(0.35, 1, a + (ds < 0 ? 1 : 0)) * (st.live === false ? 0 : 1); }
}
// ---------- the Sleeper. It breathes, very slowly. It never wakes, but it knows you are there: the light behind its shut eye comes up, and it lifts its head to let you by
class Sleeper extends Being {
  constructor(V, k, m) { super(V, k, m.SJ, [0, 0, 1]); this.b = m.SB; this.T = 0; this.near = 0; this.g0 = this.u.uGlowC.value.clone(); }
  pose(o, st, dt) { const V = this.V, m = this.mesh; this.T += dt; const N = V.beings, ds = o.s - st.p.s; this.near += ((ds < 760 && ds > -160 ? 1 : 0) - this.near) * ex(dt, 0.9); const nr = this.near; this.u.uGlowC.value.copy(this.g0).multiplyScalar(0.7 + 0.35 * Math.sin(this.T * 0.7) + 6.5 * nr); if (N) { if (ds < 900 && ds > 0) N.tell(st, o, 'felt', 'be_breath'); if (o.rode === 1) { o.rode = 0; N.tell(st, o, 'rode', 'be_ride'); } } const br = Math.sin(this.T * 0.7), in_ = Math.sin(this.T * 0.7 - 0.5); m.position.set(o.x, o.y, -(o.s - V.O)); m.scale.setScalar(SK); m.updateMatrixWorld(); this.u.uGy.value = o.y; this.u.uK.value = SK; this.Q[0].identity(); this.P[0].copy(this.J[0]); this.fk(1, eul(0.004 * br, 0.05 * nr, 0.012 * br - 0.10 * nr)); this.fk(2, eul(0, 0, 0.014 * in_)); this.bones(); m.visible = true;
    // its breath, out of the nostrils and along the ground
    if (dt > 0 && in_ < -0.2 && V.alive.puff && Math.random() < dt * 5) { const g = height(o.x - 120, o.s - 120); V.alive.puff(o.x - 110 + Math.random() * 30, g + 14, o.s - 115, 26, 0.45, 4, 8, 3, -18, 8, 0); } return 0; }
}
// ---------- the Dozer. It nods. When you are close the long lid grinds up, two eyes find you, and when you have gone through they sink shut again
const LIDS = -1; // which way round x brings the lid down
class Dozer extends Being {
  constructor(V, k, m) { super(V, k, m.DJ, [0, 0, 1, 1, 1, 1]); this.b = m.DB; this.T = 0; this.op = 0; this.ey = this.ep = 0; this.nod = 0; }
  pose(o, st, dt) {
    const V = this.V, p = st.p, K = DOZ.K, m = this.mesh, b = this.b, ds = o.s - p.s, N = V.beings; this.T += dt; if (this.o !== o) { this.o = o; this.op = 0; } const want = ds < 620 && ds > -260 ? 1 : 0; if (N) { if (want && ds > 100) N.tell(st, o, 'felt', 'be_wake'); if (o.thru === 1) { o.thru = 3; N.tell(st, o, 'gone', 'be_thru'); } }
    this.op += (want - this.op) * ex(dt, want ? 1.7 : 0.8); const A = st.beArm ?? this.op, sl = 1 - A, nod = Math.sin(this.T * 0.8), jolt = Math.max(0, Math.sin(this.T * 0.23)) ** 8;
    m.position.set(o.x, o.y + 6 * K, -(o.s - V.O)); m.rotation.set(0, Math.PI, 0); m.scale.setScalar(K); m.updateMatrixWorld(); this.u.uK.value = K; this.u.uGy.value = o.y;
    const e = _a.set(o.x, m.position.y + 32 * K, m.position.z), dx = -(p.x - e.x), dy = p.y - e.y, dz = Math.max(30, Math.abs(ds)) * 0.8 + 20; this.ey += (clamp(Math.atan2(-dx, dz), -0.5, 0.5) * A - this.ey) * ex(dt, 4); this.ep += (clamp(Math.atan2(dy, dz), -0.42, 0.3) * A + 0.25 * sl - this.ep) * ex(dt, 4);
    this.Q[0].identity(); this.P[0].copy(this.J[0]); this.fk(b.head, eul(-0.035 * sl * (1 + 0.5 * nod) - 0.02 * jolt * sl, 0, 0.012 * nod * sl)); this.P[b.head].y += 0.55 * A + 0.10 * nod * sl;
    this.fk(b.lid, eul((0.72 * sl + (0.13 + 0.02 * nod) * A) * LIDS, 0, 0.02 * sl)); this.fk(b.low, eul(0, 0, 0)); this.fk(b.eyeL, eul(this.ep, this.ey, 0)); this.fk(b.eyeR, eul(this.ep, this.ey, 0)); this.bones(); this.u.uLook.value = A;
    // sand shaken loose from the lintel as it lifts
    if (dt > 0 && A > 0.05 && A < 0.8 && V.part && !st.hide) for (let i = 0; i < 3; i++) V.part(o.x + (Math.random() - 0.5) * 95, m.position.y + 22.5 * K, o.s + (Math.random() - 0.5) * 30, 0, -4 - Math.random() * 8, 0, V.sandCol(0.9), 0.6, 0.8 + Math.random() * 1.6, 1.6 + Math.random(), 22, 1.5);
    m.visible = true; return 0; }
}
