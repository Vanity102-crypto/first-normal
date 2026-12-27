__sf.V.setQuality(0); const out=[];
for (const w of [0,1,9,14]) { __sf.begin(w,{at:1500}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true; F(30,0.1); out.push(w+':'+__sf.s.mode+' s'+Math.round(__sf.s.p.s)); }
return out.join(' ');
//SHOT c0
const L = await import('./js/levels.js'), Wm = await import('./js/worlds.js');
const l = L.clean(L.STARTS[2]); l.sec=[]; L.apply(l); __sf.V.remake(); __sf.begin(Wm.MADE); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=false;
F(40, 1/30); __sf.keys[' ']=true; F(25,1/30); return 'y '+__sf.s.p.y.toFixed(1)+' uw '+__sf.s.p.uw;
//SHOT c1
__sf.keys[' ']=false; F(80,1/30); return 'y '+__sf.s.p.y.toFixed(1)+' uw '+__sf.s.p.uw;
