// Sculpting takes a moment, so it is done here, out of the way of the flying. The creatures, and the places under the beams (landmarks.js)
import { creature } from './creatures.js';
import { PLACES, merged } from './landmarks.js';
const send = (head, g) => { const a = {}, tr = []; for (const n in g.attributes) { const q = g.attributes[n]; a[n] = [q.array, q.itemSize]; tr.push(q.array.buffer); } let i = null; if (g.index) { i = new Uint32Array(g.index.array); tr.push(i.buffer); } postMessage({ ...head, a, i }, tr); };
onmessage = (e) => { const k = e.data; if (k && k.place) { const [w, n, key] = k.place; send({ pk: key }, merged(PLACES[w][n]())); } else send({ k }, creature(k)); };
