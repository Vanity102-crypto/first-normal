__sf.V.setQuality(1); window.__R=[]; window.onerror=(m)=>window.__R.push('ERR '+m); window.T=(await import('./js/terrain.js')); window.hold=(n)=>{ const p=__sf.s.p; for(let i=0;i<n;i++){ const g=T.height(p.x,p.s)+1.5; if(p.y>g) { p.y=g; p.vy=Math.min(p.vy,0); } __sf.frame(1/30);} };
const K=__sf.keys; for(const k in K) K[k]=false; __sf.begin(0,{at:1900}); let i=0; for(;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.1); K[' ']=true; F(8,1/10); K[' ']=false; __sf.s.p.vs=110; K.d=true; hold(8); __sf.wt.log=[]; window.__R.push('sand mode '+__sf.s.mode);
//SHOT c_sand_0
hold(3); const L=__sf.wt.log; window.__R.push('sand0 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_sand_1
hold(3); const L=__sf.wt.log; window.__R.push('sand1 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_sand_2
hold(3); const L=__sf.wt.log; window.__R.push('sand2 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_sand_3
hold(3); const L=__sf.wt.log; window.__R.push('sand3 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_sand_4
hold(3); const L=__sf.wt.log; window.__R.push('sand4 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
const K=__sf.keys; for(const k in K) K[k]=false; __sf.begin(4,{at:2300}); let i=0; for(;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.1); K[' ']=true; F(8,1/10); K[' ']=false; __sf.s.p.vs=110; K.d=true; hold(8); __sf.wt.log=[]; window.__R.push('snow mode '+__sf.s.mode);
//SHOT c_snow_0
hold(3); const L=__sf.wt.log; window.__R.push('snow0 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_snow_1
hold(3); const L=__sf.wt.log; window.__R.push('snow1 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_snow_2
hold(3); const L=__sf.wt.log; window.__R.push('snow2 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_snow_3
hold(3); const L=__sf.wt.log; window.__R.push('snow3 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_snow_4
hold(3); const L=__sf.wt.log; window.__R.push('snow4 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
const K=__sf.keys; for(const k in K) K[k]=false; __sf.begin(3,{at:1900}); let i=0; for(;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.1); K[' ']=true; F(8,1/10); K[' ']=false; __sf.s.p.vs=110; K.d=true; hold(8); __sf.wt.log=[]; window.__R.push('ash mode '+__sf.s.mode);
//SHOT c_ash_0
hold(3); const L=__sf.wt.log; window.__R.push('ash0 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_ash_1
hold(3); const L=__sf.wt.log; window.__R.push('ash1 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_ash_2
hold(3); const L=__sf.wt.log; window.__R.push('ash2 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_ash_3
hold(3); const L=__sf.wt.log; window.__R.push('ash3 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_ash_4
hold(3); const L=__sf.wt.log; window.__R.push('ash4 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
const K=__sf.keys; for(const k in K) K[k]=false; __sf.begin(1,{at:1900}); let i=0; for(;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.1); K[' ']=true; F(8,1/10); K[' ']=false; __sf.s.p.vs=110; K.d=true; hold(8); __sf.wt.log=[]; window.__R.push('water mode '+__sf.s.mode);
//SHOT c_water_0
hold(3); const L=__sf.wt.log; window.__R.push('water0 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_water_1
hold(3); const L=__sf.wt.log; window.__R.push('water1 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_water_2
hold(3); const L=__sf.wt.log; window.__R.push('water2 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_water_3
hold(3); const L=__sf.wt.log; window.__R.push('water3 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
//SHOT c_water_4
hold(3); const L=__sf.wt.log; window.__R.push('water4 contacts '+L.length+' d '+(L.length?Math.max(...L.map(c=>c.d)).toFixed(2):0)+' kind '+(L[0]&&L[0].kind)+' roll '+(__sf.V.wtR||0).toFixed(2)+' k '+__sf.wt.k.toFixed(2)); __sf.wt.log=[];
return window.__R.join('\n');