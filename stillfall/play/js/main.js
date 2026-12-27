import { Vector3 } from './three.module.js';
import { View, FINISHES, bars } from './view.js';
import { WORLDS, ECHOES, ORDER, LAST, FREE, MADE } from './worlds.js';
import { Maker } from './maker.js';
import { LEVELS, clean as cleanL, apply as applyL } from './levels.js';
import { amp, height, sea } from './terrain.js';
import { build, LEN, long, pathX } from './course.js';
import { newState, step, pilot, toss, BEASTS, wormAt, wormHead, DT } from './sim.js';
import { Sound } from './audio.js';
import { foeSound } from './foesnd.js'; // the things out to get you, and what every hit sounds like
import { ravStep } from './ravine.js'; import { hurt } from './sim.js'; // the bridge across the ravine in Lull
import { Seated } from './buddha.js'; import { BudView } from './budfx.js'; import { budSound } from './budsnd.js'; // the one that sits in Hush and strikes
import { Mountain, HUSH, FLAT } from './mountain.js'; import { MountView } from './mountfx.js'; import { mountSound, MountMusic } from './mountsnd.js'; import { mountHud } from './mounthud.js';
import { Boss } from './boss.js';
import { Warden, WardenView, WARD, seeUI } from './warden.js';
import { SKIES } from './skies.js';
import { River } from './river.js';
import { RIVER } from './worlds.js';
import { SOUL } from './worlds.js';
import { DEEP } from './worlds.js';
import { Soul } from './soul.js';
import { WardHud } from './wardhud.js'; import { WolfMusic } from './wolfmus.js';
import { Medals, FORMS, MNAME, clock as mclock } from './medals.js';
import { Droplet, MCOL } from './skinui.js';
import { wsound } from './watersnd.js'; import { above } from './tide.js'; // water: what it sounds like, and where its top is (tide.js, tidefx.js)
import { heal } from './heal.js';
import { Feats } from './feats.js';
import { WingTouch } from './wingtouch.js'; // the wings against the ground and the water, tested for real every step
const $ = (i) => document.getElementById(i), touch = matchMedia('(pointer:coarse)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const KEY = 'stillfall1', def = { open: 0, far: null, end: { w: [], mix: 0 }, amp: [], wb: {}, best2: 0, cip: {}, echo: {}, best: 0, fin: 0, runs: 0, set: { music: 0.7, fx: 0.8, q: touch ? 1 : 2, sway: 1, cine: 0, chill: 0 }, taught: false };
const NW = ORDER.length, ALL = NW * 3, at = (i) => ORDER.indexOf(i);
let save = def; try { const j = JSON.parse(localStorage.getItem(KEY)); if (j) save = { ...def, ...j, set: { ...def.set, ...j.set } }; if (save.far == null) save.far = at(save.open); else if (j && j.ow === 11) { if (save.far > 7 && !save.runs) save.far--; for (const k of ['echo', 'cip', 'wb']) delete save[k][10]; save.end.w = save.end.w.filter((i) => i !== 10); } else if (j && !j.ow && save.runs) save.far = 10; save.ow = 12; if (save.taught === true) save.taught = 1; } catch { /* first flight, or storage is off */ } save.far ??= 0;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* play on without it */ } };
const medals = new Medals(save, store, () => { if (screen === 'fin') skinUI.draw(); else if (screen === 'menu') drawWorlds(); }); // gold, silver and bronze, and the shapes they earn
if (!save.soul && (save.won?.warden || save.won?.soul)) { save.soul = 1; store(); } // the soul stage counts as seen for anyone who has already put the Warden to sleep or been there
const ciphers = () => Object.values(save.cip).reduce((n, a) => n + a.filter(Boolean).length, 0);
let lc = null, carve = 0, plume = 0, low = 0, hard = 0, lastVx = 0, tipT = 0; const places = () => Object.values(save.echo).reduce((n, a) => n + a.filter(Boolean).length, 0);
const warden = new Warden(); // the one chained to the gate at the end of Cinder
const boss = new Boss(); let deadT = 0, warpT = 0, riseT = 0, skyIn = false, show_ = 0; const snd = new Sound(); Object.assign(snd.vol, { music: save.set.music, fx: save.set.fx });
let V; try { V = new View($('c')); } catch (e) { console.error(e); $('bootT').textContent = 'This browser could not start 3D graphics. Try turning on hardware acceleration, or another browser.'; throw e; }
const wt = new WingTouch(V, snd); // wingtouch.js
V.ward = new WardenView(V, warden);
const mount = new Mountain(); V.mount = new MountView(V, mount); const mMus = new MountMusic(); // the one the size of a mountain at the end of Hush (mountain.js, mountfx.js)
const wolfMus = new WolfMusic(snd), wdHud = WardHud(warden); // his name and health across the top while you fight him
const bud = new Seated(); V.bud = new BudView(V, bud); // the seated one in Hush (buddha.js, budfx.js)
// the soul stage behind his gate. It reads the flight through these, see soul.js
const soul = V.soul = new Soul(V, { snd, get p() { return p; }, get world() { return world; }, get s0() { return s0; }, get len() { return len(); }, get next() { return nextBuilt ? nxt : -1; }, get live() { return mode === 'play' && !auto; }, get mode() { return mode; }, ev: (n, d) => ev(n, d), kick(r, k) { rad = Math.max(rad, r * save.set.sway); shake = Math.max(shake, k); }, get sway() { return save.set.sway; } });
{ const f = soul.sfx.bind(soul); soul.sfx = (k, d) => snd.wrap('s_' + k, d, () => f(k, d)); } // the soul stage's sounds get their level and side like the rest (audio.js wrap)

// ---------- three things a night. the same three for everybody, new ones tomorrow
const WANT = [['clean', 12, 'Land clean, 12 times'], ['perfect', 4, 'Land perfectly, 4 times'], ['bounce', 6, 'Bounce off 6 creatures'], ['gate', 5, 'Go through 5 gates'], ['roll', 8, 'Roll 8 times'], ['flow', 6, 'Keep 6 going in a row'], ['echo', 1, 'Find a place under a beam'], ['cipher', 1, 'Touch a cipher, up high'], ['far', 4000, 'Fly 4,000 meters'], ['daily', 1, 'Finish today\u2019s fall'], ['drift', 60, 'Fly endless for a minute'], ['boost', 5, 'Boost with a full orb, 5 times'], ['up', 90, 'Get 90 meters off the ground']];
const tonight = () => { const n = today().n; if (!save.dw || save.dw.n !== n) save.dw = { n, c: {}, done: [] }; const o = [], k = (n * 7 + 3) % WANT.length; for (const j of [0, 5, 7]) o.push(WANT[(k + j) % WANT.length]); return o; };
function did(k, v = 1, top) {
  if (mode !== 'play' || auto) return; const L = tonight(), w = L.find((x) => x[0] === k); if (!w) return; const D = save.dw, was = D.c[k] || 0; D.c[k] = top ? Math.max(was, v) : was + v; if (D.done.includes(k) || D.c[k] < w[1]) return;
  D.done.push(k); const all = D.done.length === 3; if (all) { save.nights = (save.nights || 0) + 1; } store(); const f = all && FINISHES.find((x) => x.day === save.nights); say(all ? (f ? `That is all three. ${f.name} droplet unlocked` : `That is all three. ${save.nights} nights now`) : w[2].split(',')[0] + '. Done', 2.6); snd.ev('gate');
}
function drawNight() { const L = tonight(), e = $('tn'), D = save.dw; e.textContent = ''; const h = document.createElement('b'); h.textContent = D.done.length === 3 ? 'Tonight, all done' : 'Tonight'; e.append(h); for (const [k, n, t] of L) { const s = document.createElement('span'), dn = D.done.includes(k), c = Math.min(n, Math.floor(D.c[k] || 0)); s.className = dn ? 'dn' : ''; s.textContent = t + (dn || !c || n === 1 ? '' : ` (${c.toLocaleString('en-US')})`); e.append(s); } if (save.nights) { const s = document.createElement('i'); s.textContent = save.nights === 1 ? '1 night' : save.nights + ' nights'; e.append(s); } }

// ---------- state
let nxt = 0, wasFull = false, orbV = 0.35, orbS = 0, orbA = 0, orbB = 0, splash = 0;
let mode = 'menu', screen = 'menu', prev = 'menu', sel = 0, world = 0, drift = false, p, items = [], cur = { i: 0 }, s0 = 0, nextBuilt = false, beam = null, lap = 0, run, endT = 0, fade = 1, fadeTo = 0, fadeC = new Vector3(0.02, 0.02, 0.04), rad = 0, shake = 0, dark = 0, slow = 1, ps = { x: 0, y: 0, s: 0 }, acc = 0, auto = false, autoN = 0, hint = 0, hintT = 0, cam = { x: 0, y: 30, s: -20, tx: 0, ty: 20, ts: 20, roll: 0, fov: 66 }, photo = null, swirl = 0;
const input = { fall: false, steer: 0, dash: 0, boost: false, aim: 0 }, keys = {}, ptr = { on: false, x0: 0, x: 0, y0: 0, y: 0, mouse: null, my: 0, id: null };
// chill mode keeps the size of everything and takes the edge off
let chill = false; const soft = () => chill || !save.set.sway ? 0.3 : 1, LAND = (i) => i === HUSH && mount.flat ? FLAT : chill && WORLDS[i].chaos ? WORLDS[i].land.map((v, k) => v * [0.8, 1, 0.8, 0.85, 1, 1, 1, 1, 0.62][k]) : WORLDS[i].land;
const amps = (i, j, s) => Object.assign(amp, { a: LAND(i), b: LAND(j), s0: s, w: 900, sec: i === MADE ? WORLDS[MADE].sec : WORLDS[i].sec || null }); // a world with parts of its own keeps them under the next one until that one lays its own land (fathom.js)
let daily = null; // today's fall: one world, the same course for everybody, and the autopilot's own score to beat
const len = () => long(WORLDS[world]) + warden.ext + mount.ext;
const seed = (i) => i === MADE ? 5000 + (WORLDS[i].seed || 1) * 13 : 1000 + i * 77 + (daily ? daily.n : lap) * 7919;
const today = () => { const d = new Date(), n = Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); return { n, w: FREE[n % FREE.length] }; };
function par() { // fly it once without drawing it
  const q = newState(s0), it = build(WORLDS[world], s0, seed(world)), c = { i: 0 }, inp = { fall: false, steer: 0, dash: 0 }, opt = { wet: WORLDS[world].wet > 0.5 }; q.x = pathX(q.s); q.y = height(q.x, q.s) + 34;
  for (let k = 0; k < 40000 && q.s < s0 + len() - 40; k++) { if (k % 12 === 0) { inp.fall = pilot(q); let t = null; for (let i = c.i; i < it.length; i++) { const o = it[i]; if (o.s > q.s + 170) break; if (o.on && o.s > q.s + 14 && o.t === 'gate') { t = o; break; } } inp.steer = t ? clamp((t.x - q.x) / 14, -1, 1) : clamp((pathX(q.s + 60) - q.x) / 20, -1, 1); } step(q, inp, it, c, () => {}, opt); } sea.t = p.t; return points(q.t, q.top, q.hi); }
// how long you took is nearly all of it, then how fast you got, and a bit for how high
const points = (t, top, hi) => Math.round(6000 * Math.min(2, 60 / Math.max(20, t)) + 8 * top + Math.min(hi, 600));
const clock = (t) => { const s = Math.round(t); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; }, kmh = (v) => Math.round(v * 3.6).toLocaleString('en-US'), num = (n) => Math.round(n).toLocaleString('en-US');
function leg() { const t = p.t - run.t0, sc = points(t, p.top, p.hi), full = run.full; run.T += t; run.top = Math.max(run.top, p.top); run.hi = Math.max(run.hi, p.hi); run.sum += sc; run.legs++; run.t0 = p.t; run.full = true; const o = save.wb[world], nb = !chill && !daily && full && (!o || t < o); if (nb) { save.wb[world] = +t.toFixed(2); store(); } p.top = p.vs; p.hi = 0; return { t, sc, nb: nb && !!o }; }
const MED = [['gold', 1.35], ['silver', 1.1], ['bronze', 0.9]], medal = (sc) => MED.find(([, k]) => sc >= daily.par * k)?.[0] || '';
function dailyEnd() {
  did('daily');
  leg(); const sc = run.sum, old = save.daily?.n === daily.n && save.daily.v === 2 ? save.daily.best : 0, m = medal(sc), nb = sc > old; if (nb) { save.daily = { n: daily.n, best: sc, m, v: 2 }; store(); }
  const next = MED.slice().reverse().find(([, k]) => sc < daily.par * k); mode = 'end'; $('hud').classList.remove('on'); tip(''); $('bLv3').textContent = 'Back to the start'; document.querySelector('#end h2').textContent = m ? 'Today, ' + m : 'Today, done'; document.querySelector('#end h2+p').textContent = WORLDS[world].name;
  stat([[num(sc), 'score'], [clock(run.T), 'to get there'], [kmh(run.top), 'km/h at the fastest'], [num(run.hi) + '\u00a0m', 'at the highest'], [run.bounce, 'creatures hit, just for fun']]);
  $('eTxt').textContent = next ? `${Math.ceil(daily.par * next[1]).toLocaleString('en-US')} gets you ${next[0]}. Your best today is ${num(Math.max(old, sc))}. New fall tomorrow.` : 'That is the top medal. New fall tomorrow.'; $('bShare').hidden = false; $('bShare').textContent = 'Copy my result';
  $('bShare').onclick = () => navigator.clipboard?.writeText(`Stillfall, today's fall\n${WORLDS[world].name}: ${sc.toLocaleString('en-US')}${m ? ', ' + m : ''}\nhttps://vanity102-crypto.github.io/first-normal/stillfall/`).then(() => { $('bShare').textContent = 'Copied'; }, () => { $('bShare').textContent = 'Could not copy'; });
  show('end'); snd.hush?.();
}
function launch(i, o = {}) {
  warden.reset(); mount.reset(); if (!o.again) { mount.from = 0; mount.met = false; }
  daily = o.daily ? today() : null; chill = !!save.set.chill && !daily; sea.t = 0;
  world = i; lap = 0; drift = !!o.drift; auto = !!o.auto; s0 = (i + (drift ? NW * (1 + Math.floor(Math.random() * 40)) : 0)) * LEN; if (drift) lap = 1 + Math.floor(Math.random() * 1000); nxt = pickNext(i); amps(i, i, s0); items = i === RIVER ? [] : build(WORLDS[i], s0, seed(i), chill); cur = { i: 0 }; nextBuilt = false; beam = null; dark = 0; endT = 0; low = hard = lastVx = 0; rad = 0; slow = 1; swirl = 0;
  p = newState(s0 + (o.at || 0)); p.chill = chill; p.sky = WORLDS[i].sky ? 1 : 0; p.far = Math.max(0, ...items.map((o) => o.t === 'tunnel' ? o.D + 60 : 0)); boss.reset(); boss.on = !!WORLDS[i].boss; deadT = 0; V.setHurt(0, true); V.setSky(boss.on ? 0 : null, true); warpT = riseT = skyIn = 0; p.x = o.x ?? pathX(p.s); p.y = Math.max(height(p.x, p.s) + (auto ? 24 : 34), above(p.s) + 16); if (WORLDS[i].deep && !o.at) p.y = Math.max(p.y, 26); if (p.sky || WORLDS[i].high && !o.at) high(); ps = { ...p }; acc = 0; V.pulses = []; V.trails.forEach((t) => { t.h = []; }); V.whales.forEach((w) => { w.s0 = null; w.g = null; w.side = 0; w.rode = 0; w.cd = 0; w.rx = w.up = w.st = 0; }); V.bt = 9; V.stormT = 1.5; V.setWorld(i, (p.s - s0) / len()); V.fresh(); V.prep(i); lc = null; if (daily) daily.par = par(); snapCam(); snd.w = WORLDS[i].like ?? i; snd.flow = 0; accent(i);
  feats.enter(i);
}
function high() { let g = -1e9; for (let d = 0; d < 1800; d += 60) g = Math.max(g, height(pathX(p.s + d), p.s + d)); p.y = g + (auto ? 220 : 640); p.vy = -4; p.vs = Math.max(p.vs, 125); p.boost = 1.6; p.water = Math.max(p.water, 0.7); p.grounded = false; p.ride = null; p.inv = 2; ps = { ...p }; }
function accent(i) { document.documentElement.style.setProperty('--acc', WORLDS[i].emis[0]); }
function begin(i, o = {}) { snd.start(); fadeOut(() => { launch(i, o); mode = 'play'; run = { from: i, full: !o.at, t0: p.t, T: 0, sum: 0, legs: 0, hi: 0, w: {}, t: 0, perfect: 0, clean: 0, bounce: 0, boosts: 0, top: 0 }; show(null); $('hud').classList.add('on'); $('hud').classList.toggle('chill', chill); card(daily ? 'Today: ' + WORLDS[i].name : WORLDS[i].name, daily ? `Gold is ${Math.ceil(daily.par * MED[0][1]).toLocaleString('en-US')}` : WORLDS[i].line); hint = save.taught === 2 ? 0 : save.taught ? 5 : i === ORDER[0] || daily ? 1 : 0; hintT = 0; $('c').focus({ preventScroll: true }); }); }
// three times is all you get. Back to the start of this one, with everything you did before it kept
function again() { fadeTo = 1; fadeCb = () => { if (mode !== 'play') return; const r = run, d = drift; launch(world, { drift: d, again: 1, at: warden.back() ?? mount.back() }); mode = 'play'; run = r; run.t0 = p.t; run.full = true; card(WORLDS[world].name, 'Again'); }; }
// a missed ring. Everything under you is swapped while the light is too bright to see
let warpTo = 0; function warp() {
  const k = SKIES[warpTo], land = k.land || WORLDS[world].land, L = items.filter((o) => o.s > p.s - 700 && o.t !== 'ruin' && o.t !== 'worm'), g = items.map((o) => height(o.x, o.s)); Object.assign(amp, { a: land, b: land, s0, w: 900 });
  items.forEach((o, i) => { const h = height(o.x, o.s), d = h - g[i]; if (o.t === 'tunnel') { const q = Math.max(0, h + 14 - o.y); o.y += q; o.y1 += q; } else if (o.t === 'gate') o.y = Math.max(o.y, h + 16); else if (o.t !== 'portal') o.y += d; if (o.g0 != null) o.g0 = null; });
  const x = clamp(pathX(p.s + 160) + (Math.random() - 0.5) * 220, -330, 330), dx = x - p.x, y = Math.max(height(x, p.s + 160), height(x, p.s + 420)) + 130 + Math.random() * 160, dy = y - p.y; p.x = x; p.y = y; p.s += 160; p.vy = 18; p.vx = 0; p.ride = null; p.grounded = false; p.inv = Math.max(p.inv, 2.2); ps = { x: p.x, y: p.y, s: p.s }; boss.shift(dx, dy); lc = null; V.trails.forEach((t) => { t.h = []; }); V.setSky(warpTo, true); V.fresh(); snapCam(); fadeTo = 0; rad = 1.4; shake = 0.8; show_ = 1.1; }
