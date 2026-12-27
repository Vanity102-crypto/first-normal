__sf.V.setQuality(0); const out=[];
for (const w of [0,1,2,3,4,5,6,7,8,9,10,13,14]) { try { __sf.begin(w,{at:1500}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.save.set.cine = w%2; F(5,0.05); out.push([w, __sf.s.mode, __sf.s.world]); } catch(e) { out.push([w,'EXC',String(e)]); } }
return JSON.stringify(out);
