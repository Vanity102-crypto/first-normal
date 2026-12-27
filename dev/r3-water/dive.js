const L = await import('./js/levels.js'), Wm = await import('./js/worlds.js');
L.apply(L.clean(L.STARTS[2])); __sf.V.remake(); __sf.begin(Wm.MADE); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05);
const s=__sf.s, p=s.p, out=[]; const sec=(await import('./js/terrain.js')).amp.sec; const lv=()=>sec(p.s)[9];
const rec=(t)=>out.push(t+': y-lv '+(p.y-lv()).toFixed(1)+' g '+p.grounded+' vy '+p.vy.toFixed(1)+' vs '+p.vs.toFixed(0));
for(let i=0;i<60;i++){ __sf.frame(1/30); } rec('glide 2s');
__sf.input.fall=true; for(let i=0;i<30;i++){ __sf.frame(1/30);} rec('hold 1s');
for(let i=0;i<30;i++){ __sf.frame(1/30);} rec('hold 2s');
__sf.input.fall=false; for(let i=0;i<20;i++){ __sf.frame(1/30);} rec('release .7s');
for(let i=0;i<40;i++){ __sf.frame(1/30);} rec('release 2s');
for(let i=0;i<60;i++){ __sf.frame(1/30);} rec('release 4s');
return out.join('\n');
//SHOT dive1
