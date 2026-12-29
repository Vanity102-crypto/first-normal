// How much of Klin is left, across the top of the screen. Not a word: a line of his own light in five lengths, three for the worlds he hides in and two for his star, with a spark in the middle of it
// for his eye. A lamp put out inside a world takes a bite out of the length you are on, and breaking the core takes the rest of it.
const CSS = `#klHp{position:fixed;left:50%;top:calc(18px + env(safe-area-inset-top));transform:translateX(-50%);width:min(560px,70vw);z-index:6;pointer-events:none;opacity:0;transition:opacity 1.1s,top .6s}
.cine #klHp{top:calc(var(--bar,0vh) + 16px)}
#klHp.on{opacity:1}
#klHp .r{display:flex;gap:4px;height:7px;transform:skewX(-28deg)}
#klHp .s{position:relative;flex:1;height:100%;background:rgba(10,12,28,.55);box-shadow:0 0 0 1px rgba(190,210,255,.26),0 1px 10px rgba(0,0,0,.5);overflow:hidden}
#klHp .s.h{flex:1.25}
#klHp .s i,#klHp .s u{position:absolute;inset:0;transform-origin:left;transform:scaleX(var(--v,1));transition:transform .5s cubic-bezier(.5,0,.2,1)}
#klHp .s u{background:#ff8a3a;transition-duration:1.5s;transition-delay:.35s}
#klHp .s i{background:linear-gradient(180deg,#f4f8ff,#8fb4ff 55%,#5d6fe0)}
#klHp .s.h i{background:linear-gradient(180deg,#fff,#a8fff4 50%,#38c8c8)}
#klHp .g{position:absolute;inset:-7px -14px;background:radial-gradient(closest-side,rgba(120,150,255,.30),transparent);z-index:-1}
#klHp.f .r{animation:klK .6s ease-out}
#klHp.f .g{animation:klG .9s ease-out}
#klHp.e .s i{animation:klP .9s ease-in-out infinite}
@keyframes klK{0%{filter:brightness(4)}15%{transform:skewX(-28deg) translate(-9px,2px)}30%{transform:skewX(-28deg) translate(8px,-2px)}50%{transform:skewX(-28deg) translate(-5px,1px)}100%{filter:none}}
@keyframes klG{0%{background:radial-gradient(closest-side,rgba(255,180,90,.9),transparent)}}
@keyframes klP{50%{opacity:.5}}
@media(max-width:640px){#klHp{width:74vw}body:not(.cine) #klHp{top:calc(66px + env(safe-area-inset-top))}#klHp .r{height:5px}}
body.klf #prog{opacity:0}`;
export function KlinHud(b) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const d = document.createElement('div'); d.id = 'klHp'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<div class="g"></div><div class="r">${[0, 0, 0, 1, 1].map((h) => `<div class="s${h ? ' h' : ''}"><u></u><i></i></div>`).join('')}</div>`; document.body.append(d); const S = [...d.querySelectorAll('.s')], H = { on: false, v: -1 };
  // the last length goes first: the line gets shorter toward its left end
  H.tick = (dt, play) => { const on = play && !b.over && (b.st === 'rise' ? b.T > 11.6 : b.st === 'free' ? b.T < 3 : b.st !== 'off' && b.st !== 'calm'); if (on !== H.on) { H.on = on; d.classList.toggle('on', on); } document.body.classList.toggle('klf', !!(play && b.st !== 'off')); const v = b.hp * 5; if (Math.abs(v - H.v) < 1e-4) return; const less = H.v >= 0 && v < H.v; H.v = v; S.forEach((s, i) => s.style.setProperty('--v', Math.max(0, Math.min(1, v - (4 - i))).toFixed(3))); d.classList.toggle('e', v > 0 && v <= 1); if (less && on) { d.classList.remove('f'); void d.offsetWidth; d.classList.add('f'); } };
  return H;
}
