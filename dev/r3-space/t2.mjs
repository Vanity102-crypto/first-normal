import { fly } from './sim.mjs'; const L = await import('/home/claude/r3-space/stillfall/play/js/levels.js'); const S = await import('/home/claude/r3-space/stillfall/play/js/spacelay.js');
S.lay.fx = (k, d) => console.log('fx', k, d && JSON.stringify({ x: d.x | 0, y: d.y | 0, s: (d.s - 10000) | 0, r: d.r, px: d.px | 0, py: d.py | 0 }));
const r = fly(L.LEVELS[2], { bot: 'human', to: 600 }); console.log(JSON.stringify(r));
console.log(S.lay.B.filter(o=>o.k==='pl').map(o=>[o.x|0,o.y|0,o.s-10000|0,o.R|0,o.far]));
