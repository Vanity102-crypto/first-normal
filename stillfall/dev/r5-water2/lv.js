__sf.V.setQuality(0);
const L = await import('./js/levels.js'), Wm = await import('./js/worlds.js');
const l = L.clean(L.STARTS[2]); window.LV=l; l.things=l.things.filter(t=>t[2]<300||t[2]>2300); l.things.push(['v',50,700,0,1.4,0],['p',60,1150,0,1.2,120],['T',60,1700,0,1,0]); L.apply(l); __sf.V.remake(); __sf.begin(Wm.MADE,{at:AT}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true;
F(4,0.05); const it=__sf.s.items.filter(o=>o.wet).map(o=>o.t+' '+Math.round(o.s-__sf.s.s0)+' x'+Math.round(o.x)); const p=__sf.s.p; return it.join(',')+' | p '+Math.round(p.s-__sf.s.s0)+' y'+p.y.toFixed(1)+' x'+p.x.toFixed(1);
