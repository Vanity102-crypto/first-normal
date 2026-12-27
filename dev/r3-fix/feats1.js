__sf.V.render=()=>{}; const sf=__sf, S=sf.save, f=sf.feats, r={}; S.st={}; S.won={}; const go=(w,o={})=>{ const p0=sf.s.p; sf.begin(w,o); for(let i=0;i<80&&(sf.s.p===p0||sf.s.mode!=='play');i++) sf.frame(0.05); sf.frame(0.05); };
// rolls through rings
go(0); let gs=sf.s.items.filter(o=>o.t==='gate'&&o.on).slice(0,6); let n=0;
for(const o of gs){ const p=sf.s.p; p.x=o.x; p.y=o.y; p.s=o.s-4; p.vs=70; p.vx=0; p.vy=0; p.roll=1; p.inv=1; sf.frame(0.05); sf.frame(0.05); if(!o.on) n++; }
r.rolled=[gs.length, n, S.st.rolls];
// a ring flown past close by, without going through, starts the count again
const g2=sf.s.items.find(o=>o.t==='gate'&&o.on&&o.s>sf.s.p.s+50); if(g2){ const p=sf.s.p; p.x=g2.x+25; p.y=g2.y+30; p.s=g2.s-3; p.roll=0; sf.frame(0.05); sf.frame(0.05); sf.frame(0.05); } r.afterMiss=[f.streak, S.st.rolls];
// bounce best follows the run
sf.s.run.bounce=41; sf.frame(0.05); r.bounce=S.st.bounce;
// a world in the air: from its start to its portal without touching the ground
go(4); r.legFull=f.leg.full; { const p=sf.s.p, por=sf.s.items.find(o=>o.t==='portal'); p.s=por.s-120; p.y+=400; p.vy=0; p.vs=90; let k=0; const w0=sf.s.world; while(sf.s.world===w0&&k<200){ sf.frame(0.05); k++; } r.air=[w0, sf.s.world, S.st.air, S.st.airF, k]; }
// started halfway, it does not count
go(4,{at:2000}); r.halfFull=f.leg.full;
// Fathom
go(14); sf.s.p.y=-870; sf.frame(0.05); r.deep=S.st.deep;
// whale ride, endless, distance
f.tick(0); const q=sf.s.p; q.ride={}; for(let i=0;i<27;i++) f.tick(1); q.ride=null; f.tick(0.05); r.ride=S.st.ride; r.km=+S.st.km.toFixed(3);
go(0,{drift:true}); for(let i=0;i<190;i++) f.tick(1); r.endless=S.st.endless;
// the wolf: unhurt counts, hurt does not
go(3); sf.earn('warden'); r.unhurt=!!S.won.unhurt; S.won={}; go(3); sf.ev('slap',{n:1,over:false}); sf.earn('warden'); r.hurt=[!!S.won.unhurt, S.st.wolf];
r.unlocked=sf.medals.unlocked();
return JSON.stringify(r);
