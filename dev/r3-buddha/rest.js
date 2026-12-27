__sf.V.setQuality(0); const R=[];
for (const w of [1,2,3,5,7,8,9,10,13,14]) { try { __sf.begin(w,{at:1200}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(2); R.push(w+':'+__sf.s.mode+':'+__sf.s.world); } catch(e) { R.push(w+' ERR '+e.message); } }
return R;
