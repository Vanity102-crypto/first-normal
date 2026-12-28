// Stillfall: does everything that stands on the land touch the land you see?
// Run it with the headless test runner against a server for the game:
//   URL=http://127.0.0.1:8211/stillfall/play/ OUT=/tmp/gr python3 /tmp/t/run.py stillfall/tools/groundcheck.js
// Options, set on window before it runs: GC_WORLDS (which worlds, default all), GC_MADE = 0 (skip the maker levels), GC_KEYS (gaps per kind),
// GC_MAX (lines per world), GC_NOLEG (judge legs as modelled, for a build from before the legs reached the ground).
// For each world it starts the world, walks the whole course (drawing nothing, so it is quick) and catches every
// land object the game places: the scenery and the lights on the ground (view.js inst), every creature body
// (view.js zoo: herds, giants, the wild ones, the foes) and the places worth finding (view.js spots).
// For each one it takes the body's own vertices in the place the game put them, and compares them with the
// ground that is drawn there (terrain.js: height less the fine crests the picture carves, see wingtouch.js top()).
// floating: no point of the body comes within a tolerance of the ground. buried: even the highest point of its
// base (round its own ground line: local y 0, or its lowest point if it has nothing below 0) is under the ground by more than a share of its size. Things over water are only listed.
// It ends with one line per world and a total, and the line FAIL n or CLEAN.
const T = await import('./js/terrain.js'), C = await import('./js/course.js'), SIM = await import('./js/sim.js'), W = await import('./js/worlds.js'), THREE = await import('./js/three.module.js');
const V = __sf.V, B = SIM.BEASTS; V.setQuality(0); __sf.save.set.cine = 0;
const G = (x, s) => T.height(x, s) + T.crest(x, s);
const WL = window.GC_WORLDS || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 14, 15];
// what each body is: land (must touch), air (meant to fly or float), skip (an effect, or placed by its own rules)
const AIR = new Set(['gate', 'stone', 'whirl', 'twin', 'twinSad', 'thread', 'holder', 'jelly', 'skywhale', 'ember']);
// the long one under the ground (wild.js) is meant to be in it, and comes up through it; the mouth in the sand (foes.js) is a pit;
// the serpent (sim.js, long) swims through the sand in arches, each hoop half in and half out by design
const SKIP = new Set(['delverHead', 'mawBase', 'serpent', 'serpentHead']);
const kindOf = (k) => { if (SKIP.has(k)) return 'skip'; if (AIR.has(k)) return 'air'; const b = B[k]; if (b && b.fly) return 'air'; return 'land'; };
// a body's own points, the lowest ones first, at most a few thousand of them. For a leg (creatures.js mark 1) also how high its hip is,
// because the beast shader (shaders.js beastVS) stretches each leg down to the ground under its own foot, and this does the same
const pts = new Map();
function local(g) {
  let e = pts.get(g); if (e) return e; const a = g.attributes.position; if (!a) return null; const n = a.count, P = [], X = g.attributes.aX, A = g.attributes.aG; let lo = 1e9, hi = -1e9;
  for (let i = 0; i < n; i++) { const y = a.getY(i); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const cut = lo + (hi - lo) * 0.3, step = Math.max(1, Math.floor(n / 3000));
  for (let i = 0; i < n; i += step) { const y = a.getY(i); if (y <= cut) P.push(a.getX(i), y, a.getZ(i), X && A && Math.abs(X.getY(i) - 1) < 0.5 ? A.getY(i) : 0); }
  const w = (hi - lo) * 0.06; let y0 = Math.max(lo, Math.min(0, hi));
  // if nothing of it is near its ground line, its base is its lowest part
  let any = false; for (let i = 1; i < P.length; i += 4) if (Math.abs(P[i] - y0) <= w) { any = true; break; } if (!any) y0 = lo;
  e = { P, lo, hi, b0: y0 - w, b1: y0 + w }; pts.set(g, e); return e;
}
const v = new THREE.Vector3(), f = new THREE.Vector3(), M = new THREE.Matrix4();
// measure one body placed with matrix Mw (world), O the floating origin then
function measure(key, g, Mw, O) {
  const L = local(g); if (!L || !L.P.length) return null; const P = L.P, sc = Math.hypot(Mw.elements[4], Mw.elements[5], Mw.elements[6]); let gap = 1e9, baseTop = -1e9, cx = 0, cs = 0, wet = 0;
  v.set(0, L.lo, 0).applyMatrix4(Mw); cx = v.x; cs = O - v.z; const y0 = v.y; v.set(0, L.hi, 0).applyMatrix4(Mw); const size = Math.abs(v.y - y0);
  if (T.water(cs) > 0) wet = 1;
  for (let i = 0; i < P.length; i += 4) { let y = P[i + 1]; const hip = P[i + 3];
    if (hip > 0 && !window.GC_NOLEG) { f.set(P[i], 0, P[i + 2]).applyMatrix4(Mw); const d = Math.max(-0.45 * hip, Math.min(0.45 * hip, (G(f.x, O - f.z) - f.y) / Math.max(sc, 0.01) - 0.25)); y += d * Math.max(0, Math.min(1, 1 - P[i + 1] / hip)); }
    v.set(P[i], y, P[i + 2]).applyMatrix4(Mw); const d = v.y - G(v.x, O - v.z); if (d < gap) gap = d; if (P[i + 1] >= L.b0 && P[i + 1] <= L.b1 && d > baseTop) baseTop = d; }
  return { key, x: cx, s: cs, gap, bury: -baseTop, size, wet };
}
const say = [], per = {};
function judge(w, r, kind) {
  if (!r || kind === 'skip' || r.s < span[0] - 400 || r.s > span[1] + 40) return; const id = r.key + ':' + Math.round(r.x / 6) + ':' + Math.round(r.s / 6); const P = per[w]; if (P.seen.has(id)) return; P.seen.add(id);
  // a flier or a floating thing may be anywhere over the ground, but no part of it deep in it
  if (kind === 'air') { if (-r.gap > Math.max(1, r.size * 0.3) && !r.wet) { P.bury++; P.list.push(`in the ground (flier) ${r.key} at s=${r.s.toFixed(0)} x=${r.x.toFixed(0)} by ${(-r.gap).toFixed(1)} of ${r.size.toFixed(1)}`); } return; }
  P.n++; const K = P.keys[r.key] || (P.keys[r.key] = []); K.push(r.gap); if (r.wet) { P.wet++; P.wl[r.key] = (P.wl[r.key] || 0) + 1; return; }
  const tf = Math.min(1.2, 0.3 + 0.012 * r.size), tb = r.key.startsWith('ruin') || r.key.startsWith('spire') || 'dish tree lattice pillars ribs shards barrels steps rings place'.includes(r.key) ? r.size * 0.4 : Math.max(0.6, r.size * 0.15);
  if (r.gap > tf) { P.float++; P.list.push(`float ${r.key} at s=${r.s.toFixed(0)} x=${r.x.toFixed(0)} by ${r.gap.toFixed(2)} (size ${r.size.toFixed(1)})`); }
  else if (r.bury > tb) { P.bury++; P.list.push(`buried ${r.key} at s=${r.s.toFixed(0)} x=${r.x.toFixed(0)} by ${r.bury.toFixed(2)} (size ${r.size.toFixed(1)})`); }
}
// catch every placement as the game makes it
// only what belongs to this world's own course: past its end the game lays out the next one
let curW = 0, span = [0, 0]; const hook = (m, key, kind) => { if (m.__gc) return; m.__gc = 1; const f = m.setMatrixAt.bind(m); m.setMatrixAt = (i, X) => { f(i, X); if (!window.__gcOn) return; M.multiplyMatrices(m.matrixWorld, X); judge(curW, measure(key, m.geometry, M, V.O), kind(key)); }; };
for (const k in V.inst) hook(V.inst[k], k, kindOf);
for (const k in V.zoo) hook(V.zoo[k], k, kindOf);
const rr = V.r.render; V.r.render = () => {};
// the ones that hop are judged where they come down: the hop is taken out while it walks the course, and put back after
const hops = Object.entries(B).filter(([, b]) => b.hop).map(([k, b]) => [k, b.hop]); for (const [k] of hops) B[k].hop = 0;
// one course: start it, walk it, catch what it puts down. key is the line it is reported under
async function walk(key, w, start) {
  curW = key; per[key] = { name: key, seen: new Set(), list: [], float: 0, bury: 0, wet: 0, n: 0, wl: {}, keys: {} };
  try {
    const was = __sf.s.items; start(); for (let i = 0; i < 200 && (__sf.s.mode !== 'play' || __sf.s.world !== w || __sf.s.items === was); i++) __sf.frame(0.05);
    if (__sf.s.world !== w) throw new Error('world did not start');
    await V.hatch(V.cast(w)); for (const k in V.zoo) hook(V.zoo[k], k, kindOf);
    const st = __sf.s, items = st.items, end = items.reduce((m, o) => Math.max(m, o.s), 0), p = st.p; __sf.auto = true; span = [p.s, end];
    window.__gcOn = 1;
    for (let s = p.s; s < end - 60; s += 220) {
      p.s = s; p.x = C.pathX(s); p.y = T.height(p.x, s) + 70; p.vy = 0; p.vs = 90; p.dead = false;
      for (let j = 0; j < 2; j++) __sf.frame(1 / 30);
      for (const m of V.spots) if (m.visible) { m.updateMatrixWorld(); judge(key, measure('place', m.geometry, m.matrixWorld, V.O), 'land'); }
    }
    window.__gcOn = 0;
  } catch (e) { window.__gcOn = 0; per[key].list.push('EXC ' + (e.stack || e.message).slice(0, 600)); per[key].bury++; }
}
const keys = [];
try {
  for (const w of WL) { const k = `world ${w} ${W.WORLDS[w].name}`; keys.push(k); await walk(k, w, () => __sf.begin(w, { at: 0 })); }
  // levels from the maker: the ones that come with the game, and the starters it offers (levels.js)
  if (window.GC_MADE !== 0) { const Lv = await import('./js/levels.js'), MADE = W.MADE; for (const l of [...Lv.LEVELS, ...Lv.STARTS]) { const k = `made "${l.name}"`; keys.push(k);
    // back to a plain world between two levels, as the menu does, so the last level's sea and parts are let go first
    const was = __sf.s.items; __sf.begin(0, { at: 0 }); for (let i = 0; i < 200 && (__sf.s.world !== 0 || __sf.s.items === was); i++) __sf.frame(0.05);
    await walk(k, MADE, () => { Lv.apply(Lv.clean(l)); V.remake(); V.hatch(V.cast(MADE)); __sf.begin(MADE, { at: 0 }); }); } }
} finally { V.r.render = rr; window.__gcOn = 0; for (const [k, h] of hops) B[k].hop = h; }
let bad = 0;
for (const w of keys) { const P = per[w]; bad += P.float + P.bury; say.push(`${w}: checked ${P.n}, floating ${P.float}, buried ${P.bury}, on water ${P.wet}${P.wet ? ' (' + Object.entries(P.wl).map(([k, n]) => k + ' ' + n).join(', ') + ')' : ''}`); if (window.GC_KEYS) say.push('   ' + Object.entries(P.keys).map(([k, a]) => { a.sort((x, y) => x - y); return `${k} ${a.length} gap ${a[0].toFixed(1)}/${a[a.length >> 1].toFixed(1)}/${a[a.length - 1].toFixed(1)}`; }).join('; ')); for (const l of P.list.slice(0, window.GC_MAX || 12)) say.push('   ' + l); if (P.list.length > (window.GC_MAX || 12)) say.push(`   ... and ${P.list.length - (window.GC_MAX || 12)} more`); }
say.push(bad ? `FAIL ${bad} objects off the ground` : 'CLEAN');
return say.join('\n');
