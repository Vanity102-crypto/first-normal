{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = n => Math.round(Number(n) || 0).toLocaleString('en-US');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const TAGN = { known: 'Known', debated: 'Debated', unknown: 'Unknown', invented: 'Invented' };
const tag = t => `<span class="tag t-${t}">${TAGN[t] || 'Unknown'}</span>`;
const K = ENGINE.KEYS;
const ERA = Object.fromEntries(DATA.ERAS.map(e => [e.id, e]));
const TRAD = Object.fromEntries(DATA.TRADITIONS.map(t => [t.id, t]));
const PROC = Object.fromEntries(DATA.PROCESSES.map(p => [p.id, p]));
const KEY = 'first-normal-v2', OLDKEY = 'stage-platform-v1', STAGES = ['brief', 'law', 'speech', 'predict', 'year', 'debrief'];
const SITE = 'https://vanity102-crypto.github.io/first-normal/school/';
const hashStr = s => { let x = 0x811c9dc5; for (const c of String(s)) { x ^= c.codePointAt(0); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(36); };
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const arr = x => Array.isArray(x) ? x : [], obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const blankCase = () => ({ stage: 'brief', law: {}, lawText: '', speech: '', pred: 50, first: '', sealed: false, clarity: 0, flags: 0, sbonus: 0, sscore: 0, ran: 0, midDone: false, amend: null, rains: null, recorded: false, selfcrit: '', brief: '' });
const blankAcct = () => ({ created: false, handle: '', bio: '', goals: [], joined: 0, public: true, named: true, ai: true, large: false, author: false, reviewer: false });
const blank = () => ({ v: 2, lens: 'case', ideology: { vals: [50, 50, 50, 50, 50], name: '', credo: '', set: false }, cases: {}, runs: [], labs: {}, speeches: [], chat: [], studio: { aud: 'council', text: '' }, labSel: 'pox', filter: 'all', forumCase: 'inca', drafts: [], account: blankAcct() });
let P = blank();
const caseState = id => P.cases[id] || (P.cases[id] = blankCase());
const hasAcct = () => !!P.account.created;
const lean = () => Math.round(P.ideology.vals.reduce((a, b) => a + b, 0) / P.ideology.vals.length);
function weekNo() { const d = Math.floor((Date.now() - Date.UTC(2026, 11, 14)) / 6048e5); return String(Math.max(1, d + 1)); }

// ---------- persistence ----------
const DB = { db: null, uid: null, canEdit: false, runs: null, votes: null, profiles: null, workshop: null, wsIndex: {}, reviews: null, comments: null, reports: null, wsAll: {}, featured: null, state: 'wait', loaded: false };
let saveT = null;
function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} clearTimeout(saveT); saveT = setTimeout(() => { pushProfile(); pushPublic(); }, 1500); }
async function pushProfile() {
  if (!DB.db || !DB.uid || !DB.loaded) return;
  try { const { chat, ...rest } = P; await DB.db.doc(`data/users/${DB.uid}/profile`).set({ json: JSON.stringify(rest), at: Date.now() }); } catch (e) {}
}
let lastPublic = '';
async function pushPublic() {
  if (!DB.db || !DB.uid || !hasAcct()) return;
  const A = P.account, runs = P.runs;
  const doc = { handle: A.handle, joined: A.joined, public: !!A.public, reviewer: !!A.reviewer };
  if (A.public) Object.assign(doc, { bio: A.bio.slice(0, 280), goals: A.goals.slice(0, 6), runs: runs.length, held: runs.filter(r => r.held).length });
  const s = JSON.stringify(doc); if (s === lastPublic) return;
  try { await DB.db.doc('profiles/' + DB.uid).set(doc); lastPublic = s; } catch (e) {}
}
function adopt(d) {
  if (!d || typeof d !== 'object') return;
  const b = blank(), cases = {};
  Object.entries(obj(d.cases)).forEach(([k, v]) => { if (v && typeof v === 'object') cases[k] = { ...blankCase(), ...v, law: { ...obj(v.law) } }; });
  P = { ...b, ...d, ideology: { ...b.ideology, ...obj(d.ideology) }, cases, runs: arr(d.runs), labs: obj(d.labs), speeches: arr(d.speeches), chat: Array.isArray(d.chat) ? d.chat : (P.chat || []), studio: { ...b.studio, ...obj(d.studio) }, drafts: arr(d.drafts).slice(0, 5), account: { ...blankAcct(), ...obj(d.account) } };
  if (!Array.isArray(P.ideology.vals) || P.ideology.vals.length !== 5) P.ideology.vals = [50, 50, 50, 50, 50];
  Object.entries(P.cases).forEach(([k, S]) => { const sp = CASES[k] || (/^d\d$/.test(k) ? getSpec(k) : null); if (sp) Object.keys(sp.clauses).forEach(x => { if (S.law[x] && !sp.clauses[x].opts[S.law[x]]) delete S.law[x]; }); Object.keys(S.law).forEach(x => { if (sp && !sp.clauses[x]) delete S.law[x]; }); if (!STAGES.includes(S.stage)) S.stage = 'brief'; });
  if (!TRAD[P.lens]) P.lens = 'case';
}

// ---------- scenarios: official, drafts and community ----------
const ENGC = new Map();
const specOf = (d, id, author) => Object.assign((d && d.template === 'coalition' ? coSpecFromDraft : specFromDraft)(d, id, author), { object: RECORDS.INFO[d && d.object] ? d.object : 'song' });
// ---------- record objects: the thing each society kept its law on ----------
const recKind = sp => sp.object || sp.era || 'song';
const marksOf = (sp, law) => Object.keys(sp.clauses).map(k => { const i = law && law[k] ? Object.keys(sp.clauses[k].opts).indexOf(law[k]) : -1; return i < 0 ? null : i; });
const recCv = (kind, marks, label) => `<canvas class="px" data-rec="${esc(kind)}"${marks ? ` data-marks="${marks.map(m => m == null ? '' : m).join(',')}"` : ''} width="96" height="112" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}></canvas>`;
function paintRecords(root = document) { $$('canvas[data-rec]', root).forEach(c => RECORDS.draw(c, c.dataset.rec, c.dataset.marks == null ? null : c.dataset.marks.split(',').map(x => x === '' ? null : +x))); }
function paintLaw(id, law) {
  const sp = getSpec(id), cv = $('#lawrec'); if (!cv) return;
  const m = marksOf(sp, law); cv.dataset.marks = m.map(x => x == null ? '' : x).join(','); RECORDS.draw(cv, cv.dataset.rec, m);
  $('#lawlist').innerHTML = Object.keys(sp.clauses).map(k => { const o = law[k] && sp.clauses[k].opts[law[k]]; return `<li><span>${esc(sp.clauses[k].label)}</span>${o ? `<b>${esc(o.short || o.label)}</b>` : 'Blank'}</li>`; }).join('');
}
const LOGO = '................##...................,................##...................,................###..................,................###..................,................####.................,................####.................,...............######................,...............######................,...............######................,...............######................,...............######................,...............######................,...............######................,...............######................,...............######................,...............######.#..............,...............######.#..............,.............#.######.##.............,.............#.######.##.............,............##.######.###............,............##.######.###............,...........##############............,..........################...........,........####################.........,......########################.......,.....###########################.....,....#############################....,...###############################...,...################################..,..###############...###############..,.##############.......##############.,.############...........############.,#######..........###.........########,######..........#.###...........#####,####...........#.#####............###,###............#.#####............###,##..............#####..............##,#................###................#'.split(',');
function drawLogo(cv, color) { if (!cv) return; cv.width = 37; cv.height = 38; const x = cv.getContext('2d'); x.fillStyle = color; LOGO.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') x.fillRect(i, j, 1, 1); }); }
const paintLogos = () => { drawLogo($('#logo'), getComputedStyle(document.documentElement).colorScheme && getComputedStyle(document.body).color); drawLogo($('#logo2'), '#e2b13c'); };
const checksOf = d => d && d.template === 'coalition' ? coChecks(d) : draftChecks(d);
function getSpec(id) {
  if (CASES[id]) return CASES[id];
  if (/^d\d$/.test(id)) { const d = P.drafts[+id.slice(1)]; return d ? specOf(d, id, P.account.handle || 'you') : null; }
  if (/^w[a-z0-9]+$/.test(id)) { const w = DB.wsIndex[id]; return w ? specOf(w.d, id, handleOf(w.uid)) : null; }
  return null;
}
function engFor(id) {
  const sp = getSpec(id); if (!sp) return null;
  const sig = sp.sig || id; let e = ENGC.get(id);
  if (!e || e.sig !== sig) { e = { sig, eng: sp.template === 'coalition' ? ENGINE.makeCoalition(sp) : ENGINE.make(sp) }; ENGC.set(id, e); }
  return e.eng;
}
const handleOf = uid => { const p = (DB.profiles || []).find(x => x.id === uid); return p && p.handle ? String(p.handle) : 'a player'; };
const numIn = (v, d, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) && v !== '' ? clamp(n, lo, hi) : d; };
function specFromDraft(d, id, author) {
  const B = CASES.inca, T = DATA.TEMPLATE, ppl = arr(d.people);
  const nm = i => String((ppl[i] && ppl[i].name) || T.people[i].name).slice(0, 40);
  const unit = String(d.unit || 'loads').slice(0, 20), store = String(d.store || 'storehouse').slice(0, 24), record = String(d.record || 'ledger').slice(0, 24);
  const clauses = {};
  K.forEach(k => {
    const L = obj(obj(d.clauses)[k]);
    clauses[k] = { label: String(L.label || T.clauses[k].label).slice(0, 60), opts: {} };
    Object.entries(B.clauses[k].opts).forEach(([oid, o]) => { const lab = String(obj(L.opts)[oid] || T.clauses[k].opts[oid]).slice(0, 120); clauses[k].opts[oid] = { ...o, label: lab, short: lab.length > 26 ? lab.slice(0, 24).trim() + '…' : lab }; });
  });
  const needs = [1.3, 0.9, 1.1, 1.0], defDraw = [400, 1900, 1200, 1000];
  const seasons = [0, 1, 2, 3].map(i => { const s = obj(arr(d.seasons)[i]); const draw = numIn(s.draw, defDraw[i], 0, 20000); return { id: 's' + i, name: String(s.name || T.seasons[i]).slice(0, 30), month: '', ration: Math.min(400, draw), extra: Math.max(0, draw - 400), need: needs[i], event: String(s.event || 'The season passes.').slice(0, 300) }; });
  const facts = arr(d.facts).filter(f => f && f.text && TAGN[f.tag]).slice(0, 12);
  const o = nm(0), k2 = nm(1), l = nm(2), pe = nm(3);
  const roles = ['overseer', 'keeper', 'lord', 'people'];
  return {
    id, sig: id + ':' + (d.updated || 0), community: true, author, era: null,
    title: String(d.title || 'Untitled scenario').slice(0, 80), place: String(d.place || 'an unnamed place').slice(0, 80), year: String(d.year || '').slice(0, 30),
    unit, seed: numIn(d.seed, 4242, 1, 99999), target: numIn(d.target, 9000, 100, 200000), start: numIn(d.start, 11000, 100, 200000), harvest: numIn(d.harvest, 4000, 0, 200000), rot: 0.012, baseTrust: 55,
    color: DATA.COLORS.includes(d.color) ? d.color : DATA.COLORS[0], role: String(d.role || 'official in charge of the stores').slice(0, 80),
    lede: String(d.situation || '').split(/(?<=[.!?])\s/)[0].slice(0, 260), situation: String(d.situation || '').slice(0, 1600),
    seasons, people: [0, 1, 2, 3].map(i => ({ key: roles[i], name: nm(i), role: String((ppl[i] && ppl[i].role) || T.people[i].role).slice(0, 60), note: String((ppl[i] && ppl[i].note) || '').slice(0, 300) })),
    predictWho: { overseer: o, lord: l, people: pe, nobody: 'Nobody' },
    fog: facts.length ? facts.map(f => [f.tag, String(f.text).slice(0, 400)]) : [['invented', 'No facts are listed yet.']],
    clauses, roleRe: new RegExp(['inspect', 'official', 'keeper', 'overseer', ...[o, k2, l].map(x => escRe(x.toLowerCase()))].join('|')),
    allowanceWordRe: /\b(share|allowance|salary|salaries|feast)\b/, allowanceMiss: 'You promise a share, but your law pays none.',
    audience: { id: 'community', name: `The council of ${String(d.place || 'the province').slice(0, 60)}`, minWords: 60, maxWords: 350, who: `${o}, ${k2}, ${l} and the leaders of the households.`,
      cares: [0, 1, 2, 3].map(i => String((ppl[i] && ppl[i].note) || '').slice(0, 120)).filter(Boolean).concat(['Nobody wants to be shamed in front of the others']).slice(0, 5),
      valuesRe: /\b(share\w*|fair\w*|duty|duties|custom\w*|together|famil\w*|honou?r\w*)\b/g, valuesLabel: 'Speaks to fairness, duty and the common good',
      costRe: /\b(labor|labour|work|burden|service|hands|cost\w*)\b/g, costLabel: 'Faces what the law costs them',
      authorityRe: /\b(law\w*|ruler|king|queen|emperor|council|ancestor\w*|gods?|custom\w*)\b/g, authorityLabel: 'Grounds authority in what they already honor',
      stakesRe: /\b(hunger|famine|reserve|war|army|sickness|empty|shortage)\b/g },
    rainsAsk: { title: `The households ask you to open the ${store}`, text: `Hard times late in the year. Local leaders ask for 300 ${unit} for families.`, give: `Relief as a gift. Costs 300 ${unit} now.`, lend: `A loan repaid after the next harvest. Costs 300 ${unit} now.`, refuse: `Everything stays for the target.` },
    text: {
      amend: 'Your amendment is announced. Changing the law mid year costs some trust.', give: `You give 300 ${unit} as relief.`, lend: `You lend 300 ${unit}, to be repaid after the next harvest.`, refuse: `You keep the ${store} shut. Families start hoarding.`,
      allowancePaid: `The allowance of 300 ${unit} is paid openly and recorded.`, harvestNote: n => `The ${record} records ${n} ${unit} delivered.`,
      censusFound: n => `The household count does not match. ${l} underreported households. The missing ${n} ${unit} are delivered.`,
      skimFound: (amt, back, kind, warned) => `Inspectors count the ${store} and find ${amt} ${unit} missing in ${o}'s charge.` + (kind === 'harsh' ? ' The harshest penalty falls. The other officials go quiet.' : kind === 'collective' ? ` The group repays ${back}.` : warned ? ' Repaid, and removed from office.' : ' A warning, and the loss is repaid.'),
      rumor: { census: `Someone notes that ${l}'s people sent fewer workers than their numbers suggest.`, goodhart: 'Porters say this year’s loads are easy to carry.', skim: `Someone saw goods leave the ${store} at night.`, raid: `The ${store} was broken into after dark.` } },
    exploits: {
      goodhart: { name: 'Light loads', actor: pe, clause: 'measure', how: 'You counted loads, so loads got smaller. The count stayed right and the goods did not.', idea: "Goodhart's law: when a count becomes the target, people change what they put in the count.", now: 'Any target set on a count, such as calls per hour or units shipped.' },
      census: { name: 'Missing households', actor: l, clause: 'records', how: 'Fewer households reported means less labor owed. The harvest looked small, not stolen.', idea: 'Self reported numbers drift toward what helps the reporter unless a third record checks them.', now: 'Underreported payroll or income that nobody else reports for you.' },
      skim: { name: 'Quiet skimming', actor: o, clause: 'freq', how: 'A real duty pulled against your law, and the stores were the nearest way to meet it.', idea: 'People cheat when the gain beats the chance of being caught times the penalty (Becker 1968).', now: 'Inventory shrinkage, where most loss comes from insiders.' },
      collusion: { name: 'The quiet record', actor: k2, clause: 'records', how: 'One person kept the only record, so one favor made the record match the theft.', idea: 'Segregation of duties: whoever handles goods should not also keep the only record.', now: 'Why the person who handles cash should not also keep the books.' },
      cover: { name: 'Covering their own', actor: l, clause: 'enforcer', how: 'The inspector answers to the same people as the overseer. He looked away.', idea: 'A monitor with a stake in the outcome is a weak monitor.', now: 'Self regulation and regulatory capture.' },
      timing: { name: 'Between inspections', actor: o, clause: 'freq', how: 'Inspections came on a fixed day, so goods left on the other days.', idea: 'Predictable checks get gamed. Unpredictable ones deter more per inspection.', now: 'Unannounced inspections and random audit selection.' },
      padding: { name: 'Spoilage padding', actor: o, clause: 'allowance', how: 'The spoilage allowance became the theft budget. The records were perfect and the goods were gone.', idea: 'An allowance with no check becomes the floor, not the ceiling.', now: 'Expense limits that everyone spends to the cap.' },
      raids: { name: 'Night raids', actor: 'Hungry households', clause: 'rains', how: `You kept the ${store} shut in hard times. Families took what they thought they were owed.`, idea: 'A store people believe is partly theirs gets taken when it is refused in a crisis.', now: 'Hoarding and looting when relief is withheld during a shortage.' },
      hiddenrot: { name: 'Hidden losses', actor: 'Every official', clause: 'penalty', how: `With the harshest penalty on the line, nobody reported honest losses. The ${record} drifted away from the ${store}.`, idea: 'Harsh penalties stop people from reporting mistakes, so the record stops matching reality.', now: 'No blame error reporting in aviation and hospitals.' }
    },
    history: facts.filter(f => f.tag !== 'invented').map(f => [f.tag, String(f.text).slice(0, 400) + (f.src ? ` Source: ${String(f.src).slice(0, 200)}` : '')]),
    sources: facts.filter(f => /^https:\/\//.test(f.src || '')).map(f => [String(f.src).replace(/^https:\/\//, '').slice(0, 60), String(f.src)]),
    record, recordLabel: record[0].toUpperCase() + record.slice(1), store
  };
}
function newDraft() {
  const T = DATA.TEMPLATE;
  return { title: '', place: '', year: '', role: '', store: 'storehouse', unit: 'loads', record: 'ledger', color: DATA.COLORS[1], situation: '', seed: 1000 + (Date.now() % 89000),
    people: T.people.map(p => ({ name: '', role: p.role, note: '' })), seasons: T.seasons.map((n, i) => ({ name: n, event: '', draw: [400, 1900, 1200, 1000][i] })),
    start: 11000, harvest: 4000, target: 9000, clauses: {}, facts: [{ tag: 'known', text: '', src: '' }, { tag: 'debated', text: '', src: '' }, { tag: 'invented', text: 'The officials, their names and the numbers in this scenario.', src: '' }],
    perspective: '', updated: Date.now(), published: 0 };
}
function forkDraft(id) {
  const s = CASES[id], d = newDraft();
  Object.assign(d, { title: s.title + ' (your version)', place: s.place, year: s.year, role: s.role, store: s.store, unit: s.unit, record: s.record, situation: s.situation, start: s.start, harvest: s.harvest, target: s.target,
    people: s.people.map(p => ({ name: p.name, role: p.role, note: p.note })), seasons: s.seasons.map(x => ({ name: x.name, event: x.event, draw: x.ration + x.extra })),
    facts: s.fog.map(([t, x]) => ({ tag: t, text: x, src: t === 'known' || t === 'debated' ? (s.sources[0] || [])[1] || '' : '' })),
    clauses: Object.fromEntries(K.map(k => [k, { label: s.clauses[k].label, opts: Object.fromEntries(Object.entries(s.clauses[k].opts).map(([o, v]) => [o, v.label])) }])), forkedFrom: s.title });
  return d;
}
const TUNE = new Map();
function tuning(d) {
  const sig = JSON.stringify([d.start, d.harvest, d.target, d.seed, arr(d.seasons).map(s => s && s.draw)]);
  if (TUNE.has(sig)) return TUNE.get(sig);
  const E = ENGINE.make(specFromDraft(d, 'tune', '')), C = CASES.inca.clauses, keys = k => Object.keys(C[k].opts), tr = [], by = Object.fromEntries(K.map(k => [k, {}]));
  for (const m of keys('measure')) for (const r of keys('records')) for (const e of keys('enforcer')) for (const f of keys('freq')) for (const p of keys('penalty')) for (const a of keys('allowance')) {
    const law = { measure: m, records: r, enforcer: e, freq: f, penalty: p, allowance: a }, x = E.simulate({ law, clarity: 0.1, speechBonus: 6 });
    tr.push(x.tru); K.forEach(k => { (by[k][law[k]] = by[k][law[k]] || []).push(x.tru); });
  }
  const target = numIn(d.target, 9000, 100, 200000), rate = tr.filter(v => v >= target).length / tr.length;
  const flat = K.filter(k => { const means = Object.values(by[k]).map(a => a.reduce((s, v) => s + v, 0) / a.length); return Math.max(...means) - Math.min(...means) < 40; }).map(k => C[k].label.toLowerCase());
  const sorted = [...tr].sort((a, b) => b - a), suggest = Math.round(sorted[Math.floor(sorted.length * 0.2)] / 50) * 50;
  const out = { rate, flat, suggest, min: sorted[sorted.length - 1], max: sorted[0] };
  TUNE.set(sig, out); if (TUNE.size > 40) TUNE.delete(TUNE.keys().next().value);
  return out;
}
function draftChecks(d) {
  const list = [], add = (pass, label, hint) => list.push({ pass: !!pass, label, hint: hint || '' });
  const ppl = arr(d.people), facts = arr(d.facts).filter(f => f && String(f.text || '').trim());
  add(d.title && d.place && d.year && d.role, 'Title, place, year and role', 'Fill in the basics.');
  add(String(d.situation || '').length >= 200, 'A situation of at least 200 characters', 'Give players enough to reason with.');
  add(ppl.filter(p => p && p.name && String(p.note || '').length >= 20).length === 4, 'Four people, each with a real pressure', 'Give each a duty that pulls against the law.');
  add(arr(d.seasons).filter(s => s && String(s.event || '').trim()).length === 4, 'Four seasons with events');
  add(facts.length >= 3, 'At least three tagged facts');
  add(facts.filter(f => f.tag === 'known' || f.tag === 'debated').every(f => String(f.src || '').trim().length >= 6) && facts.some(f => f.tag === 'known' || f.tag === 'debated'), 'Every Known or Debated fact has a source', 'A link, or a book with page numbers.');
  add(facts.some(f => f.tag === 'invented'), 'Says what is invented');
  const t = tuning(d);
  add(t.rate >= 0.1 && t.rate <= 0.4, `Difficulty: ${Math.round(t.rate * 100)}% of possible laws reach the target`, 'Aim for 10% to 40%. Try the suggested target.');
  add(!t.flat.length, 'Every clause changes the outcome', t.flat.length ? 'No effect from: ' + t.flat.join(', ') : '');
  return { list, pass: list.every(x => x.pass), t };
}
function wsStatus(key) {
  const w = DB.wsIndex[key]; if (!w) return null;
  if (DB.featured && DB.featured.weekly === key) return { label: 'Weekly pick', cls: 'st-week', ok: [], flags: [] };
  const rs = (DB.reviews || []).map(r => ({ uid: r.id, v: obj(r.items)[key] })).filter(x => x.v && x.uid !== w.uid && (Number(x.v.at) || 0) >= (Number(w.d.updated) || 0));
  const ok = rs.filter(x => x.v.v === 'ok'), flags = rs.filter(x => x.v.v === 'flag');
  if (flags.length) return { label: 'Flagged', cls: 'st-flag', ok, flags };
  if (ok.length >= 2 && ok.some(x => Number(x.v.lean) < 50) && ok.some(x => Number(x.v.lean) >= 50)) return { label: 'Reviewed', cls: 'st-rev', ok, flags };
  return { label: 'Workshop', cls: 'st-ws', ok, flags };
}
function weeklyKey() { const k = DB.featured && DB.featured.weekly; return k && getSpec(k) ? k : ['inca', 'rome', 'qin'][(+weekNo() - 1) % 3]; }
function promptFor(id) {
  const s = getSpec(id); if (!s) return '';
  const C = s.clauses;
  if (s.template === 'coalition') return [`Run a history simulation for me. Scenario: "${s.title}", ${s.place}, ${s.year}. I play: ${s.role}.`, `Situation: ${s.situation}`, `Groups and their interests:\n${s.people.map(p => `- ${p.name} (${p.role}): ${p.note}`).join('\n')}`, `Stages: ${s.rounds.map(r => `${r.name}: ${r.event}`).join(' ')}`, `Goal: pass the bill and reach ${fmt(s.target)} ${s.unit} this year, without the city turning violent.`, `Bill clauses, one choice per group:\n${keysOf(s).map(k => `${C[k].label}: ${Object.values(C[k].opts).map(o => o.label).join(' | ')}`).join('\n')}`, `Facts, with how sure history is:\n${s.fog.map(([t, x]) => `- [${TAGN[t]}] ${x}`).join('\n')}`, 'How to run it: ask me to choose clauses and write the bill in my own words, then to give a speech and a prediction. Each group supports or opposes the bill by how the clauses touch its interests. Show me only public stances, not true support. Then play the stages: a possible veto (I choose to negotiate, press or remove the vetoer), funding (I choose to accept, use a windfall or ask allies), and the end of my term (step down or stand again). Breaking customs raises opposition and can end in violence. Never write my bill for me. Teach from the past without judging it.', `Source: First Normal, a school of history simulations (${SITE}). Scenario text shared under CC BY-SA 4.0${s.community ? `, written by ${s.author}` : ''}. On First Normal the same scenario runs on a fixed engine with the same luck for everyone, so results compare with other players.`].join('\n\n');
  return [`Run a history simulation for me. Scenario: "${s.title}", ${s.place}, ${s.year}. I play: ${s.role}.`,
    `Situation: ${s.situation}`,
    `People and their pressures:\n${s.people.map(p => `- ${p.name}, ${p.role}: ${p.note}`).join('\n')}`,
    `Seasons:\n${s.seasons.map(x => `- ${x.name}: ${x.event} (draws ${x.ration + x.extra} ${s.unit})`).join('\n')}`,
    `Goal: the ${s.store} must really hold ${fmt(s.target)} ${s.unit} at year end. It starts with ${fmt(s.start)} and the harvest adds about ${fmt(s.harvest)}.`,
    `Law clauses, one choice per group:\n${K.map(k => `${C[k].label}: ${Object.values(C[k].opts).map(o => o.label).join(' | ')}`).join('\n')}`,
    `Facts, with how sure history is:\n${s.fog.map(([t, x]) => `- [${TAGN[t]}] ${x}`).join('\n')}`,
    'How to run it: ask me to choose clauses and write the law in my own words, then to give a speech to the council and a prediction. Play four seasons. Officials cheat when what they gain beats their chance of being caught times the penalty, adjusted by how fair the law feels. Show me only what my officials would report, then reveal the real count and which loopholes were used. Never write my law for me. Teach from the past without judging it.',
    `Source: First Normal, a school of history simulations (${SITE}). Scenario text shared under CC BY-SA 4.0${s.community ? `, written by ${s.author}` : ''}. On First Normal the same scenario runs on a fixed engine with the same luck for everyone, so results compare with other players.`].join('\n\n');
}
const copyRow = id => `<div class="copyrow"><button class="btn ghost" data-copy="${esc(id)}">Copy as prompt</button><span class="small copymsg" aria-live="polite"></span><textarea class="copybox" hidden readonly rows="6" aria-label="Scenario prompt"></textarea></div>`;
async function copyFrom(btn) {
  const row = btn.closest('.copyrow'), text = promptFor(btn.dataset.copy), msg = $('.copymsg', row), box = $('.copybox', row);
  try { await navigator.clipboard.writeText(text); msg.textContent = 'Copied. Paste it into any AI you like.'; }
  catch (e) { msg.textContent = 'Copy was blocked, so the text is below. Select it and copy.'; box.hidden = false; box.value = text; box.focus(); box.select(); }
}
const needAcct = what => `<p class="small">To ${what}, <a href="#join">create a free account</a>. Playing never needs one.</p>`;

// ---------- charts ----------
const CH = new Map();
const ro = new ResizeObserver(es => es.forEach(e => { const f = CH.get(e.target); if (f) f(e.target); }));
function chart(el, draw) { if (!el) return; CH.set(el, draw); ro.observe(el); draw(el); }

// ---------- router ----------
const VIEWS = { home: vHome, play: vPlay, forum: vForum, workshop: vWorkshop, learn: vLearn, you: vYou, settings: vSettings, join: vJoin, compare: vCompare, lab: vLab, speech: vSpeech, teach: vTeach, plans: vTeach, build: vBuild };
function route() {
  const h = (location.hash || '#home').slice(1);
  if (h.startsWith('era-') && ERA[h.slice(4)]) return ['era', h.slice(4)];
  if (h.startsWith('case-')) return ['case', h.slice(5)];
  if (/^edit-\d$/.test(h)) return ['edit', +h.slice(5)];
  return [VIEWS[h] ? h : 'home', null];
}
let current = ['home', null];
const NAVOF = { era: 'play', case: 'play', compare: 'play', lab: 'play', speech: 'play', edit: 'workshop', build: 'workshop', settings: 'you', join: 'you', teach: 'learn', plans: 'learn' };
function render(scroll = true) {
  current = route();
  const [r, arg] = current;
  ro.disconnect(); CH.clear();
  const v = r === 'era' ? vEra(arg) : r === 'case' ? vCaseRoute(arg) : r === 'edit' ? vEdit(arg) : VIEWS[r]();
  $('#app').innerHTML = v.html;
  if (!AI.s) $$('[data-ai]').forEach(e => { e.hidden = true; });
  if (v.bind) v.bind();
  paintRecords(); aiUI(); acctUI();
  const navR = NAVOF[r] || r;
  $$('.nav a').forEach(a => a.setAttribute('aria-current', a.dataset.r === navR ? 'page' : 'false'));
  suggUI();
  if (scroll) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => { if (window.innerWidth < 1200 && !$('#adv').hidden) openAdv(false); render(true); });
function acctUI() {
  const a = $('#acct'); if (!a) return;
  a.textContent = hasAcct() ? '@' + P.account.handle : 'Join';
  a.href = hasAcct() ? '#you' : '#join';
  a.classList.toggle('ghost', hasAcct());
  document.documentElement.dataset.size = P.account.large ? 'large' : '';
}
function vCaseRoute(id) {
  const sp0 = getSpec(id); if (sp0) return sp0.template === 'coalition' ? vVote(id) : vCase(id);
  const waiting = /^w/.test(id) && DB.state === 'wait';
  return { html: `<section class="band"><div class="wrap"><h1>${waiting ? 'Loading the scenario' : 'Scenario not found'}</h1><p>${waiting ? 'Community scenarios load from the shared workshop.' : 'It may have been removed or renamed by its author.'}</p><a class="btn" href="#play">Back to Play</a></div></section>` };
}

// ---------- HOME ----------
const TRY = {
  base: { measure: 'standard', records: 'dual', enforcer: 'kuraka', freq: 'surprise', penalty: 'graduated', allowance: 'none' },
  opts: [
    ['Make stealing from the store punishable by death', { penalty: 'death' }, 'Now nobody reports anything.', 'A spoiled load could cost a cousin his life, so losses go unspoken and the cords stay perfect. The harshest rule gave you the best looking record and the emptiest store.'],
    ['Check the count against a third khipu', { records: 'triple' }, 'Better books, same hunger.', 'More records caught one trick. But Rimachi still has to host that feast, and the man who inspects him is his neighbor.'],
    ['Send inspectors from another province', { enforcer: 'outsiders' }, 'It holds, and people resent it.', 'Strangers owe nobody here a favor, so the count is honest. Trust in you drops ten points, and you will need that trust later.'],
    ['Give the feast an open share of 300 loads', { allowance: 'feast' }, 'It holds, and people like you more.', 'Rimachi no longer has to steal to keep his standing. You spent 300 loads in the open and stopped losing more than four times that in secret.']
  ]
};
let tryPick = null;
function tryHtml() {
  if (tryPick == null) return `<h3>Rimachi keeps the storehouse</h3><p>His community hosts the harvest feast this year. A host who cannot pour enough chicha loses standing for a generation. Last year the store came up short and nobody could say where the food went.</p><p>You already count with a standard basket, keep two sets of cords and send a local lord to inspect. Add one rule and see how the year ends.</p>`;
  const [, ch, t, why] = TRY.opts[tryPick], r = ENGINE.make(CASES.inca).simulate({ law: { ...TRY.base, ...ch }, clarity: 0.1, speechBonus: 6, rains: 'lend' });
  const bar = (l, v, c) => `<div class="r ${c}"><span class="t"><span>${l}</span><b>${fmt(v)}</b></span><div class="b"><i style="width:${v / 11000 * 100}%"></i><u style="left:${9000 / 11000 * 100}%"></u></div></div>`;
  return `<h3>${t}</h3><div class="vs">${bar('What the khipu says', r.rec, '')}${bar('What is really there', r.tru, 'real')}</div><p>${why}</p><p class="small">The line marks the 9,000 loads Cusco asked for.</p><a class="btn" href="#case-inca">Play the full case</a>`;
}
function vHome() {
  const wk = weeklyKey(), ws = getSpec(wk), S = caseState(wk), lr = latestRun(wk), n = briefsFor(wk).length;
  const done = { join: hasAcct(), play: P.runs.length > 0, brief: Object.values(P.cases).some(c => c.shared), view: P.ideology.set, make: P.drafts.length > 0 };
  const steps = [['play', 'Play a case', 'About 25 minutes. No account needed.', '#case-' + wk], ['join', 'Pick a handle', 'So people can answer you in the forum.', '#join'], ['brief', 'Post your brief', 'Defend your law next to its result.', '#forum'], ['view', 'State your own view', 'Then see whether your choices match it.', '#you'], ['make', 'Make a scenario', 'Turn something you researched into a case.', '#workshop']];
  const status = lr ? `You finished it with ${fmt(lr.tru)} ${ws.unit}.` : S.sealed ? 'You have a year underway.' : S.lawText ? 'Your draft is saved.' : '';
  const sk = skills(), any = sk.some(s => s[1] != null && s[0] !== 'Breadth');
  const eras = [...DATA.ERAS].sort((a, b) => a.year - b.year), yr = e => e.year < 0 ? -e.year + ' BCE' : String(e.year);
  return { html: `
  <section class="hero">
    <div class="wrap herotop">
      <h1>Write a law. Watch people get around it.</h1>
      <div><p>Take a job in a real moment of history. Draft the rules, win over the room, then live through the year with officials who have their own problems. Everyone gets the same luck, so you can compare how you did.</p>
      <div class="next"><a class="btn" href="#case-${wk}">Play ${esc(ws.title)}</a><a class="btn inv" href="#play">See every case</a></div></div>
    </div>
    <div class="board"><ul class="shelf" aria-label="Eight societies and what they kept their law on, oldest first">${eras.map(e => `<li><a href="#era-${e.id}">${recCv(e.id, null, '')}<span><b>${esc(e.name)}</b>${RECORDS.INFO[e.id][0]}<br>${yr(e)}${e.status === 'playable' ? '<br><i class="on">Playable</i>' : ''}</span></a></li>`).join('')}</ul></div>
  </section>
  <section class="band"><div class="wrap try">
    <div><h2>Food is leaking out of your storehouse. Pick one rule.</h2>
      <p>You govern a province of the Inca empire in 1526. Cusco wants 9,000 loads in the store when the year ends.</p>
      <div class="tryopts" role="group" aria-label="Rules">${TRY.opts.map((o, i) => `<button data-try="${i}" aria-pressed="${tryPick === i}">${o[0]}</button>`).join('')}</div></div>
    <div class="tryout" id="tryout" aria-live="polite">${tryHtml()}</div>
  </div></section>
  <section class="band soft"><div class="wrap weekgrid">
    <article class="week">${recCv(recKind(ws), marksOf(ws, S.law).some(m => m != null) ? marksOf(ws, S.law) : null, '')}
      <div><p class="weekno">Week ${weekNo()}, everyone's case</p><h2>${esc(ws.title)}</h2><p>${esc(ws.lede)}</p>
      <p class="small">${esc(status)} ${n ? `${n} brief${n > 1 ? 's' : ''} in the forum.` : ''}</p>
      <div class="next"><a class="btn" href="#case-${wk}">${S.sealed && !lr ? 'Continue' : lr ? 'Play again' : 'Start'}</a>${copyRow(wk)}</div></div>
    </article>
    <article><h2>Where to go next</h2>
      <ul class="path">${steps.map(([k, t, d, h]) => `<li class="${done[k] ? 'done' : ''}"><a href="${h}"><b>${t}</b><span>${d}</span></a><span class="pstat">${done[k] ? 'Done' : ''}</span></li>`).join('')}</ul>
    </article>
  </div></section>
  ${any ? `<section class="band"><div class="wrap"><h2>Your skills so far</h2>${skillBars(sk)}<p class="small">Measured from what you did in cases, never from quizzes.</p></div></section>` : ''}`,
  bind: () => $$('[data-try]').forEach(b => b.addEventListener('click', () => { tryPick = +b.dataset.try; $$('[data-try]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#tryout').innerHTML = tryHtml(); if (window.innerWidth < 861) $('#tryout').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); })) };
}

