import { fly } from './sim.mjs'; const L = await import('/home/claude/r3-space/stillfall/play/js/levels.js'); const S = await import('/home/claude/r3-space/stillfall/play/js/spacelay.js'); const T = await import('/home/claude/r3-space/stillfall/play/js/terrain.js');
// one thing at 900 m, and a droplet coming at it from 220 m off, flying straight at it, or flying like a person who sees it a quarter second late
const one = (th) => { const lv = JSON.parse(JSON.stringify(L.STARTS[3])); lv.things = [th]; lv.fill = { r: 0, w: 0, a: 0, s: 0, t: 0 }; return lv; };
const cases = [['rock belt', ['Q', 0, 900, 60, 1, 300], 'belt'], ['planet', ['O', 0, 900, 160, 1, 10], 'pl'], ['black hole', ['U', 0, 900, 120, 1.2, 300], 'bh'], ['star', ['V', 0, 900, 200, 1, 0], 'sun'], ['comet', ['Z', 0, 900, 70, 1, 100], 'com']];
for (const [name, th, k] of cases) { const lv = one(th); fly(lv, { to: 10 }); const o = S.lay.B.find((b) => b.k === k && b.mine != null);
  let cy = o.y; if (k === 'pl') cy = o.y - o.R * 0.3; if (k === 'com') { cy = o.y; }
  for (const bot of ['straight', 'human']) { S.lay.B.forEach((b) => { b.hit = -9; (b.rocks || []).forEach((r) => { r.hit = -9; }); }); const fx = []; S.lay.fx = (kk) => fx.push(kk);
    const r = fly(lv, { bot: bot === 'human' ? 'human' : 'auto', from: 900 - 260, to: 900 + 200, start: { x: o.x + 2, y: cy + 1, vy: 0, vs: 62 }, aimX: o.x + 2, hold: cy + 1 });
    console.log(name.padEnd(11), bot.padEnd(8), 'hits', r.hits, 'fx', [...new Set(fx)].join(','), JSON.stringify(r.minD)); } }
