GO(6, 3560, 5); await READY('sleeper'); const o=BE(); NR(3); const LG=[]; let P=sf.s.p, k=1.2, on=0;
for(let i=0;i<620;i++){ P=sf.s.p; const l=sf.s.items.find(q=>q.breath&&q.s>P.s-40), ds=P.s-o.s; let X=l?l.x:o.x+14; if(ds>-150) { const Z=Math.max(0,(ds+60)/k); X=o.x+k*(82*(1-Math.exp(-Z/78))+0.02*Z); } P.vx+=(Math.max(-55,Math.min(55,(X-P.x)*1.4))-P.vx)*0.15; NR(1); if(i%18===0) LG.push([Math.round(ds),Math.round(P.x-X),Math.round(P.y-o.y),Math.round(P.vs),P.grounded?1:0].join('/')); if(ds>800) break; if(!on&&ds>-330){ on=1; SH(2,1); shot('sl_play'); } if(on===1&&ds>190){ on=2; SH(2,1); shot('sl_ride'); } }
return LG.join(' ');
//SHOT sl_after
