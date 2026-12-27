// The seated one's small stone monks on their silk lines, and the lightning out of its eyes (see buddha.js for what they do).
// The monks are the same old stone as it is, each cut a little differently: big and small, hooded or bare, one hand on the line or two,
// knees drawn up or hanging. They climb down hand under hand, hang over your way and swing. The lightning is a mark that burns into the snow
// and tightens while the eyes fill with light, then one white crack from the eyes to the mark, and the snow thrown up where it lands.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { height } from './terrain.js';
const V3 = THREE.Vector3, R = Math.random, r = (a, b) => a + (b - a) * R();
// one monk's body, hung from its hands at 0: the robe, the head, the knees. aO: open to the sky, aE: nothing glows
function body(k) { const rnd = (i) => { const x = Math.sin(k * 91.7 + i * 12.3) * 43758.5; return x - Math.floor(x); }, parts = [], hood = rnd(1) > 0.5, fl = 1.6 + rnd(2) * 0.8, lean = (rnd(3) - 0.5) * 0.5;
  const pr = [[0.01, -1.1], [0.75, -1.35], [hood ? 1.05 : 0.7, -1.9], [1.35, -2.5], [1.55, -3.6], [1.6 + fl * 0.2, -5.2], [fl, -6.9], [fl * 0.9, -7.25], [0.01, -7.1]].map(([a, b]) => new THREE.Vector2(a, b));
  const robe = new THREE.LatheGeometry(pr, 11); robe.rotateY(rnd(4) * 6.28); { const P = robe.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), x = P.getX(i), z = P.getZ(i), f = 1 + 0.08 * Math.sin(Math.atan2(z, x) * 5 + y * 0.9 + k); P.setXYZ(i, x * f + lean * (y + 2) * 0.25, y, z * f * 0.82); } } parts.push(robe);
  const hd = new THREE.SphereGeometry(hood ? 0.95 : 0.8, 12, 9); hd.scale(1, 1.1, 1); hd.translate(lean * -0.1, -1.05 - (hood ? 0.05 : 0.15), 0.25 + rnd(5) * 0.2); if (!hood) parts.push(hd); else { hd.scale(1.05, 1, 1.05); parts.push(hd); }
  // knees: drawn up as it climbs, or one hanging
  for (const sd of [-1, 1]) { const up = rnd(6 + sd) > 0.45, kn = new THREE.CylinderGeometry(0.42, 0.5, up ? 2.0 : 2.8, 7); kn.rotateX(up ? 1.25 : 0.3); kn.translate(sd * 0.6, up ? -5.6 : -7.6, up ? 0.9 : 0.35); parts.push(kn); }
  let n = 0; for (const g of parts) n += (g.index ? g.index.count : g.attributes.position.count); const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
  for (const g0 of parts) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
  const g = new THREE.BufferGeometry(), O = new Float32Array(n), E = new Float32Array(n); for (let i = 0; i < n; i++) O[i] = 0.45 + 0.55 * Math.max(0, N[i * 3 + 1]) * Math.min(1, (P[i * 3 + 1] + 8) / 7);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aO', new THREE.BufferAttribute(O, 1)); g.setAttribute('aE', new THREE.BufferAttribute(E, 1)); return g; }
// the mark on the ground where the lightning will come down: a ring that tightens and a core that fills
const RFS = `${S.HEAD}uniform vec4 uDk; varying vec2 vQ; varying vec3 vP; void main(){ float d=length(vQ), k=uDk.x, rr=mix(.95,.22,k*k);
  float ring=smoothstep(.07,0.,abs(d-rr))*(.5+.5*k), core=smoothstep(rr,rr*.2,d)*k*k*.55, sp=0.; float a=atan(vQ.y,vQ.x); sp=smoothstep(.06,0.,abs(fract(a/6.2832*7.+uTime*.15)-.5)-.44)*smoothstep(1.,rr,d)*step(rr,d)*k*.6;
  float f=(ring+core+sp)*uDk.y*smoothstep(1.,.9,d)*(.85+.15*sin(uTime*40.)*k); gl_FragColor=vec4(vec3(1.,.82,.5)*f*1.6,1.); }`;