const leave = () => fadeOut(() => { $('hud').classList.remove('on'); $('card').classList.remove('on'); tip(''); show(null); maker.home(); });
// the row on the start screen: the worlds, then every level in the game. From MADE up is a level. A level is always open, and it is a flight of its own
const OWN = LEVELS.map((l) => cleanL(l)), ROW = [...ORDER, ...OWN.map((_, i) => MADE + i)]; let row = false;
function real(i) { if (i < MADE) return i; applyL(OWN[i - MADE]); V.remake(); V.hatch(V.cast(MADE)); return MADE; }
function toMenu() { row = false; fadeOut(() => { mode = 'menu'; $('hud').classList.remove('on'); $('card').classList.remove('on'); tip(''); riv ? riv.home(sel, true) : launch(real(sel), { auto: true, at: 420 }); show('menu'); drawWorlds(); }); }
let fadeCb = null; function fadeOut(cb) { fadeTo = 1; fadeCb = cb; const h = V.U.uHor.value; fadeC.set(h.x * 0.25, h.y * 0.25, h.z * 0.28); }
function show(id) { for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id); screen = id; if (id && !touch) document.querySelector(`#${id} .go,#${id} .lst button`)?.focus({ preventScroll: true }); }

// ---------- words on screen
let cardT = 0, sayT = 0; function card(a, b) { const c = $('card'); c.children[0].textContent = a; c.children[1].textContent = b; c.classList.add('on'); cardT = 3.6; }
function say(t, n = 1.1, keep) { if (mode === 'play' && !keep) return; $('say').textContent = t; $('say').classList.add('on'); sayT = n; }
function tip(h) { const e = $('tip'); if (e._h === h) return; e._h = h; if (h) { e.textContent = ''; h.split('|').forEach((s, i) => { if (i % 2) { const k = document.createElement('kbd'); k.textContent = s; e.append(k); } else e.append(s); }); } e.classList.toggle('on', !!h); }
// after this world: the next one along, or whatever was picked for endless
function pickNext(i) { if (i === SOUL) return ORDER[at(WARD) + 1]; if (i === DEEP) return ORDER[at(1) + 1]; if (i === WARD && !drift && !auto && !daily) return SOUL; if (!drift || auto) return auto ? FREE[(FREE.indexOf(i) + 1) % FREE.length] : ORDER[(at(i) + 1) % NW]; const L = endList(); if (L.length < 2) return L[0] ?? i; if (save.end.mix) { const o = L.filter((x) => x !== i); return o[Math.floor(Math.random() * o.length)]; } return L.find((x) => at(x) > at(i)) ?? L[0]; }
const endList = () => { const L = FREE.filter((x) => save.end.w.includes(x)); return L.length ? L : FREE.slice(); };
function teach(dt) {
  if (!hint) return; const down = height(p.x, p.s + 14) < height(p.x, p.s) - 2; hintT += dt; const K = touch ? 'Touch and hold' : 'Hold |Space|';
  if (hint === 1) { tip(p.s - s0 > 210 ? K + ' to fall down the slopes' : ''); if (input.fall && down) run.h = (run.h || 0) + dt; if (run.h > 0.7) { hint = 2; hintT = 0; } }
  else if (hint === 2) { tip('Let go on the way up, and float'); if (!input.fall && p.air > 0.7) { hint = 3; hintT = 0; } }
  else if (hint === 3) { tip('Fall again, and land on a downhill side'); if (run.clean > 0) { hint = 4; hintT = 0; } }
  else if (hint === 4) { tip(hintT < 4.5 ? (touch ? 'Slide your finger to steer' : 'Steer with the mouse, or |A| and |D|') : touch ? 'While you fall, slide up to sink slowly or down to dive' : 'While you fall, aim up to sink slowly or down to dive'); if (hintT > 9.5) { hint = 5; hintT = 0; } }
  else if (hint === 5) { tip(p.water < 0.5 && hintT < 9 ? 'The orb in the corner fills with water. Skim the ground and it fills faster' : touch ? 'Tap the orb to boost. Wait until it is purple and it is a huge one' : 'Right click to boost. Wait until it is purple and it is a huge one'); if (run.boosts > 0) { hint = 6; hintT = 0; } }
  else if (hint === 6) { tip('Land on anything alive and it throws you'); if (hintT > 4.5) { hint = 7; hintT = 0; } }
  else { tip('Beams on the horizon mark places worth finding'); if (hintT > 4.5) { hint = 0; tip(''); save.taught = 2; store(); } }
}
// ---------- the seated mountain: what he does to the picture, the sound and the words on the screen
function mountEv(n, d) {
  const k = V.mount.fx(n, d, p, chill); shake = Math.max(shake, k[0]); rad = Math.max(rad, k[1] * save.set.sway); cam.dv = (cam.dv ?? 0) + k[2] * save.set.sway; stopT = Math.max(stopT, k[3]); snd.wrap('m_' + n, d, () => mountSound(snd, n, d, d && d.x != null ? Math.hypot(d.x - p.x, d.s - p.s) : 0)); mountHud.ev(n, d, mount);
  if (n === 'bm_wake') { Object.assign(amp, { a: LAND(HUSH), b: FLAT, s0: p.s + 1500, w: 900 }); mount.flat = true; V.fresh(); }
  if (n === 'bm_go' && d.eye === 0 && !save.silk) say('Fly through the gold silk to cut it', 4.5, true); if (n === 'bm_cut') { did('gate'); if (d.n === 1 && mount.eye === 0 && !save.silk) { save.silk = 1; store(); say('Cut every line and that eye closes', 3.4, true); } }
  if (n === 'bm_shut') heal({ V, p, snd, boss, warden, live: true }); if (n === 'bm_end') { if (cine > 0.5) slowT = 1.2; heal({ V, p, snd, boss, warden, live: true }); } if (n === 'bm_done') { save.won = { ...save.won, mount: 1 }; store(); }
}
// ---------- what the flight reports
function ev(n, d) {
  if (n.startsWith('bm_')) { mountEv(n, d); return; }
  if (n.startsWith('bd_') || n.startsWith('rv_')) { const k = n[0] === 'b' ? V.bud.fx(n, d, p, chill) : n === 'rv_under' ? [0.35, 0.3, -5, 0] : n === 'rv_in' ? [0.2, 0.35, -6, 0] : [0, 0, 0, 0]; shake = Math.max(shake, k[0]); rad = Math.max(rad, k[1] * save.set.sway); cam.dv = (cam.dv ?? 0) + k[2] * save.set.sway; if (!auto) { stopT = Math.max(stopT, k[3]); snd.wrap('b_' + n, d, () => budSound(snd, n, d)); } return; } // the seated one and the ravines (budsnd.js)
  const live = mode === 'play';
  if (n.startsWith('wt_')) { const k = V.deep.tfx.fx(n, d, p); shake = Math.max(shake, k[0]); rad = Math.max(rad, k[1] * save.set.sway); if (!auto) snd.wrap('w_' + n, d, () => wsound(snd, n, d)); } // water: splashes, whirlpools, the tidal wave
  feats.on(n, d);
  if (n.startsWith('fo_') || n === 'bounce' || n === 'hurt') { const k = V.foes.fx(n, d, p, chill); shake = Math.max(shake, k[0]); rad = Math.max(rad, k[1] * save.set.sway); cam.dv = (cam.dv ?? 0) + k[2] * save.set.sway; if (!auto) { stopT = Math.max(stopT, k[3]); snd.wrap('f_' + n, d, () => foeSound(snd, n, d, d && d.x != null && d.s != null ? Math.hypot(d.x - p.x, d.s - p.s) : 0)); } }
  if (n === 'cy_step') { shake = Math.max(shake, d.k); cam.dv = (cam.dv ?? 0) - d.k * 5 * save.set.sway; } // the soul stage giant's steps (soul.js)
  if (n === 'wd_sleep' && mode === 'play' && !auto && warden.hits >= 3) earn('warden');
  if (n === 'wd_roar' && warden.st === 'wake' && mode === 'play' && !auto) { show_ = 2.4; card('The Warden', ''); } if (n === 'wd_howl' && mode === 'play' && !auto) show_ = 2.2;
  if (n.startsWith('wd')) { snd.at = p.s; const k = V.ward.fx(n, d, p); shake = Math.max(shake, k[0]); rad = Math.max(rad, k[1] * save.set.sway); if (auto && warden.see) snd.ev(n, d); }
  if (n === 'clean' || n === 'land' || n === 'thud') { const h = d.hit || 0; V.stamp(p.x, p.s, p.x, p.s + 0.01, 5 + h * 9, 0.9, 0, 0, 1); cam.dv = -(5 + h * 26) * save.set.sway; lc = null; }
  if (n === 'clean') { V.pulse(p.x, p.s, d.perfect ? 1.25 : 0.8, 70 + p.vs * 0.9); spray(d.perfect ? 64 : 38, 1.15); if (d.perfect) V.burst(p.x, p.y, p.s, 26, 26, V.core.clone().multiplyScalar(1.3), 0, 0.7, 0.9, p.vs * 0.9, 12); if (live) { run.clean++; did('clean'); did('flow', Math.min(p.flow, 99), 1); if (d.perfect) { run.perfect++; did('perfect'); } say(d.perfect ? 'Perfect' : 'Clean', 0.8); shake = Math.max(shake, 0.18); } }
  else if (n === 'land') spray(26, 0.8); else if (n === 'thud') { spray(70, 1.4); shake = 0.7; }
  else if (n === 'pop') spray(16, 0.6);
  else if (n === 'jet' && d.sup) { splash = 1; rad = 2.1; cam.dv = -26 * save.set.sway; shake = Math.max(shake, 1.1); water(1, 1); slowmo(0.5); for (const [k, v] of [[2.2, 260], [1.4, 170], [0.9, 90]]) V.pulse(p.x, p.s, k, v); V.burst(p.x, p.y, p.s, 90, 60, new Vector3(1.1, 0.25, 2.4), 0, 1.3, 1.3, p.vs * 0.8, 6); if (p.y - height(p.x, p.s) < 30) spray(90, 1.5); if (live) { run.boosts++; did('boost'); say('Super boost', 1); } }
  else if (n === 'violet') { if (live) say('Purple. Go', 1.4); orbB = 1; }
  else if (n === 'nudge') { shake = Math.max(shake, 0.25); }
  else if (n === 'latch') { spray(0, 1); shake = Math.max(shake, 0.2); if (live) say(touch ? 'It goes where you steer. Tap the orb to let go' : 'It goes where you steer. Boost to let go', 2.6); }
  else if (n === 'worm') { const [x, , s] = wormAt(d, 0); V.pulse(x, s, 1.4, 60); shake = Math.max(shake, 0.35); }
  else if (n === 'wormup' || n === 'wormdown') { const [x, , s] = wormAt(d, n === 'wormup' ? 0 : 3.1416); plumeAt(x, s, d, 90); V.pulse(x, s, 2.4, 170); shake = Math.max(shake, clamp(1.3 - Math.abs(s - p.s) / 1400, 0.3, 1.2)); }
  else if (n === 'jet') { const k = d.k; splash = 1; rad = Math.max(rad, 0.15 + k * 0.45); cam.dv = -(4 + 12 * k) * save.set.sway; shake = Math.max(shake, 0.15 + k * 0.4); water(k); if (p.y - height(p.x, p.s) < 22) { V.pulse(p.x, p.s, 0.5 + k, 90 + 90 * k); spray(20 + 60 * k | 0, 0.8 + k * 0.5); } if (live) { run.boosts++; if (k > 0.98) did('boost'); } }
  else if (n === 'bounce' && d.side) { V.burst(p.x, p.y, p.s, 26, 20, new Vector3().copy(V.U.uBc1.value).multiplyScalar(0.8), 0.6, 0.9, 0.8, p.vs * 0.7, 16); shake = Math.max(shake, 0.55); cam.dv = -6 * save.set.sway; if (live) { run.bounce++; did('bounce'); say(NOISE[d.k] || 'Round it', 0.8); } }
  else if (n === 'bounce') { const c = new Vector3().copy(V.U.uBc1.value).multiplyScalar(0.9), g = d.big ? 2.2 : 1; rad = Math.max(rad, 0.45 * g); V.burst(p.x, p.y - 1, p.s, 34 * g, 24 * g, c, 0.7, 0.9 * g, 0.9, p.vs * 0.8, 20); V.burst(p.x, p.y - 1, p.s, 16, 30, V.U.uEmis.value.clone().multiplyScalar(0.5), 0, 0.7, 0.8, p.vs * 0.85, 8); V.pulse(d.bx ?? p.x, d.bs ?? p.s, 0.9, 80); cam.dv = 16 * save.set.sway; shake = Math.max(shake, 0.3); if (live) { run.bounce++; did('bounce'); did('flow', Math.min(p.flow, 99), 1); say(d.k === 'worm' && d.sea ? 'Off the sea worm' : NOISE[d.k] || 'Boing', 0.8); } }
  else if (n === 'roll') { did('roll'); const c = V.core.clone().multiplyScalar(0.8); for (let i = 0; i < 16; i++) V.part(p.x - p.rollD * (1 + Math.random() * 3), p.y + (Math.random() - 0.5) * 3, p.s, -p.rollD * (14 + Math.random() * 16), (Math.random() - 0.5) * 8, p.vs * 0.8, c, 0, 0.5, 0.5); }
  else if (n === 'lift') { if (live) say('Rising air. Float, and let it take you', 1.8); }
  else if (n === 'echo') { V.pulse(d.x, d.s, 2, 120); V.pulse(d.x, d.s, 1.2, 60); V.burst(d.x, d.y + 20, d.s, 110, 46, V.liftC.value.clone().multiplyScalar(1.6), 0, 1.3, 2.4, 20); if (live) { const a = save.echo[world] || (save.echo[world] = [0, 0, 0]); a[d.n] = 1; did('echo'); store(); } }
  else if (n === 'gate') { V.pulse(d.x, d.s, 0.9, 150); rad = Math.max(rad, 1); V.burst(d.x, d.y, d.s, 60, 34, V.U.uEmis.value.clone().multiplyScalar(0.8), 0, 1.0, 1.1, p.vs * 0.7); did('gate'); if (live) say('Through', 0.8); }
  else if (n === 'node') { V.pulse(d.x, d.s, 1.6, 130); V.pulse(d.x, d.s, 1.0, 80); V.burst(d.x, d.y + 8, d.s, 50, 26, V.U.uEmis.value.clone().multiplyScalar(0.8), 0, 1.2, 1.4, 30); if (live) say('The node wakes', 1.1); }
  else if (n === 'cipher') { V.burst(d.x, d.y, d.s, 90, 30, new Vector3(0.8, 1, 1.7), 0, 1.3, 1.6, p.vs * 0.85); V.pulse(d.x, d.s, 1, 120); if (live) { const a = save.cip[world] || (save.cip[world] = [0, 0, 0]), had = a[d.n], b = ciphers(); a[d.n] = 1; did('cipher'); store(); const f = FINISHES.find((x) => x.need > b && x.need <= ciphers()); say(f ? `Cipher found. ${f.name} droplet unlocked` : `Cipher ${a.filter(Boolean).length} of 3${had ? ', again' : ''}`, 2.4); } }
  else if (n === 'hurt') { shake = 1.4; V.burst(p.x, p.y, p.s, 50, 34, V.U.uStone.value.clone().multiplyScalar(2), 0.9, 1.4, 1.1, 20, 30); V.burst(p.x, p.y, p.s, 30, 40, V.core, 0, 0.7, 0.8, 30); }
  else if (n === 'aim') beam = d; else if (n === 'beam') { shake = Math.max(shake, clamp(1.5 - (d.s - p.s) / 400, 0.3, 1.4)); V.pulse(d.x, d.s, 2, 150); const y = height(d.x, d.s); V.burst(d.x, y + 2, d.s, 130, 60, new Vector3(2.2, 0.8, 0.25), 0, 1.8, 1.5, 0, 34); }
  else if (n === 'tunnel') { rad = Math.max(rad, 0.35); shake = Math.max(shake, 0.25); cam.dv = -8 * save.set.sway; }
  else if (n === 'wall') { if (d.first && live) say('Everything red hurts. Only the rings are safe', 3.2); }
  else if (n === 'swarm') { if (d.first && live) say(touch ? 'Do not touch them. Flick to roll through' : 'Do not touch them. Tap a direction twice to roll through', 3.2); }
  else if (n === 'rise') { if (d.first && live) say('They are coming up out of the ground', 2.4); d.l.forEach((o, i) => { if (i % 3 === 0) { V.burst(o.x, o.y0 + 2, o.S, 14, 22, new Vector3(2.0, 1.4, 0.6), 0, 1.0, 1.6, 0, 14); V.pulse(o.x, o.S, 0.7, 46); } }); }
  else if (n === 'barrage') { shake = Math.max(shake, 0.6); rad = Math.max(rad, 0.4); if (d.first && live) say('Do not fly straight', 2.2); }
  else if (n === 'twist') { shake = Math.max(shake, 0.4); if (d.first && live) say('Stay away from the wind. It pulls', 2.8); }
  else if (n === 'inside') { shake = Math.max(shake, 1.2); rad = Math.max(rad, 1.0); swirl = 1; }
  else if (n === 'ringin') { rad = Math.max(rad, 0.6); shake = Math.max(shake, 0.3); cam.dv = -9 * save.set.sway; V.burst(d.x, d.y, p.s, 60, 46, V.U.uEmis.value.clone().multiplyScalar(0.6), 0, 0.8, 1.0, p.vs * 0.8, 4); }
  else if (n === 'boom') { const q = Math.hypot(d.x - p.x, d.y - p.y, d.s - p.s); shake = Math.max(shake, clamp(1.6 - q / 40, 0.2, 1.5)); rad = Math.max(rad, 0.5); V.burst(d.x, d.y, d.s, 90, 70, new Vector3(2.6, 1.1, 0.35), 0, 1.3, 1.1, p.vs * 0.7, 6); V.burst(d.x, d.y, d.s, 40, 30, new Vector3(1.5, 1.45, 1.35), 0, 0.9, 2.0, p.vs * 0.8, 8); if (d.y - height(d.x, d.s) < 60) V.pulse(d.x, d.s, 1.6, 90); }
  else if (n === 'sky') { // the eye changes the weather. The rings spin up, the light goes, and it rolls out from where the eye is
    V.setSky(d.i, false); show_ = 3.2; shake = Math.max(shake, 0.7); rad = Math.max(rad, 0.5); for (const [k, v] of [[2.6, 420], [1.8, 260], [1.2, 150]]) V.pulse(p.x + (boss.eye.x - p.x) * 0.8, p.s + boss.eye.rs, k, v); if (SKIES[d.i].storm > 1) V.stormT = 0.2; if (live) { card(SKIES[d.i].name, SKIES[d.i].say); cardT = 2.8; } }
  else if (n === 'halo') { if (d.first && live) say('Fly through the ring', 2.6); }
  else if (n === 'pass') { rad = 1.3; shake = 0.5; splash = 1; V.burst(p.x, p.y, p.s, 120, 60, V.U.uEmis.value.clone().multiplyScalar(0.8), 0, 1.0, 1.4, p.vs * 0.8, 4); p.water = 1; p.boost = Math.max(p.boost, 1.8); p.vs += 45; p.vy = Math.max(p.vy, 46); if (d.home != null) { warpTo = d.home; warpT = 0.16; fadeC.set(1, 0.97, 0.88); fadeTo = 1; if (live) say('Back in the sky', 1.6); } else if (live) say('Through', 0.9); }
  else if (n === 'warp') { warpTo = d.i; warpT = 0.22; fadeC.set(1, 0.96, 0.86); fadeTo = 1; if (live) { card(SKIES[d.i].name, SKIES[d.i].say); cardT = 2.6; } }
  else if (n === 'pillars') { if (d.first && live) say('When a beam turns red, get out of it', 2.8); }
  else if (n === 'strike') { const y = height(d.x, d.s), q = Math.hypot(d.x - p.x, d.s - p.s), w = V.U.uWet.value.x > 0.5 ? 1 : 0, c = V.sandCol(w ? 1.8 : 1.5); shake = Math.max(shake, clamp(1.3 - q / 420, 0.1, 1.1)); V.pulse(d.x, d.s, 2.0, 120); V.pulse(d.x, d.s, 1.2, 60); V.sand.fan(420, () => { const a = Math.random() * 6.283, r = d.r * (0.7 + 0.5 * Math.random()), v = 10 + 34 * Math.random(); V.sand.add(d.x + Math.cos(a) * r, height(d.x, d.s) + 0.4, d.s + Math.sin(a) * r, Math.cos(a) * v, 8 + 38 * Math.random(), Math.sin(a) * v, c, 0.13, 2.8, w); }); V.burst(d.x, y + 4, d.s, 70, 60, new Vector3(2.4, 1.7, 0.7), 0, 1.7, 1.6, 0, 30); }
  else if (n === 'ground') { V.pulse(d.x, d.s, 2.2, 150); shake = Math.max(shake, 0.8); const g = V.sandCol(1.1); V.sand.fan(700, () => { const a = Math.random() * 6.283, v = 14 + 34 * Math.random(); V.sand.add(d.x + Math.cos(a) * 18, height(d.x, d.s) + 0.3, d.s + Math.sin(a) * 18, Math.cos(a) * v, 6 + 26 * Math.random(), Math.sin(a) * v, g, 0.1, 2.4); }); }
  else if (n === 'slap') { // a piece of you comes off
    const i = d.n - 1; if (d.n > V.gone && i < 2) V.lose(i, p); V.setHurt(d.n, false); shake = 2; rad = 1.6; V.burst(p.x, p.y, p.s, 90, 52, V.core.clone().multiplyScalar(1.1), 0, 0.8, 1.6, p.vs * 0.7, 18); V.burst(p.x, p.y, p.s, 40, 34, new Vector3(1.6, 0.3, 0.1), 0, 1.4, 1.2, p.vs * 0.7, 10); V.sand.fan(500, () => { const a = Math.random() * 6.283, b = Math.random() * 2 - 1, v = 14 + 40 * Math.random(); V.sand.add(p.x, p.y, p.s, Math.cos(a) * v + p.vx * 0.5, b * v + 10, Math.sin(a) * v + p.vs * 0.8, V.core, 0.12, 2.2); }); slow = 0.3;
    if (d.over) { deadT = 0.001; p.dead = true; if (live) { say('', 0.1); snd.ev('over'); } } else if (live) say(d.n === 1 ? 'It took a wing. Two more and that is it' : chill ? 'It took the other one' : 'It took the other one. Once more and that is it', 2.6); }
  else if (n === 'portal') portal(d);
  if (!auto || n === 'portal') { if (n !== 'portal' || !d.quiet) snd.ev(n, d); }
}
const NOISE = { strider: 'It did not notice', grazer: 'It hums a bit lower now', puff: 'Boing', ram: 'That rang', crawler: 'Mind the fire', turtle: 'Off the flower', serpent: 'Off the ribs', ray: 'Off the glider', pip: 'Sorry', moa: 'It was in a hurry', jelly: 'It swings', snail: 'It has not noticed yet', titan: 'It thinks you are a fly', longneck: 'It keeps the light on for you', skywhale: 'Off the one that rows', worm: 'Off the sand worm' };
// sand, sea or cinders thrown up where something enormous goes in or out
function plumeAt(x, s, o, n) { const wet = V.U.uWet.value.x > 0.5, c = V.sandCol(wet ? 1.5 : 1.05), y = height(x, s), hot = o.st[3] > 0.9 && !wet; V.sand.fan(V.sand.room(900), () => { const a = Math.random() * 6.283, r = o.r * (0.7 + Math.random() * 0.7), u = Math.random(); V.sand.add(x + Math.cos(a) * r, y + 1, s + Math.sin(a) * r, Math.cos(a) * (8 + 34 * u), 14 + 62 * Math.random(), Math.sin(a) * (8 + 34 * u), c, 0.13, 4, wet ? 1 : 0); }); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = o.r * (0.6 + Math.random() * 0.9), u = Math.random(); V.part(x + Math.cos(a) * r, y + 1, s + Math.sin(a) * r, Math.cos(a) * (10 + 34 * u), 24 + 74 * u * Math.random(), Math.sin(a) * (10 + 34 * u), hot && i % 4 === 0 ? V.U.uEmis.value.clone().multiplyScalar(0.6) : c, hot && i % 4 === 0 ? 0 : 0.5, 6 + Math.random() * 12, 1.8 + Math.random() * 2, 34, 1.6); } }
function giants(dt) { for (const o of p.worms) { const h = wormHead(o, p.t); for (const [a, on] of [[0, h > 0 && h - o.len < 0], [3.1416, h > 3.14 && h - o.len < 3.14]]) if (on && Math.random() < dt * 40) { const [x, , s] = wormAt(o, a); if (s > p.s - 120) plumeAt(x, s, o, 2); } if (h > 0 && h - o.len < 3.14) shake = Math.max(shake, 0.10 * clamp(1 - Math.abs(o.cs - p.s) / 1100, 0, 1)); }
  // every foot of every big one, as it comes down
  for (const o of V.herd) { if (!o.big || o.bx == null) continue; const B = BEASTS[o.k]; if (!B.legs) continue; const d0 = Math.hypot(o.bx - p.x, o.bs - p.s); if (d0 > 950) { o.ft = null; continue; } const F = B.legs.map((l) => Math.floor((o.gt + l[3] - 1.5708) / 6.28318)), was = o.ft; o.ft = F; if (!was) continue; F.forEach((n, i) => { if (n !== was[i]) footfall(o, B, B.legs[i]); }); } }
