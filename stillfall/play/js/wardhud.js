// The wolf's health, across the top of the screen while you fight him: a thin white bar in three parts, one for each head. No words: Callum wants none anywhere in the flying.
// Each time you break one of his rings a head goes out and its part goes dark: it flashes, shakes, then drains, with a warm ghost of it trailing behind.
// Left head first, then the right, then the middle, the same order his heads go to sleep in (wolf.js burst()).
// Shown only from the moment he wakes until a little after he sleeps. Under the cinematic bars when they are on.
import { RING, LINKS } from './wolf.js';
const CSS = `#wdHp{position:fixed;left:50%;top:calc(16px + env(safe-area-inset-top));transform:translateX(-50%);width:min(440px,64vw);z-index:6;pointer-events:none;opacity:0;transition:opacity .9s,top .6s;font-family:Jost,Futura,"Century Gothic",system-ui,sans-serif;color:#fff;text-align:center}
.cine #wdHp{top:calc(var(--bar,0vh) + 14px)}
#wdHp.on{opacity:1}
#wdHp .r{display:flex;gap:7px;height:5px}
#wdHp .s{position:relative;flex:1;background:rgba(255,255,255,.13);box-shadow:0 0 0 .5px rgba(255,255,255,.18),0 1px 8px rgba(0,0,0,.35)}
#wdHp .s i,#wdHp .s u{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:left;transition:transform .9s cubic-bezier(.6,0,.3,1) .28s}
#wdHp .s u{background:#ffb27a;box-shadow:0 0 10px #ff7a2a;transition-duration:1.7s;transition-delay:.5s}
#wdHp .s i{background:#fff;box-shadow:0 0 8px rgba(255,255,255,.65),0 0 18px rgba(255,110,40,.45)}
#wdHp .s em{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;transform:rotate(45deg) scale(1.25,1.25);background:#ffb36a;box-shadow:0 0 8px #ff7a2a,0 0 16px #ff3d10;transition:opacity .8s .3s,background .8s .3s}
#wdHp .s.d i,#wdHp .s.d u{transform:scaleX(0)!important}
#wdHp .s.d em{background:#3a211b;box-shadow:none;opacity:.7}
#wdHp .s.f{animation:wdF .55s ease-out}
#wdHp.k .r{animation:wdK .5s ease-out}
#wdHp.e .s:not(.d) i{animation:wdP 1.4s ease-in-out infinite}
@keyframes wdF{0%{background:#fff;box-shadow:0 0 22px #fff,0 0 44px #ffd2a0}40%{background:#ffd9b0}100%{}}
@keyframes wdK{0%{transform:translate(0,0)}15%{transform:translate(-7px,2px)}30%{transform:translate(6px,-2px)}45%{transform:translate(-4px,1px)}60%{transform:translate(3px,0)}80%{transform:translate(-1px,0)}100%{transform:translate(0,0)}}
@keyframes wdP{0%,100%{opacity:1}50%{opacity:.55}}
@media(max-width:640px){#wdHp{width:72vw}body:not(.cine) #wdHp{top:calc(64px + env(safe-area-inset-top))}#wdHp .r{height:4px;gap:5px}}
body.wdf #prog{opacity:0}`;

// which part of the bar goes with which head: left, middle, right. Heads sleep 0 then 2 then 1
export function WardHud(w) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const d = document.createElement('div'); d.id = 'wdHp'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<div class="r">${'<div class="s"><u></u><i></i><em></em></div>'.repeat(3)}</div>`; document.body.append(d);
  const S = [...d.querySelectorAll('.s')], H = { on: false, shown: 0, down: [0, 0, 0], part: [1, 1, 1], t: 0, off: 0 };
  // play: whether a flight is on (not the menu or the river), see: the page that shows him on his own
  H.tick = (dt, play) => {
    const on = (play || w.see) && w.b && (w.st === 'wake' && w.T > 0.9 || w.st === 'fight' || w.st === 'beaten' && w.T < 2.6) && !(w.over && !w.see);
    if (on !== H.on) { H.on = on; d.classList.toggle('on', on); document.body.classList.toggle('wdf', on); }
    // which heads are down. A head that was down and is not now (a fresh try, or the viewer waking him) fills back in
    const dn = [w.sl[0] > 0.5 && w.st !== 'sleep' && w.st !== 'wake', w.sl[1] > 0.5 && w.st !== 'sleep' && w.st !== 'wake', w.sl[2] > 0.5 && w.st !== 'sleep' && w.st !== 'wake'];
    if (w.st === 'beaten') dn.fill(true); else if (w.st === 'fight' || w.st === 'wake') for (let i = 0; i < 3; i++) dn[i] = w.slT[i] > 0.5 && w.st === 'fight';
    for (let i = 0; i < 3; i++) if (dn[i] !== !!H.down[i]) { H.down[i] = dn[i] ? 1 : 0; const s = S[i]; s.classList.toggle('d', dn[i]); if (dn[i] && on) { s.classList.remove('f'); void s.offsetWidth; s.classList.add('f'); d.classList.remove('k'); void d.offsetWidth; d.classList.add('k'); } }
    // each time his chain cracks, that head's part goes down by one piece
    { const r = w.st === 'fight' ? w.rings.find((o) => o.on) : null, h = r ? RING.head[r.i] : -1; for (let i = 0; i < 3; i++) { const v = i === h && r.n ? 1 - r.n / (w.chill ? 2 : LINKS) : 1; if (v !== H.part[i]) { if (v < H.part[i] && !dn[i]) { d.classList.remove('k'); void d.offsetWidth; d.classList.add('k'); } H.part[i] = v; for (const e of S[i].querySelectorAll('i,u')) e.style.transform = v < 1 ? `scaleX(${v.toFixed(3)})` : ''; } } }
    // the last part pulses while it is all that is left
    d.classList.toggle('e', H.down.reduce((a, b) => a + b, 0) === 2);
  };
  return H;
}
