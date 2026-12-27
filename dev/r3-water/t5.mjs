const J='/home/claude/r3-water/stillfall/play/js/';
const { WORLDS } = await import(J+'worlds.js'); const { amp, water } = await import(J+'terrain.js');
console.log(WORLDS[9].land, WORLDS[1].land); Object.assign(amp,{a:WORLDS[9].land,b:WORLDS[9].land,s0:0,w:900,sec:null}); console.log(water(100));
