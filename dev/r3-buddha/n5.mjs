import { sculpt, PIECES } from '/home/claude/r3-buddha/stillfall/play/js/budsculpt.js';
for (const k in PIECES) { const r=sculpt(k); const m=new Map(); const I=r.idx; for(let i=0;i<I.length;i+=3) for(let e=0;e<3;e++){ const a=I[i+e], b=I[i+(e+1)%3], key=a<b?a+','+b:b+','+a; m.set(key,(m.get(key)||0)+1); } let open=0, over=0; for(const v of m.values()){ if(v===1) open++; if(v>2) over++; } 
 let lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for(let i=0;i<r.pos.length;i+=3) for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],r.pos[i+j]); hi[j]=Math.max(hi[j],r.pos[i+j]);}
 console.log(k,'open edges',open,'non-manifold',over, lo.map(v=>v.toFixed(3)).join(','), hi.map(v=>v.toFixed(3)).join(',')); }
