__sf.V.setQuality(0); const out=[];
for (const w of [0,1,9,14]) { __sf.begin(w,{at:1500}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true; F(4,0.1); out.push(w+':'+__sf.s.mode); }
const L = await import('./js/levels.js'), Wm = await import('./js/worlds.js');
const l = L.clean(L.STARTS[2]); l.sec=[]; L.apply(l); __sf.V.remake(); __sf.begin(Wm.MADE); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=false;
F(4, 1/30); __sf.keys[' ']=true; F(4,1/30); __sf.keys[' ']=false; F(4,1/30); out.push('made:'+__sf.s.mode); return out.join(' ');
