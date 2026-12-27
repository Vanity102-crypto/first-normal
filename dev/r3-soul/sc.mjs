import { soulBeast, SOULKINDS } from '/home/claude/r3-soul/stillfall/play/js/soulbeasts.js';
for (const k of SOULKINDS) { const t=Date.now(); const g=soulBeast(k); console.log(k, g.attributes.position.count, g.index.count/3, Date.now()-t,'ms'); }
