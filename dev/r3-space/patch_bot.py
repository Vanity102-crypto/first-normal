p='/tmp/r3-space/sim.mjs'; s=open(p).read()
i=s.index("      if (bot === 'human') {"); j=s.index("      input.steer = Math.max")
new='''      if (bot === 'human') { // what it saw a moment ago: anything hard it would meet in the next 1.6 s if nothing changed, and which way is clear
        let thr = null; const H = []; for (const o of S.lay.B) { const ds = o.s - seen.s; if (ds > 900 || ds < -400) continue;
          if (o.k === 'belt') for (const r of o.rocks) H.push([(t) => S.rockAt(o, r, t, [0, 0, 0, 0]), r.r + 1.4]);
          else if (o.k === 'bh') H.push([() => [o.x, o.y, o.s], o.R * 3]); else if (o.k === 'sun') H.push([() => [o.x, o.y, o.s], o.R * 1.25]);
          else if (o.k === 'pl' && !o.far) { H.push([() => [o.x, o.y, o.s], o.R + 2]); for (const m of o.moons) H.push([(t) => S.moonAt(o, m, t, [0, 0, 0]), m.r + 1.6]); }
          else if (o.k === 'com' && !o.far) H.push([(t) => { const q = S.cometAt(o, t, [0, 0, 0, 0]); return q[3] > 0.3 ? q : [1e9, 1e9, 1e9]; }, o.r + 1.6]); }
        for (let tt = 0; tt <= 1.6 && !thr; tt += 0.1) { const px = seen.x + seen.vx * tt, py = seen.y + seen.vy * tt, ps = seen.s + seen.vs * tt; for (const [f, r] of H) { const q = f(seen.t + tt); const d = Math.hypot(px - q[0], py - q[1], ps - q[2]); if (d < r + 5) { thr = { cx: q[0], cy: q[1], r, tt }; break; } } }
        if (thr) { dodge = { x: seen.x + (seen.x >= thr.cx ? 1 : -1) * (thr.r + 25), up: seen.y >= thr.cy, until: p.t + 0.6 }; }
        if (dodge && p.t < dodge.until) { tx = dodge.x; input.fall = !dodge.up; if (dodge.up && p.water > 0.2 && !p.jet) input.boost = true; } }
'''
s=s[:i]+new+s[j:]
s=s.replace("let minD = { rock: 1e9,","let dodge = null, minD = { rock: 1e9,")
open(p,'w').write(s)