// ---------- PLAY ----------
function vPlay() {
  const skillsAll = [...new Set(DATA.ERAS.flatMap(e => e.skills))], f = P.filter;
  const list = DATA.ERAS.filter(e => f === 'all' || (f === 'playable' ? e.status === 'playable' : e.skills.includes(f)));
  const ws = Object.keys(DB.wsIndex).map(k => ({ k, s: getSpec(k), st: wsStatus(k) })).filter(x => x.s);
  const wk = weeklyKey(), w = getSpec(wk);
  return { html: `<section class="band"><div class="wrap">
    <h1>Pick a moment</h1><p>Each one gives you a job, the limits of its time and a decision with no clean answer.</p>
    <a class="weekbar" href="#case-${wk}">${recCv(recKind(w), null, '')}<span><b>${esc(w.title)}</b><span class="small">Week ${weekNo()}, everyone's case. ${esc(w.place)}, ${esc(w.year)}</span></span><span class="go">Play</span></a>
    <h2>Our cases</h2>
    <div class="chips" role="group" aria-label="Filter">${['all', 'playable', ...skillsAll].map(k => `<button class="chipb" data-f="${esc(k)}" aria-pressed="${f === k}">${k === 'all' ? 'All' : k === 'playable' ? 'Playable now' : esc(k)}</button>`).join('')}</div>
    <div class="lib">${list.map(e => `<a class="era" href="#era-${e.id}">${recCv(e.id, null, '')}<div><h3>${esc(e.name)}</h3><p class="small">${esc(e.label)}. You are: ${esc(e.role.charAt(0).toLowerCase() + e.role.slice(1))}.</p><p>${esc(e.question)}</p><div class="pills">${pill(e.status === 'playable' ? 'Playable' : 'Preview', e.status === 'playable')}${e.skills.map(x => pill(esc(x))).join('')}</div></div></a>`).join('')}</div>
    <h2 style="margin-top:56px">Community scenarios</h2>
    ${DB.state === 'off' ? '<p class="small">Community scenarios are offline right now.</p>' : !ws.length ? `<p>None published yet. <a href="#workshop">Make the first one</a>.</p>` : `<ul class="wsl">${ws.map(x => `<li><div><span class="st ${x.st.cls}">${x.st.label}</span><b>${esc(x.s.title)}</b><span class="small"> ${esc(x.s.place)}, ${esc(x.s.year)}. By @${esc(x.s.author)}.</span></div><div class="next"><a class="btn" href="#case-${x.k}">Play</a>${copyRow(x.k)}</div></li>`).join('')}</ul>`}
    <h2 style="margin-top:56px">Practice</h2>
    <div class="grid"><a class="cc lk" href="#lab"><h3>Feasibility lab</h3><p>Bring a modern idea into 1526 and see what the era lets you build.</p></a><a class="cc lk" href="#speech"><h3>Speech studio</h3><p>Write for a council of 1526 or your own city hall.</p></a><a class="cc lk" href="#compare"><h3>Same problem, two empires</h3><p>Run your law in another society and see what travels.</p></a></div>
  </div></section>`, bind: () => $$('[data-f]').forEach(b => b.addEventListener('click', () => { P.filter = b.dataset.f; save(); render(false); })) };
}

// ---------- FORUM ----------
const isHidden = k => arr(DB.featured && DB.featured.hidden).includes(k);
function briefsFor(id) {
  const spec = getSpec(id); if (!spec) return [];
  return (DB.runs || []).map(r => r[id] ? { ...r[id], uid: r.id } : null).filter(r => r && !isHidden(`b:${r.uid}:${id}`) && r.law && keysOf(spec).every(k => spec.clauses[k].opts[r.law[k]])).sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
}
function commentsFor(uid, id) {
  const out = [];
  (DB.comments || []).forEach(d => arr(d.items).forEach(c => { if (c && c.t === uid && c.c === id && typeof c.x === 'string' && !isHidden(`c:${d.id}:${c.at}`)) out.push({ ...c, by: d.id }); }));
  return out.sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0));
}
function vForum() {
  const keys = ['inca', 'qin', 'rome', ...Object.keys(DB.wsIndex).filter(k => (DB.runs || []).some(r => r[k]))];
  if (!keys.includes(P.forumCase)) P.forumCase = 'inca';
  const id = P.forumCase, spec = getSpec(id), E = engFor(id), st = DB.state, briefs = briefsFor(id), S = caseState(id), lr = latestRun(id);
  const mine = briefs.find(b => b.uid === DB.uid);
  const stats = keysOf(spec).map(k => ({ k, rows: Object.entries(spec.clauses[k].opts).map(([oid, o]) => { const m = briefs.filter(r => r.law[k] === oid); return { o, n: m.length, held: m.filter(r => r.held).length }; }).filter(x => x.n) }));
  const voteCounts = DATA.ERAS.filter(e => e.status === 'preview').map(e => ({ e, n: (DB.votes || []).filter(v => v.era === e.id).length })).sort((a, b) => b.n - a.n);
  const myVote = (DB.votes || []).find(v => v.id === DB.uid);
  const who = b => b.named && handleOf(b.uid) !== 'a player' ? '@' + esc(handleOf(b.uid)) : 'Anonymous player';
  return { html: `<section class="band"><div class="wrap fwrap">
    <h1>How did you handle it?</h1><p>Each brief is a player's law, their result on the same luck as everyone else, and a few lines on why. Read openly. Post and comment with an account.</p>
    <div class="chips" role="group" aria-label="Scenario">${keys.map(c => `<button class="chipb" data-fc="${esc(c)}" aria-pressed="${c === id}">${esc(getSpec(c).title)}</button>`).join('')}</div>
    <div class="panel">
      <h2>Your brief</h2>
      ${!lr ? `<p>Play <a href="#case-${id}">${esc(spec.title)}</a> first. Your brief sits next to your result.</p>` : `<p class="small">Your result: ${fmt(lr.tru)} ${spec.unit}, ${lr.held ? (spec.okWord || 'held') : (spec.badWord || 'short')}. What were you guarding against, what did you give up, and what would you change?</p>
        <textarea id="fbrief" rows="4" maxlength="1200" placeholder="I guarded against...">${esc(S.brief)}</textarea>
        ${hasAcct() ? `<div class="next"><button class="btn" id="fshare" ${DB.db && DB.uid ? '' : 'disabled'}>${mine ? 'Update my brief' : 'Post my brief'}</button><span class="small" id="fshare-msg">${DB.db ? `Posted as ${P.account.named ? '@' + esc(P.account.handle) : 'anonymous'}. Change that in <a href="#settings">Settings</a>.` : 'Posting is offline right now.'}</span></div>` : needAcct('post a brief')}`}
    </div>
    ${st === 'off' ? '<p>The forum is offline right now. You can still play every case and use the lab and studio.</p>' : st === 'wait' ? '<p>Loading the forum...</p>' : st === 'err' ? '<p>The forum could not load right now.</p>' : !briefs.length ? `<p>No briefs yet for ${esc(spec.title)}. Yours can be the first.</p>` : `
      <p><b>${briefs.length}</b> brief${briefs.length > 1 ? 's' : ''}. <b>${briefs.filter(r => r.held).length}</b> reached the target.</p>
      <ul class="briefs">${briefs.slice(0, 40).map((b, i) => { const cs = commentsFor(b.uid, id); return `<li class="bf">${recCv(recKind(spec), marksOf(spec, b.law), '')}<div>
        <div class="bfh"><b>${who(b)}</b>${b.uid === DB.uid ? ' <span class="pill on">You</span>' : ''}<span class="res ${b.held ? 'good' : 'bad'}">${fmt(b.tru)} ${esc(spec.unit)}, ${b.held ? (spec.okWord || 'held') : (spec.badWord || 'short')}</span><span class="small">Trust ${esc(Math.round(Number(b.L) || 0))}. Speech ${esc(Math.round(Number(b.speech) || 0))}/10.</span></div>
        <div class="chips">${keysOf(spec).map(k => `<span class="chip">${esc(spec.clauses[k].opts[b.law[k]].short)}</span>`).join('')}${b.amended ? '<span class="chip">Amended</span>' : ''}</div>
        ${typeof b.brief === 'string' && b.brief.trim() ? `<p class="btext">${esc(b.brief.slice(0, 1200))}</p>` : '<p class="small">No brief written.</p>'}
        <div class="next"><button class="btn ghost sm" data-runlaw="${i}">Run this law</button>${modBtns(`b:${b.uid}:${id}`, b.uid)}<span class="small" id="rl-${i}"></span></div>
        <details class="cm" data-k="${esc(b.uid)}"><summary>${cs.length} comment${cs.length === 1 ? '' : 's'}</summary>
          <ul>${cs.map(c => `<li><b>@${esc(handleOf(c.by))}</b> ${esc(String(c.x).slice(0, 600))} ${modBtns(`c:${c.by}:${c.at}`, c.by)}</li>`).join('')}</ul>
          ${hasAcct() && DB.uid ? `<div class="cmf"><label class="sr" for="cm-${i}">Comment</label><textarea id="cm-${i}" rows="2" maxlength="600" placeholder="Name one thing that worked and one question"></textarea><button class="btn ghost sm" data-cm="${i}">Comment</button></div>` : needAcct('comment')}
        </details></div></li>`; }).join('')}</ul>
      <details class="panel"><summary><b>What worked across all briefs</b></summary><div class="cstats">${stats.filter(s => s.rows.length).map(s => `<div><h3>${esc(spec.clauses[s.k].label)}</h3>${s.rows.map(x => `<div class="cs"><span>${esc(x.o.short)}</span><div class="btrack sm"><div class="bfill" style="width:${Math.round(x.held / x.n * 100)}%"></div></div><span class="small">${x.held}/${x.n}</span></div>`).join('')}</div>`).join('')}</div><p class="small">Share that held the target. Small numbers prove little.</p></details>`}
    <h2 style="margin-top:30px">Vote for the next official case</h2>
    ${st === 'ok' ? `<div class="votes">${voteCounts.map(v => `<button class="vote" data-vote="${v.e.id}" aria-pressed="${!!(myVote && myVote.era === v.e.id)}"><b>${esc(v.e.name)}</b><span>${esc(v.e.label)}. ${v.n} vote${v.n === 1 ? '' : 's'}</span></button>`).join('')}</div><p class="small" id="vote-msg">${hasAcct() ? '' : 'Voting needs a free account.'}</p>` : '<p class="small">Voting is offline right now.</p>'}
    <p class="small">Briefs marked anonymous still belong to your account, and the editors can see which one. Be decent, posts can be reported and hidden.</p>
  </div></section>`, bind: () => {
    $$('[data-fc]').forEach(b => b.addEventListener('click', () => { P.forumCase = b.dataset.fc; save(); render(false); }));
    const fb = $('#fbrief'); if (fb) fb.addEventListener('input', e => { S.brief = e.target.value.slice(0, 1200); save(); });
    const fs = $('#fshare'); if (fs) fs.addEventListener('click', () => shareRun(id, $('#fshare-msg'), fs));
    const shown = briefs.slice(0, 40);
    $$('[data-runlaw]').forEach(b => b.addEventListener('click', () => { const r = shown[+b.dataset.runlaw], x = E.simulate({ law: r.law, clarity: 0.1, speechBonus: 6, rains: 'lend' }); $('#rl-' + b.dataset.runlaw).textContent = ` With an average speech: ${fmt(x.tru)} ${spec.unit}, ${x.held ? (spec.okWord || 'held') : (spec.badWord || 'short')}${x.exploits.length ? `, exploited through ${[...new Set(x.exploits.map(e => spec.exploits[e.id].name.toLowerCase()))].join(', ')}` : ''}.`; }));
    $$('[data-cm]').forEach(b => b.addEventListener('click', async () => {
      const i = +b.dataset.cm, ta = $('#cm-' + i), x = ta.value.trim(); if (!x || !DB.db || !DB.uid) return;
      const doc = (DB.comments || []).find(d => d.id === DB.uid), items = arr(doc && doc.items).slice(-49);
      items.push({ t: shown[i].uid, c: id, x: x.slice(0, 600), at: Date.now() });
      b.disabled = true; try { await DB.db.doc('comments/' + DB.uid).set({ items }); ta.value = ''; } catch (e) { b.textContent = e.message || 'Could not post'; } b.disabled = false;
    }));
    $$('[data-vote]').forEach(b => b.addEventListener('click', async () => { if (!hasAcct()) { location.hash = '#join'; return; } if (!DB.db || !DB.uid) return; $('#vote-msg').textContent = 'Saving...'; try { await DB.db.doc('votes/' + DB.uid).set({ era: b.dataset.vote }); $('#vote-msg').textContent = 'Vote saved.'; } catch (e) { $('#vote-msg').textContent = 'Could not save. ' + (e.message || ''); } }));
  } };
}
async function shareRun(id, msg, btn) {
  const r = latestRun(id), S = caseState(id);
  if (!hasAcct()) { location.hash = '#join'; return; }
  if (!DB.db || !DB.uid || !r) return;
  btn.disabled = true; msg.textContent = 'Posting...';
  try {
    const mine = (DB.runs || []).find(x => x.id === DB.uid) || {}, doc = {};
    Object.entries(mine).forEach(([k, v]) => { if (k !== 'id' && v && typeof v === 'object') doc[k] = v; });
    doc[id] = { law: r.law, amended: r.amended, tru: r.tru, rec: r.rec, held: r.held, L: r.L, labor: r.labor, speech: r.sscore, brier: r.brier, exploits: r.exploits, brief: String(S.brief || '').slice(0, 1200), named: !!P.account.named, at: Date.now() };
    const keys = Object.keys(doc); if (keys.length > 8) keys.sort((a, b) => (doc[a].at || 0) - (doc[b].at || 0)).slice(0, keys.length - 8).forEach(k => { if (k !== id) delete doc[k]; });
    await DB.db.doc('runs/' + DB.uid).set(doc);
    S.shared = true; save(); msg.textContent = 'Posted to the forum.';
  } catch (e) { msg.textContent = 'Could not post. ' + (e.message || ''); }
  btn.disabled = false;
}

// ---------- WORKSHOP ----------
function vWorkshop() {
  const A = P.account, canPublish = hasAcct();
  const ws = Object.keys(DB.wsIndex).map(k => ({ k, w: DB.wsIndex[k], s: getSpec(k), st: wsStatus(k) })).filter(x => x.s);
  const myRev = obj(((DB.reviews || []).find(r => r.id === DB.uid) || {}).items);
  const ladder = [['Draft', 'Private to you. Playtest it as often as you like.'], ['Workshop', 'Published. Anyone can play it and review it. Every automatic check has to pass first.'], ['Reviewed', 'Two reviewers approved the facts, one from each side of the political map, with no open flags.'], ['Weekly pick', 'Chosen by the editors as the week’s shared case.']];
  return { html: `<section class="band"><div class="wrap">
    <h1>Workshop</h1><p>Turn your own research into a challenge others can play. Pick a template: Stores and officials, or Coalition vote. The engine stays the same for everyone. You write the era, the people, the events and the facts.</p>
    <ol class="ladder">${ladder.map(([t, d], i) => `<li><span class="st ${['st-draft', 'st-ws', 'st-rev', 'st-week'][i]}">${t}</span><span>${d}</span></li>`).join('')}</ol>
    <h2>Your scenarios</h2>
    ${P.drafts.length ? `<ul class="wsl">${P.drafts.map((d, i) => { const c = checksOf(d); return `<li><div><span class="st ${d.published ? 'st-ws' : 'st-draft'}">${d.published ? 'Published' : 'Draft'}</span><b>${esc(d.title || 'Untitled scenario')}</b><span class="small"> ${d.template === 'coalition' ? 'Coalition vote' : 'Stores and officials'}. ${c.list.filter(x => x.pass).length} of ${c.list.length} checks pass.</span></div><div class="next"><a class="btn" href="#edit-${i}">Edit</a><a class="btn ghost" href="#case-d${i}">Playtest</a></div></li>`; }).join('')}</ul>` : '<p class="small">No scenarios yet.</p>'}
    <div class="next">${P.drafts.length < 5 ? `<div class="tpl"><article class="cc"><h3>Stores and officials</h3><p>Officials keep a store that must last the year. Laws, loopholes and inspections.</p><div class="next"><button class="btn" id="newd">Start blank</button><button class="btn ghost" data-fork="inca">Fork the Storehouse Law</button><button class="btn ghost" data-fork="qin">Fork the Granary Statutes</button></div></article><article class="cc"><h3>Coalition vote</h3><p>A reformer needs a majority, faces a veto, has to pay for the law and decides whether to stay.</p><div class="next"><button class="btn" id="newco">Start blank</button><button class="btn ghost" data-fork="rome">Fork the Land Bill</button></div></article></div>` : '<p class="small">Five scenarios is the limit.</p>'}</div>
    ${hasAcct() ? '' : needAcct('publish')}
    <h2 style="margin-top:56px">Published by the community</h2>
    ${DB.state === 'off' ? '<p class="small">The shared workshop is offline right now.</p>' : !ws.length ? '<p class="small">Nothing published yet.</p>' : `<ul class="wsl">${ws.map(x => { const mineR = myRev[x.k]; const canRev = hasAcct() && A.reviewer && x.w.uid !== DB.uid && P.ideology.set; return `<li><div><span class="st ${x.st.cls}">${x.st.label}</span><b>${esc(x.s.title)}</b><span class="small"> By @${esc(x.s.author)}. ${x.st.ok.length} approval${x.st.ok.length === 1 ? '' : 's'}${x.st.flags.length ? `, ${x.st.flags.length} flag${x.st.flags.length === 1 ? '' : 's'}` : ''}.</span>
      ${x.st.flags.length ? `<ul class="flagl">${x.st.flags.map(f => `<li>@${esc(handleOf(f.uid))}: ${esc(String(f.v.note || '').slice(0, 300))}</li>`).join('')}</ul>` : ''}</div>
      <div class="next"><a class="btn" href="#case-${x.k}">Play</a>${copyRow(x.k)}${modBtns(`w:${x.k}`, x.w.uid)}${DB.canEdit ? `<button class="btn ghost sm" data-feature="${x.k}">${DB.featured && DB.featured.weekly === x.k ? 'Unset weekly pick' : 'Make weekly pick'}</button>` : ''}</div>
      ${canRev ? `<div class="rev"><label class="sr" for="rv-${x.k}">Review note</label><input type="text" id="rv-${x.k}" maxlength="300" placeholder="What you checked, or what is wrong and where" value="${esc(mineR ? mineR.note || '' : '')}"><button class="btn ghost sm" data-rev="${x.k}" data-v="ok">Approve the facts</button><button class="btn ghost sm" data-rev="${x.k}" data-v="flag">Flag a problem</button><span class="small" id="rvm-${x.k}">${mineR ? `You ${mineR.v === 'ok' ? 'approved' : 'flagged'} this.` : ''}</span></div>` : ''}</li>`; }).join('')}</ul>
      ${hasAcct() && !A.reviewer ? '<p class="small">Want to review? Turn on reviewing in <a href="#settings">Settings</a> after stating your view on the You page.</p>' : ''}`}
    ${reportsHtml()}
    <h2 style="margin-top:56px">How checking works</h2>
    <div class="grid">
      <article class="cc"><h3>Facts</h3><p>Every Known or Debated fact needs a source. Reviewers check the source says what you say. A person decides, not a program.</p></article>
      <article class="cc"><h3>The model</h3><p>Pressures and numbers are your own synthesis, so they cannot be fact checked. They are tested instead: between 10% and 40% of possible laws should reach the target, and every clause should matter.</p></article>
      <article class="cc"><h3>Balance</h3><p>A scenario counts as reviewed only when approvals come from both sides of the political map, using reviewers' stated views. That idea comes from Community Notes.</p></article>
      <article class="cc"><h3>Limits</h3><p>Scenarios can put you inside cruel moments of history to understand them. They may not deny documented atrocities, target people for who they are, or put words in living people's mouths.</p></article>
    </div>
    <p class="small">Scenario text is shared under CC BY-SA 4.0, so anyone may copy it into their own AI or class with credit. <a href="#build">See how official cases are tuned</a>.</p>
  </div></section>`, bind: () => {
    const nd = $('#newd'); if (nd) nd.addEventListener('click', () => { P.drafts.push(newDraft()); save(); location.hash = '#edit-' + (P.drafts.length - 1); });
    const nc = $('#newco'); if (nc) nc.addEventListener('click', () => { P.drafts.push(newCoDraft()); save(); location.hash = '#edit-' + (P.drafts.length - 1); });
    $$('[data-fork]').forEach(b => b.addEventListener('click', () => { if (P.drafts.length >= 5) return; P.drafts.push(b.dataset.fork === 'rome' ? forkCo() : forkDraft(b.dataset.fork)); save(); location.hash = '#edit-' + (P.drafts.length - 1); }));
    $$('[data-rev]').forEach(b => b.addEventListener('click', async () => {
      const k = b.dataset.rev, note = $('#rv-' + k).value.trim(), m = $('#rvm-' + k);
      if (b.dataset.v === 'flag' && note.length < 10) { m.textContent = 'Say what is wrong and where, so the author can fix it.'; return; }
      const doc = (DB.reviews || []).find(r => r.id === DB.uid), items = { ...obj(doc && doc.items) };
      items[k] = { v: b.dataset.v, note: note.slice(0, 300), lean: lean(), at: Date.now() };
      const ks = Object.keys(items); if (ks.length > 40) ks.sort((a, z) => items[a].at - items[z].at).slice(0, ks.length - 40).forEach(x => delete items[x]);
      m.textContent = 'Saving...'; try { await DB.db.doc('reviews/' + DB.uid).set({ items }); m.textContent = 'Saved.'; } catch (e) { m.textContent = 'Could not save.'; }
    }));
    $$('[data-feature]').forEach(b => b.addEventListener('click', async () => { const k = b.dataset.feature, on = DB.featured && DB.featured.weekly === k; try { await DB.db.doc('featured/main').set({ hidden: arr(DB.featured && DB.featured.hidden), weekly: on ? '' : k }); } catch (e) { b.textContent = 'Could not save'; } }));
  } };
}

