R='/fnw/fn/stillfall/play/'
import subprocess
g=lambda p:subprocess.run(['git','-C','/fnw/fn','show','c464597:stillfall/play/'+p],capture_output=True,check=True).stdout.decode()
s=g('js/main.js')
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
r("const seed = (i) => 1000 + i * 77 + lap * 7919;","""let daily = null; // today's fall: one world, the same course for everybody, and the autopilot's own score to beat
const seed = (i) => 1000 + i * 77 + (daily ? daily.n : lap) * 7919;
const today = () => { const d = new Date(), n = Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); return { n, w: n % 6 }; };
function par() { // fly it once without drawing it
  const q = newState(s0), it = build(WORLDS[world], s0, seed(world)), c = { i: 0 }, inp = { fall: false, steer: 0, dash: 0 }; q.x = pathX(q.s); q.y = height(q.x, q.s) + 34;
  for (let k = 0; k < 40000 && q.s < s0 + LEN - 40; k++) { if (k % 12 === 0) { inp.fall = pilot(q); let t = null; for (let i = c.i; i < it.length; i++) { const o = it[i]; if (o.s > q.s + 170) break; if (o.on && o.s > q.s + 14 && (o.t === 'mote' || o.t === 'gate')) { t = o; break; } } inp.steer = t ? clamp((t.x - q.x) / 14, -1, 1) : clamp((pathX(q.s + 60) - q.x) / 20, -1, 1); } step(q, inp, it, c, () => {}, { zen: true, drain: 0 }); } return Math.max(4000, q.score); }
const MED = [['gold', 1.2], ['silver', 0.8], ['bronze', 0.45]], medal = (sc) => MED.find(([, k]) => sc >= daily.par * k)?.[0] || '';
function dailyEnd() {
  const sc = Math.round(p.score), old = save.daily?.n === daily.n ? save.daily.best : 0, m = medal(sc), nb = sc > old; if (nb) { save.daily = { n: daily.n, best: sc, m }; store(); }
  const t = Math.round(run.t), next = MED.slice().reverse().find(([, k]) => sc < daily.par * k); mode = 'end'; $('hud').classList.remove('on'); tip(''); document.querySelector('#end h2').textContent = m ? 'Today, ' + m : 'Today, done'; document.querySelector('#end h2+p').textContent = WORLDS[world].name;
  stat([[sc.toLocaleString('en-US'), 'score'], [`${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`, 'in flight'], [run.perfect, 'perfect landings'], [Math.max(old, sc).toLocaleString('en-US'), 'your best today']]);
  $('eTxt').textContent = next ? `${Math.ceil(daily.par * next[1]).toLocaleString('en-US')} gets you ${next[0]}. New fall tomorrow.` : 'That is the top medal. New fall tomorrow.'; $('bShare').hidden = false; $('bShare').textContent = 'Copy my result';
  $('bShare').onclick = () => navigator.clipboard?.writeText(`Stillfall, today's fall\\n${WORLDS[world].name}: ${sc.toLocaleString('en-US')}${m ? ', ' + m : ''}\\nhttps://vanity102-crypto.github.io/first-normal/stillfall/`).then(() => { $('bShare').textContent = 'Copied'; }, () => { $('bShare').textContent = 'Could not copy'; });
  show('end'); snd.hush?.();
}""")
r("function launch(i, o = {}) {\n","function launch(i, o = {}) {\n  daily = o.daily ? today() : null;\n")
r("lc = null; snapCam(); snd.w = i;","lc = null; if (daily) daily.par = par(); snapCam(); snd.w = i;")
r("card(WORLDS[i].name, WORLDS[i].line); hint = !save.taught && i === 0 && !o.drift ? 1 : 0;","card(daily ? 'Today: ' + WORLDS[i].name : WORLDS[i].name, daily ? `Gold is ${Math.ceil(daily.par * MED[0][1]).toLocaleString('en-US')}` : WORLDS[i].line); hint = !save.taught && (i === 0 || daily) && !o.drift ? 1 : 0;")
r("if (mode === 'play') record();\n","if (mode === 'play') record();\n  if (mode === 'play' && daily) { dailyEnd(); return; }\n")
r("if (endT > 8 && mode === 'play') { mode = 'end';","if (endT > 8 && mode === 'play') { mode = 'end'; document.querySelector('#end h2').textContent = 'You let go'; document.querySelector('#end h2+p').textContent = 'Six worlds, one long fall.'; $('bShare').hidden = true;")
r("!(world === 5 && !drift && !auto) && p.s","!daily && !(world === 5 && !drift && !auto) && p.s")
exec(open('/fnw/stilldaily2.py').read())
open(R+'js/main.js','w').write(s)
h=g('index.html');a='<button class="lnk" id="bDrift">';assert a in h
h=h.replace(a,'<button class="lnk" id="bDay">Today\'s fall</button>'+a).replace('<button class="go" id="bAgain">Fly again</button>','<button class="go" id="bAgain">Fly again</button><button class="lnk" id="bShare" hidden>Copy my result</button>')
open(R+'index.html','w').write(h)
