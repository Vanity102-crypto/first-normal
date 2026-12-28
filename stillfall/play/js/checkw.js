// The level maker's checks and its slow sums, off to one side so building never waits for them. See check.js and makergen.js
import './solids.js';
import { check } from './check.js';
import { ready1, rings } from './makergen.js';
onmessage = ({ data }) => { let r = null; try { r = data.make ? ready1(data.make) : data.rings ? rings(...data.rings) : check(data.l, data.o); } catch (e) { r = { err: String(e) }; } postMessage({ id: data.id, what: data.o?.what, r }); };
