// frames of one thing he does: MV=name N=frames ST=step
const E=(globalThis.process||{}).env, w=UP(); const mv=E.MV, N=+(E.N||12), st=+(E.ST||0.15); V.setQuality(1); if(E.RG){ w.rage=+E.RG; w.stage=Math.min(2,w.rage); w.hits=w.stage; for(let i=0;i<w.stage;i++) w.slT[[0,2][i]]=w.sl[[0,2][i]]=1; V.ward.fx2.hits=w.hits; }
sf.s.p.s=w.b.s-3300; CAM(+(E.A||0.75),0.07,+(E.D||4200),-10); if(mv==='wake'){ w.st='sleep'; w.anim='sleep'; w.life=.25; w.aw=[0,0,0]; w.sl=[1,1,1]; w.slT=[1,1,1]; NR(20); V.ward.sm=null; NR(2); V.ward.fx2.gloom=0; w.cmd('idle',sf.s.p); } else if(mv!=='none') w.cmd(mv,sf.s.p);
SH(1,1,1/60); for(let i=0;i<N;i++){ const k=Math.max(1,Math.round(st*30)); NR(k-1); V.maps.forEach((m)=>{m.x=null;}); V.panFull=true; F(1,1/30); shot('m_'+mv+'_'+String(i).padStart(2,'0')); }
