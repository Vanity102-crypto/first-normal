// The seated one is sculpted off to one side, a piece at a time, so flying never waits for it. See budsculpt.js
import { sculpt } from './budsculpt.js';
onmessage = ({ data }) => { const r = sculpt(data.k, data.H); postMessage({ k: data.k, ...r }, [r.pos.buffer, r.nor.buffer, r.ao.buffer, r.idx.buffer]); };
