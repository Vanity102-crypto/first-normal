for(let i=0;i<200&&!window.__cy;i++) await new Promise(r=>setTimeout(r,100));
const cy=window.__cy; for(let i=0;i<300&&!cy.ready;i++) await new Promise(r=>setTimeout(r,100));
__sf.V.setQuality(0); const B=[...document.querySelectorAll('#cySee button')]; B[3].click(); cy.noFly=1; F(6,0.2);
for(let i=0;i<80;i++){ F(1,0.1); const b=((cy.ph%1)+1)%1; if(Math.abs(b-0.25)<0.03) break; } return [__sf.s.world, cy.ph];
//SHOT r3-giant-stride
