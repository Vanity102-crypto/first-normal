globalThis.CAMX=null; const r0=V.render.bind(V); V.render=(st,dt)=>{ if(globalThis.CAMX){ const c={...st.cam,...CAMX}; st={...st,cam:c,hide:!CAMX.ship,low:0,beArm:CAMX.arm}; } return r0(st,dt); };
globalThis.BE=()=>sf.s.items.find(o=>o.t==='being');
globalThis.READY=async(k)=>{ for(let i=0;i<400;i++){ if(V.beings.L[k]?.ready) return true; await new Promise(y=>setTimeout(y,100)); } return 'not ready'; };
