// The river of time. The start of the game is a place: a river of light across space, and along its banks a gate into every world,
// in the order you meet them, then every level made in the maker. Fly through a gate and you are in that world.
// It is a world of its own (RIVER, the last one in worlds.js) with nothing on its course. The gates, their names and the light are all made here.
// main.js hands over what it has in g. If anything here fails, main.js goes back to the old start screen.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { WORLDS, ORDER, MADE, RIVER } from './worlds.js';
import { SOUL } from './worlds.js';
import { DEEP, EBB, ROOST, MOORING } from './worlds.js';
import { LEVELS, LVL, clean as cleanL, look0 } from './levels.js';
import { pathX } from './course.js';
import { height } from './terrain.js';
import { gateFS, frameFS, labelFS } from './rivfx.js';
import { PLACE } from './names.js';

const V3 = THREE.Vector3, V4 = THREE.Vector4, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const col = (h, k = 1) => { const c = new THREE.Color(h); return new V3(c.r * k, c.g * k, c.b * k); };
// a gate: how big (its face, centre to corner), how high its middle stands over the water, how far out from the middle of the river,
// how far apart, where the first one is, the gap before the levels, and the long dark stretch before it all comes round again
const R = 70, Y0 = R * 0.5 - 9, SIDE = 96, GAP = 420, START = 560, LV = 760, LOOP = 1300, POOL = 8;
const FLY = new Set([' ', 'a', 'd', 'w', 's', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown']);
// inside a gate's face, in its own units: the point is up, the bottom edge is at -0.5. m is how much slack you get
const inside = (x, y, m = 0) => y > -0.5 - m && y < 1 + m && Math.abs(x) < (1 - y) * 0.57735 + m;

export function River(g) {
  const { V } = g, U = V.U, O = { on: true, ctl: false, last: null };
  // ---- the switch and the four nearest gates, for the ground, the sky and the droplet. Put on every picture that might read them
  U.uCos = { value: 0 }; U.uCosP = { value: [0, 1, 2, 3].map(() => new V4()) }; U.uCosA = { value: [0, 1, 2, 3].map(() => new V3()) }; U.uCosB = { value: [0, 1, 2, 3].map(() => new V3()) };
  const hook = (m) => { if (!m?.uniforms) return; for (const k of ['uCos', 'uCosP', 'uCosA', 'uCosB']) m.uniforms[k] = U[k]; m.needsUpdate = true; };
  V.scene.traverse((o) => { const m = o.material; Array.isArray(m) ? m.forEach(hook) : hook(m); }); [V.panM, V.skyA, V.skyB, V.dm].forEach(hook);

  // the watchers' ring across every other sky would stand out as black teeth against the galaxy, so the river does without it
  const arc = V.scene.children.find((m) => m.material?.vertexShader?.includes('attribute vec4 iR'));
  // ---- what stands along the river: every world in story order, then the levels in the game, then the ones made in this browser
  let list = [], C = 0;
  function lay() {
    list = ORDER.map((i) => ({ i, name: WORLDS[i].name, w: WORLDS[i] }));
    list.splice(ORDER.indexOf(3) + 1, 0, { i: SOUL, name: WORLDS[SOUL].name, w: WORLDS[SOUL] }); // the soul stage stands just past Cinder, barred until you have been there
    list.splice(list.findIndex((e) => e.i === 1) + 1, 0, { i: DEEP, name: WORLDS[DEEP].name, w: { ...WORLDS[DEEP], zen: '#01061a', mid: '#0a3a74', hor: '#3fb4d4', sand: '#071a36', sand2: '#020814', sunC: ['#bfefff', 1.6], sun: [0, 70] } }); // the deep stands just past Tide, and its gate already looks down into it
    list.splice(list.findIndex((e) => e.i === DEEP) + 1, 0, { i: EBB, name: WORLDS[EBB].name, w: { ...WORLDS[EBB], zen: '#02040c', mid: '#0c2244', hor: '#5a86b4', sand: '#0a1c34', sand2: '#040a16', sunC: ['#eef2ff', 3.0], sun: [0, 26], disc: 9 } }); // the serpent's sea is past the deep, and a full moon stands in its gate
    list.splice(list.findIndex((e) => e.i === 5) + 1, 0, { i: MOORING, name: WORLDS[MOORING].name, w: { ...WORLDS[MOORING], zen: '#02040a', mid: '#0a2a34', hor: '#5ad0c8', sand: '#6a6480', sand2: '#1a1830', sunC: ['#ffd8a0', 3.0], sun: [0, 22], disc: 7 } }); // the dead moon is past Horizon, with a second one standing over it
    list.splice(list.findIndex((e) => e.i === 7) + 1, 0, { i: ROOST, name: WORLDS[ROOST].name, w: { ...WORLDS[ROOST], zen: '#1a3a6e', mid: '#8fa6d0', hor: '#ffc890', sand: '#dfe8f6', sand2: '#6f86ae', sunC: ['#ffc070', 3.4], sun: [0, 12], disc: 3 } }); // the bird is asleep just past Crown, with the sun coming up behind it
    list.splice(1, 0, { far: 1, name: PLACE.shore, w: { ...WORLDS[2], zen: '#0a0a2c', mid: '#4a2f96', hor: '#ffb98a', sand: '#49d6c8', sand2: '#123a5a', sunC: ['#fff0c8', 3.2], sun: [0, 16], disc: 5, star: 1 } }); // the second gate leads to the levels other people made (far.js)
    LEVELS.forEach((q, k) => { const l = cleanL(q); if (l) list.push({ i: LVL + k, lv: l, name: l.name, w: look0(l) }); });
    try { for (const m of JSON.parse(localStorage.getItem('stillfall-levels')) || []) { const l = cleanL(m.l); if (l) list.push({ mine: l, name: l.name, w: look0(l), id: String(m.id) }); } } catch { /* none of their own */ }
    const nw = list.filter((e) => !e.lv && !e.mine).length; let s = START; list.forEach((e, j) => { if (j === nw) s += LV - GAP; e.off = s; e.side = j % 2 ? -1 : 1; s += j >= nw ? GAP * 0.8 : GAP; paint(e); }); C = s + LOOP;
  }
  // a gate's colours are its world's: the sky it opens on, its sun and its ground
  function paint(e) {
    const w = e.w, l = e.lv || e.mine, rad = Math.PI / 180, sky = l?.sky, sand = l?.sand;
    e.A = col(w.hor); e.B = col(sky ? mixHex(sky, w.hor, 0.55) : w.mid); e.Cz = col(sky || w.zen); e.D = col(sand || w.sand); e.E = col(sand ? mixHex(sand, '#241a34', 0.38) : w.sand2);
    e.S = col(l?.sun || w.sunC[0], w.sunC[1] * 0.5); e.G = new V4(w.sun[0] * rad, w.sun[1] * rad, w.disc || 0, w.star || 0);
    if (e.i === SOUL) { e.A = new V3(0.30, 0.52, 1.25); e.B = new V3(0.05, 0.07, 0.16); e.Cz = new V3(0.75, 0.88, 1.45); e.S = new V3(0.5, 0.7, 1.2); } // Still: its gate burns cold, the colour of its souls, not of its black water
  }
  const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const locked = (e) => e.lv || e.mine || e.far ? false : g.locked(e.i);
  const where = (e, k) => { const s = g.s0 + k * C + e.off; return { s, x: pathX(s) + e.side * SIDE }; };

  // ---- the names, in the game's own letters
  const names = new Map();
  function label(e) {
    const nu = !e.lv && !e.mine && !e.far && !!g.fresh?.(e.i); let t = names.get(e.name); if (t && t.ok && t.nu === nu) return t;
    if (!t) { t = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 1024, height: 160 })); t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; names.set(e.name, t); }
    const x = t.image.getContext('2d'); x.clearRect(0, 0, 1024, 160); x.font = '500 108px Jost, Futura, "Century Gothic", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    if (nu) { const w = x.measureText(e.name).width / 2; x.save(); x.font = '500 46px Jost, Futura, "Century Gothic", sans-serif'; x.globalAlpha = 0.9; x.fillText('new', Math.min(512 + w + 78, 960), 56); x.beginPath(); x.roundRect?.(Math.min(512 + w + 78, 960) - 56, 26, 112, 56, 28); x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke(); x.restore(); } x.shadowColor = 'rgba(255,255,255,.6)'; x.shadowBlur = 24; x.fillText(e.name, 512, 84, 1000); x.shadowBlur = 0; x.fillText(e.name, 512, 84, 1000);
    t.nu = nu; t.needsUpdate = true; t.ok = !document.fonts || document.fonts.check('500 108px Jost'); return t;
  }
  document.fonts?.load('500 108px Jost').then(() => { for (const t of names.values()) t.ok = false; }).catch(() => {});

  // ---- the gates themselves, a few at a time, handed to whichever ones are close
  const v = (value) => ({ value }), blend = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const plane = new THREE.PlaneGeometry(2, 2), pool = [];
  for (let n = 0; n < POOL; n++) {
    const own = { uA: v(new V3()), uB: v(new V3()), uC: v(new V3()), uD: v(new V3()), uE: v(new V3()), uS: v(new V3()), uG: v(new V4()), uL: v(0), uH: v(0), uF: v(0), uK: v(0), uI: v(n), uSo: v(0) };
    const veil = new THREE.Mesh(V.veil.geometry, V.mat(S.dropVS, S.HEAD + gateFS, blend, own)), frame = new THREE.Mesh(V.portal.geometry, V.mat(S.objVS, S.HEAD + S.GROUND + frameFS, { side: THREE.DoubleSide }, own));
    const tag = new THREE.Mesh(plane, V.mat(S.dropVS, S.HEAD + labelFS, blend, { uT: v(null), uK: v(0), uA: own.uA }));
    for (const [m, o] of [[frame, 1], [veil, 8], [tag, 9]]) { m.frustumCulled = false; m.renderOrder = o; m.visible = false; V.scene.add(m); }
    veil.scale.setScalar(R); frame.scale.setScalar(R / 166); pool.push({ veil, frame, tag, own, e: null, k: 0, fl: 0 });
  }

  // ---- where you are
  let near = [], aim = null, lastS = null, idle = 0, bT = 0, bD = 0, going = null, moteT = 0, hintOn = null;
  const pt = { on: false, touch: false, x0: 0, x: 0, y0: 0, y: 0, mx: null, my: 0, id: null };
  function gates(p, lo = 200, hi = 3300) { // every gate between just behind you and far ahead
    const out = [], k0 = Math.floor((p.s - g.s0 - START) / C); for (let k = k0 - 1; k <= k0 + 1; k++) for (const e of list) { const q = where(e, k); if (q.s > p.s - lo && q.s < p.s + hi) out.push({ e, k, ...q }); } return out;
  }

  // ---- take the controls, and give them back when you stop
  const body = document.body;
  function take() { if (O.ctl || g.world !== RIVER) return; O.ctl = true; g.auto = false; idle = 0; body.classList.add('rc'); document.activeElement?.blur?.(); }
  function release() { if (!O.ctl) return; O.ctl = false; body.classList.remove('rc'); g.input.steer = 0; g.input.fall = false; g.input.aim = 0; if (g.world === RIVER && g.mode === 'menu') g.auto = true; }
  const live = () => O.on && g.world === RIVER && g.mode === 'menu' && g.screen === 'menu' && !going;
  addEventListener('keydown', (e) => {
    if (!live() || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), a = document.activeElement;
    if (FLY.has(k)) { if (a && (a.tagName === 'INPUT' || (k === ' ' && a.tagName === 'BUTTON' && a.id !== 'bGo'))) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) g.keys[k] = true; take(); idle = 0; }
    else if (k === 'escape' && O.ctl) { e.stopImmediatePropagation(); release(); }
    else if ((k === 'shift' || k === 'e') && O.ctl) g.input.boost = true;
  }, true);
  const cv = g.$('c');
  cv.addEventListener('pointerdown', (e) => { if (!live() || (e.pointerType === 'mouse' && e.button !== 0)) return; pt.on = true; pt.touch = e.pointerType !== 'mouse'; pt.id = e.pointerId; pt.x0 = pt.x = e.clientX; pt.y0 = pt.y = e.clientY; if (!pt.touch) { pt.mx = e.clientX; pt.my = e.clientY; } take(); });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { pt.mx = e.clientX; pt.my = e.clientY; if (O.ctl) idle = Math.min(idle, 4); } else if (e.pointerId === pt.id) { pt.x = e.clientX; pt.y = e.clientY; if (Math.abs(pt.x - pt.x0) > 58) pt.x0 = pt.x - Math.sign(pt.x - pt.x0) * 58; if (Math.abs(pt.y - pt.y0) > 62) pt.y0 = pt.y - Math.sign(pt.y - pt.y0) * 62; } }, true);
  const up = (e) => { if (e.pointerId === pt.id || e.pointerType === 'mouse') pt.on = false; }; addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  addEventListener('blur', () => { pt.on = false; });
  addEventListener('mousedown', (e) => { if (e.button === 2 && O.ctl && g.world === RIVER) { e.preventDefault(); g.input.boost = true; } }, true);

  // how it reads your hands, the same as a flight, then a gentle pull toward the gate you are heading for
  O.input = (dt) => {
    if (!live()) { if (O.ctl && (g.world !== RIVER || g.mode !== 'menu')) release(); return; }
    const K = g.keys, p = g.p, held = K[' '] || K.a || K.d || K.w || K.s || K.arrowleft || K.arrowright || K.arrowup || K.arrowdown || pt.on;
    idle = held ? 0 : idle + dt; if (O.ctl && idle > 10) release(); if (!O.ctl) return;
    let s = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0), f = !!(K[' '] || K.s || K.arrowdown || pt.on), a = (K.w || K.arrowup ? 1 : 0) - (K.s || K.arrowdown ? 1 : 0);
    if (!s) { if (pt.on && pt.touch) s = clamp((pt.x - pt.x0) / 58, -1, 1); else if (pt.mx != null) { const m = (pt.mx / innerWidth - 0.5) * 2; s = Math.abs(m) < 0.07 ? 0 : clamp((m - Math.sign(m) * 0.07) * 1.7, -1, 1); } }
    if (!a && pt.on && pt.touch) a = clamp((pt.y0 - pt.y) / 62, -1, 1);
    if (aim && !aim.lock) { const d = aim.s - p.s, want = clamp((aim.x - p.x) / 16, -1, 1), w = ss(380, 120, d) * ss(-10, 30, d); if (s * want >= -0.25) s += (want - s) * w * 0.8; if (p.y > Y0 + R * 0.45 && d < 160) f = true; }
    if (bT > 0) { bT -= dt; s = bD; f = false; }
    g.input.steer = s; g.input.fall = f; g.input.aim = a;
  };

  // ---- every frame, before the picture
  O.frame = (dt, cam) => {
    try { step(dt, cam); } catch (err) { console.error(err); O.off(); g.fallback(); }
  };
  function step(dt, cam) {
    const here = O.on && g.world === RIVER; U.uCos.value = here ? 1 : 0; if (arc) arc.visible = !here; body.classList.toggle('riv', O.on && g.mode === 'menu' && g.world === RIVER);
    if (!here) { for (const q of pool) q.veil.visible = q.frame.visible = q.tag.visible = false; for (const o of U.uCosP.value) o.w = 0; lastS = null; going = null; return; }
    if (!list.length) lay();
    const p = g.p, Oo = Math.floor(cam.s / 4096) * 4096, L = gates(p);
    // the gate you are heading for: the first open one ahead that is not far off to one side
    let best = null, bs = 1e9; for (const q of L) { const d = q.s - p.s; if (d < 15 || d > 1400 || locked(q.e)) continue; const c = d + Math.abs(q.x - p.x) * 1.6; if (c < bs) { bs = c; best = q; } }
    aim = best ? { ...best, lock: false } : null; if (best && !going && best.e.i != null && !O.ctl) g.select(best.e.i);
    // the gates: hand each close one a frame, a face and a name
    const used = new Set(); for (const q of pool) { q.hit = L.find((c) => c.e === q.e && c.k === q.k); if (q.hit) used.add(q.hit); else q.e = null; }
    for (const c of L) { if ([...used].includes(c)) continue; const q = pool.find((o) => !o.e); if (!q) break; q.e = c.e; q.k = c.k; q.hit = c; q.fl = 0; used.add(c); const u = q.own; u.uA.value.copy(c.e.A); u.uB.value.copy(c.e.B); u.uC.value.copy(c.e.Cz); u.uD.value.copy(c.e.D); u.uE.value.copy(c.e.E); u.uS.value.copy(c.e.S); u.uG.value.copy(c.e.G); q.tag.material.uniforms.uT.value = label(c.e); }
    for (const q of pool) {
      const c = q.hit, on = !!c; q.veil.visible = q.frame.visible = q.tag.visible = on; if (!on) continue;
      const z = -(c.s - Oo), d = c.s - p.s, lk = locked(c.e), u = q.own; if (!q.tag.material.uniforms.uT.value?.ok) q.tag.material.uniforms.uT.value = label(c.e);
      q.veil.position.set(c.x, Y0, z); q.frame.position.copy(q.veil.position); q.tag.position.set(c.x, Y0 + R + 24, z); q.tag.scale.set(13 * 6.4, 13, 1);
      q.fl = Math.max(0, q.fl - dt * 1.6); const k = ss(3300, 2500, d) * ss(-200, -60, d);
      u.uK.value = k; u.uL.value = lk ? 1 : 0; u.uSo.value = c.e.i === SOUL ? 1 : 0; u.uF.value = q.fl; u.uH.value += ((aim && aim.e === c.e && aim.k === c.k ? 1 : 0) - u.uH.value) * (1 - Math.exp(-dt * 3)); q.tag.material.uniforms.uK.value = k * (lk ? 0.42 : 1);
    }
    // the four nearest, for the light they throw on the water
    const four = L.slice().sort((a, b) => Math.abs(a.s - p.s + 300) - Math.abs(b.s - p.s + 300)).slice(0, 4);
    for (let i = 0; i < 4; i++) { const c = four[i], P = U.uCosP.value[i]; if (!c) { P.w = 0; continue; } const lk = locked(c.e), m = ss(3300, 2400, c.s - p.s); P.set(c.x, Y0, -(c.s - Oo), R * m); U.uCosA.value[i].copy(c.e.A).multiplyScalar(lk ? 0.3 : 1); U.uCosB.value[i].copy(c.e.B).multiplyScalar(lk ? 0.3 : 1); }
    // through a gate, or turned away at a shut one
    if (lastS != null && !going && g.screen === 'menu' && !g.fading) for (const c of L) {
      const lx = (p.x - c.x) / R, ly = (p.y - Y0) / R, d = c.s - p.s;
      if (locked(c.e)) { if (d < 9 && d > -3 && inside(lx, ly, 0.06)) { if (bT <= 0) { bT = 0.85; bD = Math.sign(pathX(p.s) - c.x) || 1; const q = pool.find((o) => o.e === c.e); if (q) q.fl = 1; p.vs = Math.max(12, p.vs * 0.3); p.vy = Math.max(p.vy, 18); p.vx = bD * 40; V.pulse(p.x, c.s, 1.1, 70); V.burst(p.x, p.y, c.s - 1, 40, 22, new V3(1.8, 1.3, 0.8), 0, 0.7, 0.8, -8); g.snd.ev('nudge'); g.kick(0.5, 0.7); } else bT = Math.max(bT, 0.2); if (p.s > c.s - 2) p.s = c.s - 2; } continue; }
      if (lastS < c.s && p.s >= c.s && inside(lx, ly, 0.12)) { through(c); break; }
    }
    lastS = p.s;
    // light in the air over the water, and motes leaving the open gates
    motes(dt, p, cam, L);
    // the first few times, say what to do
    const h = !g.save.rv ? (g.touch ? 'Touch and hold to fly, slide to steer into a gate' : 'Hold Space to fly, steer into a gate') : null;
    if (h !== hintOn || (h && g.$('wl').textContent !== h)) { hintOn = h; if (h) g.$('wl').textContent = h; else g.redraw(); }
  }
  function through(c) {
    going = c; const e = c.e, A = e.A.clone().lerp(e.Cz, 0.4); O.last = e; g.save.rv = 1; g.store();
    const q = pool.find((o) => o.e === e); if (q) q.fl = 1; V.pulse(c.x, c.s, 2.2, 160); V.burst(g.p.x, g.p.y, c.s, 120, 40, A.clone().multiplyScalar(1.6), 0, 1.1, 1.4, g.p.vs * 0.8, 4); g.snd.ev('portal', {});
    body.classList.remove('rc'); O.ctl = false; g.enter(e, new V3().copy(e.A).lerp(e.B, 0.5).multiplyScalar(0.9));
  }
  function motes(dt, p, cam, L) {
    moteT += dt * 46; const c1 = new V3(0.7, 0.85, 1.6), c2 = new V3(1.1, 0.6, 1.5);
    while (moteT > 1) { moteT--; const s = cam.s + 20 + Math.random() ** 1.4 * 520, x = pathX(s) + (Math.random() - 0.5) * 150, y = height(x, s) + 0.4 + Math.random() ** 2 * 18; V.part(x, y, s, (Math.random() - 0.5) * 2, 0.6 + Math.random() * 1.6, 9 + Math.random() * 8, Math.random() < 0.6 ? c1 : c2, 0, 0.18 + Math.random() * 0.4, 2.5 + Math.random() * 3); }
    for (const c of L) { const d = c.s - p.s; if (c.e.i !== SOUL || d < 0 || d > 1100 || Math.random() > dt * 22) continue; const a = Math.random() * Math.PI * 2, r = R * (1.3 + Math.random() * 1.6), x = c.x + Math.cos(a) * r, y = Math.max(1, Y0 + Math.sin(a) * r * 0.6), sp = 0.5 + Math.random() * 0.5; V.part(x, y, c.s + 30 + Math.random() * 60, (c.x - x) * sp, (Y0 - y) * sp, -40 * sp - Math.random() * 20, new V3(0.55, 0.85, 1.7).multiplyScalar(locked(c.e) ? 0.8 : 1.4), 0, 0.5 + Math.random() * 0.7, 1.9 + Math.random()); } // souls drifting in to Still, even while it is barred
    for (const c of L) { const d = c.s - p.s; if (d < 0 || d > 900 || locked(c.e) || Math.random() > dt * 14) continue; const a = Math.random(), b = Math.random() * 0.9 - 0.45, y = Y0 + R * b, w = (1 - b) * 0.57735 * R * (Math.random() * 2 - 1); V.part(c.x + w, Math.max(0.6, y), c.s - 1, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, -6 - Math.random() * 10, (a < 0.5 ? c.e.A : c.e.Cz).clone().multiplyScalar(1.6), 0, 0.35 + Math.random() * 0.5, 3 + Math.random() * 2); }
  }

  // ---- where to start: just before a world's gate, or just out of it when you come back
  O.home = (i, out) => {
    if (!list.length) lay(); for (const t of names.values()) t.ok = false; const e = (out && (O.last?.far || O.last?.mine && g.world === MADE) ? O.last : null) || list.find((x) => x.i === i) || list[0]; if (O.last?.far) O.last = null;
    going = null; release(); g.launch(RIVER, { auto: true, at: e.off + (out ? 30 : e.lv || e.mine ? -290 : -430) }); for (const w of V.whales) w.on = 0; // no rays left over from the world you came out of
    const p = g.p; if (out) { const c = where(e, 0); p.x = c.x - e.side * 8; p.y = Y0 + 4; p.vx = -e.side * 14; p.vs = 70; g.snap(); const q = pool.find((o) => o.e === e); if (q) q.fl = 1; V.burst(p.x, p.y, c.s + 2, 90, 30, e.A.clone().multiplyScalar(1.5), 0, 1.0, 1.4, 40, 4); }
    lastS = null; if (e.i != null) g.select(e.i);
  };
  O.off = () => { O.on = false; release(); U.uCos.value = 0; if (arc) arc.visible = true; for (const q of pool) q.veil.visible = q.frame.visible = q.tag.visible = false; body.classList.remove('riv', 'rc'); };
  O.relay = () => { list = []; }; // the levels changed, lay the bank out again next frame
  O.list = () => list;

  // ---- the start screen sits lighter over a place you can fly in. Its buttons still take a press, the rest of it lets your hands through to the river
  const css = document.createElement('style'); css.textContent = `body.riv #menu.on{pointer-events:none;background:linear-gradient(0deg,rgba(4,3,14,.62),rgba(4,3,14,.18) 30%,transparent 52%)}body.riv #menu.on button{pointer-events:auto}
#menu .title,#nwp,#tn,#worlds{transition:opacity .8s}body.riv.rc #menu .title,body.riv.rc #nwp,body.riv.rc #tn,body.riv.rc #worlds{opacity:0;pointer-events:none!important}body.riv.rc #menu .row{opacity:.62}
@media(max-width:640px){body.riv #worlds{display:none!important}}`; document.head.append(css);
  return O;
}
