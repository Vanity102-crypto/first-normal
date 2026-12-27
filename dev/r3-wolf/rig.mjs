import * as THREE from '/home/claude/r3-wolf/stillfall/play/js/three.module.js';
import { WolfRig, stance, REST, BI } from '/home/claude/r3-wolf/stillfall/play/js/wolfbody.js';
const t=performance.now(); const R = new WolfRig(new THREE.MeshBasicMaterial()); console.log('build ms', Math.round(performance.now()-t));
const root = new THREE.Group(); root.add(R.mesh); root.scale.setScalar(1.15); root.updateMatrixWorld(true);
const I = stance(); const gr = () => 0;
let t2=performance.now(); for (let i=0;i<100;i++) R.pose(I, 1/60, root.matrixWorld, gr); console.log('pose ms/frame', ((performance.now()-t2)/100).toFixed(3));
const p = (n) => { const v = R.at(n, new THREE.Vector3()).divideScalar(1.15); return [v.x, v.y, v.z].map((a) => Math.round(a)).join(','); };
for (const n of ['hips','chest','head0','head1','fwL','fwR','hwL','hwR','faL','shL','mtL']) console.log(n, p(n), 'rest', [REST[BI[n]].x,REST[BI[n]].y,REST[BI[n]].z].join(','));
// rear pose
I.front = 1; I.pitch = -0.6; I.hip.set(0,10,-26); I.tuckF.set(0,62,34); for (let i=0;i<60;i++) R.pose(I, 1/60, root.matrixWorld, gr); console.log('rear: fwL', p('fwL'), 'head1', p('head1'), 'hwL', p('hwL'));
I.front = 0; I.pitch=0; I.hip.set(0,-3,0); I.air = 1; for (let i=0;i<10;i++) R.pose(I, 1/60, root.matrixWorld, gr); console.log('air fwL', p('fwL'), 'hwL', p('hwL'));
let nan=false; R.mesh.skeleton.bones.forEach(b=>{ b.updateMatrixWorld(); if (b.matrixWorld.elements.some(Number.isNaN)) nan=true;}); console.log('nan', nan);
const I2 = stance(); for (let i=0;i<5;i++) R.pose(I2, 1/60, root.matrixWorld, gr);
for (const n of ['thL','shL','mtL','hwL','huL','faL','fpL','fwL']) { const b=BI[n]; console.log(n, 'P', R.P[b].toArray().map(Math.round).join(','), 'bone', p(n)); }
