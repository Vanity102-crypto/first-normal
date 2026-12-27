import { WORLDS } from '/home/claude/r3-buddha/stillfall/play/js/worlds.js';
import { build, LEN, pathX } from '/home/claude/r3-buddha/stillfall/play/js/course.js';
import { amp, height } from '/home/claude/r3-buddha/stillfall/play/js/terrain.js';
import { CUT } from '/home/claude/r3-buddha/stillfall/play/js/cut.js';
const i=6, s0=i*LEN; Object.assign(amp,{a:WORLDS[i].land,b:WORLDS[i].land,s0,w:900});
const it=build(WORLDS[i], s0, 1000+i*77);
const c=CUT.L[0]; console.log(c, it.filter(o=>o.t==='ravine').length);
for (const u of [0,100,190,400,800,1200,1400,1560]) { const s=c.a+u, x=pathX(s); console.log(u, [-60,-40,-30,-20,0,20,30,40,60].map(d=>height(x+d,s).toFixed(0)).join(' ')); }
console.log(it.filter(o=>o.s>c.a-50&&o.s<c.b+50).map(o=>o.t+(o.k?':'+o.k:'')+'@'+(o.s-c.a|0)+','+(o.x-pathX(o.s)|0)).join(' '));
