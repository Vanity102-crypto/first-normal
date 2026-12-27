window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(0);
const lv=JSON.parse(JSON.stringify(L.STARTS[3])); lv.things=[['O',-40,700,200,1.6,10],['Q',0,1300,40,1,150],['U',30,2000,120,1.2,150],['V',-60,2700,260,1,0],['Z',0,3200,80,1,100],['X',0,1700,60,1,0]];
window.lv=lv; L.apply(L.clean(lv)); __sf.V.remake(); __sf.begin(W.MADE,{at:300}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05);
window.near=(k,ds,dx,dy)=>{ const o=SL.lay.B.find(b=>b.k===k&&b.mine!=null); const p=__sf.s.p; p.s=o.s-ds; p.x=o.x+dx; p.y=o.y+dy; p.vx=0; p.vy=0; __sf.frame(0.05); __sf.frame(0.05); p.s=o.s-ds; p.x=o.x+dx; p.y=o.y+dy; return o; };
F(2,0.05); const o=near('pl',260,-150,-60); F(5,0.05); const P=__sf.V.deep.cos.pl[0]; return [P.a.visible, P.u.uAt.value.toArray(), P.u.uC.value.toArray().map(x=>x|0), P.a.scale.x];
//SHOT planet3
const o=near('neb',260,0,0); F(5,0.05); return [o.R];
//SHOT neb2
const o=SL.lay.B.find(b=>b.k==='com'&&b.mine!=null); const p=__sf.s.p; const want=27.9; p.t=want-0.8; p.s=o.s-150; p.x=o.x-60; p.y=o.y+5; F(1,0.05); p.t=want-0.6; p.s=o.s-150; p.x=o.x-60; p.y=o.y+5; F(4,0.05); return [p.t];
//SHOT comet2
