import * as M from '/home/claude/r3-buddha/stillfall/play/js/budsculpt.js';
for (const k of ['legs','head']) { const P=M.PIECES[k], f=P.f; let n=0; P.f=(x,y,z)=>{n++; return f(x,y,z);}; const t=performance.now(); M.sculpt(k); console.log(k,n,(performance.now()-t).toFixed(0)); P.f=f;
 let t2=performance.now(); for(let i=0;i<200000;i++) f(Math.random()*.5,Math.random()*.5,Math.random()*.3); console.log(' per eval us', ((performance.now()-t2)/200).toFixed(2)); }
