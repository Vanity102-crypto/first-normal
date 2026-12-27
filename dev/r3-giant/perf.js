for(let i=0;i<200&&!window.__cy;i++) await new Promise(r=>setTimeout(r,100));
const cy=window.__cy; for(let i=0;i<300&&!cy.ready;i++) await new Promise(r=>setTimeout(r,100));
const p=__sf.s.p; let T=0; const t0=performance.now(); for(let i=0;i<600;i++){ T+=1/60; cy.update(1/60,T,p); } const t1=performance.now();
let tri=0; cy.obj.traverse(o=>{ if(o.geometry){ const g=o.geometry; tri+=(g.index?g.index.count:g.attributes.position.count)/3; } });
return {msPerUpdate: (t1-t0)/600, tris: Math.round(tri)};
