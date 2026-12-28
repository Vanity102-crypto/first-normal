// builds the pieces of the fight with Klin off to one side of the flying (klinview.js asks for them): all at once on the game's own thread they stop the picture for a fifth of a second
import { pieces } from './klinhost.js';
onmessage = ({ data }) => {
  const out = {}, tr = new Set();
  for (const [k, f] of Object.entries(pieces(data.q, data.holes))) { const g = f(), a = {}; for (const n in g.attributes) { const q = g.attributes[n]; a[n] = [q.array, q.itemSize, !!q.isInstancedBufferAttribute]; tr.add(q.array.buffer); } const i = g.index?.array || null; if (i) tr.add(i.buffer); out[k] = { a, i, inst: !!g.isInstancedBufferGeometry, n: g.instanceCount }; }
  postMessage(out, [...tr]);
};
