// When the warden of Cinder sleeps, his gate stops being a door to the next world and becomes the way down to the soul stage, Still (soul.js).
// So it must look like nothing else in the game: not a window of colour like every other gate, but cold white and blue light turning in on itself,
// and the souls of Cinder streaming into it from all round, out of the ground, out of the air, and out of him.
// It only ever shows once he is beaten (warden.js asleep()), and fades in as his gate's bars lift.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { height } from './terrain.js';
import { soulVS, soulFS } from './soulfx.js';
import { groundGlow } from './wardfx.js';
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + (b - a) * Math.random();
// the face of the gate: a slow whirl of cold light, brightest in the middle, its edges burning white. vO: the triangle, 1 from middle to corner
const FFS = `${S.HEAD}varying vec3 vP,vN,vO; uniform float uK; void main(){ vec2 o=vO.xy; float w=(1.-o.y)*.57735-abs(o.x), ed=min(w,o.y+.5); if(ed<0.) discard;
  vec2 q=o-vec2(0.,.02); float r=length(q), a=atan(q.y,q.x), t=uTime;
  float sw=tx(vec2(a*.4775+r*1.7-t*.21,r*1.1-t*.45)).r*.6+tx(vec2(a*.955-r*2.9-t*.33,r*2.1-t*.8)).g*.4, st=smoothstep(.62,.95,tx(vec2(a*1.43+r*.6,r*.35+t*.6)).b);
  vec3 c=mix(vec3(.16,.30,.95),vec3(1.1,1.4,2.1),smoothstep(.55,.0,r))*(.28+1.0*sw)+vec3(2.4,2.7,3.2)*(exp(-r*r*22.)*1.4+exp(-r*5.)*.25);
  c+=vec3(.9,1.15,1.9)*st*(1.-r)*.9+vec3(1.3,1.7,2.8)*(exp(-ed*34.)*1.5+exp(-ed*8.)*.32)*(.85+.15*sin(t*2.+o.y*8.));
  float D=length(vP-cameraPosition); gl_FragColor=vec4(c*uK*smoothstep(0.,.015,ed)*exp(-pow(D*uFog,1.35)*.5),0.); }`;
// soul colours: cold mostly, as in Still
const HUE = [[0.42, 0.74, 1.0], [0.55, 0.62, 1.0], [0.38, 1.0, 0.86], [0.72, 0.86, 1.0], [0.70, 0.52, 1.0]];
const NS = 220;

