// The Droplet screen: every shape turning in a little picture of its own, what it takes to earn it and how close you are,
// the medal times for every world, and the old colors for the droplet itself.
// The pictures come from a second, small renderer that only runs while this screen is open.
import * as THREE from './three.module.js';
import { shape, vertex, fragment, SHAPES } from './forms.js';
import { FORMS, MNAME, clock } from './medals.js';
const col = (h, k = 1) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r * k, c.g * k, c.b * k); };
const haloFS = `uniform vec3 uCore; uniform float uLock; void main(){ vec3 c=uLock>.5?vec3(.05,.055,.08):uCore*1.3; c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`;
const haloVS = 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
export const MCOL = ['', '#d6915a', '#dfe6ef', '#ffd35e'];

// the turning pictures
class Shelf {
  constructor(V) { this.V = V; this.g = {}; this.cards = []; this.on = false; this.a = 0; }
  start() {
    if (!this.r) { const c = document.createElement('canvas'); try { this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { this.r = null; return; } this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.setClearColor(0, 0); this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, 0.5, 80); this.cam.position.set(0, 4.0, 12.2); this.cam.lookAt(0, 0.1, 0); }
    if (this.on) return; this.on = true; let last = performance.now(); const loop = (t) => { if (!this.on) return; if (!document.getElementById('fin')?.classList.contains('on')) { this.on = false; return; } this.draw(Math.min(0.05, (t - last) / 1000)); last = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }
  model(id, tint, core) {
    let o = this.g[id]; if (!o) { const U = { uTime: { value: 0 }, uLock: { value: 0 }, uTex: this.V.U.uTex, uCore: { value: new THREE.Vector3() }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uCharge: { value: 0.25 }, uGone: { value: 0 } }, soft = id === 'wisp';
      const look = new THREE.ShaderMaterial({ vertexShader: vertex(id), fragmentShader: fragment(id, true), uniforms: U, side: THREE.DoubleSide, transparent: soft, depthWrite: !soft }), halo = new THREE.ShaderMaterial({ vertexShader: haloVS, fragmentShader: haloFS, uniforms: { uCore: U.uCore, uLock: U.uLock } });
      const m = shape(id, look, halo), w = new THREE.Group(); m.position.z = -0.7; w.add(m); this.scene.add(w); o = this.g[id] = { w, m, U, core: m.userData.F.core }; }
    o.U.uCore.value.copy(core || o.core); if (tint) o.U.uTint.value.copy(tint); return o;
  }
  draw(dt) {
    if (!this.r) return; this.a += dt * 0.7; const px = Math.min(2, devicePixelRatio || 1);
    for (const c of this.cards) { const e = c.cv, r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) continue; const n = Math.round(r.width * px); if (e.width !== n) { e.width = e.height = n; } if (this.size !== n) { this.size = n; this.r.setSize(n, n, false); }
      for (const k in this.g) this.g[k].w.visible = false; const o = this.model(c.id, c.tint, c.core); o.w.visible = true; o.U.uLock.value = c.lock ? 1 : 0; o.U.uTime.value += dt; o.w.rotation.y = this.a + c.off; o.w.rotation.x = 0.08 * Math.sin(this.a * 0.8 + c.off);
      for (const [i, rg] of o.m.userData.rings.entries()) rg.rotation.z = this.a * (i ? -1.3 : 0.9);
      this.r.render(this.scene, this.cam); const x = e.getContext('2d'); x.clearRect(0, 0, n, n); x.drawImage(this.r.domElement, 0, 0, n, n); }
  }
}

// g: what main.js hands over. Builds the screen once, and draws it again whenever it opens or something changes
export function Droplet(g) {
  const { V, save, store, medals, FINISHES, snd, WORLDS, ORDER, $ } = g, shelf = new Shelf(V), box = $('fin').querySelector('.box');
  const h = (t) => { const e = document.createElement('h3'); e.className = 'fh'; e.textContent = t; return e; };
  const shp = document.createElement('div'), med = document.createElement('div'), cl = h('Color'); shp.className = 'shp'; med.className = 'mdt';
  box.insertBefore(h('Shape'), $('fins')); box.insertBefore(shp, $('fins')); box.insertBefore(h('Medals'), $('fins')); box.insertBefore(med, $('fins')); box.insertBefore(cl, $('fins'));
  const form = () => (SHAPES[save.form] && medals.got(FORMS.find((f) => f.id === save.form) || FORMS[0]) ? save.form : 'drop');
  function pick(id) { save.form = id; store(); V.skin.set(id); snd.ev('ui', FORMS.findIndex((f) => f.id === id)); draw(); }
  function draw() {
    const fresh = medals.fresh(), now = form(), f0 = FINISHES[save.fin] || FINISHES[0];
    shp.textContent = ''; shelf.cards = [];
    FORMS.forEach((f, j) => { const got = medals.got(f), [txt, k] = medals.progress(f), b = document.createElement('button'), cv = document.createElement('canvas'); b.setAttribute('aria-pressed', f.id === now); b.setAttribute('aria-disabled', !got); b.setAttribute('aria-label', `${f.name}. ${got ? (f.id === now ? 'Flying now' : 'Yours') : f.rule + (txt ? '. ' + txt : '')}`);
      const s = document.createElement('span'); s.innerHTML = `<b></b><small></small>${got ? '' : '<i class="bar"><i></i></i>'}<small class="pg"></small>`; s.querySelector('b').textContent = f.name + (fresh.includes(f.id) ? ' \u2022' : ''); s.querySelector('small').textContent = got ? (f.id === now ? 'Flying now' : f.id === 'drop' ? 'Pick a color below' : 'Yours') : f.rule; s.querySelector('.pg').textContent = got ? '' : txt; if (!got) s.querySelector('.bar i').style.width = Math.round(k * 100) + '%';
      b.append(cv, s); b.onclick = () => { if (got && f.id !== now) pick(f.id); }; shp.append(b);
      shelf.cards.push({ cv, id: f.id, lock: !got, off: j * 0.7, tint: f.id === 'drop' ? col(f0.tint) : null, core: f.id === 'drop' ? col(...f0.core) : null }); });
    // the medal times, world by world, in the order you meet them
    med.textContent = ''; for (const w of ORDER.filter((k) => k <= 10)) { const m = medals.times(w), got = save.md[w] || 0, b = save.mt?.[w] ?? save.wb?.[w], far = ORDER.indexOf(w) > save.far, r = document.createElement('div'); if (!m) continue;
      r.innerHTML = `<i class="md" style="--m:${MCOL[got] || 'transparent'}"></i><b></b><span class="bt"></span><span class="ms"></span>`; r.querySelector('b').textContent = WORLDS[w].name; r.querySelector('.bt').textContent = far ? 'Further on' : b ? clock(b) : 'Not flown yet'; r.setAttribute('aria-label', `${WORLDS[w].name}. ${got ? MNAME[got] + ' medal' : 'No medal yet'}. Gold ${clock(m[0])}, silver ${clock(m[1])}, bronze ${clock(m[2])}`);
      r.querySelector('.ms').innerHTML = m.map((t, i) => `<span style="--m:${MCOL[3 - i]}"${got >= 3 - i ? ' class="y"' : ''}>${clock(t)}</span>`).join(''); med.append(r); }
    cl.textContent = now === 'drop' ? 'Color' : 'Color, for the droplet';
    medals.look(); g.redraw?.(); shelf.start();
  }
  return { draw, pick, form };
}
