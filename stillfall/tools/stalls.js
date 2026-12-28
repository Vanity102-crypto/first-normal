// Stall finder. Runs inside the game page (window.__test=true, so the game loop is not running) and flies one world with the autopilot,
// frame by frame, and reports every frame that builds a shader program, uploads a texture or a big buffer, or takes long.
// Run it with stillfall/tools/stalls.py (see the top of that file), or load it in a page where window.__test was set to true before the game started, and call
//   await __stalls(world, { frames: 3000, dt: 1/30, at: 0 })
// Options: frames (how many), dt, at (metres in to start), every (draw one frame in this many; the rest run their script only), js (report frames whose script takes longer, ms).
// It returns { world, frames, drawn, end, avg, worst, progs, rows }. Each row: frame number, progress in metres, ms of script, ms in all (with the GPU finishing),
// programs made (and which meshes use them), textures and bytes uploaded, geometries made.
// The software renderer in a test browser is slower than a real card, so read the rows by what happens in them, not by the milliseconds alone.
window.__stalls = async (w, o = {}) => {
  const sf = window.__sf, V = sf.V, r = V.r, gl = r.getContext(), px = new Uint8Array(4), I = r.info;
  if (!window.__stallHook) {
    window.__stallHook = { up: 0, upN: 0, buf: 0 };
    const H = window.__stallHook, wrap = (n, f) => { const g = gl[n].bind(gl); gl[n] = function (...a) { f(a); return g(...a); }; };
    const sz = (a) => { for (const x of a) if (x && x.byteLength != null) return x.byteLength; const wd = a.find((x, i) => i > 2 && typeof x === 'number' && x > 4); return 0; };
    wrap('texImage2D', (a) => { H.upN++; H.up += sz(a) || (typeof a[3] === 'number' && typeof a[4] === 'number' ? a[3] * a[4] * 4 : 0); });
    wrap('texSubImage2D', (a) => { H.upN++; H.up += sz(a); });
    wrap('texStorage2D', (a) => { H.upN++; H.up += a[3] * a[4] * 4; });
    wrap('texImage3D', (a) => { H.upN++; H.up += sz(a); });
    wrap('bufferData', (a) => { H.buf += typeof a[1] === 'number' ? a[1] : a[1]?.byteLength || 0; });
    wrap('bufferSubData', (a) => { H.buf += a[2]?.byteLength || 0; });
  }
  const H = window.__stallHook;
  // programs started by compileAsync (gate, build, pump) can be built by the driver on its own threads; the others were built inside a draw, which is a stall on any card
  if (!r.__stallWrap) { r.__stallWrap = 1; const ca = r.compileAsync.bind(r); r.compileAsync = (...a) => { const n = I.programs.length; const pr = ca(...a); H.asy = (H.asy || 0) + I.programs.length - n; return pr; }; }
  const who = (pr) => { const out = []; V.scene.traverse((m) => { if (out.length > 2 || !m.material) return; const P = r.properties.get(m.material); if (P.currentProgram === pr) out.push((m.name || m.parent?.name || m.type) + ':' + String(m.material.fragmentShader || '').replace(/\s+/g, ' ').slice(0, 50)); }); if (!out.length) { for (const [k, d] of V.shade.mats) if (r.properties.get(d).currentProgram === pr) { out.push('shadow of ' + String(k.vertexShader).replace(/\s+/g, ' ').slice(0, 40)); break; } } return out.join(' | ') || '?'; };
  sf.begin(w, { at: o.at || 0 }); for (let i = 0; i < 80 && sf.s.mode !== 'play'; i++) sf.frame(0.05);
  if (o.auto !== false) sf.auto = true;
  const rows = [], n = o.frames || 3000, dt = o.dt || 1 / 30, K = o.every || 1, rr = r.render; let worst = 0, sum = 0, s0 = sf.s.s0, drawn = 0, bgN = 0;
  for (let f = 0; f < n; f++) {
    // with every: K only one frame in K is drawn. The others run all their script but draw nothing, so a test browser gets through a whole world
    const draw = f % K === K - 1; if (!draw) r.render = () => {}; else drawn++;
    const p0 = I.programs.length, a0 = H.asy || 0, pl = I.programs.slice(), g0 = I.memory.geometries, t0 = I.memory.textures, u0 = H.up, n0 = H.upN, b0 = H.buf;
    const a = performance.now(); try { sf.frame(dt); } finally { r.render = rr; } const b = performance.now(); if (draw) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = performance.now();
    const np = I.programs.filter((x) => !pl.includes(x)), row = { f, t: Math.round(a), s: Math.round(sf.s.p.s - s0), js: Math.round(b - a), all: Math.round(c - a), prog: np.length - ((H.asy || 0) - a0), async: (H.asy || 0) - a0, tex: I.memory.textures - t0, up: H.up - u0, upN: H.upN - n0, buf: H.buf - b0, geo: I.memory.geometries - g0 };
    if (row.prog > 0) row.who = np.map(who);
    sum += c - a; if (c - a > worst) worst = c - a;
    if (row.prog > 0 || row.tex > 0 || row.up > 256e3 || row.buf > 2e6 || row.geo > 2 || row.js > (o.js || 40)) rows.push(row);
    else if (o.slow && c - a > o.slow) rows.push(row);
    if (sf.s.mode !== 'play' && sf.s.mode !== 'pause') { rows.push({ f, end: sf.s.mode, world: sf.s.world }); if (o.stop !== false) break; }
    // the game's own loop gives the page a moment between frames, and work in the background (view.js pump) runs there. bg counts the programs built there
    const q0 = I.programs.length; await new Promise((y) => setTimeout(y, o.gap ?? 4)); if (I.programs.length > q0) { bgN += I.programs.length - q0; }
  }
  sf.auto = false; return { world: w, frames: n, drawn, bg: bgN, end: Math.round(sf.s.p.s - s0), avg: Math.round(sum / n), worst: Math.round(worst), progs: I.programs.length, rows };
};
