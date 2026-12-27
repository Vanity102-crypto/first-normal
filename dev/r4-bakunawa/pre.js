const f=__sf, bak=f.bak, V=f.V; const EBB=(await import('./js/worlds.js')).EBB; const R0=V._r0||(V._r0=V.render.bind(V)); let camF=null;
const quiet=(n,dt=1/60,g)=>{ const k=V.render; V.render=()=>{V.bak.sync();}; for(let i=0;i<n;i++){ g&&g(i); f.frame(dt);} V.render=k; };
const shoot=async(name,cf,n=1,dt=1/30)=>{ V.render=(st,d)=>{ if(cf) Object.assign(st.cam,cf(st)); R0(st,d); }; V.fresh(); for(let i=0;i<n;i++) f.frame(dt); await snap(name); V.render=R0; };
const ready=async()=>{ for(let i=0;i<60&&!(V.bak.body&&V.bak.body.ready);i++) await new Promise(y=>setTimeout(y,100)); };

const {S:SEA,BASE}=await import('./js/ebb.js'); const {pathX}=await import('./js/course.js'); const {height}=await import('./js/terrain.js');
const G={connected:true,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))}; Object.defineProperty(navigator,'getGamepads',{value:()=>[G],configurable:true});
const act=async(st,rung,sec,at)=>{ f.begin(EBB,{at:at||0}); quiet(40); run(1); await ready(); if(st!=='calm'){ bak.reset(); bak.resume({st,rung}); } bak.slap=()=>{}; quiet(Math.round(sec*60)); };
