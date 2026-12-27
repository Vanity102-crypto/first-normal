import { buildHide, buildHard, PRIMS } from '/home/claude/r3-wolf/stillfall/play/js/wolfbody.js';
for (const h of [3, 2.3, 2]) { const t=performance.now(); const H=buildHide(h); console.log('h',h,'ms',Math.round(performance.now()-t),'verts',H.pos.length/3,'tris',H.idx.length/3); }
const t=performance.now(); const R=buildHard(); console.log('hard ms',Math.round(performance.now()-t), R.length, R.reduce((a,o)=>a+o.g.I.length/3,0), 'prims', PRIMS.length);
