const sf=__sf, w=sf.warden; sf.V.setQuality(0); NR(20,1/20); w.cmd('idle', sf.s.p); NR(100,1/20);
const W=sf.V.ward; W.root.visible=false; window.__hideW=1; const o=W.update.bind(W); W.update=(a,b)=>{o(a,b); if(window.__hideW) W.root.visible=false;};
//SHOT see_hid
SH(0,1);
//SHOT see_vis
window.__hideW=0; SH(0,1); return [sf.cam?1:0, JSON.stringify(sf.s.cam)];
