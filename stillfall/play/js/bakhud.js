// The Bakunawa's hold on the moon, across the top of the screen: its name, and seven small moons on a line. Each gong you ring fills one with light and cracks the line under it.
// It is the same bar the warden has (wardhud.js), turned round: his goes dark, the moons here come back. Shown from the moment it rears until the moon is free.
const CSS = `#bkHp{position:fixed;left:50%;top:calc(16px + env(safe-area-inset-top));transform:translateX(-50%);width:min(440px,64vw);z-index:6;pointer-events:none;opacity:0;transition:opacity .9s,top .6s;font-family:Jost,Futura,"Century Gothic",system-ui,sans-serif;color:#fff;text-align:center}
.cine #bkHp{top:calc(var(--bar,0vh) + 14px)}
#bkHp.on{opacity:1}
#bkHp b{display:block;font-weight:500;font-size:12px;letter-spacing:.42em;margin-right:-.42em;text-transform:uppercase;opacity:.86;text-shadow:0 0 10px rgba(0,0,0,.7),0 0 22px rgba(90,190,255,.35);margin-bottom:8px;white-space:nowrap}
#bkHp .r{display:flex;gap:5px;height:5px;align-items:center}
#bkHp .s{position:relative;flex:1;height:100%;background:rgba(255,255,255,.12);box-shadow:0 0 0 .5px rgba(255,255,255,.16),0 1px 8px rgba(0,0,0,.4)}
#bkHp .s i,#bkHp .s u{position:absolute;inset:0;transform-origin:left;transition:transform .9s cubic-bezier(.6,0,.3,1) .2s}
#bkHp .s u{background:#7fd6ff;box-shadow:0 0 10px #38a8ff;transition-duration:1.7s;transition-delay:.45s}
#bkHp .s i{background:#fff;box-shadow:0 0 8px rgba(255,255,255,.65),0 0 18px rgba(80,180,255,.5)}
#bkHp .s em{position:absolute;left:50%;top:50%;width:11px;height:11px;margin:-5.5px 0 0 -5.5px;border-radius:50%;background:#0a121c;box-shadow:0 0 0 1px rgba(255,255,255,.42),0 0 7px rgba(0,0,0,.6);transition:background .8s .3s,box-shadow .8s .3s}
#bkHp .s.d i,#bkHp .s.d u{transform:scaleX(0)}
#bkHp .s.d em{background:radial-gradient(circle at 40% 38%,#fffdf0,#ffe9b8 60%,#e8c98a);box-shadow:0 0 9px #ffe2a0,0 0 20px rgba(255,214,140,.6)}
#bkHp .s.f{animation:bkF .55s ease-out}
#bkHp.k .r{animation:bkK .5s ease-out}
#bkHp.e .s:not(.d) i{animation:bkP 1.2s ease-in-out infinite}
@keyframes bkF{0%{background:#fff;box-shadow:0 0 22px #fff,0 0 44px #bfe8ff}100%{}}
@keyframes bkK{0%,100%{transform:none}15%{transform:translate(-7px,2px)}30%{transform:translate(6px,-2px)}45%{transform:translate(-4px,1px)}60%{transform:translate(3px,0)}}
@keyframes bkP{0%,100%{opacity:1}50%{opacity:.45}}
@media(max-width:640px){#bkHp{width:72vw}body:not(.cine) #bkHp{top:calc(64px + env(safe-area-inset-top))}#bkHp b{font-size:10px;letter-spacing:.34em;margin-right:-.34em;margin-bottom:6px}#bkHp .r{height:4px;gap:4px}#bkHp .s em{width:9px;height:9px;margin:-4.5px 0 0 -4.5px}}
body.bkf #prog,body.bkf2 #prog{opacity:0}
#bkHp.ice .s u{background:#c9f0ff;box-shadow:0 0 10px #8fdcff}#bkHp.ice .s i{background:#e9f8ff;box-shadow:0 0 8px rgba(220,245,255,.7),0 0 18px rgba(120,210,255,.5)}#bkHp.ice .s em{border-radius:2px;transform:rotate(45deg);background:#d8f2ff}#bkHp.ice .s.d em{background:radial-gradient(circle at 40% 38%,#fff3d0,#ffb347 60%,#e2571e);box-shadow:0 0 9px #ffb060,0 0 20px rgba(255,140,60,.6)}`;
export function BakHud(b, name = 'Bakunawa', o = {}) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const d = document.createElement('div'); d.id = 'bkHp'; if (o.cls) d.className = o.cls; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<b></b><div class="r">${'<div class="s"><u></u><i></i><em></em></div>'.repeat(7)}</div>`; d.children[0].textContent = name; document.body.append(d);
  const S = [...d.querySelectorAll('.s')], H = { on: false, n: 0 };
  H.tick = (dt, play) => {
    const on = play && (o.on ? o.on(b) : b.st === 'climb' && b.T > 14.5 || b.st === 'dark' || b.st === 'shards' || b.st === 'maw' || b.st === 'free' && b.T < 5) && !b.over; if (on !== H.on) { H.on = on; d.classList.toggle('on', on); document.body.classList.toggle(o.cls ? 'bkf2' : 'bkf', on || play && b.hold); }
    if (b.rung !== H.n) { S.forEach((s, i) => { const v = i < b.rung; if (v && i >= H.n && on) { s.classList.remove('f'); void s.offsetWidth; s.classList.add('f'); d.classList.remove('k'); void d.offsetWidth; d.classList.add('k'); } s.classList.toggle('d', v); }); H.n = b.rung; d.classList.toggle('e', b.rung === 6); }
  };
  return H;
}
