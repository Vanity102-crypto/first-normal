__sf.V.setQuality(0); const R=[];
for (const w of [0,1,2,3,4,5,6,7,8,9,10,13,14]) { try { __sf.begin(w,{at:1200}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(6); R.push(w+':'+__sf.s.mode+':'+__sf.s.world); } catch(e) { R.push(w+' ERR '+e.message); } }
__sf.save.set.cine=1; __sf.begin(4,{at:1400}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(6); __sf.save.set.cine=0;
__sf.begin(6,{at:1400}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(6);
return R;
//SHOT allw
const Lv=await import('./js/levels.js'); const l=Lv.fresh(); l.look=0; l.things=[['V',0,1400,0,1,60],['X',-170,3000,0,1,0]]; Lv.apply(l); __sf.V.remake();
const MADE=(await import("./js/worlds.js")).MADE;
__sf.begin(MADE,{at:900}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(10);
const it=__sf.s.items; return ['made', MADE, __sf.s.world, __sf.s.mode, it.filter(o=>o.t==='buddha').length, (await import('./js/cut.js')).CUT.L.length];
//SHOT made
