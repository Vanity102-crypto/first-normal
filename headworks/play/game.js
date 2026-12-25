/* Headworks: rules, player, hunches, panels. */
const Game = (() => {
  const T = THREE, W = World, $ = id => document.getElementById(id), PER = LV.per, PH = PER / 4, PI = Math.PI, KEY = 'headworks-1' + ['', '-messy', '-hoard'][LV.l], KN = 5, num = n => n.toLocaleString('en-US');
  const PHASE = ['caught {n}\'s eye', 'keeps coming back', 'goes looking for more', 'is part of {n} now'];
  /* everybody's head is a mess in their own way */
  const HEAD = {
    '': { n: 'Dell', t: 'Nobody special yet. A good place to start.', ages: [4, 7, 10, 14, 18, 24, 31, 40] },
    kid: { n: 'Milo', t: 'He is six. It sneezes twice as much and you run everywhere.', ages: [1, 2, 3, 4, 5, 6, 6, 6], feet: 1.4, sn: .5, drop: .1 },
    gran: { n: 'Odette', t: 'She keeps taking things back off the shelves to look at them.', ages: [58, 62, 66, 70, 74, 77, 79, 81], back: 13 },
    night: { n: 'Ines', t: 'She works nights. The lamps are off.', ages: [19, 22, 26, 31, 36, 41, 46, 52], dark: 1 },
    dog: { n: 'Baxter', t: 'He is a dog. Everything runs. He sends two helpers.', ages: [0, 1, 2, 3, 4, 5, 6, 7], shy: 4, crew: 2 }
  }, HK = Object.keys(HEAD), hd = () => HEAD[S.who || ''] || HEAD[''], seen = () => { try { return JSON.parse(localStorage['headworks-heads'] || '[]'); } catch (e) { return []; } };
  const UP = {
    pockets: { name: 'Bigger armful', what: 'Carry more at once', vals: [6, 10, 16, 24, 34, 48, 66], cost: [14, 50, 130, 270, 460, 700], say: v => v + ' things' },
    arms: { name: 'Longer arms', what: 'Reach farther, work faster', vals: [2.6, 3.4, 4.4, 5.6], cost: [24, 110, 300], say: v => v + ' m reach' },
    feet: { name: 'Quicker feet', what: 'Cross the floor sooner', vals: [5.2, 6.6, 8.2, 10], cost: [28, 110, 280], say: v => v + ' m a second' },
    patience: { name: 'Patience', what: 'Open questions grow bigger before they stall', vals: [12, 24, 45], cost: [50, 190], say: v => 'up to ' + v },
    nose: { name: 'Nose for questions', what: 'See where wrapped questions are hiding', vals: [0, 1], cost: [35], say: v => v ? 'marked' : 'hidden' },
    hunches: { name: 'Hire a hunch', what: 'A small helper that fetches anything loose', vals: [0, 1, 2, 3, 4, 5, 6, 7, 8], cost: [45, 110, 210, 340, 500, 680, 880, 1100], say: v => v + ' hired' },
    legs: { name: 'Stronger hunches', what: 'Every hunch carries more and walks faster', vals: [1, 2, 4, 7], cost: [95, 320, 760], say: v => v + ' each' },
    broom: { name: 'A broom', what: 'Picking one up brings its neighbors along', vals: [1, 3, 6, 10], cost: [120, 380, 820], say: v => v + ' at once' }
  };
  Object.values(UP).forEach(u => u.cost = u.cost.map(c => Math.round(c * LV.pay / 2) * 2));
  const fresh = () => ({ name: 'Dell', who: '', cur: 0, up: { pockets: 0, arms: 0, feet: 0, patience: 0, nose: 0, hunches: 0, legs: 0, broom: 0 }, open: [0, 1], done: [], shelf: SECTIONS.map(() => ''), t: 0, end: 0, asked: 0 });
  let S = fresh(), items = [], hunches = [], mode = 'title', time = 0, muted = false;
  const val = k => UP[k].vals[S.up[k]], fill = (s, o = {}) => s.replace(/\{n\}/g, o.n || S.name);
  const me = { p: new T.Vector3(0, 0, -15), yaw: PI, pitch: .12, bob: 0, v: new T.Vector3() };
  const inp = { f: 0, s: 0, act: false }, heat = { v: 0, s: -1, wild: false, n: 0 };
  let carry = [], ask = null, pot = 0, grabT = 0, putT = 0, cut = null, focus = null, near = -1, last = null, noT = 0;

  /* ---- instanced things ---- */
  const kinds = [], M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), V2 = new T.Vector3(), SC = new T.Vector3();
  const inst = (g, m, n) => { const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; o.instanceMatrix.setUsage(T.DynamicDrawUsage); W.scene.add(o); return o; };
  const ghostMat = W.mat({ grey: 0, tint: '#3d2a20', mix: .93 });
  const KC = Array(KN).fill(0); for (let i = 0; i < PER; i++) KC[W.kindOf(i)]++;
  const peg = LV.l > 1 ? new T.BoxGeometry(.34, .03, .2) : null;
  SECTIONS.forEach((s, si) => s.kinds.forEach((k, ki) => { kinds.push({ mesh: inst(Kit.get(k), W.COL, KC[ki]), n: 0 }); const g = inst(peg || Kit.get(k), ghostMat, KC[ki]); kinds.at(-1).ghost = g; kinds.at(-1).si = si; let n = 0; for (let i = 0; i < PER; i++) if (W.kindOf(i) === ki) { V.copy(W.stations[si].slot(i)); { const o = W.stations[si].g.position, l = Math.hypot(o.x, o.z); V.x += o.x / l * .06; V.z += o.z / l * .06; } E.set(0, W.stations[si].rot, 0); (kinds.at(-1).gm ||= {})[i] = [n, M.compose(V, Q.setFromEuler(E), SC.set(LV.s * .96, LV.s * .96, LV.s * .2)).clone()]; g.setMatrixAt(n++, M); } }));
  const parcels = inst(Kit.get('parcel'), W.COL, 22), blobs = inst(new T.CircleGeometry(.36, 9).rotateX(-PI / 2), W.mat({ plain: 1, grey: 1, tint: '#5e4028' , mix: 1 }), SECTIONS.length * PER + 14);
  const flecks = inst(new T.BoxGeometry(.09, .09, .02), W.mat({ plain: 1, grey: 0, tint: '#f3c65a', glow: 1 }), 70), fl = [...Array(70)].map(() => ({ t: 9, p: new T.Vector3(), v: new T.Vector3() })); let fi = 0;
  const burst = (p, n) => { for (let i = 0; i < n; i++) { const f = fl[fi++ % 70]; f.t = 0; f.p.copy(p); f.v.set((Math.random() - .5) * 4, 1 + Math.random() * 3, (Math.random() - .5) * 4); } };
  const tray = new T.Group(); W.cam.add(tray); W.add(Kit.merge([[new T.BoxGeometry(.6, .035, .46), '#8f6a42'], [new T.BoxGeometry(.62, .08, .03), '#5a3f2b', [0, .02, .23]], [new T.BoxGeometry(.62, .08, .03), '#5a3f2b', [0, .02, -.23]], [new T.SphereGeometry(.07, 8, 6), '#b87c55', [-.32, .02, .08]], [new T.SphereGeometry(.07, 8, 6), '#b87c55', [.32, .02, .08]]], .008), W.COL, tray);

  function build() { // make every item for the current save
    items = []; kinds.forEach(k => k.n = 0); let pq = 0;
    SECTIONS.forEach((s, si) => { const st = W.stations[si]; for (let i = 0; i < PER; i++) { const ki = W.kindOf(i), q = [11, 40, 61].map(v => Math.floor(v * PER / 72)).indexOf(i), on = S.shelf[si][i] === '1'; items.push({ si, slot: i, kd: kinds[si * KN + ki], ix: kinds[si * KN + ki].n++, shy: (hd().shy || LV.shy) && q < 0 && (i * 7 + si * 3) % (hd().shy || LV.shy) === 0, run: 0, rst: 0, z: 0, q, px: q >= 0 ? pq++ : -1, st: on ? 'shelf' : 'off', wrapped: q >= 0 && !on, p: on ? st.slot(i) : new T.Vector3(), ry: st.rot, rx: 0, s: 1, from: new T.Vector3(), to: new T.Vector3(), t: 0, dur: 1, arc: 1, delay: 0, hot: 0 }); } });
    S.open.forEach(si => spill(si, true));
  }
  const loose = si => items.filter(i => i.si === si && i.st !== 'shelf');
  const count = si => { let n = 0; for (const i of items) if (i.si === si && i.st === 'shelf') n++; return n; };
  function rest(x, z, self) { let y = 0; for (const o of items) { if (o === self || !(o.st === 'loose' || (o.st === 'fly' && o.then === 'loose'))) continue; const q = o.st === 'fly' ? o.to : o.p, d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < .13 && q.y + .3 > y && q.y < 1.5) y = q.y + .3; } return y; }
  function spot() { for (let k = 0; k < 40; k++) { const th = Math.random() * 2 * PI, r = 5 + Math.random() * (W.R(th) - 12); V.copy(W.at(th, r)); if (Math.hypot(V.x, V.z) > 5) return [V.x, V.z]; } return [0, 10]; }
  function spill(si, quick) {
    const HN = 5 + LV.l * 4, heaps = [...Array(HN)].map(spot), side = SECTIONS[si].at < 0 ? -1 : 1; let d = 0;
    for (const it of loose(si)) { if (it.st !== 'off') continue; let x, z, tries = 0; do { const h = heaps[Math.floor(Math.random() * HN)], a = Math.random() * 6.28, r = Math.random() < .25 ? 2 + Math.random() * 4 : Math.random() * 1.5; x = h[0] + Math.cos(a) * r; z = h[1] + Math.sin(a) * r; } while ((Math.hypot(x, z) < 4.8 || Math.hypot(x, z) > W.R(Math.atan2(x, -z)) - 5.6) && tries++ < 30);
      if (tries >= 30) [x, z] = spot(); it.to.set(x, rest(x, z, it), z); it.then = 'loose';
      if (quick) { it.p.copy(it.to); it.st = 'loose'; it.ry = Math.random() * 6; it.rx = 0; } else { it.from.set(side * 18.6, 8.9, (Math.random() - .5) * 1.4); it.p.copy(it.from); it.st = 'fly'; it.t = 0; it.delay = d += 3.6 / PER; it.dur = .9 + Math.random() * .5; it.arc = 1.5; it.ry = Math.random() * 6; } }
  }
  const fly = (it, to, dur, arc, then) => { it.z = 0; it.from.copy(it.p); it.to.copy(to); it.t = 0; it.delay = 0; it.dur = dur; it.arc = arc; it.st = 'fly'; it.then = then; };
  function settle(p) { for (const o of items) if (o.st === 'loose' && o.p.y > .05 && (o.p.x - p.x) ** 2 + (o.p.z - p.z) ** 2 < .3) { const y = rest(o.p.x, o.p.z, o); if (y < o.p.y - .05) { V2.set(o.p.x, y, o.p.z); fly(o, V2, .25, 0, 'loose'); } } }

  /* ---- hunches: they go and get things ---- */
  const hg = { b: [], l: null };
  function makeHunch(si) {
    const col = si < 0 ? '#e4dac6' : SECTIONS[si].col, g = new T.Group(); W.scene.add(g);
    W.add(Kit.merge([[new T.SphereGeometry(.34, 11, 8), col, [0, .62, 0], [.35, 0, 0], [.95, 1.25, 1]], [new T.SphereGeometry(.13, 9, 7), '#f6eedd', [0, .78, .3]], [new T.SphereGeometry(.06, 7, 5), '#2a1a1c', [0, .78, .42]], [new T.ConeGeometry(.05, .22, 5), '#2a1a1c', [.02, 1.13, -.12], [-.4, 0, .2]]], .03), W.COL, g);
    const legs = [-1, 1].map(s => { const l = W.add(Kit.merge([[new T.CylinderGeometry(.045, .045, .3, 5), '#2a1a1c', [0, -.13, 0]], [new T.BoxGeometry(.13, .06, .22), '#2a1a1c', [0, -.28, .05]]], .01), W.COL, g); l.position.set(s * .15, .32, 0); return l; });
    const a = si < 0 ? Math.random() * 6.28 : SECTIONS[si].at * PI / 180, p = W.at(a, si < 0 ? 6 : W.stations[si].r - 3); g.position.copy(p); hunches.push({ si, g, legs, p: g.position, got: [], goal: null, w: Math.random() * 6, wait: 0 });
  }
  const crew = () => { hunches.forEach(h => { h.got.forEach(i => { i.st = 'off'; }); W.scene.remove(h.g); }); hunches = []; SECTIONS.forEach((s, i) => count(i) >= PH * 3 && makeHunch(i)); for (let i = 0; i < S.up.hunches; i++) makeHunch(-1); };
  function hunchStep(h, dt) {
    const pack = val('legs'), sp = 2 + S.up.legs * 1.1; h.wait -= dt; let to = null;
    if (h.wait > 0) { h.legs.forEach(l => l.rotation.x = 0); return; }
    const full = h.got.length >= pack;
    if (!full && (!h.goal || h.goal.st !== 'loose')) { h.goal = null; let best = 1e9; const want = h.got.length ? h.got[0].si : h.si; for (const i of items) { if (i.st !== 'loose' || i.wrapped || i.claim && i.claim !== h || (want >= 0 && i.si !== want)) continue; const d = i.p.distanceToSquared(h.p) - i.p.y * 6; if (d < best) { best = d; h.goal = i; } } if (h.goal) h.goal.claim = h; }
    if (h.goal && !full) to = h.goal.p; else if (h.got.length) to = W.stations[h.got[0].si].front; else { h.wait = 1; h.g.rotation.y += .6; return; }
    V.subVectors(to, h.p).setY(0); const d = V.length();
    if (d < .5 || (h.goal == null || full) && d < .9) { if (h.goal && !full) { const it = h.goal; h.goal = null; it.st = 'held'; it.claim = null; h.got.push(it); settle(it.p); h.wait = .12; } else { const it = h.got.pop(); shelve(it, false); h.wait = .16; } return; }
    V.normalize(); const r = Math.hypot(h.p.x, h.p.z); if (r < 5.6 && V.x * h.p.x + V.z * h.p.z < 0) { const s = Math.sign(h.p.x * V.z - h.p.z * V.x) || 1; V.set(-h.p.z * s, 0, h.p.x * s).normalize().addScaledVector(h.p, r < 4.6 ? .25 : 0).normalize(); }
    h.p.addScaledVector(V, sp * dt); h.w += dt * sp * 3.4; h.g.rotation.y = Math.atan2(V.x, V.z); h.p.y = Math.abs(Math.sin(h.w)) * .07; h.legs.forEach((l, i) => l.rotation.x = Math.sin(h.w + i * PI) * .7);
  }

  /* ---- picking up and putting away ---- */
  const dirV = new T.Vector3();
  function aim() {
    W.cam.getWorldDirection(dirV); focus = null; near = -1; const reach = val('arms'), fx = dirV.x, fz = dirV.z, fl = Math.hypot(fx, fz) || 1; let best = 1e9;
    for (let i = 0; i < 7; i++) if (S.open.includes(i)) { const f = W.stations[i], dx = f.g.position.x - me.p.x, dz = f.g.position.z - me.p.z, d = Math.hypot(dx, dz); if (d < 5.6 + reach * .35 && (dx * fx + dz * fz) / d / fl > .45) near = i; }
    const full = carry.length >= val('pockets');
    for (const i of items) { if (i.st !== 'loose') continue; const dx = i.p.x - me.p.x, dz = i.p.z - me.p.z, d = Math.hypot(dx, dz); if (d > reach) continue; const c = d < .5 ? 1 : (dx * fx + dz * fz) / d / fl; if (c < .35) continue; if (i.wrapped ? ask : full) continue; V.set(i.p.x - W.cam.position.x, i.p.y + .2 - W.cam.position.y, i.p.z - W.cam.position.z).normalize(); const sc = (1 - V.dot(dirV)) * 5 + d * .25; if (sc < best) { best = sc; focus = i; } }
  }
  const holding = si => carry.some(i => i.si === si) || (ask && ask.si === si);
  function act(dt) {
    grabT -= dt; putT -= dt; noT -= dt; const pace = [.2, .13, .085, .05][S.up.arms];
    if (last && last.st === 'carry' && Math.hypot(me.p.x, me.p.z) < 6.2 && inp.act) return finale();
    if (!inp.act) return;
    if (last && last.st === 'loose' && last.p.distanceTo(me.p) < 4) { last.st = 'carry'; Sound.grab(); toast('A new question', '"What else is there?"', 'Nobody has a shelf for this one. Take it to ' + S.name + '.'); return; }
    if (near >= 0 && holding(near)) {
      if (putT > 0) return; putT = pace; 
      if (ask && ask.si === near) { const it = ask, pay = pot, s = SECTIONS[near]; ask = null; it.wrapped = false; it.p.copy(tray.getWorldPosition(V)); shelve(it, true); S.cur += pay; S.asked++; pot = 0; Sound.buy(); toast(pay ? '+' + pay + ' for finding out' : 'Now you know', s.qa[it.q][0], s.qa[it.q][1], 7); burst(it.to, 16); return; }
      const k = carry.findLastIndex(i => i.si === near), it = carry.splice(k, 1)[0]; shelve(it, true); return;
    }
    if (focus) { if (grabT > 0) return; grabT = pace; const it = focus; it.claim = null; if (it.wrapped) { ask = it; it.st = 'ask'; pot = 0; Sound.grab(); questionCard(); } else { const take = o => { o.st = 'carry'; o.claim = null; o.lag = 0; o.from.copy(o.p); carry.push(o); settle(o.p); }, at = it.p.clone(); take(it); Sound.grab(); const more = Math.min(val('broom') - 1, val('pockets') - carry.length); if (more > 0) items.filter(o => o.st === 'loose' && !o.wrapped && o.si === it.si && o.p.distanceToSquared(at) < 5).sort((a, b) => a.p.distanceToSquared(at) - b.p.distanceToSquared(at)).slice(0, more).forEach(take); } settle(it.p); focus = null; aim(); return; }
    if (near >= 0 && (ask || carry.length) && noT <= 0) { noT = 1.6; Sound.no(); hint(ask && !carry.length ? 'That question is not about ' + SECTIONS[near].name.toLowerCase() + '.' : 'Nothing you are holding goes here.'); }
    else if (carry.length >= val('pockets') && noT <= 0) { noT = 2; Sound.no(); hint('Arms full. The arrows at bottom left point to the shelves.'); }
  }
  function shelve(it, mine) {
    const st = W.stations[it.si], before = count(it.si); fly(it, st.slot(it.slot), mine ? .32 : .4, .5, 'shelf'); it.ry = st.rot; it.rx = 0; it.mine = mine;
    if (mine) {
      const s = it.si; if (heat.s !== s) { heat.v *= .35; heat.s = s; if (heat.wild) calmDown(); } heat.v = Math.min(1, heat.v + .042);
      const pay = heat.wild ? 3 : 1 + (heat.v > .75 ? 1 : 0); const gain = it.paid ? 0 : pay; S.cur += gain; it.paid = true; if (ask && it !== ask) pot = Math.min(val('patience'), pot + 2);
      if (heat.v >= 1 && !heat.wild && S.open.some(o => o !== s && !S.done.includes(o) && count(o) > 4)) { heat.wild = true; heat.n = 0; toast(SECTIONS[s].name + ' is all ' + S.name + ' can think about', 'Triple curiosity, but it is shaking the other shelves.', 'Put something else away to calm down.', 5); }
      if (heat.wild && ++heat.n % 4 === 0) { const c = items.filter(i => i.st === 'shelf' && i.si !== s && !S.done.includes(i.si)); if (c.length) { const o = c[Math.floor(Math.random() * c.length)], f = W.stations[o.si].front; o.paid = true; V2.set(f.x + (Math.random() - .5) * 5, 0, f.z + (Math.random() - .5) * 3); V2.multiplyScalar(.93); V2.y = rest(V2.x, V2.z, o); fly(o, V2, .7, 1, 'loose'); Sound.no(); } }
    } else if (!it.paid) { S.cur += 1; it.paid = true; }
  }
  const calmDown = () => { heat.wild = false; };
  /* it sneezes. the shelf you are standing at stays up */
  let sn = 70, warn = 0, shake = 0;
  function sneezeStep(dt) {
    shake = Math.max(0, shake - dt * 1.6); if (!LV.drop && !hd().drop) return;
    if (warn > 0) { shake = Math.max(shake, .25 * (1 - warn / 4.5)); if ((warn -= dt) <= 0) sneeze(); return; }
    if ((sn -= dt) > 0) return; const up = items.reduce((n, i) => n + (i.st === 'shelf' && !S.done.includes(i.si)), 0); if (up < 30) { sn = 20; return; }
    warn = 4.5; toast('Ah. Ahh.', 'It is about to sneeze.', 'Stand at a shelf and that one stays up.', 4.4); Sound.no();
  }
  function sneeze() {
    sn = (80 + Math.random() * 45 - LV.l * 12) * (hd().sn || 1); shake = 1.5; Sound.big(); let n = 0;
    for (const si of S.open) { if (S.done.includes(si) || si === near) continue; const c = items.filter(i => i.st === 'shelf' && i.si === si), k = Math.min(10 + LV.l * 8, Math.round(c.length * (LV.drop || hd().drop))); for (let j = 0; j < k; j++) { const o = c.splice(Math.floor(Math.random() * c.length), 1)[0], f = W.stations[si].front; o.paid = true; V2.set(f.x + (Math.random() - .5) * 8, 0, f.z + (Math.random() - .5) * 8).multiplyScalar(.6 + Math.random() * .34); if (V2.length() < 5) V2.setLength(5.4); V2.y = rest(V2.x, V2.z, o); fly(o, V2, .8 + Math.random() * .6, 2.4, 'loose'); n++; } }
    hint(n ? 'Achoo. ' + n + ' things came down.' : 'Achoo. Nothing fell. Good.', 4); save();
  }
  /* she only wants to look at it for a minute */
  let bk = 20;
  function backStep(dt) {
    const h = hd().back; if (!h || (bk -= dt) > 0) return; bk = h * (.7 + Math.random() * .7);
    const c = items.filter(i => i.st === 'shelf' && !S.done.includes(i.si) && i.si !== near); if (c.length < 8) return;
    const o = c[Math.floor(Math.random() * c.length)], f = W.stations[o.si].front; o.paid = true; V2.set(f.x * .72 + (Math.random() - .5) * 4, 0, f.z * .72 + (Math.random() - .5) * 4); if (V2.length() < 5) V2.setLength(5.4); V2.y = rest(V2.x, V2.z, o); fly(o, V2, 1.1, 1.6, 'loose');
    if (!S.bk) { S.bk = 1; hint(S.name + ' took one back down to look at it.', 4); }
  }
  function shyStep(dt) {
    if (!LV.shy && !hd().shy) return; for (const i of items) { if (!i.shy || i.st !== 'loose') continue; i.rst -= dt; const dx = i.p.x - me.p.x, dz = i.p.z - me.p.z, d = Math.hypot(dx, dz);
      if (i.run <= 0) { if (i.rst <= 0 && d < 2.9 && d > .4 && !(focus === i && inp.act)) { i.run = .9 + Math.random() * .5; i.rst = 4.5; i.dir = Math.atan2(dx, dz) + (Math.random() - .5); settle(i.p); if (!S.shy) { S.shy = 1; hint('That one does not want to go. It gets tired.', 4); } } else continue; }
      i.run -= dt; i.z = 0; const r = Math.hypot(i.p.x, i.p.z); if (r < 5.4 || r > W.R(Math.atan2(i.p.x, -i.p.z)) - 5.6) i.dir += dt * 9; i.p.x += Math.sin(i.dir) * 4.4 * dt; i.p.z += Math.cos(i.dir) * 4.4 * dt; i.p.y = i.run > 0 ? Math.abs(Math.sin(i.run * 16)) * .28 : 0; i.ry = i.dir; i.rx = i.run > 0 ? Math.sin(i.run * 32) * .25 : 0; }
  }
  function landed(it) {
    const si = it.si, n = count(si), st = W.stations[si]; Sound.place(n); burst(it.p, it.mine ? 4 : 1); st.g.position.y = -.03;
    if (S.done.includes(si)) return; const ph = n / PH;
    if (Number.isInteger(ph) && ph > (S['ph' + si] || 0)) {
      S['ph' + si] = ph; const bonus = [0, 8, 14, 22, 40][ph]; S.cur += bonus;
      if (ph === 3) makeHunch(si);
      if (ph < 4) { toast(SECTIONS[si].name + ' ' + fill(PHASE[ph - 1]), '+' + bonus + ' curiosity', ph === 3 ? 'It grew legs. This hunch fetches its own things now.' : ph === 2 ? 'One more push and it will start working by itself.' : 'Keep feeding it.', 4.5); Sound.buy(); } else complete(si);
    }
    save();
  }
  function complete(si) {
    S.done.push(si); heat.v = 0; calmDown(); save(); if (mode === 'cut') return; if (mode === 'card' || mode === 'enter') { late = true; return; } if (mode === 'shop') closeShop(); show(si);
  }
  let late = false;
  function show(si) {
    Sound.big(); mode = 'cut'; cut = { t: 0, si, from: W.cam.position.clone(), fq: W.cam.quaternion.clone() }; inp.act = false; joy(); save();
  }
  function grown() {
    const si = S.done.at(-1), n = S.done.length, tier = n < 3 ? 0 : n < 5 ? 1 : 2, closed = SECTIONS.map((_, i) => i).filter(i => !S.open.includes(i));
    const pick = closed.sort((a, b) => ((a * 5 + n * 3) % 7) - ((b * 5 + n * 3) % 7)).slice(0, 2);
    let h = '<h2>' + esc(S.name) + ', ' + hd().ages[n] + '</h2><p class="big">' + esc(fill(SECTIONS[si].life[tier])) + '</p>';
    if (pick.length) h += '<p>' + (pick.length > 1 ? 'Two things catch ' + esc(S.name) + '\'s eye. Which one first?' : 'One more thing catches ' + esc(S.name) + '\'s eye.') + '</p><div class="pick">' + pick.map(i => '<button data-open="' + i + '" style="--c:' + SECTIONS[i].col + '"><b>' + SECTIONS[i].name + '</b><span>' + SECTIONS[i].hook + '</span></button>').join('') + '</div>';
    else h += '<div class="pick one"><button data-go style="--c:#5a3524"><b>Back to work</b><span>' + (n < 7 ? (7 - n) + ' to go.' : 'The floor is clear. Almost.') + '</span></button></div>';
    card(h); mode = 'card';
  }
  function resume() { hideCard(); mode = 'play'; if (late) { late = false; return show(S.done.at(-1)); } if (S.done.length === 7 && !S.end) dropLast(); save(); }

  /* ---- the last one ---- */
  function dropLast() { const m = W.add(Kit.get('parcel'), W.COL); m.scale.setScalar(1.5); last = { m, st: 'loose', p: new T.Vector3(0, 13, -9), v: 0 }; hint('The floor is clear. Then something falls from the ceiling.', 6); }
  function finale() {
    last.st = 'given'; S.end = 1; save(); try { const z = seen(); if (!z.includes(S.who || '')) { z.push(S.who || ''); localStorage['headworks-heads'] = JSON.stringify(z); } } catch (e) { } mode = 'end'; joy(); document.exitPointerLock?.(); Sound.big(); cut = { t: 0, end: 1 };
    const o = S.done, f = i => SECTIONS[o[i]], mins = Math.max(1, Math.round(S.t / 60));
    cut.go = () => card('<h2>' + esc(S.name) + ', ' + hd().ages[7] + '</h2><p class="big">' + esc(S.name) + ' ' + esc(f(0).work) + ', ' + esc(f(1).eve) + ', and ' + esc(f(6).late) + '.</p><p>' + f(0).name + ' came first, so it went the deepest. A different order makes a different person.</p><p>' + num(PER * 7) + ' things put away in ' + mins + ' minutes. ' + S.asked + ' of 21 questions answered. One still open.</p><div class="pick"><button data-stay style="--c:#5a3524"><b>Stay a while</b><span>Walk around the finished place.</span></button><button data-new style="--c:#a5402f"><b>Someone new</b><span>Start again with an empty head.</span></button></div>');
  }

  /* ---- panels ---- */
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  function card(h) { $('card').innerHTML = h; $('card').hidden = false; document.body.classList.add('paused'); document.exitPointerLock?.(); $('card').querySelector('button')?.focus({ preventScroll: true }); }
  function hideCard() { $('card').hidden = true; document.body.classList.remove('paused'); }
  let tt = 0, ht = 0;
  function toast(a, b, c, s = 5.5) { $('toast').innerHTML = '<b>' + esc(a) + '</b><span>' + esc(b) + '</span>' + (c ? '<em>' + esc(c) + '</em>' : ''); $('toast').className = 'on'; tt = s; }
  function hint(s, n = 2.6) { $('hint').textContent = s; $('hint').className = 'on'; ht = n; }
  const questionCard = () => { toast('A question', SECTIONS[ask.si].qa[ask.q][0], 'Put other things away and it grows. Shelve it where it belongs to find out.', 6); };
  function shop() {
    if (mode !== 'play' && mode !== 'shop') return; mode = 'shop'; document.body.classList.add('paused'); document.exitPointerLock?.(); inp.act = false; joy(); $('shop').hidden = false; drawShop();
  }
  function closeShop() { $('shop').hidden = true; document.body.classList.remove('paused'); if (mode === 'shop') mode = 'play'; }
  function drawShop() {
    $('shopcur').textContent = S.cur;
    $('ups').innerHTML = Object.entries(UP).map(([k, u]) => { const l = S.up[k], c = u.cost[l], max = c == null; return '<button data-up="' + k + '"' + (max || S.cur < c ? ' aria-disabled="true"' : '') + (max ? ' class="max"' : '') + '><b>' + u.name + '</b><span>' + u.what + '</span><i>' + u.say(u.vals[l]) + (max ? '' : ' → ' + u.say(u.vals[l + 1])) + '</i><strong>' + (max ? 'Done' : c) + '</strong></button>'; }).join('');
    $('secs').innerHTML = SECTIONS.map((s, i) => { const o = S.open.includes(i), n = count(i); return '<li style="--c:' + (o ? s.col : '#a89c8c') + '"><b>' + (o ? s.name : 'Still shut') + '</b><u><s style="width:' + n / PER * 100 + '%"></s></u><span>' + (o ? n + ' of ' + PER : '') + '</span></li>'; }).join('');
  }
  function buy(k) { const u = UP[k], c = u.cost[S.up[k]]; if (c == null || S.cur < c) { Sound.no(); return false; } S.cur -= c; S.up[k]++; Sound.buy(); if (k === 'hunches') makeHunch(-1); save(); return true; }

  /* ---- saving ---- */
  function save() { S.shelf = SECTIONS.map((_, si) => items.filter(i => i.si === si).map(i => i.st === 'shelf' || i.then === 'shelf' && i.st === 'fly' ? '1' : '0').join('')); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function read() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.up && s.shelf ? s : null; } catch (e) { return null; } }
  function begin(s) {
    if (last) { W.scene.remove(last.m); last = null; } S = Object.assign(fresh(), s); carry = []; ask = null; pot = 0; heat.v = 0; heat.s = -1; calmDown(); build();
    SECTIONS.forEach((_, i) => { S['ph' + i] = Math.floor(count(i) / PH); if (count(i) === PER && !S.done.includes(i)) S.done.push(i); });
    // a save made between finishing one section and choosing the next
    const need = Math.min(7, S.done.length + 2); for (let i = 0; S.open.length < need && i < 7; i++) if (!S.open.includes(i)) { S.open.push(i); spill(i, true); }
    if (hd().crew && !S.up.hunches) S.up.hunches = hd().crew; crew(); document.body.classList.toggle('dark', !!hd().dark); bk = 20; W.stations.forEach((t, i) => t.wantOpen = S.open.includes(i) ? 1 : 0); W.P.set(S.done, true); me.p.set(0, 0, -15); me.yaw = PI; me.pitch = .12;
  }

  /* ---- drawing the things ---- */
  function place(dt) {
    let bi = 0; const zero = SC.set(0, 0, 0), layers = Math.ceil(carry.length / 3), lh = Math.min(.17, .62 / Math.max(1, layers)); W.cam.updateMatrixWorld();
    carry.forEach((it, i) => { it.lag = Math.min(1, it.lag + dt * 5); const L = Math.floor(i / 3), w = Math.sin(time * 5 + L * .5) * .004 * L; V2.set((i % 3 - 1) * .17 + w, .03 + L * lh, (L % 2) * .1 - .05).applyMatrix4(tray.matrixWorld); it.p.lerpVectors(it.from, V2, it.lag * it.lag * (3 - 2 * it.lag)); });
    const tag = new T.Quaternion(), NONE = new T.Matrix4().makeScale(0, 0, 0);
    for (const it of items) {
      if (it.st === 'fly') { if (it.delay > 0) it.delay -= dt; else { it.t += dt / it.dur; const t = Math.min(1, it.t); it.p.lerpVectors(it.from, it.to, t); it.p.y = it.from.y + (it.to.y - it.from.y) * (it.arc > 1.2 ? t * t : t) + Math.sin(t * PI) * it.arc; it.rx = it.then === 'loose' && it.arc ? (1 - t) * 9 : 0; if (t >= 1) { it.st = it.then; it.p.copy(it.to); it.rx = 0; it.s = 1.35; if (it.st === 'shelf') landed(it); } } }
      const still = it.st === 'shelf' || it.st === 'loose', sh = it.st === 'shelf' ? LV.s : it.st === 'fly' && it.then === 'shelf' ? 1 + (LV.s - 1) * Math.min(1, it.t) : it.st === 'fly' && it.then === 'loose' && it.paid ? LV.s + (1 - LV.s) * Math.min(1, it.t) : 1;
      if (it === focus) it.z = 0; else if (still && Math.abs(it.s - 1) < .004) it.z = Math.min(9, it.z + 1); else it.z = 0;
      if (it.z > 3) { if (it.st === 'loose' && it.p.y < .1) blobs.setMatrixAt(bi++, M.compose(V.set(it.p.x - .05, .012 + bi % 5 * .002, it.p.z + .06), Q.identity(), SC.set(1, 1, .85))); continue; }
      it.s = W.ease(it.s, it === focus ? 1.3 : 1, 9, dt); let s = it.s * sh, q = Q;
      if (it.st === 'off' || it.st === 'fly' && it.delay > 0) s = 0;
      if (it.st === 'carry') { q.setFromRotationMatrix(W.cam.matrixWorld).multiply(tag.setFromEuler(E.set(0, .6 + it.slot, 0))); s = .3 + .7 * (1 - it.lag); }
      else if (it.st === 'ask') { V2.set(.0, -.02, .02).applyMatrix4(tray.matrixWorld); W.cam.getWorldQuaternion(q); it.p.copy(V2.set(-1.05 * Math.min(1, W.cam.aspect), .12, 0).applyMatrix4(tray.matrixWorld)); s = .42 + Math.sin(time * 4) * .02 + pot / 45 * .2; }
      else q.setFromEuler(E.set(it.rx, it.ry, 0));
      M.compose(it.p, q, SC.set(s, s, s)); const hid = it.px >= 0 ? M.clone().scale(zero.set(0, 0, 0)) : null;
      if (it.st === 'loose' && (it.rx || it.run > 0) && it.run <= 0) it.rx = 0;
      { const gm = it.kd.gm[it.slot]; it.kd.ghost.setMatrixAt(gm[0], it.st === 'shelf' ? NONE : gm[1]); }
      if (it.wrapped) { parcels.setMatrixAt(it.px, M); it.kd.mesh.setMatrixAt(it.ix, hid); } else { it.kd.mesh.setMatrixAt(it.ix, M); if (it.px >= 0) parcels.setMatrixAt(it.px, hid); }
      if (it.st === 'loose' && it.p.y < .1 || it.st === 'fly' && it.then === 'loose' && it.delay <= 0) { const k = it.st === 'fly' ? .4 + it.t * .6 : 1; blobs.setMatrixAt(bi++, M.compose(V.set(it.p.x - .05, .012 + bi % 5 * .002, it.p.z + .06), Q.identity(), SC.set(k, 1, k * .85))); }
    }
    hunches.forEach(h => { h.got.forEach((it, i) => { it.p.set(h.p.x, h.p.y + 1.02 + i * .34, h.p.z); it.ry = h.g.rotation.y; }); blobs.setMatrixAt(bi++, M.compose(V.set(h.p.x, .025, h.p.z), Q.identity(), SC.set(1, 1, .8))); });
    blobs.count = bi; blobs.instanceMatrix.needsUpdate = parcels.instanceMatrix.needsUpdate = true; kinds.forEach(k => { k.mesh.instanceMatrix.needsUpdate = true; k.ghost.instanceMatrix.needsUpdate = true; k.mesh.visible = S.open.includes(k.si); k.ghost.visible = k.mesh.visible && !S.done.includes(k.si); });
    fl.forEach((f, i) => { f.t += dt; f.v.y -= 9 * dt; f.p.addScaledVector(f.v, dt); const s = Math.max(0, 1 - f.t * 1.7); flecks.setMatrixAt(i, M.compose(f.p, Q.setFromEuler(E.set(f.t * 9, i, 0)), SC.set(s, s, s))); }); flecks.instanceMatrix.needsUpdate = true;
  }

  /* ---- HUD ---- */
  let hudT = 0, was = '';
  function hud(dt) {
    document.body.classList.toggle('still', mode !== 'play');
    if (tt > 0 && (tt -= dt) <= 0) $('toast').className = ''; if (ht > 0 && (ht -= dt) <= 0) $('hint').className = '';
    $('dot').className = focus ? 'on' : near >= 0 && holding(near) ? 'put' : ''; $('heat').style.width = heat.v * 100 + '%'; $('heatbox').className = heat.wild ? 'wild' : heat.v > .75 ? 'warm' : heat.v > .05 ? 'on' : '';
    const put = near >= 0 && holding(near), lab = last && last.st === 'carry' ? 'Give it' : put ? 'Put away' : 'Pick up'; if ($('act').textContent !== lab) $('act').textContent = lab;
    document.querySelectorAll('#tags [data-s]').forEach(e => { const st = W.stations[e.dataset.s].g.position, a = Math.atan2(-(st.x - me.p.x), -(st.z - me.p.z)) - me.yaw; e.firstChild.style.transform = 'rotate(' + -a + 'rad)'; });
    if ((hudT -= dt) > 0) return; hudT = .12; let left = 0; for (const i of items) if (i.st !== 'shelf' && !(i.st === 'fly' && i.then === 'shelf')) left++;
    $('left').textContent = num(left); $('cur').textContent = S.cur; const can = Object.entries(UP).some(([k, u]) => u.cost[S.up[k]] <= S.cur); $('tools').classList.toggle('can', can); if (can && !S.told) { S.told = 1; hint(touch ? 'You can afford a tool. Tap Tools.' : 'You can afford a tool. Press Tab.', 5); }
    $('arm').textContent = carry.length + ' of ' + val('pockets'); $('pot').textContent = ask ? '?  +' + pot : ''; $('pot').hidden = !ask; $('pot').className = ask && pot >= val('patience') ? 'full' : '';
    const c = {}; carry.forEach(i => c[i.si] = (c[i.si] || 0) + 1); const k = JSON.stringify(c); if (k !== was) { was = k; $('tags').innerHTML = Object.entries(c).map(([s, n]) => '<span data-s="' + s + '" style="--c:' + SECTIONS[s].col + '"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M10 2l6 14-6-4-6 4z" fill="currentColor"/></svg>' + SECTIONS[s].name + ' ' + n + '</span>').join(''); }
    // markers over hidden questions
    const mk = $('marks'), qs = S.up.nose && !ask && mode === 'play' ? items.filter(i => i.wrapped && i.st === 'loose') : []; while (mk.children.length < qs.length) mk.appendChild(document.createElement('i')).textContent = '?'; [...mk.children].forEach((e, i) => { const q = qs[i]; if (!q) return e.style.display = 'none'; V.copy(q.p).setY(q.p.y + 1).project(W.cam); const on = V.z < 1 && Math.abs(V.x) < .97 && Math.abs(V.y) < .97; e.style.display = on ? 'block' : 'none'; e.style.transform = 'translate(' + (V.x * .5 + .5) * innerWidth + 'px,' + (.5 - V.y * .5) * innerHeight + 'px)'; });
  }

  /* ---- controls ---- */
  const keys = {}, touch = matchMedia('(pointer:coarse)').matches; document.body.classList.toggle('touch', touch); let jid = null, lid = null, jx = 0, jy = 0, lx = 0, ly = 0;
  const joy = () => { jid = lid = null; inp.f = inp.s = 0; for (const k in keys) keys[k] = false; $('stick').hidden = true; }, view = $('view');
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code === 'Tab' || e.code === 'KeyU') { if (mode === 'play') { e.preventDefault(); shop(); } else if (mode === 'shop' && (e.code === 'KeyU' || !e.target.closest('#shop button'))) { e.preventDefault(); closeShop(); } return; } if (e.code === 'Escape' && mode === 'shop') closeShop(); if (mode !== 'play') return; keys[e.code] = true; if (e.code === 'KeyE' || e.code === 'Space') { inp.act = true; e.preventDefault(); } if (e.code.startsWith('Arrow')) e.preventDefault(); });
  addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyE' || e.code === 'Space') inp.act = false; });
  addEventListener('blur', () => { joy(); inp.act = false; });
  view.addEventListener('pointerdown', e => {
    if (mode !== 'play') return;
    if (e.pointerType === 'mouse') { if (document.pointerLockElement !== view) { try { const r = view.requestPointerLock?.(); r?.catch?.(() => { }); } catch (x) { } lid = e.pointerId; lx = e.clientX; ly = e.clientY; } inp.act = true; return; }
    view.setPointerCapture?.(e.pointerId);
    if (e.clientX < innerWidth * .45 && jid === null) { jid = e.pointerId; jx = e.clientX; jy = e.clientY; const s = $('stick'); s.hidden = false; s.style.left = jx + 'px'; s.style.top = jy + 'px'; s.firstElementChild.style.transform = ''; } else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; }
  });
  const look = (dx, dy, k) => { me.yaw -= dx * k; me.pitch = Math.max(-1.3, Math.min(1.3, me.pitch - dy * k)); };
  addEventListener('pointermove', e => {
    if (mode !== 'play') return; if (document.pointerLockElement === view) return look(e.movementX, e.movementY, .0022);
    if (e.pointerId === jid) { let dx = e.clientX - jx, dy = e.clientY - jy, l = Math.hypot(dx, dy), m = Math.min(1, 46 / (l || 1)); dx *= m; dy *= m; inp.s = dx / 46; inp.f = -dy / 46; $('stick').firstElementChild.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
    else if (e.pointerId === lid) { look(e.clientX - lx, e.clientY - ly, e.pointerType === 'mouse' ? .004 : .0062); lx = e.clientX; ly = e.clientY; }
  });
  const up = e => { if (e.pointerId === jid) { jid = null; inp.f = inp.s = 0; $('stick').hidden = true; } if (e.pointerId === lid) lid = null; if (e.pointerType === 'mouse') inp.act = false; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const ab = $('act'); ab.addEventListener('pointerdown', e => { e.preventDefault(); inp.act = true; ab.setPointerCapture?.(e.pointerId); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) ab.addEventListener(n, () => inp.act = false);
  document.addEventListener('contextmenu', e => e.preventDefault());

  /* ---- the frame ---- */
  function step(dt) {
    time += dt; const prog = SECTIONS.map((_, i) => S.done.includes(i) ? 1 : items.length ? count(i) / PER : 0);
    W.U.all.value = W.ease(W.U.all.value, mode === 'title' ? 1 : S.done.length === 7 ? 1 : 0, 1.1, dt); W.tick(dt, time, prog); W.stations.forEach(s => s.g.position.y = W.ease(s.g.position.y, 0, 12, dt));
    Sound.mix(mode === 'title' ? [0, .5, .5, 0, 0, 0, .5] : prog.map(p => Math.min(1, Math.floor(p * 4 + .001) / 4 + (p > .03 ? .12 : 0))));
    const c = W.cam;
    if (mode === 'title') { const a = W.calm ? 0 : Math.sin(time * .12) * .22, wide = innerWidth > innerHeight; const tall = innerHeight / innerWidth; c.position.set(Math.sin(a) * 60, 11, -Math.cos(a) * (wide ? 60 : 60 + tall * 14)); V.set(0, wide ? 11 : 15, 0); c.lookAt(V); if (wide) c.rotateY(-.36); }
    else if (mode === 'enter') { cut.t += dt / 3.6; const t = Math.min(1, cut.t), k = t * t * (3 - 2 * t), z = cut.from.z + (-15 - cut.from.z) * k, h = z < -20 ? 1 : (z + 15) / -5; c.position.set(cut.from.x * (1 - k) ** 2 + 7.2 * Math.sin(Math.min(1, t * 1.25) * PI) * .97, 1.65 + (cut.from.y - 1.65) * (1 - k), z); if (z > -34 && z < -20) { c.position.x = W.ease(c.position.x, 7.2, 20, 1); c.position.y = 7.4; } V.set(0, 4.4, 0); c.lookAt(V); if (t >= 1) { mode = 'play'; W.outside.visible = false; hint(touch ? 'Left thumb walks. Right thumb looks. Hold the button to pick up.' : 'WASD to walk. Hold the mouse button to pick things up.', 7); } }
    else if (mode === 'cut') { cut.t += dt; const k = Math.min(1, cut.t / 1.1), e = k * k * (3 - 2 * k), far = c.aspect < 1 ? 1.35 : 1; V.set(2.6, 6.4, -11.5 * far); c.position.lerpVectors(cut.from, V, e); M.lookAt(V, V2.set(0, c.aspect < 1 ? .6 : 2.1, 0), c.up); c.quaternion.slerpQuaternions(cut.fq, Q.setFromRotationMatrix(M), e); if (cut.t > 1.35 && !cut.b) { cut.b = 1; W.P.set(S.done); burst(V.set(0, 5, -2), 40); } if (cut.t > 4) { cut = null; grown(); } }
    else if (mode === 'card' || mode === 'end') { if (mode === 'end') { if (cut?.go && (cut.t += dt) > 3.2) { const g = cut.go; cut = null; g(); } const a = W.calm ? 0 : Math.sin(time * .2) * .5, f = c.aspect < 1 ? 1.45 : 1.05; c.position.set(Math.sin(a) * 12 * f, 5.8, -Math.cos(a) * 12 * f); c.lookAt(0, c.aspect < 1 ? -.4 : 1, 0); } }
    else {
      if (mode === 'play') {
        S.t += dt; const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + inp.f, s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + inp.s; if (keys.ArrowLeft) me.yaw += dt * 2.2; if (keys.ArrowRight) me.yaw -= dt * 2.2;
        const l = Math.max(1, Math.hypot(f, s)), sp = val('feet') * (hd().feet || 1) / l; V.set((-Math.sin(me.yaw) * f + Math.cos(me.yaw) * s) * sp, 0, (-Math.cos(me.yaw) * f - Math.sin(me.yaw) * s) * sp); me.v.lerp(V, 1 - Math.exp(-12 * dt)); me.p.addScaledVector(me.v, dt);
        let r = Math.hypot(me.p.x, me.p.z); const th = Math.atan2(me.p.x, -me.p.z), mx = W.R(th) - 5.2; if (r > mx) me.p.multiplyScalar(mx / r); if (r < 4.3) me.p.multiplyScalar(4.3 / Math.max(r, .01));
        const v = me.v.length(), b0 = Math.floor(me.bob / PI); me.bob += v * dt * 1.5; if (v > 1 && Math.floor(me.bob / PI) !== b0) Sound.step();
        heat.v = Math.max(0, heat.v - dt * (heat.wild ? .045 : .012)); if (heat.wild && heat.v < .55) calmDown();
        hunches.forEach(h => hunchStep(h, dt)); sneezeStep(dt); shyStep(dt); backStep(dt);
        if (last) { if (last.p.y > 0 && last.st === 'loose') { last.v += 7 * dt; last.p.y = Math.max(0, last.p.y - last.v * dt); if (last.p.y === 0 && last.v > 1.5) { last.v = 0; burst(last.p, 30); Sound.big(); } } if (last.st === 'loose') last.m.rotation.y += dt * .8; }
      }
      c.position.set(me.p.x, 1.65 + (W.calm ? 0 : Math.sin(me.bob * 2) * .035), me.p.z); const q = W.calm ? 0 : shake * .05; c.rotation.set(me.pitch + Math.sin(time * 43) * q, me.yaw + Math.sin(time * 37) * q, Math.sin(time * 31) * q, 'YXZ');
    }
    const small = c.aspect < 1; tray.visible = mode === 'play' || mode === 'shop'; tray.position.set(small ? .02 : .62, small ? -.93 : -.72 + Math.sin(me.bob) * .008, small ? -1.3 : -1.25); tray.rotation.set(.12, -.1, 0); tray.scale.setScalar(small ? .72 : .82);
    if (mode === 'play') { c.updateMatrixWorld(); aim(); act(dt); }
    if (last) { last.m.position.copy(last.p); if (last.st === 'carry') { W.cam.updateMatrixWorld(); last.m.position.copy(V.set(0, .02, 0).applyMatrix4(tray.matrixWorld)); last.m.scale.setScalar(.75); } if (last.st === 'given') { last.m.position.set(0, 4.1 + Math.sin(time * 2) * .06, -2.6); last.m.scale.setScalar(1.7); last.m.rotation.y += dt * .5; } }
    place(dt); hud(dt);
  }
  let prev = 0, slow = 0, fr = 0, run = true;
  function loop(now) { if (!run) return; requestAnimationFrame(loop); const raw = (now - prev) / 1000; prev = now; const dt = Math.min(.05, raw || .016); step(dt); W.render(); if (raw < .5 && ++fr > 40) { slow = slow * .96 + raw * .04; if (slow > .027 && W.quality > .5) { W.quality = Math.max(.5, W.quality - .15); slow = .016; fr = 0; } } }

  /* ---- buttons ---- */
  function enter() { Sound.start(); $('title').hidden = true; document.body.classList.add('playing'); mode = 'enter'; cut = { t: 0, from: W.cam.position.clone() }; }
  $('start').onclick = () => { const n = $('who').value.trim().slice(0, 14) || HEAD[pickH].n; begin({ name: n, who: pickH }); save(); enter(); };
  $('cont').onclick = () => { const s = read(); if (!s) return; begin(s); enter(); if (S.done.length === 7 && !S.end) setTimeout(dropLast, 4000); };
  $('tools').onclick = shop; $('shut').onclick = closeShop; $('sound').onclick = () => { $('sound').textContent = Sound.toggle() ? 'Sound on' : 'Sound off'; };
  $('ups').onclick = e => { const b = e.target.closest('[data-up]'); if (b && buy(b.dataset.up)) { const k = b.dataset.up; drawShop(); $('ups').querySelector('[data-up=' + k + ']').focus({ preventScroll: true }); } };
  $('restart').onclick = () => { const b = $('restart'); if (b.dataset.sure) { try { localStorage.removeItem(KEY); } catch (e) { } location.reload(); } else { b.dataset.sure = 1; b.textContent = 'Tap again to erase everything'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Start over'; }, 3500); } };
  $('card').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.open) { const i = +b.dataset.open; const more = [i]; S.open.push(i); while (S.open.length < Math.min(7, S.done.length + 2)) { const j = SECTIONS.findIndex((_, k) => !S.open.includes(k)); S.open.push(j); more.push(j); } more.forEach(j => { W.stations[j].wantOpen = 1; spill(j); }); resume(); hint(SECTIONS[i].name + ' is pouring in.', 4); save(); } else if ('go' in b.dataset) resume(); else if ('stay' in b.dataset) { hideCard(); last.m.position.set(0, 4, -2); mode = 'play'; } else { try { localStorage.removeItem(KEY); } catch (x) { } location.reload(); } };
  let pickH = ''; { const box = $('hds'), z = seen(), dr = () => { box.innerHTML = HK.map(k => '<button type="button" role="radio" aria-checked="' + (k === pickH) + '" data-h="' + k + '"><b>' + HEAD[k].n + '</b>' + (z.includes(k) ? '<i>finished</i>' : '') + '</button>').join(''); $('hdt').textContent = HEAD[pickH].t; $('who').placeholder = HEAD[pickH].n; }; dr(); box.onclick = e => { const b = e.target.closest('button'); if (!b) return; pickH = b.dataset.h; dr(); box.querySelector('[aria-checked=true]').focus({ preventScroll: true }); }; }
  { const N = [['Tidy', 'Nothing fights back.'], ['Messy', 'It sneezes. Some of them run.'], ['Hoarder', 'Bring lunch.']], box = $('lvs'); box.innerHTML = N.map((n, i) => '<button type="button" role="radio" aria-checked="' + (i === LV.l) + '" data-l="' + i + '"><b>' + n[0] + '</b><i>' + num([504, 1008, 2016][i]) + '</i><span>' + n[1] + '</span></button>').join(''); $('howmany').textContent = num(PER * 7); box.onclick = e => { const b = e.target.closest('button'); if (!b || +b.dataset.l === LV.l) return; try { localStorage['headworks-lv'] = b.dataset.l; } catch (x) { return; } location.reload(); }; }
  const old = read(); if (old) { $('cont').hidden = false; $('cont').textContent = 'Go back in to ' + old.name; $('start').textContent = 'Start someone new'; $('start').className = 'second'; }
  S = fresh(); build(); items.forEach(i => { if (i.st === 'loose') i.st = 'loose'; }); W.outside.visible = true;
  document.fonts.load('40px "Londrina Solid"').then(() => W.redrawText()).catch(() => { });
  $('load')?.remove(); requestAnimationFrame(t => { prev = t; loop(t); });
  return { step, buy, UP, sneeze, LV, me, inp, val, get S() { return S; }, get items() { return items; }, get carry() { return carry; }, get ask() { return ask; }, get mode() { return mode; }, get near() { return near; }, get last() { return last; }, get hunches() { return hunches; }, stop() { run = false; } };
})();
