// builds one of the beings off to one side of the flying (beings.js asks for it)
import { MADE } from './beingmade.js';
onmessage = ({ data }) => { const o = MADE[data](); postMessage(o, [...new Set(Object.values(o).filter((a) => a && a.buffer).map((a) => a.buffer))]); };