export class Monks {
  constructor(V, mat, DVS, grid) {
    this.V = V; this.mat = mat; this.m = []; this.add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
    this.silk = new THREE.LineBasicMaterial({ color: 0xe8e2d4, transparent: true, opacity: 0.55 });
    this.armG = new THREE.CylinderGeometry(0.3, 0.38, 1, 7, 1); this.armG.translate(0, 0.5, 0); this.armG.rotateX(Math.PI / 2); { const n = this.armG.attributes.position.count; this.armG.setAttribute('aO', new THREE.BufferAttribute(new Float32Array(n).fill(0.8), 1)); this.armG.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(n), 1)); }
    const u = { uDc: { value: new THREE.Vector4() }, uDa: { value: new THREE.Vector2(1, 0) }, uDk: { value: new THREE.Vector4() } }; this.ring = new THREE.Mesh(grid, V.mat(DVS, RFS, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }, u)); this.ring.u = u; this.ring.frustumCulled = false; this.ring.renderOrder = 5; this.ring.visible = false; V.scene.add(this.ring);
    // the bolt: a ribbon that faces you, with two forks, rebuilt each time it strikes
    const n = 3 * 18 * 2; this.bP = new Float32Array(n * 3); const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(this.bP, 3).setUsage(THREE.DynamicDrawUsage)); bg.setDrawRange(0, 0);
    this.boltM = new THREE.MeshBasicMaterial({ color: 0xfff2d8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }); this.bolt = new THREE.Mesh(bg, this.boltM); this.bolt.frustumCulled = false; this.bolt.renderOrder = 6; this.bolt.visible = false; V.scene.add(this.bolt); this.bt = 9;
  }
  make(m) { const V = this.V, G = new THREE.Mesh(body(m.i * 3.7 + 1), this.mat); G.frustumCulled = false; G.matrixAutoUpdate = false; V.scene.add(G);
    const arms = [0, 1].map(() => { const a = new THREE.Mesh(this.armG, this.mat); a.frustumCulled = false; V.scene.add(a); return a; });
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 3), 3).setUsage(THREE.DynamicDrawUsage)); const line = new THREE.Line(lg, this.silk); line.frustumCulled = false; V.scene.add(line);
    return { G, arms, line, one: m.pose > 0.7, yaw: m.pose * 6.28, look: 0 }; }
  hide() { for (const q of this.m) { q.G.visible = false; q.line.visible = false; for (const a of q.arms) a.visible = false; } this.ring.visible = false; this.bolt.visible = false; }
  update(o, b, dt, p) {
    const V = this.V, w = (P) => new V3(P[0], P[1], -(P[2] - V.O)); if (!o.mk) return this.hide();
    o.mk.forEach((m, i) => { const q = this.m[i] || (this.m[i] = this.make(m)); if (!m.A || !m.P) { q.G.visible = false; q.line.visible = false; return; }
      // the silk, from where it is tied down to the shoulder, hanging a little under its own weight below the monk and pulled straight above
      const A = m.A, G = m.G, Pp = q.line.geometry.attributes.position, sw = m.side3; for (let k = 0; k < 16; k++) { const t = k / 15, x = A[0] + (G[0] - A[0]) * t, y = A[1] + (G[1] - A[1]) * t, s = A[2] + (G[2] - A[2]) * t, pull = t <= m.f ? t / Math.max(m.f, 1e-3) : (1 - t) / Math.max(1 - m.f, 1e-3), sag = t > m.f ? Math.sin((t - m.f) / (1 - m.f) * Math.PI) * 3 : 0;
        Pp.setXYZ(k, x + sw[0] * m.sw * pull, y - sag + (m.P[1] - (A[1] + (G[1] - A[1]) * m.f)) * pull, -(s + sw[2] * m.sw * pull - V.O)); } Pp.needsUpdate = true; q.line.visible = true;
      // the body hangs from its hands under the line, tips as it swings, turns slowly and looks at you as you come
      const sc = m.sc, ang = -m.sw * 0.035 - (m.kv || 0) * 0.02, d = [p.x - m.P[0], p.s - m.P[2]], want = Math.atan2(d[0], -d[1]); q.look += (((want - q.look + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 0.8);
      const yaw = q.look + Math.sin((o.T + i) * 0.7) * 0.15, M = q.G.matrix, Lh = new V3(G[0] - A[0], 0, -(G[2] - A[2])).normalize(); M.makeRotationY(yaw); M.premultiply(new THREE.Matrix4().makeRotationAxis(Lh, ang));
      const hands = w(m.P); M.scale(new V3(sc, sc, sc)); M.setPosition(hands); q.G.visible = true;
      // the arms reach up to the line. Climbing, they go hand under hand. One that holds on with one hand lets the other hang
      const climb = m.run && m.f < 0.76 ? m.ft * 5.5 + m.ph : 0, L = new V3(G[0] - A[0], G[1] - A[1], -(G[2] - A[2])).normalize();
      q.arms.forEach((a, k) => { const sd = k ? -1 : 1, sh = new V3(sd * 1.15, -2.5, 0.1).applyMatrix4(new THREE.Matrix4().makeRotationY(yaw)).multiplyScalar(sc).add(hands);
        let hand = hands.clone().addScaledVector(L, (Math.sin(climb + k * Math.PI) * 0.9 + (k ? -0.4 : 0.4)) * sc); if (q.one && k) hand = sh.clone().add(new V3(Math.sin(o.T * 0.9 + i) * 0.6, -2.6, 0.6).multiplyScalar(sc));
        const len = sh.distanceTo(hand); a.position.copy(sh); a.lookAt(hand); a.scale.set(sc, sc, len); a.visible = true; }); });
    // the eyes: the mark, then the bolt
    const B = o.bo, u = this.ring.u; this.ring.visible = false;
    if (B) { const k = Math.min(1, B.t / B.T); if (!B.hit || B.t < B.T + 0.6) { this.ring.visible = true; u.uDc.value.set(B.x, B.at - V.O, 26, 26); u.uDa.value.set(1, 0); u.uDk.value.set(k, B.hit ? Math.max(0, 1 - (B.t - B.T) / 0.6) * 1.5 : 0.25 + 0.75 * k, 0, 0); }
      if (B.hit && !B.drawn) { B.drawn = 1; this.strike(b.eyeAt(o), [B.x, B.gy, B.at]); } }
    this.bt += dt; this.bolt.visible = this.bt < 0.32; if (this.bolt.visible) { const f = this.bt < 0.06 ? 1 : Math.max(0, 1 - (this.bt - 0.06) / 0.26); this.boltM.opacity = f * (0.75 + 0.25 * Math.sin(this.bt * 90)); }
  }
  // one jagged path from the eyes to the mark, and two short forks off it, as ribbons turned to face you
  strike(E, T) { const V = this.V, c = V.cam.position, P = this.bP; let n = 0; const seg = (a, bb, wdt) => { const A = new V3(a[0], a[1], -(a[2] - V.O)), B = new V3(bb[0], bb[1], -(bb[2] - V.O)), d = B.clone().sub(A), side = d.clone().cross(c.clone().sub(A)).normalize().multiplyScalar(wdt), q = [A.clone().sub(side), A.clone().add(side), B.clone().add(side), B.clone().sub(side)]; for (const i of [0, 1, 2, 0, 2, 3]) { if (n >= P.length / 3) return; P.set([q[i].x, q[i].y, q[i].z], n * 3); n++; } };
    const path = (a, bb, k, wd, rough) => { const pts = []; for (let i = 0; i <= k; i++) { const t = i / k, j = i && i < k ? rough * (1 - Math.abs(t - 0.5)) : 0; pts.push([a[0] + (bb[0] - a[0]) * t + r(-j, j), a[1] + (bb[1] - a[1]) * t + r(-j, j) * 0.5, a[2] + (bb[2] - a[2]) * t + r(-j, j)]); } for (let i = 0; i < k; i++) seg(pts[i], pts[i + 1], wd * (1 - i / k * 0.5)); return pts; };
    const main = path(E, T, 18, 6.5, 34); for (const f of [6, 11]) { const a = main[f], dd = [r(-60, 60), -r(40, 90), r(-60, 60)]; path(a, [a[0] + dd[0], a[1] + dd[1], a[2] + dd[2]], 5, 2.6, 12); }
    this.bolt.geometry.attributes.position.needsUpdate = true; this.bolt.geometry.setDrawRange(0, n); this.bt = 0; }
}
