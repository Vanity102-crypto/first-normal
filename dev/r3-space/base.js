const L=await import('/stillfall/play/js/levels.js'); window.LV=L;
__sf.V.setQuality(0);
const go=async(l,at)=>{ L.apply(L.clean(l)); __sf.V.remake(); await __sf.V.hatch(__sf.V.cast(12-1+0)); __sf.begin(__sf.s.world>=0?11:11,{at}); };
const W=await import('/stillfall/play/js/worlds.js'); window.W=W;
L.apply(L.clean(L.STARTS[3])); __sf.V.remake(); __sf.begin(W.MADE,{at:600}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(40,0.05);
return [W.MADE, __sf.s.mode, __sf.s.world, __sf.s.p.y|0, __sf.V.deep.space];
//SHOT space1
F(60,0.05); return [__sf.s.p.s|0,__sf.s.p.y|0];
//SHOT space2
L.apply(L.clean(L.LEVELS[2])); __sf.V.remake(); __sf.begin(W.MADE,{at:300}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(40,0.05); return [__sf.s.p.y|0];
//SHOT starfall1
