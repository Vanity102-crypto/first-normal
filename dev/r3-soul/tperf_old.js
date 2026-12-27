__sf.V.r.render=()=>{}; const S=__sf.soul, f=S.flow||{sprites(){},step(){}}; const res={};
for (const at of [1000, 2600, 3500]) { __sf.begin(13,{at}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true; F(at===3500?100:40,0.05);
 const T={u:0,sp:0,dr:0,st:0,fs:0,fr:0}, w=(o,k,n)=>{const g=o[k].bind(o); o[k]=(...a)=>{const t=performance.now(); const r=g(...a); T[n]+=performance.now()-t; return r;}; return g;};
 const g1=w(S,'update','u'), g2=w(f,'sprites','sp'), g3=w(S,'draw','dr'), g4=w(S,'step','st'), g5=w(f,'step','fs'); const t0=performance.now(); F(40,0.05); T.fr=performance.now()-t0;
 S.update=g1; f.sprites=g2; S.draw=g3; S.step=g4; f.step=g5; res[at]=Object.fromEntries(Object.entries(T).map(([k,v])=>[k,(v/40).toFixed(2)])); res[at].rings=S.rings.length; res[at].n=S.sq.instanceCount; }
return JSON.stringify(res);
