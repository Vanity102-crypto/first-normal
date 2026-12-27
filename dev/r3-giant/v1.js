for(let i=0;i<200&&!window.__cy;i++) await new Promise(r=>setTimeout(r,100));
const cy=window.__cy; for(let i=0;i<300&&!cy.ready;i++) await new Promise(r=>setTimeout(r,100));
__sf.V.setQuality(0); F(3,0.05);
const c=window.__cy; return [c.ready, c.x|0, c.s|0, c.y|0, __sf.s.world, c.body.geometry.attributes.position.count];
//SHOT a
const c=window.__cy; F(40,0.1); return [c.x|0,c.s|0,c.pel.y.toFixed(2), JSON.stringify(c.feet.map(f=>[f.x|0,f.s|0,f.up]))];
//SHOT b
