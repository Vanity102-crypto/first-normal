import * as THREE from '/home/claude/r3-giant/stillfall/play/js/three.module.js';
globalThis.window = undefined;
const { Cyclops } = await import('/home/claude/r3-giant/stillfall/play/js/cyclops.js');
const V = { O: 0, q: 1, mat: (vs, fs, o, u) => new THREE.ShaderMaterial({ uniforms: u || {}, ...o }), part() {} };
globalThis.Worker = undefined;
const cy = new Cyclops(V); await new Promise(r => setTimeout(r, 50));
const g = (x, s) => 10 + 0*Math.sin(x * 0.01) * 5;
cy.place(0, 0, g); cy.hd = 0;
let slide = 0, maxOver = 0; const prev = cy.feet.map(f => ({ ...f }));
for (let i = 0; i < 1200; i++) { cy.update(1 / 30, 0, null);
  cy.feet.forEach((f, j) => { const p = prev[j]; if (!f.up && !p.up) slide = Math.max(slide, Math.hypot(f.x - p.x, f.s - p.s)); prev[j] = { ...f }; });
  // how far each ankle is from where the shin bone puts it (overstretch)
  for (const [f, sh] of [[14, 13], [17, 16]]) { const d = cy.P[f].distanceTo(cy.P[sh]); maxOver = Math.max(maxOver, Math.abs(d - cy.J[f].distanceTo(cy.J[sh]))); }
  if (i % 60 === 0) { const a = cy.feet.map(f => cy.toM(f.x, f.y, f.s, new THREE.Vector3())); console.log(i, 'pel', cy.pel.y.toFixed(2), 'v', cy.v.toFixed(1), 'hd', cy.hd.toFixed(2), 'feetM', a.map(v => [v.x.toFixed(1), v.y.toFixed(1), v.z.toFixed(1)].join(',')).join(' | '), cy.feet.map(f=>f.up?'U':'D').join('')); }
}
console.log('slide', slide, 'bone stretch', maxOver);
