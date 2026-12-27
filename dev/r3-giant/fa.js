for(let i=0;i<200&&!window.__cy;i++) await new Promise(r=>setTimeout(r,100));
const cy=window.__cy; for(let i=0;i<300&&!cy.ready;i++) await new Promise(r=>setTimeout(r,100));
__sf.V.setQuality(1); const B=[...document.querySelectorAll('#cySee button')]; B[1].click(); cy.noFly=1; F(10,0.2);
for(let i=0;i<60;i++){ F(1,0.2); const b=((cy.ph%1)+1)%1; if(Math.abs(b-0.69)<0.03) break; }
//SHOT r3-giant-front
const cy=window.__cy, B=[...document.querySelectorAll('#cySee button')]; B[3].click(); F(3,0.2);
//SHOT r3-giant-threequarter
const cy=window.__cy, B=[...document.querySelectorAll('#cySee button')]; B[5].click(); F(30,0.25);
//SHOT r3-giant-feet
