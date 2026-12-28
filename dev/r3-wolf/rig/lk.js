// frames of the fight seen from the viewer's camera, small, in a row. MV=move or 'pace', N, ST
const E=process.env, w=UP(); const mv=E.MV, N=+(E.N||12), st=+(E.ST||.35); w.tear=1; w.veil=0; if(E.RG){ w.rage=w.stage=w.hits=+E.RG; for(let i=0;i<w.stage;i++) w.slT[[0,2][i]]=w.sl[[0,2][i]]=1; }
if(mv==='pace') w.see=false, w.next=1e9; sf.s.p.s=w.b.s-3000; const cs=V.cam; const look=(c)=>{ const B=w.b, a=+(E.A||.45), d=+(E.D||3600); c.x=B.x+Math.sin(a)*d; c.s=B.s-Math.cos(a)*d; c.y=B.g+ +(E.Y||500); c.tx=B.x+ +(E.TX||0); c.ty=B.g+ +(E.TY||1000); c.ts=B.s-300; c.fov=+(E.FV||40); c.roll=0; };
const LK=w.look.bind(w); w.look=(c,dt)=>look(c); if(mv==='pace'){ w.see=true; w.pace=(p,dt)=>{ w.see=false; Object.getPrototypeOf(w).pace.call(w,p,dt); w.see=true; }; } else w.cmd(mv,sf.s.p); NR(+(E.PRE||0)); SH(0,1,1/60);
for(let i=0;i<N;i++){ NR(Math.max(1,Math.round(st*30))-1); V.maps.forEach((m)=>{m.x=null;}); V.panFull=true; F(1,1/30); shot('k_'+mv+'_'+i); }
