__sf.V.setQuality(0); __sf.soul.hatch(); await new Promise(r=>setTimeout(r,14000));
const go=(at)=>{ __sf.begin(13,{at}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true; }; window.go=go; window.U=()=>Math.round(__sf.s.p.s-__sf.s.s0);
go(380); F(60,0.05); return [U(), __sf.soul.flow.hits];
//SHOT s1
go(1640); F(34,0.05); return [U(), __sf.soul.flow.hits, __sf.soul.flow.figs.filter(o=>o.st!=='wait'&&o.st!=='gone').map(o=>o.st[0]+Math.round(o.s-__sf.s.s0)).join(',')];
//SHOT s2
go(4520); F(118,0.05); return [U(), __sf.soul.flow.hits, __sf.soul.flow.climb, __sf.soul.flow.arms.filter(a=>a.h>0).length];
//SHOT s3
while(__sf.s.world===13 && U()<5800) __sf.frame(0.05); return [U(), __sf.soul.flow.hits, __sf.soul.form];
//SHOT s4
