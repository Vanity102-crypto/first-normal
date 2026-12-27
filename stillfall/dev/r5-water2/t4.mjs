const J='/home/claude/r5-water2/stillfall/play/js/';
const { WORLDS } = await import(J+'worlds.js'); const { build, LEN, pathX } = await import(J+'course.js'); const { amp, height, sea } = await import(J+'terrain.js');
const { newState, step, pilot, lid } = await import(J+'sim.js'); const T = await import(J+'tide.js');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
for (const wi of [1, 9]) { const W=WORLDS[wi], s0=wi*LEN; Object.assign(amp,{a:W.land,b:W.land,s0,w:900,sec:null}); sea.t=0;
  const all=build(W,s0,1000+wi*77); const o=all.find(x=>x.t==='tide'); console.log(W.name,'tide at',Math.round(o.s-s0),'H',o.H);
  for (const mode of ['auto','human','high','lazy']) for (const back of [500, 800, 1100]) {
    const it=all.map(x=>({...x})), c={i:0}; const q=newState(o.s-back); q.x=pathX(q.s); q.y=height(q.x,q.s)+30; q.vs=80; let warn=null, ev=[], hurt=0, slam=0, minDy=1e9, onFace=0;
    const E=(n,d)=>{ if(n==='wt_tide') warn=q.t; if(n==='hurt') hurt++; if(n==='wt_slam') slam++; };
    while(c.i<it.length && it[c.i].s<q.s-60) c.i++;
    const inp={fall:false,steer:0,dash:0,boost:false,aim:0};
    let met=null; for(let k=0;k<120*36;k++){ if(k%12===0){ const ap=pilot(q)&&!q.lift; inp.steer=clamp((pathX(q.s+60)-q.x)/20,-1,1);
        if(mode==='auto') inp.fall=ap;
        else if(mode==='human') { const r=warn!=null && q.t>warn+0.25; inp.fall = r ? (!q.grounded && q.t < warn+6) : ap; }
        else if(mode==='high') { inp.fall = false; }
        else inp.fall = warn!=null ? false : ap; }
      step(q,inp,it,c,E,{wet:true}); if(!met && q.tw){ const st=q.tw['k'+Math.round(o.s)]; const w=st&&T.tideAt(o,st,q.t); if(w){ const t4=T.tideH(o,w,q.x,q.s); if(w[0]+0.00011*(q.x-o.x)**2 < q.s) met={a:(q.t-st[0]).toFixed(1), dy:(q.y-height(q.x,q.s)).toFixed(0), H:w[1].toFixed(0), g:q.grounded}; } } if(q.grounded && q.wetT>0) onFace=Math.max(onFace, q.y-height(q.x,q.s)); }
    console.log(' ',mode,'from',back,'hurt',hurt,'slam',slam,'rode up to',onFace.toFixed(0),'m','end s',Math.round(q.s-o.s), 'met', JSON.stringify(met));
  }
}
