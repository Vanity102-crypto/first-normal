const J='/home/claude/r3-water/stillfall/play/js/';
const { WORLDS } = await import(J+'worlds.js'); const { build, LEN, pathX, long } = await import(J+'course.js'); const { amp, height, sea } = await import(J+'terrain.js');
const { newState, step, pilot } = await import(J+'sim.js'); const { start } = await import(J+'check.js'); const T = await import(J+'tide.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)); const i=1, W=WORLDS[i], s0=i*LEN; Object.assign(amp,{a:W.land,b:W.land,s0,w:900,sec:null}); sea.t=0;
const it=build(W,s0,1000+i*77).map(o=>JSON.parse(JSON.stringify(o))), q=start(W,s0), c={i:0}, inp={fall:false,steer:0,dash:0,boost:false,aim:0}; const o=it.find(x=>x.t==='tide');
const E=(n,d)=>{ if(n.startsWith('wt_')||n==='hurt') console.log(q.t.toFixed(1), n, 's', Math.round(q.s-o.s), 'up', (q.y-height(q.x,q.s)).toFixed(0), d?.t||''); };
let log=0; for(let n=0;n<60000&&q.s<s0+long(W)-40;n++){ if(n%12===0){ inp.fall=pilot(q)&&!q.lift; inp.boost=q.water>=1&&!q.fall&&Math.round(q.t*10)%120<2; inp.steer=clamp((pathX(q.s+60)-q.x)/20,-1,1);} step(q,inp,it,c,E,{wet:true});
 if (q.tw && (n%60===0 || (q.t>44.0 && q.t<44.85 && n%6===0)) && q.s>o.s-100 && q.s<o.s+1600) { const st=q.tw['k'+Math.round(o.s)], w=T.tideAt(o,st,q.t); if(w) console.log('  t',q.t.toFixed(1),'a',w[3].toFixed(1),'gap',Math.round(w[0]-q.s),'up',(q.y-height(q.x,q.s)).toFixed(0),'fall',inp.fall,'vs',q.vs.toFixed(0),'vy',q.vy.toFixed(0),'g',q.grounded,'air',q.air.toFixed(2),'face',T.tideH(o,w,q.x,q.s)[0].toFixed(0)); } }
console.log('t',q.t.toFixed(1));
