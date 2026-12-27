for(let i=0;i<200&&!window.__cy;i++) await new Promise(r=>setTimeout(r,100));
const cy=window.__cy; for(let i=0;i<300&&!cy.ready;i++) await new Promise(r=>setTimeout(r,100));
__sf.V.setQuality(0); const B=[...document.querySelectorAll('#cySee button')]; B[1].click(); cy.noFly=1; F(12,0.2);
return [cy.ready, cy.x|0, cy.s|0, cy.y|0, __sf.s.world];
//SHOT c1
const B=[...document.querySelectorAll('#cySee button')]; B[3].click(); F(6,0.2);
//SHOT c2
