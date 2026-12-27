__sf.V.setQuality(0);
const C = await import('./js/course.js'); 
__sf.begin(1,{at: 2350}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true;
const o = __sf.s.items.find(x=>x.t==='tide'); const p=__sf.s.p; let k=0; while(p.s < o.s+5 && k++<200) __sf.frame(0.1);
F(20, 0.1); return 'tw '+JSON.stringify(p.tw)+' y '+p.y.toFixed(0)+' s '+(p.s-o.s).toFixed(0);
//SHOT tw1
F(25, 0.1); return 'y '+p.y.toFixed(0);
//SHOT tw2
F(18, 0.1); return 'y '+p.y.toFixed(0)+' g '+p.grounded;
//SHOT tw3
F(8, 0.1); return 'y '+p.y.toFixed(0)+' g '+p.grounded;
//SHOT tw4
