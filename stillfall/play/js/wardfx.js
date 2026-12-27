// What the wolf of Cinder does to the world round him (warden.js draws him, wolfbody.js moves him).
// The furnace in his chest lights the ground under him. Heat shimmers off him, and off a mouth that is about to breathe. Embers rise off his seams.
// Every paw that comes down throws up dust and cinders. Each ring you break, the whole of Cinder answers: the lava flares and the sky burns,
// and it stays redder after, a little more for every ring.
import * as THREE from './three.module.js';
import { HEAD } from './shaders.js';
import { height } from './terrain.js';
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + (b - a) * Math.random();

// light on the ground: a sheet laid over the land under him, added on top. uG: x, z, radius, how bright. uC its colour
const GVS = `${HEAD}uniform vec4 uG; varying vec2 vU; varying vec3 vP; void main(){ vU=position.xy; float x=uG.x+vU.x*uG.z, z=uG.y+vU.y*uG.z; float g=land(vec2(x,-z)).x; float D=distance(vec3(x,g,z),cameraPosition); vP=vec3(x,g+1.2+clamp((D-60.)*.02,0.,14.),z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const GFS = `${HEAD}uniform vec4 uG; uniform vec3 uC; varying vec2 vU; varying vec3 vP; void main(){ float r=length(vU); if(r>1.) discard; float n=tx(vP.xz*.006+vec2(uTime*.02,-uTime*.03)).r*.6+tx(vP.xz*.017-vec2(uTime*.05,0.)).g*.4, a=(exp(-r*r*4.5)*.9+exp(-r*r*18.)*.8)*(.65+.55*n)*uG.w; float D=length(vP-cameraPosition); gl_FragColor=vec4(uC*a*exp(-pow(D*uFog,1.35)*.8),0.); }`;
// a glow laid over the ground, for anything that lights the land under it. Set u.uG (x, z, radius, how bright) and u.uC (colour)
export function groundGlow(V, add) { const n = 28, P = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P.push(i / n * 2 - 1, j / n * 2 - 1, 0); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const u = { uG: { value: new THREE.Vector4() }, uC: { value: new V3() } }, m = new THREE.Mesh(g, V.mat(GVS, GFS, { ...add, side: THREE.DoubleSide }, u)); m.frustumCulled = false; m.renderOrder = 11; m.visible = false; V.scene.add(m); return { m, u }; }

export class WolfFx {
  constructor(V, w, rig, add) { this.V = V; this.w = w; this.rig = rig; { const G = groundGlow(V, add); this.gw = G.m; this.gu = G.u; } this.t3 = new V3(); this.t4 = new V3(); this.emb = 0; this.hz = V.P?.fin?.uniforms?.uHz?.value || null; this.hits = 0; this.flare = 0; this.red = 0; }
  hide() { this.gw.visible = false; if (this.hz) this.hz.w = 0; }
  z(s) { return -(s - this.V.O); }
  // a paw down: dust out along the ground, cinders up, more the harder it came down
  step(x, g, s, f) { const V = this.V, n = Math.round(10 + 30 * Math.min(2, f)); for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), v = rnd(10, 40) * (0.6 + 0.4 * f); V.part(x + Math.cos(a) * 8, g + 2, s + Math.sin(a) * 8, Math.cos(a) * v, rnd(4, 18) * f, Math.sin(a) * v, new V3(0.2, 0.15, 0.13), 0.85, rnd(10, 20), rnd(1.2, 2.4), -3, 5); }
    for (let i = 0; i < n * 0.6; i++) V.part(x + rnd(-10, 10), g + 2, s + rnd(-10, 10), rnd(-20, 20), rnd(20, 70) * f, rnd(-20, 20), new V3(2.8, 0.85, 0.12), 0, rnd(2, 4), rnd(0.5, 1.2), 60); if (f > 1) V.pulse(x, s, 0.6 * f, 90); }
  update(st, dt, L) {
    const V = this.V, w = this.w, R = this.rig, B = w.b; if (!B) return this.hide(); const asleep = w.st === 'sleep', U = V.U;
    // the furnace's light on the ground under him
    const c = V.ward.u.uCw.value, g = height(c.x, V.O - c.z), hgt = Math.max(1, c.y - g), k = V.ward.u.uCore.value * clamp(300 / (hgt + 80), 0.2, 2) * (1 - (w.sink || 0));
    this.gw.visible = k > 0.02; this.gu.uG.value.set(c.x, c.z, 140 + hgt * 0.9, k * 0.5); this.gu.uC.value.set(1.6, 0.42, 0.07);
    // embers off his seams, more as they open
    if (dt > 0) { this.emb += dt * (asleep ? 5 : 14 + 22 * w.rage + 40 * (w.st === 'beaten' ? 1 : 0)); const bs = ['chest', 'spine', 'hips', 'na0', 'na1', 'na2', 'huL', 'huR', 'thL', 'thR']; while (this.emb > 1) { this.emb--; const b = bs[Math.floor(Math.random() * bs.length)], q = R.at(b, this.t3).add(this.t4.set(rnd(-20, 20), rnd(-10, 25), rnd(-20, 20))); const hot = Math.random() < 0.8; V.part(q.x, q.y, V.O - q.z, rnd(-4, 4), rnd(8, 26), rnd(-4, 4), hot ? new V3(2.6, 0.75, 0.12) : new V3(0.2, 0.16, 0.15), hot ? 0 : 0.8, hot ? rnd(1.5, 3.5) : rnd(6, 12), rnd(0.8, 1.8), hot ? -14 : -3, hot ? 0 : 3); } }
    // heat shimmer: over a mouth that is lit, or over his chest
    if (this.hz) { const cam = V.cam, a = w.act, hi = a && (a.k === 'breath' || a.k === 'orbs') ? (a.h ?? 1) : -1, p = hi >= 0 ? R.at(`jaw${hi}`, this.t3) : this.t3.copy(c), s = this.t4.copy(p).project(cam), d = cam.position.distanceTo(p), on = s.z < 1 && Math.abs(s.x) < 1.6 && Math.abs(s.y) < 1.6;
      this.hz.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5, clamp(220 / Math.max(60, d), 0.05, 0.9), on ? clamp(0.25 + 0.8 * (hi >= 0 ? 1 : 0) + 0.2 * w.rage - (asleep ? 0.2 : 0), 0, 1.4) : 0); }
    // a ring breaks: the lava flares and the sky burns for a breath. And it stays a little redder with every one
    if (w.hits > this.hits) this.flare = 1; this.hits = w.hits; this.flare = Math.max(0, this.flare - dt * 0.7); this.red += ((w.st === 'off' || w.st === 'sleep' ? 0 : w.rage / 3 + (w.st === 'beaten' ? 0.3 : 0)) - this.red) * (1 - Math.exp(-dt * 0.8));
    const fl = this.flare * this.flare, rd = this.red; if (fl + rd > 0.002) { U.uEmis.value.multiplyScalar(1 + 1.4 * fl + 0.5 * rd); U.uHor.value.lerp(new V3(1.5, 0.32, 0.1), 0.3 * fl + 0.35 * rd); U.uMid.value.lerp(new V3(0.8, 0.12, 0.05), 0.25 * fl + 0.3 * rd); U.uZen.value.lerp(new V3(0.2, 0.02, 0.02), 0.25 * rd); U.uAmb.value.multiplyScalar(1 + 0.6 * fl + 0.15 * rd); }
    if (fl > 0.4 && dt > 0) for (let i = 0; i < 6; i++) { const q = R.at('chest', this.t3).add(this.t4.set(rnd(-80, 80), rnd(-40, 60), rnd(-80, 80))); V.part(q.x, q.y, V.O - q.z, rnd(-40, 40), rnd(10, 80), rnd(-40, 40), new V3(2.8, 1.0, 0.2), 0, rnd(3, 6), rnd(0.6, 1.2), 40); }
    void st; void L;
  }
}
