window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(0);
L.apply(L.clean(L.LEVELS[2])); __sf.V.remake(); __sf.begin(W.MADE,{at:500}); for(let k=0;k<40&&__sf.s.mode!=='play';k++) __sf.frame(0.05); F(8,0.05); return [innerWidth, innerHeight];
//SHOT phone
// JavaScript time per frame, with the picture stubbed out: a space part against a plain world
const r=__sf.V.r, keep=r.render; r.render=()=>{}; const time=(n)=>{ const t0=performance.now(); for(let i=0;i<n;i++) __sf.frame(1/60); return (performance.now()-t0)/n; };
time(30); const a=time(200); const c=__sf.V.deep.cos, d=c.draw; c.draw=function(st,dt,sp){ this.off(); }; const b=time(200); c.draw=d;
__sf.begin(0,{at:600}); for(let k=0;k<40&&__sf.s.mode!=='play';k++) __sf.frame(0.05); time(30); const w0=time(200); r.render=keep;
return ['space part ms/frame', a.toFixed(3), 'same with space.js off', b.toFixed(3), 'world 0', w0.toFixed(3)];
//SHOT after
