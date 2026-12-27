import { WORLDS } from '/home/claude/r3-buddha/stillfall/play/js/worlds.js';
import { build, LEN, pathX } from '/home/claude/r3-buddha/stillfall/play/js/course.js';
import { amp, height } from '/home/claude/r3-buddha/stillfall/play/js/terrain.js';
const i=4, s0=i*LEN; Object.assign(amp,{a:WORLDS[i].land,b:WORLDS[i].land,s0,w:900});
const it=build(WORLDS[i], s0, 1000+i*77);
const b=it.find(o=>o.t==='buddha'); console.log({x:b.x-pathX(b.s), s:b.s-s0, y:b.y, F:b.F, sd:b.sd});
console.log(it.filter(o=>Math.abs(o.s-b.s)<800).map(o=>o.t+'@'+(o.s-b.s|0)+','+(o.x-pathX(o.s)|0)).join(' '));
for (let d=-600; d<=600; d+=100) console.log(d, height(pathX(b.s+d), b.s+d).toFixed(0), height(b.x, b.s+d).toFixed(0));
