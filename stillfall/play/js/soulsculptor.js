// the soul stage's creatures are sculpted here, out of the way of the flying. See soulbeasts.js
import { soulBeast } from './soulbeasts.js';
onmessage = (e) => { const k = e.data, g = soulBeast(k), a = {}, tr = []; for (const n in g.attributes) { const q = g.attributes[n]; a[n] = [q.array, q.itemSize]; tr.push(q.array.buffer); } const i = new Uint32Array(g.index.array); tr.push(i.buffer); postMessage({ k, a, i }, tr); };
