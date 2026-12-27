window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(0); __sf.snd.start(); await new Promise(r=>setTimeout(r,300));
const errs=[]; window.addEventListener('error',e=>errs.push(String(e.message))); const res=[];
for (const i of W.ORDER) { __sf.begin(i,{at:600}); for(let k=0;k<40&&__sf.s.mode!=='play';k++) __sf.frame(0.05); for(let k=0;k<6;k++) __sf.frame(0.05); res.push(i+':'+__sf.s.mode+':'+(__sf.s.p.y|0)+':'+__sf.V.deep.cos.on); }
// space sounds through the mix: crunch, skim, ring, fling, burn, tail, fall
const S=__sf.V.deep.cos.snd; L.apply(L.clean(L.STARTS[3])); __sf.V.remake(); __sf.begin(W.MADE,{at:900}); for(let k=0;k<40&&__sf.s.mode!=='play';k++) __sf.frame(0.05); F(4,0.05);
for (const k of ['crunch','graze','ring','skim','fling','burn','tail','fall']) S.ev(k,{x:__sf.s.p.x+5,y:__sf.s.p.y,s:__sf.s.p.s+20,r:4,o:{kind:1}});
return [res.join(' '), 'audio', __sf.snd.a?.state, 'space snd ok', S.ok, 'errs', errs.join('|')];
//SHOT made
__sf.save.set.cine=1; F(10,0.05); return __sf.s.cine;
//SHOT cine
