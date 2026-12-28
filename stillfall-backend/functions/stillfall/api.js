/* The Far Shore's server: levels people made in Stillfall. Standard web Request in, Response out, so it runs on Supabase Edge Functions
   and in plain Node for testing. rules.js is packed from the game's own files (rules.mjs), so a level is checked here exactly as the game checks it. */
import { clean, print, picOf, guess, LEAST, KIT } from './rules.js';
import { tidy, wrong, rude, contact } from './words.js';
class Bad extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
const ALPH = 'ABCDEFGHJKMNPQRSTVWXYZ23456789', KEY = /^STIL(-[A-HJKMNP-TV-Z2-9]{5}){4}$/, CODE = /^[A-Z0-9]{6}$/, UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,x-stillfall-key', 'access-control-allow-methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS', 'access-control-max-age': '86400' };
const reply = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const code = () => { let s = ''; while (s.length < 6) for (const b of crypto.getRandomValues(new Uint8Array(12))) if (b < ALPH.length * 8 && s.length < 6) s += ALPH[b % ALPH.length]; return s; };
const RESERVED = ['stillfall', 'firstnormal', 'admin', 'administrator', 'moderator', 'official', 'traveler'];
export const WHY = ['rude', 'copied', 'broken', 'unfair', 'other'], HOLD = 3, RATED = 15, MOST = 40, PAGE = 24, BIG = 90000, TRIES = 20;
function playerName(v) {
  const name = tidy(v); if (!/^[A-Za-z0-9][A-Za-z0-9 _.-]{1,14}[A-Za-z0-9]$/.test(name)) throw new Bad('Names are 3 to 16 letters, numbers, spaces, dots or dashes.');
  const key = name.toLowerCase().replace(/[ _.-]/g, ''); if (key.length < 3) throw new Bad('That name is too short.');
  if (RESERVED.includes(key) || rude(name) || contact(name)) throw new Bad('Pick a different name.'); return { name, key };
}
function words(b) {
  const name = tidy(b.name).slice(0, 22), line = tidy(b.line).slice(0, 70); if (name.length < 2 || !/[\p{L}\p{N}]/u.test(name)) throw new Bad('Give the level a name first.');
  const w = wrong(name, 'The name') || wrong(line, 'The line'); if (w) throw new Bad(w); return { name, line };
}
// a level somebody sent, through the game's own rules. If the rules had to throw something away, the page it came from is older or newer than this server
function level(b) {
  const d = b.level; if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Bad('There is no level in that.'); const l = clean(d); if (!l) throw new Bad('There is no level in that.');
  if (Array.isArray(d.things) && d.things.length !== l.things.length || Array.isArray(d.sec) && d.sec.length !== l.sec.length) throw new Bad('Something in this level is new to the server. Reload the page and try again.');
  if (!l.things.length) throw new Bad('Put something down in it first.'); if (JSON.stringify(l).length > BIG) throw new Bad('That level is too big.', 413); return l;
}

