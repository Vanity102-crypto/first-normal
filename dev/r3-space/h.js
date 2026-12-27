window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(0);
window.lvl=(lv,at)=>{ L.apply(L.clean(lv)); __sf.V.remake(); __sf.begin(W.MADE,{at}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); };
window.put=(o,ds,dx,dy)=>{ const p=__sf.s.p; for(let k=0;k<3;k++){ p.s=o.s-ds; p.x=o.x+dx; p.y=o.y+dy; p.vx=0; p.vy=0; __sf.frame(0.05);} };
lvl(L.STARTS[3],300); F(2,0.05); const o=SL.lay.B.find(b=>b.k==='pl'&&!b.far&&b.mine==null); put(o,o.R*2.6,-(o.R+10)*Math.sign(o.x||1)*0.6,-o.R*0.2); F(3,0.05); return [o.kind];
//SHOT ring
const o=SL.lay.B.find(b=>b.k==='neb'); put(o,o.R*2.2,0,40); F(3,0.05); return [o.R|0];
//SHOT nebout
const o=SL.lay.B.find(b=>b.k==='bh'); put(o,260,-60,-20); F(3,0.05); return [o.R|0];
//SHOT bh
