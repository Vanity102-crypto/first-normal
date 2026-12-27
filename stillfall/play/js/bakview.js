// How the Bakunawa looks: the beast (bakbody.js), its sea and its moon (baksea.js), and everything that flies, falls, rings and burns in the fight (bak.js).
import * as THREE from './three.module.js';
import { WORLDS, EBB } from './worlds.js';
import { S as SEA, BASE, here } from './ebb.js';
import { BakBody } from './bakbody.js';
import { BakSea, NPRC } from './baksea.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export class BakView {
  constructor(V, bak) { this.V = V; this.bak = bak; this.made = false; this.live = false; this.arc = V.scene.children.find((m) => m.material?.vertexShader?.includes('uniform vec3 uArc') && m.renderOrder === 6); } // arc: the ring across other skies. This one is empty but for the moons
  put(m, o = 0) { m.frustumCulled = false; m.renderOrder = o; this.V.scene.add(m); return m; }
  // everything is made the first time the sea is near, not before
  make() { if (this.made) return; this.made = true; const put = (m, o) => this.put(m, o); this.body = new BakBody(this.V, put); this.sea = new BakSea(this.V, put, this.body); this.body.grow(); this.off(); }
  off() { if (!this.made || this.isOff) return; this.isOff = true; this.sea.show(false); this.body.show(false, 0, false); }
  // the parts of the floor move (ebb.js put). deep.js keeps its own list of where they are
  sync() { const D = this.V.deep; if (D.w === WORLDS[EBB] && D.parts) D.w.parts.forEach((p, i) => { D.parts[i].at = p.at; }); }
  // after the sky is worked out and before it is painted (view.js): the dark comes down over everything
  tone() {
    this.live = this.V.world === EBB && here(); if (!this.live) return; const V = this.V, U = V.U, b = this.bak, e = b.dark, D = V.deep; this.sync();
    const mul = (n, k) => U[n].value.multiplyScalar(k), lerp = (n, x, y, z, k) => U[n].value.lerp(this._c || (this._c = new V3()), 0).lerp(new V3(x, y, z), k); const m = 1 - e; mul('uSunC', m * 0.985 + 0.015 + b.flash * 0.6); mul('uAmb', 1 - 0.66 * e + b.flash * 0.5); mul('uZen', 1 - 0.75 * e); mul('uMid', 1 - 0.80 * e); lerp('uHor', 0.020, 0.030, 0.046, e * 0.92); U.uGlow.value *= m; U.uStar.value *= 1 + 0.9 * e; U.uNebK.value *= 1 + 0.6 * e; U.uDeckC.value.multiplyScalar(1 - 0.72 * e);
  }
  fx(n, d, p, chill) { return [0, 0, 0, 0]; }
  update(st, dt) {
    if (!this.live) { if (this.arcOff) { this.arc.visible = true; this.arcOff = false; } this.off(); return; } if (this.arc) { this.arc.visible = false; this.arcOff = true; } this.make(); this.isOff = false; const V = this.V, U = V.U, b = this.bak, B = this.body, S = this.sea, c = st.cam, O = V.O, lv = SEA.lv; V.deep.sheet.visible = false; this.t = (this.t || 0) + dt;
    b.draw?.(this, st, dt); // where all of it is now
    S.show(true); S.update(c, lv); S.U.uMn.value.w = 1 - b.dark; const sub = V.deep.sub > 0.5; B.show(true, lv, sub);
    U.uDeepC.value.copy(U.uCore.value); S.mirror();
  }
}
