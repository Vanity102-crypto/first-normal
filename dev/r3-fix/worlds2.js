const sf=__sf, V=sf.V, R0=V.render.bind(V); V.setQuality(0); const r=[]; sf.save.set.cine=1;
for(const w of [0,1,2,3,4,5,6,7,8,9,10,13,14]){ try{ V.render=()=>{}; sf.begin(w,{at:800}); let i=0; for(;i<60&&sf.s.mode!=='play';i++) sf.frame(0.05); for(let k=0;k<6;k++) sf.frame(0.05); V.render=R0; sf.frame(0.05); sf.frame(0.05); r.push(w+':'+sf.s.world+':'+sf.s.mode); }catch(e){ r.push(w+' EXC '+e.message); } }
V.render=()=>{}; sf.save.set.cine=0; sf.begin(8,{at:1500}); for(let i=0;i<60&&sf.s.mode!=='play';i++) sf.frame(0.05); V.render=R0; F(3); r.push('shelf nocine '+sf.s.mode);
return r.join(' ');