function footfall(o, B, [lx, lz, r, ph]) {
  const z = o.z, c = Math.cos(o.hd), q = Math.sin(o.hd), al = (-lz + Math.sin(Math.sin(o.gt + ph) * B.sw) * B.hip) * z, ac = lx * z, x = o.bx + al * q + ac * c, s = o.bs + al * c - ac * q, d = Math.hypot(x - p.x, s - p.s), big = clamp(r * z / 14, 0.45, 1.2), near = clamp(1 - d / 900, 0, 1);
  if (!auto) snd.foot(d, clamp((x - p.x) / (120 + d * 0.5), -1, 1), big); shake = Math.max(shake, 0.5 * big * near ** 5); if (s < p.s - 90 || d > 620) return; V.pulse(x, s, 0.42 * big, 58);
  // a ring of dust that runs out along the ground from under the foot
  const wet = V.U.uWet.value.x > 0.5 ? 1 : 0, dc = V.sandCol(wet ? 1.3 : 0.95), gc = V.sandCol(wet ? 1.8 : 1.2), R0 = r * z * 0.9, n = Math.round((34 + 40 * near) * V.sand.rate()); for (let i = 0; i < n; i++) { const a = (i + Math.random()) / n * 6.283, v = (24 + 9 * Math.random()) * big, X = x + Math.cos(a) * R0, S = s + Math.sin(a) * R0; V.part(X, height(X, S) + 0.8, S, Math.cos(a) * v, 1.5 + Math.random() * 3, Math.sin(a) * v, dc, wet ? 0.22 : 0.30, (2.4 + Math.random() * 2.4) * big, 1.1 + Math.random() * 0.8, 1.5, 2.2); }
  if (d < 330) V.sand.fan(260 * big, () => { const a = Math.random() * 6.283, v = (9 + 20 * Math.random()) * big, X = x + Math.cos(a) * R0, S = s + Math.sin(a) * R0; V.sand.add(X, height(X, S) + 0.2, S, Math.cos(a) * v, 3 + 10 * Math.random(), Math.sin(a) * v, gc, 0.08, 1.6, wet); });
}
let slowT = 0; const slowmo = (t) => { if (cine > 0.5) slowT = t; };
let cutY = 0, cutF = 0; // how far the view has gone in on the wolf
let stopT = 0; // a hit stops the world for a moment when it lands
// a real splash: a ring of it thrown out sideways, and a tail of drops left hanging where you were
function water(k, vi) { const c = vi ? new Vector3(0.7, 0.25, 1.5) : new Vector3(0.55, 0.85, 1.05), w = vi ? new Vector3(1.6, 0.6, 3) : new Vector3(1.2, 1.5, 1.7), n = 30 + 90 * k | 0; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = (7 + 16 * Math.random()) * (0.5 + k); V.part(p.x + Math.cos(a), p.y + Math.sin(a), p.s - 2, Math.cos(a) * q + p.vx * 0.6, Math.sin(a) * q + p.vy * 0.5, p.vs * (0.72 + Math.random() * 0.3), i % 4 ? c : w, i % 4 ? 0.35 : 0, 0.18 + Math.random() * 0.42, 0.35 + Math.random() * 0.5, 26); } }
// a landing: a crown of grains straight up and out, and the ground around it jumps
function crown(n, k) { const S = V.sand, wet = V.U.uWet.value.x > 0.5 ? 1 : 0, c = V.sandCol(wet ? 1.8 : 1.15); S.fan(n * 9, () => { const a = Math.random() * 6.283, u = Math.random(), q = (7 + 25 * u) * k, r = 0.8 + Math.random() * 1.8, x = p.x + Math.cos(a) * r, s = p.s + Math.sin(a) * r; S.add(x, height(x, s) + 0.15, s, Math.cos(a) * q + p.vx * 0.45, (6 + 23 * Math.random() * (1.15 - u * 0.6)) * k, Math.sin(a) * q + p.vs * (0.45 + 0.3 * Math.random()), c, 0.05 + 0.05 * Math.random(), 1.3 + Math.random() * 1.4, wet); }); if (!wet) S.fan(n * 3, () => { const a = Math.random() * 6.283, r = 3 + Math.random() * 16, x = p.x + Math.cos(a) * r, s = p.s + 6 + Math.sin(a) * r; S.add(x, height(x, s) + 0.05, s, Math.cos(a) * 3, (3 + 9 * Math.random()) * k * (1 - r / 26), Math.sin(a) * 3 + p.vs * 0.1, c, 0.05, 1.2 + Math.random()); }); }
function spray(n, k) { crown(n, k); n = Math.ceil(n * 0.55); const c = V.sandCol(0.9), w = V.U.uWet.value.x > 0.5 ? 0.45 : 0.42, y = height(p.x, p.s); for (let i = 0; i < n; i++) { const a = (Math.random() - 0.5) * 2; V.part(p.x + a * 1.5, y + 0.3, p.s - Math.random() * 2, a * 22 * k + p.vx * 0.5, (5 + Math.random() * 17) * k, p.vs * (0.35 + Math.random() * 0.4), c, w, (1.0 + Math.random() * 1.8) * k, 0.6 + Math.random() * 0.8, 26, 1.8); } }
let shed = 0;
let sVx = 0, sAx = 0; // the hull's own sideways pull, for which way it throws
// sand that behaves: a steady hiss off the hull, a wall of it thrown wide in a turn, dust that hangs, and a track left behind
function sand(dt) {
  const g = p.grounded && !p.dead, sp = clamp((p.vs - 34) / 70, 0, 1.3), ck = g ? clamp(hard * 1.1, 0, 1.2) * sp : 0; carve = wt.k; if (dt > 0) { sAx += ((p.vx - sVx) / dt - sAx) * (1 - Math.exp(-dt * 8)); sVx = p.vx; } const out = -Math.sign(sAx) || 1, wet = V.U.uWet.value.x > 0.5; // carve is what the wings really cut now (wingtouch.js), they throw their own. ck is the hull's own: how hard the ground is really turning it (hard, from sense()), thrown to the outside of that pull
  if (g) { const c = V.sandCol(0.9), r = (14 * sp + 70 * ck) * dt, y = height(p.x, p.s) + 0.2; let n = Math.floor(r + Math.random()); shed = Math.min(1, shed + dt * 2);
    { const S = V.sand, W = wet ? 1 : 0, gc = V.sandCol(wet ? 1.8 : 1.15); S.fan((420 * sp + 2300 * ck) * dt, () => { const side = Math.random() < 0.10 + 0.40 * (1 - Math.min(1, ck)) ? -out : out, u = Math.random(), k = Math.random(), b = Math.random() * dt; S.add(p.x - p.vx * b + side * (0.6 + k * 0.9), y - 0.1, p.s - p.vs * b - 0.6 + Math.random() * 2.2, side * (4 + (9 + 27 * k) * ck) + p.vx * (0.5 + 0.2 * u), 1.5 + (4 + 17 * u * u) * (0.2 + ck), p.vs * (0.42 + 0.42 * u), gc, 0.04 + 0.05 * k, 0.9 + 1.3 * u, W); }); }
    while (n--) { const k = Math.random(), side = Math.random() < 0.18 + 0.35 * (1 - ck) ? -out : out, u = Math.random(); V.part(p.x + side * (0.5 + u), y, p.s - 1.6 + Math.random() * 2, side * (6 + (12 + 24 * k) * ck) + p.vx * 0.55, 2.5 + (5 + 13 * u) * (0.25 + ck), p.vs * (0.5 + 0.3 * k), c, wet ? 0.35 : 0.34, 0.7 + 1.2 * u + ck * 1.0, 0.45 + 0.75 * k, 22, 2.6); }
    plume += dt * (5 + 20 * ck) * sp; while (plume > 1) { plume--; V.part(p.x + out * Math.random() * 3 * ck, y + 0.6, p.s - 2.5, out * 6 * ck, 1.6 + Math.random() * 2.4, p.vs * 0.26, c, wet ? 0.10 : 0.17, 3.2 + Math.random() * 2.5, 1.3 + Math.random() * 0.9, -1.0, 2.4); }
    const v = V.U.uVeinA.value; if (v.x + v.y + v.z > 0.5 && Math.random() < dt * (20 + 90 * ck)) V.part(p.x + out * 0.6, y, p.s - 1, out * (4 + 18 * ck * Math.random()), 5 + Math.random() * 12, p.vs * 0.7, v, 0, 0.45, 0.5 + Math.random() * 0.7, 18);
    if (lc) V.stamp(lc[0], lc[1], p.x, p.s, 3.0 + ck * 1.5, 0.75 + 0.25 * sp, Math.sign(-out) * Math.min(1, ck * 1.4), Math.min(1, ck)); lc = [p.x, p.s];
  } else { lc = null; const h = p.y - height(p.x, p.s); if (shed > 0.01 && !p.dead) { shed *= Math.exp(-dt * 1.7); const S = V.sand, gc = V.sandCol(wet ? 1.8 : 1.1); S.fan(520 * shed * sp * dt, () => { const d = Math.random() * 2 - 1, b = Math.random() * dt; S.add(p.x - p.vx * b + d * 3.4, p.y - p.vy * b - 0.3, p.s - p.vs * b - 0.8, p.vx * 0.8 + d * 3, p.vy * 0.75 - 1, p.vs * (0.72 + 0.2 * Math.random()), gc, 0.045, 1.8, wet ? 1 : 0); }); } rush(dt, h, sp, wet); if (h < 9 && Math.random() < dt * 34 * sp * (1 - h / 9)) { const d = Math.random() < 0.5 ? -1 : 1; V.part(p.x + d * 1.5, p.y - h + 0.4, p.s - 3, d * (7 + Math.random() * 9), 1.5 + Math.random() * 3, p.vs * 0.4, V.sandCol(1), wet ? 0.3 : 0.32, 1.8, 0.8, 4, 2.4); } }
  if (p.lift && Math.random() < dt * 60) { const a = Math.random() * 6.283, q = 4 + Math.random() * 14; V.part(p.x + Math.cos(a) * q, p.y - 12, p.s + Math.sin(a) * q + p.vs * 0.2, -Math.sin(a) * 9, 34 + Math.random() * 20, p.vs * 0.9, V.liftC.value, 0, 0.8, 1); }
}
// how low you are and how hard you are turning. Nearly everything you feel close to the ground comes out of these two
function sense(dt) {
  const h = p.y - 1.5 - height(p.x, p.s), v = clamp((p.vs - 42) / 55, 0, 1), L = p.dead ? 0 : (p.grounded ? 0.75 : clamp(1 - h / 17, 0, 1)) * v, ax = dt > 0 ? Math.abs(p.vx - lastVx) / dt : 0; lastVx = p.vx;
  const H = clamp((ax - 45) / 150, 0, 1) * 0.8 + clamp((Math.abs(p.vx) - 26) / 34, 0, 1) * Math.abs(input.steer) * 0.7; low += (L - low) * (1 - Math.exp(-dt * 7)); const w = clamp(H * (0.35 + 0.65 * v), 0, 1); hard += (w - hard) * (1 - Math.exp(-dt * (w > hard ? 11 : 3.2)));
  if (hard > 0.25) rad = Math.max(rad, hard * low * 0.55); if (low * hard > 0.12) shake = Math.max(shake, low * hard * 0.55); if (low > 0.5 && !p.grounded) shake = Math.max(shake, (low - 0.5) * 0.16);
}
// off the ground but only just: your own wind digs a trench, and in a hard turn the low wing cuts it open
function rush(dt, h, sp, wet) {
  if (p.dead) return; const out = -(Math.abs(input.steer) > 0.05 ? Math.sign(input.steer) : -Math.sign(p.vx)) || 1, c = V.sandCol(1.05), y = p.y - 1.5 - h + 0.3, near = clamp(1 - h / 15, 0, 1);
  if (near > 0) {
    let n = Math.floor(dt * near * near * sp * 120 + Math.random()); while (n--) { const d = Math.random() < 0.5 ? -1 : 1, u = Math.random(); V.part(p.x + d * (1 + u * 2), y, p.s - 3 - u * 5, d * (9 + 15 * u) + p.vx * 0.4, 3 + 9 * u * near, p.vs * (0.35 + 0.25 * u), c, wet ? 0.28 : 0.26, 0.9 + u * 1.5, 0.5 + 0.6 * u, 14, 2.8); } { const S = V.sand, gc = V.sandCol(wet ? 1.7 : 1.1); S.fan(dt * near * near * sp * 700, () => { const d = Math.random() < 0.5 ? -1 : 1, u = Math.random(); S.add(p.x + d * (0.8 + u * 2.4), y - 0.2, p.s - 2 - u * 5, d * (6 + 17 * u) + p.vx * 0.4, 2 + 10 * u * near, p.vs * (0.35 + 0.35 * Math.random()), gc, 0.045, 1.1 + u, wet ? 1 : 0); }); }
    if (hard > 0.15) { let k = Math.floor(dt * hard * near * sp * 170 + Math.random()); while (k--) { const u = Math.random(), r = Math.random(); V.part(p.x + out * (2.4 + u * 1.6), y, p.s - 1.5 + r * 3, out * (12 + 30 * u) * (0.5 + hard), 4 + (8 + 16 * r) * hard, p.vs * (0.45 + 0.3 * u), c, wet ? 0.32 : 0.30, 0.9 + 1.6 * r, 0.5 + 0.8 * u, 22, 2.6); } { const S = V.sand, gc = V.sandCol(wet ? 1.8 : 1.15); S.fan(dt * hard * near * sp * 2400, () => { const u = Math.random(), r = Math.random(); S.add(p.x + out * (2.2 + u * 1.8), y - 0.1, p.s - 1.5 + r * 3, out * (10 + 34 * u) * (0.5 + hard), 3 + (6 + 20 * r) * hard, p.vs * (0.45 + 0.35 * u), gc, 0.05, 1 + u, wet ? 1 : 0); }); } }
    if (h < 7) { const k = (1 - h / 7) * 0.55 * sp, x = p.x - out * 2.6 * -hard; if (rush.l && Math.abs(rush.l[1] - p.s) < 12) V.stamp(rush.l[0], rush.l[1], x, p.s, 2.6 + hard * 2.4, k + hard * 0.3 * (1 - h / 7), out * hard, hard); rush.l = [x, p.s]; } else rush.l = null;
  } else rush.l = null;
}
// thin white ribbons off both wing tips whenever a turn is hard enough, wherever you are
// going through a cloud: it streams off you while you are in it, and comes out with you on the other side
let wasC = 0, cloudT = 0; const cloudCol = (k) => { const U = V.U; return new Vector3().copy(U.uSunC.value).multiplyScalar(0.20 * k).add(new Vector3().copy(U.uAmb.value).multiplyScalar(0.9 * k)).multiply(U.uDeckC.value); };
let openT = 0;
function clouds(dt) {
  openT -= dt; if (V.split.opened) { if (!auto && openT <= 0 && mode === 'play') { snd.ev('split', { v: Math.min(1, V.split.opened), wet: V.split.wet }); openT = 1.6; } V.split.opened = 0; }
  const k = p.dead ? 0 : V.inC || 0, v = p.vs / 110; if (k > 0.2 && wasC <= 0.2) { rad = Math.max(rad, 0.35); shake = Math.max(shake, 0.18); if (!auto && cloudT <= 0) { snd.ev('cloud', { v }); cloudT = 1.4; } } cloudT -= dt;
  if (k > 0.12) { const c = cloudCol(1); let n = Math.floor(dt * 95 * k * v * V.sand.rate() + Math.random()); while (n--) { const d = Math.random() < 0.5 ? -1 : 1, u = Math.random(), a = Math.random() * 6.283; V.part(p.x + d * (1 + u * 3), p.y + (Math.random() - 0.4) * 1.6, p.s - 1 - u * 3, d * (4 + 11 * u) + p.vx * 0.5, Math.sin(a) * 6, p.vs * (0.25 + 0.4 * u), c, 0.20, 1.4 + 2.2 * u, 0.5 + 0.6 * u, 0, 2.8); } }
  if (k < 0.08 && wasC >= 0.08) { const c = cloudCol(1.1), n = 34 * V.sand.rate(); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = 2 + Math.random() * 3; V.part(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, p.s - 3 - Math.random() * 9, Math.cos(a) * 9 + p.vx * 0.6, Math.sin(a) * 9 + p.vy * 0.5, p.vs * (0.35 + Math.random() * 0.45), c, 0.26, 2.4 + Math.random() * 3.4, 0.8 + Math.random() * 0.9, 0, 2.4); } if (!auto) rad = Math.max(rad, 0.3); }
  wasC += (k - wasC) * (1 - Math.exp(-dt * 14)); if (Math.abs(k - wasC) < 0.01) wasC = k;
  // blades you clip
  const h = p.y - 1.5 - height(p.x, p.s), R = V.U.uReed.value; if (!p.dead && R.x > 0.3 && h < R.y * 0.8 && p.vs > 30) { const c1 = V.U.uRc2.value, c = new Vector3().copy(c1).multiply(new Vector3().copy(V.U.uSunC.value).multiplyScalar(0.32).add(V.U.uAmb.value)); V.sand.fan(dt * 260 * v, () => { const d = Math.random() * 2 - 1, u = Math.random(); V.sand.add(p.x + d * 2.6, p.y - 1 + u, p.s - 1 - u * 2, d * (6 + 12 * u) + p.vx * 0.4, 5 + 15 * u, p.vs * (0.30 + 0.35 * u), c, 0.085, 1.5 + u); }); }
}
function vapor(dt) { if (hard < 0.3 || p.dead) return; tipT += dt * hard * 90; const c = new Vector3(0.8, 0.9, 1).lerp(V.U.uHor.value, 0.4).multiplyScalar(0.55); while (tipT > 1) { tipT--; for (const [i, w] of V.wings.entries()) { if (!w.visible) continue; const t = V._tip || (V._tip = new Vector3()); t.set((i ? -1 : 1) * 3.3, 0.28, 1.3).applyMatrix4(w.matrixWorld); V.part(t.x + (Math.random() - 0.5) * 0.3, t.y + (Math.random() - 0.5) * 0.3, V.O - t.z - Math.random() * p.vs * dt, p.vx * 0.2, 0, p.vs * 0.12, c, 0.06, 0.45 + hard * 0.5, 0.35 + Math.random() * 0.35, 0, 2.2); } } }
// the gliders in the sky are solid too. Come down on one and it throws you, come up under one and it does not
function gliders(dt) {
  p.lean = input.steer; V.fly(p, dt); if (p.ride) return;
  for (const w of V.whales) { if (w.rode) { w.rode = 0; w.cd = 1.6; w.side = 1; w.dv = (w.dv || 0) - 20; } if (w.on < 0.5 || w.px == null) { w.side = 0; continue; } const y = V.rayY(w, p.x, p.s); if (y == null) { w.side = 0; continue; } const d = p.y - y, was = w.side; w.side = d > 0 ? 1 : -1; w.cd = Math.max(0, (w.cd || 0) - dt); if (w.cd > 0) continue; const thick = 1.3 + w.s * 0.012;
    if (was === 1 && d < thick || !was && d > -thick && d < thick && p.vy < 0) { if (!p.fall && p.vy > -48 && Math.abs(p.vs - w.v) < 27 * p.k.v && Math.abs(p.vx - w.vx) < 42) { p.ride = w; w.rode = 1; w.dx = p.x - w.px; w.dz = p.s - w.s0; w.dip = 0; w.dv = -clamp(-p.vy * 0.4, 3, 14); p.rideY = p.y; p.rideV = clamp(p.vs, 62, 118 * p.k.v); ev('latch', w); return; } p.y = y + thick + 0.4; w.dv = (w.dv || 0) - clamp(-p.vy * 0.5, 8, 34); w.cd = 0.45; w.side = 1; toss(p, true, 0, 1.06); ps.y = p.y; ev('bounce', { k: 'ray', big: 1, ph: 0, bx: p.x, bs: p.s }); } else if (was === -1 && d > -thick) { p.y = y - thick - 0.4; w.dv = (w.dv || 0) + 9; w.side = -1; w.cd = 0.2; p.vy = -Math.abs(p.vy) * 0.35 - 6; p.vx += (p.x >= w.px ? 1 : -1) * 16; ps.y = p.y; shake = Math.max(shake, 0.35); snd.ev('land'); } }
}
let loreT = 0; function lore(a, b) { const e = $('lore'); e.children[0].textContent = a; e.children[1].textContent = b; e.classList.add('on'); loreT = 6.5; }
// the end of a level somebody made
function madeEnd() { const t = p.t - run.t0; mode = 'end'; $('hud').classList.remove('on'); tip(''); p.ride = null; document.querySelector('#end h2').textContent = WORLDS[MADE].name; document.querySelector('#end h2+p').textContent = 'That is the end of it.'; stat([[clock(t), 'to get there'], [kmh(p.top), 'km/h at the fastest'], [num(p.hi) + '\u00a0m', 'at the highest'], [run.bounce, 'creatures hit, just for fun']]); $('eTxt').textContent = ''; $('bShare').hidden = true; $('bLv3').textContent = row ? 'Back to the start' : maker.homeName(); snd.hush(); boss.on = false; show('end'); }
function portal() {
  if (world === MADE) { if (mode === 'play') madeEnd(); else if (mode === 'menu' && !fadeCb) fadeOut(() => launch(MADE, { auto: true, at: 100 })); return; }
  const here = p.s, same = nxt === world && !(mode === 'play' && daily); if (!same) { rad = 1.8; shake = 0.8; }
  if (mode === 'play' && daily) { dailyEnd(); return; }
  if (WORLDS[world].boss !== WORLDS[nxt].boss && !(mode === 'play' && world === LAST)) { boss.reset(); boss.on = !!WORLDS[nxt].boss; p.sky = WORLDS[nxt].sky ? 1 : 0; V.setHurt(0, false); V.setSky(null); skyIn = boss.on; if (boss.on && !auto) { riseT = 0.3; fadeC.set(1, 0.97, 0.88); fadeTo = 1; } }
  const L = mode === 'play' && run ? leg() : null, was = world;
  if (L) medalLeg(was, L);
  if (L) feats.done(was);
  if (mode === 'play' && world === LAST && !drift) { endT = 0.001; p.ride = null; $('hud').classList.remove('on'); tip(''); return; }
  s0 += len(); world = nxt; if (drift || auto) lap++; nxt = pickNext(world); nextBuilt = false; V.change(world, p.x, here, same); snd.w = WORLDS[world].like ?? world; accent(world); while (items.length && items[0].s < s0 - 300) items.shift(); cur.i = 0;
  if (world !== WARD) warden.ext = 0; if (world !== HUSH) mount.ext = 0;
  if (world !== was) heal({ V, p, snd, boss, warden, live: mode === 'play' && !auto }); // every world starts you whole (heal.js)
  if (world !== was) feats.enter(world);
  if (world === SOUL && mode === 'play' && !save.soul) { save.soul = 1; store(); earn('soul'); } // the soul stage, reached once, opens its gate on the river of time
  if (mode === 'play') { if (!same) card(WORLDS[world].name, WORLDS[world].line); if (L && !chill) say(`${WORLDS[was].name} in ${clock(L.t)}, ${num(L.sc)} points${L.nb ? '. Your fastest yet' : ''}`, 3.4); if (!drift && at(world) > save.far) { save.far = at(world); if (world <= LAST) save.open = Math.max(save.open, world); store(); } if (!drift && hint < 5) hint = 0; }
}
const nextWorld = () => nxt;
function tick() {
  ps.x = p.x; ps.y = p.y; ps.s = p.s;
  if (auto) { if (autoN++ % 12 === 0) { input.fall = pilot(p) && !p.lift; input.aim = 0; if (p.water >= 1 && !p.fall && !p.ride && autoN % 1500 < 12 || p.ride && autoN % 900 < 12) input.boost = true; let t = null; for (let i = cur.i; i < items.length; i++) { const o = items[i]; if (o.s > p.s + 170) break; if (o.on && o.s > p.s + 14 && (o.t === 'gate' || o.t === 'lift' && WORLDS[world].land[3] > 40) && Math.abs(o.x - p.x) < 80) { t = o; break; } } input.steer = t ? clamp((t.x - p.x) / 14, -1, 1) : clamp((pathX(p.s + 60) - p.x) / 20, -1, 1); for (let i = cur.i; i < items.length; i++) { const o = items[i]; if (o.s > p.s + 110) break; if (o.on && (o.t === 'spire' || o.t === 'stone' || o.t === 'beam') && o.s > p.s && Math.abs(o.x - p.x) < o.r + 6) input.steer = o.x > p.x ? -1 : 1; } } }
  if (deadT > 0 || mode === 'end' && world === MADE) return;
  if (auto) bud.pilot(p, input); // the autopilot sees a strike coming too
  step(p, input, items, cur, ev, { wet: (world === MADE ? WORLDS[world].land[8] > 3 : WORLDS[world].wet > 0.5) });
  wt.step(p, world, true, items, cur.i); // where the wings touch, how deep, and how the flight answers it
  if (world === MADE || WORLDS[world].own) V.deep.move(p); // the water holds you up, space lets go a little
  if (world === MADE) V.deep.cos.move(p, ev, chill); // worlds pull you, rocks knock you about (spacelay.js)
  if (boss.on) boss.step(DT, p, ev, (p.s - s0) / len(), chill, auto || drift || mode !== 'play'); if (boss.on && SKIES[boss.sky].gust && !p.grounded && !p.wind) p.vx += Math.sin(p.t * 0.9) * V.alive.g * SKIES[boss.sky].gust * 15 * DT; // the storm leans on you
  warden.step(DT, { p, items, s0, base: long(WORLDS[world]), live: world === WARD && (warden.see || mode === 'play' && !drift && !auto && !daily), chill, ev });
  mount.step(DT, { p, items, s0, base: long(WORLDS[world]), here: world === HUSH, ready: V.mount.ready, live: world === HUSH && !V.mount.dead && mode === 'play' && !drift && !auto && !daily, chill, ev });
  soul.step(DT); // the soul stage and its creatures, see soul.js
  wdHud.tick(DT, mode === 'play' && !auto); wolfMus.tick(warden, world === WARD && (mode === 'play' && !auto || warden.see));
  if (auto && world === SOUL) { const k = soul.steer(p); if (k != null) input.steer = k; } // the autopilot goes round what comes up out of the lake, and through the gates of light
  ravStep(p, items, cur, ev, hurt); // a ravine's bridge is stone (ravine.js)
  bud.step(DT, { p, items, ev, hurt, chill }); // the seated one (buddha.js)
  medalTick();
  feats.tick(DT);
  if (!nextBuilt && !warden.hold && !mount.hold && !daily && world !== MADE && !(world === LAST && !drift && !auto) && p.s > s0 + len() - 3900) { nextBuilt = true; V.prep(nextWorld()); const n = nextWorld(), e = s0 + len(); amps(world, n, e); if (n === world) for (const o of items) if (o.t === 'portal') o.quiet = true; const k = drift || auto ? 1 : 0; lap += k; items = items.slice(cur.i).concat(build(WORLDS[n], e, seed(n), chill)); lap -= k; cur.i = 0; }
}
// ---------- camera
const SHOTS = [[0, 1.35, 0.75], [0.40, 1.25, 0.6], [0, 2.1, 1.25], [-0.42, 1.3, 0.62], [0.14, 1.1, 0.42], [-0.2, 1.8, 0.9]]; let cine = 0, barK = 0, aimK = 0;
function snapCam() { cam.x = p.x; cam.s = p.s - 22; cam.y = p.y + 9; cam.tx = p.x; cam.ty = p.y + 2; cam.ts = p.s + 40; cam.roll = 0; for (const k of ['yaw', 'b', 'o', 'co', 'dv', 'dip', 'h', 'yy', 'g']) cam[k] = undefined; }
function camera(dt, q) {
  const k = (r) => 1 - Math.exp(-dt * r), g = height(q.x, q.s), hi = clamp((q.y - g - 4) / 60, 0, 1), sp = clamp((p.vs - 50) / 80, 0, 1), sw = save.set.sway; let ox = 0, back = 12.6 + hi * 13 - sp * 1.6 + (p.grounded ? 0 : 1.8), up = 3.7 + hi * 5 + (p.grounded ? 0 : 1.1);
  if (auto) { const a = V.time * 0.10; ox = Math.sin(a) * 13 * Math.min(1, innerWidth / innerHeight * 0.75); back = 17 + Math.cos(a * 0.7) * 5; up = 5.5 + Math.sin(a * 1.3) * 2.4; } else { back -= low * 1.7; up -= low * (p.grounded ? 0.5 : 1.3); } if (p.ride) { back += p.ride.s * 0.34; up += p.ride.s * 0.13; }
  // cinematic: five ways of looking at it, drifting from one to the next, closer to the sand and through a longer lens
  let sho = 0; if (cine > 0.01) { const T = V.time / 9.5, i = Math.floor(T), S = SHOTS[i % SHOTS.length], calm = 1 - 0.6 * low; sho = S[0] * calm * cine; back *= 1 + (S[1] - 1) * cine; up *= 1 + (S[2] - 1) * cine * (p.grounded || low > 0.3 ? 0.6 : 1); } cam.co = (cam.co ?? 0) + (sho - (cam.co ?? 0)) * k(0.7);
  // the view leans into where you are going, a beat behind the nose
  const hd = Math.atan2(p.vx, p.vs) * (auto ? 0.3 : 0.66); cam.yaw = (cam.yaw ?? 0) + (hd - (cam.yaw ?? 0)) * k(4.6); cam.b = (cam.b ?? back) + (back - (cam.b ?? back)) * k(2.8); cam.o = (cam.o ?? 0) + (ox - p.vx * 0.045 * Math.min(1, innerWidth / innerHeight) - (cam.o ?? 0)) * k(4);
  const Y = cam.yaw + cam.co, Y2 = cam.yaw + cam.co * 0.62; cam.x = q.x - Math.sin(Y) * cam.b + cam.o; cam.s = q.s - Math.cos(Y) * cam.b;
  if (cine > 0.01 && sw && !auto) { const t = V.time, m = cine * (0.35 + 0.65 * sp); cam.x += (Math.sin(t * 0.73) * 0.5 + Math.sin(t * 1.91 + 1) * 0.22 + Math.sin(t * 4.3 + 2) * 0.05) * 0.34 * m; cam.yy = (cam.yy ?? q.y) + (Math.sin(t * 0.59 + 2) * 0.5 + Math.sin(t * 1.63) * 0.25) * 0.012 * m; } // somebody is holding this camera
  cam.dv = (cam.dv ?? 0) + (-(cam.dip ?? 0) * 150 - (cam.dv ?? 0) * 15) * dt; cam.dip = clamp((cam.dip ?? 0) + cam.dv * dt, -2, 1);
  cam.h = (cam.h ?? up) + (up - (cam.h ?? up)) * k(3); cam.yy = (cam.yy ?? q.y) + (q.y - (cam.yy ?? q.y)) * k(9) + p.vy * dt * 0.72; cam.yy = clamp(cam.yy, q.y - 5, q.y + 9); cam.y = cam.yy + cam.h + cam.dip;
  const cg = Math.max(height(cam.x, cam.s), height(cam.x + (q.x - cam.x) * 0.4, cam.s + 6)) + 2.1; cam.g = (cam.g ?? cg) + (cg - (cam.g ?? cg)) * k(26); if (cam.y < cam.g) cam.y = cam.g; cam.y = Math.max(cam.y, height(cam.x, cam.s) + 1.3);
  { const wt = V.deep.camWater(cam.x, cam.s, p); if (wt != null && cam.y < wt + 1.4) cam.y = wt + 1.4; } // water you are on top of is a floor to the camera too
  const ly = q.y * 0.5 + cam.y * 0.5 + 0.7 - hi * 5 + clamp(p.vy, -50, 40) * 0.09; aimK += ((p.fall && !p.grounded ? input.aim : 0) - aimK) * k(5); cam.ty += (ly + aimK * 5.5 - cam.ty) * k(8) + p.vy * dt * 0.6; cam.ty = clamp(cam.ty, cam.y - 16, cam.y + 6); cam.tx = cam.x - cam.o * (auto ? 1.2 : 0.4) + Math.sin(Y2) * (34 + cam.b) + p.vx * 0.10; cam.ts = cam.s + Math.cos(Y2) * (34 + cam.b);
  cam.roll += ((-p.vx * 0.0022 - input.steer * (0.05 + hard * (0.06 + 0.10 * low))) * sw - cam.roll) * k(5); const f = 64 - cutF - cine * 13 + sp * 16 * (0.4 + 0.6 * sw) + rad * 13 * sw + (p.fall && !p.grounded ? 4 * sw : 0) + (low * 6 + hard * 4 + Math.min(1, p.jet) * 9) * sw; cam.fov += (f - cam.fov) * k(4.5); shake *= Math.exp(-dt * 5.5);
}
// ---------- the frame
let last = performance.now();
function loop(now) { requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (raw > 3) return; adapt(Math.min(raw * 1000, 500), now); frame(Math.min(raw, 0.05)); }
/* picture quality. cut it only when cutting makes the game faster, put it back when it did not */
let win = [], settle = 3000, trial = null, hold = 0, wait = 120000, goodAt = 0, rise = 9000, raised = -1e9, big = 0, sure = false;
const setPic = (q, s, now) => { const c = q !== V.q; V.scale = s; V.shade?.set(s > 0.84); if (c) V.setQuality(q); else V.resize(); win = []; settle = now + 700; };
function picReset(now) { win = []; trial = null; hold = 0; wait = 120000; goodAt = 0; rise = 9000; sure = false; settle = now + 1500; }
/* nothing helped. look at the full picture once before settling, in case an earlier cut was only luck */
function giveUp(q, s, t, now) {
  hold = now + wait; wait = Math.min(wait * 2, 960000); trial = null;
  if (!sure && (s < 1 || q < save.set.q)) { trial = { q, s, t, step: 3 }; q = save.set.q; s = 1; }
  setPic(q, s, now);
}
function adapt(ms, now) {
  big = ms > 400 ? big + 1 : 0;
  if (document.hidden || (big && big < 4)) { win = []; settle = now + 1000; return; }
  if (now < settle) return;
  win.push(ms); if (trial?.step === 3 && win.length === 6 && win.reduce((a, b) => a + b, 0) / 6 > trial.t * 1.6) { const o = trial; trial = null; sure = true; return setPic(o.q, o.s, now); }
  if (win.length < 12 || win.reduce((a, b) => a + b, 0) < 1500) return;
  win.sort((a, b) => a - b); const n = Math.ceil(win.length * 0.9), t = win.slice(0, n).reduce((a, b) => a + b, 0) / n; win = [];
  if (trial) {
    const o = trial;
    if (o.step === 3) { trial = null; if (t > o.t * 1.12) { sure = true; setPic(o.q, o.s, now); } return; }
    if (t < o.t * o.need) trial = null;
    else if (o.step === 0) { trial = { ...o, step: 1, need: 0.85 }; return setPic(o.q, Math.max(0.36, o.s * 0.6), now); }
    else if (o.step === 1 && o.q > 0) { trial = { ...o, step: 2, need: 0.94 }; return setPic(o.q - 1, o.s, now); }
    else return giveUp(o.q, o.s, o.t, now);
  }
  if (t > 20.5) {
    goodAt = 0; if (now < hold) return; if (now - raised < 12000) rise = Math.min(rise * 2, 240000);
    const q = V.q, s = V.scale; let s2 = s, q2 = q;
    if (s > 0.62) s2 = Math.max(0.6, s * clamp(Math.sqrt(17.5 / t), 0.6, 0.8)); else if (q > 0) q2 = q - 1; else if (s > (t > 33 ? 0.37 : 0.5)) s2 = Math.max(0.36, s * 0.85); else return sure ? undefined : giveUp(q, s, t, now);
    trial = { q, s, t, step: q2 < q ? 2 : 0, need: q2 < q ? 0.94 : Math.min(0.96, 1 - (1 - (s2 / s) ** 2) * 0.25) }; setPic(q2, s2, now);
  } else if (t < 17.4) {
    if (!goodAt) goodAt = now; else if (now - goodAt > rise && (V.scale < 1 || V.q < save.set.q)) { goodAt = raised = now; if (V.scale < 1) setPic(V.q, Math.min(1, V.scale * 1.1), now); else setPic(V.q + 1, 0.8, now); }
  } else goodAt = 0;
}
export function frame(dt) {
  fade += clamp(fadeTo - fade, -dt * 1.5, dt * 3.4); if (fadeCb && fade >= 0.999) { const f = fadeCb; fadeCb = null; f(); fadeTo = 0; }
  if (cardT > 0 && (cardT -= dt) <= 0) $('card').classList.remove('on'); if (loreT > 0 && (loreT -= dt) <= 0) $('lore').classList.remove('on'); if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on');
  if (skyIn && V.tr < 0) { skyIn = false; V.setSky(boss.sky, true); } if (show_ > 0) show_ -= dt; if (riseT > 0) { riseT -= dt; if (riseT <= 0) { high(); V.trails.forEach((t) => { t.h = []; }); lc = null; snapCam(); fadeTo = 0; } } if (warpT > 0) { warpT -= dt; if (warpT <= 0) warp(); }
  if (deadT > 0) { deadT += dt; if (deadT > 1.7 && deadT < 90) { deadT = 100; fadeC.set(0.10, 0.0, 0.0); again(); } }
  pad(); const still = mode === 'pause' || mode === 'photo' || mode === 'make'; { const w = save.set.cine && mode !== 'photo' ? 1 : 0; cine += clamp(w - cine, -dt * 1.4, dt * 1.4); barK += clamp(((w || show_ > 0 || mount.cine > 0 && mount.live) && mode === 'play' ? 1 : 0) - barK, -dt * 1.6, dt * 1.6); slowT = Math.max(0, slowT - dt); const sl = slowT > 0 ? 0.42 : show_ > 1.2 ? 0.55 : 1; slow += (sl - slow) * (1 - Math.exp(-dt * (sl < slow ? 16 : 3))); if (slow > 0.995) slow = 1; }
  if (stopT > 0 && !still) { stopT -= dt; dt *= 0.06; }
  if (!still) {
    if (riv && mode === 'menu') riv.input(dt);
    if (mode === 'play') steerInput(dt); if (endT > 0) { finale(dt); } else { acc += dt * slow; let n = 0; while (acc >= DT && n++ < 14) { tick(); acc -= DT; } if (n > 13) acc = 0; }
    if (endT === 0) { sense(dt * slow); sand(dt * slow); wt.fx(dt * slow, p, world); vapor(dt * slow); clouds(dt * slow); gliders(dt * slow); giants(dt * slow); }
    rad = Math.max(0, rad - dt * 0.75); if (beam && (beam.fire > 4 || !items.includes(beam))) beam = null; if (mode === 'play') { teach(dt); hud(); } snd.flow = auto ? 1 : p.flow; snd.wind(p.vs, !p.grounded, p.fall, p.grounded, carve, low, hard); snd.air(boss.on ? boss.sky ? { 11: 9, 12: 2, 13: 10 }[SKIES[boss.sky].air] ?? SKIES[boss.sky].air : 10 : WORLDS[world].like ?? world, dt, V.alive.g, low, boss.on && boss.sky === 1 ? 1 : 0);
    mMus.tick(snd, mount, mode === 'play'); mountHud.tick(mount, dt, mode === 'play');
    snd.p = p; snd.place(WORLDS[world]?.name); snd.sub(V.deep?.sub || 0); // where the ears are: which side things are on, the place's own music and rooms, and the water over your head
  }
  const a = acc / DT, q = { x: ps.x + (p.x - ps.x) * a, y: ps.y + (p.y - ps.y) * a, s: ps.s + (p.s - ps.s) * a }; sea.t = Math.max(0, p.t - DT + a * DT); if (!still && endT === 0) camera(dt, q); if (endT > 0) { q.x = p.x; q.y = p.y; q.s = p.s; }
  if (warden.see && !still) warden.look(cam, dt); const mc = still ? null : V.mount.camera(cam, q, dt, cine);
  // the view lifts to him as he wakes and as he falls, and leans his way in the fight
  let wk = 0; if (!warden.see && !still && warden.cut > 0.01 && warden.b && world === WARD && mode === 'play') wk = warden.cut * (save.set.sway ? 1 : 0.4) * clamp((warden.b.s - p.s - 300) / 1100, 0, 1); cutF = warden.st === 'beaten' ? -16 * wk : 35 * wk * wk;
  let mk = null; if (mode === 'make') { mk = maker.tick(dt); [q.x, q.y, q.s] = mk.at; p.x = q.x; p.y = q.y; p.s = q.s; p.t += dt; sea.t = p.t; cur.i = 0; while (cur.i < items.length && items[cur.i].s < mk.s - 900) cur.i++; }
  const c = mk || (mode === 'photo' ? photoCam(q) : mc || { ...cam }); if (!still) { const j = shake * save.set.sway * (chill ? 0.2 : 0.5); if (cine > 0.01) { const T = V.time, h = 0.05 * cine * save.set.sway; c.x += Math.sin(T * 1.1) * h; c.y += Math.sin(T * 1.7 + 1) * h; c.ty += Math.sin(T * 1.3 + 2) * h * 2; } c.x += (Math.random() - 0.5) * j; c.y += (Math.random() - 0.5) * j; }
  if (wk <= 0) cutY = 0; else { const B = warden.b, ds = Math.max(80, B.s - c.s), L = c.ts - c.s, up = B.g + B.h + (warden.st === 'beaten' ? 1900 - 900 * Math.min(1, Math.max(0, warden.T) / 6) : 1150), lk = (a, b, k) => a + (b - a) * k; let nd = 0; for (let i = 1; i < 14; i++) { const u = i / 14, h = height(lk(c.x, B.x, u), lk(c.s, B.s, u)) + 8 - lk(c.y, B.g + 600, u); nd = Math.max(nd, h / (1 - u)); } cutY += (clamp(nd, 0, 85) * clamp((wk - 0.3) / 0.4, 0, 1) - cutY) * (1 - Math.exp(-dt * 2.5)); c.y += cutY;  c.ty = lk(c.ty, c.y + (up - c.y) / ds * L, wk * 0.85); c.tx = lk(c.tx, c.x + (B.x - c.x) / ds * L, wk * 0.7); }
  if (riv) riv.frame(dt, c);
  V.render({ live: mode === 'photo', pr: (p.s - s0) / len(), steer: still ? 0 : input.steer, p: { ...p, ...q }, items, cur: cur.i, cam: c, open: !p.fall, next: nextWorld(), beam, low: still ? 0 : low * save.set.sway, hard, rad: still ? 0 : rad * 0.8 + clamp((p.vs - (p.sky ? 190 : 95)) / (p.sky ? 160 : 80), 0, p.sky ? 0.3 : 0.5) * save.set.sway, dark, fade, fadeC, exp: mode === 'photo' ? photo.e : 1, soft: soft(), boss: boss.on ? boss : null, cine, bars: barK, foc: mk ? 400 : mode === 'photo' ? photo.d : cam.b ?? 14, vio: mode !== 'play' ? 0 : p.sup > 0 ? Math.min(1, p.sup) * 0.75 : p.vio >= 1 ? 0.30 + 0.14 * Math.sin(V.time * 5) : 0, hide: mode === 'photo' && photo.hide || deadT > 0 || !!mk }, mk ? dt : still ? 0 : dt * slow); sea.t = p.t; if (mk) maker.after();
}
// the last world ends by letting go for good
function finale(dt) {
  endT += dt; p.t += dt; const h = Math.min(1, endT / 7); V.trails.forEach(() => 0); p.vs += (150 - p.vs) * dt; p.vy += (62 * h - p.vy) * dt * 1.4; p.vx += (-p.x * 0.6 - p.vx) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.s += p.vs * dt; p.fall = endT > 3.4; p.grounded = false; ps = { ...p };
  const k = 1 - Math.exp(-dt * 2); cam.x += (p.x - cam.x) * k; cam.s = p.s - 17 - endT * endT * 1.6; cam.y += (p.y + 3 - endT * 2 - cam.y) * k + p.vy * dt * 0.8; cam.tx = p.x; cam.ts = p.s + 60; cam.ty += (p.y + 14 + endT * 3 - cam.ty) * k + p.vy * dt * 0.8; cam.fov += (58 - cam.fov) * k; cam.roll *= 0.98; rad = 0.3 + h * 0.6; if (endT > 5.2) { fadeC.set(1, 0.95, 0.86); fadeTo = 1; } if (boss.on) boss.step(dt, p, () => {}, 1, true, true);
  if (endT > 8 && mode === 'play') { mode = 'end'; $('bLv3').textContent = 'Back to the start'; document.querySelector('#end h2').textContent = 'You let go'; document.querySelector('#end h2+p').textContent = `Eleven worlds, one long fall.`; $('bShare').hidden = true; save.runs++; const sc = run.sum, whole = run.from === ORDER[0], old = save.best2, nb = !chill && whole && sc > old; if (nb) save.best2 = sc; store(); if (chill) stat([[run.bounce, 'creatures hit, just for fun']]); else stat([[num(sc), 'score'], [clock(run.T), 'to get there'], [kmh(run.top), 'km/h at the fastest'], [num(run.hi) + '\u00a0m', 'at the highest'], [run.bounce, 'creatures hit, just for fun']]); $('eTxt').textContent = chill ? 'Nobody was counting.' : nb ? 'Your best flight yet.' : whole ? `Your best is ${num(old)}.` : 'Start from Amber to set a best for the whole way.'; show('end'); setTimeout(() => { fadeCb = () => { launch(LAST, { auto: true, at: 500 }); }; fadeTo = 1; }, 60); }
  if (endT > 8 && mode === 'end' && run && !run.vg) { run.vg = 1; if (world === LAST && !drift) earn('vigil'); endMedals(); }
}
function stat(a) { const e = $('stats'); e.textContent = ''; for (const [b, t] of a) { const d = document.createElement('div'), x = document.createElement('b'); x.textContent = b; d.append(x, t); e.append(d); } }
let hF = -1, hS = -1; let lastS = 0; function hud() { run.t += dtPlay; { const dd = p.s - lastS; if (dd > 0 && dd < 40) did('far', dd); lastS = p.s; if (drift) did('drift', dtPlay); did('up', p.y - height(p.x, p.s), 1); } orb(dtPlay); $('prog').firstChild.style.left = clamp((p.s - s0) / len(), 0, 1) * 100 + '%'; const sc = Math.floor(p.t - run.t0) * 1e4 + Math.round(Math.hypot(p.vs, p.vy) * 0.72) * 5; if (sc !== hS) { hS = sc; $('score').firstChild.textContent = clock(Math.floor(p.t - run.t0)); $('score').lastChild.textContent = (sc % 1e4) + ' km/h'; } const f = Math.min(p.flow, 10); if (f !== hF) { const e = $('flow'); while (e.children.length > f) e.lastChild.remove(); while (e.children.length < f) e.append(document.createElement('i')); hF = f; }  medalHud(); }
let dtPlay = 1 / 60;
// the orb in the corner. The water in it leans with the turn and sloshes when you are knocked about
const oc = $('orb'), ox = oc.getContext('2d'); let orbW = 0;
function orb(dt) {
  const D = Math.min(2, devicePixelRatio || 1), W = Math.round(oc.clientWidth * D); if (!W) return; if (W !== orbW) { oc.width = oc.height = orbW = W; } const c = ox, R = W * 0.40, m = W / 2, T = V.time;
  orbV += (p.water - orbV) * (1 - Math.exp(-dt * (p.water < orbV ? 11 : 5))); const lean = clamp(-p.vx * 0.012 - input.steer * hard * 0.4, -0.75, 0.75); orbS += ((lean - orbA) * 60 - orbS * 5) * dt; orbA += orbS * dt; splash = Math.max(0, splash - dt * 1.7); const full = p.water >= 0.999; if (full && !wasFull) { snd.ev('full'); orbB = 1; } wasFull = full; const vi = clamp(p.vio, 0, 1), hot = vi >= 1, beat = hot ? 0.5 + 0.5 * Math.sin(T * 6.5) : 0; orbB = Math.max(0, orbB - dt * 1.6);
  c.clearRect(0, 0, W, W); c.save(); c.translate(m, m); if (hot) { const g = c.createRadialGradient(0, 0, R * 0.8, 0, 0, m); g.addColorStop(0, `rgba(196,90,255,${0.55 + 0.4 * beat})`); g.addColorStop(1, 'rgba(150,40,255,0)'); c.fillStyle = g; c.fillRect(-m, -m, W, W); c.scale(1 + 0.05 * beat, 1 + 0.05 * beat); for (const o of [0, 0.5]) { const u = (T * 0.9 + o) % 1; c.globalAlpha = (1 - u) * 0.8; c.strokeStyle = '#e2a8ff'; c.lineWidth = D * 2; c.beginPath(); c.arc(0, 0, R * (0.98 + u * 0.24), 0, 7); c.stroke(); } c.globalAlpha = 1; } if (splash > 0 || orbB > 0) { const k = splash > 0 ? 1 - splash : 1 - orbB; c.globalAlpha = (1 - k) * 0.8; c.strokeStyle = '#fff'; c.lineWidth = D * 2; c.beginPath(); c.arc(0, 0, R * (1 + k * 0.22), 0, 7); c.stroke(); c.globalAlpha = 1; }
  c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = 'rgba(8,10,24,.40)'; c.fill(); c.save(); c.clip(); c.rotate(orbA); const y = R * (1 - 2 * clamp(orbV, 0, 1)) * (full ? 1.15 : 1), am = R * (0.045 + Math.min(0.12, Math.abs(orbS) * 0.05) + splash * 0.12);
  for (const [ph, al, dy] of [[1.7, 0.45, -am * 0.8], [0, 1, 0]]) { const g = c.createLinearGradient(0, y, 0, R), M = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * vi)).join(','); g.addColorStop(0, `rgba(${M([190, 240, 255], [246, 200, 255])},${al * 0.95})`); g.addColorStop(0.25, `rgba(${M([92, 190, 240], [190, 84, 255])},${al * 0.9})`); g.addColorStop(1, `rgba(${M([24, 86, 190], [92, 14, 190])},${al * 0.9})`); c.fillStyle = g; c.beginPath(); c.moveTo(-R * 1.4, R * 1.5); for (let i = 0; i <= 14; i++) { const x = (i / 7 - 1) * R * 1.4; c.lineTo(x, y + dy + Math.sin(x / R * 3.4 + T * 3.1 + ph) * am + Math.sin(x / R * 5.9 - T * 2.3 + ph) * am * 0.4); } c.lineTo(R * 1.4, R * 1.5); c.fill(); }
  if (orbV > 0.15) { c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 4; i++) { const u = (T * (0.22 + i * 0.05) + i * 0.27) % 1, by = R - (R - y) * u; c.beginPath(); c.arc(Math.sin(i * 2.4 + T * 0.7) * R * 0.5, by, R * 0.035 * (1 + i % 2), 0, 7); c.fill(); } } c.restore();
  c.lineWidth = D * (full ? 3 : 1.8); c.strokeStyle = full ? '#fff' : 'rgba(255,255,255,.75)'; if (full) { c.shadowColor = vi > 0.4 ? '#c46aff' : '#8fe0ff'; c.shadowBlur = D * (9 + 4 * Math.sin(T * 4)); } c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = D * 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R * 0.78, 3.5, 4.3); c.stroke(); c.restore();
}
// ---------- input
function steerInput(dt) { dtPlay = dt; let s = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), f = !!(keys[' '] || keys.s || keys.arrowdown || ptr.on), a = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0); if (!a) { if (ptr.on && ptr.touch) a = clamp((ptr.y0 - ptr.y) / 62, -1, 1); else if (ptr.mouse != null) { const m = 1 - ptr.my / innerHeight * 2; a = Math.abs(m) < 0.12 ? 0 : clamp((m - Math.sign(m) * 0.12) * 1.55, -1, 1); } } if (gp.on && Math.abs(gp.y) > 0.15) a = clamp(-gp.y * 1.1, -1, 1); input.aim = a; if (!s) { if (ptr.on && ptr.touch) s = clamp((ptr.x - ptr.x0) / 58, -1, 1); else if (ptr.mouse != null) { const m = (ptr.mouse / innerWidth - 0.5) * 2; s = Math.abs(m) < 0.07 ? 0 : clamp((m - Math.sign(m) * 0.07) * 1.7, -1, 1); } } if (gp.on) { if (Math.abs(gp.x) > 0.12) s = clamp(gp.x * 1.15, -1, 1); f = f || gp.a; } input.steer = s; input.fall = f; }
const gp = { on: false, x: 0, y: 0, a: false, b: {} }; function pad() { const g = navigator.getGamepads?.() || []; let q = null; for (const x of g) if (x && x.connected) q = x; gp.on = !!q; if (!q) return; const B = (i) => !!q.buttons[i]?.pressed, edge = (i) => { const n = B(i), o = gp.b[i]; gp.b[i] = n; return n && !o; }; gp.x = q.axes[0] || 0; gp.y = q.axes[1] || 0; if (B(14)) gp.x = -1; if (B(15)) gp.x = 1; gp.a = B(0) || B(7); const X = edge(2), Y2 = edge(3), LB = edge(4), RB = edge(5); if (mode === 'play' && RB) input.boost = true; if (mode === 'play' && (X || Y2 || LB)) input.dash = Math.sign(gp.x) || (LB ? -1 : 1); const A = edge(0), S = edge(9), L = edge(12), R = edge(13), l = edge(14), r = edge(15), bk = edge(1); if (S) mode === 'play' ? pause() : mode === 'pause' && resume(); else if (screen) { if (L || l) move(-1); if (R || r) move(1); if (A) document.activeElement?.click?.(); if (bk) back(); } }
function move(d) { const b = [...document.querySelectorAll(`#${screen} button, #${screen} input`)]; const i = b.indexOf(document.activeElement); b[(i + d + b.length) % b.length]?.focus(); }
let tap = [0, 0], flick = null; addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (mode === 'play' && [' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); if (e.repeat) return; keys[k] = true; if (mode === 'play' && (k === 'shift' || k === 'e')) input.boost = true; if (['a', 'd', 'arrowleft', 'arrowright'].includes(k)) { ptr.mouse = null; const d = k === 'a' || k === 'arrowleft' ? -1 : 1, t = performance.now(); if (mode === 'play' && tap[0] === d && t - tap[1] < 270) { input.dash = d; tap = [0, 0]; } else tap = [d, t]; }
  if (k === 'escape') { if (mode === 'play') pause(); else back(); } else if (k === 'c' && (mode === 'play' || mode === 'menu') && !e.ctrlKey && !e.metaKey) { setCine(save.set.cine ? 0 : 1); say(save.set.cine ? 'Cinematic on' : 'Cinematic off', 1.2, true); } else if (k === 'p' && (mode === 'play' || mode === 'pause')) openPhoto(); else if (mode === 'menu' && screen === 'menu' && (k === 'arrowleft' || k === 'arrowright')) { pick(ROW[clamp(ROW.indexOf(sel) + (k === 'arrowright' ? 1 : -1), 0, ROW.length - 1)]); } else if (screen && (k === 'arrowdown' || k === 'arrowup') && e.target.type !== 'range') { e.preventDefault(); move(k === 'arrowdown' ? 1 : -1); } });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; ptr.on = false; if (mode === 'play' && !window.__test) pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });
