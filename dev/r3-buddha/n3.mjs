import { sculpt, PIECES } from '/home/claude/r3-buddha/stillfall/play/js/budsculpt.js';
let tot=0; for (const k in PIECES) { const t=performance.now(); const r=sculpt(k, 430); const dt=performance.now()-t; tot+=dt; console.log(k, (r.pos.length/3)|0, 'verts', (r.idx.length/3)|0, 'tris', dt.toFixed(0),'ms'); }
console.log('total', tot.toFixed(0));
