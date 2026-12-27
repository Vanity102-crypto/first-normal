import { build, BN } from '/home/claude/r3-giant/stillfall/play/js/cyclopsbody.js';
const t=performance.now(); const o=build(+process.argv[2]||0.42); console.log('ms',Math.round(performance.now()-t),'verts',o.P.length/3,'tris',o.I.length/3);
let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9]; for(let i=0;i<o.P.length;i+=3) for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],o.P[i+k]);mx[k]=Math.max(mx[k],o.P[i+k]);} console.log(mn,mx);
const cnt=new Array(BN.length).fill(0); for(let i=0;i<o.Bi.length;i+=4) cnt[o.Bi[i]]++; console.log(BN.map((n,i)=>n+':'+cnt[i]).join(' '));
