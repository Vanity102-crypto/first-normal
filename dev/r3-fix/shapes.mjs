const J='/home/claude/r3-fix/stillfall/play/js/';
const { SHAPES, fragment, vertex } = await import(J+'forms.js');
for (const k in SHAPES) { const F=SHAPES[k](); const n=(g)=>g.attributes.position.count; let bad=0; for (const g of [F.body,F.wing,F.halo]) for (const v of g.attributes.position.array) if(!Number.isFinite(v)) bad++;
  const bb=F.wing.attributes.position.array; let mx=-9; for(let i=0;i<bb.length;i+=3) mx=Math.max(mx,bb[i]);
  console.log(k.padEnd(9), 'body',n(F.body),'wing',n(F.wing),'halo',n(F.halo),'rings',(F.rings||[]).length,'bad',bad,'wing reach',mx.toFixed(2), 'fs', fragment(k).length, vertex(k).includes('aK>3.5')); }