// a JPEG out of its base64, of exactly the right size, looked at before anything is unpacked
export const PW = 960, PH = 540;
function jpegOf(t) {
  const no = () => { throw new Bad('That is not a picture from the maker.'); }; if (typeof t !== 'string' || t.length < 4000 || t.length > 175000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(t)) no(); let u; try { u = Uint8Array.from(atob(t), (c) => c.charCodeAt(0)); } catch { no(); }
  if (u[0] !== 0xff || u[1] !== 0xd8 || u[2] !== 0xff || u.at(-2) !== 0xff || u.at(-1) !== 0xd9) no(); let i = 2, seen = 0;
  while (i + 9 < u.length) { if (u[i] !== 0xff) no(); const k = u[i + 1], n = u[i + 2] * 256 + u[i + 3]; if (k === 0xda) break; if (k >= 0xc0 && k <= 0xcf && k !== 0xc4 && k !== 0xc8 && k !== 0xcc) { if (k > 0xc2 || seen++ || u[i + 4] !== 8 || u[i + 5] * 256 + u[i + 6] !== PH || u[i + 7] * 256 + u[i + 8] !== PW || u[i + 9] !== 3) no(); } if (n < 2) no(); i += 2 + n; } if (!seen) no(); return u;
}
// the picture made anew: only its pixels are kept. null if there is nothing in it. J is jpeg-js, handed in because Deno and Node find it in different places
export const remaker = (J) => (u) => { const q = J.decode(u, { useTArray: true, maxResolutionInMP: 1, maxMemoryUsageInMB: 64, formatAsRGBA: true }); if (q.width !== PW || q.height !== PH) return null; let a = 0, b = 0, n = 0; for (let i = 0; i < q.data.length; i += 404) { const v = q.data[i] * 0.3 + q.data[i + 1] * 0.6 + q.data[i + 2] * 0.1; a += v; b += v * v; n++; } if (b / n - (a / n) ** 2 < 12) return null; return new Uint8Array(J.encode({ data: q.data, width: PW, height: PH }, 82).data); };

// a short print of what the rules do with a level that has one of everything in it, to tell if this server and the game agree (test.mjs prints the right one)
export const proof = async () => { const l = clean({ look: 3, len: 9000, things: Object.keys(KIT).flatMap((k, i) => [[k, i * 9, 300 + i * 90, 9999, 99, 999], [k, -i, 200 + i * 80]]), air: { w: 99, az: -500, sc: '#ABCDEF', fg: 0.123, no: 1 }, eve: { el: 500, mu: 2.4 }, sec: [0, 1, 2, 3, 4].map((k) => ({ at: 1000 + k * 1100, kind: k, look: k * 2, see: k & 1, air: { pw: k * 2 } })) }); return (await sha(print(l) + JSON.stringify(picOf(l)) + guess(l) + LEAST(l.len))).slice(0, 12); };

