import * as THREE from '/home/claude/r3-wolf/stillfall/play/js/three.module.js';
import { WolfRig, stance } from '/home/claude/r3-wolf/stillfall/play/js/wolfbody.js';
const R = new WolfRig(new THREE.MeshBasicMaterial()); const root = new THREE.Group(); root.add(R.mesh); root.scale.setScalar(1.15); root.updateMatrixWorld(true);
const I = stance(); const gr = () => 0;
for (let k=0;k<3;k++){ let t2=performance.now(); for (let i=0;i<400;i++) R.pose(I, 1/60, root.matrixWorld, gr); console.log('pose ms/frame', ((performance.now()-t2)/400).toFixed(3)); }
let t3=performance.now(); for (let i=0;i<400;i++) R.mesh.updateMatrixWorld(true); console.log('umw', ((performance.now()-t3)/400).toFixed(3));
