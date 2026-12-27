const J='/home/claude/r3-water/stillfall/play/js/';
const { ready, start, deep } = await import(J+'check.js'); const { clean, STARTS } = await import(J+'levels.js'); const { step, pilot } = await import(J+'sim.js'); const { build, pathX } = await import(J+'course.js'); const { amp, height } = await import(J+'terrain.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
for (const [name, see, under, thing] of [['whirl lake',1,1,'v'],['whirl murky',0,1,'v'],['whirl floor',1,0,'v'],['pool',1,0,'p'],['tide lake',1,1,'T'],['tide sea',0,0,'T']]) {
  const l = clean(STARTS[1]); l.see=see; l.under=under; if (!see && !under) { l.land=[4,6,0,0,0,70,0,50,20]; } l.things = [[thing, 0, 1500, 0, 1, 100]]; const s0=1e5; const w=ready(l,s0); const it=build(w,s0,1); const o=it.find(x=>x.wet); o.x = pathX(o.s); 
  for (const how of ['straight','steer out','auto']) { const q=start(w,s0,1000), c={i:0}, k=[]; let ev={}; const E=(n)=>{ ev[n]=(ev[n]||0)+1; }; const inp={fall:false,steer:0,dash:0,boost:false,aim:0}; let minvs=1e9, maxy=-1e9;
    for(let n=0;n<120*30 && q.s < o.s + 900;n++){ if(n%12===0){ inp.steer = how==='steer out' && Math.abs(q.s-o.s)<80 ? 1 : clamp((pathX(q.s+60)-q.x)/20,-1,1); inp.fall = how==='auto' ? pilot(q) : false; } step(q,inp,it,c,E,{wet:false}); deep(q,w,k); if (Math.abs(q.s-o.s)<(o.R||o.L||300)) { minvs=Math.min(minvs,q.vs); maxy=Math.max(maxy,q.y-(amp.sec(q.s)[10]>0.5?amp.sec(q.s)[9]:height(q.x,q.s))); } }
    console.log(name, how, 'passed', q.s>=o.s+900, 'min speed', minvs.toFixed(0), 'max above water', maxy.toFixed(0), JSON.stringify(ev)); }
}
