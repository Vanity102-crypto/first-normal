// Draws whichever of the rare ones is there (rare.js). Each has a file of its own for how it looks. It is built while you are still a long way off, a few shaders at a time.
import { RareKit } from './rarekit.js';
import { FetchView } from './fetchview.js';
const VIEWS = { fetch: FetchView };
export class RareView {
  constructor(V, rare) { this.V = V; this.rare = rare; this.v = {}; }
  put(list) { return (m, o = 0) => { m.frustumCulled = false; m.renderOrder = o; m.visible = false; this.V.scene.add(m); list.push(m); return m; }; }
  get(id) { let q = this.v[id]; if (!q) { const ms = []; if (!this.kit) { this.km = []; this.kit = new RareKit(this.V, this.put(this.km)); } q = this.v[id] = new VIEWS[id](this.V, this.rare.kinds[id], this.put(ms), this.kit); q.ms = ms; } return q; }
  // made ahead, for every plan there is
  async early(id) { const q = this.get(id); if (q.early) return; q.early = 1; const seen = new Set(), L = [...q.ms, ...this.km].filter((o) => { const k = o.material.vertexShader + o.material.fragmentShader; return !seen.has(k) && seen.add(k); }); for (let i = 0; i < L.length; i += 2) { await this.V.precompile(L.slice(i, i + 2)); await new Promise((y) => setTimeout(y, 160)); } this.V.shade?.early(q.ms); }
  get k() { const r = this.rare, id = r.on ? r.on.constructor.id : r.plans.find((q) => !q.done && q.near)?.k.constructor.id; return id; }
  tone() { const id = this.k; if (id && this.v[id]) this.v[id].tone?.(); }
  // the gliders keep out of its way while it is there
  update(st, dt) { const p = st.p, r = this.rare; if (!!r.on !== !!this.sky) { this.sky = !!r.on; this.V.clearSky = this.sky; } for (const q of r.plans) { q.near = !q.done && p.s > q.from - 2600 && p.s < q.last; if (p.s > q.from - 4200 && !q.asked) { q.asked = 1; this.early(q.k.constructor.id); } } const id = this.k; for (const n in this.v) if (n !== id && this.v[n].shown) { this.v[n].off(); this.v[n].shown = false; this.kit.clear(); } if (!id) return; const v = this.get(id); v.shown = true; this.kit.start(); v.update(st, dt, this.kit); this.kit.end(dt); }
  lean(c, q, dt, bars) { const on = this.rare.on; if (on) this.v[on.constructor.id]?.lean?.(c, q, dt, bars); }
  fx(n, d, p) { const on = this.rare.on, v = on && this.v[on.constructor.id]; return v?.fx?.(n, d, p, this.kit) || [0, 0, 0, 0]; }
}