const cv = $('c'), pts = new Map(); cv.addEventListener('pointerdown', (e) => { snd.start(); cv.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (mode === 'play' && e.pointerType === 'mouse' && e.button !== 0) return; if (mode === 'play') { ptr.on = true; ptr.touch = e.pointerType !== 'mouse'; if (ptr.touch) { ptr.id = e.pointerId; ptr.x0 = ptr.x = e.clientX; ptr.y0 = ptr.y = e.clientY; flick = [e.clientX, performance.now()]; } } });
cv.addEventListener('pointermove', (e) => { const o = pts.get(e.pointerId); if (mode === 'photo' && o) { const dx = e.clientX - o[0], dy = e.clientY - o[1]; if (pts.size > 1) { const b = [...pts].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(o[0] - b[0], o[1] - b[1]), d1 = Math.hypot(e.clientX - b[0], e.clientY - b[1]); photo.d = clamp(photo.d * d0 / Math.max(d1, 1), 4, 160); } else { photo.a -= dx * 0.005; photo.b = clamp(photo.b + dy * 0.004, -0.35, 1.4); } o[0] = e.clientX; o[1] = e.clientY; return; } if (o) { o[0] = e.clientX; o[1] = e.clientY; } if (e.pointerType === 'mouse') { ptr.mouse = e.clientX; ptr.my = e.clientY; if (mode === 'play') ptr.on = !!(e.buttons & 1); } else if (e.pointerId === ptr.id) { ptr.x = e.clientX; ptr.y = e.clientY; if (Math.abs(ptr.y - ptr.y0) > 62) ptr.y0 = ptr.y - Math.sign(ptr.y - ptr.y0) * 62; if (flick) { const t = performance.now(); if (t - flick[1] > 130) flick = [e.clientX, t]; else if (Math.abs(e.clientX - flick[0]) > 74) { input.dash = Math.sign(e.clientX - flick[0]); flick = [e.clientX, t + 500]; } } if (Math.abs(ptr.x - ptr.x0) > 58) ptr.x0 = ptr.x - Math.sign(ptr.x - ptr.x0) * 58; } });
const up = (e) => { pts.delete(e.pointerId); if (!pts.size || e.pointerId === ptr.id) ptr.on = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); 
// a second mouse button never sends pointerdown while the first is held, so the boost listens for the button itself
addEventListener('mousedown', (e) => { if (e.button === 2 && mode === 'play') { e.preventDefault(); input.boost = true; } }, true); addEventListener('mouseup', (e) => { if (e.button === 0 && !ptr.touch) ptr.on = false; }, true); addEventListener('contextmenu', (e) => { if (mode === 'play' || e.target === cv) e.preventDefault(); });
oc.addEventListener('pointerdown', (e) => { if (mode !== 'play') return; e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse' || e.button === 0) input.boost = true; });
addEventListener('wheel', (e) => { if (mode === 'photo') photo.d = clamp(photo.d * Math.exp(e.deltaY * 0.0012), 4, 160); }, { passive: true });
// ---------- screens
function pause() { if (endT > 0 || fadeCb || deadT > 0) return; mode = 'pause'; ptr.on = false; $('hud').classList.remove('on'); snd.hush(); show('pause'); }
function resume() { mode = 'play'; show(null); $('hud').classList.add('on'); for (const k in keys) keys[k] = false; cv.focus({ preventScroll: true }); }
function back() { if (screen === 'set' || screen === 'fin' || screen === 'plcs' || screen === 'endl') { show(prev); snd.ev('ui'); } else if (mode === 'photo') closePhoto(); else if (mode === 'pause') resume(); }
function openPhoto() { if (endT > 0) return; photo = { a: 0.55, b: 0.22, d: 19, f: 58, e: 1, hide: false }; mode = 'photo'; $('hud').classList.remove('on'); $('pL').value = 58; $('pE').value = 1; $('bHd').textContent = 'Hide droplet'; $('pTxt').textContent = 'Drag to look around, scroll or pinch to move closer.'; snd.hush(); show('ph'); }
function closePhoto() { mode = 'pause'; show('pause'); }
function photoCam(q) { const o = photo, x = q.x - Math.sin(o.a) * Math.cos(o.b) * o.d, s = q.s - Math.cos(o.a) * Math.cos(o.b) * o.d; const y = Math.max(q.y + 1 + Math.sin(o.b) * o.d, height(x, s) + 1.6); return { x, y, s, tx: q.x, ty: q.y + 1.4, ts: q.s, roll: 0, fov: o.f }; }
let dl = null; const inClaude = !!window.claude?.use; if (inClaude) { $('bSave').hidden = true; window.claude.use('downloads').then((d) => { dl = d; $('bSave').hidden = !d; }).catch(() => {}); }
$('bSave').onclick = () => { fade = 0; frame(0); cv.toBlob(async (b) => { if (!b) return; const n = `stillfall-${WORLDS[world].name.toLowerCase()}.png`; try { if (dl) await dl.save({ filename: n, data: b }); else { const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = n; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); } $('pTxt').textContent = 'Photo saved.'; } catch { $('pTxt').textContent = 'The photo was not saved.'; } }, 'image/png'); };
function drawWorlds() { const e = $('worlds'); e.textContent = ''; ROW.forEach((i) => { const lv = i >= MADE, w = lv ? OWN[i - MADE] : WORLDS[i], b = document.createElement('button'), lock = at(i) > save.far, c = lv ? [] : save.cip[i] || [0, 0, 0]; b.setAttribute('aria-pressed', i === sel); b.setAttribute('aria-disabled', lock); b.setAttribute('aria-label', `${w.name}${lv ? ', a level of its own' : lock ? ', not reached yet' : `, ${c.filter(Boolean).length} of 3 ciphers found`}`); const pc = WORLDS[lv ? w.look : i], pz = (lv && w.sky) || pc.zen; b.innerHTML = `<svg viewBox="0 0 34 30" aria-hidden="true"><defs><linearGradient id="tg${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${pc.hor}"/><stop offset=".45" stop-color="${pc.mid}"/><stop offset="1" stop-color="${pz}"/></linearGradient></defs><path d="M17 2 32 28H2Z"${i === sel ? ` style="fill:url(#tg${i});stroke:#fff"` : ''}/></svg><span>${w.name}</span><span class="dots">${lv ? '<i style="visibility:hidden"></i>' : c.map((y) => `<i class="${y ? 'y' : ''}"></i>`).join('')}</span>`; b.onclick = () => pick(i); e.append(b); }); drawNight(); $('wl').textContent = sel >= MADE ? OWN[sel - MADE].line : at(sel) > save.far ? `${WORLDS[sel].name} is further on. Fly there first.` : WORLDS[sel].line + '.' + (save.wb[sel] ? ` Your fastest is ${clock(save.wb[sel])}.` : ''); $('bGo').disabled = at(sel) > save.far; $('bGo').style.opacity = at(sel) > save.far ? 0.4 : 1; medalMarks(); }
function pick(i) { if (i === sel) return; sel = i; snd.start(); snd.ev('ui', i); drawWorlds(); document.querySelectorAll('#worlds button')[ROW.indexOf(i)].focus({ preventScroll: true }); fadeOut(() => riv ? riv.home(i) : launch(real(i), { auto: true, at: 420 })); }
function drawPlaces() { $('pT').textContent = `${places()} of ${ALL} found. Each world hides three, off the path, under a beam of light.`; const e = $('plc'); e.textContent = ''; ORDER.forEach((i) => { const w = WORLDS[i], h = document.createElement('h3'); h.textContent = w.name; e.append(h); ECHOES[i].forEach(([a, b], n) => { const f = (save.echo[i] || [])[n], d = document.createElement('p'), x = document.createElement('b'); x.textContent = f ? a : 'Not found yet'; d.append(x); if (f) d.append(' ' + b); else d.className = 'no'; e.append(d); }); }); }
$('bPl').onclick = () => { prev = 'menu'; drawPlaces(); show('plcs'); }; $('bBk3').onclick = () => back();
// ---------- medals and shapes. The clock starts where a world starts. The fight with the Warden does not count on the Cinder clock
const skinUI = Droplet({ V, save, store, medals, FINISHES, snd, WORLDS, ORDER, $, redraw: () => medalMarks() });
const feats = new Feats(save, store, medals, () => ({ p, world, mode, auto, drift, run, s0, len: len(), items, cur })); // what the later shapes ask for (feats.js)
function medalTick() { if (mode !== 'play' || !run) return; if (run.mt == null) { const e = $('eMd'); if (e) e.textContent = ''; } if (run.mt == null || p.t < run.mt) { run.ms = p.s; run.wd = 0; } run.mt = p.t; if (world === WARD && (warden.st === 'wake' || warden.st === 'fight' || warden.st === 'beaten' && !warden.done) || world === HUSH && mount.busy) run.wd += DT; }
const fair = () => !auto && !chill && !daily && !drift && run && run.ms != null && run.ms <= s0 + 40;
function medalLeg(w, L) { const ok = fair(), t = L.t - (w === WARD || w === HUSH ? run.wd || 0 : 0); run.ms = p.s - 1; run.wd = 0; if (!ok || !medals.times(w)) return; save.mt ||= {}; if (!save.mt[w] || t < save.mt[w]) { save.mt[w] = +t.toFixed(2); store(); } const r = medals.award(w, t); (run.md ||= []).push([w, t, r.m]); if (r.m) badge(r.m, t); }
function earn(k) { medals.earn(k); feats.won(k); }
// a medal as you pass through the portal: a disc in its color and the time, for a moment. No words
function badge(m, t) { let e = $('mdl'); if (!e) { e = document.createElement('div'); e.id = 'mdl'; e.setAttribute('role', 'status'); e.innerHTML = '<i></i><b></b>'; $('hud').append(e); } e.style.setProperty('--m', MCOL[m]); e.querySelector('b').textContent = mclock(t); e.setAttribute('aria-label', `${MNAME[m]}, ${mclock(t)}`); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(badge.t); badge.t = setTimeout(() => e.classList.remove('on'), 3600); }
// the clock in the corner takes the color of the medal you are still on pace for
function medalHud() { const m = medals.times(world), e = $('score'); if (!m || !fair()) { if (e.dataset.m) { e.dataset.m = ''; e.style.removeProperty('--m'); } return; } const t = p.t - run.t0 - (world === WARD || world === HUSH ? run.wd || 0 : 0), k = t <= m[0] ? 3 : t <= m[1] ? 2 : t <= m[2] ? 1 : 0; if (e.dataset.m !== String(k)) { e.dataset.m = k; if (k) e.style.setProperty('--m', MCOL[k]); else e.style.removeProperty('--m'); } }
// on the start screen: a medal under every world you have one in, and a dot on Droplet when a shape is new
function medalMarks() { const b = document.querySelectorAll('#worlds button'); ROW.forEach((i, j) => { const m = save.md[i] || 0, d = b[j]?.querySelector('.dots'); if (!d || !m) return; const x = document.createElement('i'); x.className = 'md'; x.style.setProperty('--m', MCOL[m]); d.append(x); }); const t = medals.times(sel); if (t && sel < MADE && at(sel) <= save.far) { const m = save.md[sel] || 0; $('wl').textContent += m === 3 ? ' Gold here.' : ` ${MNAME[m + 1]} is ${mclock(t[2 - m])}.`; } $('bFin')?.classList.toggle('nw', medals.fresh().length > 0); }
// the end of the whole fall: what you won on the way
function endMedals() { let e = $('eMd'); if (!e) { e = document.createElement('div'); e.id = 'eMd'; $('eTxt').after(e); } e.textContent = ''; for (const [w, t, m] of run.md || []) { const d = document.createElement('span'); d.innerHTML = `<i class="md" style="--m:${MCOL[m] || 'transparent'}"></i>`; d.append(`${WORLDS[w].name} ${mclock(t)}`); e.append(d); } const nu = medals.fresh(); if (nu.length) { const d = document.createElement('p'); d.textContent = `New shape${nu.length > 1 ? 's' : ''} for the droplet. ${nu.map((k) => FORMS.find((f) => f.id === k).name).join(', ')}`; e.append(d); } }
function drawFins() { $('fTxt').textContent = `${ciphers()} of ${ALL} ciphers found. Three hang above every world. ${save.nights || 0} ${save.nights === 1 ? 'night' : 'nights'} where you did all three things.`; const e = $('fins'), nn = save.nights || 0, n = ciphers(), dr = skinUI.form() === 'drop'; e.textContent = ''; FINISHES.forEach((f, i) => { const b = document.createElement('button'), l = f.day ? nn < f.day : n < f.need; b.setAttribute('aria-pressed', dr && i === save.fin); b.setAttribute('aria-disabled', l); b.innerHTML = `<i style="background:radial-gradient(circle at 38% 32%,#fff,${f.tint} 38%,#14121c 130%)"></i><span>${f.name}</span><small>${l ? (f.day ? `${f.day} ${f.day === 1 ? 'night' : 'nights'}` : `${f.need} ciphers`) : dr && i === save.fin ? 'Flying now' : ''}</small>`; b.onclick = () => { if (l) return; save.fin = i; store(); V.setFinish(i); if (!dr) skinUI.pick('drop'); snd.ev('ui', i); drawFins(); }; e.append(b); }); skinUI.draw(); }
// endless: any worlds you like, in any mix. One on its own just keeps going
const KIND = ['Dunes', 'Calm sea', 'Hills', 'Burnt ridges', 'Snowy mountains', 'Black dunes', 'Plains', 'High mountains', 'Mesas', 'Huge waves', 'The eye'];
function drawEnd() { const L = save.end.w, e = $('eW'); e.textContent = ''; FREE.forEach((i) => { const b = document.createElement('button'), s = document.createElement('span'), t = document.createElement('small'); b.setAttribute('aria-pressed', L.includes(i)); b.style.setProperty('--a', WORLDS[i].sand); b.style.setProperty('--b', WORLDS[i].mid); s.textContent = WORLDS[i].name; t.textContent = KIND[i]; b.append(document.createElement('i'), s, t); b.onclick = () => { save.end.w = L.includes(i) ? L.filter((x) => x !== i) : [...L, i]; store(); snd.start(); snd.ev('ui', at(i)); drawEnd(); $('eW').children[at(i)].focus({ preventScroll: true }); }; e.append(b); });
  const n = L.length; $('eN').textContent = !n || n === FREE.length ? 'All ten worlds, and it never ends.' : n === 1 ? `Only ${WORLDS[L[0]].name}, for as long as you want.` : `${n} worlds, round and round.`; $('eAll').textContent = n ? 'Clear' : 'Pick all'; seg('eM', save.end.mix ? 1 : 0); }
$('eAll').onclick = () => { save.end.w = save.end.w.length ? [] : FREE.slice(); store(); drawEnd(); }; [...$('eM').children].forEach((b, i) => { b.onclick = () => { save.end.mix = i; store(); seg('eM', i); }; });
$('eGo').onclick = () => ready('endl', () => { const L = endList(); begin(save.end.mix ? L[Math.floor(Math.random() * L.length)] : L.includes(sel) ? sel : L[0], { drift: true }); });
// the things you could bring with you are gone for now, so this goes straight in
function ready(from, go) { go(); }
function setCine(i) { save.set.cine = i; store(); document.body.classList.toggle('cine', !!i); seg('sC', i); } $('bBk4').onclick = () => back();
const seg = (id, i) => [...$(id).children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
function openSet() { prev = screen; $('sMus').value = save.set.music; $('sFx').value = save.set.fx; seg('sQ', save.set.q); seg('sM', save.set.sway); seg('sC', save.set.cine ? 1 : 0); seg('sH', save.set.chill ? 1 : 0); show('set'); }
[...$('sC').children].forEach((b, i) => { b.onclick = () => setCine(i); }); [...$('sH').children].forEach((b, i) => { b.onclick = () => { save.set.chill = i; store(); seg('sH', i); }; });
$('sMus').oninput = (e) => { save.set.music = +e.target.value; snd.setVol('music', save.set.music); store(); }; $('sFx').oninput = (e) => { save.set.fx = +e.target.value; snd.setVol('fx', save.set.fx); snd.ev('ui', 3); store(); };
[...$('sQ').children].forEach((b, i) => { b.onclick = () => { save.set.q = i; store(); V.scale = 1; V.shade.set(true); V.setQuality(i); picReset(performance.now()); seg('sQ', i); }; }); [...$('sM').children].forEach((b, i) => { b.onclick = () => { save.set.sway = i; store(); seg('sM', i); }; });
$('sFs').onclick = () => { const d = document; (d.fullscreenElement ? d.exitFullscreen?.() : d.documentElement.requestFullscreen?.())?.catch?.(() => {}); };
$('bGo').onclick = () => { if (at(sel) <= save.far) ready('menu', () => { row = sel >= MADE; const i = sel; begin(real(i)); }); }; $('bDrift').onclick = () => { prev = 'menu'; drawEnd(); show('endl'); }; $('bFin').onclick = () => { prev = 'menu'; drawFins(); show('fin'); }; $('bSet').onclick = $('bSet2').onclick = openSet; $('bBk').onclick = $('bBk2').onclick = back;
$('bRes').onclick = resume; $('pz').onclick = pause; $('bPh').onclick = openPhoto; $('bDn').onclick = closePhoto; $('pL').oninput = (e) => { photo.f = +e.target.value; }; $('pE').oninput = (e) => { photo.e = +e.target.value; }; $('bHd').onclick = () => { photo.hide = !photo.hide; $('bHd').textContent = photo.hide ? 'Show droplet' : 'Hide droplet'; };
$('bRe').onclick = () => begin(world, { drift, daily: !!daily }); $('bDay').onclick = () => begin(today().w, { daily: true }); $('bLv').onclick = $('bLv3').onclick = () => { if (world === MADE) { row ? toMenu() : leave(); return; } sel = world === SOUL ? WARD : world === DEEP ? 1 : at(world) <= save.far ? world : ORDER[save.far]; toMenu(); }; $('bAgain').onclick = () => world === MADE ? begin(MADE) : daily ? begin(world, { daily: true }) : begin(ORDER[0]);
const barCss = () => document.body.style.setProperty('--bar', bars(innerWidth / innerHeight) * 100 + 'vh'); barCss(); addEventListener('resize', () => { V.resize(); barCss(); }); V.onFlash = (d, x, s) => { if (!auto) snd.ev('flash', { d, soft: soft() < 1 }); if (V.U.uWet.value.x < 0.5) V.burst(x, height(x, s) + 1, s, 24, 40, V.U.uFlashC.value.clone().multiplyScalar(0.8), 0, 2.2, 0.9, 0, 40); if (mode === 'play') shake = Math.max(shake, clamp(0.8 - d / 900, 0, 0.6)); };
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('boot').classList.remove('off'); $('bootT').textContent = 'The graphics stopped. Reload the page to fly on.'; });
// ---------- the level maker
const maker = Maker({ V, say, show, all: () => items, wake: () => snd.start(), ui: (n) => snd.ev('ui', n), s0: () => s0, busy: () => mode === 'play',
  stage() { show(null); V.remake(); launch(MADE, { auto: true }); V.setHurt(0, true); V.setSky(null); boss.on = false; mode = 'make'; snd.hush(); V.hatch(V.cast(MADE)); fadeTo = 0; },
  items() { items = build(WORLDS[MADE], s0, seed(MADE), false); cur = { i: 0 }; }, land() { amps(MADE, MADE, s0); V.fresh(); }, look() { V.remake(); V.setWorld(MADE); boss.on = false; },
  play(at, x) { row = false; V.remake(); V.hatch(V.cast(MADE)); begin(MADE, at ? { at, x } : {}); }, menu(quiet) { mode = 'menu'; riv?.relay(); if (world === MADE) { riv ? riv.home(sel) : launch(real(sel), { auto: true, at: 420 }); drawWorlds(); } if (!quiet) show('menu'); } });
