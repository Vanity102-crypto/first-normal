// Unpacks the sculpture of the seated mountain (buddata.js, made by dev/bud2) the first time it is wanted, and works out what bends with what.
import * as THREE from './three.module.js';
import { FING } from './mountain.js';
// the browser reads it off to one side if it can
const un = async (b) => { try { return new Uint8Array(await (await fetch('data:application/octet-stream;base64,' + b)).arrayBuffer()); } catch { return Uint8Array.from(atob(b), (c) => c.charCodeAt(0)); } };
// this is done while you are flying, so it stops for a breath every few milliseconds
let t0 = 0; const breath = async () => { if (performance.now() - t0 < 3) return; await new Promise((r) => setTimeout(r, 0)); t0 = performance.now(); };
let got = null;
export function skins() { return got || (got = load().catch((e) => { console.warn('mountain', e); got = null; throw e; })); }
async function load() {
  const { HEAD, SKIN, PIC } = await import('./buddata.js'), raw = new Uint8Array(await new Response(new Blob([await un(SKIN)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), G = {}, M = {};
  for (const k in HEAD) { const h = HEAD[k], n = h.v, m = h.i; let o = h.o; const u16 = (c) => { const a = new Uint16Array(c); for (let i = 0; i < c; i++) a[i] = raw[o + i] | raw[o + c + i] << 8; o += c * 2; return a; };
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), A = new Float32Array(n * 2), B = new Float32Array(n * 3), I = new Uint16Array(m);
    for (let c = 0; c < 3; c++) { const d = u16(n); let v = 0; for (let i = 0; i < n; i++) { v = (v + ((d[i] >> 1) ^ -(d[i] & 1))) & 65535; P[i * 3 + c] = h.lo[c] + v / 65535 * h.s; } await breath(); }
    { const e = u16(m); let hw = -1; for (let i = 0; i < m; i++) { if (e[i] === 0) I[i] = ++hw; else I[i] = hw - e[i] + 1; } } await breath();
    for (let i = 0; i < n; i++) { let x = (raw[o + i] - 128) / 127, y = (raw[o + n + i] - 128) / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), b = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = a; y = b; } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; A[i * 2] = raw[o + n * 2 + i] / 255; A[i * 2 + 1] = raw[o + n * 3 + i] / 255; if (!(i & 2047)) await breath(); }
    const w = BEND[k]; if (w) for (let i = 0; i < n; i++) { const q = w(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); B[i * 3] = q[0]; B[i * 3 + 1] = q[1]; B[i * 3 + 2] = q[2]; if (!(i & 1023)) await breath(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aO', new THREE.BufferAttribute(A, 2)); g.setAttribute('aB', new THREE.BufferAttribute(B, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); G[k] = g;
    for (const [s, key] of [['m', k], ['mb', k + 'b']]) if (h[s]) { const im = await createImageBitmap(new Blob([await un(PIC[key])], { type: 'image/jpeg' }), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = new THREE.Texture(im); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; M[key] = { t, r: h[s] }; }
    await new Promise((r) => setTimeout(r, 0)); }
  return { G, M };
}
// ---------- what bends. Every point goes with one bone or is shared between two: [bone, the other one, how much of the other]
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// a finger's three bones, from the sculpture
const LEN = [[0.0410, 0.0256, 0.0199], [0.0479, 0.0308, 0.0222], [0.0450, 0.0285, 0.0217], [0.0359, 0.0228, 0.0188]];
export const JOINT = [0, 1, 2, 3].map((f) => { const [x, y, a] = FING[f], s = Math.sin(a), c = Math.cos(a); let L = 0; return [0, 1, 2].map((k) => { const p = [x + s * L, y - c * L, 0.002 + L * 0.05]; L += LEN[f][k]; return p; }); });
export const THUMBJ = [[-0.026, -0.022, 0.006], [-0.0555, -0.0520, 0.0135], [-0.0740, -0.0800, 0.0165]];
const BEND = {
  hand: (x, y) => { // bones: 0 the palm, 1 to 12 the fingers, 13 to 15 the thumb
    { const a = THUMBJ[0], b = [-0.0840, -0.1010], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), t = ((x - a[0]) * dx + (y - a[1]) * dy) / L, d = Math.abs((x - a[0]) * dy - (y - a[1]) * dx) / L; if (x < -0.034 && t > 0.012 && d < 0.021 && y > -0.112 && (x < -0.0505 || y > -0.075)) { const t1 = 0.042, t2 = 0.0755; if (t < t1 - 0.008) return [0, 13, sm(0.010, 0.034, t)]; if (t < t2 - 0.006) return [13, 14, sm(t1 - 0.008, t1 + 0.008, t)]; return [14, 15, sm(t2 - 0.006, t2 + 0.006, t)]; } }
    if (y > -0.088) return [0, 0, 0]; let bf = 0, bd = 9, bt = 0; for (let f = 0; f < 4; f++) { const [fx, fy, a] = FING[f], s = Math.sin(a), c = Math.cos(a), dx = x - fx, dy = y - fy, t = dx * s - dy * c, d = Math.abs(dx * c + dy * s); if (d < bd) { bd = d; bf = f; bt = t; } }
    const b = 1 + bf * 3, l = LEN[bf]; if (bt < l[0] * 0.6) return [0, b, sm(-0.010, 0.010, bt)]; if (bt < l[0] + l[1] * 0.55) return [b, b + 1, sm(l[0] - 0.006, l[0] + 0.006, bt)]; return [b + 1, b + 2, sm(l[0] + l[1] - 0.005, l[0] + l[1] + 0.005, bt)]; },
  arm: (x, y) => [0, 1, sm(-0.255, -0.385, y)].map((v, i) => i === 2 ? 1 - sm(-0.385, -0.255, y) : v),
  bare: (x, y) => [0, 1, sm(-0.255, -0.385, y)].map((v, i) => i === 2 ? 1 - sm(-0.385, -0.255, y) : v),
  monk: (x, y) => { const X = Math.abs(x), o = x > 0 ? 3 : 1; if (y < 0.64 && X < 0.21 && !(y > 0.60 && X > 0.14)) return [0, 0, 0]; if (X < 0.19) return [0, o, sm(0.085, 0.145, X)]; return [o, o + 1, sm(0.225, 0.285, X)]; },
};
