__sf.V.setQuality(0); __sf.begin(4,{at:1400}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05);
window.S=__sf.s; window.P=S.p; window.B=S.items.find(o=>o.t==='buddha');
const o0=__sf.V.render.bind(__sf.V); window.CAM=null; __sf.V.render=(st,dt)=>o0(CAM?{...st,cam:{...st.cam,...CAM}}:st,dt);
// wait for the worker
F(1); for(let i=0;i<120&&!__sf.V.bud.geo.hand;i++) await new Promise(r=>setTimeout(r,1000)); F(1);
P.s=B.s-1700; P.x=B.x-B.sd*287; F(3);
window.W=(l)=>__sf.bud.world(B,l); const fr=W([0,0.45,1.9]), at=W([0,0.5,0]); CAM={x:fr[0],y:fr[1],s:fr[2],tx:at[0],ty:at[1],ts:at[2],roll:0,fov:55}; F(2);
return [!!__sf.V.bud.g, B.x, B.y, B.s, JSON.stringify(B.F)];
//SHOT bd_front
window.W=(l)=>__sf.bud.world(B,l); const q=W([1.3,0.35,1.3]), a2=W([0,0.45,0]); CAM={x:q[0],y:q[1],s:q[2],tx:a2[0],ty:a2[1],ts:a2[2],roll:0,fov:55}; F(2);
//SHOT bd_34
