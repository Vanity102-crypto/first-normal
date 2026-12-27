window.L=await import('/stillfall/play/js/levels.js'); window.W=await import('/stillfall/play/js/worlds.js');
__sf.V.setQuality(0);
window.go=(lv,at)=>{ L.apply(L.clean(lv)); __sf.V.remake(); __sf.begin(W.MADE,{at}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); };
go(L.LEVELS[2], 380); F(6,0.05);
const U=__sf.V.U, f=(k)=>{const v=U[k].value; return k+'='+(v.toArray?v.toArray().map(x=>+x.toFixed(3)).join(','):(+v).toFixed?(+v).toFixed(4):v)};
return ['uZen','uMid','uHor','uFog','uMist','uNebK','uStar','uGlow','uDisc','uSunC','uAmb','uSun','uAirC','uAirK'].map(f).join(' | ');
//SHOT b1
__sf.V.deep.star.m.visible=false; __sf.V.air.visible=false; const o=__sf.V.deep.cos; const d=o.draw.bind(o); o.draw=(st,dt,sp)=>{d(st,dt,sp); __sf.V.deep.star.m.visible=false; __sf.V.air.visible=false;}; F(3,0.05);
//SHOT b2