export function makeApi(sql, { salt = 'stillfall', now = () => Date.now(), remake = null } = {}) {
  // simple limits, counted per scrambled address (or per player) in fixed windows
  async function count(who, secs) { const [r] = await sql`insert into stillfall.hits(who,slot) values(${who + ':' + secs},${Math.floor(now() / 1000 / secs) * secs}) on conflict(who,slot) do update set n=stillfall.hits.n+1 returning n`; return r.n; }
  const limit = async (who, max, secs, say = 'That was a lot at once. Wait a little and try again.') => { if (await count(who, secs) > max) throw new Bad(say, 429); };
  // who is asking. A key nobody has used yet becomes a player the first time it does something worth keeping
  async function player(req, ip, make) {
    const k = (req.headers.get('x-stillfall-key') || '').trim().toUpperCase(); if (!k) { if (make) throw new Bad('Your browser did not send a player key. Reload the page.', 401); return null; }
    if (!KEY.test(k)) throw new Bad('That is not a player key.', 401); const h = await sha(k);
    let [p] = await sql`select id,name,mod,banned from stillfall.players where key_hash=${h}`; if (p || !make) return p || null;
    await limit('new:' + ip, 60, 3600); [p] = await sql`insert into stillfall.players(key_hash) values(${h}) on conflict(key_hash) do update set key_hash=excluded.key_hash returning id,name,mod,banned`; return p;
  }
  const need = (p, k) => { if (!p?.[k]) throw new Bad('That is not yours to change.', 403); };
  // a level as everybody sees it. Never an id, never the key
  const cols = (p) => sql`l.code,l.name,l.line,coalesce(o.name,case when l.owner is null then 'Stillfall' else 'A traveler' end) as by,l.owner is null as house,l.len,l.things,l.looks,l.kinds,l.pic,l.diff,l.tries>=${RATED} as rated,case when l.tries>=${RATED} then round(100.0*l.clears/l.tries)::int end as rate,l.plays,l.clears,l.likes,l.featured_at is not null as featured,(select left(s.sha,8) from stillfall.shots s where s.level_id=l.id) as shot,
    (select min(m.best) from stillfall.marks m where m.level_id=l.id) as best,coalesce(me.liked,false) as liked,me.best as mine_best,coalesce(l.owner=${p?.id ?? null}::uuid,false) as mine,l.state,to_char(l.created_at,'YYYY-MM-DD') as made`;
  const from = (p) => sql`from stillfall.levels l left join stillfall.players o on o.id=l.owner left join stillfall.marks me on me.level_id=l.id and me.player_id=${p?.id ?? null}::uuid`;
  const card = ({ state, ...r }) => r.mine || state !== 'live' ? { ...r, state } : r;
  async function find(c, p) { if (!CODE.test(c)) throw new Bad('No level has that code.', 404); const [l] = await sql`select l.*,coalesce(o.banned,false) as banned from stillfall.levels l left join stillfall.players o on o.id=l.owner where l.code=${c}`; if (!l || (l.state !== 'live' || l.banned) && !(p && (p.mod || l.owner === p.id))) throw new Bad('That level is not here any more.', 404); return l; }
  const rate = (id) => sql`update stillfall.levels set diff=case when tries<${RATED} then guess when clears>=tries*.55 then 0 when clears>=tries*.3 then 1 when clears>=tries*.1 then 2 else 3 end where id=${id}`;
  async function best(id, p) { const rows = await sql`select coalesce(q.name,'A traveler') as name,m.best as ms,m.player_id=${p?.id ?? null}::uuid as you from stillfall.marks m join stillfall.players q on q.id=m.player_id where m.level_id=${id} and m.best is not null and not q.banned order by m.best,m.best_at limit 10`; return rows.map((r) => ({ name: r.name, ms: r.ms, you: !!r.you })); }
  const facts = async (l) => ({ print: await sha(print(l)), pic: picOf(l), guess: guess(l), looks: [...new Set([l.look, ...l.sec.map((q) => q.look)])], kinds: [...new Set(picOf(l).p.map((q) => q[2]))] });
  function finished(b, l) { const ms = b.ms; if (!Number.isInteger(ms) || ms < 1 || ms > 72e5) throw new Bad('Fly it to the end first.'); if (ms < LEAST(l.len)) throw new Bad('That was too fast to be true. Fly it to the end again.'); return ms; }
  const same = async (h, but) => { const [q] = await sql`select code,owner from stillfall.levels where print=${h} and code<>${but || ''}`; if (q) throw new Bad('This exact level is up already. Change something and it is a new one.', 409); };
  const sweep = async () => { if (Math.random() < 0.03) { await sql`delete from stillfall.runs where started_at<now()-interval '2 days'`; await sql`delete from stillfall.hits where slot<${Math.floor(now() / 1000) - 2 * 86400}`; } };

  const routes = {
    // ---- finding levels
    async 'GET /list'(req, b, ip, c, q) {
      const p = await player(req, ip), sort = q.get('sort') || 'featured', page = Math.min(200, Math.max(0, parseInt(q.get('page')) || 0)), text = tidy(q.get('q')).slice(0, 40), look = q.get('look'), kind = q.get('kind'), diff = q.get('diff');
      const int = (v, a, z) => v != null && v !== '' && /^\d{1,2}$/.test(v) && +v >= a && +v <= z ? +v : null, W = int(look, 0, 10), K = int(kind, 0, 4), D = int(diff, 0, 3), like = '%' + text.replace(/[\\%_]/g, '\\$&') + '%';
      const by = { featured: sql`l.featured_at desc nulls last,l.likes desc,l.created_at desc`, popular: sql`(l.likes*4+l.clears+l.plays*.5)::float8/sqrt(extract(epoch from now()-l.created_at)::float8/86400+14) desc,l.created_at desc`, new: sql`l.created_at desc`, random: sql`random()` }[sort]; if (!by) throw new Bad('Unknown list.');
      const rows = await sql`with f as (select l.id,row_number() over(order by ${by}) as at from stillfall.levels l left join stillfall.players o on o.id=l.owner where l.state='live' and not coalesce(o.banned,false) ${sort === 'featured' && !text ? sql`and l.featured_at is not null` : sql``} ${sort === 'popular' && !text ? sql`and l.plays>0` : sql``}
        ${text ? CODE.test(text.toUpperCase()) ? sql`and (l.code=${text.toUpperCase()} or l.name ilike ${like} or o.name ilike ${like})` : sql`and (l.name ilike ${like} or o.name ilike ${like} or l.owner is null and 'Stillfall' ilike ${like})` : sql``} ${W != null ? sql`and ${W}=any(l.looks)` : sql``} ${K != null ? sql`and ${K}=any(l.kinds)` : sql``} ${D != null ? sql`and l.diff=${D}` : sql``} order by at limit ${PAGE + 1} offset ${sort === 'random' ? 0 : page * PAGE}) select ${cols(p)} ${from(p)} join f on f.id=l.id order by f.at`;
      return { rows: rows.slice(0, PAGE).map(card), more: sort !== 'random' && rows.length > PAGE };
    },
    async 'GET /level/:c'(req, b, ip, c) { const p = await player(req, ip), l = await find(c, p), [r] = await sql`select ${cols(p)} ${from(p)} where l.id=${l.id}`; return { ...card(r), level: l.data, times: await best(l.id, p), mod: !!p?.mod }; },
    // ---- flying them
    async 'POST /level/:c/run'(req, b, ip, c) {
      const p = await player(req, ip, true), l = await find(c, p); await limit('run:' + p.id, 200, 3600); await sweep(); const own = l.owner === p.id;
      const [m] = await sql`insert into stillfall.marks(level_id,player_id,tries) values(${l.id},${p.id},1) on conflict(level_id,player_id) do update set tries=stillfall.marks.tries+1 returning tries`;
      const easy = !!b.easy, counts = !own && !easy && m.tries <= TRIES; // chill flights are played, but nobody counts them
      if (counts || !own && m.tries === 1) { await sql`update stillfall.levels set tries=tries+${counts ? 1 : 0},plays=plays+${m.tries === 1 ? 1 : 0} where id=${l.id}`; await rate(l.id); } if (easy) return { run: null };
      const [r] = await sql`insert into stillfall.runs(level_id,player_id,print,counts) values(${l.id},${p.id},${l.print},${counts}) returning id`; return { run: r.id };
    },
    async 'POST /run/:c/done'(req, b, ip, id) {
      const p = await player(req, ip, true), [r] = await sql`select r.*,extract(epoch from now()-r.started_at)*1000 as age,l.len,l.print as now_print from stillfall.runs r join stillfall.levels l on l.id=r.level_id where r.id=${id} and r.player_id=${p.id}`;
      if (!r) throw new Bad('That flight is too old to count.', 404); const ms = finished(b, r); if (ms > Number(r.age) + 12000) throw new Bad('The clock does not match.');
      if (r.print !== r.now_print) throw new Bad('The maker changed this level while you were flying it.', 409);
      const [f] = await sql`update stillfall.runs set done_at=now() where id=${id} and done_at is null returning id`;
      if (f) { if (r.counts) { await sql`update stillfall.levels set clears=clears+1 where id=${r.level_id}`; await rate(r.level_id); } await sql`update stillfall.marks set best=${ms},best_at=now() where level_id=${r.level_id} and player_id=${p.id} and (best is null or best>${ms})`; }
      const [l] = await sql`select ${cols(p)} ${from(p)} where l.id=${r.level_id}`, [w] = await sql`select 1+count(*)::int as place from stillfall.marks m join stillfall.players q on q.id=m.player_id where m.level_id=${r.level_id} and not q.banned and m.best<${ms}`; return { ...card(l), place: w.place, times: await best(r.level_id, p) };
    },
    async 'POST /level/:c/like'(req, b, ip, c) {
      const p = await player(req, ip, true), l = await find(c, p), on = !!b.on; if (l.owner === p.id) throw new Bad('You made this one.'); await limit('like:' + p.id, 120, 3600); if (on) await limit(`like:${c}:${ip}`, 40, 86400);
      const [m] = await sql`select tries from stillfall.marks where level_id=${l.id} and player_id=${p.id}`; if (!m?.tries) throw new Bad('Fly it first.');
      const [u] = await sql`update stillfall.marks set liked=${on} where level_id=${l.id} and player_id=${p.id} and liked<>${on} returning 1 as y`; if (u) await sql`update stillfall.levels set likes=greatest(0,likes+${on ? 1 : -1}) where id=${l.id}`;
      const [n] = await sql`select likes from stillfall.levels where id=${l.id}`; return { liked: on, likes: n.likes };
    },
    // enough different people reporting a level takes it down until somebody has looked at it. A well flown level takes more of them
    async 'POST /level/:c/report'(req, b, ip, c) {
      const p = await player(req, ip, true), l = await find(c, p), why = WHY.includes(b.why) ? b.why : 'other'; if (l.owner === p.id) throw new Bad('You made this one. You can take it down yourself.'); if (!l.owner) throw new Bad('This one came with the game.'); await limit('rep:' + p.id, 12, 86400);
      const many = await count(`rep:${c}:${ip}`, 86400) > 2; // the same place can only speak twice a day about one level
      if (!many) { const [had] = await sql`select report from stillfall.marks where level_id=${l.id} and player_id=${p.id}`; await sql`insert into stillfall.marks(level_id,player_id,report,report_at) values(${l.id},${p.id},${why},now()) on conflict(level_id,player_id) do update set report=excluded.report,report_at=now()`;
        if (!had?.report && !l.looked) await sql`update stillfall.levels l set state='held' where l.id=${l.id} and l.state='live' and (select count(report) from stillfall.marks m where m.level_id=l.id)>=greatest(${HOLD},l.plays/50)`; }
      return { ok: true };
    },
    // ---- putting them up
    async 'POST /level'(req, b, ip) {
      const p = await player(req, ip, true); if (p.banned) throw new Bad('This player can not post levels.', 403); if (!p.name) throw new Bad('Pick a maker name first.', 403); const w = words(b), l = level(b), ms = finished(b, l), f = await facts(l); await same(f.print);
      const [{ n }] = await sql`select count(*)::int n from stillfall.levels where owner=${p.id}`; if (n >= MOST) throw new Bad(`You can have ${MOST} levels up. Take one down first.`); await limit('post:' + p.id, 8, 3600); await limit('post:' + ip, 40, 3600); await limit('postd:' + p.id, 20, 86400);
      delete l.name; delete l.line; for (let i = 0; i < 6; i++) { const c = code(); const [r] = await sql`insert into stillfall.levels(code,owner,name,line,data,print,len,things,looks,kinds,pic,guess,diff,made_ms) values(${c},${p.id},${w.name},${w.line},${sql.json(l)},${f.print},${l.len},${l.things.length},${f.looks},${f.kinds},${sql.json(f.pic)},${f.guess},${f.guess},${ms}) on conflict do nothing returning id`;
        if (r) { await sql`insert into stillfall.marks(level_id,player_id,best,best_at) values(${r.id},${p.id},${ms},now()) on conflict do nothing`; return { code: c }; } await same(f.print); } throw new Bad('Try that again.', 503);
    },
    // a new version of a level that is up. It is a different level to fly, so its times and its clear rate start again. Likes stay
    async 'PUT /level/:c'(req, b, ip, c) {
      const p = await player(req, ip, true), o = await find(c, p); if (o.owner !== p.id) need(null); if (p.banned) throw new Bad('This player can not post levels.', 403); const w = words(b), l = level(b), f = await facts(l); await limit('post:' + p.id, 8, 3600);
      if (f.print === o.print) { await sql`update stillfall.levels set name=${w.name},line=${w.line},looked=false,updated_at=now() where id=${o.id}`; return { code: c }; }
      const ms = finished(b, l); await same(f.print, c); delete l.name; delete l.line;
      await sql.begin(async (t) => { await t`update stillfall.levels set name=${w.name},line=${w.line},data=${t.json(l)},print=${f.print},len=${l.len},things=${l.things.length},looks=${f.looks},kinds=${f.kinds},pic=${t.json(f.pic)},guess=${f.guess},diff=${f.guess},made_ms=${ms},tries=0,clears=0,looked=false,featured_at=null,updated_at=now() where id=${o.id}`;
        await t`delete from stillfall.shots where level_id=${o.id}`; await t`update stillfall.marks set best=null,best_at=null where level_id=${o.id}`; await t`delete from stillfall.runs where level_id=${o.id}`; await t`insert into stillfall.marks(level_id,player_id,best,best_at) values(${o.id},${p.id},${ms},now()) on conflict(level_id,player_id) do update set best=excluded.best,best_at=excluded.best_at`; }); return { code: c, fresh: true };
    },
    async 'PATCH /level/:c'(req, b, ip, c) { const p = await player(req, ip, true), o = await find(c, p); if (o.owner !== p.id) need(null); if (p.banned) throw new Bad('This player can not post levels.', 403); const w = words(b); await limit('ren:' + p.id, 20, 3600); await sql`update stillfall.levels set name=${w.name},line=${w.line},looked=false,updated_at=now() where id=${o.id}`; return { code: c, ...w }; },
    // ---- the picture of a level, taken inside it. Only its own maker can send one. It has to be a JPEG of exactly PW by PH, and what is kept is drawn again from its pixels,
    // so nothing else that was in the file comes along. It goes when the level goes, when its shape changes, and it is out of sight whenever the level is
    async 'GET /level/:c/pic'(req, b, ip, c) { const l = await find(c, null), [s] = await sql`select jpg from stillfall.shots where level_id=${l.id}`; if (!s) throw new Bad('No picture.', 404); return new Response(s.jpg, { headers: { ...CORS, 'content-type': 'image/jpeg', 'cache-control': 'public,max-age=600', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox", 'content-disposition': 'inline; filename="level.jpg"' } }); },
    async 'PUT /level/:c/pic'(req, b, ip, c) {
      const p = await player(req, ip, true), o = await find(c, p); if (o.owner !== p.id) need(null); if (p.banned) throw new Bad('This player can not post levels.', 403); if (!remake) throw new Bad('Pictures are off right now.', 503); await limit('pic:' + p.id, 20, 3600); await limit('pic:' + ip, 60, 3600);
      const raw = jpegOf(b.jpg); let jpg; try { jpg = remake(raw); } catch { throw new Bad('That picture could not be read. Take it again.'); } if (!jpg) throw new Bad('That picture is empty. Take it again.');
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', jpg))].map((x) => x.toString(16).padStart(2, '0')).join(''); await sql`insert into stillfall.shots(level_id,jpg,sha) values(${o.id},${jpg},${h}) on conflict(level_id) do update set jpg=excluded.jpg,sha=excluded.sha,made_at=now()`; await sql`update stillfall.levels set looked=false where id=${o.id}`; return { shot: h.slice(0, 8) };
    },
    async 'DELETE /level/:c/pic'(req, b, ip, c) { const p = await player(req, ip, true), o = await find(c, p); if (o.owner !== p.id && !p.mod) need(null); await sql`delete from stillfall.shots where level_id=${o.id}`; return { ok: true }; },
    async 'DELETE /level/:c'(req, b, ip, c) { const p = await player(req, ip, true), o = await find(c, p); if (o.owner !== p.id) need(null); await sql`delete from stillfall.levels where id=${o.id}`; return { ok: true }; },
    // ---- you
    async 'GET /me'(req, b, ip) { const p = await player(req, ip); if (!p) return { name: null, levels: [], mod: false }; const rows = await sql`select ${cols(p)} ${from(p)} where l.owner=${p.id} order by l.created_at desc`; return { name: p.name, mod: p.mod, levels: rows.map(card) }; },
    async 'POST /me'(req, b, ip) { const { name, key } = playerName(b.name), p = await player(req, ip, true); if (p.name) await limit('ren:' + p.id, 5, 86400); const [r] = await sql`update stillfall.players set name=${name},name_key=${key} where id=${p.id} returning name`.catch((e) => { if (e.code === '23505') throw new Bad('Somebody has that name already.', 409); throw e; }); return { name: r.name }; },
    async 'DELETE /me'(req, b, ip) { const p = await player(req, ip); if (!p) return { ok: true }; await sql.begin(async (t) => { await t`update stillfall.levels set likes=greatest(0,likes-1) where id in(select level_id from stillfall.marks where player_id=${p.id} and liked)`; await t`delete from stillfall.players where id=${p.id}`; }); return { ok: true }; },
    // ---- looking after it
    async 'GET /reported'(req, b, ip) { const p = await player(req, ip); need(p, 'mod'); const rows = await sql`select ${cols(p)},l.state,(select count(m.report)::int from stillfall.marks m where m.level_id=l.id) as reports,(select array_agg(distinct m.report) from stillfall.marks m where m.level_id=l.id and m.report is not null) as why ${from(p)} where l.state<>'live' or not l.looked and exists(select 1 from stillfall.marks m where m.level_id=l.id and m.report is not null) order by l.state='held' desc,l.updated_at desc limit 100`; return { rows }; },
    async 'POST /level/:c/mod'(req, b, ip, c) {
      const p = await player(req, ip); need(p, 'mod'); const l = await find(c, p), act = { feature: sql`featured_at=now()`, unfeature: sql`featured_at=null`, hide: sql`state='hidden',featured_at=null`, show: sql`state='live',looked=true`, nopic: sql`looked=looked` }[b.act]; if (!act) throw new Bad('Unknown.');
      await sql`update stillfall.levels set ${act} where id=${l.id}`; if (b.act === 'nopic') await sql`delete from stillfall.shots where level_id=${l.id}`; const [r] = await sql`select ${cols(p)} ${from(p)} where l.id=${l.id}`; return r;
    },
  };
  return async (req) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      const u = new URL(req.url), path = u.pathname.replace(/^.*?\/stillfall(?=\/|$)/, '').replace(/\/+$/, '') || '/', m = /^\/(level|run)\/([^/]+)(\/[a-z]+)?$/.exec(path); if (path === '/') return reply({ ok: true, rules: await proof() });
      if (m && m[1] === 'run' && !UUID.test(m[2])) throw new Bad('That flight is too old to count.', 404); const c = m ? m[1] === 'run' ? m[2] : m[2].toUpperCase() : null;
      const f = Object.hasOwn(routes, `${req.method} ${m ? `/${m[1]}/:c${m[3] || ''}` : path}`) && routes[`${req.method} ${m ? `/${m[1]}/:c${m[3] || ''}` : path}`]; if (!f) throw new Bad('Not found.', 404);
      const ip = (await sha(salt + (req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0]).trim() + Math.floor(now() / 864e5))).slice(0, 24); await limit('all:' + ip, 400, 60);
      let b = {}; if (req.method !== 'GET' && req.method !== 'DELETE') { if (Number(req.headers.get('content-length') || 0) > BIG * 2) throw new Bad('That level is too big.', 413); const t = await req.text(); if (t.length > BIG * 2) throw new Bad('That level is too big.', 413); try { b = JSON.parse(t || '{}'); } catch { throw new Bad('Bad request.'); } if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Bad('Bad request.'); }
      const a = await f(req, b, ip, c, u.searchParams); return a instanceof Response ? a : reply(a);
    } catch (e) { if (e instanceof Bad) return reply({ error: e.message }, e.status); console.error(e); return reply({ error: 'The server had a problem.' }, 500); }
  };
}
