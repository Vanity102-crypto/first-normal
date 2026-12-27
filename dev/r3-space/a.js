window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js');
__sf.V.setQuality(0);
window.go=(lv,at)=>{ L.apply(L.clean(lv)); __sf.V.remake(); __sf.begin(W.MADE,{at}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); };
go(L.LEVELS[2], 380); F(14,0.05);
const B=(await import('/stillfall/play/js/spacelay.js')).lay.B; return [__sf.s.p.s-__sf.s.s0|0, __sf.s.p.y|0, B.length, __sf.V.deep.space];
//SHOT sf1
F(30,0.05); return [__sf.s.p.s-__sf.s.s0|0, __sf.s.p.x|0, __sf.s.p.y|0];
//SHOT sf2
