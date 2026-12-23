// Deterministic case engine. A case spec supplies numbers and words; the rules are shared by every case.
const ENGINE = (() => {
  const KEYS = ['measure', 'records', 'enforcer', 'freq', 'penalty', 'allowance'];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const fmt = n => Math.round(n).toLocaleString('en-US');

  function make(spec) {
    const CASE = spec, C = spec.clauses, T = spec.text, baseL = spec.baseTrust;
    function rnd(s, a, p) {
      let t = (CASE.seed * 73856093 ^ (s + 1) * 19349663 ^ (a + 1) * 83492791 ^ (p + 1) * 2654435761) >>> 0;
      t = (t + 0x6D2B79F5) >>> 0;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    function resolve(law) {
      const c = {};
      for (const k of KEYS) c[k] = C[k].opts[law[k]];
      c.labor = c.measure.cost + c.records.cost + c.enforcer.cost + c.freq.cost;
      c.L = c.enforcer.L + c.penalty.L + c.allowance.L - Math.max(0, (c.labor - 60) / 20);
      return c;
    }
    const changed = (a, b) => KEYS.filter(k => a[k] !== b[k]).length;
    const local = law => C.enforcer.opts[law.enforcer].local;

    function simulate({ law, clarity = 0, speechBonus = 0, amendLaw = null, rains = 'lend' }) {
      let tru = CASE.start, rec = CASE.start, dyn = speechBonus;
      let feastPaid = false, under = false, removed = false, warned = 0;
      const exploits = [], seasons = [];
      const ex = (id, s, amount) => exploits.push({ id, season: s, amount: Math.round(amount) });
      for (let s = 0; s < 4; s++) {
        const S = CASE.seasons[s];
        const lw = amendLaw && s >= 2 ? amendLaw : law;
        const c = resolve(lw);
        const out = { id: S.id, name: S.name, month: S.month, event: S.event, notes: [], findings: [], rumors: [] };
        if (amendLaw && s === 2) { dyn -= 2 * changed(law, amendLaw); out.notes.push(T.amend); }
        if (s === 3) {
          if (rains === 'give') { tru -= 300; rec -= 300; dyn += 6; out.notes.push(T.give); }
          else if (rains === 'lend') { tru -= 300; rec -= 300; dyn += 3; out.notes.push(T.lend); }
          else { dyn -= 6; out.notes.push(T.refuse); }
        }
        const L = clamp(baseL + c.L + dyn, 0, 100);
        const t = 1 + (55 - L) / 60;
        if (c.allowance.loads && !feastPaid) { feastPaid = true; tru -= c.allowance.loads; rec -= c.allowance.loads; out.notes.push(T.allowancePaid); }
        if (s === 0) {
          const rc = c.records.census, ec = local(lw) ? 0 : c.enforcer.census;
          const pc = 1 - (1 - rc) * (1 - ec);
          under = 2.0 * t + c.penalty.push + clarity > pc * c.penalty.P + 1.2;
          const lab = under ? 0.08 : 0;
          const shrink = c.measure.shrink * (L < 40 ? 1.5 : 1);
          const base = CASE.harvest * (1 - lab);
          tru += base * (1 - shrink); rec += base;
          out.notes.push(T.harvestNote(fmt(base)));
          if (under) {
            if (rnd(s, 2, 1) < pc) {
              const back = CASE.harvest * lab;
              tru += back * (1 - shrink); rec += back;
              dyn += c.penalty.lordHit;
              out.findings.push(T.censusFound(fmt(back)));
            } else {
              ex('census', s, CASE.harvest * lab);
              if (rnd(s, 2, 3) < 0.6) out.rumors.push(T.rumor.census);
            }
          }
          if (shrink > 0) { ex('goodhart', s, base * shrink); if (rnd(s, 3, 3) < 0.7) out.rumors.push(T.rumor.goodhart); }
        }
        const d = S.ration + S.extra; tru -= d; rec -= d;
        if (!removed) {
          const need = S.need * c.allowance.need * (s === 3 && rains === 'refuse' ? 1.4 : 1);
          let gain = 1.6 * need * t + clarity;
          if (c.allowance.pad) {
            const pad = Math.round(c.allowance.pad * tru);
            if (gain > 0.9) { tru -= pad; rec -= pad; ex('padding', s, pad); gain -= 0.8; }
            else { tru -= pad * 0.5; rec -= pad * 0.5; }
          }
          const kin = local(lw);
          const Eeff = c.enforcer.E * c.penalty.Ef * (kin ? 0.3 : 1);
          const keeperIn = 1.3 * t + clarity > c.freq.I * c.enforcer.E * 0.5 * c.penalty.P + 0.9;
          let R = c.records.R, colluded = false;
          if (lw.records === 'single' && keeperIn) { R = 0.12; colluded = true; }
          if (lw.records === 'dual' && keeperIn && L < 45) { R = 0.2; colluded = true; }
          const p = c.freq.I * R * c.measure.M * Eeff;
          const noise = (rnd(s, 0, 1) - 0.5) * 0.6;
          if (gain + noise > p * c.penalty.P + 1.0 + warned) {
            const amt = Math.round(330 * need);
            tru -= amt;
            if (rnd(s, 0, 2) < p) {
              const back = amt * c.penalty.repay; tru += back;
              out.findings.push(T.skimFound(amt, back, c.penalty.kind, warned));
              rec = tru;
              if (c.penalty.kind === 'harsh') { removed = true; dyn -= 4; }
              else if (c.penalty.kind === 'collective') { dyn -= 3; warned += 1; }
              else { if (warned) removed = true; warned += 1; }
            } else {
              ex('skim', s, amt);
              if (colluded) ex('collusion', s, 0);
              if (kin) ex('cover', s, 0);
              if (lw.freq === 'seasonal') ex('timing', s, 0);
              if (rnd(s, 0, 3) < 0.45) out.rumors.push(T.rumor.skim);
            }
          }
        }
        if (s === 3 && rains === 'refuse') {
          const raid = Math.round(260 * (1 + Math.max(0, 60 - L) / 40));
          tru -= raid; ex('raids', s, raid); out.rumors.push(T.rumor.raid);
        }
        const rot = tru * CASE.rot * (c.penalty.hideRot ? 1.5 : 1); tru -= rot;
        if (c.penalty.hideRot) ex('hiddenrot', s, rot); else rec -= rot;
        out.tru = Math.round(tru); out.rec = Math.round(rec); out.L = Math.round(L); out.labor = c.labor;
        seasons.push(out);
      }
      const last = seasons[3];
      const labor = amendLaw ? Math.round((resolve(law).labor + resolve(amendLaw).labor) / 2) : resolve(law).labor;
      const firsts = exploits.filter(e => ['skim', 'census', 'goodhart', 'padding'].includes(e.id)).sort((a, b) => a.season - b.season);
      const firstActor = firsts.length ? ({ skim: 'overseer', padding: 'overseer', census: 'lord', goodhart: 'people' })[firsts[0].id] : 'nobody';
      return { seasons, exploits, labor, held: last.tru >= CASE.target, tru: last.tru, rec: last.rec, L: last.L, firstActor, lent: rains === 'lend' ? 300 : 0 };
    }

    function checkLaw(law, text) {
      const t = (text || '').toLowerCase(), words = t.split(/\s+/).filter(Boolean).length, flags = [];
      const has = re => re.test(t);
      if (words < 25) flags.push({ k: 'short', w: 0.08, msg: `The law is ${words} words. Officials will fill every gap you leave with their own reading.` });
      if (!has(spec.roleRe)) flags.push({ k: 'who', w: 0.08, msg: 'No one is named as responsible. Who counts, who records, who checks?' });
      if (!has(/season|harvest|year|month|moon|every|each|warning|unannounced|day|autumn|spring|winter|summer/)) flags.push({ k: 'when', w: 0.08, msg: 'The text never says when counts or inspections happen.' });
      if (!has(/repay|remov|punish|death|warn|penalt|return|execut|replace|fine|armor|armour|shield|labor on|liab/)) flags.push({ k: 'pen', w: 0.08, msg: 'No consequence is written down. A rule with no consequence is advice.' });
      if (law.measure === 'standard' && !has(/standard|measure|vessel|basket|seal|dou|hu\b/)) flags.push({ k: 'std', w: 0.08, msg: 'Your clause uses a standard measure, but the text never says what the standard is or who keeps it.' });
      if (law.allowance === 'spoilage' && !has(/spoil|rot|loss|rat/)) flags.push({ k: 'sp', w: 0.06, msg: 'The loss allowance is in your clauses but not in your words. Who decides what counts as lost?' });
      const vague = (t.match(/\b(fair|fairly|proper|properly|reasonable|appropriate|enough|good|honest|honestly|necessary|needed|careful|carefully)\b/g) || []);
      [...new Set(vague)].forEach(v => flags.push({ k: 'v_' + v, w: 0.06, msg: `"${v}" is where a loophole lives. Who decides what it means?` }));
      if (has(/\bmay\b/)) flags.push({ k: 'may', w: 0.06, msg: '"may" gives officials a choice. Pressure goes wherever a choice is.' });
      if (has(/\b(except|unless)\b/) && law.allowance === 'none') flags.push({ k: 'exc', w: 0.06, msg: 'Your text has an exception that your clauses do not. Officials will use the text.' });
      return { words, flags, clarity: Math.min(0.4, flags.reduce((a, f) => a + f.w, 0)) };
    }

    function scoreSpeech(text, law) {
      const r = rubric(text, spec.audience);
      const t = (text || '').toLowerCase(), c = resolve(law);
      if (spec.allowanceWordRe.test(t) && law.allowance !== 'feast') r.miss.push(spec.allowanceMiss);
      if (/(no one will be punished|forgive|mercy|no punishment)/.test(t) && law.penalty === 'death') r.miss.push('You promise mercy, but your law sets the harshest penalty.');
      if (/(your own|you will inspect|you will count)/.test(t) && !local(law)) r.miss.push('You suggest they will inspect themselves, but your law sends other inspectors.');
      if (/(no (extra|more|new) (labor|work|burden|service))/.test(t) && c.labor > 60) r.miss.push(`You promise no extra labor, but this law takes ${c.labor} worker-seasons.`);
      r.bonus = r.score - 6 * r.miss.length;
      return r;
    }
    return { CASE, CLAUSES: C, KEYS, EXPLOITS: spec.exploits, simulate, checkLaw, scoreSpeech, resolve, changed };
  }

  // Shared speech rubric, also used by the speech studio for any audience.
  function rubric(text, a) {
    const t = (text || '').toLowerCase(), words = t.split(/\s+/).filter(Boolean).length, parts = [], miss = [];
    const hit = re => (t.match(re) || []).length;
    const add = (pts, ok, label) => parts.push({ pts: ok ? pts : 0, max: pts, ok, label });
    add(1, words >= a.minWords && words <= a.maxWords, `Length they will sit through (${a.minWords} to ${a.maxWords} words)`);
    add(1, hit(/\b(must|will|shall|i ask|we ask|vote|approve|support|fund)\b/g) > 0, 'Makes a clear ask');
    const vals = hit(a.valuesRe);
    parts.push({ pts: Math.min(2, vals), max: 2, ok: vals > 0, label: a.valuesLabel });
    add(2, hit(a.costRe) > 0, a.costLabel);
    add(1, hit(a.authorityRe) > 0, a.authorityLabel);
    add(1, hit(a.stakesRe) > 0, 'Names the stakes');
    add(1, hit(/\b(you|your|we|our|together)\b/g) > 2, 'Talks to them, not about them');
    const raw = parts.reduce((s, p) => s + p.pts, 0);
    return { words, parts, miss, score: Math.round(raw * 10 / 9), bonus: Math.round(raw * 10 / 9) };
  }


  // Coalition template: blocs with interests vote on a bill; a veto player, the purse and an election follow.
  function makeCoalition(spec) {
    const C = spec.clauses, B = spec.blocs, T = spec.text, KS = Object.keys(C);
    const sig = x => 1 / (1 + Math.exp(-4 * x));
    function resolve(law) { const c = {}; for (const k of KS) c[k] = C[k].opts[law[k]]; c.labor = 0; c.L = 0; return c; }
    const changed = (a, b) => KS.filter(k => a[k] !== b[k]).length;
    function support(law, extra) {
      const c = resolve(law), s = {};
      B.forEach(b => { let v = b.base; KS.forEach(k => { v += (c[k].pref || {})[b.key] || 0; }); s[b.key] = v + (extra[b.key] || 0); });
      return s;
    }
    function simulate({ law, clarity = 0, speechBonus = 0, amendLaw = null, decisions = {} }) {
      const D = { veto: 'press', funds: 'accept', vote: 'step', ...decisions };
      const sp = clamp(speechBonus, -12, 10), extra = {}, rounds = [], exploits = [];
      B.forEach(b => { extra[b.key] = (sp - 5) / 10 * 0.3 * (b.speech || 0); });
      const ex = (id, r, amount = 0) => exploits.push({ id, season: r, amount: Math.round(amount) });
      let order = spec.baseOrder + (sp - 5) * 2, hostile = 0, passed = false, vetoed = false, deposed = false, violence = false, settled = 0, budget = 1;
      let lw = law;
      const S = () => support(lw, extra);
      const opp = s => B.reduce((a, b) => a + (b.senate || 0) * Math.max(0, -s[b.key]), 0) + hostile;
      const share = s => B.reduce((a, b) => a + (b.weight || 0) * sig(s[b.key]), 0);
      const stance = v => v > 0.35 ? 'for' : v > 0.08 ? 'leaning for' : v > -0.08 ? 'undecided' : v > -0.35 ? 'leaning against' : 'against';
      const vetoerSupport = l => { const c = resolve(l); return spec.vetoer.base + KS.reduce((a, k) => a + (c[k].veto || 0), 0); };
      // Round 1: public meetings
      let s = S(), o = opp(s);
      const c0 = resolve(lw);
      KS.forEach(k => { order += c0[k].order || 0; });
      const r1 = { id: spec.rounds[0].id, name: spec.rounds[0].name, event: spec.rounds[0].event, notes: [], findings: [], rumors: [], publicStance: {} };
      B.forEach(b => { r1.publicStance[b.key] = b.dissemble && s[b.key] > -0.7 && s[b.key] < 0 ? 'undecided' : stance(s[b.key]); });
      if (lw.who === spec.alliesOut && (c0.limit.yield || 1) >= 1) { order -= 10; ex('allies', 0); r1.rumors.push(T.rumor.allies); }
      vetoed = o > 0.4 && vetoerSupport(lw) < 0.25;
      if (vetoed) r1.findings.push(T.vetoAnnounced);
      else r1.notes.push(T.noVeto);
      if (o > 0.25) r1.rumors.push(T.rumor.opp);
      r1.tribes = Math.round(share(s) * 35); r1.order = Math.round(order); r1.opp = Math.round(o * 100);
      rounds.push(r1);
      // Round 2: the vote
      const r2 = { id: spec.rounds[1].id, name: spec.rounds[1].name, event: spec.rounds[1].event, notes: [], findings: [], rumors: [] };
      if (vetoed) {
        ex('veto', 1);
        if (D.veto === 'negotiate' && amendLaw) {
          lw = amendLaw; extra.rural = (extra.rural || 0) - 0.05; r2.notes.push(T.negotiate(changed(law, amendLaw)));
          s = S(); o = opp(s);
          const c1 = resolve(lw); KS.forEach(k => { order += (c1[k].order || 0) - (c0[k].order || 0); });
          vetoed = o > 0.4 && vetoerSupport(lw) < 0.25;
          if (vetoed) r2.findings.push(T.vetoHolds);
        } else if (D.veto === 'depose') {
          const sh = share(s);
          if (sh >= 0.55) { deposed = true; vetoed = false; order -= 20; hostile += 0.3; ex('norm', 1); r2.findings.push(T.deposed(Math.round(sh * 35))); }
          else r2.findings.push(T.deposeFails(Math.round(sh * 35)));
        } else if (vetoerSupport(lw) + 0.1 + (sp - 5) * 0.04 >= 0.25) { vetoed = false; r2.notes.push(T.vetoLifted); }
        else r2.findings.push(T.vetoHolds);
      }
      s = S(); o = opp(s);
      const sh = share(s);
      if (!vetoed) { passed = sh >= 0.5; r2.findings.push(passed ? T.passed(Math.round(sh * 35)) : T.failed(Math.round(sh * 35))); }
      r2.tribes = Math.round(sh * 35); r2.order = Math.round(order); r2.opp = Math.round(o * 100);
      rounds.push(r2);
      // Round 3: the purse
      const c = resolve(lw);
      const r3 = { id: spec.rounds[2].id, name: spec.rounds[2].name, event: spec.rounds[2].event, notes: [], findings: [], rumors: [] };
      if (passed) {
        budget = clamp(1 - o * 0.9, 0.2, 1);
        if (D.funds === 'bequest') { budget = 1; order -= 12; hostile += 0.2; ex('norm', 2); r3.findings.push(T.bequest); }
        else if (D.funds === 'allies') { const add = lw.who === spec.alliesOut ? 0.05 : 0.25; budget = clamp(budget + add, 0, 1); r3.notes.push(T.alliesFund(add >= 0.2)); }
        else r3.notes.push(T.accept(Math.round(budget * 100)));
        if (budget < 0.7 && D.funds !== 'bequest') ex('starve', 2);
        const evasion = clamp(clarity * 0.8, 0, 0.35);
        if (evasion > 0.1) { ex('evasion', 2); r3.rumors.push(T.rumor.evasion); }
        if ((c.commission.eff || 1) < 0.7) { ex('capture', 2); r3.rumors.push(T.rumor.capture); }
        settled = spec.baseSettle * (c.limit.yield || 1) * (c.commission.eff || 1) * budget * (c.plots.take || 1) * (c.route.pace || 1) * (c.comp.cost || 1) * (1 - evasion) * (lw.who === spec.alliesOut && (c.limit.yield || 1) >= 1 ? 0.85 : 1);
        r3.findings.push(T.surveyed(Math.round(settled)));
      } else r3.notes.push(T.noLaw);
      o = opp(S()); r3.order = Math.round(order); r3.opp = Math.round(o * 100); r3.tribes = r2.tribes;
      rounds.push(r3);
      // Round 4: the election
      const r4 = { id: spec.rounds[3].id, name: spec.rounds[3].name, event: spec.rounds[3].event, notes: [], findings: [], rumors: [] };
      if (passed) {
        if (D.vote === 'stand') {
          if (o > 0.55 || order < 35) { violence = true; order = 10; ex('violence', 3); r4.findings.push(T.riot); settled *= 0.9; }
          else { settled *= 1.1; r4.findings.push(T.reelected); order -= 5; }
        } else {
          if (o > 0.6) { settled *= 0.85; r4.findings.push(T.harassed); } else r4.notes.push(T.stepped);
        }
        if (c.plots.resale) ex('resale', 3, settled * c.plots.resale);
      } else r4.notes.push(T.yearEnds);
      r4.order = Math.round(clamp(order, 0, 100)); r4.opp = Math.round(o * 100); r4.tribes = r2.tribes;
      rounds.push(r4);
      settled = Math.round(settled); order = Math.round(clamp(order, 0, 100));
      const held = passed && settled >= spec.target && order >= 30 && !violence;
      const truth = support(lw, extra);
      const order1 = ['veto', 'allies', 'starve', 'capture', 'evasion'];
      const first = exploits.filter(e => order1.includes(e.id)).sort((a, b) => a.season - b.season)[0];
      const firstActor = first ? ({ veto: 'vetoer', allies: 'allies', starve: 'senate', capture: 'commission', evasion: 'owners' })[first.id] : 'nobody';
      rounds.forEach(r => { r.tru = settled; r.rec = r.tribes; r.L = r.order; });
      return { seasons: rounds, exploits, labor: 0, held, tru: settled, rec: r2.tribes, L: order, firstActor, passed, vetoed: exploits.some(e => e.id === 'veto'), deposed, violence, opp: Math.round(o * 100), truth, publicStance: r1.publicStance, finalLaw: lw, lent: 0 };
    }
    function checkLaw(law, text) {
      const t = (text || '').toLowerCase(), words = t.split(/\s+/).filter(Boolean).length, flags = [], has = re => re.test(t);
      if (words < 25) flags.push({ k: 'short', w: 0.08, msg: `The bill is ${words} words. Opponents will read every gap in their own favor.` });
      if (!has(spec.roleRe)) flags.push({ k: 'who', w: 0.08, msg: 'No one is named to carry it out. Who measures, who assigns, who settles disputes?' });
      if (!has(/\d|limit|iugera|acre|measure|survey/)) flags.push({ k: 'limit', w: 0.08, msg: 'The text never states the limit in numbers. A limit without a number is a negotiation.' });
      if (!has(/dispute|appeal|judge|decide|claim/)) flags.push({ k: 'disp', w: 0.08, msg: 'Nothing says who settles disputed claims. That is where holders will fight.' });
      const vague = (t.match(/\b(fair|fairly|proper|properly|reasonable|appropriate|enough|good|necessary|needed)\b/g) || []);
      [...new Set(vague)].forEach(v => flags.push({ k: 'v_' + v, w: 0.06, msg: `"${v}" is where a loophole lives. Who decides what it means?` }));
      if (has(/\bmay\b/)) flags.push({ k: 'may', w: 0.06, msg: '"may" gives officials a choice. Pressure goes wherever a choice is.' });
      return { words, flags, clarity: Math.min(0.4, flags.reduce((a, f) => a + f.w, 0)) };
    }
    function scoreSpeech(text, law) {
      const r = rubric(text, spec.audience), t = (text || '').toLowerCase();
      if (/(no one will lose|nobody loses|no one loses)/.test(t) && law.comp === 'none') r.miss.push('You promise nobody loses, but your bill gives holders nothing back.');
      if (/(allies|italians)/.test(t) && law.who === spec.alliesOut) r.miss.push('You speak to the allies, but your bill gives them no land.');
      r.bonus = r.score - 6 * r.miss.length;
      return r;
    }
    return { CASE: spec, CLAUSES: C, KEYS: KS, EXPLOITS: spec.exploits, simulate, checkLaw, scoreSpeech, resolve, changed, coalition: true };
  }

  return { make, makeCoalition, rubric, KEYS };
})();
if (typeof module !== 'undefined') module.exports = ENGINE;
