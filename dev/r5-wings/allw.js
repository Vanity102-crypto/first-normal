__sf.V.setQuality(0); const r=[]; window.onerror=(m)=>r.push('ERR '+m);
for (const w of [0,1,2,3,4,5,6,7,8,9,10,13,14]) { try { const K=__sf.keys; for(const k in K) K[k]=false; __sf.begin(w,{at:1500}); for(let i=0;i<60&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.wt.log=[]; K[' ']=true; K.a=true; __sf.save.set.cine=1; F(10,1/20); __sf.save.set.cine=0; K.a=false; K.d=true; F(10,1/20); K[' ']=false; K.d=false; r.push(w+' '+__sf.s.mode+' s '+Math.round(__sf.s.p.s-__sf.s.s0)+' dead '+__sf.s.p.dead+' contacts '+__sf.wt.log.length+' '+((__sf.wt.log[0]||{}).kind||'')); } catch(e) { r.push(w+' EXC '+e.message); } }
window.__r=r;


//SHOT allw_end
return window.__r.join('\n');
