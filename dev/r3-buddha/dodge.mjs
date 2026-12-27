// the seated one: does it hit a pilot who does nothing about it, and does it miss one who reacts like a person (0.25 s late) and the autopilot?
const J='/home/claude/r3-buddha/stillfall/play/js/';
const { WORLDS } = await import(J+'worlds.js'); const { build, LEN, pathX } = await import(J+'course.js'); const { amp, height } = await import(J+'terrain.js');
const { newState, step, pilot, hurt, DT } = await import(J+'sim.js'); const { Seated, SLAM, SWEEP } = await import(J+'buddha.js');
const i=4, s0=i*LEN; Object.assign(amp,{a:WORLDS[i].land,b:WORLDS[i].land,s0,w:900});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function run(mode, dx, v0, chill=false, seed=1000+i*77) {
  const items=build(WORLDS[i], s0, seed, chill), B=items.find(o=>o.t==='buddha'), bud=new Seated(), cur={i:0};
  const p=newState(B.s-2200); p.x=pathX(p.s)+dx; p.y=height(p.x,p.s)+30; p.vs=v0; p.chill=chill; p.k={v:1,h:1,b:1,w:1,u:1,g:1,s:0,t:0};
  let hits=0, ev=[], log=[]; const E=(n,d)=>{ if(n==='hurt') { hits++; log.push('HURT@'+(p.s-B.s|0)+' y'+(p.y-height(p.x,p.s)|0)+' '+(d&&d.t)); } if(n.startsWith('bd_')) ev.push(n); };
  const input={fall:false,steer:0,dash:0,aim:0}; let n=0; const seen=[]; // what a person has seen, and when
  while (p.s < B.s + 900 && n++ < 60000) {
    if (n%12===0) { input.fall = pilot(p) && !p.lift; input.aim=0; input.steer = clamp((pathX(p.s+60)-p.x)/20,-1,1); }
    if (mode==='auto') bud.pilot(p,input);
    if (mode==='human') { const o=bud.o; if (o&&o.h) for (const H of o.h) { const a=H.act; if(!a) continue; const vis = a.sh>0.15; // the shadow is on the ground
        if (vis && !a.seenT) a.seenT=p.t; if (a.seenT && p.t-a.seenT>=0.25) { if (a.k==='slam' && !a.back) { const sd=-bud.o.sd; if (Math.abs(p.x-a.x)<60 && a.at-p.s>-90) input.steer=sd; }
          if (a.k==='sweep' && a.at-p.s>-40 && a.t < SWEEP.rise+SWEEP.aim+SWEEP.swing) { input.fall=true; input.aim=-1; } } } }
    step(p,input,items,cur,E,{wet:false}); bud.step(DT,{p,items,ev:E,hurt,chill});
  }
  return { mode, dx, v0, hits, log: log.join(' '), ev: [...new Set(ev)].join(',') };
}
for (const mode of ['none','human','auto']) for (const dx of [-40,0,40]) for (const v of [70,110,160]) { const r=run(mode,dx,v); console.log(r.mode.padEnd(6), 'dx',String(dx).padStart(4),'v',v,'hits',r.hits,r.log); }
console.log(run('none',0,110).ev);
for (const v of [70,110,160]) { const r=run('human',0,v,true); console.log('chill human v',v,'hits',r.hits); }
