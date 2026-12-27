for(let i=0;i<200&&!window.__cy;i++) await new Promise(r=>setTimeout(r,100));
const cy=window.__cy; for(let i=0;i<300&&!cy.ready;i++) await new Promise(r=>setTimeout(r,100));
__sf.V.setQuality(0); const B=[...document.querySelectorAll('#cySee button')]; B[2].click(); cy.noFly=1; F(4,0.2);
// walk until one foot is mid swing
for(let i=0;i<80;i++){ F(1,0.2); const b=((cy.ph%1)+1)%1; if(Math.abs(b-0.19)<0.03) break; }
return [cy.ph.toFixed(2), cy.feet.map(f=>f.up)];
//SHOT d1
const cy=window.__cy, B=[...document.querySelectorAll('#cySee button')]; B[5].click(); F(30,0.25); 
return cy.trail.map(t=>t.h.length).concat([cy.rings.length]);
//SHOT d2
const cy=window.__cy, B=[...document.querySelectorAll('#cySee button')]; B[6].click(); cy.noFly=0; F(8,0.2);
//SHOT d3
