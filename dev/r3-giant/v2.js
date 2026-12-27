for(let i=0;i<200&&!window.__cy;i++) await new Promise(r=>setTimeout(r,100));
const cy=window.__cy; for(let i=0;i<300&&!cy.ready;i++) await new Promise(r=>setTimeout(r,100));
__sf.V.setQuality(0); F(2,0.05); cy.lockAt=1;
return [cy.ready, cy.x|0, cy.s|0, cy.y|0, __sf.s.world];
//SHOT b1
const c=window.__cy; F(10,0.15); return [c.pel.y.toFixed(2), JSON.stringify(c.feet.map(f=>[f.x|0,f.s|0,f.up]))];
//SHOT b2
