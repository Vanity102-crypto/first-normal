import { LEVELS, STARTS, clean, apply } from '/home/claude/r3-water/stillfall/play/js/levels.js';
for (const l of [...LEVELS, ...STARTS]) { const c = clean(l); const ps=[c,...c.sec]; console.log(c.name, ps.map(p=>`${p.kind}/${p.see}${p.under}/d${p.dep}`).join(' ')); const w=apply(c); if (w.sec) { const Q=w.sec(w.sec.at??0); } }
