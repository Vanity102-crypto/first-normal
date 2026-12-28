// node fight test: node fight.mjs [mode=auto|human] [runs] [chill]
const J=(process.env.PLAY||'/home/claude/first-normal/stillfall/play')+'/js/', LG=+(process.env.LAG||.25);
const { WORLDS } = await import(J+'worlds.js'); const { amp, height, sea } = await import(J+'terrain.js'); const { build, long, pathX, LEN } = await import(J+'course.js');
const { newState, step, pilot, DT } = await import(J+'sim.js'); const { Warden, RING } = await import(J+'wolf.js');
const mode = process.argv[2] || 'auto', runs = +(process.argv[3] || 5), chill = process.argv[4] === 'chill';
const W = WORLDS[3], s0 = 3 * LEN; Object.assign(amp, { a: W.land, b: W.land, s0, w: 900, sec: null }); sea.t = 0;
// where to steer: the ring if one is ahead, kept clear of every lit warning that you can see
function choose(p, w, seen) {
  const r = w.rings.find((o) => o.on && o.s > p.s - 10), B = w.b; const want = r && r.s - p.s < 1400 ? r.x : pathX(p.s + 60), v = Math.max(p.vs, 30), LAT = 52;
  // where you would be at time t heading for x, at about the speed you can steer sideways
  const at = (x, t) => p.x + Math.sign(x - p.x) * Math.min(Math.abs(x - p.x), Math.max(0, t - 0.15) * LAT);
  const hits = (x) => { for (const z of seen) { const m = 8, on = Math.max(0, (z.warm ?? 0) - z.t0);
      if (z.k === 'wave') { if (z.s < p.s - 5) continue; const t = Math.max(0, (z.s - p.s) / (v + z.v)); if (Math.abs(at(x, t) - z.x) < z.r + m) return true; continue; }
      if (z.k === 'line') { const t0 = Math.max(0, (z.s - p.s) / v), t1 = Math.max(0, (z.s1 - p.s) / v); for (let t = Math.max(t0, on); t <= Math.max(t1, on) + 1e-6; t += 0.1) if (Math.abs(at(x, t) - z.x) < z.r + m && t < (z.life - z.t0) + 0.2 && (z.s - p.s - v * t) < 20 && (z.s1 - p.s - v * t) > -20) return true; continue; }
      const ls = z.ls || 0, t0 = (z.s - ls - z.r * 0.3 - p.s) / v, t1 = (z.s + ls + z.r * 0.3 - p.s) / v; if (t1 < on) continue; for (let t = Math.max(on, t0); t <= t1 + 1e-6; t += 0.05) if (Math.abs(at(x, t) - z.x) < z.r + m) return true; }
    return false; };
  let best = null, bc = 1e9; for (let x = -420; x <= 420; x += 6) { if (hits(x)) continue; const c = Math.abs(x - p.x) + 0.35 * Math.abs(x - want) + (choose.last != null && Math.abs(x - choose.last) < 10 ? -12 : 0); if (c < bc) { bc = c; best = x; } }
  if (best == null) return want; const danger = seen.length > 0; if (!danger) { choose.last = null; return want; } choose.last = best; return best;
}
// what someone would do: go to the nearest place that nothing lit will touch
function pick(p,w,seen,lag){ if(!seen.length){ pick.l=null; return 0; } const v=Math.max(p.vs,30), V=22+p.vs*.5; const at=(x,t)=>p.x+Math.sign(x-p.x)*Math.min(Math.abs(x-p.x),Math.max(0,t-.12)*V);
 const bad=(x,m)=>{ for(const z of seen){ if(z.k==='wave'){ const zs=z.s-z.v*lag, t=(zs-p.s)/(v+z.v); if(t>-.1&&Math.abs(at(x,t)-z.x)<z.r+m) return true; continue; } if(z.k==='way'){ const t=z.warm-z.t0-lag+4.6; if(Math.abs(at(x,t)-z.x)<z.r+m) return true; continue; } const L=z.life-z.t0-lag, on=Math.max(0,(z.warm??z.life)-z.t0-lag), off=z.k==='orb'?on+.1:L+.1, ls=z.k==='line'?0:(z.ls||z.r), a=z.k==='line'?z.s-25:z.s-ls-8, b=z.k==='line'?z.s1+5:z.s+ls+8; if(L<-.1) continue; for(let t=on;t<=off;t+=.05){ const s=p.s+v*t; if(s>a&&s<b&&Math.abs(at(x,t)-z.x)<z.r+m) return true; } } return false; };
 let b=null,c=1e9; for(const m of [10,5,1]){ if(pick.l!=null&&!bad(pick.l,m)){ b=pick.l; break; } for(let x=-426;x<=426;x+=6){ const d=Math.abs(x-p.x); if(d<c&&!bad(x,m)){c=d;b=x;} } if(b!=null) break; } if(b==null) return p.x>0?-1:1; pick.l=b; return Math.max(-1,Math.min(1,(b-p.x-p.vx*.12)/9)); }
