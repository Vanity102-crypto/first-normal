const J='/home/claude/r3-buddha/stillfall/play/js/';
const { WORLDS } = await import(J+'worlds.js'); const { build, LEN, pathX } = await import(J+'course.js'); const { amp, height } = await import(J+'terrain.js');
const { newState, step, pilot, hurt, DT } = await import(J+'sim.js'); const { Seated, SLAM, SWEEP, BODY } = await import(J+'buddha.js');
const i=4, s0=i*LEN; Object.assign(amp,{a:WORLDS[i].land,b:WORLDS[i].land,s0,w:900}); const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const items=build(WORLDS[i], s0, 1000+i*77), B=items.find(o=>o.t==='buddha'), bud=new Seated(), cur={i:0};
const p=newState(B.s-2200); p.x=pathX(p.s); p.y=height(p.x,p.s)+30; p.vs=110; p.k={v:1,h:1,b:1,w:1,u:1,g:1,s:0,t:0};
const input={fall:false,steer:0,dash:0,aim:0}; let n=0; const E=(n,d)=>{ if(n==="bd_slam"){ const H=bud.o.h[+d.i]; const dd=Math.hypot(H.S[0]-H.W[0],H.S[1]-H.W[1],H.S[2]-H.W[2]); console.log("  reach need",dd.toFixed(3),"have",(0.32+0.29).toFixed(3),"pit",bud.o.pit.toFixed(2),"yaw",bud.o.yaw.toFixed(2), "W",H.W.map(v=>v.toFixed(2)), "S", H.S.map(v=>v.toFixed(2))); } if(n.startsWith('bd_')||n==='hurt') { const o=bud.o; let x=''; if(o&&o.h) for(const H of o.h){ if(!H.act) continue; const a=H.act; const w=bud.world(o,H.Wr); x+=` [${a.k} t${a.t.toFixed(2)} at-ps ${(a.at-p.s)|0} ax-px ${(a.x-p.x)|0} wrist(${(w[0]-p.x)|0},${(w[1]-height(p.x,p.s))|0},${(w[2]-p.s)|0})]`; } console.log(n.padEnd(9),'ps-B',(p.s-B.s)|0,'h',(p.y-height(p.x,p.s))|0,'vs',p.vs|0, x); } };
while (p.s < B.s + 900 && n++ < 60000) { if (n%12===0) { input.fall = pilot(p) && !p.lift; input.steer = clamp((pathX(p.s+60)-p.x)/20,-1,1); } step(p,input,items,cur,E,{wet:false}); bud.step(DT,{p,items,ev:E,hurt,chill:false}); }
// reach check
{ const o=B; const H=o.h[0]; console.log('S',H.S.map(v=>v.toFixed(3)),'E',H.E.map(v=>v.toFixed(3)),'W',H.W.map(v=>v.toFixed(3)),'Wr',H.Wr.map(v=>v.toFixed(3)), 'pit',o.pit.toFixed(2),'yaw',o.yaw.toFixed(2)); }
