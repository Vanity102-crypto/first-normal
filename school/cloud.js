/* Gives the school its shared data on an ordinary website: accounts, forum, workshop. Same calls the page already uses. */
(() => {
  const API = globalThis.SCHOOL_API, KEY = 'fn-school-key', G = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let key = G(KEY), me = null, state = null, subs = [], timer = null;
  async function call(m, p, b) {
    const r = await fetch(API + p, { method: m, headers: { 'content-type': 'application/json', ...(key ? { 'x-school-key': key } : {}) }, body: m === 'GET' ? undefined : JSON.stringify(b || {}) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'The server did not answer.'), { status: r.status }); return j;
  }
  const snap = n => ({ docs: (state[n] || []).map(d => ({ id: d.id, data: () => d.data })), metadata: { fromCache: false } });
  let was = {}; const fire = () => subs.forEach(s => { const t = JSON.stringify(state[s.n] || []); if (s.t !== t) { s.t = t; s.cb(snap(s.n)); } });
  async function pull() { try { state = await call('GET', '/all'); fire(); } catch (e) { subs.forEach(s => { if (s.t === undefined && s.err) s.err(e); }); } clearTimeout(timer); timer = setTimeout(() => { if (document.visibilityState === 'visible') pull(); }, 60000); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && state) pull(); });
  const setKey = k => { key = k; try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); } catch (e) {} };
  const db = {
    collection: n => ({ onSnapshot(cb, err) { subs.push({ n, cb, err }); if (state) fire(); return () => {}; } }),
    doc(p) {
      const [n, id] = p.split('/'), priv = n === 'data';
      return {
        async get() { if (priv) { const d = me && me.private; return { exists: !!d, data: () => d, metadata: { fromCache: false } }; } const d = ((state || {})[n] || []).find(x => x.id === id); return { exists: !!d, data: () => d && d.data, metadata: { fromCache: !state } }; },
        async set(v) { if (priv) { await call('PUT', '/me', { json: v.json }); return; } const b = { coll: n, data: v }; if (n === 'featured') { const h = ((((state || {}).featured || [])[0] || {}).data || {}).hidden || []; b.shown = h.filter(k => !(v.hidden || []).includes(k)); } await call('PUT', '/doc', b); await pull(); },
        async delete() { if (!priv) await call('DELETE', '/doc', { coll: n }); }
      };
    }
  };
  const user = { id: async () => me && me.id, canEdit: async () => !!(me && me.admin) };
  const ready = API ? (async () => { if (key) { try { me = await call('GET', '/me'); } catch (e) { if (e.status === 401) setKey(null); } } pull(); })() : null;
  const speech = 'speechSynthesis' in window ? (() => { let line = null; return { speak: t => new Promise((ok, no) => { speechSynthesis.cancel(); const L = [].concat(t).map(x => typeof x === 'string' ? { text: x } : x); let i = 0; const next = () => { if (i >= L.length) return ok(); const x = L[i++], u = new SpeechSynthesisUtterance(x.text); u.onend = next; u.onerror = e => no(e); if (line) line({ id: x.id }); speechSynthesis.speak(u); }; next(); }), stop: async () => speechSynthesis.cancel(), onLine: f => { line = f; return () => { line = null; }; } }; })() : null;
  const downloads = { save: async ({ filename, data }) => { const a = document.createElement('a'), u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); } };
  globalThis.SCHOOL = {
    on: !!API, key: () => key, me: () => me,
    async join(handle) { const r = await call('POST', '/join', { handle }); setKey(r.key); me = { id: r.id, handle: r.handle, admin: false, private: null }; return r; },
    async signIn(k) { const old = key; setKey(k.trim().toUpperCase()); try { me = await call('GET', '/me'); return me; } catch (e) { setKey(old); throw e; } },
    async remove() { if (key) await call('DELETE', '/me'); setKey(null); me = null; }, signOut() { setKey(null); me = null; }
  };
  window.claude = { use: async n => { if (n === 'tts') return speech; if (n === 'downloads') return downloads; if (!API || (n !== 'db' && n !== 'user')) return null; await ready; return n === 'db' ? db : user; } };
})();
