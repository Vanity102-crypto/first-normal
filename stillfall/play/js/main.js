import { Vector3 } from './three.module.js';
import { View, FINISHES } from './view.js';
import { WORLDS, ECHOES } from './worlds.js';
import { amp, height } from './terrain.js';
import { build, LEN, pathX } from './course.js';
import { newState, step, pilot, DT } from './sim.js';
import { Sound } from './audio.js';
const $ = (i) => document.getElementById(i), touch = matchMedia('(pointer:coarse)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const KEY = 'stillfall1', def = { open: 0, cip: {}, echo: {}, best: 0, fin: 0, runs: 0, set: { music: 0.7, fx: 0.8, q: touch ? 1 : 2, sway: 1 }, taught: false };
let save = def; try { const j = JSON.parse(localStorage.getItem(KEY)); if (j) save = { ...def, ...j, set: { ...def.set, ...j.set } }; } catch { /* first flight, or storage is off */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* play on without it */ } };
const ciphers = () => Object.values(save.cip).reduce((n, a) => n + a.filter(Boolean).length, 0);
let lc = null, carve = 0, plume = 0, manta = 0; const places = () => Object.values(save.echo).reduce((n, a) => n + a.filter(Boolean).length, 0);
const snd = new Sound(); Object.assign(snd.vol, { music: save.set.music, fx: save.set.fx });
let V; try { V = new View($('c')); } catch (e) { console.error(e); $('bootT').textContent = 'This browser could not start 3D graphics. Try turning on hardware acceleration, or another browser.'; throw e; }

// ---------- three things a night. the same three for everybody, new ones tomorrow
const WANT = [['clean', 12, 'Land clean, 12 times'], ['perfect', 4, 'Land perfectly, 4 times'], ['mote', 60, 'Catch 60 lights'], ['gate', 5, 'Go through 5 gates'], ['roll', 8, 'Roll 8 times'], ['flow', 6, 'Keep 6 going in a row'], ['echo', 1, 'Find a place under a beam'], ['cipher', 1, 'Touch a cipher, up high'], ['far', 4000, 'Fly 4,000 metres'], ['daily', 1, 'Finish today\u2019s fall'], ['drift', 60, 'Drift for a minute'], ['up', 90, 'Get 90 metres off the ground']];
const tonight = () => { const n = today().n; if (!save.dw || save.dw.n !== n) save.dw = { n, c: {}, done: [] }; const o = [], k = (n * 7 + 3) % WANT.length; for (const j of [0, 5, 7]) o.push(WANT[(k + j) % WANT.length]); return o; };
function did(k, v = 1, top) {
  if (mode !== 'play' || auto) return; const L = tonight(), w = L.find((x) => x[0] === k); if (!w) return; const D = save.dw, was = D.c[k] || 0; D.c[k] = top ? Math.max(was, v) : was + v; if (D.done.includes(k) || D.c[k] < w[1]) return;
  D.done.push(k); const all = D.done.length === 3; if (all) { save.nights = (save.nights || 0) + 1; } store(); const f = all && FINISHES.find((x) => x.day === save.nights); say(all ? (f ? `That is all three. ${f.name} droplet unlocked` : `That is all three. ${save.nights} nights now`) : w[2].split(',')[0] + '. Done', 2.6); snd.ev('gate');
}
function drawNight() { const L = tonight(), e = $('tn'), D = save.dw; e.textContent = ''; const h = document.createElement('b'); h.textContent = D.done.length === 3 ? 'Tonight, all done' : 'Tonight'; e.append(h); for (const [k, n, t] of L) { const s = document.createElement('span'), dn = D.done.includes(k), c = Math.min(n, Math.floor(D.c[k] || 0)); s.className = dn ? 'dn' : ''; s.textContent = t + (dn || !c || n === 1 ? '' : ` (${c.toLocaleString('en-US')})`); e.append(s); } if (save.nights) { const s = document.createElement('i'); s.textContent = save.nights === 1 ? '1 night' : save.nights + ' nights'; e.append(s); } }

// ---------- state
let mode = 'menu', screen = 'menu', prev = 'menu', sel = 0, world = 0, drift = false, p, items = [], cur = { i: 0 }, s0 = 0, nextBuilt = false, beam = null, lap = 0, run, dieT = 0, endT = 0, fade = 1, fadeTo = 0, fadeC = new Vector3(0.02, 0.02, 0.04), rad = 0, shake = 0, dark = 0, slow = 1, ps = { x: 0, y: 0, s: 0 }, acc = 0, auto = false, autoN = 0, hint = 0, hintT = 0, cam = { x: 0, y: 30, s: -20, tx: 0, ty: 20, ts: 20, roll: 0, fov: 66 }, photo = null, swirl = 0;
const input = { fall: false, steer: 0, dash: 0 }, keys = {}, ptr = { on: false, x0: 0, x: 0, mouse: null, id: null };
const amps = (i, j, at) => Object.assign(amp, { a: WORLDS[i].amp, b: WORLDS[j].amp, ma: WORLDS[i].range, mb: WORLDS[j].range, s0: at, w: 900 });
let daily = null; // today's fall: one world, the same course for everybody, and the autopilot's own score to beat
const seed = (i) => 1000 + i * 77 + (daily ? daily.n : lap) * 7919;
const today = () => { const d = new Date(), n = Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); return { n, w: n % 6 }; };
function par() { // fly it once without drawing it
  const q = newState(s0), it = build(WORLDS[world], s0, seed(world)), c = { i: 0 }, inp = { fall: false, steer: 0, dash: 0 }; q.x = pathX(q.s); q.y = height(q.x, q.s) + 34;
  for (let k = 0; k < 40000 && q.s < s0 + LEN - 40; k++) { if (k % 12 === 0) { inp.fall = pilot(q); let t = null; for (let i = c.i; i < it.length; i++) { const o = it[i]; if (o.s > q.s + 170) break; if (o.on && o.s > q.s + 14 && (o.t === 'mote' || o.t === 'gate')) { t = o; break; } } inp.steer = t ? clamp((t.x - q.x) / 14, -1, 1) : clamp((pathX(q.s + 60) - q.x) / 20, -1, 1); } step(q, inp, it, c, () => {}, { zen: true, drain: 0 }); } return Math.max(4000, q.score); }
