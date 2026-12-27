globalThis.UP=(anim='stand')=>{const w=sf.warden; V.setQuality(0); NR(3); w.st='fight'; w.T=0; w.next=1e9; w.anim=anim; w.life=1; w.aw=[1,1,1]; w.sl=[0,0,0]; w.slT=[0,0,0]; w.gate.want=1; w.gate.bars=1; for(const r of w.rings) r.up=1; w.b.yaw=0; NR(25,1/20); V.ward.fx2.gloom=1; V.ward.fx2.ck=1; return w;};
globalThis.CAM=(a,e,d,ty=0,h=0)=>{sf.warden.seeCam={a,e,d,ty,h};};
