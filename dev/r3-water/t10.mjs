const J='/home/claude/r3-water/stillfall/play/js/';
const C = await import(J+'check.js'); const { WORLDS } = await import(J+'worlds.js'); const { build, LEN, long } = await import(J+'course.js'); const { amp, sea } = await import(J+'terrain.js'); const { step } = await import(J+'sim.js');
for (const i of [1,2]) { const W=WORLDS[i], s0=i*LEN; Object.assign(amp,{a:W.land,b:W.land,s0,w:900,sec:null}); sea.t=0; const all=build(W,s0,1000+i*77); const it=all.map(x=>JSON.parse(JSON.stringify(x))); const q=C.start(W,s0), c={i:0}, inp={fall:false,steer:0,dash:0,boost:false,aim:0};
 const E=(n,d)=>{ if(n==='hurt'||n==='wt_slam'){ const near=it.filter(o=>Math.abs(o.s-q.s)<120).map(o=>o.t).join(','); console.log(i,n,'s',Math.round(q.s-s0),'t',q.t.toFixed(1),'near',near, JSON.stringify(d||{}).slice(0,120)); } };
 for(let n=0;n<60000&&q.s<s0+long(W)-40;n++){ if(n%12===0) C.auto?.(q,it,c,inp,W); step(q,inp,it,c,E,{wet:W.wet>0.5}); if(q.dead)break; } }
