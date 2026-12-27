// The level maker's checks, off to one side so building never waits for them. See check.js
import { check } from './check.js';
onmessage = ({ data }) => { let r = null; try { r = check(data.l, data.o); } catch (e) { r = { err: String(e) }; } postMessage({ id: data.id, what: data.o?.what, r }); };
