// Runs the game's own modules in Node with a software GL, no browser. PLAY=dir of play/, W,H size, Q=query string
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const require = createRequire(import.meta.url); const createGL = require('gl'), { JSDOM } = require('jsdom'), { PNG } = require('pngjs');
export const PLAY = process.env.PLAY || new URL('../../../stillfall/play', import.meta.url).pathname; export let W = +(process.env.W || 640), H = +(process.env.H || 360);
const html = fs.readFileSync(PLAY + '/index.html', 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
const dom = new JSDOM(html, { url: 'http://localhost/stillfall/play/' + (process.env.Q || ''), pretendToBeVisual: false }); const win = dom.window, doc = win.document;
Object.defineProperty(win, 'innerWidth', { value: W, configurable: true }); Object.defineProperty(win, 'innerHeight', { value: H, configurable: true });
const fake = () => { const f = function () {}; const p = new Proxy(f, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === 'length' ? 0 : k === Symbol.iterator ? undefined : k in t && k !== 'name' ? t[k] : (t[k] = fake()), set: (t, k, v) => { t[k] = v; return true; }, apply: () => fake(), construct: () => fake() }); return p; };
const gl = createGL(W, H, { preserveDrawingBuffer: true, antialias: false, depth: !!process.env.DEPTH, stencil: false, alpha: false }, { contextType: 'webgl2' });
const ctx2d = () => new Proxy({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), getImageData: (a, b, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), measureText: () => ({ width: 100 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) }, { get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
win.HTMLCanvasElement.prototype.getContext = function (k) { if (k === '2d') return ctx2d(); if (this.id === 'c') return gl; return null; };
const cv = doc.getElementById('c'); Object.defineProperty(cv, 'clientWidth', { value: W }); Object.defineProperty(cv, 'clientHeight', { value: H }); let cw = W, ch = H; Object.defineProperty(cv, 'width', { get: () => cw, set: (v) => { cw = v; } }); Object.defineProperty(cv, 'height', { get: () => ch, set: (v) => { ch = v; } });
gl.canvas ??= cv;
// canvas pictures (names on gates) go up as plain pixels
{ const t2 = gl.texImage2D.bind(gl), s2 = gl.texSubImage2D.bind(gl), px = (s) => s && s.tagName === 'CANVAS' ? new Uint8Array(s.width * s.height * 4) : null;
  gl.texImage2D = (...a) => { const s = a[a.length - 1], d = px(s); return d ? t2(a[0], a[1], a[2], s.width, s.height, 0, a[a.length - 3], a[a.length - 2], d) : t2(...a); };
  gl.texSubImage2D = (...a) => { const s = a[a.length - 1], d = px(s); return d ? s2(a[0], a[1], a[2], a[3], s.width, s.height, a[a.length - 3], a[a.length - 2], d) : s2(...a); }; }
win.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); const G = globalThis; const set = (k, v) => Object.defineProperty(G, k, { value: v, writable: true, configurable: true });
for (const k of ['document', 'location', 'localStorage', 'HTMLElement', 'HTMLCanvasElement', 'Node', 'Event', 'CustomEvent', 'KeyboardEvent', 'getComputedStyle', 'history', 'Image']) set(k, win[k]); set('window', G); set('self', G); set('navigator', { userAgent: 'node', maxTouchPoints: 0, getGamepads: () => [], language: 'en' }); set('matchMedia', win.matchMedia); set('innerWidth', W); set('innerHeight', H); set('devicePixelRatio', 1);
set('addEventListener', win.addEventListener.bind(win)); set('removeEventListener', win.removeEventListener.bind(win)); set('dispatchEvent', win.dispatchEvent.bind(win)); set('requestAnimationFrame', (f) => 0); set('cancelAnimationFrame', () => {}); set('screen', { orientation: fake(), width: W, height: H });
set('AudioContext', class { constructor() { return fake(); } }); set('webkitAudioContext', G.AudioContext); Object.defineProperty(doc, 'fonts', { value: { check: () => true, load: () => Promise.resolve([]), ready: Promise.resolve() } });
set('WebGL2RenderingContext', gl.constructor);
G.__test = true; if (process.env.SAVE) localStorage.setItem('stillfall1', process.env.SAVE);
const warn = console.warn; console.warn = (...a) => { if (!/KHR_parallel|AudioContext|X4122|X3/.test(String(a[0]))) warn(...a.map((x) => String(x).slice(0, 1500))); };
export { gl, win, doc };
// a picture of what is on the canvas, or of a float target
export function shot(file, t) { gl.finish(); let px, w = W, h = H; if (t) { const r = G.__sf.V.r; w = t.width; h = t.height; const f = new Uint16Array(w * h * 4); r.readRenderTargetPixels(t, 0, 0, w, h, f); px = f; } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); } const p = new PNG({ width: w, height: h }); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = ((h - 1 - y) * w + x) * 4, b = (y * w + x) * 4; p.data[b] = px[a]; p.data[b + 1] = px[a + 1]; p.data[b + 2] = px[a + 2]; p.data[b + 3] = 255; } fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, PNG.sync.write(p)); G.__sf?.V?.r?.state?.reset?.(); }
export const load = (f) => import(pathToFileURL(PLAY + '/js/' + f).href);
