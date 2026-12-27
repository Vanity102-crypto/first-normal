__sf.V.setQuality(0); __sf.begin(4,{at:1400}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05);
window.S=__sf.s; window.P=S.p; window.B=S.items.find(o=>o.t==='buddha'); window.W=(l)=>__sf.bud.world(B,l);
const o0=__sf.V.render.bind(__sf.V); window.CAM=null; __sf.V.render=(st,dt)=>o0(CAM?{...st,cam:{...st.cam,...CAM}}:st,dt);
F(1); for(let i=0;i<150&&!__sf.V.bud.g;i++) await new Promise(r=>setTimeout(r,1000)); F(1);
P.s=B.s-1700; P.x=B.x-B.sd*190; F(2);
{ const fr=W([0,0.5,1.75]), at=W([0,0.48,0]); CAM={x:fr[0],y:fr[1],s:fr[2],tx:at[0],ty:at[1],ts:at[2],roll:0,fov:52}; } F(2);
return [!!__sf.V.bud.g, B.x-B.sd, B.y];
//SHOT bd_front
{ const q=W([1.25,0.32,1.25]), a2=W([0,0.45,0]); CAM={x:q[0],y:q[1],s:q[2],tx:a2[0],ty:a2[1],ts:a2[2],roll:0,fov:52}; } F(2);
//SHOT bd_34
CAM=null; P.s=B.s-560; P.x=B.x-B.sd*192; P.y=__sf.V.U?P.y:0; P.vs=120; P.vy=0; F(2); P.y=P.y; 
let n=0; while(n++<400){ F(1,1/30); const h=__sf.bud.o&&__sf.bud.o.h[0].act; if(h&&h.k==='slam'&&h.t>1.45) break; } return [n, __sf.bud.o&&__sf.bud.o.st, P.s-B.s];
//SHOT bd_aim
let m=0; while(m++<200){ F(1,1/30); const h=__sf.bud.o.h[0].act; if(!h||h.down) break; } F(3,1/30); return [m];
//SHOT bd_slam
