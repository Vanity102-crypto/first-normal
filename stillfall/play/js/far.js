// The Far Shore: the place on the other bank of the river of time where the levels people made stand. Find one, fly it, put your own up.
// This file is the page itself and what happens around a flight of one. farnet.js talks to the server, farpic.js finds each one's picture, farset.js holds the levels that come with the game.
// It knows nothing about the 3D. What it needs from the game comes in as g (see main.js), and stillfall/levels/ uses the same file as a plain web page.
//   g: { show(id), screen(), say(text, secs), ui(n), fly(level), out(gate), make(), edit(level, id), back(), chill(), make3d } . A page without the game leaves out what it has not got
import { WORLDS, CORE as ORDER } from './worlds.js'; // a level looks like one of the first eleven worlds
import { clean } from './levels.js';
import { print, picOf, guess, kindOf } from './farlevel.js';
import { picture } from './farpic.js';
import { HOUSE } from './farset.js';
import { ask, you, read, write, down } from './farnet.js';
import { PLACE } from './names.js';
import { dress } from './farcss.js';

const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, btn = (t, f, c = 'lnk') => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; return b; }, add = (e, ...k) => { e.append(...k.filter(Boolean)); return e; };
const HARD = ['Easy', 'Normal', 'Hard', 'Very hard'], HC = ['#a6f0b0', '#ffe2a6', '#ffa869', '#ff7a6a'], WHY = [['rude', 'It is rude or hateful'], ['copied', 'It copies somebody'], ['unfair', 'Nobody could finish it'], ['broken', 'It is broken'], ['other', 'Something else']], BEAT = 'stillfall-beat', UP = 'stillfall-posted';
const num = (n) => Math.round(n || 0).toLocaleString('en-US'), many = (n, a, b) => `${num(n)} ${n === 1 ? a : b}`, clock = (ms) => { const t = Math.round(ms / 100); return `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, '0')}.${t % 10}`; };
// a short print of a level for this browser's own notes
const mark = (l) => { const s = print(l); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36); };
const house = HOUSE.map(({ code, level }) => { const l = clean(level), p = picOf(l); return { code, name: l.name, line: l.line, by: 'Stillfall', house: true, len: l.len, things: l.things.length, looks: [...new Set([l.look, ...l.sec.map((q) => q.look)])], kinds: [...new Set(p.p.map((q) => q[2]))], pic: p, diff: guess(l), rated: false, plays: 0, clears: 0, likes: 0, best: null, featured: true, level: l }; });
const mine0 = (c) => house.find((h) => h.code === c), whole = (c) => { const h = c.house && mine0(c.code); return h ? { ...c, name: h.name, line: h.line, len: h.len, things: h.things, pic: h.pic, level: h.level } : c; }, // the server only counts for the ones that come with the game
  tri = (c, on) => `<svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 1.5 18.6 16.5H1.4Z" fill="${on ? c : 'none'}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const DOWN = '<svg viewBox="0 0 14 8" aria-hidden="true"><path d="M1 1l6 6 6-6"/></svg>';
const HEART = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C5 14.500 2 11 2 7a5 5 0 0 1 10-1.500A5 5 0 0 1 22 7c0 4-3 7.500-10 13Z"/></svg>';

export function Far(g) {
  dress(); const root = document.getElementById('far'); let view = 'list', gate = false, tab = 'featured', text = '', look = null, kind = null, diff = null, page = 0, rows = [], more = false, state = 'wait', job = 0, detail = null, draft = null, mineL = null, typing = 0, queue = [], keepY = 0, mod = false, note = '', wide = false;
  const O = { cur: null }; let own = null; // cur: the level of theirs you are flying. own: your own one, from the maker
  const beat = () => read(BEAT, {}), up = () => read(UP, {});

  // somebody who has never flown gets the two moves here, because there are no words once you are in the air
  const HOW = () => read('stillfall1', {}).taught || read('stillfall-last', []).length ? '' : `${matchMedia('(pointer:coarse)').matches ? 'Hold' : 'Hold Space'} to fall, let go to float.`;
  // ---- small pieces
  const teeth = (d) => { const s = el('span', 'fd'); s.innerHTML = [0, 1, 2, 3].map((i) => tri(HC[d], i <= d)).join(''); return s; };
  const hard = (c) => c.rated ? `${HARD[c.diff]}, ${c.rate}% finish it` : `Looks ${HARD[c.diff].toLowerCase()}`;
  const heart = (c) => { const k = el('span', 'fh', num(c.likes)); k.insertAdjacentHTML('afterbegin', HEART); k.setAttribute('aria-label', many(c.likes, 'like', 'likes')); return k; };
  const facts = (c) => { const p = el('p', 'fx'); const h = el('span', 'fxh', hard(c)); h.prepend(teeth(c.diff)); p.append(h, el('span', '', `${(c.len / 1000).toFixed(1)} km`)); if (c.plays) p.append(el('span', '', many(c.plays, 'player', 'players'))); if (c.likes) p.append(heart(c)); return p; };
  const by = (c) => c.house ? 'Made by Stillfall' : c.mine ? 'Made by you' : `Made by ${c.by}`;
  const fail = (e) => e?.off ? `${PLACE.shore} can not be reached right now. Try again in a little while.` : e?.message || 'That did not work. Try again.';
  const share = async (c) => { const u = new URL(g.play || location.pathname, location.href).href.split('#')[0] + '#lvl=' + c.code; if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: c.name, text: `${c.name}, a Stillfall level`, url: u }); return; } catch (e) { if (e?.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(u); say('Link copied.'); } catch { say(u); } };
  function say(t) { note = say.on = t; const n = root.querySelector('.fnote'); if (n) n.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { note = say.on = ''; const m = root.querySelector('.fnote'); if (m) m.textContent = ''; }, 6000); }

  // ---- the frame every view sits in
  function frame(title, sub, back, ...right) {
    root.textContent = ''; const box = el('div', 'fbox'), top = el('div', 'ftop'), h = el('div', 'fhd'), r = el('div', 'row frt'); add(h, el('h2', '', title), sub && el('p', '', sub)); add(r, ...right); top.append(h, r, btn('Back', back, 'lnk fback')); const n = el('p', 'fnote', note); n.setAttribute('role', 'status'); box.append(top, n); root.append(box); if (note && say.on !== note) say(note); box.onscroll = () => { if (view === 'list') keepY = box.scrollTop; }; return box;
  }
  // ---- the list
  const pass = (c) => (look == null || c.looks.includes(look)) && (kind == null || c.kinds.includes(kind)) && (diff == null || c.diff === diff) && (!text || (c.name + ' ' + c.by + ' ' + c.code).toLowerCase().includes(text.toLowerCase()));
  async function load(next) {
    const my = ++job; if (!next) { page = 0; rows = []; more = false; state = 'wait'; body(); } else page++;
    const q = new URLSearchParams({ sort: tab, page }); if (text) q.set('q', text); if (look != null) q.set('look', look); if (kind != null) q.set('kind', kind); if (diff != null) q.set('diff', diff);
    try { const r = await ask('GET', '/list?' + q); if (my !== job) return; rows = rows.concat(r.rows.filter((c) => !rows.some((x) => x.code === c.code) && (!c.house || mine0(c.code))).map(whole)); more = r.more; state = 'ok'; }
    catch (e) { if (my !== job) return; if (e.off) { if (next) { page--; say(fail(e)); return; } rows = house.filter(pass); more = false; state = 'off'; } else { state = 'bad'; note = e.message; } }
    body(next);
  }
  function chip(t, on, f, c) { const b = btn(t, f, 'fchip'); b.setAttribute('aria-pressed', !!on); if (c) b.insertAdjacentHTML('afterbegin', tri(c, on)); return b; }
  function list() {
    view = 'list'; const box = frame(PLACE.shore, HOW(), close, btn('Surprise me', surprise, 'go'), btn('Your levels', () => yours()), g.make && btn('Make a level', () => { leave(); g.make(); }));
    const bar = el('div', 'fbar'), tabs = el('div', 'ftabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Which levels'); for (const [k, t] of [['featured', 'Featured'], ['popular', 'Popular'], ['new', 'New']]) { const b = btn(t, () => { tab = k; tick(); press(tabs, b); load(); }, ''); b.setAttribute('aria-pressed', tab === k); tabs.append(b); }
    const find = el('label', 'ffind'), i = el('input'); i.type = 'search'; i.placeholder = 'Search by name, maker or code'; i.setAttribute('aria-label', i.placeholder); i.maxLength = 40; i.value = text; i.autocomplete = 'off'; i.oninput = () => { clearTimeout(typing); typing = setTimeout(() => { text = i.value.trim(); load(); }, 350); }; find.append(i);
    const fold = btn('', () => { wide = !wide; fl(); body(true); }, 'lnk ffold'); bar.append(tabs, find, fold); const F = el('div', 'ffil'); box.append(bar, F, el('div', 'fgrid'), el('div', 'fmore'));
    const fl = () => { const n = (look != null || kind != null) + (diff != null); fold.textContent = n ? `Filters, ${n} on` : 'Filters'; fold.insertAdjacentHTML('beforeend', DOWN); fold.setAttribute('aria-expanded', wide); F.hidden = !wide; F.textContent = ''; if (!wide) return; const w = el('div', 'fcs'), h = el('div', 'fcs'), set = (f) => () => { f(); tick(); const k = [...F.querySelectorAll('button')].indexOf(document.activeElement); fl(); F.querySelectorAll('button')[k]?.focus({ preventScroll: true }); load(); };
      w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'World'); h.setAttribute('role', 'group'); h.setAttribute('aria-label', 'How hard'); w.append(el('b', '', 'World'), chip('Any', look == null && kind == null, set(() => { look = kind = null; }))); for (const k of ORDER) w.append(chip(WORLDS[k].name, look === k, set(() => { look = look === k ? null : k; kind = null; }), WORLDS[k].emis[0])); for (const [t, k, c] of [['Under water', 2, '#4fc4d8'], ['Out in space', 4, '#c9b8ff']]) w.append(chip(t, kind === k, set(() => { kind = kind === k ? null : k; look = null; }), c));
      h.append(el('b', '', 'How hard'), chip('Any', diff == null, set(() => { diff = null; }))); HARD.forEach((t, k) => h.append(chip(t, diff === k, set(() => { diff = diff === k ? null : k; }), HC[k]))); F.append(w, h); };
    fl(); body(); box.scrollTop = keepY;
  }
  const press = (w, b) => { for (const c of w.children) c.setAttribute('aria-pressed', c === b); }, tick = () => g.ui?.(1);
  function card(c, L, extra) {
    const w = el('div', 'fc'), b = el('button', 'fcb'); b.type = 'button'; b.setAttribute('aria-label', `Fly ${c.name}. ${by(c)}. ${hard(c)}`); const pic = el('span', 'fpic'); pic.append(picture(c)); b.append(pic, el('b', '', c.name)); b.onclick = () => fly(c, L);
    const f = el('div', 'fcf'), m = btn('More', () => open(c.code, c)), d = teeth(c.diff); d.title = hard(c); m.setAttribute('aria-label', `More about ${c.name}`); f.append(d, el('span', 'fby', c.house ? 'Stillfall' : c.mine ? 'You' : c.by)); if (c.likes) f.append(heart(c)); f.append(m);
    if (c.state === 'held') w.append(el('p', 'fheld', 'Hidden for now. Several people reported it, and somebody will look at it.')); if (c.state === 'hidden') w.append(el('p', 'fheld', 'Taken down.')); w.append(b, f); if (extra) w.append(extra); return w;
  }
  function body(keep) {
    if (view !== 'list') return; const G = root.querySelector('.fgrid'), M = root.querySelector('.fmore'); if (!G) return; const had = G.contains(document.activeElement) || M.contains(document.activeElement) ? rows[G.children.length]?.code : null, n0 = keep ? G.querySelectorAll('.fc').length : 0; G.textContent = ''; M.textContent = '';
    if (state === 'wait') { for (let i = 0; i < 6; i++) { const w = el('div', 'fc fwait'); w.append(el('span', 'fpic')); G.append(w); } G.setAttribute('aria-busy', 'true'); return; } G.removeAttribute('aria-busy');
    if (state === 'off') { const p = el('div', 'foff'); p.append(el('p', '', `${PLACE.shore} can not be reached right now, so here are the levels that come with the game.`), btn('Try again', () => load())); G.before(p); root.querySelectorAll('.foff').forEach((e) => { if (e !== p) e.remove(); }); } else root.querySelectorAll('.foff').forEach((e) => e.remove());
    if (state === 'bad') M.append(el('p', '', note)); if (state !== 'bad' && !rows.length) M.append(el('p', '', text || look != null || kind != null || diff != null ? 'Nothing like that yet. Try something else, or make it.' : tab === 'popular' ? 'Nobody has flown anything here yet. You could be the first.' : 'Nothing here yet.'));
    rows.forEach((c) => G.append(card(c, rows))); if (more) M.append(btn('Show more', () => load(true), 'fbig')); if (had) [...G.children][n0]?.querySelector('button')?.focus();
  }
  async function surprise() { tick(); const last = read('stillfall-last', []); let c = null; try { const r = await ask('GET', '/list?sort=random', null, 6000); const L = r.rows.filter((x) => !x.house || mine0(x.code)); c = L.find((x) => !last.includes(x.code) && !x.mine) || L[0]; if (c) c = whole(c); } catch { c = null; } if (!c) c = house.filter((h) => !last.includes(h.code))[0] || house[Math.floor(Math.random() * house.length)]; fly(c, null); }

  // ---- one level
  async function open(code, c) {
    view = 'one'; detail = c ? { ...c } : { code }; one(); const my = ++job; try { const r = await ask('GET', '/level/' + code); if (my !== job || view !== 'one') return; detail = whole(r); mod = !!r.mod; } catch (e) { if (my !== job || view !== 'one') return; const h = mine0(code); if (e.off && h) detail = h; else if (c?.level) detail = c; else { detail = { code, gone: e.off ? fail(e) : e.message }; } } one(true);
  }
  function one(done) {
    const c = detail; if (c.gone || !c.name) { const box = frame(c.gone ? 'Not here' : 'One moment', '', toList); if (c.gone) box.append(el('p', '', c.gone), add(el('div', 'row'), btn('See the other levels', toList, 'go'))); return; }
    const box = frame(c.name, c.line, toList), D = el('div', 'fone'), A = el('div', 'fpic'), B = el('div', 'fside'), r = el('div', 'row'); A.append(picture(c, `A picture of ${c.name}`, true)); r.append(btn('Fly', () => fly(c, rows.length ? rows : null), 'go'));
    if (!c.house) r.append(likeB(c)); else if (!down()) r.append(likeB(c)); r.append(btn('Copy the link', () => share(c)));
    B.append(el('p', 'fby', by(c)), facts(c), HOW() && el('p', '', HOW()), r); if (c.mine) { const w = el('div', 'row'); if (g.edit) w.append(btn('Change it', () => change(c))); w.append(takeDown(c)); B.append(w); } if (!c.mine && !c.house && done) B.append(reportB(c)); if (mod && done) B.append(modB(c));
    B.append(el('p', 'fcode', `Its code is ${c.code}.`)); const T = el('div', 'ftimes'); T.append(el('h3', '', 'Fastest')); if (c.times?.length) { const o = el('ol'); for (const t of c.times) { const li = el('li', t.you ? 'you' : ''); li.append(el('span', '', t.you ? `${t.name === 'A traveler' ? 'You' : t.name + ', you'}` : t.name), el('span', '', clock(t.ms))); o.append(li); } T.append(o); if (c.mine_best && !c.times.some((t) => t.you)) T.append(el('p', '', `Your best is ${clock(c.mine_best)}.`)); } else T.append(el('p', '', !done ? 'Looking.' : c.times ? 'Nobody has finished it yet.' : `The times are on ${PLACE.shore}, and it can not be reached right now.`)); B.append(T); D.append(A, B); box.append(D);
    if (!g.quietFocus) box.querySelector('.go')?.focus({ preventScroll: true });
  }
  function likeB(c, after) { const b = btn('', async () => { tick(); const on = !c.liked; try { const r = await ask('POST', `/level/${c.code}/like`, { on }); c.liked = r.liked; c.likes = r.likes; rows.forEach((x) => { if (x.code === c.code) { x.liked = r.liked; x.likes = r.likes; } }); set(); after?.(); } catch (e) { tell(e.message === 'Fly it first.' ? 'Fly it first, then you can like it.' : fail(e)); } }, 'lnk flike'), set = () => { b.innerHTML = HEART; b.append(el('span', '', c.liked ? 'Liked' : 'Like it')); b.setAttribute('aria-pressed', !!c.liked); }; set(); if (c.mine) b.hidden = true; return b; }
  const tell = (t) => { if (view === 'end') { const e = document.getElementById('eFarN'); if (e) e.textContent = t; } else say(t); };
  function takeDown(c) { let sure = 0; const b = btn('Take it down', async () => { if (!sure) { sure = 1; b.textContent = 'Really take it down?'; setTimeout(() => { sure = 0; b.textContent = 'Take it down'; }, 3500); return; } try { await ask('DELETE', '/level/' + c.code); const u = up(); for (const k in u) if (u[k] === c.code) delete u[k]; write(UP, u); rows = rows.filter((x) => x.code !== c.code); note = `${c.name} is down.`; yours(); } catch (e) { say(fail(e)); } }); return b; }
  function reportB(c) { const w = el('div', 'frep'), b = btn('Report it', () => { b.hidden = true; const r = el('div', 'fcs'); r.append(el('b', '', 'What is wrong with it')); for (const [k, t] of WHY) r.append(btn(t, async () => { try { await ask('POST', `/level/${c.code}/report`, { why: k }); w.textContent = ''; w.append(el('p', '', 'Thank you. If more people say so, it goes away until somebody has looked at it.')); } catch (e) { say(fail(e)); } }, 'fchip')); w.append(r); r.querySelector('button').focus(); }); w.append(b); return w; }
  function modB(c) { const r = el('div', 'row'); r.append(el('b', '', 'Looking after it')); for (const [a, t] of [[c.featured ? 'unfeature' : 'feature', c.featured ? 'Stop featuring' : 'Feature it'], ['hide', 'Hide it'], ...(c.shot ? [['nopic', 'Take the picture away']] : []), ['show', 'It is fine']]) r.append(btn(t, async () => { try { const q = await ask('POST', `/level/${c.code}/mod`, { act: a }); Object.assign(detail, q, { level: detail.level }); note = 'Done.'; one(true); } catch (e) { say(fail(e)); } })); return r; }
  // your own level again, in the maker
  function change(c) { const u = up(); let id = Object.keys(u).find((k) => u[k] === c.code); if (!id) { id = 's' + c.code.toLowerCase(); u[id] = c.code; write(UP, u); } const l = clean({ ...c.level, name: c.name, line: c.line }); const b = beat(); if (!b[id] && c.mine_best) { b[id] = { m: mark(l), ms: c.mine_best }; write(BEAT, b); } leave(); g.edit(l, id); }

  // ---- your levels, and who you are
  async function yours() {
    view = 'yours'; const my = ++job, box = frame('Your levels', 'What you have put up, and the name on it.', toList, g.make && btn('Make a level', () => { leave(); g.make(); }, 'go')), W = el('div'); box.append(W); W.append(el('p', '', 'Looking.'));
    let r = { name: you.name, levels: [], mod: false }, off = false; if (you.key) try { r = await ask('GET', '/me'); if (r.name !== you.name) you.name = r.name; } catch (e) { if (my !== job) return; if (e.status === 401) you.forget(); else { off = true; W.textContent = ''; W.append(el('p', '', fail(e)), btn('Try again', () => yours())); return; } } if (my !== job || view !== 'yours' || off) return; mod = r.mod; W.textContent = '';
    if (r.levels.length) { const G = el('div', 'fgrid'); r.levels.forEach((c) => G.append(card(c, null))); W.append(G); } else W.append(el('p', '', 'Nothing yet. Make a level, fly it to the end, then press Post it.'));
    const N = el('div', 'fme'), nm = field('Your maker name', r.name || '', 16, 'Not your real name'), nb = btn(r.name ? 'Change the name' : 'Take this name', async () => { try { const q = await ask('POST', '/me', { name: nm.i.value }); you.name = q.name; note = `You are ${q.name} now.`; yours(); } catch (e) { say(fail(e)); } }); N.append(el('h3', '', 'You'), el('p', '', 'There is no sign up. A name goes on the levels you post and on your times, and that is all anybody sees.'), nm, nb);
    if (you.key) { const k = field('Your player key', you.key, 40); k.i.readOnly = true; k.i.type = 'password'; N.append(el('p', '', 'Your levels belong to this browser. To reach them from another one, copy this key there. Keep it to yourself, and do not lose it, because nobody can look it up for you.'), k, add(el('div', 'row'), btn('Show it', () => { k.i.type = k.i.type === 'text' ? 'password' : 'text'; }), btn('Copy it', async () => { try { await navigator.clipboard.writeText(you.key); say('Copied.'); } catch { k.i.type = 'text'; k.i.select(); } }))); }
    const o = field('A key from another browser', '', 40), ob = btn('Use this key', () => { if (!you.use(o.i.value)) { say('That is not a player key.'); return; } note = 'This browser uses that key now.'; yours(); }); N.append(o, ob);
    if (you.key) { let sure = 0; const d = btn('Delete me', async () => { if (!sure) { sure = 1; d.textContent = 'Really? Your levels, times and likes all go.'; setTimeout(() => { sure = 0; d.textContent = 'Delete me'; }, 5000); return; } try { await ask('DELETE', '/me'); you.forget(); write(UP, {}); note = 'You are gone from here. Levels saved in the maker are still in this browser.'; yours(); } catch (e) { say(fail(e)); } }); N.append(d); } W.append(N);
    if (mod) { const R = el('div'); R.append(el('h3', '', 'To look at')); W.prepend(R); try { const q = await ask('GET', '/reported'); if (!q.rows.length) R.append(el('p', '', 'Nothing. Everybody is behaving.')); else { const G = el('div', 'fgrid'); q.rows.forEach((c) => G.append(card(c, null, el('p', 'fheld', `${many(c.reports, 'person', 'people')} reported it. ${(c.why || []).map((w) => WHY.find(([k]) => k === w)?.[1]).filter(Boolean).join('. ')}`)))); R.append(G); } } catch (e) { R.append(el('p', '', fail(e))); } }
  }
  function field(label, v, n, hint) { const l = el('label', 'mt'), i = el('input'); i.type = 'text'; i.value = v; i.maxLength = n; i.autocomplete = 'off'; i.spellcheck = false; if (hint) i.placeholder = hint; l.append(el('span', '', label), i); l.i = i; return l; }

  // ---- putting one up. d: { id, l } from the maker
  function post(d) { draft = d; own = null; g.show('far'); postV(); }
  function postV() {
    view = 'post'; const l = draft.l, b = beat()[draft.id], ok = b && b.m === mark(l), was = up()[draft.id]; const box = frame(was ? 'Put the new version up' : 'Post your level', `Everybody can find it on ${PLACE.shore} and fly it.`, () => { view = 'list'; g.back(); }), D = el('div', 'fone'), A = el('div', 'fpic'), B = el('div', 'fside'); const shot = g.shotOf?.(draft.id); if (shot) { const i = el('img'); i.src = shot; i.alt = 'The picture you took'; A.append(i); } else A.append(picture({ pic: picOf(l) }, 'A place like your level', true)); const pics = g.frame && add(el('div', 'row'), btn(shot ? 'Take another picture' : 'Take its picture', () => { view = 'list'; g.frame(); }, shot ? 'lnk' : 'fbig')), pich = g.frame && el('p', 'mh', shot ? 'This is what everybody sees on the list.' : 'For now it shows a place like yours. Take one inside your own level and everybody sees that.');
    const nm = field('Name', l.name === 'No name' ? '' : l.name, 22, 'What it is called'), ln = field('One line about it', l.line, 70, 'You can leave this empty'), who = you.name ? null : field('Your maker name', '', 16, 'Not your real name'); nm.i.oninput = () => { l.name = nm.i.value; }; ln.i.oninput = () => { l.line = ln.i.value; };
    const st = el('p', 'fok ' + (ok ? 'y' : ''), ok ? `You flew it to the end in ${clock(b.ms)}, so it can go up.` : b ? 'You changed it since you last flew it to the end. Fly it once more, so everybody knows it can be done.' : 'Fly it to the end yourself first, so everybody knows it can be done.'); st.insertAdjacentHTML('afterbegin', tri(ok ? '#a6f0b0' : '#ffe2a6', ok));
    const go = btn(was ? 'Put it up' : 'Post it', async () => { if (busy) return; if (go.getAttribute('aria-disabled') === 'true') { say('Fly it to the end first.'); return; } busy = true; go.textContent = 'Posting'; try { if (who) { const q = await ask('POST', '/me', { name: who.i.value }); you.name = q.name; } l.name = nm.i.value; l.line = ln.i.value; const send = { level: clean(l), name: nm.i.value, line: ln.i.value, ms: Math.round(b.ms) }; let r; try { r = was ? await ask('PUT', '/level/' + was, send, 20000) : await ask('POST', '/level', send, 20000); } catch (e) { if (was && e.status === 404) r = await ask('POST', '/level', send, 20000); else throw e; } const u = up(); u[draft.id] = r.code; write(UP, u); let pf = ''; if (shot) try { await ask('PUT', `/level/${r.code}/pic`, { jpg: shot.split(',')[1] }, 25000); } catch (e) { pf = ' Its picture did not go up, so press Put it up once more to try again.'; } g.ui?.(4); rows = []; keepY = 0; g.done?.({ id: draft.id, name: send.level.name, line: send.level.line }); note = 'It is up. Anybody can fly it now.' + pf; busy = false; view = 'one'; open(r.code); } catch (e) { busy = false; go.textContent = was ? 'Put it up' : 'Post it'; if (e.message === 'Pick a maker name first.') { you.name = ''; postV(); } say(fail(e)); } }, ok ? 'go' : 'lnk'); let busy = false; go.setAttribute('aria-disabled', !ok);
    const r = el('div', 'row'); if (!ok) r.append(btn('Fly it now', () => { leave(true); g.test(); }, 'go')); r.append(go); add(B, nm, ln, who, st, r, pich, pics, was && el('p', 'mh', 'Its likes stay. Its times and how hard it is start again, because it is a new level to fly.'), el('p', 'mh', 'Keep it kind. Names, lines and levels that are not get taken down.')); D.append(A, B); box.append(D);
  }

  // ---- flying one
  async function fly(c, L) {
    tick(); if (g.play) { location.href = `${g.play}#fly=${c.code}`; return; } let l = c.level || mine0(c.code)?.level; if (!l) { say('Opening it.'); try { const r = await ask('GET', '/level/' + c.code); l = r.level || mine0(c.code)?.level; c = { ...c, ...r }; } catch (e) { say(fail(e)); return; } } if (!l) { say('This one needs a newer Stillfall. Reload the page.'); return; }
    l = clean({ ...l, name: c.name, line: c.line }); if (L) queue = L.slice(); else if (!queue.some((q) => q.code === c.code)) queue = []; write('stillfall-last', [c.code, ...read('stillfall-last', []).filter((x) => x !== c.code)].slice(0, 12)); note = ''; own = null; leave(true); g.fly(l, () => { O.cur = { c, run: null, w: WORLDS[g.made] }; });
  }
  // the game says a flight of a made level has begun, or begun again after three hits
  const mineNow = () => O.cur && WORLDS[g.made] === O.cur.w;
  O.began = (easy) => { const q = O.cur; if (!q) return; if (!mineNow()) { O.cur = null; return; } if (down()) { q.run = null; return; } q.run = ask('POST', `/level/${q.c.code}/run`, { easy: !!easy }).then((r) => r.run || null).catch(() => null); };
  // one of your own, from the maker, from its start
  O.own = (id, l) => { O.cur = null; own = { id, l: clean(l), w: WORLDS[g.made] }; };
  O.free = () => { O.cur = own = null; };
  // the end of it. e is the end screen's own row of buttons, t in seconds
  O.clear = () => { let E = document.getElementById('eFar'); if (!E) { E = el('div'); E.id = 'eFar'; document.getElementById('eTxt').after(E); } E.textContent = ''; return E; };
  O.ended = (t, easy, full) => {
    const E = O.clear(); if (!full) return; const ms = Math.round(t * 1000);
    if (own && WORLDS[g.made] === own.w) { const o = own; if (easy) { E.append(el('p', '', 'Chill mode is on, so this one does not count for posting it.')); return; } const b = beat(), m = mark(o.l); if (b[o.id]?.m !== m || ms < b[o.id].ms) { b[o.id] = { m, ms }; write(BEAT, b); } const r = el('div', 'row'); r.append(btn(up()[o.id] ? 'Put the new version up' : 'Post it', () => post({ id: o.id, l: clean(o.l) }), 'fbig')); E.append(el('p', '', 'You finished it, so it can go up for everybody.'), r); return; }
    if (!mineNow()) return; const { c, run } = O.cur; view = 'end'; const n = el('p', '', by(c)), r = el('div', 'row'); n.id = 'eFarN'; r.append(btn('Next level', next, 'fbig')); const lk = likeB(c); if (!down()) r.append(lk); E.append(n, r); if (easy) n.textContent += '. Chill mode is on, so nobody counted.';
    if (!easy && run) run.then((id) => id ? ask('POST', `/run/${id}/done`, { ms }) : null).then((q) => { if (!q || O.cur?.c !== c) return; Object.assign(c, { liked: q.liked, likes: q.likes, rated: q.rated, rate: q.rate, diff: q.diff, clears: q.clears, plays: q.plays, best: q.best, mine_best: q.mine_best, times: q.times }); rows.forEach((x) => { if (x.code === c.code) Object.assign(x, c); }); n.textContent = `${by(c)}. ` + (c.mine ? `Your best is ${clock(q.mine_best)}.` : q.place === 1 ? q.times.length > 1 ? 'That is the fastest anybody has flown it.' : 'You are the first to finish it.' : `That is number ${q.place} of everybody who finished.`) + (q.rated && !c.mine ? ` ${q.rate}% of tries get here.` : '') + (ms > q.mine_best + 50 ? ` Your best is ${clock(q.mine_best)}.` : ''); }).catch(() => {});
  };
  function next() { const i = queue.findIndex((q) => q.code === O.cur?.c.code), c = queue[i + 1]; if (c) fly(c, queue); else surprise(); }
  O.flying = () => !!O.cur && mineNow();
  // back here after a flight
  O.home = () => { const c = O.cur?.c; O.cur = null; gate = false; g.show('far'); if (rows.length && c && queue.some((q) => q.code === c.code)) { list(); const b = [...root.querySelectorAll('.fc')][rows.findIndex((r) => r.code === c.code)]; b?.scrollIntoView({ block: 'center' }); b?.querySelector('button')?.focus({ preventScroll: true }); } else if (c) open(c.code, c); else O.open(); };
  O.homeName = () => `Back to ${PLACE.shore}`;

  // ---- in and out
  // going somewhere else in the game. If the gate on the river brought you here, the river has to start again (not when a flight begins, that does it by itself)
  const leave = (fly) => { clearTimeout(typing); job++; if (gate && !fly) g.ungate?.(); gate = false; };
  O.open = (fromGate) => { gate = !!fromGate; g.show('far'); list(); if (!rows.length || state !== 'ok') load(); else body(); focus0(); };
  const focus0 = () => { if (!matchMedia('(pointer:coarse)').matches) root.querySelector('.go')?.focus({ preventScroll: true }); };
  const toList = () => { tick(); job++; view = 'list'; list(); if (!rows.length || state === 'off') load(); focus0(); };
  const close = () => { leave(); g.out(); };
  O.back = () => { tick(); view === 'post' ? (view = 'list', g.back()) : view === 'list' ? close() : toList(); };
  O.post = post; O.isUp = (id) => up()[id] || '';
  // a link to one level. #lvl=CODE opens its page, #fly=CODE goes straight in, #shore opens the list, #make the maker
  O.hash = async () => { if (location.hash === '#make' && !g.play) { history.replaceState(null, '', location.pathname + location.search); g.make(); return true; } const m = /^#(lvl|fly)=([A-Za-z0-9]{6})$/.exec(location.hash), s = location.hash === '#shore'; if (!m && !s) return false; if (!g.play) history.replaceState(null, '', location.pathname + location.search); if (s) { O.open(); return true; } const c = m[2].toUpperCase(); g.show('far'); if (m[1] === 'lvl') { open(c, mine0(c)); return true; } view = 'one'; detail = { code: c }; one(); const h = mine0(c); if (h) { fly(h, null); return true; } try { const r = await ask('GET', '/level/' + c); fly({ ...r }, null); } catch (e) { detail = { code: c, gone: e.off ? fail(e) : e.message }; one(); } return true; };
  // the arrows, a controller's cross, and Escape. The nearest thing in that direction
  O.nav = (dx, dy) => { const L = [...root.querySelectorAll('button,input')].filter((b) => !b.hidden && b.offsetParent !== null), a = document.activeElement; if (!L.includes(a)) { (root.querySelector('.go') || L[0])?.focus(); return; } const A = a.getBoundingClientRect(), ax = (A.left + A.right) / 2, ay = (A.top + A.bottom) / 2; let best = null, bs = 1e9; for (const b of L) { if (b === a) continue; const B = b.getBoundingClientRect(), bx = Math.max(B.left, Math.min(ax, B.right)), by_ = Math.max(B.top, Math.min(ay, B.bottom)), x = dx ? dx > 0 ? B.left - A.right : A.left - B.right : 0, y = dy ? dy > 0 ? B.top - A.bottom : A.top - B.bottom : 0; if (dx && (x < -4 || Math.abs(by_ - ay) > A.height * 0.75 + 8) || dy && y < -4) continue; const s = dx ? x + Math.abs(by_ - ay) * 3 : y * 2 + Math.abs(bx - ax); if (s < bs) { bs = s; best = b; } } if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } };
  root.addEventListener('keydown', (e) => { const k = e.key, box = e.target.tagName === 'INPUT'; if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (box && e.target.value && e.target.type === 'search') { e.target.value = ''; e.target.oninput(); return; } O.back(); return; } const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (d && !(box && d[0])) { e.preventDefault(); e.stopPropagation(); O.nav(...d); return; } if (box || !e.ctrlKey && !e.metaKey) e.stopPropagation(); if (box && k === 'Enter' && e.target.type === 'search') { e.preventDefault(); e.target.blur(); root.querySelector('.fcb')?.focus(); } });
  Object.defineProperty(O, 'view', { get: () => view }); return O;
}
