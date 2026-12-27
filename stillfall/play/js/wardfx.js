// What the warden does to the world round him (warden.js draws him, wardrig.js moves him).
// The furnace lights the ground and the lava under him. Heat shimmers off him and off the horn fire. Embers rise round him all the time.
// His claws leave trails of light when he lunges. And each time you get through his belly the whole of Cinder answers:
// the lava flares, the sky burns brighter for a breath, the ground rings out from him and his armour sheds sparks from its new cracks.
import * as THREE from './three.module.js';
import { HEAD } from './shaders.js';
import { height } from './terrain.js';
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + (b - a) * Math.random();

// light on the ground: a sheet laid over the land under him, added on top. uG: x, z, radius, how bright. uC its colour
const GVS = `${HEAD}uniform vec4 uG; varying vec2 vU; varying vec3 vP; void main(){ vU=position.xy; float x=uG.x+vU.x*uG.z, z=uG.y+vU.y*uG.z; float g=land(vec2(x,-z)).x; float D=distance(vec3(x,g,z),cameraPosition); vP=vec3(x,g+1.2+clamp((D-60.)*.02,0.,14.),z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const GFS = `${HEAD}uniform vec4 uG; uniform vec3 uC; varying vec2 vU; varying vec3 vP; void main(){ float r=length(vU); if(r>1.) discard; float n=tx(vP.xz*.006+vec2(uTime*.02,-uTime*.03)).r*.6+tx(vP.xz*.017-vec2(uTime*.05,0.)).g*.4, a=(exp(-r*r*4.5)*.9+exp(-r*r*18.)*.8)*(.65+.55*n)*uG.w; float D=length(vP-cameraPosition); gl_FragColor=vec4(uC*a*exp(-pow(D*uFog,1.35)*.8),0.); }`;
// claw trails: a ribbon between two claw tips through the last moments, bright where it is new
const TVS = `attribute float aA; varying float vA; varying vec3 vP; void main(){ vA=aA; vec4 q=modelMatrix*vec4(position,1.); vP=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`;
const TFS = `${HEAD}uniform float uK; varying float vA; varying vec3 vP; void main(){ float a=vA*vA*uK; if(a<.003) discard; vec3 c=mix(vec3(2.6,.7,.12),vec3(2.2,2.8,3.6),vA*vA)*a; float D=length(vP-cameraPosition); gl_FragColor=vec4(c*exp(-pow(D*uFog,1.35)*.8),0.); }`;
const NT = 16; // how many moments each trail remembers
// a glow laid over the ground, for anything that lights the land under it. Set u.uG (x, z, radius, how bright) and u.uC (colour)
export function groundGlow(V, add) { const n = 28, P = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P.push(i / n * 2 - 1, j / n * 2 - 1, 0); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const u = { uG: { value: new THREE.Vector4() }, uC: { value: new V3() } }, m = new THREE.Mesh(g, V.mat(GVS, GFS, { ...add, side: THREE.DoubleSide }, u)); m.frustumCulled = false; m.renderOrder = 11; m.visible = false; V.scene.add(m); return { m, u }; }

export class WardFx {
  constructor(V, w, rig, add) {
    this.V = V; this.w = w; this.rig = rig; const v = (value) => ({ value }), put = (m, o) => { m.frustumCulled = false; m.renderOrder = o; m.visible = false; V.scene.add(m); return m; };
    { const G = groundGlow(V, add); this.gw = G.m; this.gu = G.u; }
    // two trails for each hand: from the first claw to the last, and one off the middle claw's tip alone, thinner
    this.tr = [0, 1].map(() => { const g = new THREE.BufferGeometry(), p = new Float32Array(NT * 2 * 3), a = new Float32Array(NT * 2), I = []; for (let i = 0; i < NT - 1; i++) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aA', new THREE.BufferAttribute(a, 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); const u = { uK: v(0) }; return { m: put(new THREE.Mesh(g, V.mat(TVS, TFS, { ...add, side: THREE.DoubleSide }, u)), 12), u, h: [], k: 0 }; });
    this.t3 = new V3(); this.t4 = new V3(); this.emb = 0; this.flare = 0; this.hz = V.P?.fin?.uniforms?.uHz?.value || null; this.lastHits = 0;
  }
  hide() { this.gw.visible = false; this.tr.forEach((t) => { t.m.visible = false; t.h.length = 0; }); if (this.hz) this.hz.w = 0; }
  z(s) { return -(s - this.V.O); }
  // L: the soft lights list warden.js draws. dt 0 when paused
  update(st, dt, L) {
    const V = this.V, w = this.w, R = this.rig, B = w.b; if (!B) return this.hide();
    const a = w.act, asleep = w.st === 'sleep' || w.st === 'beaten', T = V.time;
    // the furnace on the ground under him, and the cold of his eyes a little
    const f = V.ward.u.uFw.value, g = height(f.x, V.O - f.z), hgt = Math.max(1, f.y - g), k = clamp(R.furn, 0, 3) * clamp(260 / (hgt + 60), 0.15, 2.2);
    this.gw.visible = k > 0.02; this.gu.uG.value.set(f.x, f.z, 130 + hgt * 0.9, k * 0.55); this.gu.uC.value.set(1.6, 0.42, 0.07);
    // embers rise off him always, more when he burns, and his breath smokes out of his jaws
    if (dt > 0) { this.emb += dt * (asleep ? 6 : 16 + 40 * (w.open + w.warn) + 30 * (R.roar > 0 && R.roar < 2.4 ? 1 : 0)); while (this.emb > 1) { this.emb--; const q = this.t3.set(rnd(-90, 90), rnd(-60, 150), rnd(-40, 30)).applyMatrix4(R.o.body.matrixWorld); const hot = Math.random() < 0.8; V.part(q.x, q.y, V.O - q.z, rnd(-4, 4), rnd(6, 22), rnd(-4, 4), hot ? new V3(2.6, 0.75, 0.12) : new V3(0.2, 0.15, 0.14), hot ? 0 : 0.8, hot ? rnd(1.2, 3) : rnd(8, 16), rnd(1, 2.4), hot ? -4 : -6, hot ? 0 : 5); }
      for (let i = 0; i < 3; i++) { const m = R.maw[i]; if (m < 0.35 || w.sl[i] > 0.5 || Math.random() > dt * 40 * m) continue; const q = R.world('jaw' + i, R.mouths[i], this.t3); const c = Math.random() < 0.7 ? new V3(2.8, 1.0, 0.2) : new V3(0.25, 0.2, 0.2); V.part(q.x, q.y, V.O - q.z, rnd(-8, 8), rnd(4, 18), -rnd(10, 30) * 0, c, c.x > 1 ? 0 : 0.8, c.x > 1 ? rnd(2, 5) : rnd(6, 12), rnd(0.4, 0.9), -10, c.x > 1 ? 0 : 6); } }
    // heat shimmer over him: over the crown when the horns burn, over the belly when it is open
    if (this.hz) { const cam = V.cam, c = w.horn > 0.3 ? w.at(0, 250, 18) : w.at(0, 30, 10), s = this.t4.set(c.x, c.y, this.z(c.s)).project(cam), d = cam.position.distanceTo(this.t4.set(c.x, c.y, this.z(c.s))), on = s.z < 1 && Math.abs(s.x) < 1.6 && Math.abs(s.y) < 1.6;
      this.hz.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5, clamp(160 / Math.max(60, d), 0.05, 0.9), on ? clamp(0.25 + 0.9 * w.horn + 0.8 * w.open + 0.3 * w.warn - (asleep ? 0.25 : 0), 0, 1.4) : 0); }
    // trails off his claws while he lunges, swipes or flails
    const swipe = a && (a.k === 'lunge' && a.ph >= 1 && (a.ph === 1 || a.t - a.t0 < 0.35) || a.k === 'reel' && a.hit && a.t < 0.6) ? 1 : 0;
    this.tr.forEach((t, s) => { t.k = swipe ? 1 : Math.max(0, t.k - dt * 3.5); if (t.k <= 0.01) { t.m.visible = false; t.h.length = 0; return; } if (dt > 0) { const A = R.world(`f${s}_0b`, R.tips[s][0], new V3()), Bq = R.world(`f${s}_3b`, R.tips[s][1], new V3()); t.h.unshift([A, Bq]); if (t.h.length > NT) t.h.pop(); }
      const P = t.m.geometry.attributes.position, Al = t.m.geometry.attributes.aA, n = t.h.length; for (let i = 0; i < NT; i++) { const e = t.h[Math.min(i, n - 1)]; P.setXYZ(i * 2, e[0].x, e[0].y, e[0].z); P.setXYZ(i * 2 + 1, e[1].x, e[1].y, e[1].z); const al = i < n ? 1 - i / NT : 0; Al.setX(i * 2, al); Al.setX(i * 2 + 1, al); } P.needsUpdate = Al.needsUpdate = true; t.m.visible = n > 1; t.u.uK.value = t.k * 0.9; });
    // the whole of Cinder answers a wound: a breath after the hit, the lava flares and the sky burns
    if (w.hits > this.lastHits) this.flare = 1; this.lastHits = w.hits; const rr = R.roar; let fl = 0; if (rr >= 0 && rr < 3.2) fl = Math.max(0, Math.min(1, (rr - 0.35) / 0.2)) * Math.exp(-Math.max(0, rr - 0.55) * 1.3);
    if (dt > 0 && rr > 0.45 && rr - dt <= 0.45) { const c = w.at(0, 0, 10), U = c; for (const [kk, sp] of [[2.6, 300], [1.8, 190], [1.2, 110]]) V.pulse(U.x, U.s, kk, sp); for (let i = 0; i < 160; i++) { const q = this.t3.set(rnd(-70, 70), rnd(-50, 140), rnd(-40, 35)).applyMatrix4(R.o.body.matrixWorld), d = this.t4.set(rnd(-1, 1), rnd(-0.2, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(20, 80)); V.part(q.x, q.y, V.O - q.z, d.x, d.y, -d.z, new V3(3, 1.6, 0.5), 0, rnd(1.5, 4), rnd(0.8, 1.8), 30); } }
    if (fl > 0.002) { const U = V.U; U.uEmis.value.multiplyScalar(1 + 1.6 * fl); U.uHor.value.lerp(new V3(1.6, 0.55, 0.18), 0.35 * fl); U.uMid.value.lerp(new V3(0.9, 0.22, 0.06), 0.25 * fl); U.uAmb.value.multiplyScalar(1 + 0.8 * fl); }
    this.fl = fl; void L; void T;
  }
}
