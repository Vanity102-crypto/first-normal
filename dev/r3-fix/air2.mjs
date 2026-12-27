const J='/home/claude/r3-fix/stillfall/play/js/';
const { WORLDS, ORDER } = await import(J+'worlds.js');
const { amp, height, sea } = await import(J+'terrain.js');
const { build, long, pathX, LEN } = await import(J+'course.js');
const { newState, step, pilot, DT } = await import(J+'sim.js');
const { start } = await import(J+'check.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
for (const i of ORDER) {
  const w=WORLDS[i], s0=i*LEN; Object.assign(amp,{a:w.land,b:w.land,s0,w:900,sec:w.sec||null}); sea.t=0;
  const items=build(w,s0,1000+i*77,false), L=long(w);
  for (const mode of ['up','auto']) {
    const it=JSON.parse(JSON.stringify(items)), q=start(w,s0), c={i:0}; let g=0,n=0, first=null, gates=0, run=0, best=0; const ev=(k)=>{ if(k==='gate') gates++; };
    const inp={steer:0,fall:false,boost:false,dash:0,aim:0};
    while(q.s<s0+L && n<60000){ if(n%6===0){ let t=null; for(let k=c.i;k<it.length;k++){ const o=it[k]; if(o.s>q.s+260) break; if(o.on&&o.s>q.s+10&&(o.t==='lift'||o.t==='gate'||o.t==='tunnel')&&Math.abs(o.x-q.x)<120){ t=o; break; } }
        inp.steer= t? clamp((t.x-q.x)/14,-1,1) : clamp((pathX(q.s+60)-q.x)/20,-1,1);
        if(mode==='up'){ inp.fall=false; inp.boost = q.water>=0.98 && (q.y-height(q.x,q.s))<60; } else { inp.fall=pilot(q)&&!q.lift; inp.boost=q.water>=1&&!q.fall&&n%1500<12; } }
      step(q,inp,it,c,ev,{wet:w.wet>0.5}); inp.boost=false; n++; if(q.grounded){ g++; run=0; if(first==null) first=Math.round(q.s-s0); } else { run++; best=Math.max(best,run); } }
    console.log(w.name.padEnd(8), mode.padEnd(4), 'secs', (n*DT).toFixed(0), 'ground secs', (g*DT).toFixed(1), 'first touch at', first, 'of', L, 'gates', gates, 'longest air', (best*DT).toFixed(1));
  }
}
