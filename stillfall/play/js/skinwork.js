// Unpacks the seated mountain of Hush (mountskin.js unpack) off to one side, so the flight never waits for it
import { unpack } from './mountskin.js';
onmessage = async () => {
  try { const d = await unpack(), tr = []; for (const k in d.g) for (const a of Object.values(d.g[k])) tr.push(a.buffer); for (const k in d.m) tr.push(d.m[k].im); postMessage(d, tr); }
  catch (e) { postMessage({ err: String(e && e.message || e) }); }
};
