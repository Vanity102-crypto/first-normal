const J='/home/claude/r3-water/stillfall/play/js/';
const { ready, start } = await import(J+'check.js'); const { deep } = await import(J+'check.js');
const { STARTS, LEVELS, clean } = await import(J+'levels.js'); const { step } = await import(J+'sim.js'); const { build } = await import(J+'course.js'); const { amp } = await import(J+'terrain.js');
const l = clean(STARTS[2]); const s0=1e5; const w = ready(l, s0); const it = build(w, s0, 1); const q = start(w, s0, 300); const c={i:0}, k=[];
const ev=(n,d)=>{ if(n.startsWith('wt_')) console.log('  ev',n, d.v?.toFixed?.(1)); };
const run=(sec, fall)=>{ const inp={fall, steer:0, dash:0, boost:false, aim:0}; for(let i=0;i<sec*120;i++){ step(q,inp,it,c,ev,{wet:false}); deep(q,w,k);} const lv=amp.sec(q.s)[9]; console.log(`${fall?'hold':'free'} ${sec}s y-lv ${(q.y-lv).toFixed(2)} vy ${q.vy.toFixed(1)} g ${q.grounded} vs ${q.vs.toFixed(0)} uw ${q.uw}`); };
run(3,false); run(1,true); run(1,true); run(0.5,false); run(1.5,false); run(3,false); run(0.4,true); run(0.3,false);
// see-through only: never goes under
const l2 = clean(STARTS[2]); l2.under=0; const w2=ready(l2,s0); const it2=build(w2,s0,1); Object.assign(q, start(w2,s0,300)); 
console.log('see only'); for (const [t,f] of [[3,false],[2,true],[1,false]]) { const inp={fall:f,steer:0,dash:0,boost:false,aim:0}; let lo=1e9; for(let i=0;i<t*120;i++){ step(q,inp,it2,{i:0},ev,{wet:false}); deep(q,w2,k); lo=Math.min(lo,q.y-amp.sec(q.s)[9]);} console.log(f?'hold':'free', t, 'lowest y-lv', lo.toFixed(2)); }
