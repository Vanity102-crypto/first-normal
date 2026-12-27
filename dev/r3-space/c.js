window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(0);
const lv=JSON.parse(JSON.stringify(L.STARTS[3])); lv.things=[['O',-40,700,200,1.6,100],['Q',0,1300,40,1,150],['U',30,2000,120,1.2,150],['V',-60,2700,260,1,0],['Z',0,3200,80,1,100],['X',0,1700,60,1,0]];
window.lv=lv; L.apply(L.clean(lv)); __sf.V.remake(); __sf.begin(W.MADE,{at:300}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05);
window.near=(k,ds,dx,dy)=>{ const o=SL.lay.B.find(b=>b.k===k&&b.mine!=null); const p=__sf.s.p; p.s=o.s-ds; p.x=o.x+dx; p.y=o.y+dy; p.vx=0; p.vy=0; __sf.frame(0.05); __sf.frame(0.05); p.s=o.s-ds; p.x=o.x+dx; p.y=o.y+dy; return o; };
F(2,0.05); const o=near('pl',330,-140,-30); F(6,0.05); return [SL.lay.B.length, o.R, o.kind, !!o.ring];
//SHOT planet
const o=near('belt',160,10,0); F(6,0.05); return [o.rocks.length];
//SHOT belt
const o=near('bh',220,-30,10); F(6,0.05); return [o.R];
//SHOT hole
const o=near('sun',300,60,-60); F(6,0.05); return [o.R];
//SHOT sun