export class SoulGate {
  constructor(V, w, rig, add) {
    this.V = V; this.w = w; this.rig = rig; this.k = 0; const v = (value) => ({ value }), put = (m, o) => { m.frustumCulled = false; m.renderOrder = o; m.visible = false; V.scene.add(m); return m; };
    this.fu = { uK: v(0) }; this.face = put(new THREE.Mesh(V.veil.geometry, V.mat(S.dropVS, FFS, { ...add, side: THREE.DoubleSide }, this.fu)), 9);
    const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); q.setIndex([0, 1, 2, 1, 3, 2]);
    this.iP = new THREE.InstancedBufferAttribute(new Float32Array(NS * 4), 4).setUsage(THREE.DynamicDrawUsage); this.iC = new THREE.InstancedBufferAttribute(new Float32Array(NS * 4), 4).setUsage(THREE.DynamicDrawUsage); q.setAttribute('iP', this.iP); q.setAttribute('iC', this.iC); q.instanceCount = 0; this.q = q;
    const H = (t) => t.replace('@HEAD@', S.HEAD); this.sm = put(new THREE.Mesh(q, V.mat(H(soulVS), H(soulFS), add, { uWl: v(0) })), 13);
    this.gg = groundGlow(V, add); this.souls = []; this.last = null; this.t3 = new V3();
  }
  hide() { this.face.visible = this.sm.visible = this.gg.m.visible = false; this.souls.length = 0; this.k = 0; }
  // where the souls go: the middle of the gate, in the world as drawn
  spawn(c, from) {
    const V = this.V, R = this.rig, o = { t: 0, c: HUE[Math.floor(Math.random() * HUE.length)], z: rnd(2.6, 6.5), sp: rnd(0.7, 1.3), sw: (Math.random() < 0.5 ? -1 : 1) * rnd(0.4, 1.1) };
    if (from === 'him' && R) { const p = this.t3.set(rnd(-60, 60), rnd(-40, 130), rnd(-30, 30)).applyMatrix4(R.o.body.matrixWorld); o.p = p.clone(); }
    else { const a = rnd(-Math.PI, Math.PI), r = rnd(160, 620), x = c.x + Math.sin(a) * r, zz = c.z + Math.abs(Math.cos(a)) * r * 0.9 + 40, s = V.O - zz; o.p = new V3(x, Math.random() < 0.55 ? height(x, s) + rnd(1, 6) : height(x, s) + rnd(30, 220), zz); }
    o.v = new V3(rnd(-3, 3), rnd(6, 14), rnd(-3, 3)); return o;
  }
  // G: his gate. po: the portal it stands over. L: the list of soft lights warden.js draws
  update(st, dt, G, po, L) {
    const V = this.V, w = this.w, want = w.st === 'beaten' && G && po && (w.done || w.see) ? clamp(1 - G.bars, 0, 1) : 0; this.k += (want - this.k) * (1 - Math.exp(-dt * 1.4)); if (this.k < 0.01 && want === 0) { if (this.face.visible) this.hide(); return; }
    const k = this.k, c = this.t3.set(po.x, po.y + 62, -(po.s - V.O)).clone(), p = st.p;
    this.face.visible = true; this.face.position.copy(c).add(new V3(0, 0, 2)); this.face.scale.setScalar(166 * (0.94 + 0.03 * Math.sin(V.time * 1.3))); this.fu.uK.value = k;
    this.gg.m.visible = true; this.gg.u.uG.value.set(po.x, c.z + 40, 360, 0.55 * k); this.gg.u.uC.value.set(0.35, 0.6, 1.5);
    L.push([c.x, c.y, c.z + 8, 330, 0.12 * k, 0.24 * k, 0.62 * k, 0], [c.x, c.y - 10, c.z + 6, 90, 0.9 * k, 1.2 * k, 2.0 * k, 1]);
    // the souls: drawn in from all round, turning about the gate as they go, and gone into its middle
    if (dt > 0) { const n = Math.floor(NS * k); while (this.souls.length < n && Math.random() < 0.6) this.souls.push(this.spawn(c, Math.random() < 0.25 ? 'him' : 'land')); if (this.souls.length > n) this.souls.length = n; }
    const d = new V3(), side = new V3(); let i = 0;
    for (const o of this.souls) {
      if (dt > 0) { o.t += dt; d.subVectors(c, o.p); const r = d.length(); d.multiplyScalar(1 / Math.max(r, 1)); side.set(-d.z, 0, d.x).multiplyScalar(o.sw); const pull = (40 + 160 * clamp(o.t / 3, 0, 1)) * o.sp * (r < 120 ? 1.6 : 1); o.v.addScaledVector(d, pull * dt).addScaledVector(side, 60 * dt * clamp(r / 200, 0.2, 1)); o.v.multiplyScalar(Math.exp(-dt * 1.1)); o.p.addScaledVector(o.v, dt); if (r < 12 || o.t > 14) Object.assign(o, this.spawn(c, Math.random() < 0.25 ? 'him' : 'land')); }
      const fa = Math.min(1, o.t * 1.5) * k, r = o.p.distanceTo(c), nr = clamp(r / 40, 0.3, 1); this.iP.setXYZW(i, o.p.x, o.p.y, o.p.z, o.z * nr); this.iC.setXYZW(i, o.c[0] * 1.4, o.c[1] * 1.4, o.c[2] * 1.6, fa); i++;
    }
    this.q.instanceCount = i; this.sm.visible = i > 0; this.iP.needsUpdate = this.iC.needsUpdate = true;
    // through it: a cold burst as you go in
    if (this.last != null && k > 0.5 && this.last < po.s && p.s >= po.s) { V.burst(p.x, p.y, po.s, 220, 60, new V3(1.1, 1.5, 2.6), 0, 2.4, 1.6, p.vs * 0.6, 0); V.pulse(po.x, po.s, 2.6, 260); }
    this.last = p.s;
  }
}
