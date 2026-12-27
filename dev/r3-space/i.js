window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js'); window.SL=await import('/stillfall/play/js/spacelay.js');
__sf.V.setQuality(0);
window.lvl=(lv,at)=>{ L.apply(L.clean(lv)); __sf.V.remake(); __sf.begin(W.MADE,{at}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); };
lvl(L.STARTS[3],300); F(2,0.05);
const o=SL.lay.B.find(b=>b.k==='com'&&!b.far); const v=[0,0,0,0]; let tt=0; for(let t=0;t<60;t+=0.05){ SL.cometAt(o,t,v); if(Math.abs(v[0]-(o.x+40))<3){tt=t;break;} }
const p=__sf.s.p; for(let k=0;k<4;k++){ p.t=tt-0.2+k*0.05; p.s=o.s-170; p.x=o.x-30; p.y=o.y-25; p.vx=0; p.vy=0; __sf.frame(0.05); } return [tt, o.L|0, o.r];
//SHOT comet3
const c=__sf.V.deep.cos; c.fallT=0; const p=__sf.s.p; p.y+=300; p.vy=30; F(3,0.05); c.fallT=0; F(3,0.05); return [c.fall.length, c.flare.visible, c.flare.geometry.instanceCount];
//SHOT sky