const res = [];
for (let run = +(process.env.RUN || 0); run < runs; run++) { let sd = 12345 + run * 999; Math.random = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const items = build(W, s0, 1000 + run * 7, chill), w = new Warden(), base = long(W); w.force = true; let p = newState(s0 + base - 1100); p.chill = chill; p.x = pathX(p.s); p.y = height(p.x, p.s) + 30;
  const inp = { fall: false, steer: 0, dash: 0, boost: false, aim: 0 }, cur = { i: 0 }, hist = []; let ev = [], n = 0, hits = [], wakeT = null, minGap = 1e9;
  const evf = (k, d) => { ev.push(k); if (k === 'slap') hits.push([d.k, +p.t.toFixed(2)]); };
  for (n = 0; n < 120 * 200; n++) {
    if (n % 6 === 0) { const now = w.danger().map((z) => ({ ...z })); hist.push([p.t, now]); while (hist.length && hist[0][0] < p.t - LG - 0.06) hist.shift();
      const lag = mode === 'human' ? LG : 0, seen = (hist.find((h) => h[0] >= p.t - lag - 1e-6) || hist[0])[1];
      const age = mode === 'human' ? LG : 0, st0 = pick(p, w, seen, age), tx = seen.length ? p.x : choose(p, w, seen); if (process.env.DB && p.t > +process.env.DB - 2 && p.t < +process.env.DB + 0.2) console.log(p.t.toFixed(2), 'px', p.x.toFixed(1), 'tx', tx.toFixed(1), 'vx', p.vx.toFixed(1), seen.map((z) => z.k + ':' + Math.round(z.x) + '/' + Math.round(z.s - p.s) + '/' + z.r).join(' ')); const wet = w.sea && w.sea.cool < 0.6 && w.lava(p.s + 420) > -9e3; inp.fall = pilot(p) && !(wet && !process.env.NAIVE) && !(w.rings.some((r) => r.on && r.s - p.s > 0 && r.s - p.s < 400)); inp.aim = 0;
      inp.steer = seen.length && pick.l != null ? st0 : mode === 'human' ? (Math.abs(tx - p.x) > 4 ? Math.sign(tx - p.x) : 0) : Math.max(-1, Math.min(1, (tx - p.x) / 14)); }
    step(p, inp, items, cur, evf, { wet: false }); w.step(DT, { p, items, s0, base, live: true, chill, ev: evf });
    if (w.st === 'fight' && wakeT == null) wakeT = p.t; if (w.st === 'fight' && w.b) minGap = Math.min(minGap, w.b.s - p.s);
    if (process.env.TR && n % 60 === 0 && w.st !== 'sleep' && w.b) { const r = w.rings.find((o) => o.on); console.log(p.t.toFixed(1), w.st, w.anim, w.act?.k || '-', w.hop ? 'HOP' : '', 'dw', Math.round(w.b.s - p.s), 'ring', r ? Math.round(r.s - p.s) : '-', 'px', Math.round(p.x), 'rx', r ? Math.round(r.x) : '-', 'up', Math.round(p.y - height(p.x, p.s)), 'ry', r ? Math.round(r.g + RING.H - p.y) : '-', 'vs', Math.round(p.vs), 'z', w.zones.length); }
    if (w.done || w.over) break; }
  res.push({ hl: w.log.filter((l) => l[0] === 'hit').map((l) => JSON.stringify(l.slice(1))).join(' '), run, done: w.done, over: w.over, hits: hits.map((h) => h.join('@')).join(' '), rings: w.log.filter((l) => l[0] === 'ring').map((l) => l[2]).join(','), fightT: wakeT != null ? +(p.t - wakeT).toFixed(1) : null, misses: w.rings.reduce((a, r) => a + r.miss, 0), moves: Object.entries(ev.reduce((a, k) => { if (/wd_(charge|rear|warn|crouch|lunge|slam|breath|lash|tri|chest|pour)/.test(k)) a[k] = (a[k] || 0) + 1; return a; }, {})).map((e) => e.join(':')).join(' ') });
}
console.log(mode, chill ? 'chill' : ''); for (const r of res) console.log(JSON.stringify(r));
