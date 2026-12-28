// Talks to the Far Shore's server (stillfall-backend). Nobody signs up: the browser makes up a long random key the first time it is needed and keeps it,
// and the server only ever stores a print of it. If the server is off, slow or gone, every call here says so quickly and the game goes on without it.
export const API = globalThis.STILLFALL_API ?? 'https://kzkprcvyyooaignmhujs.supabase.co/functions/v1/stillfall';
const WHO = 'stillfall-shore', ALPH = 'ABCDEFGHJKMNPQRSTVWXYZ23456789', SHAPE = /^STIL(-[A-HJKMNP-TV-Z2-9]{5}){4}$/;
export const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
let me = read(WHO, {}); if (!me || typeof me !== 'object') me = {};
const make = () => { let s = ''; while (s.length < 20) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < ALPH.length * 8 && s.length < 20) s += ALPH[b % ALPH.length]; return 'STIL-' + s.match(/.{5}/g).join('-'); };
export const you = { get key() { return me.key || ''; }, get name() { return me.name || ''; }, set name(n) { me.name = n || ''; write(WHO, me); }, use(k) { k = String(k).trim().toUpperCase(); if (!SHAPE.test(k)) return false; me = { key: k, name: '' }; return write(WHO, me) || true; }, forget() { me = {}; write(WHO, me); } };
// what went wrong. off: nobody answered. Otherwise the server answered and said why
export class Trouble extends Error { constructor(m, off, status) { super(m); this.off = !!off; this.status = status; } }
let quiet = 0; // after nobody answered, flights stop asking for a minute
export const down = () => !API || Date.now() < quiet;
export async function ask(method, path, body, wait = 10000) {
  if (!API) throw new Trouble('off', true); if (method !== 'GET' && !me.key) { me.key = make(); write(WHO, me); }
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), wait); let r, j;
  try { r = await fetch(API + path, { method, signal: stop.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { ...(me.key ? { 'x-stillfall-key': me.key } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }); j = await r.json(); if (!j || typeof j !== 'object') throw 0; } catch { quiet = Date.now() + 60000; throw new Trouble('off', true); } finally { clearTimeout(t); }
  quiet = 0; if (r.status >= 500 || !r.ok && !j.error) throw new Trouble('off', true, r.status); if (!r.ok) throw new Trouble(String(j.error), false, r.status); return j;
}
