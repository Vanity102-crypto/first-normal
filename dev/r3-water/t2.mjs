import { check, checkWorld } from '/home/claude/r3-water/stillfall/play/js/check.js';
import { LEVELS, STARTS, clean } from '/home/claude/r3-water/stillfall/play/js/levels.js';
const t0=Date.now();
for (const l of [...LEVELS, ...STARTS]) { const r = check(clean(l)); console.log(l.name, 'done', r.done, 't', r.t, 'hurt', r.hurt, 'rings', r.took.length+'/'+r.rings, 'miss', r.miss.length); }
console.log('ms', Date.now()-t0);
