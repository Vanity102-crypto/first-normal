"""The top of a game page: the film, then sharp pictures, then the posters. Same bones for every game, its own colors and name."""
import os,re,subprocess,html
from sshots import S as SHOTS
from data import R,NAME,ART,D,mark,play
q=lambda s:html.escape(html.unescape(s),quote=True);e=lambda s:html.escape(s,quote=False)
FRAME={'proper-conduct','extinction-run','cartographers-table','novares','the-draw','copy-it-wrong','from-zero','flyting','fractal','old-blood','blot','model-citizen','spiral','waterlogged'}
CSS='<link rel="stylesheet" href="../games/show.css">'
def fonts(k):
    f=[]
    if os.path.exists(R+f'games/f/{k}.woff2'): f.append((k,k))
    if k=='visiting-hours': f.append(('Vh','visiting-hours'))
    f.append(('Rb','hand'));f.append(('Pix','pix-700'));f.append(('Al','../../poems/al-700'))
    return ''.join(f"@font-face{{font-family:'{a}';src:url(../games/f/{b}.woff2);font-display:swap}}" for a,b in f)
def thumb(k,i):
    s=R+f'{k}/img/s{i}.webp';t=R+f'{k}/img/t{i}.webp'
    if not os.path.exists(t) or os.path.getmtime(t)<os.path.getmtime(s): subprocess.run(['ffmpeg','-v','error','-y','-i',s,'-vf','scale=352:220:flags=lanczos','-c:v','libwebp','-quality','80',t],check=True)
def top(k,bar,go='Play',more=''):
    n=NAME[k];L=SHOTS[k];m=re.sub(r'src="(?!data|\.\.)','src="../',mark(k)).replace(f'src="../{k}/','src="');say=D[k][1]
    for i in range(len(L)): thumb(k,i+1)
    P=[p for p in(k,k+'-2') if os.path.exists(R+f'posters/img/{p}.webp')]
    tr=f'<button role="tab" aria-selected="true" tabindex="0" aria-label="The film"><img src="img/t1.webp" width="352" height="220" alt=""><svg width="34" height="38" viewBox="0 0 34 38"><path d="M4 3l27 16L4 35z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/></svg></button>'
    tr+=''.join(f'<button role="tab" aria-selected="false" tabindex="-1" aria-label="{q(c)}" data-src="img/s{i+1}.webp"><img src="img/t{i+1}.webp" width="352" height="220" alt=""></button>' for i,(_,_t,c) in enumerate(L))
    if P: tr+=f'<button class="pp" role="tab" aria-selected="false" tabindex="-1" aria-label="{"The posters. Free to print." if len(P)>1 else "The poster. Free to print."}" data-posters="{" ".join(P)}"><img src="../posters/img/{P[0]}.webp" width="640" height="960" loading="lazy" alt=""></button>'
    return f'<section id="tp" class="{"frame" if k in FRAME else "full"}{" plate" if k=="visiting-hours" else ""}" style="--s:{ART[k][0]};--i:{ART[k][1]}" data-film="{int(os.path.exists(R+f"{k}/img/loop.mp4"))}">{bar}<div id="tw"><img class="on" src="img/s1.webp" width="1600" height="1000" alt="{q(n)}"></div><div id="tx"><h1 class="mk">{m}</h1><p id="ty" aria-live="polite">{e(say)}</p><div class="tg"><a class="tb" href="{play(k,"../")}" data-tap="{k}:play">{go}</a><a class="tb o" href="download/">Download</a>{more}<b class="ct" data-count="{k}"></b></div></div><div id="tr" role="tablist" aria-label="See the game">{tr}</div><button id="tf" type="button" aria-label="Next picture" hidden></button></section>'
JS='<script src="../games/vid.js"></script><script src="../games/show.js"></script><script src="../games/glide.js" defer></script>'
