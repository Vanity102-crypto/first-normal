import * as host from './host.mjs'; const B=await host.load('wolfbody.js');
for (const [n,g] of [['hide',()=>B.hideSteps()]]) for(let r=0;r<2;r++){ const it=g(); const t=[]; let k=0; for(;;){ const a=performance.now(); const q=it.next(); t.push([performance.now()-a,k++]); if(q.done) { globalThis.H=q.value; break; } } console.log(n,k,t.sort((a,b)=>b[0]-a[0]).slice(0,6).map(x=>x[0].toFixed(1)+'@'+x[1]).join(' ')); }
if(B.coatSteps){ for(let r=0;r<2;r++){ const it=B.coatSteps(H), t=[]; let k=0; for(;;){ const a=performance.now(); const q=it.next(); t.push([performance.now()-a,k++]); if(q.done) break; } console.log('coat',k,t.sort((a,b)=>b[0]-a[0]).slice(0,6).map(x=>x[0].toFixed(1)+'@'+x[1]).join(' ')); } }
process.exit(0);