const MED = [['gold', 1.2], ['silver', 0.8], ['bronze', 0.45]], medal = (sc) => MED.find(([, k]) => sc >= daily.par * k)?.[0] || '';
function dailyEnd() {
  did('daily');
  const sc = Math.round(p.score), old = save.daily?.n === daily.n ? save.daily.best : 0, m = medal(sc), nb = sc > old; if (nb) { save.daily = { n: daily.n, best: sc, m }; store(); }
  const t = Math.round(run.t), next = MED.slice().reverse().find(([, k]) => sc < daily.par * k); mode = 'end'; $('hud').classList.remove('on'); tip(''); document.querySelector('#end h2').textContent = m ? 'Today, ' + m : 'Today, done'; document.querySelector('#end h2+p').textContent = WORLDS[world].name;
  stat([[sc.toLocaleString('en-US'), 'score'], [`${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`, 'in flight'], [run.perfect, 'perfect landings'], [Math.max(old, sc).toLocaleString('en-US'), 'your best today']]);
  $('eTxt').textContent = next ? `${Math.ceil(daily.par * next[1]).toLocaleString('en-US')} gets you ${next[0]}. New fall tomorrow.` : 'That is the top medal. New fall tomorrow.'; $('bShare').hidden = false; $('bShare').textContent = 'Copy my result';
  $('bShare').onclick = () => navigator.clipboard?.writeText(`Stillfall, today's fall\n${WORLDS[world].name}: ${sc.toLocaleString('en-US')}${m ? ', ' + m : ''}\nhttps://vanity102-crypto.github.io/first-normal/stillfall/`).then(() => { $('bShare').textContent = 'Copied'; }, () => { $('bShare').textContent = 'Could not copy'; });
  show('end'); snd.hush?.();
}
function launch(i, o = {}) {
  daily = o.daily ? today() : null;
  world = i; lap = 0; drift = !!o.drift; auto = !!o.auto; s0 = i * LEN; amps(i, i, s0); items = build(WORLDS[i], s0, seed(i)); cur = { i: 0 }; nextBuilt = false; beam = null; dark = 0; dieT = 0; endT = 0; rad = 0; slow = 1; swirl = 0;
  p = newState(s0 + (o.at || 0)); p.x = pathX(p.s); p.y = height(p.x, p.s) + (auto ? 24 : 34); ps = { ...p }; acc = 0; V.pulses = []; V.trails.forEach((t) => { t.h = []; }); V.whales.forEach((w) => { w.s0 = null; }); V.flock.s = -1e9; V.setWorld(i, (p.s - s0) / LEN); V.fresh(); V.prep(i); lc = null; if (daily) daily.par = par(); snapCam(); snd.w = i; snd.flow = 0; accent(i);
}
function accent(i) { document.documentElement.style.setProperty('--acc', WORLDS[i].emis[0]); }
function begin(i, o = {}) { snd.start(); fadeOut(() => { launch(i, o); mode = 'play'; run = { from: i, w: {}, t: 0, score: 0, best: 0, perfect: 0, clean: 0, motes: 0, top: 0 }; show(null); $('hud').classList.add('on'); card(daily ? 'Today: ' + WORLDS[i].name : WORLDS[i].name, daily ? `Gold is ${Math.ceil(daily.par * MED[0][1]).toLocaleString('en-US')}` : WORLDS[i].line); hint = !save.taught && (i === 0 || daily) && !o.drift ? 1 : 0; hintT = 0; $('light').style.display = drift ? 'none' : ''; $('c').focus({ preventScroll: true }); }); }
function toMenu() { fadeOut(() => { mode = 'menu'; $('hud').classList.remove('on'); $('card').classList.remove('on'); tip(''); launch(sel, { auto: true, at: 420 }); show('menu'); drawWorlds(); }); }
let fadeCb = null; function fadeOut(cb) { fadeTo = 1; fadeCb = cb; const h = V.U.uHor.value; fadeC.set(h.x * 0.25, h.y * 0.25, h.z * 0.28); }
function show(id) { for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id); screen = id; if (id && !touch) document.querySelector(`#${id} .go,#${id} .lst button`)?.focus({ preventScroll: true }); }

