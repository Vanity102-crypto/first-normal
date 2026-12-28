// fly with the autopilot's hands but in play mode, drawing nothing, until something is true
globalThis.R=sf.rare; globalThis.PIL=(await import(process.env.PLAYJS+'/sim.js')).pilot; globalThis.CO=await import(process.env.PLAYJS+'/course.js');
globalThis.FLY=(until,max=6000,aim=null,dt=1/60)=>{ let i=0; for(;i<max;i++){ const p=sf.s.p; if(until(p)) break; if(i%6===0){ sf.input.fall=PIL(p); } const tx=aim?aim(p):CO.pathX(p.s+60); const k=Math.max(-1,Math.min(1,(tx-p.x)/20)); sf.keys.d=k>0.15; sf.keys.a=k<-0.15; sf.keys[' ']=sf.input.fall; if(globalThis.DRY!==0) { p.vio=0; p.water=Math.min(p.water,0.5); } NR(1,dt);} return i; };
globalThis.START=(w,at=0,q=0)=>{ V.setQuality(q); sf.begin(w,{at}); for(let i=0;i<120&&sf.s.mode!=='play';i++) NR(1,0.05); NR(4); return sf.s.mode; };
