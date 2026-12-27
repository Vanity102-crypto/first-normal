__sf.V.setQuality(0);
__sf.begin(1,{at: 2900}); for(let i=0;i<40&&__sf.s.mode!=='play';i++) __sf.frame(0.05); __sf.auto=true; F(6,0.05);
const o = __sf.s.items.find(x=>x.t==='tide'); window.o=o; window.put=(a, ahead)=>{ const p=__sf.s.p, k='k'+Math.round(o.s); (p.tw||(p.tw={}))[k]=[p.t-a, 0]; const s1 = p.s + ahead + o.c*a; p.tw[k][1]=s1; p.tw[k][2]=1; };
put(0.7, 1300); F(3,0.03); return 'ok';
//SHOT tx1
put(3.6, 520); F(3,0.03); return 'ok';
//SHOT tx2
put(5.6, 200); F(3,0.03); return 'ok';
//SHOT tx3
put(11.5, 160); F(3,0.03); return 'ok';
//SHOT tx4
