__sf.V.setQuality(0); const R=__sf.V.r, rr=R.render; const L = await import('./js/levels.js'), Wm = await import('./js/worlds.js'); const l = L.clean(L.STARTS[2]); l.things=l.things.filter(t=>t[2]<300||t[2]>2300); l.things.push(['v',50,700,0,1.4,0],['p',60,1150,0,1.2,120],['T',60,1700,0,1,0]); L.apply(l); __sf.V.remake();
const out=[]; for (const [at,n] of [[620,4],[1080,2],[1690,60]]) { R.render=()=>{}; __sf.begin(Wm.MADE,{at}); for(let i=0;i<30&&__sf.s.mode!=='play';i++) __sf.frame(0.15); __sf.auto=true; F(n,0.1); R.render=rr; F(1,0.1); out.push(at+':'+__sf.s.mode); }
__sf.keys[' ']=true; __sf.auto=false; R.render=()=>{}; __sf.begin(Wm.MADE,{at:480}); for(let i=0;i<30&&__sf.s.mode!=='play';i++) __sf.frame(0.15); F(14,0.15); R.render=rr; F(1,0.1); out.push('under:'+__sf.s.p.uw); __sf.keys[' ']=false;
return out.join(' ');
//SHOT q1