// ---------- SCENARIO EDITOR ----------
function vEdit(i) {
  const d = P.drafts[i];
  if (d && d.template === 'coalition') return vEditCo(i);
  if (!d) return { html: `<section class="band"><div class="wrap"><h1>Scenario not found</h1><a class="btn" href="#workshop">Back to the workshop</a></div></section>` };
  const T = DATA.TEMPLATE, inp = (f, v, ph, max = 120, type = 'text') => `<input type="${type}" data-f="${f}" value="${esc(v ?? '')}" placeholder="${esc(ph)}" ${type === 'text' ? `maxlength="${max}"` : ''}>`;
  const fld = (label, html, hint) => `<label class="fld"><b>${label}</b>${hint ? `<span class="small">${hint}</span>` : ''}${html}</label>`;
  const A = P.account, canPublish = hasAcct() && DB.db && DB.uid;
  return { html: `<section class="band"><div class="wrap edit">
    <p class="small"><a href="#workshop">Workshop</a> / ${d.published ? 'Published' : 'Draft'}${d.forkedFrom ? `, forked from ${esc(d.forkedFrom)}` : ''}</p>
    <h1>${esc(d.title || 'Untitled scenario')}</h1>
    <p>Template: <b>Stores and officials</b>. Officials keep a store of food or goods that must last the year. You write the era and the people. The engine supplies the rules.</p>
    <div class="editgrid"><div>
      <h2>1. The basics</h2>
      <div class="two">${fld('Title', inp('title', d.title, 'The Salt Monopoly', 80))}${fld('Place', inp('place', d.place, 'Hedong, Tang China', 80))}${fld('Year', inp('year', d.year, 'about 760', 30))}${fld('The player’s role', inp('role', d.role, 'salt commissioner', 80))}${fld('What is stored', inp('store', d.store, 'granary', 24))}${fld('Unit', inp('unit', d.unit, 'loads', 20))}${fld('The record', inp('record', d.record, 'ledger', 24))}
      <div class="fld"><b>Color</b><div class="swatches">${DATA.COLORS.map(c => `<button class="sw" data-color="${c}" style="background:${c}" aria-label="Color ${c}" aria-pressed="${d.color === c}"></button>`).join('')}</div></div></div>
      <div class="two">${fld('What the law is written on', `<select data-f="object">${Object.entries(RECORDS.INFO).map(([k, v]) => `<option value="${k}"${(d.object || 'song') === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select>`)}</div>
      ${fld('The situation', `<textarea data-f="situation" rows="5" maxlength="1600" placeholder="Who you are, what is at stake, what went wrong last year">${esc(d.situation)}</textarea>`, 'At least 200 characters. The first sentence becomes the summary.')}
      <h2>2. The people</h2><p class="small">Four roles the engine needs. Give each a real duty or need that pulls against your law. Nobody should be a cartoon villain.</p>
      ${[0, 1, 2, 3].map(j => `<div class="pp"><span class="pk">${T.people[j].role}</span><div class="two">${fld('Name', inp(`people.${j}.name`, d.people[j].name, T.people[j].name, 40))}${fld('Role in this era', inp(`people.${j}.role`, d.people[j].role, T.people[j].role, 60))}</div>${fld('Their pressure', `<textarea data-f="people.${j}.note" rows="2" maxlength="300" placeholder="${esc(T.people[j].hint)}">${esc(d.people[j].note)}</textarea>`)}</div>`).join('')}
      <h2>3. The year</h2>
      <div class="two">${fld('Starting stores', inp('start', d.start, '11000', 0, 'number'))}${fld('Harvest adds', inp('harvest', d.harvest, '4000', 0, 'number'))}${fld('Target at year end', inp('target', d.target, '9000', 0, 'number'), '<button class="linkb" id="suggest">Use the suggested target</button>')}</div>
      ${[0, 1, 2, 3].map(j => `<div class="two three">${fld(`Season ${j + 1}`, inp(`seasons.${j}.name`, d.seasons[j].name, T.seasons[j], 30))}${fld('What happens', inp(`seasons.${j}.event`, d.seasons[j].event, 'An army passes and draws supplies', 300))}${fld('Draws', inp(`seasons.${j}.draw`, d.seasons[j].draw, '400', 0, 'number'))}</div>`).join('')}
      <h2>4. The facts</h2><p class="small">Tag every claim. Known and Debated claims need a source: a link, or a book with page numbers. Say plainly what you invented.</p>
      <div id="facts">${d.facts.map((f, j) => `<div class="fact"><select data-f="facts.${j}.tag" aria-label="Tag">${Object.entries(TAGN).map(([k, v]) => `<option value="${k}"${f.tag === k ? ' selected' : ''}>${v}</option>`).join('')}</select><textarea data-f="facts.${j}.text" rows="2" maxlength="400" placeholder="What history says" aria-label="Fact">${esc(f.text)}</textarea><input type="text" data-f="facts.${j}.src" maxlength="200" placeholder="Source" value="${esc(f.src)}" aria-label="Source"><button class="linkb" data-delfact="${j}">Remove</button></div>`).join('')}</div>
      ${d.facts.length < 12 ? '<button class="btn ghost sm" id="addfact">Add a fact</button>' : ''}
      <h2>5. Wording of the law</h2><p class="small">Rename the options so they fit your era. Their costs and effects stay the template's, shown on the Build page.</p>
      ${K.map(k => `<details class="cw"><summary>${esc(obj(obj(d.clauses)[k]).label || T.clauses[k].label)}</summary>${fld('Group name', inp(`clauses.${k}.label`, obj(obj(d.clauses)[k]).label, T.clauses[k].label, 60))}${Object.keys(T.clauses[k].opts).map(o => fld(esc(T.clauses[k].opts[o]), inp(`clauses.${k}.opts.${o}`, obj(obj(obj(d.clauses)[k]).opts)[o], T.clauses[k].opts[o], 120))).join('')}</details>`).join('')}
      ${fld('Whose view this scenario takes', `<textarea data-f="perspective" rows="2" maxlength="400" placeholder="Written from the official's chair, using mostly court records">${esc(d.perspective)}</textarea>`, 'State your bias. Every scenario has one.')}
    </div>
    <aside class="checks-side"><div class="sticky">
      <h2>Checks</h2><ul class="cklist" id="cks"></ul>
      <div class="next col"><a class="btn" href="#case-d${i}">Playtest</a>${copyRow('d' + i)}
        <div class="ai" data-ai hidden><button class="btn ghost" id="btn-factcheck">Ask Claude to flag weak facts</button><div class="aiout" id="fc-out" aria-live="polite"></div></div>
        <button class="btn" id="publish" ${canPublish ? '' : 'disabled'}>${d.published ? 'Publish the update' : 'Publish to the workshop'}</button>
        <span class="small" id="pub-msg">${canPublish ? '' : !hasAcct() ? 'Publishing needs a free account.' : 'Publishing is offline right now.'}</span>
        ${d.published ? '<button class="btn ghost" id="unpub">Unpublish</button>' : ''}
        <button class="btn ghost" id="deld">Delete this scenario</button><span class="small" id="del-msg"></span>
      </div></div></aside></div>
  </div></section>`, bind: () => bindEditor(d, i, draftChecks, tuning) };
}
function bindEditor(d, i, checksFn, tuneFn) {

    const upd = () => { const c = checksFn(d); $('#cks').innerHTML = c.list.map(x => `<li class="${x.pass ? 'y' : 'n'}"><b>${esc(x.label)}</b>${x.pass || !x.hint ? '' : `<span class="small">${esc(x.hint)}</span>`}</li>`).join('') + `<li class="small">Suggested target for about 20%: ${fmt(c.t.suggest)}. Outcomes range from ${fmt(c.t.min)} to ${fmt(c.t.max)}.</li>`; return c; };
    let t = null; upd();
    $('.edit').addEventListener('input', e => {
      const f = e.target.dataset.f; if (!f) return;
      const path = f.split('.'); let o = d; for (let j = 0; j < path.length - 1; j++) { const k = path[j]; if (o[k] == null || typeof o[k] !== 'object') o[k] = /^\d+$/.test(path[j + 1]) ? [] : {}; o = o[k]; }
      const last = path[path.length - 1], v = e.target.type === 'number' ? e.target.value : e.target.value;
      o[last] = e.target.type === 'number' ? (v === '' ? '' : Number(v)) : v;
      d.updated = Date.now(); save();
      if (f === 'title') $('h1').textContent = d.title || 'Untitled scenario';
      clearTimeout(t); t = setTimeout(upd, 250);
    });
    $('.edit').addEventListener('change', e => { if (e.target.tagName === 'SELECT') { const f = e.target.dataset.f; if (f === 'object') d.object = e.target.value; d.updated = Date.now(); save(); upd(); } });
    $$('[data-color]').forEach(b => b.addEventListener('click', () => { d.color = b.dataset.color; d.updated = Date.now(); save(); $$('[data-color]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }));
    $('#suggest').addEventListener('click', e => { e.preventDefault(); d.target = tuneFn(d).suggest; d.updated = Date.now(); save(); $('[data-f="target"]').value = d.target; upd(); });
    const af = $('#addfact'); if (af) af.addEventListener('click', () => { d.facts.push({ tag: 'known', text: '', src: '' }); save(); render(false); });
    $$('[data-delfact]').forEach(b => b.addEventListener('click', () => { d.facts.splice(+b.dataset.delfact, 1); d.updated = Date.now(); save(); render(false); }));
    if ($('#btn-factcheck')) $('#btn-factcheck').addEventListener('click', () => ask(`You help check facts in a history scenario written by a player. ${AI.web ? "Search the web for the claims most likely to be wrong." : "You cannot open their sources."} For each claim below, say whether it is consistent with mainstream scholarship as far as you know, whether its tag (Known, Debated, Unknown, Invented) fits, and whether the cited source is a plausible place for it. Mark each as Looks fine, Check this, or Likely wrong, with one line why. Be honest about uncertainty. Plain text, numbered, under 250 words.\n\nScenario: ${d.title}, ${d.place}, ${d.year}.\n\n${d.facts.map((f, j) => `${j + 1}. [${TAGN[f.tag] || f.tag}] ${f.text} Source: ${f.src || 'none'}`).join('\n')}`, $('#fc-out'), $('#btn-factcheck'), { web: true }));
    $('#publish').addEventListener('click', async () => {
      const m = $('#pub-msg'), c = upd();
      if (!c.pass) { m.textContent = 'Every check must pass before publishing.'; return; }
      const doc = (DB.workshop || []).find(w => w.id === DB.uid), items = arr(doc && doc.items).filter(x => x && x.seed !== d.seed);
      if (items.length >= 5) { m.textContent = 'Five published scenarios is the limit.'; return; }
      const { published, forkedFrom, ...clean } = d; const item = { ...clean, updated: Date.now() };
      m.textContent = 'Publishing...';
      try { await DB.db.doc('workshop/' + DB.uid).set({ items: [...items, item] }); d.published = Date.now(); d.updated = item.updated; save(); m.textContent = 'Published. Reviews reset with every update.'; } catch (e) { m.textContent = 'Could not publish. ' + (e.message || ''); }
    });
    const up = $('#unpub'); if (up) up.addEventListener('click', async () => { const doc = (DB.workshop || []).find(w => w.id === DB.uid); try { await DB.db.doc('workshop/' + DB.uid).set({ items: arr(doc && doc.items).filter(x => x && x.seed !== d.seed) }); d.published = 0; save(); render(false); } catch (e) { $('#pub-msg').textContent = 'Could not unpublish.'; } });
    let armed = false;
    $('#deld').addEventListener('click', () => { if (!armed) { armed = true; $('#deld').textContent = 'Press again to delete'; $('#del-msg').textContent = d.published ? 'Unpublish first if you want it gone from the workshop too.' : 'This cannot be undone.'; return; } P.drafts.splice(i, 1); delete P.cases['d' + i]; save(); location.hash = '#workshop'; });
}

// ---------- ACCOUNT ----------
const HANDLE_RE = /^[A-Za-z0-9_]{3,24}$/;
const handleTaken = h => (DB.profiles || []).some(p => p.id !== DB.uid && String(p.handle || '').toLowerCase() === h.toLowerCase());
function handleProblem(h) { return !HANDLE_RE.test(h) ? 'Use 3 to 24 letters, numbers or underscores.' : handleTaken(h) ? 'That handle is taken.' : ''; }
function vJoin() {
  if (hasAcct()) return vYou();
  const g = new Set(P.account.goals);
  return { html: `<section class="band"><div class="wrap narrow">
    <h1>Create your account</h1>
    <p>Free. No password and no email. You get a key instead, and the key is how you sign in on another device. Please don't use your real full name. You need to be 13 or older, and posts are public. <a href="privacy/">What we keep</a>.</p>
    <details class="panel"><summary><b>I already have a key</b></summary><label class="sr" for="jkey">Your key</label><input type="text" id="jkey" placeholder="NORM-XXXXX-XXXXX-XXXXX-XXXXX" autocomplete="off" style="margin-top:12px"><div class="next"><button class="btn ghost" id="jsign">Sign in</button><span class="small" id="jsign-msg" aria-live="polite"></span></div></details>
    <ol class="joinl">
      <li><label class="fld"><b>Pick a handle</b><span class="small">How other players see you, if you choose to be seen.</span><input type="text" id="jh" maxlength="24" placeholder="first_reader" autocomplete="off"></label><span class="small" id="jh-msg" aria-live="polite"></span></li>
      <li><b>What do you want to get better at?</b><div class="chips" role="group" aria-label="Goals">${DATA.GOALS.map(x => `<button class="chipb" data-goal="${esc(x)}" aria-pressed="${g.has(x)}">${esc(x)}</button>`).join('')}</div></li>
      <li><b>How public?</b>
        <label class="opt"><input type="checkbox" id="jpub" checked><span>Public profile<i>Others see your handle, goals and number of runs.</i></span></label>
        <label class="opt"><input type="checkbox" id="jnamed" checked><span>Sign my briefs with my handle<i>Off means your briefs appear as anonymous.</i></span></label></li>
    </ol>
    <div class="next"><button class="btn" id="jgo">Create account</button><span class="small" id="jgo-msg"></span></div>
    <p class="small">You can change all of this in Settings, export your data, or delete the account.</p>
  </div></section>`, bind: () => {
    $$('[data-goal]').forEach(b => b.addEventListener('click', () => { const x = b.dataset.goal; g.has(x) ? g.delete(x) : g.add(x); b.setAttribute('aria-pressed', String(g.has(x))); }));
    $('#jh').addEventListener('input', e => { $('#jh-msg').textContent = e.target.value ? handleProblem(e.target.value.trim()) || 'Available.' : ''; });
    $('#jsign').addEventListener('click', async () => { const m = $('#jsign-msg'); m.textContent = 'Checking...'; try { await SCHOOL.signIn($('#jkey').value); try { localStorage.removeItem(KEY); } catch (e) {} location.hash = '#you'; location.reload(); } catch (e) { m.textContent = e.message; } });
    $('#jgo').addEventListener('click', async () => {
      const h = $('#jh').value.trim(), p = handleProblem(h);
      if (p) { $('#jh-msg').textContent = p; $('#jh').focus(); return; }
      $('#jgo').disabled = true; $('#jgo-msg').textContent = 'Making your account...';
      let made; try { made = await SCHOOL.join(h); } catch (e) { $('#jgo').disabled = false; $('#jgo-msg').textContent = e.message; return; }
      DB.uid = made.id; DB.loaded = true;
      Object.assign(P.account, { created: true, handle: h, goals: [...g], public: $('#jpub').checked, named: $('#jnamed').checked, joined: Date.now() });
      save(); pushProfile(); pushPublic();
      $('#app').innerHTML = `<section class="band"><div class="wrap narrow"><h1>Save your key, ${esc(h)}</h1><p>This is the only way to sign in on another device, and nobody can recover it for you. Copy it somewhere safe.</p><p class="keybox">${esc(made.key)}</p><div class="next"><button class="btn" id="kcopy">Copy the key</button><a class="btn ghost" href="#you">I saved it</a><span class="small" id="kmsg" aria-live="polite"></span></div></div></section>`;
      window.scrollTo(0, 0); acctUI(); $('#kcopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(made.key); $('#kmsg').textContent = 'Copied.'; } catch (e) { $('#kmsg').textContent = 'Select the key above and copy it.'; } });
    });
  } };
}
function vSettings() {
  if (!hasAcct()) return vJoin();
  const A = P.account;
  return { html: `<section class="band"><div class="wrap narrow">
    <p class="small"><a href="#you">You</a> / Settings</p><h1>Settings</h1>
    <h2>Profile</h2>
    <label class="fld"><b>Handle</b><input type="text" id="sh" maxlength="24" value="${esc(A.handle)}"></label><span class="small" id="sh-msg"></span>
    <label class="fld"><b>Short bio</b><textarea id="sbio" rows="3" maxlength="280" placeholder="What you study, or what brought you here">${esc(A.bio)}</textarea></label>
    <b>Goals</b><div class="chips" role="group" aria-label="Goals">${DATA.GOALS.map(x => `<button class="chipb" data-goal="${esc(x)}" aria-pressed="${A.goals.includes(x)}">${esc(x)}</button>`).join('')}</div>
    <h2>Privacy</h2>
    <label class="opt"><input type="checkbox" id="spub" ${A.public ? 'checked' : ''}><span>Public profile<i>Others see your handle, bio, goals and number of runs.</i></span></label>
    <label class="opt"><input type="checkbox" id="snamed" ${A.named ? 'checked' : ''}><span>Sign briefs with my handle<i>Applies to briefs you post from now on.</i></span></label>
    <h2>Your key</h2>
    <p class="small">Use it to sign in on another device. Anyone who has it can post as you.</p>
    <div class="next"><button class="btn ghost" id="skey">Show my key</button><button class="btn ghost" id="sout">Sign out here</button></div><p class="keybox" id="skeybox" hidden></p>
    <h2>Reading</h2>
    <label class="opt"><input type="checkbox" id="slarge" ${A.large ? 'checked' : ''}><span>Larger text</span></label>
    <h2>Contributing</h2>
    <label class="opt"><input type="checkbox" id="srev" ${A.reviewer ? 'checked' : ''} ${P.ideology.set ? '' : 'disabled'}><span>Review community scenarios<i>${P.ideology.set ? 'Your stated view is used to balance reviewers. It is not shown to authors.' : 'First state your view on the You page, so reviews can be balanced across sides.'}</i></span></label>
    <div class="next"><button class="btn" id="ssave">Save changes</button><span class="small" id="ssave-msg"></span></div>
    <h2>Your data</h2>
    <p class="small">Everything lives in this browser${DB.loaded ? ' and on our server, where other players cannot read it' : ''}. Briefs, comments, reviews, votes, published scenarios and your public profile are the only shared parts.</p>
    <div class="next"><span data-dl hidden><button class="btn ghost" id="sfile">Download my data</button></span><button class="btn ghost" id="sexport">Copy my data</button><span class="small" id="sexport-msg"></span></div>
    <textarea id="sexport-box" hidden readonly rows="6" aria-label="Your data"></textarea>
    <div class="next"><button class="btn ghost" id="swipe">Erase my progress</button><button class="btn ghost danger" id="sdel">Delete my account</button><span class="small" id="sdanger-msg"></span></div>
  </div></section>`, bind: () => {
    const goals = new Set(A.goals);
    $$('[data-goal]').forEach(b => b.addEventListener('click', () => { const x = b.dataset.goal; goals.has(x) ? goals.delete(x) : goals.add(x); b.setAttribute('aria-pressed', String(goals.has(x))); }));
    $('#ssave').addEventListener('click', () => {
      const h = $('#sh').value.trim(), p = h === A.handle ? '' : handleProblem(h);
      if (p) { $('#sh-msg').textContent = p; return; }
      Object.assign(A, { handle: h, bio: $('#sbio').value.slice(0, 280), goals: [...goals], public: $('#spub').checked, named: $('#snamed').checked, large: $('#slarge').checked, reviewer: P.ideology.set && $('#srev').checked });
      save(); pushPublic(); acctUI(); aiUI(); suggUI();
      $('#ssave-msg').textContent = 'Saved.';
    });
    $('#sexport').addEventListener('click', async () => { const t = JSON.stringify(P, null, 1); try { await navigator.clipboard.writeText(t); $('#sexport-msg').textContent = 'Copied.'; } catch (e) { const b = $('#sexport-box'); b.hidden = false; b.value = t; b.select(); $('#sexport-msg').textContent = 'Copy was blocked, so the data is below.'; } });
    $('#skey').addEventListener('click', () => { const b = $('#skeybox'); b.hidden = !b.hidden; b.textContent = SCHOOL.key() || 'No key on this device.'; $('#skey').textContent = b.hidden ? 'Show my key' : 'Hide my key'; });
    $('#sout').addEventListener('click', async () => { if (DB.db && DB.uid) { await pushProfile(); } SCHOOL.signOut(); try { localStorage.removeItem(KEY); } catch (e) {} location.hash = '#home'; location.reload(); });
    capUI(); $('#sfile').addEventListener('click', () => saveFile('first-normal-my-data.json', JSON.stringify(P, null, 1), $('#sexport-msg')));
    let armW = false, armD = false;
    $('#swipe').addEventListener('click', () => { if (!armW) { armW = true; $('#swipe').textContent = 'Press again to erase'; $('#sdanger-msg').textContent = 'Clears cases, labs, speeches, drafts and your stated view. Your account stays.'; return; } const a = P.account, lens = P.lens; P = blank(); P.account = a; P.lens = lens; save(); render(true); });
    $('#sdel').addEventListener('click', async () => {
      if (!armD) { armD = true; $('#sdel').textContent = 'Press again to delete everything'; $('#sdanger-msg').textContent = 'Removes your account, profile, briefs, comments, reviews, votes and published scenarios. This cannot be undone.'; return; }
      try { await SCHOOL.remove(); } catch (e) { $('#sdanger-msg').textContent = 'The server did not answer, so your posts are still up. Try again.'; return; }
      DB.uid = null; DB.loaded = false;
      P = blank(); try { localStorage.removeItem(KEY); } catch (e) {} lastPublic = ''; location.hash = '#home'; render(true);
    });
  } };
}
function profileCard() {
  if (!hasAcct()) return `<div class="pcardx"><h2>You are playing as a guest</h2><p>Your progress is saved in this browser. <a href="#join">Create a free account</a> to post briefs, comment, review and publish scenarios.</p></div>`;
  const A = P.account, badges = [A.reviewer && 'Reviewer', DB.canEdit && 'Editor'].filter(Boolean);
  return `<div class="pcardx"><div class="avatar" aria-hidden="true">${esc(A.handle.slice(0, 1).toUpperCase())}</div><div><h2>@${esc(A.handle)}</h2><p class="small">Joined ${new Date(A.joined).toLocaleDateString()}. ${A.public ? 'Public profile' : 'Private profile'}. ${badges.map(b => pill(b, true)).join(' ')}</p>${A.bio ? `<p>${esc(A.bio)}</p>` : ''}${A.goals.length ? `<div class="pills">${A.goals.map(x => pill(esc(x))).join('')}</div>` : ''}</div><a class="btn ghost" href="#settings">Settings</a></div>`;
}

// ---------- COALITION TEMPLATE ----------
const keysOf = sp => Object.keys(sp.clauses);
function coSpecFromDraft(d, id, author) {
  const R = CASES.rome, TC = DATA.TEMPLATE_CO, bl = arr(d.blocs), rs = arr(d.rounds);
  const council = String(d.council || 'the council').slice(0, 40), assembly = String(d.assembly || 'the assembly').slice(0, 40), vet = String(d.vetoer || 'A fellow officeholder').slice(0, 40), unit = String(d.unit || 'families').slice(0, 20);
  const blocs = R.blocs.map((b, i) => ({ ...b, name: String((bl[i] && bl[i].name) || TC.blocs[i][0]).slice(0, 50), role: String((bl[i] && bl[i].role) || TC.blocs[i][1]).slice(0, 60), note: String((bl[i] && bl[i].note) || '').slice(0, 300) }));
  const clauses = {};
  keysOf(R).forEach(k => { const L = obj(obj(d.clauses)[k]); clauses[k] = { label: String(L.label || R.clauses[k].label).slice(0, 60), opts: {} };
    Object.entries(R.clauses[k].opts).forEach(([oid, o]) => { const lab = String(obj(L.opts)[oid] || o.label).slice(0, 120); clauses[k].opts[oid] = { ...o, label: lab, short: lab.length > 26 ? lab.slice(0, 24).trim() + '…' : lab }; }); });
  const facts = arr(d.facts).filter(f => f && f.text && TAGN[f.tag]).slice(0, 12);
  const rounds = R.rounds.map((r, i) => ({ id: r.id, name: String((rs[i] && rs[i].name) || TC.rounds[i]).slice(0, 30), event: String((rs[i] && rs[i].event) || 'Time passes.').slice(0, 300) }));
  const T = {
    vetoAnnounced: `${vet} announces a veto. Your opponents have reached them.`, noVeto: 'Nobody moves to block the bill. It will be heard.', vetoHolds: 'The veto holds. The bill cannot be heard.', vetoLifted: `Under public pressure, ${vet} gives way.`,
    negotiate: n => `You change ${n} clause${n === 1 ? '' : 's'} and bring the bill back.`, deposed: n => `${n} of 35 voting units remove ${vet} from office. The bill goes ahead, and a custom is broken.`, deposeFails: n => `Only ${n} of 35 vote to remove ${vet}. The veto stands.`,
    passed: n => `The bill passes, ${n} of 35 in favor.`, failed: n => `The bill fails, with only ${n} of 35 in favor.`,
    bequest: `You use an outside windfall without ${council}. The money flows, and ${council} calls it a theft of its role.`, alliesFund: ok => ok ? 'Neighbors who share in the reform send money and help.' : 'Neighbors send almost nothing. Your bill gives them no share.',
    accept: n => `You work with what ${council} grants, about ${n}% of what is needed.`, surveyed: n => `The reform reaches about ${n.toLocaleString('en-US')} ${unit}.`, noLaw: 'With no law, there is nothing to fund.',
    riot: 'The election turns violent. You are killed with many of your supporters.', reelected: 'You win another term. Opponents call it a grab for power.', harassed: `You step down, and ${council} starves the reform.`, stepped: 'You step down, and the reform carries on.', yearEnds: 'Your term ends with nothing to show for it.',
    rumor: { allies: `${blocs[3].name} complain they pay the cost and get nothing.`, opp: `Members of ${council} meet in private.`, evasion: 'Holders split what they own among relatives on paper.', capture: 'The officials chosen to carry it out are in no hurry.' } };
  const ex = R.exploits, sub = (o, a) => ({ ...o, actor: a });
  return { ...R, id, sig: id + ':' + (d.updated || 0), community: true, author, era: null,
    title: String(d.title || 'Untitled scenario').slice(0, 80), place: String(d.place || 'an unnamed place').slice(0, 80), year: String(d.year || '').slice(0, 30), role: String(d.role || 'reformer').slice(0, 80),
    unit, target: numIn(d.target, 2400, 50, 1000000), seed: numIn(d.seed, 4242, 1, 99999), color: DATA.COLORS.includes(d.color) ? d.color : DATA.COLORS[0],
    lede: String(d.situation || '').split(/(?<=[.!?])\s/)[0].slice(0, 260), situation: String(d.situation || '').slice(0, 1600),
    rounds, blocs, vetoer: { ...R.vetoer, name: vet, role: 'Can veto the bill', note: String(d.vetoerNote || '').slice(0, 300) }, clauses, text: T,
    people: [...blocs.map(b => ({ key: b.key, name: b.name, role: b.role, note: b.note })), { key: 'vetoer', name: vet, role: 'Can veto the bill', note: String(d.vetoerNote || '').slice(0, 300) }],
    decisions: [
      { ...R.decisions[0], title: `${vet} vetoes the bill`, text: 'A veto cannot be overruled by a vote on the bill itself.', options: [['negotiate', 'Negotiate', 'Change up to two clauses. Your supporters lose a little patience.'], ['press', 'Keep pressing', 'Build public pressure and wait.'], ['depose', `Ask ${assembly} to remove ${vet}`, 'Unprecedented. It may work, and it will not be forgotten.']] },
      { ...R.decisions[1], title: `${council} holds the purse`, text: `${council} grants only a token sum.`, options: [['accept', `Work with what ${council} gives`, 'Slow, but within custom.'], ['bequest', 'Use an outside windfall', `Bypasses ${council}, which sees money as its business.`], ['allies', 'Ask neighbors for help', 'Works only if your bill gives them a share.']] },
      { ...R.decisions[2], title: 'Stand again, or step down?', text: 'Staying protects the reform. Opponents will call it a grab for power.', options: [['step', 'Step down', 'Trust the law to survive you.'], ['stand', 'Stand again', 'Protect it yourself.']] }],
    predictWho: { vetoer: vet, senate: council[0].toUpperCase() + council.slice(1), commission: 'The officials carrying it out', allies: blocs[3].name, owners: blocs[2].name, nobody: 'Nobody' },
    fog: facts.length ? facts.map(f => [f.tag, String(f.text).slice(0, 400)]) : [['invented', 'No facts are listed yet.']],
    history: facts.filter(f => f.tag !== 'invented').map(f => [f.tag, String(f.text).slice(0, 400) + (f.src ? ` Source: ${String(f.src).slice(0, 200)}` : '')]),
    sources: facts.filter(f => /^https:\/\//.test(f.src || '')).map(f => [String(f.src).replace(/^https:\/\//, '').slice(0, 60), String(f.src)]),
    exploits: { ...ex, veto: sub(ex.veto, vet), starve: sub(ex.starve, council), allies: sub(ex.allies, blocs[3].name), evasion: sub(ex.evasion, blocs[2].name), resale: sub(ex.resale, blocs[2].name), violence: sub(ex.violence, blocs[5].name) },
    audience: { ...R.audience, name: assembly[0].toUpperCase() + assembly.slice(1), who: `${blocs[0].name}, ${blocs[1].name} and ${blocs[2].name}, voting together.`, cares: blocs.slice(0, 4).map(b => b.note.slice(0, 120)).filter(Boolean).slice(0, 4).concat(['Nobody wants to be shamed in public']) },
    roleRe: /commission|official|assembly|council|vote|tribune|survey/
  };
}
function forkCo() {
  const R = CASES.rome, d = newDraft();
  return Object.assign(d, { template: 'coalition', title: R.title + ' (your version)', place: R.place, year: R.year, role: R.role, unit: R.unit, situation: R.situation, target: R.target, council: 'the Senate', assembly: 'the tribes', vetoer: R.vetoer.name, vetoerNote: R.vetoer.note,
    blocs: R.blocs.map(b => ({ name: b.name, role: b.role, note: b.note })), rounds: R.rounds.map(r => ({ name: r.name, event: r.event })),
    facts: R.fog.map(([t, x]) => ({ tag: t, text: x, src: t === 'known' || t === 'debated' ? R.sources[0][1] : '' })),
    clauses: Object.fromEntries(keysOf(R).map(k => [k, { label: R.clauses[k].label, opts: Object.fromEntries(Object.entries(R.clauses[k].opts).map(([o, v]) => [o, v.label])) }])), forkedFrom: R.title, people: undefined, seasons: undefined });
}
function newCoDraft() {
  const TC = DATA.TEMPLATE_CO, d = newDraft();
  return Object.assign(d, { template: 'coalition', unit: 'families', target: 2400, council: '', assembly: '', vetoer: '', vetoerNote: '', blocs: TC.blocs.map(() => ({ name: '', role: '', note: '' })), rounds: TC.rounds.map(n => ({ name: n, event: '' })), people: undefined, seasons: undefined });
}
const COTUNE = new Map();
function* allLaws(sp) { const ks = keysOf(sp); const rec = function* (i, acc) { if (i === ks.length) { yield { ...acc }; return; } for (const o of Object.keys(sp.clauses[ks[i]].opts)) { acc[ks[i]] = o; yield* rec(i + 1, acc); } }; yield* rec(0, {}); }
function coTuning(d) {
  const sig = JSON.stringify([d.target, d.seed]); if (COTUNE.has(sig)) return COTUNE.get(sig);
  const sp = coSpecFromDraft(d, 'tune', ''), E = ENGINE.makeCoalition(sp), best = [], by = Object.fromEntries(keysOf(sp).map(k => [k, {}]));
  let ok = 0, n = 0;
  for (const law of allLaws(sp)) {
    n++; let top = 0, any = false;
    for (const v of ['press', 'depose']) for (const f of ['accept', 'bequest', 'allies']) for (const e of ['step', 'stand']) { const x = E.simulate({ law, clarity: 0.1, speechBonus: 6, decisions: { veto: v, funds: f, vote: e } }); if (x.held) any = true; if (x.passed && !x.violence && x.L >= 30) top = Math.max(top, x.tru); }
    if (any) ok++; best.push(top); keysOf(sp).forEach(k => { (by[k][law[k]] = by[k][law[k]] || []).push(top); });
  }
  const flat = keysOf(sp).filter(k => { const m = Object.values(by[k]).map(a => a.reduce((s, v) => s + v, 0) / a.length); return Math.max(...m) - Math.min(...m) < 40; }).map(k => sp.clauses[k].label.toLowerCase());
  const pos = best.filter(v => v > 0).sort((a, b) => b - a), suggest = pos.length ? Math.round(pos[Math.floor(pos.length * 0.25)] / 50) * 50 : 0;
  const out = { rate: ok / n, flat, suggest, min: pos.length ? pos[pos.length - 1] : 0, max: pos[0] || 0 };
  COTUNE.set(sig, out); if (COTUNE.size > 20) COTUNE.delete(COTUNE.keys().next().value);
  return out;
}
function coChecks(d) {
  const list = [], add = (pass, label, hint) => list.push({ pass: !!pass, label, hint: hint || '' });
  const facts = arr(d.facts).filter(f => f && String(f.text || '').trim());
  add(d.title && d.place && d.year && d.role, 'Title, place, year and role');
  add(String(d.situation || '').length >= 200, 'A situation of at least 200 characters');
  add(d.council && d.assembly && d.vetoer, 'Names for the voters, the council and the vetoer');
  add(arr(d.blocs).filter(b => b && b.name && String(b.note || '').length >= 20).length === 6, 'Six groups, each with a real interest', 'Say what each one gains or loses.');
  add(arr(d.rounds).filter(r => r && String(r.event || '').trim()).length === 4, 'Four stages with events');
  add(facts.length >= 3, 'At least three tagged facts');
  add(facts.filter(f => f.tag === 'known' || f.tag === 'debated').every(f => String(f.src || '').trim().length >= 6) && facts.some(f => f.tag === 'known' || f.tag === 'debated'), 'Every Known or Debated fact has a source');
  add(facts.some(f => f.tag === 'invented'), 'Says what is invented');
  const t = coTuning(d);
  add(t.rate >= 0.1 && t.rate <= 0.4, `Difficulty: ${Math.round(t.rate * 100)}% of possible bills can succeed`, 'Aim for 10% to 40%. Try the suggested target.');
  add(!t.flat.length, 'Every clause changes the outcome', t.flat.length ? 'No effect from: ' + t.flat.join(', ') : '');
  return { list, pass: list.every(x => x.pass), t };
}

function vVote(id) {
  const spec = getSpec(id), S = caseState(id), C = spec.clauses, ks = keysOf(spec);
  const html = `<section class="caseband" style="background:${spec.color}"><div class="wrap bandin"><div>
      <p class="eyebrow">${esc(spec.place)}, ${esc(spec.year)}. ${spec.community ? `Community scenario by @${esc(spec.author)}.` : `You are ${/^(an?|the) /i.test(spec.role) ? '' : 'the '}${esc(spec.role)}.`}</p>
      <h1>${esc(spec.title)}</h1><p class="lede">${esc(spec.lede)}</p></div>${recCv(recKind(spec), null, '')}</div></section>
    <nav class="cbar" aria-label="Case stages"><div class="wrap cbarin">
      <ol class="steps">${STAGES.map(st => `<li><button data-go="${st}">${({ brief: 'Brief', law: 'Bill', speech: 'Speech', predict: 'Predict', year: 'The year', debrief: 'Debrief' })[st]}</button></li>`).join('')}</ol>
      <dl class="stats"><div><dt>Votes for</dt><dd id="st-tr"></dd></div><div><dt>Target</dt><dd>${fmt(spec.target)} ${esc(spec.unit)}</dd></div><div><dt>Order</dt><dd id="st-or"></dd></div><div><dt>Opposition</dt><dd id="st-op"></dd></div></dl>
    </div></nav>
    <div class="wrap cbody">
    <section id="s-brief" hidden>
      <h2>The situation</h2><p>${esc(spec.situation)}</p>
      <p>You need a majority of the 35 voting units. Every group below wants something, and nobody here is a villain.</p>
      <div class="people">${spec.people.map(p => `<div class="person"><b>${esc(p.name)}</b><span class="small">${esc(p.role)}</span><p>${esc(p.note)}</p></div>`).join('')}</div>
      <h3>What history knows, and what it does not</h3><ul class="fog">${spec.fog.map(([t, x]) => `<li>${tag(t)}${esc(x)}</li>`).join('')}</ul>
      <div class="panel"><h3>How this case works</h3><ul>
        <li>You succeed if the bill passes and reaches <b>${fmt(spec.target)} ${esc(spec.unit)}</b> this year, with public order above 30 and no bloodshed.</li>
        <li>Each group's support depends on your clauses and your speech. Some say less than they think, so public stances can mislead you.</li>
        <li>Three decisions follow the bill: how you answer a veto, how you pay for it, and whether you stay in office.</li>
        <li>Everyone gets the same luck, so bills compare fairly in the forum.</li></ul></div>
      <div class="next"><button class="btn" data-go="law">Draft the bill</button>${copyRow(id)}</div>
    </section>
    <section id="s-law" hidden>
      <h2>Write the bill</h2><p>Choose one option for each clause, then write the bill as it will be read aloud. Opponents read every gap in their own favor.</p>
      <p class="lockmsg" id="law-lock" hidden>This bill is sealed. If it is vetoed you may negotiate up to two clauses.</p>
      <div class="lawgrid"><div><div class="clauses">${ks.map(k => `<fieldset><legend>${esc(C[k].label)}</legend><div class="opts">${Object.entries(C[k].opts).map(([oid, o]) => `<label class="opt"><input type="radio" name="c-${k}" value="${oid}"><span>${esc(o.label)}</span></label>`).join('')}</div></fieldset>`).join('')}</div>
      <label for="lawtext"><b>The bill, in your words</b></label><p class="small">Say the limit in numbers, who carries it out, who settles disputes, and what holders and new owners get.</p>
      <textarea id="lawtext" rows="8"></textarea><p class="small" id="law-words"></p>
      <h3>Clause check</h3><ul class="flags" id="lawcheck"></ul>
      <div class="ai" data-ai hidden><button class="btn ghost" id="btn-loop">Ask Claude how opponents will attack this bill</button><div class="aiout" id="loop-out" aria-live="polite"></div></div>
      <div class="next"><button class="btn" data-go="speech">Next, the speech</button></div>
      </div><aside class="lawobj"><div>${recCv(recKind(spec), marksOf(spec, S.law), 'Your law as this society would have kept it').replace('<canvas', '<canvas id="lawrec"')}<p class="recname">${RECORDS.INFO[recKind(spec)][0]}. It fills in as you choose.</p></div><ol id="lawlist"></ol></aside></div>
    </section>
    <section id="s-speech" hidden>
      <h2>Speak to ${esc(spec.audience.name.toLowerCase())}</h2><p>${esc(spec.audience.who)}</p>
      <ul class="aud">${spec.audience.cares.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      <label for="speechtext"><b>Your speech</b></label><textarea id="speechtext" rows="9"></textarea><p class="small" id="sp-words"></p>${voiceRow("speechtext")}
      <div class="scorerow"><div><div class="score" id="sp-score">0</div><div class="small">of 10, audience fit</div></div><ul class="rubric" id="rubric"></ul></div><ul class="flags" id="sp-miss"></ul>
      <p class="small">Your speech moves the groups who listen to speeches, and it can wear down a veto. </p>
      <div class="ai" data-ai hidden><button class="btn ghost" id="btn-coach">Ask Claude to coach this speech</button><div class="aiout" id="coach-out" aria-live="polite"></div></div>
      <div class="next"><button class="btn" data-go="predict">Next, predict</button></div>
    </section>
    <section id="s-predict" hidden>
      <h2>Predict before you see</h2>
      <label for="pred"><b>How likely is it that your bill passes and reaches ${fmt(spec.target)} ${esc(spec.unit)} without bloodshed?</b></label>
      <div class="range"><input type="range" id="pred" min="0" max="100" step="5"><output id="pred-out" for="pred"></output></div>
      <fieldset><legend>Who will block you first?</legend><div class="who">${Object.entries(spec.predictWho).map(([k, v]) => `<label class="opt"><input type="radio" name="first" value="${k}"><span>${esc(v)}</span></label>`).join('')}</div></fieldset>
      <p class="small" id="seal-why"></p><div class="next"><button class="btn" id="seal">Seal the bill and begin</button></div>
    </section>
    <section id="s-year" hidden>
      <h2>The year</h2><p>You see what a politician would see: public stances, counts and rumors. What each group really thinks comes at the end.</p>
      <div id="stance" class="stance"></div>
      <div class="seasons" id="seasons"></div>
      <div class="panel" id="dec" hidden></div>
      <div class="next" id="yearnext"><button class="btn" id="run"></button></div>
    </section>
    <section id="s-debrief" hidden>
      <h2 class="verdict" id="verdict"></h2><p id="verdict-sub"></p>
      <h3>What they said, and what they wanted</h3><p class="small">Bars show each group's real support at the end, from against to for. The words are what they said in public.</p>
      <div id="truth" class="stance"></div>
      <div class="figs" id="figs"></div>
      <div class="next" data-dl hidden><button class="btn ghost" id="savepic">Save this as a picture</button><span class="small" id="savepic-msg"></span></div>
      <h2>What was done against you</h2><ul class="exl" id="exl"></ul>
      <h2>What strong coalitions usually have</h2><p class="small">Patterns from the study of reform and veto players. Some cost more than they save.</p><ul class="checks" id="checks"></ul>
      <h2>Your judgment</h2><div id="calib"></div>
      <h2>Against other bills</h2><p class="small">The same engine, a middling speech. Not other players.</p><div class="bars" id="refs"></div>
      <div class="panel"><h2>Your brief</h2><p class="small">What were you trading, with whom, and what would you change?</p><label class="sr" for="brieftext">Your brief</label><textarea id="brieftext" rows="4" maxlength="1200"></textarea>
        ${hasAcct() ? `<div class="next"><button class="btn" id="share">Post result and brief to the forum</button><span class="small" id="share-msg"></span></div>` : needAcct('post to the forum')}</div>
      <div class="next"><a class="btn ghost" href="#forum">Read other briefs</a></div>
      <h2>Your own critique first</h2><textarea id="selfcrit" rows="3" placeholder="My biggest mistake was..."></textarea>
      <div class="ai" data-ai hidden><h2>A second opinion</h2><button class="btn" id="btn-deb">Ask Claude for a debrief</button><div class="aiout" id="deb-out" aria-live="polite"></div></div>
      <h2 style="margin-top:28px">What history did</h2><ul class="fog">${spec.history.map(([t, x]) => `<li>${tag(t)}${esc(x)}</li>`).join('')}</ul>
      <p class="small">Sources: ${spec.sources.map(([n, u]) => `<a href="${esc(u)}">${esc(n)}</a>`).join(', ')}</p>
      <div class="next"><button class="btn" id="again">Try a new bill</button><button class="btn ghost" id="restart">Start this case over</button></div>
    </section></div>`;
  return { html, bind: () => bindVote(id) };
}
const STANCE_POS = { 'for': 85, 'leaning for': 67, 'undecided': 50, 'leaning against': 33, 'against': 15 };
function bindVote(id) {
  const spec = getSpec(id), E = engFor(id), S = caseState(id), C = spec.clauses, ks = keysOf(spec);
  S.decisions = obj(S.decisions);
  const sim = () => E.simulate({ law: S.law, clarity: S.clarity, speechBonus: S.sbonus, amendLaw: S.decisions.veto === 'negotiate' ? S.amend : null, decisions: S.decisions });
  const canGo = st => st === 'year' ? S.sealed : st === 'debrief' ? S.ran >= 4 : true;
  const full = () => ks.every(k => S.law[k]);
  function stats() {
    const r = S.sealed && S.ran ? sim() : null, rd = r ? r.seasons[S.ran - 1] : null;
    $('#st-tr').textContent = rd ? `${rd.tribes} of 35` : '?'; $('#st-or').textContent = rd ? rd.order : spec.baseOrder; $('#st-op').textContent = rd ? rd.opp : '?';
  }
  function show(st, scroll) {
    if (!canGo(st)) return;
    S.stage = st; STAGES.forEach(x => { $('#s-' + x).hidden = x !== st; });
    $$('.steps button').forEach(b => { b.setAttribute('aria-current', b.dataset.go === st ? 'step' : 'false'); b.disabled = !canGo(b.dataset.go); });
    if (st === 'law') { ks.forEach(k => $$(`input[name="c-${k}"]`).forEach(i => { i.checked = S.law[k] === i.value; i.disabled = S.sealed; })); $('#lawtext').value = S.lawText; $('#lawtext').readOnly = S.sealed; $('#law-lock').hidden = !S.sealed; lawCheck(); }
    if (st === 'speech') { $('#speechtext').value = S.speech; speechCheck(); }
    if (st === 'predict') predictUI();
    if (st === 'year') renderYear();
    if (st === 'debrief') renderDebrief();
    stats(); save(); aiUI(); suggUI();
    if (scroll) { const y = $('.cbody').getBoundingClientRect().top + window.scrollY - $('.cbar').offsetHeight - $('.top').offsetHeight - 8; if (window.scrollY > y) window.scrollTo({ top: y }); }
  }
  function lawCheck() { paintLaw(id, S.law); const r = E.checkLaw(S.law, S.lawText); $('#law-words').textContent = `${r.words} words`; $('#lawcheck').innerHTML = r.flags.length ? r.flags.map(f => `<li>${esc(f.msg)}</li>`).join('') : '<li class="ok">No gaps found by the engine. That does not mean there are none.</li>'; }
  function speechCheck() {
    const law = full() ? S.law : Object.fromEntries(ks.map(k => [k, S.law[k] || Object.keys(C[k].opts)[0]]));
    const r = E.scoreSpeech(S.speech, law);
    $('#sp-words').textContent = `${r.words} words, about ${Math.max(1, Math.round(r.words / 130 * 60))} seconds aloud`; $('#sp-score').textContent = r.score;
    $('#rubric').innerHTML = r.parts.map(p => `<li class="${p.ok ? '' : 'no'}"><b>${p.pts}/${p.max}</b><span>${esc(p.label)}</span></li>`).join('');
    $('#sp-miss').innerHTML = r.miss.map(m => `<li>${esc(m)}</li>`).join(''); $('#speechtext').readOnly = S.sealed;
  }
  function predictUI() {
    $('#pred').value = S.pred; $('#pred-out').textContent = S.pred + '%';
    $$('input[name=first]').forEach(i => { i.checked = S.first === i.value; i.disabled = S.sealed; }); $('#pred').disabled = S.sealed;
    const missing = ks.filter(k => !S.law[k]).map(k => C[k].label.toLowerCase());
    $('#seal-why').textContent = S.sealed ? 'Sealed. The year is underway.' : missing.length ? `Still to choose: ${missing.join(', ')}.` : !S.first ? 'Pick who you think will block you first.' : '';
    $('#seal').disabled = S.sealed || !!missing.length || !S.first;
  }
  const stanceRows = (vals, words) => spec.blocs.map(b => { const v = vals ? clamp(vals[b.key], -1, 1) : null, w = words ? words[b.key] : null, pos = v != null ? 50 + v * 50 : STANCE_POS[w] ?? 50;
    return `<div class="dv"><span class="dvl">${esc(b.name)}${b.weight ? '' : ' <i class="small">(no vote)</i>'}</span><div class="dvt"><div class="dvm"></div>${v != null ? `<div class="dvf ${v >= 0 ? 'pos' : 'neg'}" style="left:${Math.min(50, pos)}%;width:${Math.abs(pos - 50)}%"></div>` : `<span class="dvd" style="left:${pos}%"></span>`}</div><span class="dvw">${esc(w || '')}</span></div>`; }).join('') + '<div class="dvax"><span>Against</span><span>For</span></div>';
  const pendingDecision = r => spec.decisions.find(d => d.at === S.ran && S.decisions[d.key] == null && (d.when === 'vetoed' ? r.vetoed : r.passed));
  function renderYear() {
    const r = sim(), vis = r.seasons.slice(0, S.ran);
    $('#stance').innerHTML = S.ran ? `<h3>Public stances</h3>${stanceRows(null, r.publicStance)}` : '<p class="small">Stances appear after the public meetings.</p>';
    $('#seasons').innerHTML = vis.map(s => `<article class="season"><h3>${esc(s.name)}</h3><p>${esc(s.event)}</p>${s.notes.map(n => `<p>${esc(n)}</p>`).join('')}${s.findings.map(f => `<p class="find"><b>Result.</b> ${esc(f)}</p>`).join('')}${s.rumors.map(f => `<p class="rumor"><b>Rumor.</b> ${esc(f)}</p>`).join('')}<p class="nums">Votes for: <b>${s.tribes} of 35</b>. Order <b>${s.order}</b>. Opposition <b>${s.opp}</b>.</p></article>`).join('');
    const dec = S.ran < 4 ? pendingDecision(r) : null;
    $('#dec').hidden = !dec; $('#yearnext').hidden = !!dec;
    if (dec) {
      $('#dec').innerHTML = `<h3>${esc(dec.title)}</h3><p>${esc(dec.text)}</p><div class="choices">${dec.options.map(([v, l, t]) => `<button class="choice" data-dec="${dec.key}" data-v="${v}"><b>${esc(l)}</b><span>${esc(t)}</span></button>`).join('')}</div>
        <div id="amendbox" hidden><p>Change up to two clauses, then bring the bill back.</p><div class="amend">${ks.map(k => `<div><label for="am-${k}">${esc(C[k].label)}</label><select id="am-${k}">${Object.entries(C[k].opts).map(([oid, o]) => `<option value="${oid}"${S.law[k] === oid ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select></div>`).join('')}</div><p class="small" id="amend-msg"></p><div class="next"><button class="btn" id="amend-go" disabled>Bring the bill back</button></div></div>`;
    }
    $('#run').textContent = S.ran < 4 ? `Play: ${spec.rounds[S.ran].name.toLowerCase()}` : 'Open the debrief';
  }
  const amendLaw = () => Object.fromEntries(ks.map(k => [k, $('#am-' + k).value]));
  const CHECKS = [
    ['Give losers a way to say yes', 'Holders got something back, so fewer had reason to block.', l => l.comp !== 'none'],
    ['Protect the new owners', 'Plots that cannot be sold stay with the families.', l => l.plots === 'inalienable'],
    ['Share with those who pay', 'Those who lose most get some share.', l => l.who !== spec.alliesOut],
    ['Keep the referee neutral', 'The people carrying it out are elected, and not you.', l => l.commission === 'elected'],
    ['Win without breaking custom', 'No removed vetoer, no seized windfall, no suspended business.', l => S.decisions.veto !== 'depose' && S.decisions.funds !== 'bequest' && l.route !== 'justitium'],
    ['Count your veto players', 'Your bill gave the vetoer no reason to block it.', (l, r) => !r.vetoed],
    ['A message the voters believe', 'Speech scored 6 or more with no broken promises.', () => S.sscore >= 6 && S.sbonus >= S.sscore],
    ['Words that close gaps', 'At most one gap flagged in the text.', () => S.flags <= 1]];
  const REFS = [
    ['Close to what Tiberius did', { limit: 'l1000', comp: 'title', who: 'citizens', commission: 'family', plots: 'inalienable', route: 'direct' }, { veto: 'depose', funds: 'bequest', vote: 'stand' }],
    ['Through the Senate', { limit: 'l1000', comp: 'title', who: 'latins', commission: 'elected', plots: 'inalienable', route: 'senate' }, {}],
    ['Broad tent', { limit: 'l500', comp: 'title', who: 'latins', commission: 'elected', plots: 'inalienable', route: 'direct' }, { funds: 'allies' }]];
  function renderDebrief() {
    const r = sim(), lf = r.finalLaw, held = r.held;
    $('#verdict').textContent = held ? `It worked: ${fmt(r.tru)} ${spec.unit}.` : r.violence ? 'The law survived. You did not.' : !r.passed ? 'The bill never became law.' : r.L < 30 ? 'It passed, and the city turned on itself.' : `Short by ${fmt(spec.target - r.tru)} ${spec.unit}.`;
    $('#verdict-sub').textContent = r.passed ? `The reform reached ${fmt(r.tru)} ${spec.unit}. Public order ended at ${r.L}.` : 'Nothing was assigned this year.';
    $('#truth').innerHTML = stanceRows(r.truth, r.publicStance);
    const brier = (S.pred / 100 - (held ? 1 : 0)) ** 2;
    $('#figs').innerHTML = [[fmt(r.tru), `${spec.unit[0].toUpperCase() + spec.unit.slice(1)} reached`, held ? 'good' : 'bad'], [`${r.rec} of 35`, 'Votes for', ''], [r.L, 'Public order at the end', ''], [r.opp, 'Opposition', ''], [brier.toFixed(2), 'Brier score, lower is better', '']].map(([v, l, c]) => `<div><b class="${c}">${v}</b><span>${l}</span></div>`).join('');
    const g = {}; r.exploits.forEach(e => { (g[e.id] = g[e.id] || { id: e.id, amount: 0, at: e.season }); g[e.id].amount += e.amount; });
    const groups = Object.values(g);
    $('#exl').innerHTML = groups.length ? groups.map(x => { const e = spec.exploits[x.id]; return `<li><h3>${esc(e.name)}</h3><p class="small">${esc(e.actor)}, at ${esc(spec.rounds[x.at].name.toLowerCase())}${x.id === 'resale' ? `. About ${fmt(x.amount)} ${esc(spec.unit)} may sell within ten years.` : '.'}</p><p>${esc(e.how)}</p><p><b>Opened by:</b> ${esc(C[e.clause] ? C[e.clause].label : 'your decisions')}. <b>The idea:</b> ${esc(e.idea)}</p><p class="small">Today: ${esc(e.now)}</p></li>`; }).join('') : '<li><h3>Nobody managed to stop you</h3><p>Every group had reasons to block you, and your bill gave them reasons not to.</p></li>';
    const met = CHECKS.filter(([, , f]) => f(lf, r)).length;
    $('#checks').innerHTML = CHECKS.map(([t, d, f]) => `<li class="${f(lf, r) ? 'y' : 'n'}"><b>${t}</b>${d}</li>`).join('');
    const who = spec.predictWho;
    $('#calib').innerHTML = `<p>You said <b>${S.pred}%</b>. It ${held ? 'worked' : 'did not'}. Your Brier score is <b>${brier.toFixed(2)}</b>. Zero is perfect, and always saying 50% earns 0.25.</p><p>You expected <b>${esc(who[S.first] || 'nobody')}</b> to block you first. It was <b>${esc(who[r.firstActor])}</b>.</p>`;
    const BAR = v => clamp(v / Math.max(spec.target * 1.8, 1) * 100, 3, 100), tgt = BAR(spec.target);
    const rows = (spec.community ? [] : REFS).map(([n, law, d]) => { const x = E.simulate({ law, clarity: 0.1, speechBonus: 6, decisions: d }); return { n, v: x.tru, L: x.L, note: x.violence ? 'Ended in a riot' : x.passed ? (x.held ? 'Worked' : 'Fell short') : 'Never passed' }; });
    rows.push({ n: 'Your bill', v: r.tru, L: r.L, note: held ? 'Worked' : r.violence ? 'Ended in a riot' : r.passed ? 'Fell short' : 'Never passed', you: true });
    $('#refs').innerHTML = rows.map(x => `<div class="brow${x.you ? ' you' : ''}"><div class="lab"><b>${x.n}</b><br><span class="small">${x.note}. Order ${x.L}.</span></div><div class="btrack"><div class="bfill" style="width:${BAR(x.v)}%">${fmt(x.v)}</div><div class="tline" style="left:${tgt}%"></div></div></div>`).join('') + `<p class="small">The line marks the ${fmt(spec.target)} target.</p>`;
    if (!S.recorded) {
      P.runs.push({ case: id, at: Date.now(), held, tru: r.tru, rec: r.rec, L: r.L, labor: 0, brier: +brier.toFixed(3), sscore: S.sscore, flags: S.flags, checks: met, law: { ...lf }, amended: S.decisions.veto === 'negotiate', decisions: { ...S.decisions }, pred: S.pred, first: S.first, firstActor: r.firstActor, exploits: groups.map(x => x.id) });
      if (P.runs.length > 60) P.runs = P.runs.slice(-60);
      S.recorded = true; save();
    }
  }
  $('.cbar').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && !b.disabled) show(b.dataset.go, true); });
  $('.cbody').addEventListener('click', e => {
    const go = e.target.closest('[data-go]'); if (go) { show(go.dataset.go, true); return; }
    const dc = e.target.closest('[data-dec]');
    if (dc) {
      if (dc.dataset.v === 'negotiate') { $('#amendbox').hidden = false; $$('[data-dec]').forEach(b => b.setAttribute('aria-pressed', String(b === dc))); return; }
      S.decisions[dc.dataset.dec] = dc.dataset.v; save(); renderYear(); stats();
    }
  });
  $('.cbody').addEventListener('change', e => {
    if (e.target.id && e.target.id.startsWith('am-')) { const n = E.changed(S.law, amendLaw()); $('#amend-msg').textContent = n > 2 ? `${n} changes. Only two are allowed.` : n ? `${n} change${n > 1 ? 's' : ''}.` : 'No changes selected.'; $('#amend-go').disabled = !n || n > 2; }
  });
  $('.cbody').addEventListener('click', e => { if (e.target.id === 'amend-go') { const a = amendLaw(), n = E.changed(S.law, a); if (!n || n > 2) return; S.amend = a; S.decisions.veto = 'negotiate'; save(); renderYear(); stats(); } });
  $('.clauses').addEventListener('change', e => { const m = e.target.name && e.target.name.match(/^c-(\w+)$/); if (m && !S.sealed) { S.law[m[1]] = e.target.value; lawCheck(); save(); } });
  $('#lawtext').addEventListener('input', e => { if (!S.sealed) { S.lawText = e.target.value; lawCheck(); save(); } });
  $('#speechtext').addEventListener('input', e => { if (!S.sealed) { S.speech = e.target.value; speechCheck(); save(); } });
  $('#pred').addEventListener('input', e => { S.pred = +e.target.value; $('#pred-out').textContent = S.pred + '%'; save(); });
  $('.who').addEventListener('change', e => { if (e.target.name === 'first') { S.first = e.target.value; predictUI(); save(); } });
  $('#seal').addEventListener('click', () => {
    if (!full() || !S.first) return;
    const lc = E.checkLaw(S.law, S.lawText), sp = E.scoreSpeech(S.speech, S.law);
    Object.assign(S, { sealed: true, clarity: lc.clarity, flags: lc.flags.length, sbonus: sp.bonus, sscore: sp.score, ran: 0, decisions: {}, amend: null, recorded: false });
    show('year', true);
  });
  $('#run').addEventListener('click', () => { if (S.ran >= 4) { show('debrief', true); return; } S.ran++; renderYear(); stats(); save(); const c = $('#seasons').lastElementChild; if (c) c.scrollIntoView({ block: 'nearest' }); });
  $('#again').addEventListener('click', () => { P.cases[id] = { ...blankCase(), law: { ...S.law }, lawText: S.lawText, speech: S.speech, pred: S.pred, stage: 'law' }; save(); render(true); });
  $('#restart').addEventListener('click', () => { P.cases[id] = blankCase(); save(); render(true); });
  if ($('#share')) $('#share').addEventListener('click', () => { if (DB.db && DB.uid) { P.forumCase = id; shareRun(id, $('#share-msg'), $('#share')); } else $('#share-msg').textContent = 'Posting is offline right now.'; });
  $('#brieftext').value = S.brief || ''; $('#brieftext').addEventListener('input', e => { S.brief = e.target.value.slice(0, 1200); save(); });
  $('#selfcrit').value = S.selfcrit || ''; $('#selfcrit').addEventListener('input', e => { S.selfcrit = e.target.value.slice(0, 1500); save(); });
  $('#savepic').addEventListener('click', () => savePicture(id, $('#savepic-msg')));
  $('#btn-loop').addEventListener('click', () => ask(`${ctx(id)}\n\nYou play the bill's opponents inside the simulation. Read the player's bill and name up to 4 ways the groups above would block, dilute or evade it. For each: who, the words or missing words that open the attack (quote under 10 words, or say what is missing), and one question for the player. Do not rewrite the bill. No moral judgments. Plain text, numbered, under 180 words.\n\nClauses:\n${lawLines(id, S.law) || 'none yet'}\n\nBill text:\n"""${S.lawText.slice(0, 3000)}"""`, $('#loop-out'), $('#btn-loop')));
  $('#btn-coach').addEventListener('click', () => ask(`${ctx(id)}\n\nCoach the player's speech to ${spec.audience.name}: ${spec.audience.who} They care about: ${spec.audience.cares.join('; ')}. Give: an audience fit rating 0 to 10 with one line why; the line that works best (quote under 10 words); the line most likely to backfire; one question to sharpen it. Note promises the bill does not keep. Never write replacement sentences longer than 8 words. Feedback only. Plain text, under 160 words.\n\nBill:\n${lawLines(id, S.law)}\n\nSpeech:\n"""${S.speech.slice(0, 4000)}"""`, $('#coach-out'), $('#btn-coach')));
  $('#btn-deb').addEventListener('click', () => { const r = sim(); ask(`${ctx(id)}\n\nWrite a debrief of this run. If the player wrote a self-critique, say first whether it found the real biggest mistake. Name one clear strong move and one clear blunder, using numbers from the run. Explain which group's interests decided the outcome. One historical comparison tagged [Known], [Debated] or [Unknown], one modern parallel, and one thing to try next. No moral verdict on the historical society. Labeled short paragraphs (Strong move:, Blunder:, Mechanism:, Then:, Now:, Next time:). Under 230 words.\n\nRun:\n${JSON.stringify({ bill: lawLines(id, r.finalLaw), decisions: S.decisions, speechScore: S.sscore, gaps: S.flags, result: { passed: r.passed, reached: r.tru, target: spec.target, votesFor: r.rec, order: r.L, violence: r.violence }, trueSupport: r.truth, publicStance: r.publicStance, movesAgainst: r.exploits.map(e => spec.exploits[e.id].name), selfCritique: S.selfcrit || 'none' }, null, 1)}`, $('#deb-out'), $('#btn-deb')); });
  bindVoice('speechtext', spec.audience, () => lawLines(id, S.law), () => S.sealed);
  show(canGo(S.stage) ? S.stage : 'brief', false);
}

