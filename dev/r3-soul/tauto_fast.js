__sf.V.r.render=()=>{}; __sf.V.setQuality(0); __sf.begin(13,{at:0}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true; const p0=__sf.s.p; p0.k={...p0.k, v:1.16, h:1.25};
const S=__sf.soul, f=S.flow; if (window.NOSTEER) S.steer=()=>null; const s0=__sf.s.s0; let minv=1e9, gates=0, inS=0, t0=performance.now(), N=0, ev=[]; const og=__sf.ev;
const kinds={}; let lastHits=0;
while (__sf.s.world===13 && N<2400) { __sf.frame(0.05); N++; const p=__sf.s.p; minv=Math.min(minv,p.vs); for(const o of f.streams) if(o.in>0.2) inS++; if (f.hits>lastHits){ ev.push('hit@'+Math.round(p.s-s0)); lastHits=f.hits; } }
gates=f.gates.filter(o=>!o.on).length;
return JSON.stringify({world:__sf.s.world, mode:__sf.s.mode, frames:N, secs:N*0.05, hits:f.hits, log:f.log, ev, gatesThrough:gates+'/'+f.gates.length, streamFrames:inS, minv:Math.round(minv), ms:Math.round((performance.now()-t0)/N), eye: Math.round(S.beasts.find(b=>b.k==='eye').s-s0)});
