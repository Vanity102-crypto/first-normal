const J='/home/claude/r3-space/stillfall/play/js/';
const L=await import(J+'levels.js'); const W=await import(J+'worlds.js'); const S=await import(J+'spacelay.js'); const T=await import(J+'terrain.js');
for (const lv of [L.LEVELS[2], L.STARTS[3], L.STARTS[4]]) { const w=L.apply(L.clean(lv)); T.amp.s0=1000; const lay=S.sync(w,1000); console.log(lv.name, lay.B.map(o=>o.k+(o.far?'*':'')+'@'+Math.round(o.s-1000)+' x'+Math.round(o.x)+' y'+Math.round(o.y - T.height(o.x,o.s))+(o.R?' R'+Math.round(o.R):'')).join(' | ')); }