// ---------- words on screen
let cardT = 0, sayT = 0; function card(a, b) { const c = $('card'); c.children[0].textContent = a; c.children[1].textContent = b; c.classList.add('on'); cardT = 3.6; }
function say(t, n = 1.1) { $('say').textContent = t; $('say').classList.add('on'); sayT = n; }
function tip(h) { const e = $('tip'); if (e._h === h) return; e._h = h; if (h) { e.textContent = ''; h.split('|').forEach((s, i) => { if (i % 2) { const k = document.createElement('kbd'); k.textContent = s; e.append(k); } else e.append(s); }); } e.classList.toggle('on', !!h); }
function teach(dt) {
  if (!hint) return; const down = height(p.x, p.s + 14) < height(p.x, p.s) - 2; hintT += dt; const K = touch ? 'Touch and hold' : 'Hold |Space|';
  if (hint === 1) { tip(p.s - s0 > 210 ? K + ' to fall down the slopes' : ''); if (input.fall && down) run.h = (run.h || 0) + dt; if (run.h > 0.7) { hint = 2; hintT = 0; } }
  else if (hint === 2) { tip('Let go on the way up, and float'); if (!input.fall && p.air > 0.7) { hint = 3; hintT = 0; } }
  else if (hint === 3) { tip('Fall again, and land on a downhill side'); if (run.clean > 0) { hint = 4; hintT = 0; } }
  else if (hint === 4) { tip(touch ? 'Slide your finger to steer into the lights' : 'Steer into the lights with |A| and |D|'); if (hintT > 5.5) { hint = 5; hintT = 0; } }
  else if (hint === 5) { tip('The bar below is your light. Do not let it go out'); if (hintT > 4.2) { hint = 6; hintT = 0; } }
  else { tip('Beams on the horizon mark places worth finding'); if (hintT > 4.5) { hint = 0; tip(''); save.taught = true; store(); } }
}
// ---------- what the flight reports
function ev(n, d) {
  if (n === 'mote') { snd.ev('mote', p.chain - 1); if (!auto) { run.motes++; did('mote'); } const c = V._mc; V.burst(d.x, d.y, d.s, 7, 13, new Vector3(c.x, c.y, c.z).multiplyScalar(1.1), 0, 0.9, 0.7, p.vs * 0.92); return; }
  const live = mode === 'play';
  if (n === 'clean' || n === 'land' || n === 'thud') { const h = d.hit || 0; V.stamp(p.x, p.s, p.x, p.s + 0.01, 5 + h * 9, 0.9, 0, 0, 1); cam.dv = -(5 + h * 26) * save.set.sway; lc = null; }
  if (n === 'clean') { V.pulse(p.x, p.s, d.perfect ? 1.25 : 0.8, 70 + p.vs * 0.9); spray(d.perfect ? 64 : 38, 1.15); if (d.perfect) V.burst(p.x, p.y, p.s, 26, 26, V.core.clone().multiplyScalar(1.3), 0, 0.7, 0.9, p.vs * 0.9, 12); if (live) { run.clean++; did('clean'); did('flow', Math.min(p.flow, 99), 1); if (d.perfect) { run.perfect++; did('perfect'); } say(d.perfect ? 'Perfect' : 'Clean', 0.8); shake = Math.max(shake, 0.18); } }
  else if (n === 'land') spray(26, 0.8); else if (n === 'thud') { spray(70, 1.4); shake = 0.7; }
  else if (n === 'pop') spray(16, 0.6);
  else if (n === 'roll') { did('roll'); const c = V.core.clone().multiplyScalar(0.8); for (let i = 0; i < 16; i++) V.part(p.x - p.rollD * (1 + Math.random() * 3), p.y + (Math.random() - 0.5) * 3, p.s, -p.rollD * (14 + Math.random() * 16), (Math.random() - 0.5) * 8, p.vs * 0.8, c, 0, 0.5, 0.5); }
  else if (n === 'lift') { if (live) say('Rising air. Float, and let it take you', 1.8); }
  else if (n === 'echo') { V.pulse(d.x, d.s, 2, 120); V.pulse(d.x, d.s, 1.2, 60); V.burst(d.x, d.y + 20, d.s, 110, 46, V.liftC.value.clone().multiplyScalar(1.6), 0, 1.3, 2.4, 20); if (live) { const a = save.echo[world] || (save.echo[world] = [0, 0, 0]); a[d.n] = 1; did('echo'); store(); lore(...ECHOES[world][d.n]); } }
  else if (n === 'gate') { V.pulse(d.x, d.s, 0.9, 150); rad = Math.max(rad, 1); V.burst(d.x, d.y, d.s, 60, 34, V.U.uEmis.value.clone().multiplyScalar(0.8), 0, 1.0, 1.1, p.vs * 0.7); did('gate'); if (live) say('Through', 0.8); }
  else if (n === 'node') { V.pulse(d.x, d.s, 1.6, 130); V.pulse(d.x, d.s, 1.0, 80); V.burst(d.x, d.y + 8, d.s, 50, 26, V.U.uEmis.value.clone().multiplyScalar(0.8), 0, 1.2, 1.4, 30); if (live) say('The node wakes', 1.1); }
  else if (n === 'cipher') { V.burst(d.x, d.y, d.s, 90, 30, new Vector3(0.8, 1, 1.7), 0, 1.3, 1.6, p.vs * 0.85); V.pulse(d.x, d.s, 1, 120); if (live) { const a = save.cip[world] || (save.cip[world] = [0, 0, 0]), had = a[d.n], b = ciphers(); a[d.n] = 1; did('cipher'); store(); const f = FINISHES.find((x) => x.need > b && x.need <= ciphers()); say(f ? `Cipher found. ${f.name} droplet unlocked` : `Cipher ${a.filter(Boolean).length} of 3${had ? ', again' : ''}`, 2.4); } }
  else if (n === 'hurt') { shake = 1.4; V.burst(p.x, p.y, p.s, 50, 34, V.U.uStone.value.clone().multiplyScalar(2), 0.9, 1.4, 1.1, 20, 30); V.burst(p.x, p.y, p.s, 30, 40, V.core, 0, 0.7, 0.8, 30); }
  else if (n === 'aim') beam = d; else if (n === 'beam') { shake = Math.max(shake, clamp(1.5 - (d.s - p.s) / 400, 0.3, 1.4)); V.pulse(d.x, d.s, 2, 150); const y = height(d.x, d.s); V.burst(d.x, y + 2, d.s, 130, 60, new Vector3(2.2, 0.8, 0.25), 0, 1.8, 1.5, 0, 34); }
  else if (n === 'portal') portal(); else if (n === 'dark' && live) { dieT = 0.001; $('say').classList.remove('on'); tip(''); }
  if (!auto || n === 'portal') snd.ev(n, d);
}
function spray(n, k) { const c = V.sandCol(1), w = V.U.uWet.value.x > 0.5 ? 0.55 : 0.8, y = height(p.x, p.s); for (let i = 0; i < n; i++) { const a = (Math.random() - 0.5) * 2; V.part(p.x + a * 1.5, y + 0.3, p.s - Math.random() * 2, a * 22 * k + p.vx * 0.5, (5 + Math.random() * 17) * k, p.vs * (0.35 + Math.random() * 0.4), c, w, (1.0 + Math.random() * 1.8) * k, 0.6 + Math.random() * 0.8, 26, 1.8); } }
// sand that behaves: a steady hiss off the hull, a wall of it thrown wide in a turn, dust that hangs, and a track left behind
function sand(dt) {
  const g = p.grounded && !p.dead, sp = clamp((p.vs - 34) / 70, 0, 1.3), want = g ? clamp(Math.abs(input.steer) * 0.75 + Math.abs(p.vx) / 90 + (p.fall ? 0.12 : 0), 0, 1.3) * sp : 0; carve += (want - carve) * (1 - Math.exp(-dt * 9)); const out = -(Math.abs(input.steer) > 0.05 ? Math.sign(input.steer) : -Math.sign(p.vx)) || 1, wet = V.U.uWet.value.x > 0.5;
  if (g) { const c = V.sandCol(1.05), r = (34 * sp + 190 * carve) * dt, y = height(p.x, p.s) + 0.2; let n = Math.floor(r + Math.random());
    while (n--) { const k = Math.random(), side = Math.random() < 0.18 + 0.35 * (1 - carve) ? -out : out, u = Math.random(); V.part(p.x + side * (0.5 + u), y, p.s - 1.6 + Math.random() * 2, side * (6 + (12 + 24 * k) * carve) + p.vx * 0.55, 2.5 + (5 + 13 * u) * (0.25 + carve), p.vs * (0.5 + 0.3 * k), c, wet ? 0.5 : 0.75, 0.5 + 1.1 * u + carve * 0.8, 0.45 + 0.75 * k, 30, 2.2); }
    plume += dt * (5 + 20 * carve) * sp; while (plume > 1) { plume--; V.part(p.x + out * Math.random() * 3 * carve, y + 0.6, p.s - 2.5, out * 6 * carve, 1.6 + Math.random() * 2.4, p.vs * 0.26, c, wet ? 0.10 : 0.17, 3.2 + Math.random() * 2.5, 1.3 + Math.random() * 0.9, -1.0, 2.4); }
    const v = V.U.uVeinA.value; if (v.x + v.y + v.z > 0.5 && Math.random() < dt * (20 + 90 * carve)) V.part(p.x + out * 0.6, y, p.s - 1, out * (4 + 18 * carve * Math.random()), 5 + Math.random() * 12, p.vs * 0.7, v, 0, 0.45, 0.5 + Math.random() * 0.7, 18);
    if (lc) V.stamp(lc[0], lc[1], p.x, p.s, 3.0 + carve * 1.5, 0.75 + 0.25 * sp, Math.sign(-out) * Math.min(1, carve * 1.4), Math.min(1, carve)); lc = [p.x, p.s];
  } else { lc = null; const h = p.y - height(p.x, p.s); if (h < 9 && !p.dead && Math.random() < dt * 34 * sp * (1 - h / 9)) { const d = Math.random() < 0.5 ? -1 : 1; V.part(p.x + d * 1.5, p.y - h + 0.4, p.s - 3, d * (7 + Math.random() * 9), 1.5 + Math.random() * 3, p.vs * 0.4, V.sandCol(1), wet ? 0.3 : 0.32, 1.8, 0.8, 4, 2.4); } }
  if (p.lift && Math.random() < dt * 60) { const a = Math.random() * 6.283, q = 4 + Math.random() * 14; V.part(p.x + Math.cos(a) * q, p.y - 12, p.s + Math.sin(a) * q + p.vs * 0.2, -Math.sin(a) * 9, 34 + Math.random() * 20, p.vs * 0.9, V.liftC.value, 0, 0.8, 1); }
}
// fly with the sky's own animals and they carry you for a while
function ride(dt) { let n = 0; if (!p.fall && !p.dead) for (const w of V.whales) { if (w.on > 0.5 && w.px != null && Math.hypot(w.px - p.x, (w.py - p.y) * 1.4, w.s0 - p.s) < w.s * 1.05) n = 1; } if (n) { p.vy += (8 - p.vy) * dt * 2; if (!auto) p.light = Math.min(1, p.light + dt * 0.10); if (manta <= 0 && mode === 'play') { say('It lets you ride along', 1.6); snd.ev('lift'); } manta = 6; } else manta -= dt; }
let loreT = 0; function lore(a, b) { const e = $('lore'); e.children[0].textContent = a; e.children[1].textContent = b; e.classList.add('on'); loreT = 6.5; }
function record() { run.w[world] = { light: p.light }; }
function portal() {
  rad = 1.8; shake = 0.8; const at = p.s; if (mode === 'play') record();
  if (mode === 'play' && daily) { dailyEnd(); return; }
  if (mode === 'play' && world === 5 && !drift) { endT = 0.001; $('hud').classList.remove('on'); tip(''); return; }
  world = (world + 1) % 6; if (world === 0) lap++; s0 += LEN; nextBuilt = false; V.change(world, p.x, at); snd.w = world; accent(world); while (items.length && items[0].s < s0 - 300) items.shift(); cur.i = 0;
  if (mode === 'play') { card(WORLDS[world].name, WORLDS[world].line); if (!drift && world > save.open) { save.open = world; store(); } if (!drift) hint = 0; }
}
const nextWorld = () => (world + 1) % 6;
function tick() {
  ps.x = p.x; ps.y = p.y; ps.s = p.s;
  if (auto) { if (autoN++ % 12 === 0) { input.fall = pilot(p); let t = null; for (let i = cur.i; i < items.length; i++) { const o = items[i]; if (o.s > p.s + 170) break; if (o.on && o.s > p.s + 14 && (o.t === 'mote' || o.t === 'gate')) { t = o; break; } } input.steer = t ? clamp((t.x - p.x) / 14, -1, 1) : clamp((pathX(p.s + 60) - p.x) / 20, -1, 1); for (let i = cur.i; i < items.length; i++) { const o = items[i]; if (o.s > p.s + 110) break; if (o.on && (o.t === 'spire' || o.t === 'stone' || o.t === 'beam') && o.s > p.s && Math.abs(o.x - p.x) < o.r + 6) input.steer = o.x > p.x ? -1 : 1; } } }
  if (p.dead) { input.fall = false; input.steer = 0; }
  step(p, input, items, cur, ev, { zen: auto || drift || endT > 0, drain: WORLDS[world].drain }); if (auto || drift) p.light = 1; if (p.dead) p.vs *= 1 - DT * 0.9;
  if (!nextBuilt && !daily && !(world === 5 && !drift && !auto) && p.s > s0 + LEN - 3900) { nextBuilt = true; V.prep(nextWorld()); const n = nextWorld(), e = s0 + LEN; amps(world, n, e); if (n === 0) lap++; items = items.slice(cur.i).concat(build(WORLDS[n], e, seed(n))); if (n === 0) lap--; cur.i = 0; }
}
// ---------- camera
function snapCam() { cam.x = p.x; cam.s = p.s - 22; cam.y = p.y + 9; cam.tx = p.x; cam.ty = p.y + 2; cam.ts = p.s + 40; cam.roll = 0; for (const k of ['yaw', 'b', 'o', 'dv', 'dip', 'h', 'yy', 'g']) cam[k] = undefined; }
function camera(dt, q) {
  const k = (r) => 1 - Math.exp(-dt * r), g = height(q.x, q.s), hi = clamp((q.y - g - 4) / 60, 0, 1), sp = clamp((p.vs - 50) / 80, 0, 1), sw = save.set.sway; let ox = 0, back = 12.6 + hi * 13 - sp * 1.6 + (p.grounded ? 0 : 1.8), up = 3.7 + hi * 5 + (p.grounded ? 0 : 1.1);
  if (auto) { const a = V.time * 0.10; ox = Math.sin(a) * 13 * Math.min(1, innerWidth / innerHeight * 0.75); back = 17 + Math.cos(a * 0.7) * 5; up = 5.5 + Math.sin(a * 1.3) * 2.4; } if (p.dead) { back = 18 + dieT * 5; up = 6 + dieT * 3; }
  // the view leans into where you are going, a beat behind the nose
  const hd = Math.atan2(p.vx, p.vs) * (auto ? 0.3 : 0.66); cam.yaw = (cam.yaw ?? 0) + (hd - (cam.yaw ?? 0)) * k(4.6); cam.b = (cam.b ?? back) + (back - (cam.b ?? back)) * k(2.8); cam.o = (cam.o ?? 0) + (ox - p.vx * 0.045 * Math.min(1, innerWidth / innerHeight) - (cam.o ?? 0)) * k(4);
  cam.x = q.x - Math.sin(cam.yaw) * cam.b + cam.o; cam.s = q.s - Math.cos(cam.yaw) * cam.b;
  cam.dv = (cam.dv ?? 0) + (-(cam.dip ?? 0) * 150 - (cam.dv ?? 0) * 15) * dt; cam.dip = clamp((cam.dip ?? 0) + cam.dv * dt, -2, 1);
  cam.h = (cam.h ?? up) + (up - (cam.h ?? up)) * k(3); cam.yy = (cam.yy ?? q.y) + (q.y - (cam.yy ?? q.y)) * k(9) + p.vy * dt * 0.72; cam.yy = clamp(cam.yy, q.y - 5, q.y + 9); cam.y = cam.yy + cam.h + cam.dip;
  const cg = Math.max(height(cam.x, cam.s), height(cam.x + (q.x - cam.x) * 0.4, cam.s + 6)) + 2.1; cam.g = (cam.g ?? cg) + (cg - (cam.g ?? cg)) * k(26); if (cam.y < cam.g) cam.y = cam.g; cam.y = Math.max(cam.y, height(cam.x, cam.s) + 1.3);
  const ly = q.y * 0.5 + cam.y * 0.5 + 0.7 - hi * 5 + clamp(p.vy, -50, 40) * 0.09; cam.ty += (ly - cam.ty) * k(8) + p.vy * dt * 0.6; cam.ty = clamp(cam.ty, cam.y - 16, cam.y + 6); cam.tx = cam.x - cam.o * (auto ? 1.2 : 0.4) + Math.sin(cam.yaw) * (34 + cam.b) + p.vx * 0.10; cam.ts = cam.s + Math.cos(cam.yaw) * (34 + cam.b);
  cam.roll += ((-p.vx * 0.0022 - input.steer * 0.05) * sw - cam.roll) * k(5); const f = 64 + sp * 16 * (0.4 + 0.6 * sw) + rad * 13 * sw + (p.fall && !p.grounded ? 4 * sw : 0) - (p.dead ? 8 : 0); cam.fov += (f - cam.fov) * k(4.5); shake *= Math.exp(-dt * 5.5);
}
// ---------- the frame
let last = performance.now(), ft = 16, ftN = 0, downAt = 0, goodAt = 0, slowN = 0;
function loop(now) { requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (raw > 3) return; adapt(Math.min(raw * 1000, 500), now); frame(Math.min(raw, 0.05)); }
function adapt(ms, now) { if (document.hidden) return; ft += (ms - ft) * 0.05; ftN++; slowN = ms > 55 ? slowN + 1 : 0; if (slowN > 7) { slowN = 0; downAt = now; ft = 16; if (V.q > 0) { V.q--; V.scale = 0.85; V.setQuality(V.q); } else if (V.scale > 0.3) { V.scale *= 0.7; V.resize(); } return; } if (ftN < 70) return; if (ft > 20.5 && now - downAt > 1600) { const wasFt = ft; downAt = now; ft = 16; if (V.scale > 0.62) V.scale = Math.max(0.6, V.scale * clamp(Math.sqrt(17.5 / wasFt), 0.6, 0.9)); else if (V.q > 0) { V.q--; V.setQuality(V.q); V.scale = 0.8; } else if (V.scale > 0.4) V.scale *= 0.88; else return; V.resize(); } else if (ft < 17.4 && V.scale < 1 && now - downAt > 25000 && now - goodAt > 9000) { goodAt = now; V.scale = Math.min(1, V.scale * 1.08); V.resize(); } }
export function frame(dt) {
  fade += clamp(fadeTo - fade, -dt * 1.5, dt * 3.4); if (fadeCb && fade >= 0.999) { const f = fadeCb; fadeCb = null; f(); fadeTo = 0; }
  if (cardT > 0 && (cardT -= dt) <= 0) $('card').classList.remove('on'); if (loreT > 0 && (loreT -= dt) <= 0) $('lore').classList.remove('on'); if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on');
  pad(); const still = mode === 'pause' || mode === 'photo';
  if (!still) {
    if (mode === 'play') steerInput(dt); if (endT > 0) { finale(dt); } else { acc += dt * slow; let n = 0; while (acc >= DT && n++ < 14) { tick(); acc -= DT; } if (n > 13) acc = 0; }
    if (dieT > 0) { dieT += dt; dark = Math.min(1, dieT / 2.4); slow = 0.75; if (dieT > 2.9 && mode === 'play') { mode = 'dark'; $('hud').classList.remove('on'); $('dTxt').textContent = `${WORLDS[world].name}, ${Math.round((p.s - s0) / LEN * 100)}% of the way across. The lights, the gates and every clean landing keep you burning.`; show('dark'); } }
    if (endT === 0) { sand(dt * slow); ride(dt * slow); }
    rad = Math.max(0, rad - dt * 0.75); if (beam && (beam.fire > 4 || !items.includes(beam))) beam = null; if (mode === 'play') { teach(dt); hud(); } snd.flow = auto ? 1 : p.flow; snd.wind(p.vs, !p.grounded, p.fall, p.grounded, carve);
  }
  const a = acc / DT, q = { x: ps.x + (p.x - ps.x) * a, y: ps.y + (p.y - ps.y) * a, s: ps.s + (p.s - ps.s) * a }; if (!still && endT === 0) camera(dt, q); if (endT > 0) { q.x = p.x; q.y = p.y; q.s = p.s; }
  const c = mode === 'photo' ? photoCam(q) : { ...cam }; if (!still) { const j = shake * save.set.sway * 0.5; c.x += (Math.random() - 0.5) * j; c.y += (Math.random() - 0.5) * j; }
  V.render({ live: mode === 'photo', pr: (p.s - s0) / LEN, steer: still ? 0 : input.steer, p: { ...p, ...q }, items, cur: cur.i, cam: c, open: !p.fall, next: nextWorld(), beam, rad: still ? 0 : rad * 0.8 + clamp((p.vs - 95) / 80, 0, 0.5) * save.set.sway, dark, fade, fadeC, exp: mode === 'photo' ? photo.e : 1, hide: mode === 'photo' && photo.hide }, still ? 0 : dt * slow);
}
// the last world ends by letting go for good
function finale(dt) {
  endT += dt; const h = Math.min(1, endT / 7); V.trails.forEach(() => 0); p.vs += (150 - p.vs) * dt; p.vy += (62 * h - p.vy) * dt * 1.4; p.vx += (-p.x * 0.6 - p.vx) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.s += p.vs * dt; p.fall = endT > 3.4; p.grounded = false; ps = { ...p };
  const k = 1 - Math.exp(-dt * 2); cam.x += (p.x - cam.x) * k; cam.s = p.s - 17 - endT * endT * 1.6; cam.y += (p.y + 3 - endT * 2 - cam.y) * k + p.vy * dt * 0.8; cam.tx = p.x; cam.ts = p.s + 60; cam.ty += (p.y + 14 + endT * 3 - cam.ty) * k + p.vy * dt * 0.8; cam.fov += (58 - cam.fov) * k; cam.roll *= 0.98; rad = 0.3 + h * 0.6; if (endT > 5.2) { fadeC.set(1, 0.95, 0.86); fadeTo = 1; }
  if (endT > 8 && mode === 'play') { mode = 'end'; document.querySelector('#end h2').textContent = 'You let go'; document.querySelector('#end h2+p').textContent = 'Six worlds, one long fall.'; $('bShare').hidden = true; save.runs++; const sc = Math.round(p.score), nb = sc > save.best && run.from === 0; if (nb) save.best = sc; store(); const t = Math.round(run.t); stat([[sc.toLocaleString('en-US'), 'score'], [`${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`, 'in flight'], [run.perfect, 'perfect landings'], [`${ciphers()} of 18`, 'ciphers found'], [`${places()} of 18`, 'places found']]); $('eTxt').textContent = nb ? 'Your best flight yet.' : ciphers() < 18 ? 'There are ciphers still up there. They hang high, above the longest jumps.' : 'You have found every cipher.'; show('end'); setTimeout(() => { fadeCb = () => { launch(5, { auto: true, at: 500 }); }; fadeTo = 1; }, 60); }
}
function stat(a) { const e = $('stats'); e.textContent = ''; for (const [b, t] of a) { const d = document.createElement('div'), x = document.createElement('b'); x.textContent = b; d.append(x, t); e.append(d); } }
let hF = -1, hS = -1; let lastS = 0; function hud() { run.t += dtPlay; { const dd = p.s - lastS; if (dd > 0 && dd < 40) did('far', dd); lastS = p.s; if (drift) did('drift', dtPlay); did('up', p.y - height(p.x, p.s), 1); } $('light').firstChild.style.transform = `scaleX(${p.light.toFixed(3)})`; $('light').classList.toggle('low', p.light < 0.25); $('prog').firstChild.style.left = clamp((p.s - s0) / LEN, 0, 1) * 100 + '%'; const sc = Math.round(p.score); if (sc !== hS) { hS = sc; $('score').textContent = sc.toLocaleString('en-US'); } const f = Math.min(p.flow, 10); if (f !== hF) { const e = $('flow'); while (e.children.length > f) e.lastChild.remove(); while (e.children.length < f) e.append(document.createElement('i')); hF = f; } }
let dtPlay = 1 / 60;
// ---------- input
function steerInput(dt) { dtPlay = dt; let s = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), f = !!(keys[' '] || keys.s || keys.arrowdown || ptr.on); if (!s) { if (ptr.on && ptr.touch) s = clamp((ptr.x - ptr.x0) / 58, -1, 1); else if (ptr.mouse != null) { const m = (ptr.mouse / innerWidth - 0.5) * 2; s = Math.abs(m) < 0.07 ? 0 : clamp((m - Math.sign(m) * 0.07) * 1.7, -1, 1); } } if (gp.on) { if (Math.abs(gp.x) > 0.12) s = clamp(gp.x * 1.15, -1, 1); f = f || gp.a; } input.steer = s; input.fall = f; }
const gp = { on: false, x: 0, a: false, b: {} }; function pad() { const g = navigator.getGamepads?.() || []; let q = null; for (const x of g) if (x && x.connected) q = x; gp.on = !!q; if (!q) return; const B = (i) => !!q.buttons[i]?.pressed, edge = (i) => { const n = B(i), o = gp.b[i]; gp.b[i] = n; return n && !o; }; gp.x = q.axes[0] || 0; if (B(14)) gp.x = -1; if (B(15)) gp.x = 1; gp.a = B(0) || B(7) || B(5); const X = edge(2), Y2 = edge(3), LB = edge(4); if (mode === 'play' && (X || Y2 || LB)) input.dash = Math.sign(gp.x) || (LB ? -1 : 1); const A = edge(0), S = edge(9), L = edge(12), R = edge(13), l = edge(14), r = edge(15), bk = edge(1); if (S) mode === 'play' ? pause() : mode === 'pause' && resume(); else if (screen) { if (L || l) move(-1); if (R || r) move(1); if (A) document.activeElement?.click?.(); if (bk) back(); } }
function move(d) { const b = [...document.querySelectorAll(`#${screen} button, #${screen} input`)]; const i = b.indexOf(document.activeElement); b[(i + d + b.length) % b.length]?.focus(); }
let tap = [0, 0], flick = null; addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (mode === 'play' && [' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); if (e.repeat) return; keys[k] = true; if (['a', 'd', 'arrowleft', 'arrowright'].includes(k)) { ptr.mouse = null; const d = k === 'a' || k === 'arrowleft' ? -1 : 1, t = performance.now(); if (mode === 'play' && tap[0] === d && t - tap[1] < 270) { input.dash = d; tap = [0, 0]; } else tap = [d, t]; }
  if (k === 'escape') { if (mode === 'play') pause(); else back(); } else if (k === 'p' && (mode === 'play' || mode === 'pause')) openPhoto(); else if (mode === 'menu' && screen === 'menu' && (k === 'arrowleft' || k === 'arrowright')) { pick(clamp(sel + (k === 'arrowright' ? 1 : -1), 0, 5)); } else if (screen && (k === 'arrowdown' || k === 'arrowup') && e.target.type !== 'range') { e.preventDefault(); move(k === 'arrowdown' ? 1 : -1); } });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; ptr.on = false; if (mode === 'play' && !window.__test) pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });
