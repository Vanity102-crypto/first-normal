window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(0);
window.lvl=(lv,at)=>{ L.apply(L.clean(lv)); __sf.V.remake(); __sf.begin(W.MADE,{at}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); };
window.put=(o,ds,dx,dy)=>{ const p=__sf.s.p; for(let k=0;k<3;k++){ p.s=o.s-ds; p.x=o.x+dx; p.y=o.y+dy; p.vx=0; p.vy=0; __sf.frame(0.05);} };
lvl(L.STARTS[3],300); F(2,0.05); const o=SL.lay.B.find(b=>b.k==='pl'&&!b.far&&b.mine==null); put(o,o.R*2.6,-(o.R+10)*Math.sign(o.x||1)*0.6,-o.R*0.2); F(3,0.05);
// how long space takes per frame in JavaScript
const c=__sf.V.deep.cos, t0=performance.now(); for(let i=0;i<50;i++) c.draw({cam:__sf.s.cam,p:__sf.s.p},0.016,1); const ms=(performance.now()-t0)/50; return [o.kind,o.R|0,!!o.ring,o.moons.length,'draw ms',ms.toFixed(3)];
//SHOT kind1
const o=SL.lay.B.filter(b=>b.k==='pl'&&!b.far&&b.mine==null)[1]; put(o,o.R*2.2,(o.R*1.2)*-Math.sign(o.x||1),o.R*0.15); F(3,0.05); return [o.kind,o.R|0,!!o.ring];
//SHOT kind2
const o=SL.lay.B.find(b=>b.k==='pl'&&!b.far&&b.mine==null); put(o,o.R*0.4,-(o.R*1.12)*Math.sign(o.x-__sf.s.p.x||1),0); F(3,0.05); return [SL.lay.skim, o.A-o.R];
//SHOT skim
const o=SL.lay.B.find(b=>b.k==='sun'); put(o,o.R*4.5,o.R*1.6,-o.R*0.6); F(3,0.05); return [o.R];
//SHOT sun2
lvl(L.LEVELS[2],120); F(10,0.05); return [__sf.s.p.y|0];
//SHOT starfall
