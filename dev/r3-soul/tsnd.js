__sf.V.r.render=()=>{}; __sf.begin(13,{at:1000}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=false;
const S=__sf.soul, n=S.g.snd; try { n.start(); } catch(e) { return 'start '+e; } try { await n.a.resume(); } catch(e) {}
await new Promise(r=>setTimeout(r,500)); const st=n.a?.state; const out=[]; const p=__sf.s.p;
for (const k of ['stream','tell','rise','bubble','grab','chill','drink','blow','climax','gate','slam','rear','gong','moan','breath','wake']) { try { S.sfx(k, {x:p.x+20, s:p.s+40, n:3, k:0.6, far:false}); out.push(k+':ok'); } catch(e) { out.push(k+':ERR '+e.message); } }
// how long the soul stage takes each frame, in its busiest part
__sf.begin(13,{at:4500}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true; F(100,0.05);
let tu=0, tsp=0, N=60; const ou=S.update.bind(S), os=S.step.bind(S); S.update=(a,b)=>{const t=performance.now(); ou(a,b); tu+=performance.now()-t;}; S.step=(a)=>{const t=performance.now(); os(a); tsp+=performance.now()-t;};
F(N,0.05); return JSON.stringify({audio:st, out, updateMs:(tu/N).toFixed(3), stepMsPerFrame:(tsp/N).toFixed(3), u:Math.round(__sf.s.p.s-__sf.s.s0), arms:S.flow.arms.filter(a=>a.h>0).length, climb:S.flow.climb});
