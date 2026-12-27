__sf.V.setQuality(0); __sf.begin(6,{at:1700}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05);
window.S=__sf.s; window.P=S.p; window.C=S.items.find(o=>o.t==='ravine').cut; window.goto=(u)=>{ const q=S.p; q.s=C.a+u; q.x=C.off+92*Math.sin(u/830+C.p1)+38*Math.sin(u/337+C.p2); q.vx=0; q.vy=0; q.vs=110; };
goto(520); P.y=-82; F(14); return [P.s-C.a, P.y];
//SHOT rv_in
goto(700); P.y=-60; F(10); return [P.s-C.a, P.y, JSON.stringify(C.br)];
//SHOT rv_br
