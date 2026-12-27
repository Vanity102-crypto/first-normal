const sf=__sf, V=sf.V; V.setQuality(0); sf.begin(8,{at:600}); for(let i=0;i<40&&sf.s.mode!=='play';i++) sf.frame(0.05); F(5);
V.skin.set('ember'); F(3); const r={};
sf.ev('slap',{n:1,over:false}); F(3); r.one=[V.gone, V.wings[0].visible, V.wings[1].visible, V.trails[0].m.visible, V.trails[1].m.visible];
// sparks only off the wing that is left: count where they come from
const cnt=[0,0]; const op=V.part.bind(V); V.part=(x,...a)=>{ const t1=V.trails[1].h[0], t0=V.trails[0].h[0]; if(t1&&x===t1[0]) cnt[1]++; else if(t0&&x===t0[0]) cnt[0]++; return op(x,...a); };
for(let i=0;i<20;i++) V.skin.pose({p:sf.s.p, hide:false}, 0.05); r.sparksOne=cnt.slice();
sf.ev('slap',{n:2,over:false}); F(3); cnt[0]=cnt[1]=0; for(let i=0;i<20;i++) V.skin.pose({p:sf.s.p, hide:false}, 0.05); V.part=op; r.sparksNone=cnt.slice(); r.two=[V.gone, V.halo.visible, V.trails[0].m.visible, V.trails[1].m.visible];
// cross into the next world
const w0=sf.s.world; const p=sf.s.p; p.s=sf.s.s0+ (sf.s.items.find(o=>o.t==='portal')?.s - sf.s.s0 || 0) - 60; let n=0; while(sf.s.world===w0 && n<400){ sf.frame(0.05); n++; }
r.cross=[w0, sf.s.world, n, V.gone, V.wings[0].visible, V.wings[1].visible, V.halo.visible, +V.grow.toFixed(2)]; F(20); r.after=[V.grow, V.wings[0].scale.x.toFixed(2)];
return JSON.stringify(r);