function vEditCo(i) {
  const d = P.drafts[i], TC = DATA.TEMPLATE_CO, R = CASES.rome;
  const inp = (f, v, ph, max = 120, type = 'text') => `<input type="${type}" data-f="${f}" value="${esc(v ?? '')}" placeholder="${esc(ph)}" ${type === 'text' ? `maxlength="${max}"` : ''}>`;
  const fld = (label, html, hint) => `<label class="fld"><b>${label}</b>${hint ? `<span class="small">${hint}</span>` : ''}${html}</label>`;
  const A = P.account, canPublish = hasAcct() && DB.db && DB.uid;
  return { html: `<section class="band"><div class="wrap edit">
    <p class="small"><a href="#workshop">Workshop</a> / ${d.published ? 'Published' : 'Draft'}${d.forkedFrom ? `, forked from ${esc(d.forkedFrom)}` : ''}</p>
    <h1>${esc(d.title || 'Untitled scenario')}</h1>
    <p>Template: <b>Coalition vote</b>. A reformer needs a majority for a bill, faces a veto, has to pay for it and decides whether to stay in office. You write the era and the groups. The engine supplies the rules.</p>
    <div class="editgrid"><div>
      <h2>1. The basics</h2>
      <div class="two">${fld('Title', inp('title', d.title, 'The Corn Law', 80))}${fld('Place', inp('place', d.place, 'Westminster', 80))}${fld('Year', inp('year', d.year, '1846', 30))}${fld('The player’s role', inp('role', d.role, 'a minister', 80))}${fld('Who votes', inp('assembly', d.assembly, 'the Commons', 40))}${fld('Who holds the purse', inp('council', d.council, 'the Lords', 40))}${fld('Who can veto', inp('vetoer', d.vetoer, 'The Duke of X', 40))}${fld('What the reform reaches', inp('unit', d.unit, 'families', 20))}
      <div class="fld"><b>Color</b><div class="swatches">${DATA.COLORS.map(c => `<button class="sw" data-color="${c}" style="background:${c}" aria-label="Color ${c}" aria-pressed="${d.color === c}"></button>`).join('')}</div></div></div>
      ${fld('Why the vetoer might block it', `<textarea data-f="vetoerNote" rows="2" maxlength="300">${esc(d.vetoerNote)}</textarea>`)}
      <div class="two">${fld('What the law is written on', `<select data-f="object">${Object.entries(RECORDS.INFO).map(([k, v]) => `<option value="${k}"${(d.object || 'song') === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select>`)}</div>
      ${fld('The situation', `<textarea data-f="situation" rows="5" maxlength="1600" placeholder="Who you are, what the reform is, who wins and who loses">${esc(d.situation)}</textarea>`, 'At least 200 characters.')}
      <h2>2. The six groups</h2><p class="small">The engine gives each slot its own stake in the clauses. Give each group a real interest, not a villain's motive.</p>
      ${[0, 1, 2, 3, 4, 5].map(j => `<div class="pp"><span class="pk">${TC.blocs[j][0]} (${TC.blocs[j][1].toLowerCase()})</span><div class="two">${fld('Name', inp(`blocs.${j}.name`, d.blocs[j].name, R.blocs[j].name, 50))}${fld('Role', inp(`blocs.${j}.role`, d.blocs[j].role, R.blocs[j].role, 60))}</div>${fld('Their interest', `<textarea data-f="blocs.${j}.note" rows="2" maxlength="300">${esc(d.blocs[j].note)}</textarea>`)}</div>`).join('')}
      <h2>3. The year</h2>
      ${[0, 1, 2, 3].map(j => `<div class="two three">${fld(`Stage ${j + 1}`, inp(`rounds.${j}.name`, d.rounds[j].name, TC.rounds[j], 30))}${fld('What happens', inp(`rounds.${j}.event`, d.rounds[j].event, R.rounds[j].event, 300))}<span></span></div>`).join('')}
      ${fld('Target', inp('target', d.target, '2400', 0, 'number'), '<button class="linkb" id="suggest">Use the suggested target</button>')}
      <h2>4. The facts</h2><p class="small">Tag every claim. Known and Debated claims need a source.</p>
      <div id="facts">${d.facts.map((f, j) => `<div class="fact"><select data-f="facts.${j}.tag" aria-label="Tag">${Object.entries(TAGN).map(([k, v]) => `<option value="${k}"${f.tag === k ? ' selected' : ''}>${v}</option>`).join('')}</select><textarea data-f="facts.${j}.text" rows="2" maxlength="400" aria-label="Fact">${esc(f.text)}</textarea><input type="text" data-f="facts.${j}.src" maxlength="200" placeholder="Source" value="${esc(f.src)}" aria-label="Source"><button class="linkb" data-delfact="${j}">Remove</button></div>`).join('')}</div>
      ${d.facts.length < 12 ? '<button class="btn ghost sm" id="addfact">Add a fact</button>' : ''}
      <h2>5. Wording of the bill</h2><p class="small">Rename options to fit your era. Their effects on each group stay the template's.</p>
      ${keysOf(R).map(k => `<details class="cw"><summary>${esc(obj(obj(d.clauses)[k]).label || R.clauses[k].label)}</summary>${fld('Group name', inp(`clauses.${k}.label`, obj(obj(d.clauses)[k]).label, R.clauses[k].label, 60))}${Object.keys(R.clauses[k].opts).map(o => fld(esc(R.clauses[k].opts[o].label), inp(`clauses.${k}.opts.${o}`, obj(obj(obj(d.clauses)[k]).opts)[o], R.clauses[k].opts[o].label, 120))).join('')}</details>`).join('')}
      ${fld('Whose view this scenario takes', `<textarea data-f="perspective" rows="2" maxlength="400">${esc(d.perspective)}</textarea>`, 'State your bias. Every scenario has one.')}
    </div>
    <aside class="checks-side"><div class="sticky"><h2>Checks</h2><ul class="cklist" id="cks"></ul>
      <div class="next col"><a class="btn" href="#case-d${i}">Playtest</a>${copyRow('d' + i)}
        <button class="btn" id="publish" ${canPublish ? '' : 'disabled'}>${d.published ? 'Publish the update' : 'Publish to the workshop'}</button>
        <span class="small" id="pub-msg">${canPublish ? '' : !hasAcct() ? 'Publishing needs a free account.' : 'Publishing is offline right now.'}</span>
        <button class="btn ghost" id="deld">Delete this scenario</button><span class="small" id="del-msg"></span></div></div></aside></div>
  </div></section>`, bind: () => bindEditor(d, i, coChecks, coTuning) };
}

// ---------- shared pieces ----------
function latestRun(id) { for (let i = P.runs.length - 1; i >= 0; i--) if (P.runs[i].case === id) return P.runs[i]; return null; }
function skills() {
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const runs = P.runs, labs = Object.entries(P.labs).map(([id, l]) => ({ ...l, path: (DATA.LAB.find(x => x.id === id) || {}).paths?.find(p => p.id === l.path) })).filter(l => l.path);
  const judg = [...runs.map(r => clamp(1 - r.brier / 0.5, 0, 1)), ...labs.map(l => clamp(1 - Math.abs(l.pred - l.path.adoption) / 50, 0, 1))];
  const pers = [...runs.map(r => r.sscore / 10), ...P.speeches.map(s => s.score / 10)];
  const eras = new Set([...runs.map(r => ((getSpec(r.case) || {}).era || 'community')), ...(labs.length ? ['tawantinsuyu'] : [])]);
  return [
    ['Judgment', avg(judg), judg.length, 'How well your confidence matched what happened'],
    ['Persuasion', avg(pers), pers.length, 'Audience fit of your speeches'],
    ['Law drafting', avg(runs.map(r => clamp(1 - r.flags / 6, 0, 1))), runs.length, 'Gaps the engine found in your laws'],
    ['Institution design', avg(runs.map(r => r.checks / 8)), runs.length, 'Patterns strong rules usually have'],
    ['Implementation', avg([...runs.map(r => r.held ? 1 : 0.3), ...labs.map(l => l.path.adoption / 100)]), runs.length + labs.length, 'Whether your plans worked in their era'],
    ['Breadth', eras.size / DATA.ERAS.length, eras.size, 'Eras you have worked in']
  ];
}
function skillBars(list) {
  return `<div class="skills">${list.map(([n, v, c, d]) => `<div class="sk"><div class="skl"><b>${n}</b><span class="small">${d}</span></div><div class="skt"><div class="skf" style="width:${v == null ? 0 : Math.round(v * 100)}%"></div></div><span class="skv">${v == null ? 'No data yet' : Math.round(v * 100) + (c ? ` <span class="small">from ${c}</span>` : '')}</span></div>`).join('')}</div>`;
}
const pill = (t, on) => `<span class="pill${on ? ' on' : ''}">${t}</span>`;

// ---------- ERA PACK ----------
function vEra(id) {
  const e = ERA[id];
  const casesHtml = (e.cases || []).map(c => { const s = CASES[c], lr = latestRun(c); return `<article class="cc"><h3>${esc(s.title)}</h3><p>${esc(s.lede)}</p><p class="small">${lr ? `Your last result: ${fmt(lr.tru)} ${s.unit}, ${lr.held ? 'held' : 'short'}.` : 'Not played yet.'}</p><div class="next"><a class="btn" href="#case-${c}">Play</a>${copyRow(c)}</div></article>`; }).join('');
  const votes = (DB.votes || []).filter(v => v.era === id).length;
  return { html: `<section class="eraband" style="background:${e.color}"><div class="wrap bandin"><div>
      <p class="eyebrow">${esc(e.place)}, ${esc(e.label)}. You are: ${esc(e.role.charAt(0).toLowerCase() + e.role.slice(1))}.</p><h1>${esc(e.name)}</h1><p class="lede">${esc(e.question)}</p></div>${recCv(e.id, null, RECORDS.INFO[e.id].join('. '))}</div></section>
    <section class="band"><div class="wrap">
      <p class="recname" style="margin:0 0 30px"><b>${RECORDS.INFO[e.id][0]}.</b> ${RECORDS.INFO[e.id][1]}. The writing in our drawing is texture, not real text.</p>
      <h2>Standards of the time</h2>
      <p class="small">Your laws and inventions must work inside these limits. The simulation reports what is feasible here, not what is right.</p>
      <dl class="stds">${Object.entries(e.standards).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <h2>What history knows</h2>
      <ul class="fog">${e.facts.map(([t, x]) => `<li>${tag(t)}${esc(x)}</li>`).join('')}</ul>
      ${e.status === 'playable' ? `<h2>Play</h2><div class="grid">${casesHtml}${e.lab ? `<article class="cc"><h3>Feasibility lab</h3><p>Bring a modern idea into 1526 and see what the era lets you build.</p><a class="btn" href="#lab">Open the lab</a></article>` : ''}</div>`
        : `<div class="panel"><h2>Coming as a case</h2><p>This one is still a preview. The case will put you in the job above: clauses, officials with their own pressures, a speech, a prediction and a debrief.</p><p class="small">${votes} vote${votes === 1 ? '' : 's'} so far.</p><div class="next"><button class="btn" id="vote" ${DB.db && DB.uid ? '' : 'disabled'}>${hasAcct() ? 'Vote for this case next' : 'Join to vote for this case'}</button><span class="small" id="vote-msg">${DB.db && DB.uid ? '' : 'Voting is offline right now.'}</span></div></div>`}
      <h2>Skills it trains</h2><div class="pills">${e.skills.map(s => pill(esc(s), true)).join('')}</div>
      <h2 style="margin-top:24px">Then and now</h2><ul class="links">${e.now.map(p => `<li><a href="#learn">${esc(PROC[p].name)}</a></li>`).join('')}</ul>
    </div></section>`, bind: () => { const b = $('#vote'); if (b) b.addEventListener('click', () => vote(id)); } };
}
async function vote(id) {
  if (!hasAcct()) { location.hash = '#join'; return; }
  if (!DB.db || !DB.uid) return;
  $('#vote-msg').textContent = 'Saving...';
  try { await DB.db.doc('votes/' + DB.uid).set({ era: id }); $('#vote-msg').textContent = 'Vote saved. You can change it any time.'; } catch (e) { $('#vote-msg').textContent = 'Could not save. ' + (e.message || ''); }
}

// ---------- CASE PLAYER ----------
function vCase(id) {
  const spec = getSpec(id), E = engFor(id), S = caseState(id), C = spec.clauses, eraC = spec.color;
  const html = `<section class="caseband" style="background:${eraC}"><div class="wrap bandin"><div>
      <p class="eyebrow">${esc(spec.place)}, ${esc(spec.year)}. ${spec.community ? `Community scenario by @${esc(spec.author)}.` : `You are ${/^(an?|the) /i.test(spec.role) ? '' : 'the '}${esc(spec.role)}.`}</p>
      <h1>${esc(spec.title)}</h1><p class="lede">${esc(spec.lede)}</p></div>${recCv(recKind(spec), null, '')}</div></section>
    <nav class="cbar" aria-label="Case stages"><div class="wrap cbarin">
      <ol class="steps">${STAGES.map(st => `<li><button data-go="${st}">${({ brief: 'Brief', law: 'Law', speech: 'Speech', predict: 'Predict', year: 'The year', debrief: 'Debrief' })[st]}</button></li>`).join('')}</ol>
      <dl class="stats"><div><dt>${spec.recordLabel} says</dt><dd id="st-rec"></dd></div><div><dt>Target</dt><dd>${fmt(spec.target)}</dd></div><div><dt>Trust</dt><dd id="st-L"></dd></div><div><dt>Labor</dt><dd id="st-lab"></dd></div></dl>
    </div></nav>
    <div class="wrap cbody">
    <section id="s-brief" hidden>
      <h2>The situation</h2><p>${esc(spec.situation)}</p><p>Nobody here is a villain. Each has duties that pull against your law.</p>
      <div class="people">${spec.people.map(p => `<div class="person"><b>${esc(p.name)}</b><span class="small">${esc(p.role)}</span><p>${esc(p.note)}</p></div>`).join('')}</div>
      <h3>What history knows, and what it does not</h3>
      <ul class="fog">${spec.fog.map(([t, x]) => `<li>${tag(t)}${esc(x)}</li>`).join('')}</ul>
      <div class="panel"><h3>How this case works</h3><ul>
        <li>You win if the ${spec.store} <b>really</b> holds ${fmt(spec.target)} ${spec.unit} at year end. The ${spec.record} can say otherwise.</li>
        <li>Every rule costs labor or trust. Labor over 60 worker-seasons lowers trust, and low trust makes cheating feel fair.</li>
        <li>Officials cheat when what they gain beats the chance of being caught times the penalty. The rules are open on the <a href="#build">Build</a> page.</li>
        <li>Everyone gets the same harvest, events and luck, so results compare fairly.</li></ul></div>
      <div class="next"><button class="btn" data-go="law">Draft the law</button>${copyRow(id)}</div><p class="small">Copying is welcome: paste the scenario into any AI. Here, the same luck for everyone is what lets results compare.</p>
    </section>
    <section id="s-law" hidden>
      <h2>Write the law</h2><p>Choose one option for each clause, then write the law as it will be read aloud. Officials follow the words, not what you meant.</p>
      <p class="lockmsg" id="law-lock" hidden>This law is sealed for the year. You can change up to two clauses at the mid-year audit, or start a new attempt from the debrief.</p>
      <div class="lawgrid"><div><div class="clauses">${K.map(k => `<fieldset><legend>${esc(C[k].label)}</legend><div class="opts">${Object.entries(C[k].opts).map(([oid, o]) => {
        const meta = [o.cost ? `Labor ${o.cost}` : (k === 'penalty' || k === 'allowance' ? '' : 'No labor'), o.L ? `Trust ${o.L > 0 ? '+' : '−'}${Math.abs(o.L)}` : '', o.loads ? `Costs ${o.loads} ${spec.unit}` : ''].filter(Boolean).join(', ');
        return `<label class="opt"><input type="radio" name="c-${k}" value="${oid}"><span>${esc(o.label)}<i>${meta || ' '}</i></span></label>`; }).join('')}</div></fieldset>`).join('')}</div>
      <div class="meter"><b>Labor</b><div class="track" aria-hidden="true"><div class="fill" id="lab-fill"></div><div class="mark"></div></div><span id="lab-txt"></span></div>
      <label for="lawtext"><b>The law, in your words</b></label>
      <p class="small">Say what is counted, who records, who checks, when, what happens to a shortfall, and any exceptions.</p>
      <textarea id="lawtext" rows="8"></textarea><p class="small" id="law-words"></p>
      <h3>Clause check</h3><p class="small">The engine reads your text for gaps. Each gap makes cheating a little easier.</p>
      <ul class="flags" id="lawcheck"></ul>
      <div class="ai" data-ai hidden><button class="btn ghost" id="btn-loop">Ask Claude to hunt for loopholes</button><div class="aiout" id="loop-out" aria-live="polite"></div></div>
      <div class="next"><button class="btn" data-go="speech">Next, the speech</button></div>
      </div><aside class="lawobj"><div>${recCv(recKind(spec), marksOf(spec, S.law), 'Your law as this society would have kept it').replace('<canvas', '<canvas id="lawrec"')}<p class="recname">${RECORDS.INFO[recKind(spec)][0]}. It fills in as you choose.</p></div><ol id="lawlist"></ol></aside></div>
    </section>
    <section id="s-speech" hidden>
      <h2>Speak to ${esc(spec.audience.name.toLowerCase())}</h2><p>${esc(spec.audience.who)} A law they resent gets obeyed slowly.</p>
      <ul class="aud">${spec.audience.cares.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      <label for="speechtext"><b>Your speech</b></label><textarea id="speechtext" rows="9"></textarea><p class="small" id="sp-words"></p>${voiceRow("speechtext")}
      <div class="scorerow"><div><div class="score" id="sp-score">0</div><div class="small">of 10, audience fit</div><div class="small" id="sp-bonus"></div></div><ul class="rubric" id="rubric"></ul></div>
      <ul class="flags" id="sp-miss"></ul>
      <p class="small">The engine's score is a plain word check anyone can read. </p>
      <div class="ai" data-ai hidden><button class="btn ghost" id="btn-coach">Ask Claude to coach this speech</button><div class="aiout" id="coach-out" aria-live="polite"></div></div>
      <div class="next"><button class="btn" data-go="predict">Next, predict</button></div>
    </section>
    <section id="s-predict" hidden>
      <h2>Predict before you see</h2><p>Good judgment is knowing how sure to be. Commit now, and the debrief will score you.</p>
      <label for="pred"><b>How likely is it that the ${spec.store} really holds ${fmt(spec.target)} ${spec.unit} at year end?</b></label>
      <div class="range"><input type="range" id="pred" min="0" max="100" step="5"><output id="pred-out" for="pred"></output></div>
      <fieldset><legend>Who will find a way around your law first?</legend><div class="who">${Object.entries(spec.predictWho).map(([k, v]) => `<label class="opt"><input type="radio" name="first" value="${k}"><span>${esc(v)}</span></label>`).join('')}</div></fieldset>
      <p class="small">Scored with a Brier score: being confident and wrong costs more than being unsure.</p><p class="small" id="seal-why"></p>
      <div class="next"><button class="btn" id="seal">Seal the law and begin the year</button></div>
    </section>
    <section id="s-year" hidden>
      <h2>The year</h2><p>You see what an official in your seat would see: the ${spec.record}, inspection reports and rumors. The real count comes at the end.</p>
      <svg class="khipu" id="khipu" role="img" aria-label="Recorded stores by season"></svg>
      <p class="small">${spec.record === 'khipu' ? 'Each pendant cord is the khipu’s total after a season. Knot clusters from top to bottom are ten-thousands, thousands, hundreds and tens.' : 'Each strip is the register’s total after a season, drawn as khipu-style cords so the eras compare: ten-thousands, thousands, hundreds and tens from top to bottom.'}</p>
      <div class="seasons" id="seasons"></div>
      <div class="panel" id="mid" hidden><h3>Mid-year audit</h3><p id="mid-txt"></p><p>You may amend up to two clauses. Each change costs 2 trust, because a law that keeps moving is harder to respect.</p><div class="amend" id="amend"></div><p class="small" id="amend-msg"></p><div class="next"><button class="btn ghost" id="keep">Keep the law</button><button class="btn" id="amend-go">Pass the amendment</button></div></div>
      <div class="panel" id="rainsq" hidden><h3>${esc(spec.rainsAsk.title)}</h3><p>${esc(spec.rainsAsk.text)}</p><div class="choices">
        <button class="choice" data-rains="give"><b>Give 300 ${spec.unit}</b><span>${esc(spec.rainsAsk.give)}</span></button>
        <button class="choice" data-rains="lend"><b>Lend 300 ${spec.unit}</b><span>${esc(spec.rainsAsk.lend)}</span></button>
        <button class="choice" data-rains="refuse"><b>Refuse</b><span>${esc(spec.rainsAsk.refuse)}</span></button></div></div>
      <div class="next" id="yearnext"><button class="btn" id="run"></button></div>
    </section>
    <section id="s-debrief" hidden>
      <h2 class="verdict" id="verdict"></h2><p id="verdict-sub"></p>
      <svg class="khipu" id="khipu2" role="img" aria-label="Recorded and real stores by season"></svg>
      <p class="small"><b style="color:var(--ochre)">Gold</b> is what the ${spec.record} said. <b style="color:var(--teal)">Blue</b> is what the ${spec.store} held.</p>
      <div class="figs" id="figs"></div>
      <div class="next" data-dl hidden><button class="btn ghost" id="savepic">Save this as a picture</button><span class="small" id="savepic-msg"></span></div>
      <h2>What your officials did</h2><ul class="exl" id="exl"></ul>
      <h2>What strong rules usually have</h2><p class="small">Patterns from research on institutions and audits. You can hold the reserve without all of them, and some cost more than they save.</p><ul class="checks" id="checks"></ul>
      <h2>Your judgment</h2><div id="calib"></div>
      <h2>Against other laws</h2><p class="small">Reference laws run on this same engine with a middling speech and a loan at the end of the year. They are not other players.</p><div class="bars" id="refs"></div>
      <div class="panel"><h2>Your brief</h2><p class="small">In a few lines: what were you guarding against, what did you give up, and what would you change? It sits next to your result in the forum.</p>
        <label class="sr" for="brieftext">Your brief</label><textarea id="brieftext" rows="4" maxlength="1200" placeholder="I guarded against..."></textarea>
        ${hasAcct() ? `<div class="next"><button class="btn" id="share">Post result and brief to the forum</button><span class="small" id="share-msg"></span></div>` : needAcct('post to the forum')}</div>
      <div class="next">${spec.community ? '' : '<a class="btn ghost" href="#compare">Compare with the other empire</a>'}<a class="btn ghost" href="#forum">Read other briefs</a></div>
      <h2>Your own critique first</h2><p class="small">From the tradition of self-criticism, used here only for honest review: name your biggest mistake before anyone else does. It stays private.</p>
      <textarea id="selfcrit" rows="3" placeholder="My biggest mistake was..."></textarea>
      <div class="ai" data-ai hidden><h2>A second opinion</h2><button class="btn" id="btn-deb">Ask Claude for a debrief</button><div class="aiout" id="deb-out" aria-live="polite"></div></div>
      <h2 style="margin-top:28px">What history did</h2><ul class="fog">${spec.history.map(([t, x]) => `<li>${tag(t)}${esc(x)}</li>`).join('')}</ul>
      <p class="small">Sources: ${spec.sources.map(([n, u]) => `<a href="${u}">${esc(n)}</a>`).join(', ')}</p>
      <div class="next"><button class="btn" id="again">Try a new law</button><button class="btn ghost" id="restart">Start this case over</button></div>
    </section></div>`;
  return { html, bind: () => bindCase(id) };
}

function bindCase(id) {
  const spec = getSpec(id), E = engFor(id), S = caseState(id), C = spec.clauses;
  const sim = () => E.simulate({ law: S.law, clarity: S.clarity, speechBonus: S.sbonus, amendLaw: S.midDone ? S.amend : null, rains: S.rains || 'lend' });
  const laborOf = law => K.every(k => law[k]) ? E.resolve(law).labor : K.filter(k => law[k]).reduce((a, k) => a + (C[k].opts[law[k]].cost || 0), 0);
  const lawFinal = () => S.midDone && S.amend ? S.amend : S.law;
  const canGo = st => st === 'year' ? S.sealed : st === 'debrief' ? S.ran >= 4 : true;
  function stats() {
    let rec = spec.start, L = null;
    if (S.sealed && S.ran) { const r = sim().seasons[S.ran - 1]; rec = r.rec; L = r.L; }
    else if (K.every(k => S.law[k])) L = clamp(Math.round(spec.baseTrust + E.resolve(S.law).L + (S.sealed ? S.sbonus : 0)), 0, 100);
    $('#st-rec').textContent = fmt(rec); $('#st-L').textContent = L == null ? spec.baseTrust : L;
    $('#st-lab').textContent = laborOf(S.midDone && S.amend && S.ran >= 2 ? S.amend : S.law);
  }
  function show(st, scroll) {
    if (!canGo(st)) return;
    S.stage = st;
    STAGES.forEach(x => { $('#s-' + x).hidden = x !== st; });
    $$('.steps button').forEach(b => { b.setAttribute('aria-current', b.dataset.go === st ? 'step' : 'false'); b.disabled = !canGo(b.dataset.go); });
    if (st === 'law') syncLaw();
    if (st === 'speech') { $('#speechtext').value = S.speech; speechCheck(); }
    if (st === 'predict') predictUI();
    if (st === 'year') renderYear();
    if (st === 'debrief') renderDebrief();
    stats(); save(); aiUI(); suggUI();
    if (scroll) { const bar = $('.cbar'), y = $('.cbody').getBoundingClientRect().top + window.scrollY - bar.offsetHeight - $('.top').offsetHeight - 8; if (window.scrollY > y) window.scrollTo({ top: y }); }
  }
  function syncLaw() {
    K.forEach(k => $$(`input[name="c-${k}"]`).forEach(i => { i.checked = S.law[k] === i.value; i.disabled = S.sealed; }));
    $('#lawtext').value = S.lawText; $('#lawtext').readOnly = S.sealed; $('#law-lock').hidden = !S.sealed;
    lawCheck();
  }
  function lawCheck() {
    paintLaw(id, S.law);
    const r = E.checkLaw(S.law, S.lawText);
    $('#law-words').textContent = `${r.words} words`;
    $('#lawcheck').innerHTML = r.flags.length ? r.flags.map(f => `<li>${esc(f.msg)}</li>`).join('') : '<li class="ok">No gaps found by the engine. That does not mean there are none.</li>';
    const lab = laborOf(S.law);
    $('#lab-fill').style.width = Math.min(100, lab / 280 * 100) + '%';
    $('#lab-txt').textContent = `${lab} worker-seasons${lab > 60 ? `, trust −${Math.round((lab - 60) / 20)}` : ''}`;
    stats();
  }
  function speechCheck() {
    const law = K.every(k => S.law[k]) ? S.law : { measure: 'baskets', records: 'single', enforcer: 'kuraka', freq: 'none', penalty: 'graduated', allowance: 'none', ...S.law };
    const r = E.scoreSpeech(S.speech, law);
    $('#sp-words').textContent = `${r.words} words, about ${Math.max(1, Math.round(r.words / 130 * 60))} seconds aloud`;
    $('#sp-score').textContent = r.score; $('#sp-bonus').textContent = `Trust ${r.bonus >= 0 ? '+' : '−'}${Math.abs(r.bonus)}`;
    $('#rubric').innerHTML = r.parts.map(p => `<li class="${p.ok ? '' : 'no'}"><b>${p.pts}/${p.max}</b><span>${esc(p.label)}</span></li>`).join('');
    $('#sp-miss').innerHTML = r.miss.map(m => `<li>${esc(m)} Trust −6.</li>`).join('');
    $('#speechtext').readOnly = S.sealed;
  }
  function predictUI() {
    $('#pred').value = S.pred; $('#pred-out').textContent = S.pred + '%';
    $$('input[name=first]').forEach(i => { i.checked = S.first === i.value; i.disabled = S.sealed; });
    $('#pred').disabled = S.sealed;
    const missing = K.filter(k => !S.law[k]).map(k => C[k].label.toLowerCase());
    $('#seal-why').textContent = S.sealed ? 'Sealed. The year is underway.' : missing.length ? `Still to choose in the law: ${missing.join(', ')}.` : !S.first ? 'Pick who you think will find a way around your law.' : '';
    $('#seal').disabled = S.sealed || !!missing.length || !S.first;
  }
  function renderYear() {
    const r = sim(), vis = r.seasons.slice(0, S.ran);
    const cords = [{ label: 'Start', vals: [spec.start], cols: ['var(--ochre)'] }, ...vis.map(s => ({ label: s.name, vals: [s.rec], cols: ['var(--ochre)'] }))];
    chart($('#khipu'), svg => drawKhipu(svg, cords));
    $('#seasons').innerHTML = vis.map(s => `<article class="season"><h3>${esc(s.name)}, ${esc(s.month)}</h3><p>${esc(s.event)}</p>${s.notes.map(n => `<p>${esc(n)}</p>`).join('')}${s.findings.map(f => `<p class="find"><b>Inspection.</b> ${esc(f)}</p>`).join('')}${s.rumors.map(f => `<p class="rumor"><b>Rumor.</b> ${esc(f)}</p>`).join('')}${s.findings.length ? '' : '<p class="small">No inspection findings this season.</p>'}<p class="nums">${spec.recordLabel}: <b>${fmt(s.rec)}</b> ${spec.unit}. Trust <b>${s.L}</b>.</p></article>`).join('');
    const mid = S.ran === 2 && !S.midDone, rq = S.ran === 3 && !S.rains;
    $('#mid').hidden = !mid; $('#rainsq').hidden = !rq; $('#yearnext').hidden = mid || rq;
    if (mid) {
      $('#mid-txt').textContent = `The ${spec.record} shows ${fmt(vis[1].rec)} ${spec.unit} with two seasons to go. They will draw at least ${fmt(spec.seasons[2].ration + spec.seasons[2].extra + spec.seasons[3].ration + spec.seasons[3].extra)}. Inspection findings so far: ${vis.reduce((a, s) => a + s.findings.length, 0)}. Rumors: ${vis.reduce((a, s) => a + s.rumors.length, 0)}.`;
      if (!$('#amend').childElementCount) $('#amend').innerHTML = K.map(k => `<div><label for="am-${k}">${esc(C[k].label)}</label><select id="am-${k}">${Object.entries(C[k].opts).map(([oid, o]) => `<option value="${oid}"${S.law[k] === oid ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select></div>`).join('');
      amendMsg();
    }
    $('#run').textContent = S.ran < 4 ? `Run the ${spec.seasons[S.ran].name.toLowerCase()}` : 'Open the debrief';
  }
  const amendLaw = () => { const a = {}; K.forEach(k => { a[k] = $('#am-' + k).value; }); return a; };
  function amendMsg() { const n = E.changed(S.law, amendLaw()); $('#amend-msg').textContent = n > 2 ? `${n} changes. Only two are allowed.` : n ? `${n} change${n > 1 ? 's' : ''}, trust −${2 * n}. New labor: ${E.resolve(amendLaw()).labor}.` : 'No changes selected.'; $('#amend-go').disabled = !n || n > 2; }
  function groupEx(list) { const g = {}; list.forEach(e => { (g[e.id] = g[e.id] || { id: e.id, amount: 0, seasons: [] }); g[e.id].amount += e.amount; g[e.id].seasons.push(spec.seasons[e.season].name.toLowerCase()); }); return Object.values(g); }
  const CHECKS = [
    ['Measure what you mean', 'Grain or loads checked against a standard, so the count is the food.', l => l.measure === 'standard'],
    ['Separate the hands from the books', 'More than one record, so one bribe is not enough.', l => l.records !== 'single'],
    ['A monitor with no stake', 'The inspector does not answer to the people he inspects.', l => !C.enforcer.opts[l.enforcer].local],
    ['Checks nobody can time', 'Unannounced inspections deter more per visit.', l => l.freq === 'surprise'],
    ['Sanctions that step up', 'Ostrom: graduated sanctions keep people reporting and repairing.', l => l.penalty === 'graduated'],
    ['Rules that fit local duties', 'Ostrom: rules that meet the pressures people actually face get followed.', l => l.allowance === 'feast'],
    ['Voice for the people bound by it', 'Ostrom: those who live under a rule help shape it.', () => S.sscore >= 6 && S.sbonus >= S.sscore],
    ['Words that close gaps', 'At most one gap flagged in the text.', () => S.flags <= 1]
  ];
  const REFS = [['Hard line', { measure: 'baskets', records: 'single', enforcer: 'outsiders', freq: 'annual', penalty: 'death', allowance: 'none' }], ['The accountant', { measure: 'standard', records: 'dual', enforcer: 'governor', freq: 'seasonal', penalty: 'graduated', allowance: 'none' }], ['The bargain', { measure: 'standard', records: 'dual', enforcer: 'governor', freq: 'surprise', penalty: 'graduated', allowance: 'feast' }]];
  function renderDebrief() {
    const r = sim(), gap = r.rec - r.tru, held = r.held, lf = lawFinal();
    $('#verdict').textContent = held ? `The ${spec.store} held: ${fmt(r.tru)} ${spec.unit}.` : `Short by ${fmt(spec.target - r.tru)} ${spec.unit}.`;
    $('#verdict-sub').textContent = (gap > 40 ? `Your ${spec.record} said ${fmt(r.rec)}. ${fmt(gap)} ${spec.unit} left without a record to show for it.` : `Your ${spec.record} matched what was in the ${spec.store}.`) + (r.lent ? ` You are also owed 300 ${spec.unit} from the loan.` : '');
    const cords = [{ label: 'Start', vals: [spec.start, spec.start], cols: ['var(--ochre)', 'var(--teal)'] }, ...r.seasons.map(s => ({ label: s.name, vals: [s.rec, s.tru], cols: ['var(--ochre)', 'var(--teal)'] }))];
    chart($('#khipu2'), svg => drawKhipu(svg, cords));
    const brier = (S.pred / 100 - (held ? 1 : 0)) ** 2;
    $('#figs').innerHTML = [[fmt(r.tru), `${spec.unit[0].toUpperCase() + spec.unit.slice(1)} really held`, held ? 'good' : 'bad'], [fmt(r.rec), `What the ${spec.record} said`, ''], [r.L, 'Trust at the end', ''], [r.labor, 'Labor, worker-seasons a year', ''], [brier.toFixed(2), 'Brier score, lower is better', '']].map(([v, l, c]) => `<div><b class="${c}">${v}</b><span>${l}</span></div>`).join('');
    const groups = groupEx(r.exploits);
    $('#exl').innerHTML = groups.length ? groups.map(g => { const x = spec.exploits[g.id], cl = C[x.clause] ? C[x.clause].label : 'Your decision late in the year'; return `<li><h3>${esc(x.name)}</h3><p class="small">${esc(x.actor)}, in the ${[...new Set(g.seasons)].join(', ')}${g.amount > 0 ? `. About ${fmt(g.amount)} ${spec.unit}.` : '.'}</p><p>${esc(x.how)}</p><p><b>Opened by:</b> ${esc(cl)}. <b>The idea:</b> ${esc(x.idea)}</p><p class="small">Today: ${esc(x.now)}</p></li>`; }).join('') : '<li><h3>Nobody found a way through</h3><p>Every official had a reason to cheat, and your law made it not worth it this year.</p></li>';
    const met = CHECKS.filter(([, , f]) => f(lf)).length;
    $('#checks').innerHTML = CHECKS.map(([t, d, f]) => `<li class="${f(lf) ? 'y' : 'n'}"><b>${t}</b>${d}</li>`).join('');
    const who = spec.predictWho;
    $('#calib').innerHTML = `<p>You said <b>${S.pred}%</b> that the ${spec.store} would hold. It ${held ? 'held' : 'did not'}. Your Brier score is <b>${brier.toFixed(2)}</b>. Zero is perfect, and always saying 50% earns 0.25.</p><p>You expected <b>${esc(who[S.first] || 'nobody')}</b> to move first. It was <b>${esc(who[r.firstActor])}</b>. ${S.first === r.firstActor ? 'You read the incentives right.' : 'Look at whose pressure you underrated.'}</p>`;
    const BAR = v => clamp((v - 6500) / 3800 * 100, 4, 100), tgt = BAR(spec.target);
    const rows = REFS.map(([n, law]) => { const x = E.simulate({ law, clarity: 0.1, speechBonus: 6, rains: 'lend' }); return { n, v: x.tru, L: x.L, lab: x.labor }; });
    rows.push({ n: 'Your law', v: r.tru, L: r.L, lab: r.labor, you: true });
    $('#refs').innerHTML = rows.map(x => `<div class="brow${x.you ? ' you' : ''}"><div class="lab"><b>${x.n}</b><br><span class="small">Trust ${x.L}, labor ${x.lab}</span></div><div class="btrack"><div class="bfill" style="width:${BAR(x.v)}%">${fmt(x.v)}</div><div class="tline" style="left:${tgt}%"></div></div></div>`).join('') + `<p class="small">The line marks the ${fmt(spec.target)} target.</p>`;
    if (!S.recorded) {
      P.runs.push({ case: id, at: Date.now(), held, tru: r.tru, rec: r.rec, L: r.L, labor: r.labor, brier: +brier.toFixed(3), sscore: S.sscore, flags: S.flags, checks: met, law: { ...lf }, amended: !!(S.midDone && S.amend), rains: S.rains, pred: S.pred, first: S.first, firstActor: r.firstActor, exploits: groups.map(g => g.id) });
      if (P.runs.length > 60) P.runs = P.runs.slice(-60);
      S.recorded = true; save();
    }
  }
  // events
  $('.cbar').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && !b.disabled) show(b.dataset.go, true); });
  $('.cbody').addEventListener('click', e => {
    const go = e.target.closest('[data-go]'); if (go) { show(go.dataset.go, true); return; }
    const rn = e.target.closest('[data-rains]'); if (rn) { S.rains = rn.dataset.rains; renderYear(); stats(); save(); }
  });
  $('.clauses').addEventListener('change', e => { const m = e.target.name && e.target.name.match(/^c-(\w+)$/); if (m && !S.sealed) { S.law[m[1]] = e.target.value; lawCheck(); save(); } });
  $('#lawtext').addEventListener('input', e => { if (!S.sealed) { S.lawText = e.target.value; lawCheck(); save(); } });
  $('#speechtext').addEventListener('input', e => { if (!S.sealed) { S.speech = e.target.value; speechCheck(); save(); } });
  $('#pred').addEventListener('input', e => { S.pred = +e.target.value; $('#pred-out').textContent = S.pred + '%'; save(); });
  $('.who').addEventListener('change', e => { if (e.target.name === 'first') { S.first = e.target.value; predictUI(); save(); } });
  $('#seal').addEventListener('click', () => {
    if (!K.every(k => S.law[k]) || !S.first) return;
    const lc = E.checkLaw(S.law, S.lawText), sp = E.scoreSpeech(S.speech, S.law);
    Object.assign(S, { sealed: true, clarity: lc.clarity, flags: lc.flags.length, sbonus: sp.bonus, sscore: sp.score, ran: 0, midDone: false, amend: null, rains: null, recorded: false });
    $('#amend').innerHTML = ''; show('year', true);
  });
  $('#run').addEventListener('click', () => { if (S.ran >= 4) { show('debrief', true); return; } S.ran++; renderYear(); stats(); save(); const c = $('#seasons').lastElementChild; if (c) c.scrollIntoView({ block: 'nearest' }); });
  $('#amend').addEventListener('change', amendMsg);
  $('#keep').addEventListener('click', () => { S.midDone = true; S.amend = null; renderYear(); save(); });
  $('#amend-go').addEventListener('click', () => { const a = amendLaw(), n = E.changed(S.law, a); if (!n || n > 2) return; S.amend = a; S.midDone = true; renderYear(); stats(); save(); });
  $('#again').addEventListener('click', () => { const keep = { law: { ...lawFinal() }, lawText: S.lawText, speech: S.speech, pred: S.pred }; P.cases[id] = { ...blankCase(), ...keep, stage: 'law' }; save(); render(true); });
  $('#restart').addEventListener('click', () => { P.cases[id] = blankCase(); save(); render(true); });
  if ($('#share')) $('#share').addEventListener('click', () => { if (DB.db && DB.uid) { P.forumCase = id; shareRun(id, $('#share-msg'), $('#share')); } else $('#share-msg').textContent = 'Posting is offline right now.'; });
  $('#brieftext').value = S.brief || ''; $('#brieftext').addEventListener('input', e => { S.brief = e.target.value.slice(0, 1200); save(); });
  $('#selfcrit').value = S.selfcrit || ''; $('#selfcrit').addEventListener('input', e => { S.selfcrit = e.target.value.slice(0, 1500); const lr = latestRun(id); if (lr && S.recorded) lr.selfcrit = S.selfcrit; save(); });
  $('#savepic').addEventListener('click', () => savePicture(id, $('#savepic-msg')));
  $('#btn-loop').addEventListener('click', () => ask(`${ctx(id)}\n\nYou are a red team reviewer inside the simulation. Read the player's law and find up to 4 loopholes these officials, under their pressures, would actually use. For each: who uses it, the words or missing words that open it (quote the player under 10 words, or say what is missing), and one question for the player. Do not rewrite the law or offer replacement text. No moral judgments. Plain text, numbered, under 180 words.\n\nClauses chosen:\n${lawLines(id, S.law) || 'none yet'}\n\nLaw text:\n"""${S.lawText.slice(0, 3000)}"""`, $('#loop-out'), $('#btn-loop')));
  $('#btn-coach').addEventListener('click', () => ask(`${ctx(id)}\n\nYou coach the player's speech to ${spec.audience.name}: ${spec.audience.who} They care about: ${spec.audience.cares.join('; ')}. Give: an audience fit rating from 0 to 10 with one line why; the line that works best and why (quote under 10 words); the line most likely to backfire and why; and one question to sharpen it. Note whether the speech promises anything the law does not do. Never write replacement sentences longer than 8 words. Your rating is feedback only and does not change the simulation. Plain text, under 160 words.\n\nThe law:\n${lawLines(id, S.law)}\n\nSpeech:\n"""${S.speech.slice(0, 4000)}"""`, $('#coach-out'), $('#btn-coach')));
  $('#btn-deb').addEventListener('click', () => {
    const r = sim(), run = { law: lawLines(id, S.law), amendment: S.midDone && S.amend ? lawLines(id, S.amend) : 'none', lawTextStart: S.lawText.slice(0, 700), gapsFlagged: S.flags, speechScore: S.sscore, lateYearChoice: S.rains, prediction: `${S.pred}% it holds, first mover ${S.first}`, result: { real: r.tru, recorded: r.rec, target: spec.target, held: r.held, trust: r.L, labor: r.labor, firstMover: r.firstActor }, exploits: groupEx(r.exploits).map(g => `${spec.exploits[g.id].name} (${spec.exploits[g.id].actor}), about ${g.amount}`), playerSelfCritique: S.selfcrit || 'none written' };
    ask(`${ctx(id)}\n\nWrite a debrief of this run for the player. Explicitly name one clear strong move and one clear blunder in their choices, using numbers from the run. Explain the mechanism behind the biggest loss. Give one historical comparison tagged [Known], [Debated] or [Unknown], and one modern parallel. If the player wrote a self-critique, say first whether it found the real biggest mistake. End with one thing to try next attempt. No moral verdict on the historical state. Plain text with short labeled paragraphs (Strong move:, Blunder:, Mechanism:, Then:, Now:, Next time:). Under 230 words.\n\nRun:\n${JSON.stringify(run, null, 1)}`, $('#deb-out'), $('#btn-deb'));
  });
  bindVoice('speechtext', spec.audience, () => lawLines(id, S.law), () => S.sealed);
  show(canGo(S.stage) ? S.stage : 'brief', false);
}
function lawLines(id, law) { const sp = getSpec(id); if (!sp) return ''; const C = sp.clauses; return Object.keys(C).filter(k => law && law[k]).map(k => `${C[k].label}: ${C[k].opts[law[k]].label}`).join('\n'); }
function drawKhipu(svg, cords) {
  const two = cords.some(c => c.vals.length > 1), foot = two ? 56 : 40, w = svg.clientWidth || 600, h = 252 + foot, top = 26, levels = [62, 114, 166, 218];
  svg.style.height = h + 'px';
  const n = cords.length, gap = Math.min(150, (w - 40) / Math.max(1, n)), x0 = Math.max(30, (w - gap * (n - 1)) / 2);
  let out = `<line x1="10" y1="${top}" x2="${w - 10}" y2="${top}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>`;
  cords.forEach((c, i) => {
    const xc = x0 + i * gap;
    c.vals.forEach((v, j) => {
      const x = xc + (c.vals.length > 1 ? (j ? 10 : -10) : 0);
      out += `<path d="M${x} ${top} C${x - 3} ${top + 60} ${x + 3} ${top + 140} ${x} ${h - foot}" stroke="${c.cols[j]}" stroke-width="3" fill="none"/>`;
      [Math.floor(v / 10000), Math.floor(v / 1000) % 10, Math.floor(v / 100) % 10, Math.floor(v / 10) % 10].forEach((d, L) => { for (let k = 0; k < d; k++) out += `<circle cx="${x}" cy="${levels[L] - 18 + k * 4.6}" r="2.6" fill="var(--ink)"/>`; });
    });
    out += `<text x="${xc}" y="${h - foot + 17}" text-anchor="middle" font-size="13" fill="var(--mute)">${esc(c.label)}</text>` + c.vals.map((v, j) => `<text x="${xc}" y="${h - foot + 33 + j * 16}" text-anchor="middle" font-size="13" font-weight="700" fill="${c.cols[j]}">${fmt(v)}</text>`).join('');
  });
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = out;
}

