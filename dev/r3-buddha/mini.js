__sf.V.setQuality(0); const R=[];
for (const w of [0,4,6]) { try { __sf.begin(w,{at:1200}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(3); R.push(w+':'+__sf.s.mode+':'+__sf.s.world); } catch(e) { R.push(w+' ERR '+e.message); } }
const Lv=await import('./js/levels.js'); const l=Lv.fresh(); l.look=0; l.things=[['V',0,1400,0,1,60],['X',-170,3000,0,1,0]]; Lv.apply(l); __sf.V.remake();
const MADE=(await import('./js/worlds.js')).MADE;
__sf.begin(MADE,{at:900}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(3);
const it=__sf.s.items; R.push(['made', MADE, __sf.s.world, __sf.s.mode, it.filter(o=>o.t==='buddha').length, (await import('./js/cut.js')).CUT.L.length].join(' ')); return R;
