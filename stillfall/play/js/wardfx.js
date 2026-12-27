// What the wolf of Cinder does to the world round him (warden.js draws him, wolfbody.js moves him).
// The furnace in his chest lights the ground under him. Heat shimmers off him, and off a mouth that is about to breathe. Embers rise off his seams.
// Every paw that comes down throws up dust and cinders. Each ring you break, the whole of Cinder answers: the lava flares and the sky burns,
// and it stays redder after, a little more for every ring.
import * as THREE from './three.module.js';
import { HEAD } from './shaders.js';
import { height } from './terrain.js';
import { K } from './wolf.js'; const Z = K / 2;
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + (b - a) * Math.random();

// light on the ground: a sheet laid over the land under him, added on top. uG: x, z, radius, how bright. uC its colour
const GVS = `${HEAD}uniform vec4 uG; varying vec2 vU; varying vec3 vP; void main(){ vU=position.xy; float x=uG.x+vU.x*uG.z, z=uG.y+vU.y*uG.z; float g=land(vec2(x,-z)).x; float D=distance(vec3(x,g,z),cameraPosition); vP=vec3(x,g+1.2+clamp((D-60.)*.02,0.,14.),z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const GFS = `${HEAD}uniform vec4 uG; uniform vec3 uC; varying vec2 vU; varying vec3 vP; void main(){ float r=length(vU); if(r>1.) discard; float n=tx(vP.xz*.006+vec2(uTime*.02,-uTime*.03)).r*.6+tx(vP.xz*.017-vec2(uTime*.05,0.)).g*.4, a=(exp(-r*r*4.5)*.9+exp(-r*r*18.)*.8)*(.65+.55*n)*uG.w; float D=length(vP-cameraPosition); gl_FragColor=vec4(uC*a*exp(-pow(D*uFog,1.35)*.8),0.); }`;
// a glow laid over the ground, for anything that lights the land under it. Set u.uG (x, z, radius, how bright) and u.uC (colour)
export function groundGlow(V, add) { const n = 28, P = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P.push(i / n * 2 - 1, j / n * 2 - 1, 0); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const u = { uG: { value: new THREE.Vector4() }, uC: { value: new V3() } }, m = new THREE.Mesh(g, V.mat(GVS, GFS, { ...add, side: THREE.DoubleSide }, u)); m.frustumCulled = false; m.renderOrder = 11; m.visible = false; V.scene.add(m); return { m, u }; }

// cooled rock laid over the land: dark, plated, its edge broken and still hot. uC2: x, z, radius, how far it has spread
const CKV = `${HEAD}uniform vec4 uC2; varying vec2 vU; varying vec3 vP,vN; void main(){ vU=position.xy; float x=uC2.x+vU.x*uC2.z, z=uC2.y+vU.y*uC2.z; vec4 g=land(vec2(x,-z)); float D=distance(vec3(x,g.x,z),cameraPosition); vN=normalize(vec3(-g.y,1.,g.z)); vP=vec3(x,g.x+.7+clamp((D-60.)*.012,0.,16.),z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const CKF = `${HEAD}uniform vec4 uC2; varying vec2 vU; varying vec3 vP,vN; void main(){ float n=tx(vP.xz*.0045).r*.6+tx(vP.xz*.013).g*.4, m=tx(mat2(.8,.6,-.6,.8)*vP.xz*.0113+n*.06).b*.6+tx(mat2(.28,.96,-.96,.28)*vP.xz*.029).r*.4, r=length(vU)+(n-.5)*.75, a=smoothstep(uC2.w,uC2.w-.10,r)*smoothstep(1.,.93,length(vU)); if(a<.004) discard;
  float rd=abs(tx(mat2(.6,.8,-.8,.6)*vP.xz*.0067+m*.05).g-.5), ck=smoothstep(.02,.004,rd)*smoothstep(uC2.w-.7,uC2.w-.05,r); vec3 V=normalize(cameraPosition-vP), N=normalize(vN+vec3(n-.5,0.,m-.5)*.9), Lk=normalize(vec3(-.55,.72,.42));
  vec3 al=vec3(.030,.025,.027)*(.55+.9*m), c=vec3(.120,.026,.017)*(.35+1.1*m)*(.35+.9*max(dot(N,Lk),0.))+al*.4; c+=vec3(2.,.36,.04)*ck*.8+vec3(2.2,.5,.06)*smoothstep(uC2.w-.16,uC2.w-.02,r)*(.4+.6*n);
  gl_FragColor=vec4(fogged(c,(vP-cameraPosition)*.3,vP.y+160.)*a,a); }`;
function crust(V) { const n = 90, P = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P.push(i / n * 2 - 1, j / n * 2 - 1, 0); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const u = { uC2: { value: new THREE.Vector4() } }, m = new THREE.Mesh(g, V.mat(CKV, CKF, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, u)); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; V.scene.add(m); return { m, u }; }

export class WolfFx {
  constructor(V, w, rig, add) { this.V = V; this.w = w; this.rig = rig; { const G = groundGlow(V, add); this.gw = G.m; this.gu = G.u; } this.t3 = new V3(); this.t4 = new V3(); this.emb = 0; this.hz = V.P?.fin?.uniforms?.uHz?.value || null; this.hits = 0; this.flare = 0; this.red = 0; this.gloom = 0; this.vq = []; { const G = crust(V); this.cm = G.m; this.cu = G.u; } this.ck = 0; this.cx = null; }
  hide() { this.gw.visible = this.cm.visible = false; if (this.hz) this.hz.w = 0; }
  z(s) { return -(s - this.V.O); }
  // a paw down: dust out along the ground, cinders up, more the harder it came down
  step(x, g, s, f) { const V = this.V, n = Math.round(14 + 34 * Math.min(2, f)), r0 = 13 * K; for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), v = rnd(40, 130) * (0.6 + 0.4 * f); V.part(x + Math.cos(a) * r0, g + 6, s + Math.sin(a) * r0, Math.cos(a) * v, rnd(10, 46) * f, Math.sin(a) * v, new V3(0.07, 0.024, 0.017), 0.5, rnd(34, 66), rnd(2, 4), -4, 16); }
    for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), q = r0 * rnd(0.7, 1.3); V.part(x + Math.cos(a) * q, g + 2, s + Math.sin(a) * q, Math.cos(a) * rnd(10, 60), rnd(60, 190) * (0.5 + 0.5 * f), Math.sin(a) * rnd(10, 60), new V3(2.3, 0.62, 0.08), 0, rnd(6, 14), rnd(1, 2.2), 110); } V.pulse(x, s, 1 + 0.8 * f, 240); }
  // his roar opens the ground: fountains of lava go up to either side of him, one after another
  roar(d) { for (let i = 0; i < 6; i++) this.vq.push({ t: 0.3 + i * 0.22, x: d.x + (i % 2 ? 1 : -1) * (520 + 150 * i), s: d.s - rnd(100, 700), k: 3.4 - i * 0.2 }); }
  // and once he is hurt they never quite stop, off to the sides, out of your way
  vents(dt, w, L, p) { const V = this.V; if (!(dt > 0)) return; if (w.st === 'fight' && w.stage > 0) { this.vt = (this.vt ?? 1) - dt; if (this.vt <= 0) { this.vt = rnd(1.1, 2.6) / w.stage; const sd = Math.random() < 0.5 ? -1 : 1; this.vq.push({ t: 0, x: p.x + sd * rnd(170, 520), s: p.s + rnd(260, 1100), k: rnd(0.6, 1.2) }); } }
    for (const o of this.vq) { o.t -= dt; if (o.t > 0) continue; if (!o.g) { o.g = height(o.x, o.s); V.pulse(o.x, o.s, 0.9 * o.k, 120); w.ev?.('wd_vent', { x: o.x, y: o.g, s: o.s }); } const u = -o.t, e = Math.max(0, 1 - u / 1.3); if (e <= 0) { o.dead = 1; continue; } L.push([o.x, o.g + 30 * o.k, this.z(o.s), 110 * o.k, 0.7 * e, 0.16 * e, 0.02, 0]);
      for (let i = 0; i < 7; i++) V.part(o.x + rnd(-6, 6), o.g + 2, o.s + rnd(-6, 6), rnd(-22, 22), rnd(90, 210) * o.k * (0.4 + 0.6 * e), rnd(-22, 22), i % 4 ? new V3(2.4, 0.66, 0.08) : new V3(0.05, 0.014, 0.01), i % 4 ? 0 : 0.55, i % 4 ? rnd(4, 9) : rnd(9, 16), rnd(1.1, 2.0), i % 4 ? 130 : 20, i % 4 ? 0 : 8); }
    this.vq = this.vq.filter((o) => !o.dead); }
  update(st, dt, L) {
    const V = this.V, w = this.w, R = this.rig, B = w.b, p = st.p; if (!B) return this.hide(); const asleep = w.st === 'sleep', U = V.U;
    // the furnace's light on the ground under him
    const c = V.ward.u.uCw.value, g = height(c.x, V.O - c.z), hgt = Math.max(1, c.y - g), k = V.ward.u.uCore.value * clamp(300 / (hgt + 80), 0.2, 2) * (1 - (w.sink || 0)) * Math.max(...V.ward.mw) * 0.6;
    this.gw.visible = k > 0.02; this.gu.uG.value.set(c.x, c.z, 140 + hgt * 0.9, k * 0.5); this.gu.uC.value.set(1.6, 0.42, 0.07);
    // the lava cools black where he stands. It spreads out from under him when he lands, and goes back to red after he has left
    { const up = B.air || w.sink > 0.05; if (this.cx == null || !up && Math.hypot(this.cx.x - B.x, this.cx.s - B.s) > 60 && this.ck < 0.05) { this.cx = { x: B.x, s: B.s }; } const here = this.cx && Math.hypot(this.cx.x - B.x, this.cx.s - B.s) < 60 && !up; this.ck += ((here ? 1 : 0) - this.ck) * (1 - Math.exp(-dt * (here ? 2.6 : 3.2))); if (asleep) this.ck = 1; this.cm.visible = this.ck > 0.01; this.cu.uC2.value.set(this.cx.x, this.z(this.cx.s), 1500, this.ck * clamp((3300 - Math.abs(this.cx.s - (V.O - V.cam.position.z))) / 700, 0, 1)); }
    // embers off his seams, more as they open
    if (dt > 0) { this.emb += dt * (asleep ? 3 : 7 + 12 * w.rage + 40 * (w.st === 'beaten' ? 1 : 0)); const bs = ['chest', 'spine', 'hips', 'na0', 'na1', 'na2', 'huL', 'huR', 'thL', 'thR']; while (this.emb > 1) { this.emb--; const b = bs[Math.floor(Math.random() * bs.length)], q = R.at(b, this.t3).add(this.t4.set(rnd(-20, 20) * Z, rnd(-10, 25) * Z, rnd(-20, 20) * Z)); const hot = Math.random() < 0.8; V.part(q.x, q.y, V.O - q.z, rnd(-8, 8), rnd(16, 60), rnd(-8, 8), hot ? new V3(2.4, 0.62, 0.08) : new V3(0.05, 0.018, 0.014), hot ? 0 : 0.6, hot ? rnd(5, 11) : rnd(24, 44), rnd(1.6, 3.4), hot ? -14 : -3, hot ? 0 : 3); } }
    // heat shimmer: over a mouth that is lit, or over his chest
    if (this.hz) { const cam = V.cam, a = w.act, hi = a && (a.k === 'breath' || a.k === 'orbs') ? (a.h ?? 1) : -1, p = hi >= 0 ? R.at(`jaw${hi}`, this.t3) : this.t3.copy(c), s = this.t4.copy(p).project(cam), d = cam.position.distanceTo(p), on = s.z < 1 && Math.abs(s.x) < 1.6 && Math.abs(s.y) < 1.6;
      this.hz.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5, clamp(220 / Math.max(60, d), 0.05, 0.9), on ? clamp(0.06 + 0.8 * (hi >= 0 ? 1 : 0) + 0.2 * w.rage - (asleep ? 0.2 : 0), 0, 1.4) : 0); }
    // a ring breaks: the lava flares and the sky burns for a breath. And it stays a little redder with every one
    if (w.hits > this.hits) this.flare = 1; this.hits = w.hits; this.flare = Math.max(0, this.flare - dt * 0.7); this.red += ((w.st === 'off' || w.st === 'sleep' ? 0 : w.rage / 3 + (w.st === 'beaten' ? 0.3 : 0)) - this.red) * (1 - Math.exp(-dt * 0.8));
    // while he is up the sky goes black over him and the sun goes out behind it, so all that burns is the ground, the low red haze and him
    { const g = this.gloom += ((w.st === 'wake' ? clamp((w.T - 0.6) / 2.5, 0, 1) : w.st === 'fight' ? 1 : w.st === 'beaten' && !w.done ? 0.8 : 0) - this.gloom) * (1 - Math.exp(-dt * 1.2)); if (g > 0.002) { U.uZen.value.lerp(new V3(0.010, 0.004, 0.007), 0.9 * g); U.uMid.value.lerp(new V3(0.075, 0.012, 0.012), 0.85 * g); U.uHor.value.lerp(new V3(0.42, 0.062, 0.02), 0.75 * g); U.uSunC.value.multiplyScalar(1 - 0.72 * g); U.uGlow.value *= 1 - 0.85 * g; U.uDisc.value *= 1 - 0.55 * g; U.uCloudC.value.lerp(new V3(0.02, 0.012, 0.014), 0.8 * g); } }
    this.vents(dt, w, L, p);
    // with each ring gone more of his back is on fire
    if (dt > 0 && w.rage > 0 && !asleep && (w.shed || 0) < 0.8) { this.fl = (this.fl || 0) + dt * [0, 10, 46, 70][Math.min(3, w.rage)]; const bs = ['chest', 'spine', 'hips', 'na0', 'na1', 'na2', 'nb1', 'scL', 'scR', 't0']; while (this.fl > 1) { this.fl--; const q = R.at(bs[Math.floor(Math.random() * bs.length)], this.t3), hot = Math.random() < 0.72; V.part(q.x + rnd(-22, 22) * Z, q.y + rnd(24, 44) * Z, V.O - q.z + rnd(-34, 34) * Z, rnd(-10, 10), rnd(50, 130), rnd(-10, 10), hot ? new V3(1.9, 0.42, 0.05) : new V3(0.05, 0.035, 0.035), hot ? 0 : 0.8, hot ? rnd(18, 40) : rnd(50, 90), hot ? rnd(0.5, 1.2) : rnd(2, 3.6), hot ? -40 : -8, hot ? 0 : 16); } }
    if (dt > 0 && w.shed > 0 && w.shed < 1) for (let i = 0; i < 14; i++) { const b = ['chest', 'spine', 'hips', 'head0', 'head1', 'head2', 'thL', 'thR'][Math.floor(Math.random() * 8)], q = R.at(b, this.t3); V.part(q.x + rnd(-40, 40) * Z, q.y + rnd(-20, 60) * Z, V.O - q.z + rnd(-40, 40) * Z, rnd(-50, 50), rnd(40, 240), rnd(-50, 50), i % 4 ? new V3(2.4, 0.7, 0.1) : new V3(0.06, 0.05, 0.05), i % 4 ? 0 : 0.9, i % 4 ? rnd(6, 16) : rnd(10, 24), rnd(1.8, 4), -12, 0); }
    const fl = this.flare * this.flare, rd = this.red; if (fl + rd > 0.002) { U.uEmis.value.multiplyScalar(1 + 1.2 * fl + 0.35 * rd); U.uHor.value.lerp(new V3(1.2, 0.16, 0.04), 0.35 * fl); U.uHor.value.lerp(new V3(0.62, 0.035, 0.014), 0.6 * rd); U.uMid.value.lerp(new V3(0.5, 0.06, 0.03), 0.25 * fl); U.uMid.value.lerp(new V3(0.14, 0.006, 0.008), 0.6 * rd); U.uAmb.value.multiplyScalar(1 + 0.5 * fl - 0.35 * rd); }
    if (fl > 0.4 && dt > 0) for (let i = 0; i < 6; i++) { const q = R.at('chest', this.t3).add(this.t4.set(rnd(-80, 80), rnd(-40, 60), rnd(-80, 80))); V.part(q.x, q.y, V.O - q.z, rnd(-40, 40), rnd(10, 80), rnd(-40, 40), new V3(2.8, 1.0, 0.2), 0, rnd(3, 6), rnd(0.6, 1.2), 40); }
    void st; void L;
  }
}