// ---------- COMPARE ----------
function vCompare() {
  const a = latestRun('inca'), b = latestRun('qin'), CI = CASES.inca.clauses, CQ = CASES.qin.clauses;
  const cross = (run, from, to) => run ? engFor(to).simulate({ law: run.law, clarity: Math.min(0.4, run.flags * 0.06), speechBonus: run.sscore, rains: run.rains || 'lend' }) : null;
  const ai = cross(a, 'inca', 'qin'), bq = cross(b, 'qin', 'inca');
  const col = (run, id) => run ? `<p><b>${fmt(run.tru)}</b> ${CASES[id].unit}, ${run.held ? 'held' : 'short'}. Trust ${run.L}.</p><ul class="lawl">${K.map(k => `<li><span class="small">${esc(CASES[id].clauses[k].label)}</span>${esc(CASES[id].clauses[k].opts[run.law[k]].short)}</li>`).join('')}</ul>` : `<p>Not played yet.</p><a class="btn" href="#case-${id}">Play ${esc(CASES[id].title)}</a>`;
  const diffs = [['Starting trust', CASES.inca.baseTrust, CASES.qin.baseTrust], ['Trust cost of the harshest penalty', CI.penalty.opts.death.L, CQ.penalty.opts.death.L], ['Deterrence of group liability', CI.penalty.opts.collective.P, CQ.penalty.opts.collective.P], ['Trust cost of outside inspectors', CI.enforcer.opts.outsiders.L, CQ.enforcer.opts.outsiders.L], ['Trust gained by the local allowance', CI.allowance.opts.feast.L, CQ.allowance.opts.feast.L]];
  return { html: `<section class="band"><div class="wrap">
    <h1>Same problem, two empires</h1>
    <p>Tawantinsuyu and Qin both had to keep officials from draining state stores. They lived 1,700 years and an ocean apart, with different tools, beliefs and laws. Play both, then see which of your choices travel.</p>
    <div class="grid2 cmp"><article><h2>Tawantinsuyu, 1526</h2>${col(a, 'inca')}</article><article><h2>Qin, 220 BCE</h2>${col(b, 'qin')}</article></div>
    ${a || b ? `<h2>Your law in the other society</h2><p>The engine runs your exact clauses, speech score and late-year choice in the other case.</p><div class="bars">${[a && ['Your Tawantinsuyu law, run in Qin', ai.tru, ai.held, a.tru], b && ['Your Qin law, run in Tawantinsuyu', bq.tru, bq.held, b.tru]].filter(Boolean).map(([n, v, h, home]) => `<div class="brow"><div class="lab"><b>${n}</b><br><span class="small">${h ? 'Holds' : 'Falls short'}. At home it made ${fmt(home)}.</span></div><div class="btrack"><div class="bfill" style="width:${clamp((v - 6500) / 3800 * 100, 4, 100)}%">${fmt(v)}</div><div class="tline" style="left:${(9000 - 6500) / 3800 * 100}%"></div></div></div>`).join('')}</div>` : ''}
    <h2>Where the model says the societies differ</h2>
    <p class="small">${tag('debated')}These numbers are the model's reading of each society, and they are arguable. Dispute them on the Build page.</p>
    <div class="scroll"><table><thead><tr><th>Model setting</th><th>Tawantinsuyu</th><th>Qin</th></tr></thead><tbody>${diffs.map(([n, x, y]) => `<tr><td>${n}</td><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table></div>
    <p>Why: in Qin, harsh statutes and group liability were already the norm, so they cost less trust and group liability bites harder. In Tawantinsuyu, reciprocity and feasts carried legitimacy, so meeting local duties buys more trust than fear does.</p>
    <h2>What each state actually did</h2>
    <div class="grid2"><ul class="fog">${CASES.inca.history.map(([t, x]) => `<li>${tag(t)}${esc(x)}</li>`).join('')}</ul><ul class="fog">${CASES.qin.history.map(([t, x]) => `<li>${tag(t)}${esc(x)}</li>`).join('')}</ul></div>
  </div></section>` };
}

// ---------- LAB ----------
function vLab() {
  const sel = DATA.LAB.find(x => x.id === P.labSel) || DATA.LAB[0], st = P.labs[sel.id], val = { have: 1, partial: 0.5, missing: 0 };
  const feas = Math.round(sel.pre.reduce((s, p) => s + val[p[0]], 0) / sel.pre.length * 100);
  const word = feas >= 75 ? 'Within reach' : feas >= 50 ? 'Hard' : feas >= 25 ? 'Very hard' : 'Out of reach';
  const draft = P.labDraft || {};
  const path = st && sel.paths.find(p => p.id === st.path);
  return { html: `<section class="eraband" style="background:#a3162e"><div class="wrap"><p class="eyebrow">Feasibility lab. Tawantinsuyu, 1526.</p><h1>You know modern ideas. The era decides what you can build.</h1><p class="lede">Pick an idea, read what the Andes of 1526 has and lacks, choose how to carry it out, and predict how far it spreads before you see the model's estimate.</p></div></section>
  <section class="band"><div class="wrap labgrid">
    <nav class="ideas" aria-label="Ideas">${DATA.LAB.map(x => `<button data-idea="${x.id}" aria-pressed="${x.id === sel.id}"><b>${esc(x.name)}</b><span>${P.labs[x.id] ? 'Tried' : esc(x.idea)}</span></button>`).join('')}</nav>
    <div>
      <h2>${esc(sel.name)}</h2><p>${esc(sel.idea)} What does it take here?</p>
      <div class="feas"><div class="fnum">${feas}</div><div><b>${word}</b><br><span class="small">Share of prerequisites the era already has. Have counts 1, partial counts half.</span></div></div>
      <ul class="pre">${sel.pre.map(([s, n, d, t]) => `<li class="p-${s}"><b>${n}</b><span class="pst">${s === 'have' ? 'Have' : s === 'partial' ? 'Partial' : 'Missing'}</span><p>${tag(t)}${esc(d)}</p></li>`).join('')}</ul>
      ${path ? `<div class="panel"><h3>You chose: ${esc(path.label)}</h3><div class="figs"><div><b>${path.adoption}%</b><span>Model adoption estimate</span></div><div><b>${st.pred}%</b><span>Your prediction</span></div><div><b>${path.years < 1 ? 'Under a year' : path.years + ' yr'}</b><span>Until results</span></div><div><b>${path.risk}</b><span>Risk</span></div></div><p>${esc(path.result)}</p><p class="small">You were off by ${Math.abs(st.pred - path.adoption)} points. ${Math.abs(st.pred - path.adoption) <= 10 ? 'Good read.' : st.pred > path.adoption ? 'You expected more than the era gives.' : 'The era gives more than you expected.'}</p><p>${tag('known')}${esc(sel.fact)}</p><p class="small">Adoption, years and risk are model estimates for teaching, not measurements.</p><div class="next"><button class="btn ghost" id="labreset">Try another path</button></div></div>`
      : `<h3>How will you carry it out?</h3><div class="choices">${sel.paths.map(p => `<label class="opt"><input type="radio" name="path" value="${p.id}" ${draft.path === p.id ? 'checked' : ''}><span>${esc(p.label)}</span></label>`).join('')}</div>
        <label for="labpred" style="display:block;margin-top:14px"><b>Predict: what share of the people it targets will adopt it within five years?</b></label>
        <div class="range"><input type="range" id="labpred" min="0" max="100" step="5" value="${draft.pred ?? 50}"><output id="labpred-out">${draft.pred ?? 50}%</output></div>
        <label for="labwhy"><b>Why this path?</b> <span class="small">One line. It is saved with your result.</span></label><input type="text" id="labwhy" value="${esc(draft.why || '')}">
        <div class="next"><button class="btn" id="labgo" ${draft.path ? '' : 'disabled'}>Commit and see the estimate</button></div>`}
      <div class="ai" data-ai hidden><h3 style="margin-top:28px">Your own idea</h3><p class="small">Describe a modern idea. Claude writes a feasibility report against the standards of 1526, with its claims tagged. The lab's numbers above come from the model, not from Claude.</p>
        <textarea id="ownidea" rows="3" placeholder="A postal service that carries written letters on the royal road"></textarea>
        <div class="next"><button class="btn ghost" id="btn-feas">Ask Claude for a feasibility report</button></div><div class="aiout" id="feas-out" aria-live="polite"></div></div>
    </div></div></section>`, bind: () => {
    $$('[data-idea]').forEach(b => b.addEventListener('click', () => { P.labSel = b.dataset.idea; P.labDraft = {}; save(); render(false); }));
    const go = $('#labgo');
    if (go) {
      $$('input[name=path]').forEach(i => i.addEventListener('change', () => { P.labDraft = { ...(P.labDraft || {}), path: i.value }; go.disabled = false; save(); }));
      $('#labpred').addEventListener('input', e => { $('#labpred-out').textContent = e.target.value + '%'; P.labDraft = { ...(P.labDraft || {}), pred: +e.target.value }; save(); });
      $('#labwhy').addEventListener('input', e => { P.labDraft = { ...(P.labDraft || {}), why: e.target.value.slice(0, 200) }; save(); });
      go.addEventListener('click', () => { const d = P.labDraft || {}; if (!d.path) return; P.labs[sel.id] = { path: d.path, pred: d.pred ?? 50, why: d.why || '', at: Date.now() }; P.labDraft = {}; save(); render(false); });
    }
    const rs = $('#labreset'); if (rs) rs.addEventListener('click', () => { delete P.labs[sel.id]; save(); render(false); });
    $('#btn-feas').addEventListener('click', () => { const q = $('#ownidea').value.trim(); if (!q) return; const e = ERA.tawantinsuyu; ask(`You write feasibility reports inside a history simulation. Era: Tawantinsuyu (the Inca empire), about 1526. Standards of the time:\n${Object.entries(e.standards).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nThe player has modern knowledge but must build everything with what this era has. Their idea: """${q.slice(0, 1500)}"""\n\nWrite: Feasibility, a number from 0 to 100 with one line why. Prerequisites, each marked Have, Partial or Missing, with a [Known], [Debated] or [Unknown] tag on historical claims. Who would resist and why. Three first steps that the era could actually take. Possible results, one good and one bad. Two sources a player could read. No moral verdict on the era. Plain text, under 260 words.`, $('#feas-out'), $('#btn-feas')); });
  } };
}

// ---------- SPEECH STUDIO ----------
function audById(id) {
  const a = DATA.AUDIENCES.find(x => x.id === id) || DATA.AUDIENCES[4];
  const base = a.id === 'inca-council' ? CASES.inca.audience : a.id === 'qin-office' ? CASES.qin.audience : a;
  const words = a.minutes * 130;
  return { ...base, ...a, cares: base.cares, minWords: Math.round(words * 0.35), maxWords: words };
}
function vSpeech() {
  const aud = audById(P.studio.aud);
  const hist = P.speeches.slice(-8).reverse();
  return { html: `<section class="band"><div class="wrap">
    <h1>Speech studio</h1><p>Practice the same skill for a council of 1526 or your own city hall. Pick an audience, write for what they care about, and watch the rubric. </p>
    <div class="chips" role="group" aria-label="Audience">${DATA.AUDIENCES.map(a => `<button class="chipb" data-aud="${a.id}" aria-pressed="${a.id === aud.id}">${esc(a.name)}</button>`).join('')}</div>
    <div class="grid2">
      <div>
        <h2>${esc(aud.name)}</h2><p>${esc(aud.who)}</p><p class="small">About ${aud.minutes} minutes, so at most ${aud.maxWords} words at a speaking pace of 130 words a minute.</p>
        <ul class="aud">${aud.cares.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
        <label for="stext"><b>Your speech</b></label><textarea id="stext" rows="12">${esc(P.studio.text)}</textarea><p class="small" id="swords"></p>${voiceRow("stext")}
        <div class="next"><button class="btn" id="ssave">Save this attempt</button><span class="small" id="ssave-msg"></span></div>
        <div class="ai" data-ai hidden><button class="btn ghost" id="btn-scoach">Ask Claude to coach this speech</button><div class="aiout" id="scoach-out" aria-live="polite"></div></div>
      </div>
      <div>
        <div class="scorerow"><div><div class="score" id="sscore">0</div><div class="small">of 10, audience fit</div></div><ul class="rubric" id="srubric"></ul></div>
        <h3 style="margin-top:20px">Your attempts</h3>
        ${hist.length ? `<ul class="hist">${hist.map(s => `<li><b>${s.score}/10</b> ${esc(audById(s.aud).name)}, ${s.words} words <span class="small">${new Date(s.at).toLocaleDateString()}</span></li>`).join('')}</ul>` : '<p class="small">Saved attempts appear here so you can see your persuasion score move.</p>'}
      </div>
    </div></div></section>`, bind: () => {
    const upd = () => { const r = ENGINE.rubric(P.studio.text, aud); $('#sscore').textContent = r.score; $('#swords').textContent = `${r.words} words, about ${Math.max(0, Math.round(r.words / 130 * 60))} seconds aloud${r.words > aud.maxWords ? '. Over the time limit.' : ''}`; $('#srubric').innerHTML = r.parts.map(p => `<li class="${p.ok ? '' : 'no'}"><b>${p.pts}/${p.max}</b><span>${esc(p.label)}</span></li>`).join(''); return r; };
    upd(); bindVoice('stext', aud, () => '', () => false);
    $$('[data-aud]').forEach(b => b.addEventListener('click', () => { P.studio.aud = b.dataset.aud; save(); render(false); }));
    $('#stext').addEventListener('input', e => { P.studio.text = e.target.value; upd(); save(); });
    $('#ssave').addEventListener('click', () => { const r = upd(); if (r.words < 10) { $('#ssave-msg').textContent = 'Write a little more first.'; return; } P.speeches.push({ aud: aud.id, score: r.score, words: r.words, at: Date.now() }); if (P.speeches.length > 80) P.speeches = P.speeches.slice(-80); save(); render(false); });
    $('#btn-scoach').addEventListener('click', () => ask(`You coach speeches inside a simulation learning platform. Audience: ${aud.name}. ${aud.who} They care about: ${aud.cares.join('; ')}. Time limit about ${aud.minutes} minutes.${aud.era !== 'now' ? ' Judge it by the standards of that era, without moral verdicts on it.' : ''} Give: an audience fit rating from 0 to 10 with one line why; the line that works best and why (quote under 10 words); the line most likely to backfire and why; and one question to sharpen it. Never write replacement sentences longer than 8 words. Plain text, under 160 words.\n\nSpeech:\n"""${P.studio.text.slice(0, 4000)}"""`, $('#scoach-out'), $('#btn-scoach')));
  } };
}

// ---------- YOU ----------
function revealed() {
  const out = DATA.AXES.map(() => []);
  const byCase = ['inca', 'qin'].map(latestRun).filter(Boolean);
  byCase.forEach(r => {
    const L = r.law, C = CASES[r.case].clauses;
    out[0].push(C.enforcer.opts[L.enforcer].local ? 20 : L.enforcer === 'governor' ? 65 : 90);
    out[1].push({ feast: 75, none: 50, spoilage: 45 }[L.allowance]); if (r.rains) out[1].push({ give: 90, lend: 65, refuse: 20 }[r.rains]);
    out[2].push({ standard: 85, baskets: 50, rows: 40 }[L.measure], { triple: 90, dual: 75, single: 40 }[L.records], r.flags <= 1 ? 85 : 45);
    out[3].push({ graduated: 25, collective: 60, death: 95 }[L.penalty], clamp(100 - r.sscore * 8, 0, 100));
    out[4].push(r.amended ? 70 : 35);
  });
  const rr = latestRun('rome'); if (rr && rr.law && rr.law.limit) { const L = rr.law, D = obj(rr.decisions); out[0].push({ senate: 40, direct: 65, justitium: 80 }[L.route], L.commission === 'family' ? 80 : L.commission === 'senate' ? 60 : 30); out[1].push({ l300: 90, l500: 75, l1000: 60 }[L.limit], L.comp === 'cash' ? 40 : 55); out[2].push({ inalienable: 75, sellable: 30, lease: 60 }[L.plots]); out[3].push(D.veto === 'depose' || D.funds === 'bequest' ? 85 : D.veto === 'negotiate' ? 20 : 40, clamp(100 - rr.sscore * 8, 0, 100)); out[4].push(D.veto === 'depose' || L.route === 'justitium' ? 85 : L.route === 'senate' ? 25 : 50); }
  Object.entries(P.labs).forEach(([id, l]) => { const p = (DATA.LAB.find(x => x.id === id) || { paths: [] }).paths.find(x => x.id === l.path); if (p) out[4].push(p.pace); });
  return out.map(a => a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : null);
}
function nearest(v) {
  const d = DATA.ARCHETYPES.map(a => ({ a, d: Math.sqrt(a.v.reduce((s, x, i) => s + (x - v[i]) ** 2, 0)) })).sort((x, y) => x.d - y.d).slice(0, 3);
  const w = d.map(x => 1 / (x.d + 8) ** 2), tot = w.reduce((s, x) => s + x, 0);
  return d.map((x, i) => ({ ...x, share: Math.round(w[i] / tot * 100) }));
}
function vYou() {
  const I = P.ideology, rv = revealed(), hasRv = rv.some(x => x != null), mix = nearest(I.vals);
  const counts = { runs: P.runs.length, labs: Object.keys(P.labs).length, speeches: P.speeches.length };
  return { html: `<section class="band"><div class="wrap">
    ${profileCard()}
    <h1 style="margin-top:26px">Your views</h1><p>State your own bias. The platform does not grade your views. It shows which traditions you are merging, then holds a mirror up to what you actually chose under pressure.</p>
    <div class="grid2">
      <div>
        <h2>Your stated view</h2>
        ${DATA.AXES.map((a, i) => `<div class="axis"><label for="ax-${a.id}"><b>${a.q}</b></label><input type="range" id="ax-${a.id}" data-ax="${i}" min="0" max="100" step="5" value="${I.vals[i]}"><div class="axl"><span>${a.lo}</span><span>${a.hi}</span></div></div>`).join('')}
        <label for="iname"><b>Name your view</b></label><input type="text" id="iname" maxlength="60" value="${esc(I.name)}" placeholder="Reciprocal republic">
        <label for="icredo" style="display:block;margin-top:12px"><b>Your credo in a few lines</b></label><textarea id="icredo" rows="3" maxlength="600" placeholder="What you believe government is for">${esc(I.credo)}</textarea>
        <div class="next"><button class="btn" id="iset">${I.set ? 'Update my stated view' : 'Save my stated view'}</button><span class="small" id="iset-msg">${I.set ? 'Saved.' : ''}</span></div>
      </div>
      <div>
        <h2>Traditions you merge</h2>
        <div id="mix">${mixHtml(mix)}</div>
        <p class="small">${tag('debated')}Where each tradition sits is the platform's rough judgment and a stated bias. Real traditions are wider than one point.</p>
        <h2 style="margin-top:24px">The mirror</h2>
        ${hasRv ? `<p class="small">Blue is what you said. Gold is what your choices in cases and labs imply.</p><div class="mirror">${DATA.AXES.map((a, i) => `<div class="mrow"><span class="mlab">${a.q}</span><div class="mtrack"><span class="mdot s" style="left:${I.vals[i]}%" title="Stated ${I.vals[i]}"></span>${rv[i] != null ? `<span class="mdot r" style="left:${rv[i]}%" title="Revealed ${rv[i]}"></span>` : ''}</div><div class="axl"><span>${a.lo}</span><span>${a.hi}</span></div>${rv[i] != null && Math.abs(rv[i] - I.vals[i]) >= 25 ? `<p class="small gapn">A gap of ${Math.abs(rv[i] - I.vals[i])} points. Under pressure you leaned ${rv[i] > I.vals[i] ? a.hi.toLowerCase() : a.lo.toLowerCase()}.</p>` : ''}</div>`).join('')}</div>` : '<p>Play a case or try a lab and your choices will show here against what you stated. Most people find at least one gap.</p>'}
      </div>
    </div></div></section>
    <section class="band soft"><div class="wrap"><h2>Skills</h2>${skillBars(skills())}<p class="small">${counts.runs} case runs, ${counts.labs} lab tries, ${counts.speeches} saved speeches.</p></div></section>
    <section class="band"><div class="wrap"><h2>Your history</h2>
      ${P.runs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Case</th><th>Result</th><th>Trust</th><th>Brier</th><th>Exploited by</th></tr></thead><tbody>${P.runs.slice(-12).reverse().map(r => `<tr><td>${esc((getSpec(r.case) || { title: 'A removed scenario' }).title)}</td><td>${fmt(r.tru)} ${r.held ? 'held' : 'short'}</td><td>${r.L}</td><td>${(+r.brier).toFixed(2)}</td><td>${r.exploits.length ? r.exploits.map(x => esc(((getSpec(r.case) || {}).exploits || {})[x]?.name || x)).join(', ') : 'Nobody'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small">No runs yet.</p>'}
      <p class="small" style="margin-top:18px">Export, erase or delete your data in <a href="#settings">Settings</a>.</p>
    </div></section>`, bind: () => {
    $$('[data-ax]').forEach(r => r.addEventListener('input', () => { I.vals[+r.dataset.ax] = +r.value; $('#mix').innerHTML = mixHtml(nearest(I.vals)); save(); }));
    $('#iname').addEventListener('input', e => { I.name = e.target.value; save(); });
    $('#icredo').addEventListener('input', e => { I.credo = e.target.value; save(); });
    $('#iset').addEventListener('click', () => { I.set = true; save(); render(false); });
  } };
}
function mixHtml(mix) {
  return `<ol class="mixl">${mix.map(m => `<li><div class="mixb"><span style="width:${m.share}%"></span></div><b>${m.share}% ${esc(m.a.name)}</b><span class="small">${esc(m.a.note)}</span></li>`).join('')}</ol>`;
}

// ---------- LEARN ----------
function vLearn() {
  return { html: `<section class="band"><div class="wrap">
    <h1>Learn</h1><p>Ten ways people have been taught to think, each with its bias stated. Then the modern processes your choices in history line up with, so the skill carries into your own life.</p>
    <p class="secnav"><a href="#trad">Teaching traditions</a> <a href="#procs">Then and now</a></p>
    <h2 id="trad">Teaching traditions</h2>
    <div class="grid trad">${DATA.TRADITIONS.map(t => `<article class="tcard"><h3>${esc(t.name)}</h3><p class="small">${esc(t.origin)}</p><p>${esc(t.method)}</p><p><b>Here:</b> ${esc(t.use)}</p><p class="small"><b>Stated bias:</b> ${esc(t.bias)}</p><button class="btn ${P.lens === t.id ? '' : 'ghost'}" data-uselens="${t.id}">${P.lens === t.id ? 'Your advisor lens' : 'Use as advisor lens'}</button></article>`).join('')}</div>
    <h2 id="procs" style="margin-top:36px">Then and now</h2>
    <div class="grid procs">${DATA.PROCESSES.map(p => `<article class="pcard"><h3>${esc(p.name)}</h3><ol>${p.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p><b>The link:</b> ${esc(p.lesson)}</p><p class="small">Skill: ${esc(p.skill)}. Practiced in ${p.links.map(l => ERA[l] ? `<a href="#era-${l}">${esc(ERA[l].name)}</a>` : `<a href="#case-${l}">${esc(CASES[l].title)}</a>`).join(', ')}.</p><div class="ai" data-ai hidden><button class="btn ghost" data-explain="${p.id}">Ask how this works where I live</button><div class="aiout" id="ex-${p.id}" aria-live="polite"></div></div></article>`).join('')}</div>
  </div></section>`, bind: () => {
    $$('[data-uselens]').forEach(b => b.addEventListener('click', () => { P.lens = b.dataset.uselens; lensUI(); save(); render(false); }));
    $$('[data-explain]').forEach(b => b.addEventListener('click', () => { const p = PROC[b.dataset.explain]; ask(`Explain "${p.name}" for a learner on a simulation platform. Steps as usually described: ${p.steps.join('; ')}. Ask the reader one question first: where they live (country, state or city), then give the general process and note which parts usually differ by place. Do not guess their location. Plain text, under 180 words, and end with one way they could watch this process happen in person.`, $('#ex-' + p.id), b); }));
  } };
}

// ---------- TEACH ----------
function vTeach() {
  const wk = weeklyKey(), w = getSpec(wk);
  const plan = [['5 minutes', 'Set the scene', 'Read the situation aloud. Ask the room who they expect to cause trouble, and write the answers on the board.'], ['12 minutes', 'Draft in pairs', 'Each pair picks its clauses and writes the law in its own words. The gap check on the page will push back on vague wording.'], ['8 minutes', 'Give the speech', 'Two pairs speak. The class plays the audience and has to ask about something the speech left out.'], ['3 minutes', 'Predict', 'Every pair seals its law and writes down how sure it is before anyone presses go.'], ['12 minutes', 'Play the year', 'Run it together, one season at a time. Stop at each decision and vote.'], ['10 minutes', 'Argue the debrief', 'Whose law held, and what did it cost? Then read what history did, and mark which claims are known and which are debated.']];
  return { html: `<section class="band"><div class="wrap">
    <h1>Run it with a class</h1><p>Every pair gets the same year and the same luck. When two laws end differently, the difference is the law, and that is the argument you want them to have. It fits one 50 minute period and needs one screen per pair.</p>
    <ol class="plan-l">${plan.map(([m, t, d]) => `<li><span>${m}</span><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ol>
    <h2>Before the bell</h2>
    <ul class="links"><li>Play the case once yourself. It takes about 25 minutes.</li><li>Students can play as guests. Only posting needs an account.</li><li>Cases can put you inside cruel moments to understand them. Read the brief first and decide what your class is ready for.</li><li>No screens? Copy the scenario and print it. The text is free to share with credit.</li></ul>
    <div class="next"><a class="btn" href="#case-${wk}">Open ${esc(w.title)}</a>${copyRow(wk)}</div>
  </div></section>` };
}

// ---------- BUILD ----------
const HIST = {};
function histFor(id) {
  if (HIST[id]) return HIST[id];
  const E = engFor(id), C = getSpec(id).clauses, keys = k => Object.keys(C[k].opts), b = {};
  let n = 0, held = 0;
  for (const m of keys('measure')) for (const r of keys('records')) for (const e of keys('enforcer')) for (const f of keys('freq')) for (const p of keys('penalty')) for (const a of keys('allowance')) {
    const x = E.simulate({ law: { measure: m, records: r, enforcer: e, freq: f, penalty: p, allowance: a }, clarity: 0.1, speechBonus: 6 }); n++; if (x.held) held++;
    const k = Math.floor(x.tru / 250) * 250; b[k] = (b[k] || 0) + 1;
  }
  return (HIST[id] = { n, held, b });
}
function vBuild() {
  const steps = [['Research the era', 'Read the archaeology, the chronicles and the modern scholarship. Write the standards of the time.'], ['Tag every fact', 'Known, Debated, Unknown or Invented. Inventions are allowed when they are labeled.'], ['Map the pressures', 'Give each official a duty that pulls against the law: a feast, a debt, a village to protect.'], ['Write clauses with costs', 'Every protection costs labor or trust, so no law is free.'], ['Tune the difficulty', 'Run every possible law. Aim for roughly one in five to one in three holding the reserve.'], ['Playtest and publish', 'Watch real players, then release it as the weekly shared case.']];
  return { html: `<section class="band"><div class="wrap">
    <h1>How a case is built</h1><p>The simulation shows its work. Every number below drives the engine, and every one can be argued with.</p>
    <ol class="pipe">${steps.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
    ${['inca', 'qin'].map(id => { const s = CASES[id], C = s.clauses, h = histFor(id), keys = Object.keys(h.b).map(Number).sort((a, b) => a - b), max = Math.max(...Object.values(h.b));
      return `<h2 style="margin-top:32px">${esc(s.title)}</h2>
      <p>Of all ${h.n} possible laws, <b>${h.held}</b> hold the reserve (${Math.round(h.held / h.n * 100)}%), with an average speech and a loan at year end.</p>
      <div class="histo" role="img" aria-label="How many of the possible laws end at each stock level">${keys.map(k => `<div class="hb${k + 250 > s.target ? ' ok' : ''}" style="height:${Math.max(3, h.b[k] / max * 100)}%" title="${fmt(k)} to ${fmt(k + 249)}: ${h.b[k]} laws"></div>`).join('')}</div>
      <div class="hax"><span>${fmt(keys[0])}</span><span>Blue bars reach the ${fmt(s.target)} target</span><span>${fmt(keys[keys.length - 1] + 249)}</span></div>
      <div class="scroll"><table><thead><tr><th>Clause option</th><th>Labor</th><th>Trust</th><th>What it changes in the engine</th></tr></thead><tbody>${K.map(k => Object.entries(C[k].opts).map(([oid, o]) => `<tr><td>${esc(o.label)}</td><td>${o.cost ?? 0}</td><td>${o.L ?? 0}</td><td class="small">${[o.M != null ? `measure precision ${o.M}` : '', o.shrink ? `loads shrink ${Math.round(o.shrink * 100)}%` : '', o.R != null ? `record strength ${o.R}` : '', o.census ? `census check ${o.census}` : '', o.E != null ? `inspector independence ${o.E}${o.local ? ', covers kin' : ''}` : '', o.I != null ? `inspection chance ${o.I}` : '', o.P != null ? `penalty weight ${o.P}` : '', o.Ef != null && o.Ef < 1 ? `reporting falls to ${o.Ef}` : '', o.hideRot ? 'losses hidden' : '', o.need != null && o.need < 1 ? `official need ×${o.need}` : '', o.loads ? `costs ${o.loads} ${s.unit}` : '', o.pad ? `${Math.round(o.pad * 100)}% written off a season` : ''].filter(Boolean).join(', ')}</td></tr>`).join('')).join('')}</tbody></table></div>`; }).join('')}
    <div class="next"><button class="btn ghost" id="copyspec">Copy the Storehouse case spec</button><span class="small" id="copy-msg"></span></div>
  </div></section>`, bind: () => {
    $('#copyspec').addEventListener('click', async () => { const s = CASES.inca; const spec = JSON.stringify({ id: s.id, seed: s.seed, target: s.target, start: s.start, harvest: s.harvest, seasons: s.seasons, clauses: s.clauses, people: s.people, fog: s.fog }, null, 1); try { await navigator.clipboard.writeText(spec); $('#copy-msg').textContent = 'Copied.'; } catch (e) { $('#copy-msg').textContent = 'Copy was blocked by the browser.'; } });
  } };
}

// ---------- CLAUDE ----------
const AI = { s: null, state: 'wait' };
function ctx(id) {
  const s = getSpec(id);
  return `Setting: a history simulation. Case "${s.title}", ${s.place}, ${s.year}. The player is a ${s.role}. ${s.situation} Officials: ${s.people.map(p => `${p.name}, ${p.role}: ${p.note}`).join(' ')} The place, officials and numbers are invented. A deterministic engine decides outcomes; you never do. Tag historical claims [Known], [Debated] or [Unknown]. Teach from the past without moral verdicts on it.`;
}
const aiOn = () => AI.state === 'on' && P.account.ai !== false;
function aiUI() {
  const on = aiOn();
  $$('[data-ai]').forEach(el => { el.hidden = !on; });
  $('#askf').hidden = !on; $('#adv-wait').hidden = AI.state !== 'wait'; $('#adv-off').hidden = on || AI.state === 'wait';
  $('#adv-off').textContent = AI.state === 'on' ? 'You turned Claude coaching off in Settings. The engine works the same without it.' : 'The advisor is offline right now. Everything else still works.';
}
async function ask(prompt, el, btn, o = {}) {
  if (!AI.s || !aiOn()) return;
  btn.disabled = true; el.textContent = 'Thinking...';
  try {
    const r = await AI.s(prompt, { onText: ({ text }) => { el.textContent = text; }, ...(o.web && AI.web ? { webSearch: true } : {}) }); el.textContent = r.text;
    const src = arr(r.sources).filter(x => x && /^https?:\/\//.test(x.url)).slice(0, 8);
    if (src.length) { const u = document.createElement('ul'); u.className = 'srcs'; src.forEach(x => { const li = document.createElement('li'), a = document.createElement('a'); a.href = x.url; a.textContent = x.title || x.url; li.append(a); u.append(li); }); el.append(u); }
  }
  catch (e) {
    if (e && e.code === 'not_granted') { AI.state = 'off'; aiUI(); el.textContent = ''; }
    else el.textContent = e && e.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : 'Claude could not answer this time.';
  }
  btn.disabled = false;
}
// ---------- voice, room and files ----------
const CAP = { tts: null, dict: null, dl: null };
const voiceRow = ta => `<div class="voice" id="v-${ta}"><button class="btn ghost sm" data-v="dict" hidden>Speak it</button><button class="btn ghost sm" data-v="read" hidden>Read it back</button><button class="btn ghost sm" data-v="room" data-ai hidden>Face the room</button><span class="small" data-v="msg" aria-live="polite"></span></div><div data-v-room="${ta}"></div>`;
function capUI() { $$('[data-v=dict]').forEach(b => { b.hidden = !CAP.dict; }); $$('[data-v=read]').forEach(b => { b.hidden = !CAP.tts; }); $$('[data-dl]').forEach(b => { b.hidden = !CAP.dl; }); }
async function initCaps() {
  if (!window.claude || !window.claude.use) return;
  const get = async n => { try { return await window.claude.use(n); } catch (e) { return null; } };
  get('tts').then(x => { CAP.tts = x; capUI(); }); get('dictation').then(x => { CAP.dict = x; capUI(); if (x) { x.onFinal(({ text }) => VOICE.final && VOICE.final(text)); x.onPartial(({ text }) => VOICE.partial && VOICE.partial(text)); x.onState(({ state, reason }) => VOICE.state && VOICE.state(state, reason)); } }); get('downloads').then(x => { CAP.dl = x; capUI(); });
}
const VOICE = {}, ROOMV = ['rounded', 'airy', 'glassy'];
function bindVoice(taId, aud, lawText, locked) {
  const box = $('#v-' + taId), ta = $('#' + taId), room = $(`[data-v-room="${taId}"]`); if (!box) return;
  const btn = k => $(`[data-v=${k}]`, box), msg = t => { btn('msg').textContent = t; };
  let live = false, speaking = false; capUI();
  btn('dict').addEventListener('click', () => {
    if (locked()) { msg('This speech is sealed.'); return; }
    if (live) { CAP.dict.stop().catch(() => {}); return; }
    VOICE.final = t => { ta.value = (ta.value.trimEnd() + ' ' + t.trim()).trimStart(); ta.dispatchEvent(new Event('input', { bubbles: true })); msg('Listening'); };
    VOICE.partial = t => msg(t);
    VOICE.state = st => { live = st === 'listening'; const b = btn('dict'); if (!b.isConnected) return; b.textContent = live ? 'Stop' : 'Speak it'; b.setAttribute('aria-pressed', String(live)); if (!live) msg(''); };
    CAP.dict.start().catch(e => { msg(e && e.code === 'not_granted' ? 'The microphone is off for this page. Typing still works.' : 'Could not listen just now.'); if (e && e.code === 'not_granted') { CAP.dict = null; capUI(); } });
  });
  btn('read').addEventListener('click', async () => {
    const b = btn('read'); if (speaking) { CAP.tts.stop(); return; }
    const parts = ta.value.trim().match(/[\s\S]{1,1200}(?:[.!?]\s|$)|[\s\S]{1,1200}/g); if (!parts) { msg('Write something first.'); return; }
    speaking = true; b.textContent = 'Stop'; b.setAttribute('aria-pressed', 'true');
    try { await CAP.tts.speak(parts.map(text => ({ text, voice: 'buttery' }))); } catch (e) { if (e && e.code === 'not_granted') { CAP.tts = null; capUI(); } else if (e && e.code === 'rate_limited') msg('Too many readings. Try again shortly.'); }
    speaking = false; b.textContent = 'Read it back'; b.setAttribute('aria-pressed', 'false');
  });
  btn('room').addEventListener('click', async () => {
    if (!aiOn()) return; const text = ta.value.trim(); if (text.split(/\s+/).length < 15) { msg('Write a few sentences first, so the room has something to answer.'); return; }
    const b = btn('room'); b.disabled = true; msg('The room is murmuring...');
    try {
      const q = `A player just gave this speech inside a history simulation. Audience: ${aud.name}. ${aud.who} They care about: ${aud.cares.join('; ')}.${lawText() ? `\n\nThe law proposed:\n${lawText()}` : ''}\n\nSpeech:\n"""${text.slice(0, 4000)}"""\n\nReply as three different people in that audience, each with their own stake, interrupting or questioning the speaker. Each line must respond to something the speech said or left out. Stay in the period. Plain modern English, no dialect. At most 32 words each. Do not judge the society. Return only JSON: [{"who":"short description of the person","line":"what they say"}]`;
      let list; if (AI.s.json) list = await AI.s.json(q); else list = JSON.parse((await AI.s(q)).text.replace(/^[^[]*|[^\]]*$/g, ''));
      list = arr(list).filter(x => x && x.line).slice(0, 3).map(x => ({ who: String(x.who || 'A voice').slice(0, 80), line: String(x.line).slice(0, 400) }));
      if (!list.length) throw new Error('empty'); msg('');
      room.innerHTML = `<ul class="room">${list.map((x, i) => `<li data-l="${i}"><b>${esc(x.who)}</b>${esc(x.line)}</li>`).join('')}</ul><div class="voice">${CAP.tts ? '<button class="btn ghost sm" data-hear>Hear them</button>' : ''}</div><label for="${taId}-ans"><b>Answer them</b></label><textarea id="${taId}-ans" rows="3" maxlength="1200" placeholder="You have one breath before the vote"></textarea><div class="next"><button class="btn ghost" data-ans>See if that worked</button></div><div class="aiout" aria-live="polite"></div>`;
      const h = $('[data-hear]', room); if (h) h.addEventListener('click', async () => { h.disabled = true; const off = CAP.tts.onLine ? CAP.tts.onLine(({ id }) => $$('.room li', room).forEach(li => li.classList.toggle('on', li.dataset.l === String(id)))) : null; try { await CAP.tts.speak(list.map((x, i) => ({ text: x.line, voice: ROOMV[i], id: String(i) }))); } catch (e) {} if (typeof off === 'function') off(); $$('.room li', room).forEach(li => li.classList.remove('on')); h.disabled = false; });
      const an = $('[data-ans]', room); an.addEventListener('click', () => { const a = $('textarea', room).value.trim(); if (!a) return; ask(`In a history simulation, three people in this audience challenged a speaker. Audience: ${aud.name}. ${aud.who}\n\n${list.map(x => `${x.who}: ${x.line}`).join('\n')}\n\nThe speaker answered:\n"""${a}"""\n\nFor each person say in one line whether the answer moved them and why, in their terms. Then name the one point that was dodged, if any, and ask one question that would sharpen the answer. If the speaker defended everything when conceding a small point would have been stronger, say so. Do not write a better answer. Plain text, under 130 words.`, $('.aiout', room), an); });
    } catch (e) { if (e && e.code === 'not_granted') { AI.state = 'off'; aiUI(); } msg(e && e.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : 'The room could not answer this time.'); }
    b.disabled = false;
  });
}
async function saveFile(filename, data, msg) { try { await CAP.dl.save({ filename, data }); msg.textContent = 'Saved.'; } catch (e) { msg.textContent = 'Not saved.'; } }
function pictureCanvas(id) {
  const r = latestRun(id), sp = getSpec(id), c = document.createElement('canvas'), W = 1080, H = 1350; c.width = W; c.height = H;
  const x = c.getContext('2d'), F = (w, z) => { x.font = `${w} ${z}px Jost, "Century Gothic", sans-serif`; };
  x.fillStyle = '#e2b13c'; x.fillRect(0, 0, W, H); x.fillStyle = '#38220f'; x.fillRect(0, 916, W, 8); x.fillStyle = '#7a5233'; x.fillRect(0, 924, W, 24); x.fillStyle = '#1b1a17'; x.fillRect(0, 948, W, H - 948);
  const wrap = (t, w) => { const out = []; let l = ''; t.split(' ').forEach(k => { const n = l ? l + ' ' + k : k; if (x.measureText(n).width > w && l) { out.push(l); l = k; } else l = n; }); out.push(l); return out; };
  x.fillStyle = '#1b1a17'; F(600, 76); let y = 116; wrap(sp.title, W - 128).slice(0, 2).forEach(l => { x.fillText(l, 64, y); y += 78; }); F(400, 34); x.fillText(`${sp.place}, ${sp.year}`, 64, y - 18);
  const o = document.createElement('canvas'); RECORDS.draw(o, recKind(sp), marksOf(sp, r.law)); x.imageSmoothingEnabled = false; const z = y > 230 ? 5 : 6; x.drawImage(o, W / 2 - 48 * z, 920 - 110 * z, 96 * z, 112 * z);
  x.fillStyle = '#fff'; F(600, 60); x.fillText(`${fmt(r.tru)} ${sp.unit}. ${r.held ? 'It held.' : 'It fell short.'}`, 64, 1046, W - 128);
  x.fillStyle = '#d9d2c5'; F(400, 34); const ex = arr(r.exploits).map(k => sp.exploits[k] && sp.exploits[k].name).filter(Boolean);
  wrap(ex.length ? `They got around me with: ${ex.join(', ').toLowerCase()}.` : 'Nobody found a way around it.', W - 128).slice(0, 3).forEach((l, i) => x.fillText(l, 64, 1108 + i * 44));
  const lg = document.createElement('canvas'); drawLogo(lg, '#e2b13c'); x.drawImage(lg, 64, 1244, 74, 76); x.fillStyle = '#e2b13c'; x.font = '700 40px Pix, Jost, sans-serif'; if ('letterSpacing' in x) x.letterSpacing = '1px'; x.fillText('first normal', 158, 1298);
  return c;
}
function savePicture(id, msg) { if (!CAP.dl) return; pictureCanvas(id).toBlob(b => saveFile(`first-normal-${id}.png`, b, msg), 'image/png'); }
// ---------- moderation: anyone with an account can report, page editors can hide ----------
function dropHidden() { DB.wsIndex = Object.fromEntries(Object.entries(DB.wsAll || {}).filter(([k]) => !isHidden('w:' + k))); }
const modBtns = (key, by) => by === DB.uid || !hasAcct() || !DB.uid ? '' : `<button class="linkb small" data-report="${esc(key)}">Report</button>${DB.canEdit ? `<button class="linkb small" data-hide="${esc(key)}">Hide</button>` : ''}`;
function reportsHtml() {
  if (!DB.canEdit) return '';
  const m = {}; arr(DB.reports).forEach(d => arr(d.items).forEach(k => { if (typeof k === 'string') m[k] = (m[k] || 0) + 1; }));
  const label = k => { const [t, a, b] = k.split(':'); if (t === 'w') return `Scenario: ${(DB.wsAll[a] && String(DB.wsAll[a].d.title)) || 'removed'}`; if (t === 'b') { const r = (DB.runs || []).find(x => x.id === a); return `Brief by @${handleOf(a)}: ${String((r && obj(r[b]).brief) || '').slice(0, 200)}`; } const d = (DB.comments || []).find(x => x.id === a), c = d && arr(d.items).find(x => String(x.at) === b); return `Comment by @${handleOf(a)}: ${c ? String(c.x).slice(0, 200) : 'removed'}`; };
  const hid = arr(DB.featured && DB.featured.hidden), open = Object.entries(m).filter(([k]) => !hid.includes(k)).sort((a, b) => b[1] - a[1]);
  if (!open.length && !hid.length) return '';
  return `<h2 style="margin-top:56px">Editors: reports</h2>${open.length ? `<ul class="fog">${open.map(([k, n]) => `<li>${esc(label(k))} <span class="small">${n} report${n > 1 ? 's' : ''}.</span> <button class="linkb" data-hide="${esc(k)}">Hide</button></li>`).join('')}</ul>` : '<p class="small">No open reports.</p>'}${hid.length ? `<details class="panel"><summary><b>${hid.length} hidden</b></summary><ul class="fog">${hid.map(k => `<li>${esc(label(k))} <button class="linkb" data-unhide="${esc(k)}">Show again</button></li>`).join('')}</ul></details>` : ''}`;
}
async function moderate(e) {
  const b = e.target.closest('[data-report],[data-hide],[data-unhide]'); if (!b || !DB.db || !DB.uid) return;
  const { report, hide, unhide } = b.dataset; b.disabled = true;
  try {
    if (report) { const d = arr(DB.myReports); if (!d.includes(report)) d.push(report); DB.myReports = d.slice(-100); await DB.db.doc('reports/' + DB.uid).set({ items: DB.myReports }); b.textContent = 'Reported'; }
    else { const h = new Set(arr(DB.featured && DB.featured.hidden)); hide ? h.add(hide) : h.delete(unhide); await DB.db.doc('featured/main').set({ weekly: (DB.featured && DB.featured.weekly) || '', hidden: [...h].slice(-500) }); }
  } catch (err) { b.textContent = 'Could not save'; b.disabled = false; }
}
function where() {
  const [r, arg] = current;
  if (r === 'case' && getSpec(arg)) { const S = caseState(arg); return { text: `The player is in the case "${getSpec(arg).title}" at the ${S.stage} stage. Clauses so far:\n${lawLines(arg, S.law) || 'none yet'}`, case: arg }; }
  if (r === 'era') return { text: `The player is reading the era pack for ${ERA[arg].name}, ${ERA[arg].label}: ${Object.entries(ERA[arg].standards).map(([k, v]) => `${k}: ${v}`).join(' ')}` };
  if (r === 'lab') return { text: 'The player is in the feasibility lab for Tawantinsuyu, 1526, testing which modern ideas the era could carry out.' };
  if (r === 'speech') return { text: `The player is in the speech studio, writing for: ${audById(P.studio.aud).name}.` };
  if (r === 'you') return { text: `The player is mapping their own political views. Stated positions: ${DATA.AXES.map((a, i) => `${a.q} ${P.ideology.vals[i]} (0 ${a.lo}, 100 ${a.hi})`).join('; ')}.` };
  return { text: 'The player is browsing the platform: a library of history scenarios where they write laws, give speeches, predict outcomes and get debriefs.' };
}
const SUGG = {
  case: ['How did officials in this era check a storehouse?', 'Which official am I underestimating?', 'How is this handled today?'],
  era: ['What would surprise a modern person here?', 'Which of these facts is most debated, and why?'],
  lab: ['What would block this idea most?', 'Which idea here would change the most lives?'],
  speech: ['What does this audience fear most?', 'How do I make a clear ask?'],
  you: ['Which tradition am I closest to, and what would its critics say?', 'Is my mix internally consistent?'],
  forum: ['What makes a brief persuasive?', 'How should I read results that compare players?'],
  workshop: ['How do I pick an era with good sources?', 'What makes a pressure feel real, not villainous?'],
  edit: ['Is this a good primary source for my claim?', 'What would a critic of my scenario say?'],
  def: ['Which case should I start with?', 'How does this platform decide outcomes?']
};
function suggUI() {
  const r = current[0], list = SUGG[r] || SUGG.def;
  $('#sugg').innerHTML = aiOn() && P.chat.length < 2 ? list.map(q => `<button data-q="${esc(q)}">${esc(q)}</button>`).join('') : '';
}
function renderChat() {
  $('#chat').innerHTML = '';
  P.chat.forEach(m => { const d = document.createElement('div'); d.className = 'msg' + (m.role === 'user' ? ' me' : ''); d.textContent = m.content; $('#chat').append(d); });
  $('#chat').scrollTop = $('#chat').scrollHeight; suggUI();
}
async function advise(q) {
  if (!AI.s || !aiOn() || !q.trim()) return;
  P.chat.push({ role: 'user', content: q.trim().slice(0, 1200) });
  const out = { role: 'assistant', content: 'Thinking...' }; P.chat.push(out); renderChat();
  const el = $('#chat').lastElementChild, lens = TRAD[P.lens], w = where();
  const hist = P.chat.slice(-9, -2).map(m => `${m.role === 'user' ? 'Player' : 'Advisor'}: ${m.content}`).join('\n');
  const stated = P.ideology.set ? ` The player has stated their own leanings: ${DATA.AXES.map((a, i) => `${a.q} ${P.ideology.vals[i]}/100 toward ${a.hi.toLowerCase()}`).join('; ')}. Respect them, and point out tensions only when relevant.` : '';
  const prompt = `${w.case ? ctx(w.case) : 'Setting: a history simulation learning platform. Outcomes come from a deterministic engine, never from you. Tag historical claims [Known], [Debated] or [Unknown]. Teach from the past without moral verdicts on it.'}\n\nYou are the advisor in the player's head. ${lens.how} State your lens's bias in a few words only if asked.${stated} Answer in under 160 words, plain text, no headings or bold. You can explain how institutions of the era worked, how a mechanism works, and how the same problem is handled today. Never draft the player's law or speech, and never hand over a full set of clause choices. End with one short question back to the player.\n\n${w.text}\n${hist ? `\nEarlier in this conversation:\n${hist}\n` : ''}\nPlayer asks: ${q.trim().slice(0, 1200)}`;
  $('#ask-btn').disabled = true;
  try { const r = await AI.s(prompt, { onText: ({ text }) => { el.textContent = text; } }); out.content = r.text; }
  catch (e) { if (e && e.code === 'not_granted') { AI.state = 'off'; aiUI(); } out.content = e && e.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : 'Claude could not answer this time.'; }
  P.chat = P.chat.slice(-12); renderChat(); save(); $('#ask-btn').disabled = false;
}
function lensUI() {
  $('#lens').innerHTML = DATA.TRADITIONS.map(t => `<option value="${t.id}"${t.id === P.lens ? ' selected' : ''}>${esc(t.name)}</option>`).join('');
  $('#lens-bias').textContent = 'Stated bias: ' + TRAD[P.lens].bias;
}
async function initAI() {
  if (!window.claude || !window.claude.use) { AI.state = 'off'; aiUI(); suggUI(); return; }
  try { AI.s = await window.claude.use('sample'); } catch (e) { AI.s = null; }
  AI.state = AI.s ? 'on' : 'off';
  try { AI.web = !!(AI.s && AI.s.limits && (await AI.s.limits()).webSearch); } catch (e) { AI.web = false; }
  aiUI(); suggUI();
}
async function initDb() {
  const live = ['home', 'play', 'forum', 'workshop', 'era', 'case', 'you', 'settings', 'join'];
  if (!window.claude || !window.claude.use) { DB.state = 'off'; rerenderIf(live); return; }
  let db = null, user = null;
  try { [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); } catch (e) {}
  if (!db) { DB.state = 'off'; rerenderIf(live); return; }
  DB.db = db;
  try { DB.uid = user ? await user.id() : null; } catch (e) {}
  try { DB.canEdit = user ? !!(await user.canEdit()) : false; } catch (e) {}
  const timer = setTimeout(() => { if (DB.state === 'wait') { DB.state = 'err'; rerenderIf(live); } }, 10000);
  const sub = (name, fn) => { try { db.collection(name).onSnapshot(snap => { fn(snap.docs.map(d => ({ ...obj(d.data()), id: d.id }))); rerenderIf(live); }, () => {}); } catch (e) {} };
  try { db.collection('runs').onSnapshot(snap => { clearTimeout(timer); DB.runs = snap.docs.map(d => ({ ...obj(d.data()), id: d.id })); DB.state = 'ok'; rerenderIf(live); }, () => { clearTimeout(timer); DB.state = 'err'; rerenderIf(live); }); } catch (e) { clearTimeout(timer); DB.state = 'err'; }
  sub('votes', a => { DB.votes = a.filter(v => typeof v.era === 'string'); });
  sub('profiles', a => { DB.profiles = a.filter(p => typeof p.handle === 'string'); });
  sub('workshop', a => { DB.workshop = a; const idx = {}; a.forEach(doc => arr(doc.items).forEach(it => { if (it && Number(it.seed)) idx['w' + hashStr(doc.id) + Number(it.seed).toString(36)] = { uid: doc.id, d: it }; })); DB.wsAll = idx; dropHidden(); });
  sub('reviews', a => { DB.reviews = a; });
  sub('comments', a => { DB.comments = a; });
  sub('featured', a => { DB.featured = a.find(x => x.id === 'main') || null; dropHidden(); });
  if (DB.canEdit) sub('reports', a => { DB.reports = a; });
  if (DB.uid) {
    try { const m = await db.doc('reports/' + DB.uid).get(); if (m.exists) DB.myReports = [...arr(m.data().items)]; } catch (e) {}
    try {
      const snap = await db.doc(`data/users/${DB.uid}/profile`).get();
      const fresh = !(snap.metadata && snap.metadata.fromCache);
      if (snap.exists) {
        const remote = JSON.parse(snap.data().json || 'null');
        const localEmpty = !P.runs.length && !P.ideology.set && !Object.keys(P.labs).length && !P.speeches.length && !hasAcct() && !P.drafts.length;
        if (remote && localEmpty) { const chat = P.chat; adopt(remote); P.chat = chat; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} lensUI(); render(false); }
        DB.loaded = true;
      } else if (fresh) DB.loaded = true;
      if (DB.loaded) save();
    } catch (e) {}
  }
}
// Re-render a data-driven view in place, unless the person is typing in it.
let rrT = null;
function rerenderIf(names) { clearTimeout(rrT); rrT = setTimeout(() => { const a = document.activeElement; if (!names.includes(current[0])) return; if (a && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName) && $('#app').contains(a)) return; const y = window.scrollY, open = $$('details[open][data-k]').map(x => x.dataset.k); render(false); open.forEach(k => { const el = $(`details[data-k="${CSS.escape(k)}"]`); if (el) el.open = true; }); window.scrollTo(0, y); }, 120); }

// ---------- shell events ----------
function openAdv(open) { $('#adv').hidden = !open; document.body.classList.toggle('advopen', open); $('#advopen').setAttribute('aria-expanded', String(open)); if (open) { renderChat(); setTimeout(() => (aiOn() ? $('#ask') : $('#advclose')).focus(), 0); } }
$('#app').addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (b) copyFrom(b); moderate(e); });
new MutationObserver(paintLogos).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', paintLogos);
$('#advopen').addEventListener('click', () => openAdv($('#adv').hidden));
$('#advclose').addEventListener('click', () => { openAdv(false); $('#advopen').focus(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#adv').hidden) { openAdv(false); $('#advopen').focus(); } });
$('#lens').addEventListener('change', e => { P.lens = e.target.value; lensUI(); save(); if (current[0] === 'learn') render(false); });
$('#sugg').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) advise(b.dataset.q); });
$('#askf').addEventListener('submit', e => { e.preventDefault(); const q = $('#ask').value; $('#ask').value = ''; advise(q); });
$('#ask').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#askf').requestSubmit(); } });

// ---------- boot ----------
function start(data) {
  let d = data && data.cases ? data : null;
  if (!d) { try { d = JSON.parse(localStorage.getItem(KEY) || 'null') || JSON.parse(localStorage.getItem(OLDKEY) || 'null'); } catch (e) { d = null; } }
  if (d) adopt(d);
  lensUI(); aiUI(); acctUI(); renderChat(); render(false);
  window.claude?.hot?.snapshot?.(() => P);
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
paintLogos(); initAI(); initDb(); initCaps();
}
