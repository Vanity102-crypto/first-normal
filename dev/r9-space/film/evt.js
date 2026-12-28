const f=__sf; const {MOORING}=await import('./js/worlds.js'); f.begin(MOORING); quiet(30); const S=f.snd; if(!S) return 'no snd '+Object.keys(f).join(' ');
const {KlinSnd}=await import('./js/klinsnd.js'); const A=S.a; const st=A&&A.state; const k=f.V.klin.b; const o=new KlinSnd(S); const bad=[]; const p=f.s.p;
const evs='quake rise well him eyes shout flinch moor bite cut crash miss missq volley land raise slam focus burn rack stand through hoop knock beat near strike fall in free draw shut'.split(' '); for(const e of evs) try{ o.ev('kl_'+e,{x:p.x,s:p.s+100,n:3,k:1,tell:3},p);}catch(x){bad.push(e+': '+x.message)}
for(const m of ['rise','war','fall','heart','free']) for(const r of [1,3,5,6]) try{ o.b={T:5,rung:r,st:'tide',p}; o.mode=m;o.n=0;o.next=A.currentTime+1; for(let i=0;i<96;i++) o.play(A.currentTime+0.1+i*0.001);}catch(x){bad.push(m+r+': '+x.message)}
return [st,bad];
