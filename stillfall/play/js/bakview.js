// How the Bakunawa looks: the beast (bakbody.js), its sea and its moon (baksea.js), and everything that flies, falls, rings and burns in the fight (bakkit.js),
// put each frame where the numbers of the fight (bak.js) say it is.
import * as THREE from './three.module.js';
import { WORLDS, EBB } from './worlds.js';
import { S as SEA, BASE, here } from './ebb.js';
import { BakBody, NP } from './bakbody.js';
import { BakSea, NPRC } from './baksea.js';
import { BakKit } from './bakkit.js';
import { HS, NECK, ATK } from './bak.js';
import { sea } from './terrain.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, rnd = Math.random;
const MIST = [0.86, 0.95, 1.05], STEAM = [1.0, 0.94, 0.88], FIRE = [2.2, 0.8, 0.22], GOLD = [2.3, 1.55, 0.6];
export class BakView {
  constructor(V, bak) { this.V = V; this.bak = bak; this.made = false; this.live = false; this.pulse = 0; this.fl = new Float32Array(6); this.arc = V.scene.children.find((m) => m.material?.vertexShader?.includes('uniform vec3 uArc') && m.renderOrder === 6); } // arc: the ring across other skies. This one is empty but for the moons
  put(m, o = 0) { m.frustumCulled = false; m.renderOrder = o; this.V.scene.add(m); (this.ms ||= []).push(m); return m; }
  // built, and its shaders made ready a few at a time, while you are still in the world before it (view.js prep)
  async early() { if (this.made) return; this.make(); this.off(); const seen = new Set(), L = this.ms.filter((o) => { const k = o.material.vertexShader + o.material.fragmentShader; return !seen.has(k) && seen.add(k); }); for (let i = 0; i < L.length; i += 3) { await this.V.precompile(L.slice(i, i + 3)); await new Promise((y) => setTimeout(y, 120)); } }
  // everything is made the first time the sea is near, not before
  make() { if (this.made) return; this.made = true; const put = (m, o) => this.put(m, o); this.body = new BakBody(this.V, put); this.sea = new BakSea(this.V, put, this.body); this.kit = new BakKit(this.V, put); this.body.grow(); this.off(); }
  off() { if (!this.made || this.isOff) return; this.isOff = true; this.sea.show(false); this.body.show(false, 0, false); this.kit.show(false); this.V.reeds.visible = this.V.turf.visible = true; }
  // the parts of the floor move (ebb.js put). deep.js keeps its own list of where they are
  sync() { const D = this.V.deep; if (D.w === WORLDS[EBB] && D.parts) D.w.parts.forEach((p, i) => { D.parts[i].at = p.at; }); }
  // after the sky is worked out and before it is painted (view.js): the dark comes down over everything
  tone() {
    this.live = this.V.world === EBB && here(); if (!this.live) return; const V = this.V, U = V.U, b = this.bak, e = b.dark; this.sync(); const t = this._c || (this._c = new V3());
    const mul = (n, k) => U[n].value.multiplyScalar(k); const m = 1 - e; mul('uSunC', m * 0.96 + 0.04 + b.flash * 0.5); mul('uAmb', 1 - 0.52 * e + b.flash * 0.5); mul('uZen', 1 - 0.72 * e); mul('uMid', 1 - 0.74 * e); U.uHor.value.lerp(t.set(0.022, 0.040, 0.062), e * 0.9); U.uGlow.value *= m; U.uStar.value *= 1 + 0.9 * e; U.uNebK.value *= 1 + 0.6 * e; U.uDeckC.value.multiplyScalar(1 - 0.72 * e); if (V.deep.sub > 0.3 && e > 0) { mul('uAmb', 1 + 1.2 * e); U.uWat.value.lerp(this._w ||= new V4(), 0); U.uWat.value.x += 0.010 * e; U.uWat.value.y += 0.075 * e; U.uWat.value.z += 0.105 * e; } // under it, it is never quite black
  }
  update(st, dt) {
    if (!this.live) { if (this.arcOff) { this.arc.visible = true; this.arcOff = false; } this.off(); return; } if (this.arc) { this.arc.visible = false; this.arcOff = true; } this.make(); this.isOff = false; const V = this.V, U = V.U, b = this.bak, B = this.body, S = this.sea, K = this.kit, c = st.cam, lv = SEA.lv; V.deep.sheet.visible = false; V.reeds.visible = V.turf.visible = c.y < lv; /* grass on the sea bed: 490,000 triangles nobody sees from above */ this.t = (this.t || 0) + dt;
    K.start(lv); this.draw(st, dt); (b.draw || (() => {}))(this, st, dt);
    S.show(true); S.update(c, lv); S.U.uMn.value.w = b.moon.in ? 0 : 1 - b.dark * (b.moon.out ? 0 : 1); const sub = V.deep.sub > 0.5; B.show(true, lv, sub); K.end(dt); K.show(true);
    U.uDeepC.value.copy(U.uCore.value); S.mirror();
  }
  // tip the view up until the whole of its head is in it, as long as you are still in it too. c: the camera, q: where you are, bars: how far the cinematic bars are in
  lean(c, q, dt, bars) {
    const b = this.bak, H = b.H, D = Math.PI / 180, on = H.on && !H.swim && b.st !== 'maw' && H.y > -300, hf = c.fov * 0.5 * D * (this.V.cam.aspect < 1 ? 1.18 : 1) * (1 - 0.24 * bars), L = Math.max(1, c.ts - c.s), was = Math.atan2(c.ty - c.y, L), top = on ? Math.atan2(H.y + (32 + 16 * (H.up || 0)) * HS - c.y, Math.max(400, H.s - c.s)) - hf * 0.86 : -9, e = (r) => 1 - Math.exp(-dt * r);
    this.low = (this.low || 0) + ((on ? ss((top - was) / 0.10) : 0) - (this.low || 0)) * e(1.6); const k = this.low; if (k < 0.004) { this.tip = 0; return; } c.s -= 9 * k; c.y -= Math.min(1.8 * k, Math.max(0, c.y - SEA.lv - sea.up(c.x, c.s) - 1.6)); // back and down, so you and it both fit
    const me = Math.atan2(q.y - c.y, Math.max(4, q.s - c.s)), want = Math.max(0, Math.min(top, me + hf * 0.86) - was); this.tip = (this.tip || 0) + (want - (this.tip || 0)) * e(3); c.ty = c.y + Math.tan(was + this.tip) * (c.ts - c.s); }
  // everything where it is now
  draw(st, dt) {
    const V = this.V, b = this.bak, B = this.body, S = this.sea, K = this.kit, O = V.O, H = b.H, lv = SEA.lv, c = st.cam, p = st.p, t = this.t, u = B.S, e = b.dark; for (const s of B.strips) s.on = false; const W0 = 1000;
    // ---- the head and neck
    b.wait = !B.ready; if (B.ready && !this.had) { this.had = true; if (this.late && !H.swim && b.st !== 'maw') { H.y = Math.min(H.y, -1500); H.vy = 0; } } if (H.on && !B.ready && !H.swim) this.late = true; const seen = H.on && (B.ready || H.swim); /* never a neck without its head */
    B.headOn = H.on; this.cut = seen ? this.cut : null; if (seen) {
      const m = u.uHm.value, F = (this._F ||= new V3()).set(H.fx, H.fy, -H.fs).normalize(), X = (this._X ||= new V3()).set(0, 1, 0).cross(F).normalize(), Y = (this._Y ||= new V3()).copy(F).cross(X); // it rolls a little into the way it is moving
      const rl = clamp(-H.vx * 0.0006, -0.25, 0.25) + Math.sin(b.t * 0.41) * 0.04; X.applyAxisAngle(F, rl); Y.applyAxisAngle(F, rl); m.makeBasis(X, Y, F); m.scale((this._s ||= new V3()).setScalar(HS)); m.setPosition(H.x, H.y, -(H.s - O));
      const L = this._L ||= Array.from({ length: NP }, () => [0, 0, 0, 0]); let w = 0; for (let i = 0; i < NP; i++) { L[i] = b.neck(i / (NP - 1)); if (i) w += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]) / ((L[i][3] + L[i - 1][3]) / 2); }
      const f = b.frame(), U1 = f[1]; B.lay(0, L, W0 - w, H.swim ? [0, 1, 0] : (i) => { const k = ss(i / (NP - 1) * 1.15); return [U1[0] * k, mix(0.15, U1[1], k), mix(1, U1[2], k)]; }, H.swim ? 0 : clamp(1.15 - (b.T - 16) * 0.02, 0.35, 1));
      // where it goes into the sea
      this.cut = null; if (!H.swim) for (let i = 1; i < NP; i++) if (L[i - 1][1] < lv && L[i][1] >= lv) { this.cut = L[i]; b.H.br = L[i][3]; b.H.cx = L[i][0]; b.H.cs = L[i][2]; break; }
      const lk = u.uJaw.value; lk.x = H.jaw; lk.y = H.wide || 0; lk.z = (b.st === 'climb' && b.T > 27 ? Math.max(0, 1 - Math.abs(b.T - 28.2) / 1.1) : 0) + b.pain * 0.5;
      // the eyes follow you
      for (const l of B.eyes) { const q = this._q ||= new V3(); q.set(p.x - H.x, p.y - H.y, -(p.s - H.s)); const x = q.dot(X), y = q.dot(Y), z = q.dot(F); q.set(x / HS - l.at.x, y / HS - l.at.y, z / HS - l.at.z).normalize(); const sx = Math.sign(l.at.x); q.x = sx * Math.max(0.35, sx * q.x + 0.25); q.normalize(); for (const mm of l) mm.material.uniforms.uLook.value.set(q.x, q.y, q.z, (0.9 + 0.5 * e) * (1 + 1.5 * b.pain) * (b.st === 'free' ? Math.max(0.25, 1 - b.T * 0.1) : 1) * (Math.sin(t * 0.7) > 0.995 ? 0.1 : 1)); }
    }
    u.uBk.value.set(0.55 + 1.25 * e + b.flash + (H.swim ? 1.6 : 0), 1, b.pain * 0.9, Math.max(0, this.pulse)); this.pulse *= Math.exp(-dt * 0.8); u.uEcl.value.set(e, 0.30 + 1.05 * e, 0, 0);
    // the moon inside it
    { const q = b.lump, thr = Math.max(0, 1 - q.w * 3.2), fl = 1 + 0.16 * Math.sin(t * 2.3) + b.flash * 1.5 + b.pain; u.uLump.value.set(0, W0 - 0.4 - q.w * 3.4, 0.80, q.k * (1 - 0.75 * thr) * 1.15 * fl); const ch = b.st === 'maw' ? 0 : b.st === 'climb' && b.T < 27.6 ? ss(b.moon.pull * 1.4 - 0.4) * 1.1 : 0; u.uMouth.value.set(-6, b.st === 'maw' ? -10 : mix(-22, 18, thr), 10, b.moon.in ? thr * (0.7 + 0.9 * clamp(H.jaw, 0, 1)) * fl * 1.3 : b.moon.out > 0 ? 1.6 * Math.max(0, 1 - b.moon.out * 2.5) : ch); }
    // ---- the coils
    const arc = (i, a, wet) => { const L = this['_a' + i] ||= []; for (let k = 0; k < NP; k++) L[k] = b.archAt(a, k / (NP - 1)); const cy = Math.cos(a.yaw), sy = Math.sin(a.yaw); B.lay(i, L, a.w, (k) => { const q = -0.30 + k / (NP - 1) * (Math.PI + 0.60); return [-Math.cos(q) * cy, Math.sin(q) + 0.05, -Math.cos(q) * sy]; }, wet); return L; };
    for (const a of b.arches) { const wet = clamp(1.25 - a.t * 0.07, 0.35, 1), L = arc(a.i, a, wet); if (a.k > 0.06) for (let k = 6; k < NP - 6; k += 6) { const q = L[k]; if (q[1] < lv + q[3] * 0.6) continue; const al = clamp(1.35 - a.t * 0.10, 0.12, 1) * clamp(Math.abs(a.kv || 0) * 2 + 0.45, 0, 1); K.fall(q[0], q[1] - q[3] * 0.45, q[2], q[3] * 0.42, lv, al, k * 0.37 + a.i, e); } }
    if (H.on && !H.swim && (b.st === 'dark' || b.st === 'shards' || b.st === 'climb' || b.st === 'maw')) for (const j of [0, 1]) { const d = j ? 1 : -1, F = (this._far ||= [{ w: 0 }, { w: 40 }])[j]; F.k = Math.max(0.02, ss((b.st === 'climb' ? b.T - 18 : 9) / 7) * (0.72 + 0.28 * Math.sin(t * 0.13 + j * 2.4))); F.w += dt * 0.16; F.x = H.bx + d * 2650; F.s = H.bs + 700 + j * 300; F.yaw = d * 0.25; F.span = 1050; F.H = 860; F.r = 330; F.t = 30; arc(4 + j, F, 0.35); }
    // the rest of it, going by far down under you: only its marks show. This is what is there when you dive
    if (e > 0.5 && b.st !== 'free' && !(b.st === 'shards' && p.s > b.shoal - 900)) { const L = this._deep ||= Array.from({ length: NP }, () => [0, 0, 0, 0]), s0 = Math.floor(p.s / 100) * 100 - 1400; for (let k = 0; k < NP; k++) { const s = s0 + k * 52, q = L[k]; q[0] = Math.sin(s * 0.0011 + b.t * 0.10) * 420 + Math.sin(s * 0.0031 - b.t * 0.16) * 90; q[1] = lv - 470 - SEA.wh.D * 1.6 + Math.sin(s * 0.0017 + b.t * 0.13) * 90; q[2] = s; q[3] = 235 * Math.min(1, k / 8, (NP - 1 - k) / 14); } B.lay(7, L, s0 / 235 + b.t * 0.55, [0, 1, 0], 0); }
    // ---- its tail
    const T = b.tail; if (T) { const C = b.tailCurve(), L = this._T ||= []; for (let k = 0; k < NP; k++) { const q = k / (NP - 1) * (C.length - 1), i = Math.min(C.length - 2, Math.floor(q)), f = q - i; L[k] = [0, 1, 2, 3].map((n) => C[i][n] + (C[i + 1][n] - C[i][n]) * f); } L[NP - 1][3] = 0.5; B.lay(6, L, 60, (k) => { const q = L[Math.min(NP - 1, k + 1)], o = L[Math.max(0, k - 1)], dy = q[1] - o[1], ds = q[2] - o[2], l = Math.hypot(dy, ds) || 1; return [0, -ds / l, dy / l]; }, 1); if (T.t < T.tell * 1.02) for (let k = 14; k < NP; k += 9) { const q = L[k]; if (q[1] > lv + 60) K.fall(q[0], q[1], q[2], q[3] * 0.9, Math.max(lv, q[1] - 420), 0.8, k, e); }
      S.U.uLane.value.set(T.x, T.s - ATK.tail.len - O, T.s - O, T.t < T.tell ? ss(T.t / T.tell) : Math.max(0, 1 - (T.t - T.tell) * 3)); } else S.U.uLane.value.w = 0;
    // ---- the moon
    { const M = b.moon, q = M.in ? b.moonIn() : b.moonAt(c); S.M.value.set(q[0], q[1], -(q[2] - O), q[3]); const inn = M.in ? (b.st === 'maw' ? 1.15 * ss((b.T - 5) / 3) : 0) : 1; S.Mk.value.set(inn, 1.6 * (M.out > 0 ? 1 - M.out : 1), 0, 0); S.halo.material.uniforms.uSz.value = M.in ? 3 : 7; const B6 = [[0.75, 0.55, 0.36, 0.52], [-0.80, 0.42, 0.42, 0.55], [0.55, -0.72, 0.42, 0.50], [-0.50, -0.76, 0.42, 0.52], [0.10, 0.94, 0.33, 0.46], [-0.95, -0.12, 0.28, 0.45]]; for (let i = 0; i < 6; i++) { const w = i < M.bites ? B6[i][3] * (M.out > 0 ? 1 - ss((M.out - 0.55) / 0.42) : 1) : 0; S.bit.value[i].set(B6[i][0], B6[i][1], B6[i][2], w); }
      for (let i = 0; i < 6; i++) { this.fl[i] *= Math.exp(-dt * 1.1); S.ru.uFl.value[i] = this.fl[i]; const on = i < b.rung || b.st === 'free' && b.done ? 1 : 0; S.ru.uE.value[i] += (on - S.ru.uE.value[i]) * (1 - Math.exp(-dt * 1.6)); } }
    // ---- the clouds wind round its mouth while it breathes in
    { const q = S.suck.value, k = b.st === 'maw' ? 0 : b.streak * (H.on ? 1 : 0); if (k > 0.001) { const m = b.from(0, -12, 34), r = m[2] - c.s; q.x = (m[0] - c.x) / r; q.y = Math.max(0.03, (m[1] - c.y) / r); } q.z = k > 0.001 ? q.z + dt * 1.5 * k : q.z * Math.exp(-dt * 0.25); q.w = k > 0.001 || q.z > 0.02 ? Math.max(k, 0.002) : 0; }
    // ---- white water round whatever stands in the sea
    { const P = S.U.uPrc.value; let n = 0; const add = (x, s, r, k) => { if (n < NPRC) P[n++].set(x, s - O, r, k); }; if (this.cut) add(this.cut[0], this.cut[2], this.cut[3] * 1.05, 1.1); for (const q of b.prc) if (q[0] !== H.bx) add(...q); for (const g of b.gongs) add(g.x, g.s, 34, 0.35); if (T && T.t < T.tell * 0.75) add(T.x, T.s, 118, 1.2); for (const j of [0, 1]) if (B.strips[4 + j].on) { const F = this._far[j]; for (const q of [0.095, 0.905]) { const z = b.archAt(F, q); add(z[0], z[2], F.r, 0.8); } } for (; n < NPRC; n++) P[n].w = 0; S.U.uStreak.value = b.streak; }
    // ---- the light it rakes the sea with
    const Q = b.blade, bl = K.bl; if (Q) { const g = Q.t < Q.tell ? ss(Q.t / Q.tell) : 1, end = Q.fire ? ss((b.blade.s - p.s + 150) / 170) : 1, s = Q.s, top = ATK.blade.high, jx = b.from(0, -3, 44); const charge = !Q.fire; bl.A.value.set(p.x, lv - 1, -(s - O), jx[1]); bl.B.value.set(jx[0], 2200, top, -(jx[2] - O)); bl.C.value.x = charge ? 0.16 * g * g : 1.0 * end; S.U.uLine.value.set(s - O, 2200, bl.A.value.x, charge ? 0.35 * g : end);
      K.glow(jx[0], jx[1], jx[2], 700 * (0.4 + g), GOLD, 0.8 * g); if (Q.fire && dt > 0) for (let i = 0; i < 3; i++) K.puff(p.x + (rnd() - 0.5) * 500, lv + 4, s + 20, 0, 22 + rnd() * 26, 60, 9, 26, 1.1, MIST, 0.34); } else { bl.C.value.x = 0; S.U.uLine.value.w = 0; }
    // ---- gongs, boats, houses, the pieces of the moon
    K.props(b, p, t); K.shards(b, t, dt); this.weather(st, dt);
  }
  // mist and spray that goes on for as long as what makes it
  weather(st, dt) {
    if (!(dt > 0)) return; const b = this.bak, K = this.kit, H = b.H, lv = SEA.lv, p = st.p, k = Math.min(1, dt * 60); this.acc = (this.acc || 0) + dt;
    if (this.acc < 0.05) return; this.acc = 0; for (const a of b.arches) if (Math.abs(a.kv || 0) > 0.05 || a.t < 6) { const q = b.archAt(a, rnd() < 0.5 ? 0.095 : 0.905); K.puff(q[0] + (rnd() - 0.5) * a.r * 2, lv + 20, q[2] + (rnd() - 0.5) * a.r * 2, (rnd() - 0.5) * 60, 40 + rnd() * 70 * clamp(Math.abs(a.kv || 0) * 3, 0.2, 1), (rnd() - 0.5) * 60, 60, 60, 3.2, MIST, 0.26, 16); }
    if (this.cut && rnd() < 0.7) { const c = this.cut, a = rnd() * TAU; K.puff(c[0] + Math.cos(a) * c[3] * 1.2, lv + 40, c[2] + Math.sin(a) * c[3] * 1.2, Math.cos(a) * 50, 30 + rnd() * 40, p.vs * 0.8, 190, 70, 5, MIST, 0.16, 6); }
    if (b.streak > 0.3 && H.on && b.st === 'climb') { const m = b.from(0, 0, 60), a = (rnd() - 0.5) * 2.4, d = 900 + rnd() * 1500, x = m[0] + Math.sin(a) * d, s = m[2] - Math.cos(a) * d; K.puff(x, lv + 60, s, (m[0] - x) * 0.42, (m[1] - lv) * 0.42 + 40, (m[2] - s) * 0.42 + p.vs, 90, 40, 3, MIST, 0.20 * b.streak); }
    for (const q of b.shards) if (q.land && q.t - q.T < 5 && rnd() < 0.5) K.puff(q.x + (rnd() - 0.5) * q.r, q.gy + q.r * 0.5, q.s + (rnd() - 0.5) * q.r, (rnd() - 0.5) * 8, 16 + rnd() * 18, 0, q.r * 0.5, 16, 3, STEAM, 0.30, -4); else if (!q.land && q.t > 0.1 && rnd() < 0.8) K.puff(q.px, q.py, q.ps, 0, 0, 0, q.r * 0.7, 18, 1.6, [0.5, 0.45, 0.44], 0.24);
    { const e = b.eddy; if (e && !e.out && SEA.wh.D > 30) for (let i = 0; i < 3; i++) { const a = rnd() * TAU, r = 14 + rnd() * 40; K.puff(e.x + Math.cos(a) * r, lv - SEA.wh.D * 0.6 + rnd() * 30, e.s + Math.sin(a) * r, -Math.sin(a) * 90 * e.sp, 70 + rnd() * 60, Math.cos(a) * 90 * e.sp, 16, 30, 1.5, MIST, 0.34); } }
    if (SEA.wh.D > 20) { const w = SEA.wh, a = rnd() * TAU, r = w.R * (0.35 + rnd() * 0.5); K.puff(w.x + Math.cos(a) * r, lv - w.D * Math.pow(1 - r / w.R, 2.2) + 14, w.s + Math.sin(a) * r, -Math.sin(a) * 120, 14, Math.cos(a) * 120, w.R > 1000 ? 70 : 24, 40, 2.6, MIST, 0.16); }
  }
  // a big throw of water at one place. n: how many pieces, r: how big round, v: how hard
  splash(x, s, n, r, v, c = MIST, a = 0.42) { const lv = Math.max(SEA.lv, -1e9); for (let i = 0; i < n; i++) { const q = rnd() * TAU, d = Math.sqrt(rnd()) * r, k = 1 - d / r * 0.6; this.kit.puff(x + Math.cos(q) * d, lv + 8, s + Math.sin(q) * d, Math.cos(q) * v * 0.45, v * (0.4 + rnd() * 0.8) * k, Math.sin(q) * v * 0.45, r * (0.18 + rnd() * 0.16), r * 0.16, 2.2 + rnd() * 2.2, c, a, v * 0.42); } }
  // what an event does to the picture. Out: [shake, speed blur, knock back, stop]
  fx(n, d, p, chill) {
    const V = this.V, b = this.bak, K = this.kit; if (!this.made || !this.live) return [0, 0, 0, 0]; const D = d && d.s != null ? Math.hypot((d.x ?? p.x) - p.x, d.s - p.s) : 0, near = (r) => Math.max(0, 1 - D / r);
    if (n === 'bk_gong') { if (d.n < 7) this.fl[Math.min(5, d.n - 1)] = 1.6; this.pulse = 1; V.burst(p.x, p.y, p.s, 80, 60, (this._g ||= new V3()).set(1.9, 1.15, 0.4), 0, 0.7, 1.4, p.vs * 0.9, 10); V.pulse(p.x, p.s, 1.3, 240); for (let i = 0; i < 10; i++) K.puff(d.x + (rnd() - 0.5) * 60, d.y + (rnd() - 0.5) * 60, d.s, (rnd() - 0.5) * 60, (rnd() - 0.5) * 60, 70, 10, 50, 0.7, GOLD, 0.30); return [0.9, 0.7, -10, 0.06]; }
    if (n === 'bk_pass') return [1.3, 0.2, -4, 0]; if (n === 'bk_rise') { this.splash(b.archAt(d, 0.095)[0], b.archAt(d, 0.095)[2], 14, d.r * 1.5, 150); this.splash(b.archAt(d, 0.905)[0], b.archAt(d, 0.905)[2], 14, d.r * 1.5, 150); return [0.9 * near(3000) + 0.2, 0, 0, 0]; }
    if (n === 'bk_rear') { this.splash(b.H.bx, b.H.bs, 40, 900, 260, MIST, 0.4); return [1.4, 0.2, 0, 0]; } if (n === 'bk_inhale') return [0.8, 0.3, 0, 0]; if (n === 'bk_shut') { this.pulse = 2; return [2.2, 0.8, 0, 0.10]; } if (n === 'bk_wake') return [0.6, 0, 0, 0];
    if (n === 'bk_tail') { this.splash(d.x, d.s, 16, 190, 170); return [0.5, 0, 0, 0]; }
    if (n === 'bk_slam') { for (let i = 0; i < 7; i++) this.splash(d.x, d.s - 130 - i * 250, 6, 110, 120 - i * 7); for (const q of [1, -1]) for (let i = 0; i < 12; i++) K.puff(d.x + q * 60, SEA.lv + 10, d.s - 200 - i * 110, q * (60 + rnd() * 60), 30 + rnd() * 40, 0, 34, 50, 2.6, MIST, 0.34, 20); return [1.8, 0.7, -14, 0.05]; }
    if (n === 'bk_charge') return [0.25, 0, 0, 0]; if (n === 'bk_blade') return [0.7, 0.4, 0, 0]; if (n === 'bk_under') return [0.5, 0.4, 0, 0]; if (n === 'bk_bite') { const m = b.from(0, -2, 34); for (let i = 0; i < 14; i++) K.puff(m[0] + (rnd() - 0.5) * 400, m[1] + (rnd() - 0.5) * 200, m[2], (rnd() - 0.5) * 200, (rnd() - 0.5) * 160, -120, 80, 90, 0.9, FIRE, 0.16); return [0.9, 0.2, 0, 0]; }
    if (n === 'bk_land') { const k = near(700); this.splash(d.x, d.s, 9, d.r * 1.6, 90, STEAM, 0.5); for (let i = 0; i < 6; i++) K.puff(d.x + (rnd() - 0.5) * d.r, d.gy + 10, d.s + (rnd() - 0.5) * d.r, (rnd() - 0.5) * 90, 30 + rnd() * 50, (rnd() - 0.5) * 90, d.r * 0.5, 60, 0.7, FIRE, 0.4); V.sand.fan(120 * k + 20, () => { const a = rnd() * TAU, v = 20 + 60 * rnd(); V.sand.add(d.x, d.gy + 3, d.s, Math.cos(a) * v, 30 + 60 * rnd(), Math.sin(a) * v, (this._k ||= new V3()).set(0.8, 0.45, 0.25), 0.35, 2.4); }); return [1.5 * k, 0.4 * k, -6 * k, 0]; }
    if (n === 'bk_scrape') { V.burst(p.x, p.y - 1, p.s, 16, 14, V.core, 0, 0.3, 0.5, p.vs * 0.8, 10); return [0.35, 0, -3, 0]; }
    if (n === 'bk_flinch') { this.pulse = 2.5; const m = b.from(0, -4, 40); for (let i = 0; i < 16; i++) K.puff(m[0] + (rnd() - 0.5) * 500, m[1] + (rnd() - 0.5) * 260, m[2] + (rnd() - 0.5) * 300, (rnd() - 0.5) * 260, (rnd() - 0.3) * 200, -160, 130, 150, 1.6, GOLD, 0.34); this.splash(b.H.bx, b.H.bs, 12, 800, 160); return [1.1, 0.4, 0, 0]; }
    if (n === 'bk_eddy') return [0.5, 0.1, 0, 0]; if (n === 'bk_sling') { V.burst(p.x, p.y, p.s, 60, 50, (this._g ||= new V3()).set(0.5, 1.4, 1.9), 0, 0.6, 1.1, p.vs * 0.9, 6); return [0.7, 1.1, 0, 0.03]; } if (n === 'bk_whirl') return [0.9, 0.2, 0, 0]; if (n === 'bk_free') { V.fresh?.(); K.pu.L.length = 0; return [1.6, 1.4, 0, 0]; } if (n === 'bk_sink') return [0.5, 0, 0, 0]; return [0, 0, 0, 0];
  }
}
