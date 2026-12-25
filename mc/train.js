const C=require('./core.js'),fs=require('fs');const n=new C.Net();let t0=Date.now();
for(let e=0;e<26;e++){const l=n.learn(C.workers(60,270,-1),e<16?.004:.0012);if(e%5==4)console.log(e+1,l.toFixed(3))}
const m=Math.max(...n.w.map(Math.abs));const q=Int8Array.from(n.w,v=>Math.round(v/m*127));fs.writeFileSync('base.json',JSON.stringify({m,q:Buffer.from(q.buffer).toString('base64')}));console.log('ms',Date.now()-t0,'max',m.toFixed(2));
