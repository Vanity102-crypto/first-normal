window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(1);
window.lvl=(lv,at)=>{ L.apply(L.clean(lv)); __sf.V.remake(); __sf.begin(W.MADE,{at}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); };
window.put=(o,ds,dx,dy,n=4)=>{ const p=__sf.s.p; for(let k=0;k<n;k++){ p.s=o.s-ds; p.x=o.x+dx; p.y=o.y+dy; p.vx=0; p.vy=0; __sf.frame(0.05);} };
lvl(L.STARTS[3],300); F(2,0.05); const o=SL.lay.B.find(b=>b.k==='bh'); put(o,300,-70,-35,6); return [o.R];
//SHOT hero_bh
const o=SL.lay.B.find(b=>b.k==='pl'&&!b.far&&b.ring); put(o,o.R*2.3,-(o.R+25)*Math.sign(o.x-__sf.s.p.x||1),-o.R*0.35,6); return [o.kind,o.R|0];
//SHOT hero_ring
const o=SL.lay.B.find(b=>b.k==='belt'&&b.mine!=null); put(o,150,-20,10,6); return [o.rocks.length];
//SHOT hero_belt
lvl(L.LEVELS[2],1000); F(3,0.05); const o=SL.lay.B.find(b=>b.k==='pl'&&!b.far&&b.s-__sf.s.s0>1200); put(o,o.R*2.8,-(o.R*0.9)*Math.sign(o.x-__sf.s.p.x||1),-o.R*0.1,6); return [o.kind,o.R|0];
//SHOT hero_starfall
