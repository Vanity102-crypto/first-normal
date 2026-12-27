__sf.V.setQuality(0); const out=[]; const errs=[]; window.addEventListener('error',e=>errs.push(String(e.message)));
for (const w of [0,6,1,2,7,3,8,4,9,5,10,13,14]) { try { __sf.begin(w,{at:700}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true; F(10,0.05); out.push(w+':'+__sf.s.mode+':'+Math.round(__sf.s.p.s-__sf.s.s0)); } catch(e) { out.push(w+':EXC '+e.message); } }
__sf.save.set.cine=1; __sf.begin(13,{at:900}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); F(10,0.05); out.push('cine:'+__sf.s.mode);
const gl=__sf.V.r.getContext(); return JSON.stringify({out, errs, glErr: gl.getError()});