$('bMk').onclick = () => { snd.start(); maker.list(); };
// ---------- the river of time: the start screen is a place you fly through, with a gate into every world. See river.js
// If it can not start, or stops working, everything above still makes the old start screen
let riv = null; try { riv = River({ V, snd, input, keys, save, store, $, touch, launch: (i, o) => launch(i, o), snap() { ps = { ...p }; snapCam(); }, locked: (i) => i === SOUL ? !save.soul : i === DEEP ? save.far < at(1) : at(i) > save.far, redraw: () => drawWorlds(), kick(r, k) { rad = Math.max(rad, r); shake = Math.max(shake, k); },
  get p() { return p; }, get mode() { return mode; }, get screen() { return screen; }, get world() { return world; }, get s0() { return s0; }, get fading() { return !!fadeCb; }, get auto() { return auto; }, set auto(v) { auto = v; },
  select(i) { if (i === SOUL) i = WARD; if (i === DEEP) i = 1; if (i === sel || document.activeElement?.closest?.('#worlds')) return; sel = i; drawWorlds(); },
  enter(e, c) { row = e.i == null || e.i >= MADE && e.i !== SOUL && e.i !== DEEP; if (e.mine) { applyL(e.mine); V.remake(); V.hatch(V.cast(MADE)); begin(MADE); } else { sel = e.i === SOUL ? WARD : e.i === DEEP ? 1 : e.i; begin(e.i === SOUL || e.i === DEEP ? e.i : real(e.i)); } fadeC.copy(c); rad = Math.max(rad, 1.6); shake = Math.max(shake, 0.5); },
  fallback() { riv = null; if (mode === 'menu') { launch(real(sel), { auto: true, at: 420 }); drawWorlds(); } } }); } catch (e) { console.error(e); riv = null; }
