const J='/home/claude/r3-water/stillfall/play/js/';
const { checkWorld } = await import(J+'check.js');
const r=checkWorld(1); console.log(JSON.stringify(Object.keys(r)), r.hurt, JSON.stringify(r.hits||r.where||r.log||'').slice(0,500));