const cv = $('c'), pts = new Map(); cv.addEventListener('pointerdown', (e) => { snd.start(); cv.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (mode === 'play') { ptr.on = true; ptr.touch = e.pointerType !== 'mouse'; if (ptr.touch) { ptr.id = e.pointerId; ptr.x0 = ptr.x = e.clientX; flick = [e.clientX, performance.now()]; } } });
cv.addEventListener('pointermove', (e) => { const o = pts.get(e.pointerId); if (mode === 'photo' && o) { const dx = e.clientX - o[0], dy = e.clientY - o[1]; if (pts.size > 1) { const b = [...pts].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(o[0] - b[0], o[1] - b[1]), d1 = Math.hypot(e.clientX - b[0], e.clientY - b[1]); photo.d = clamp(photo.d * d0 / Math.max(d1, 1), 4, 160); } else { photo.a -= dx * 0.005; photo.b = clamp(photo.b + dy * 0.004, -0.35, 1.4); } o[0] = e.clientX; o[1] = e.clientY; return; } if (o) { o[0] = e.clientX; o[1] = e.clientY; } if (e.pointerType === 'mouse') ptr.mouse = e.clientX; else if (e.pointerId === ptr.id) { ptr.x = e.clientX; if (flick) { const t = performance.now(); if (t - flick[1] > 130) flick = [e.clientX, t]; else if (Math.abs(e.clientX - flick[0]) > 74) { input.dash = Math.sign(e.clientX - flick[0]); flick = [e.clientX, t + 500]; } } if (Math.abs(ptr.x - ptr.x0) > 58) ptr.x0 = ptr.x - Math.sign(ptr.x - ptr.x0) * 58; } });
const up = (e) => { pts.delete(e.pointerId); if (!pts.size || e.pointerId === ptr.id) ptr.on = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('wheel', (e) => { if (mode === 'photo') photo.d = clamp(photo.d * Math.exp(e.deltaY * 0.0012), 4, 160); }, { passive: true });
// ---------- screens
function pause() { if (p.dead || endT > 0 || fadeCb) return; mode = 'pause'; ptr.on = false; $('hud').classList.remove('on'); snd.hush(); show('pause'); }
function resume() { mode = 'play'; show(null); $('hud').classList.add('on'); for (const k in keys) keys[k] = false; cv.focus({ preventScroll: true }); }
function back() { if (screen === 'set' || screen === 'fin' || screen === 'plcs') { show(prev); snd.ev('ui'); } else if (mode === 'photo') closePhoto(); else if (mode === 'pause') resume(); }
function openPhoto() { if (p.dead || endT > 0) return; photo = { a: 0.55, b: 0.22, d: 19, f: 58, e: 1, hide: false }; mode = 'photo'; $('hud').classList.remove('on'); $('pL').value = 58; $('pE').value = 1; $('bHd').textContent = 'Hide droplet'; $('pTxt').textContent = 'Drag to look around, scroll or pinch to move closer.'; snd.hush(); show('ph'); }
function closePhoto() { mode = 'pause'; show('pause'); }
function photoCam(q) { const o = photo, x = q.x - Math.sin(o.a) * Math.cos(o.b) * o.d, s = q.s - Math.cos(o.a) * Math.cos(o.b) * o.d; const y = Math.max(q.y + 1 + Math.sin(o.b) * o.d, height(x, s) + 1.6); return { x, y, s, tx: q.x, ty: q.y + 1.4, ts: q.s, roll: 0, fov: o.f }; }
let dl = null; const inClaude = !!window.claude?.use; if (inClaude) { $('bSave').hidden = true; window.claude.use('downloads').then((d) => { dl = d; $('bSave').hidden = !d; }).catch(() => {}); }
$('bSave').onclick = () => { fade = 0; frame(0); cv.toBlob(async (b) => { if (!b) return; const n = `stillfall-${WORLDS[world].name.toLowerCase()}.png`; try { if (dl) await dl.save({ filename: n, data: b }); else { const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = n; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); } $('pTxt').textContent = 'Photo saved.'; } catch { $('pTxt').textContent = 'The photo was not saved.'; } }, 'image/png'); };
function drawWorlds() { const e = $('worlds'); e.textContent = ''; WORLDS.forEach((w, i) => { const b = document.createElement('button'), lock = i > save.open, c = save.cip[i] || [0, 0, 0]; b.setAttribute('aria-pressed', i === sel); b.setAttribute('aria-disabled', lock); b.setAttribute('aria-label', `${w.name}${lock ? ', not reached yet' : `, ${c.filter(Boolean).length} of 3 ciphers found`}`); b.innerHTML = `<svg viewBox="0 0 34 30" aria-hidden="true"><path d="M17 2 32 28H2Z"/></svg><span>${w.name}</span><span class="dots">${c.map((y) => `<i class="${y ? 'y' : ''}"></i>`).join('')}</span>`; b.onclick = () => pick(i); e.append(b); }); drawNight(); $('wl').textContent = sel > save.open ? `${WORLDS[sel].name} is further on. Fly there first.` : WORLDS[sel].line + '.'; $('bGo').disabled = sel > save.open; $('bGo').style.opacity = sel > save.open ? 0.4 : 1; }
function pick(i) { if (i === sel) return; sel = i; snd.start(); snd.ev('ui', i); drawWorlds(); document.querySelectorAll('#worlds button')[i].focus({ preventScroll: true }); fadeOut(() => launch(i, { auto: true, at: 420 })); }
function drawPlaces() { $('pT').textContent = `${places()} of 18 found. Each world hides three, off the path, under a beam of light.`; const e = $('plc'); e.textContent = ''; WORLDS.forEach((w, i) => { const h = document.createElement('h3'); h.textContent = w.name; e.append(h); ECHOES[i].forEach(([a, b], n) => { const f = (save.echo[i] || [])[n], d = document.createElement('p'), x = document.createElement('b'); x.textContent = f ? a : 'Not found yet'; d.append(x); if (f) d.append(' ' + b); else d.className = 'no'; e.append(d); }); }); }
$('bPl').onclick = () => { prev = 'menu'; drawPlaces(); show('plcs'); }; $('bBk3').onclick = () => back();
function drawFins() { const n = ciphers(), nn = save.nights || 0, e = $('fins'); e.textContent = ''; $('fTxt').textContent = `${n} of 18 ciphers found. Three hang above every world. ${nn} ${nn === 1 ? 'night' : 'nights'} where you did all three things.`; FINISHES.forEach((f, i) => { const b = document.createElement('button'), l = f.day ? nn < f.day : n < f.need; b.setAttribute('aria-pressed', i === save.fin); b.setAttribute('aria-disabled', l); b.innerHTML = `<i style="background:radial-gradient(circle at 38% 32%,#fff,${f.tint} 38%,#14121c 130%)"></i><span>${f.name}</span><small>${l ? (f.day ? `${f.day} ${f.day === 1 ? 'night' : 'nights'}` : `${f.need} ciphers`) : i === save.fin ? 'Flying now' : ''}</small>`; b.onclick = () => { if (l) return; save.fin = i; store(); V.setFinish(i); snd.ev('ui', i); drawFins(); }; e.append(b); }); }
const seg = (id, i) => [...$(id).children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
function openSet() { prev = screen; $('sMus').value = save.set.music; $('sFx').value = save.set.fx; seg('sQ', save.set.q); seg('sM', save.set.sway); show('set'); }
$('sMus').oninput = (e) => { save.set.music = +e.target.value; snd.setVol('music', save.set.music); store(); }; $('sFx').oninput = (e) => { save.set.fx = +e.target.value; snd.setVol('fx', save.set.fx); snd.ev('ui', 3); store(); };
[...$('sQ').children].forEach((b, i) => { b.onclick = () => { save.set.q = i; store(); V.scale = 1; V.setQuality(i); seg('sQ', i); }; }); [...$('sM').children].forEach((b, i) => { b.onclick = () => { save.set.sway = i; store(); seg('sM', i); }; });
$('sFs').onclick = () => { const d = document; (d.fullscreenElement ? d.exitFullscreen?.() : d.documentElement.requestFullscreen?.())?.catch?.(() => {}); };
$('bGo').onclick = () => { if (sel <= save.open) begin(sel); }; $('bDrift').onclick = () => begin(Math.min(sel, save.open), { drift: true }); $('bFin').onclick = () => { prev = 'menu'; drawFins(); show('fin'); }; $('bSet').onclick = $('bSet2').onclick = openSet; $('bBk').onclick = $('bBk2').onclick = back;
$('bRes').onclick = resume; $('pz').onclick = pause; $('bPh').onclick = openPhoto; $('bDn').onclick = closePhoto; $('pL').oninput = (e) => { photo.f = +e.target.value; }; $('pE').oninput = (e) => { photo.e = +e.target.value; }; $('bHd').onclick = () => { photo.hide = !photo.hide; $('bHd').textContent = photo.hide ? 'Show droplet' : 'Hide droplet'; };
$('bRe').onclick = $('bTry').onclick = () => begin(world, { drift, daily: !!daily }); $('bDay').onclick = () => begin(today().w, { daily: true }); $('bLv').onclick = $('bLv2').onclick = $('bLv3').onclick = () => { sel = Math.min(world, save.open); toMenu(); }; $('bAgain').onclick = () => daily ? begin(world, { daily: true }) : begin(0);
addEventListener('resize', () => V.resize()); V.onFlash = () => snd.ev('flash');
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('boot').classList.remove('off'); $('bootT').textContent = 'The graphics stopped. Reload the page to fly on.'; });
// ---------- go
if (matchMedia('(prefers-reduced-motion:reduce)').matches && !localStorageHas()) save.set.sway = 0; function localStorageHas() { try { return !!localStorage.getItem(KEY); } catch { return false; } }
V.setQuality(save.set.q); V.setFinish(save.fin); sel = clamp(save.open, 0, 5); launch(sel, { auto: true, at: 420 }); drawWorlds(); show('menu'); fade = 1; fadeTo = 0; fadeC.set(0.003, 0.003, 0.005);
window.__sf = { V, frame, get s() { return { mode, screen, world, p, items, cur, s0, endT, run, cam, drift, beam }; }, begin, launch, ev, set auto(v) { auto = v; }, input, keys, save, portal, hud };
V.render({ pr: 0, p, items, cur: 0, cam, open: true, next: 1, fade: 1, fadeC }, 0); V.warm(); $('boot').classList.add('off'); if (!window.__test) requestAnimationFrame((t) => { last = t; requestAnimationFrame(loop); });