// ---------- go
if (matchMedia('(prefers-reduced-motion:reduce)').matches && !localStorageHas()) save.set.sway = 0; function localStorageHas() { try { return !!localStorage.getItem(KEY); } catch { return false; } }
V.shade.phone = touch; if (new URLSearchParams(location.search).get('sh') === '0') { V.shade.never = true; V.shade.set(false); } // ?sh=0 leaves the cast shadows out, to see what they cost
V.setQuality(save.set.q); V.setFinish(save.fin); V.skin.set(skinUI.form()); setCine(save.set.cine ? 1 : 0); sel = ORDER[clamp(save.far, 0, NW - 1)]; riv ? riv.home(sel) : launch(sel, { auto: true, at: 420 }); drawWorlds(); show('menu'); fade = 1; fadeTo = 0; fadeC.set(0.003, 0.003, 0.005);
V.deep.kick = (r, k) => { rad = Math.max(rad, r * save.set.sway); shake = Math.max(shake, k); }; // a hard moment out in space shakes the view (space.js)
V.deep.ev = (k, d) => { if (!auto) snd.ev(k, d); }; V.deep.snd = snd; // the deep's own sounds play through the same speakers (deepsnd.js)
{ const f = V.deep.ev; V.deep.ev = (k, d) => k.startsWith('wt_') ? (!auto && snd.wrap('w_' + k, d, () => wsound(snd, k, d))) : f(k, d); } // what lives in the water has its own (watersnd.js)
V.alive.ev = (k, d) => {
  if (!auto) snd.near(k, d); if (k === 'impact') shake = Math.max(shake, clamp(1.1 - d.d / 330, 0, 1) * (chill ? 0.3 : 1));
  else if (k === 'devil') { p.vy = Math.max(p.vy, 0) + (chill ? 24 : 34); p.water = Math.min(1, p.water + 0.25); shake = Math.max(shake, 0.6); cam.dv = 10 * save.set.sway; if (mode === 'play') say('Up you go', 0.9); }
};
{ const m = +new URLSearchParams(location.search).get('mp'); if (m > 0) { V.mp = m * 1e6; V.resize(); } } // ?mp=8.3 draws that many million pixels, for testing how fast a machine is
window.__sf = { maker, V, frame, get s() { return { mode, screen, world, p, items, cur, s0, endT, run, cam, drift, beam, low, hard, nxt, endT, cine, chill, slow }; }, boss, begin, launch, ev, set auto(v) { auto = v; }, input, keys, save, portal, hud };
window.__sf.snd = snd; // for the sound tests
Object.defineProperty(window.__sf, 'riv', { get: () => riv });
V.render({ pr: 0, p, items, cur: 0, cam, open: true, next: 1, fade: 1, fadeC }, 0); V.warm(); await Promise.race([V.hatch(V.cast(riv ? RIVER : sel)), new Promise((y) => setTimeout(y, 6000))]); V.hatch(ORDER.flatMap((i) => V.cast(i))); last = performance.now(); $('boot').classList.add('off'); maker.hash(); if (!window.__test) requestAnimationFrame((t) => { last = t; requestAnimationFrame(loop); });
// ?see=warden shows the warden of Cinder on his own, with a button for each thing he does. It is in no menu
if (new URLSearchParams(location.search).get('see') === 'warden') { riv = null; warden.see = true; launch(WARD, { auto: true, at: long(WORLDS[WARD]) - 1500 }); show(null); seeUI(warden, window.__sf, () => snd.start()); }
if (new URLSearchParams(location.search).get('see') === 'cyclops') { riv = null; launch(+(new URLSearchParams(location.search).get('w') || 1), { auto: true, at: +(new URLSearchParams(location.search).get('at') || 600) }); show(null); import('./cyclops.js').then((m) => m.seeCyclops(V, window.__sf, { height })); } // ?see=cyclops (and &w= for another world): the soul stage's giant walking on its own, cyclops.js
window.__sf.warden = warden; window.__sf.bud = bud; window.__sf.mount = mount; window.__sf.soul = soul; Object.assign(window.__sf, { medals, earn, skinUI, drawFins });
window.__sf.feats = feats; // for the tests of what the later shapes ask for
window.__sf.wt = wt; // the wings against the ground (wingtouch.js), for the tests
