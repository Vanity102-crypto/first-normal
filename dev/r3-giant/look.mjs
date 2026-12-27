import * as THREE from '/home/claude/r3-giant/stillfall/play/js/three.module.js';
const { Cyclops } = await import('/home/claude/r3-giant/stillfall/play/js/cyclops.js');
const { B, EYEA } = await import('/home/claude/r3-giant/stillfall/play/js/cyclopsbody.js');
const V = { O: 0, q: 1, mat: (vs, fs, o, u) => new THREE.ShaderMaterial({ uniforms: u || {}, ...o }), part() {} };
globalThis.Worker = undefined;
const cy = new Cyclops(V); await new Promise(r => setTimeout(r, 50)); cy.hd = 1e-4; cy.place(0, 0, () => 0);
const ev = []; cy.on = (k, d) => ev.push(k);
let t0 = performance.now(), n = 0;
for (let i = 0; i < 1200; i++) {
  const t = i / 30, p = { x: -1200 + t * 60, y: 200, s: cy.s + 300 }; // flies past across its front
  const a = performance.now(); cy.update(1 / 30, t, p); n += performance.now() - a;
  if (i % 100 === 0) { const E = cy.toW(cy.P[B.eye], {}), dir = new THREE.Vector3(...EYEA).normalize().applyQuaternion(cy.Q[B.eye]), want = cy.toM(p.x, p.y, p.s, new THREE.Vector3()).sub(cy.P[B.eye]).normalize();
    console.log(t.toFixed(1), 'dist', Math.hypot(p.x - E.x, p.y - E.y, p.s - E.s) | 0, 'lock', cy.look.lock.toFixed(2), 'eye err deg', (Math.acos(Math.min(1, dir.dot(want))) * 57.3).toFixed(1), 'head yaw', cy.look.hy.toFixed(2)); }
}
console.log('ms per update', (n / 1200).toFixed(3), 'events', ev.filter(e=>e==='step').length, 'steps', ev.filter(e=>e==='see').length, 'sees');
