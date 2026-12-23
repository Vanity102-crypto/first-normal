/* First Normal school server. Standard web Request in, Response out. Each player owns one document per collection
   and can only write their own. Editors can also write the "featured" document (weekly case, hidden posts). */
class Bad extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,x-school-key', 'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS', 'access-control-max-age': '86400' };
const reply = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const ALPH = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
function newKey() { let s = ''; while (s.length < 20) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < ALPH.length * 8 && s.length < 20) s += ALPH[b % ALPH.length]; return 'NORM-' + s.match(/.{5}/g).join('-'); }
const SLURS = ['nigg', 'fagg', 'kike', 'tranny', 'wetback', 'chink', 'rape'], NAMES = [...SLURS, 'fuck', 'shit', 'cunt', 'bitch', 'nazi', 'hitler', 'porn', 'penis', 'vagina', 'slut', 'whore', 'admin', 'moderator', 'firstnormal'];
const plain = s => s.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't');
function cleanHandle(v) { const h = String(v ?? '').trim(); if (!/^[A-Za-z0-9_]{3,24}$/.test(h)) throw new Bad('Use 3 to 24 letters, numbers or underscores.'); if (NAMES.some(w => plain(h).includes(w))) throw new Bad('Pick a different handle.'); return h; }
// size limit in characters, whether links are allowed, and how many writes a player gets an hour
const COLL = { runs: [30000, false, 40], votes: [200, false, 30], profiles: [2000, false, 60], workshop: [120000, true, 20], reviews: [20000, true, 60], comments: [40000, false, 40], reports: [12000, false, 60] };
function checkText(v, links) {
  if (typeof v === 'string') { if (!links && /https?:\/\/|www\./i.test(v)) throw new Bad('Links are not allowed here.'); if (v.toLowerCase().split(/[^a-z]+/).some(w => SLURS.some(s => w.startsWith(s) && !/^(rapeseed|chinks?)$/.test(w)))) throw new Bad('That wording is not allowed here.'); }
  else if (v && typeof v === 'object') Object.values(v).forEach(x => checkText(x, links));
}
export function makeApi(sql, { salt = 'school', now = () => Date.now() } = {}) {
  async function limit(who, max, secs) { const slot = Math.floor(now() / 1000 / secs) * 100000 + secs; const [r] = await sql`insert into school.hits(who,slot) values(${who},${slot}) on conflict(who,slot) do update set n=school.hits.n+1 returning n`; if (r.n > max) throw new Bad('Too many tries. Wait a little and try again.', 429); }
  async function player(req, need = true) {
    const k = req.headers.get('x-school-key'); if (!k) { if (need) throw new Bad('Sign in first.', 401); return null; }
    const [u] = await sql`select id,handle,admin,banned from school.users where key_hash=${await sha(k.trim().toUpperCase())}`;
    if (!u) throw new Bad("That key doesn't match an account.", 401); if (u.banned && need) throw new Bad('This account can no longer post.', 403); return u;
  }
  const routes = {
    async 'POST /join'(req, b, ip) {
      const h = cleanHandle(b.handle); await limit('new:' + ip, 40, 3600); const key = newKey(); // a classroom shares one address, so this is generous
      const [u] = await sql`insert into school.users(handle,handle_key,key_hash) values(${h},${h.toLowerCase()},${await sha(key)}) on conflict(handle_key) do nothing returning id,handle`;
      if (!u) throw new Bad('That handle is taken.', 409); return { id: u.id, handle: u.handle, key };
    },
    async 'GET /me'(req, b, ip) { await limit('me:' + ip, 300, 3600); const u = await player(req, false); if (!u) throw new Bad('Sign in first.', 401); const [r] = await sql`select private from school.users where id=${u.id}`; return { id: u.id, handle: u.handle, admin: u.admin, private: r.private }; },
    async 'PUT /me'(req, b) { const u = await player(req); await limit('sv:' + u.id, 400, 3600); await sql`update school.users set private=${sql.json({ json: String(b.json ?? ''), at: now() })} where id=${u.id}`; return { ok: true }; },
    async 'DELETE /me'(req) { const u = await player(req, false); if (!u) throw new Bad('Sign in first.', 401); await sql`delete from school.users where id=${u.id}`; return { ok: true }; },
    async 'GET /all'(req) {
      const u = await player(req, false).catch(() => null);
      const rows = await sql`select d.coll,d.user_id as id,d.data from school.docs d join school.users u on u.id=d.user_id where not u.banned order by d.updated_at desc limit 6000`;
      const [f] = await sql`select data from school.featured where id='main'`; const fd = f?.data || { weekly: '', hidden: [] };
      const out = { runs: [], votes: [], profiles: [], workshop: [], reviews: [], comments: [], reports: [] }, seen = {};
      for (const r of rows) { if (r.coll === 'reports') { for (const k of new Set(Array.isArray(r.data.items) ? r.data.items : [])) if (typeof k === 'string') seen[k] = (seen[k] || 0) + 1; if (!u?.admin && r.id !== u?.id) continue; } out[r.coll].push({ id: r.id, data: r.data }); }
      // three different people reporting a post hides it until an editor looks
      const auto = Object.keys(seen).filter(k => seen[k] >= 3 && !(fd.cleared || []).includes(k));
      out.featured = [{ id: 'main', data: { ...fd, hidden: [...new Set([...(fd.hidden || []), ...auto])] } }]; return out;
    },
    async 'PUT /doc'(req, b) {
      const u = await player(req), d = b.data; if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Bad('Bad request.');
      if (b.coll === 'featured') {
        if (!u.admin) throw new Bad('Editors only.', 403);
        const [o] = await sql`select data from school.featured where id='main'`, had = o?.data?.hidden || [], hidden = (Array.isArray(d.hidden) ? d.hidden : []).filter(x => typeof x === 'string').slice(-500);
        const cleared = [...new Set([...(o?.data?.cleared || []), ...(b.shown || []).filter(k => typeof k === 'string' && !hidden.includes(k)), ...had.filter(k => !hidden.includes(k))])].filter(k => !hidden.includes(k)).slice(-500);
        const v = { weekly: String(d.weekly || '').slice(0, 40), hidden, cleared }; await sql`insert into school.featured(id,data) values('main',${sql.json(v)}) on conflict(id) do update set data=excluded.data`; return { ok: true };
      }
      const c = COLL[b.coll]; if (!c) throw new Bad('Unknown collection.'); if (JSON.stringify(d).length > c[0]) throw new Bad('That is too long.', 413);
      await limit(b.coll + ':' + u.id, c[2], 3600); checkText(d, c[1]);
      if (b.coll === 'profiles') { const h = cleanHandle(d.handle); if (h !== u.handle) await sql`update school.users set handle=${h},handle_key=${h.toLowerCase()} where id=${u.id}`.catch(e => { if (e.code === '23505') throw new Bad('That handle is taken.', 409); throw e; }); d.handle = h; }
      await sql`insert into school.docs(coll,user_id,data) values(${b.coll},${u.id},${sql.json(d)}) on conflict(coll,user_id) do update set data=excluded.data,updated_at=now()`; return { ok: true };
    },
    async 'DELETE /doc'(req, b) { const u = await player(req, false); if (!u) throw new Bad('Sign in first.', 401); await sql`delete from school.docs where coll=${String(b.coll)} and user_id=${u.id}`; return { ok: true }; }
  };
  return async req => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      const path = new URL(req.url).pathname.replace(/^.*?\/school(?=\/|$)/, '').replace(/\/+$/, '') || '/'; if (path === '/') return reply({ ok: true });
      const f = routes[`${req.method} ${path}`]; if (!f) throw new Bad('Not found.', 404);
      const ip = (await sha(salt + (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() + Math.floor(now() / 864e5))).slice(0, 24); await limit('all:' + ip, 900, 60);
      if (Math.random() < .01) await sql`delete from school.hits where at<now()-interval '2 days'`;
      let b = {}; if (req.method !== 'GET') { const t = await req.text(); if (t.length > 600000) throw new Bad('Too large.', 413); try { b = JSON.parse(t || '{}'); } catch (e) { throw new Bad('Bad request.'); } if (!b || typeof b !== 'object') throw new Bad('Bad request.'); }
      return reply(await f(req, b, ip));
    } catch (e) { if (e instanceof Bad) return reply({ error: e.message }, e.status); console.error(e); return reply({ error: 'Server error.' }, 500); }
  };
}
