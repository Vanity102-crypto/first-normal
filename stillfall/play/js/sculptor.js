// Sculpting takes a moment, so it is done here, out of the way of the flying
import { creature } from './creatures.js';
onmessage = (e) => { const k = e.data, g = creature(k), a = {}, tr = []; for (const n in g.attributes) { const q = g.attributes[n]; a[n] = [q.array, q.itemSize]; tr.push(q.array.buffer); } const i = new Uint32Array(g.index.array); tr.push(i.buffer); postMessage({ k, a, i }, tr); };
