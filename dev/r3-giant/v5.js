for(let i=0;i<200&&!window.__cy;i++) await new Promise(r=>setTimeout(r,100));
const cy=window.__cy; for(let i=0;i<300&&!cy.ready;i++) await new Promise(r=>setTimeout(r,100));
__sf.V.setQuality(0); const B=[...document.querySelectorAll('#cySee button')]; B[1].click(); cy.noFly=1; F(10,0.2);
//SHOT e1
const cy=window.__cy, B=[...document.querySelectorAll('#cySee button')]; B[3].click(); F(4,0.2);
//SHOT e2
const cy=window.__cy, B=[...document.querySelectorAll('#cySee button')]; B[6].click(); cy.noFly=0; F(5,0.2);
//SHOT e3
