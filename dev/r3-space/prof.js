window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(0);
L.apply(L.clean(L.LEVELS[2])); __sf.V.remake(); __sf.begin(W.MADE,{at:500}); for(let k=0;k<40&&__sf.s.mode!=='play';k++) __sf.frame(0.05); F(3,0.05);
const T=(f,n=300)=>{ for(let i=0;i<20;i++) f(); const t0=performance.now(); for(let i=0;i<n;i++) f(); return ((performance.now()-t0)/n*1000).toFixed(1)+'us'; };
const c=__sf.V.deep.cos, st={cam:__sf.s.cam,p:__sf.s.p}, p={...__sf.s.p};
const out={ draw:T(()=>c.draw(st,0.016,1)), sync:T(()=>SL.sync(W.WORLDS[W.MADE], __sf.V.deep.b0())), move:T(()=>{ const q={...p}; SL.move(q,()=>{},false); }), falls:T(()=>c.falls(st.cam,0.016,1,__sf.V.O)) };
const r=__sf.V.r, keep=r.render; r.render=()=>{}; out.frame=T(()=>__sf.frame(1/60),200); const dd=c.draw; c.draw=()=>{}; out.frameNoDraw=T(()=>__sf.frame(1/60),200); c.draw=dd; const mv=c.move; c.move=()=>{}; out.frameNoMove=T(()=>__sf.frame(1/60),200); c.move=mv; r.render=keep;
out.B=SL.lay.B.length; return JSON.stringify(out);
