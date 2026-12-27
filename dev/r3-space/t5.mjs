const J='/home/claude/r3-space/stillfall/play/js/'; const L = await import(J+'levels.js'), S = await import(J+'spacelay.js'), T = await import(J+'terrain.js'), Sim = await import(J+'sim.js');
const lv = JSON.parse(JSON.stringify(L.STARTS[3])); lv.things = [['O', 0, 900, 200, 1.5, 120]]; const w = L.apply(L.clean(lv)); T.amp.s0 = 0; S.sync(w, 0); const o = S.lay.B.find((b) => b.k === 'pl' && b.mine != null);
console.log('planet R', o.R, 'air top', o.A.toFixed(0), 'pull at air top m/s2', o.g);
for (const gap of [4, 14, o.A - o.R + 10, o.A - o.R + 60, o.A - o.R + 160]) { const p = { x: o.x - o.R - gap, y: o.y, s: o.s - 400, vx: 0, vy: 0, vs: 60, t: 0, water: 0.5 }; const x0 = p.x; let vmax = 0, skimT = 0;
  for (let i = 0; i < 120 * 12; i++) { p.t += Sim.DT; S.move(p, () => {}, false); p.x += p.vx * Sim.DT; p.y += p.vy * Sim.DT; p.s += p.vs * Sim.DT; vmax = Math.max(vmax, p.vs); if (S.lay.skim > 0.05) skimT += Sim.DT; if (p.s > o.s + 400) break; }
  console.log('pass', Math.round(gap), 'm over its ground: pulled in', (p.x - x0).toFixed(1), 'm sideways and', (p.y - o.y).toFixed(1), 'm', 'top speed', vmax.toFixed(1), 'skimming', skimT.toFixed(2), 's'); }
