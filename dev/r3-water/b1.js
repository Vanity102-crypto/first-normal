__sf.V.setQuality(0);
const L = await import('./js/levels.js'), Wm = await import('./js/worlds.js');
const l = L.clean(L.STARTS[2]); l.sec=[]; L.apply(l); __sf.V.remake(); __sf.begin(Wm.MADE); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05);
F(50, 1/30); const p=__sf.s.p; return 'y '+p.y.toFixed(1)+' g '+p.grounded+' wetT '+p.wetT;
//SHOT u1
__sf.keys[' ']=true; F(25,1/30); return 'y '+__sf.s.p.y.toFixed(1)+' uw '+__sf.s.p.uw;
//SHOT u2
__sf.keys[' ']=false; F(80,1/30); return 'y '+__sf.s.p.y.toFixed(1)+' uw '+__sf.s.p.uw;
//SHOT u3
