const J='/home/claude/r3-fix/stillfall/play/js/';
const { WORLDS, DEEP } = await import(J+'worlds.js');
await import(J+'fathom.js');
const { amp, height, sea } = await import(J+'terrain.js');
const { pathX, LEN } = await import(J+'course.js');
const w=WORLDS[DEEP], s0=DEEP*LEN; Object.assign(amp,{a:w.land,b:w.land,s0,w:900,sec:w.sec||null}); sea.t=0;
let lo=1e9, at=0; for(let s=0;s<9400;s+=20){ for(let dx=-120;dx<=120;dx+=20){ const h=height(pathX(s0+s)+dx,s0+s); if(h<lo){lo=h;at=s;} } }
console.log('lowest floor near the path', lo.toFixed(0), 'at', at);
let hs=[]; for(let s=4400;s<7100;s+=300) hs.push(Math.round(height(pathX(s0+s),s0+s))); console.log(hs.join(' '));
const { step, DT } = await import(J+'sim.js'); const { build } = await import(J+'course.js'); const { start, deep } = await import(J+'check.js');
const it=build(w,s0,1000+DEEP*77,false), q=start(w,s0), c={i:0}, k=w.parts.map(()=>0); let min=0,n=0; const inp={steer:0,fall:true,boost:false,dash:0,aim:0};
while(q.s<s0+9400&&n<80000){ inp.steer=Math.max(-1,Math.min(1,(pathX(q.s+60)-q.x)/20)); inp.fall=true; step(q,inp,it,c,()=>{}, {wet:false}); deep(q,w,k); n++; if(q.y<min){min=q.y;} if(n%1200===0) console.log('t',(n*DT).toFixed(0),'s',Math.round(q.s-s0),'y',Math.round(q.y),'floor',Math.round(height(q.x,q.s))); }
console.log('deepest', min.toFixed(0));
