import json,html,os,shutil,re
import pages;from pages import R,U,COL,NAME,THUMB
e=lambda s:html.escape(s,quote=False);q=lambda s:html.escape(s,quote=True)
kb=lambda p:round(os.path.getsize(R+p)/1024)
z=lambda k:kb(f'{k}/download/{k}-offline.zip')
# id: ink, line, label, groups, phone, offline, KB, updated, extra words to search, wordmark size
D={
'stillfall':('#2a1020','Hold to fall, let go to float. Eleven worlds, one long drop.','Flying','quick',1,1,None,'2026-12-23','sand dunes calm speed 3d',1),
'fractal':('#1a1712','Hold every town. Stretch too far and it all breaks.','Strategy, daily','quick strategy',1,1,None,'2026-12-23','map triangles supply leaderboard',1),
'dept-of-buttons':('#14121a','Two red buttons, one sweating guy. You are the guy.','Choices','quick story silly',1,1,z('dept-of-buttons'),'2026-12-23','peter panic would you rather dilemma endings funny',1),
'extinction-run':('#0f2414','Draw a creature that can survive the end of the world. Ten times.','Card run','quick long learn strategy',1,1,z('extinction-run'),'2026-12-23','crayon biology dinosaur roguelike science evolution',1),
'flyting':('#fbf3e0','A duel fought in insults, and the insults have to rhyme.','Word game, daily','quick silly',1,1,z('flyting'),'2026-12-23','poetry rap battle rhyme verse',1),
'flop-trot':('#fffdf4','A stitched doll goes for a walk. You ruin it.','Toy','quick silly',1,1,z('flop-trot'),'2026-12-23','ragdoll physics funny',1),
'kemetropolis':('#ffe9b0','The Ballad of Kep. He pushes the sun uphill for rich people.','Story','long story',0,1,z('kemetropolis'),'2026-12-23','egypt pixel cyberpunk frog boss',1),
'terminus':('#15120f','You fell asleep on the last train. You woke up somewhere with owls running the post.','Tycoon','long strategy story',0,1,z('terminus'),'2026-11-25','metro subway trains animals money business',1),
'old-blood':('#fff1d8','Three beasts nobody wanted, marching to a siege.','Tactics','long strategy story',1,1,z('old-blood'),'2026-10-30','monsters creatures clay siege karpi',1),
'static-shift':('#ffa51f',"Twelve to six. Two doors. One thing that isn't clocked in.",'Horror','quick',1,1,z('static-shift'),'2026-09-01','scary cameras night guard security',1),
'school':('#1b1a17','Write a law. Watch people get around it.','History, forum','long learn strategy',1,0,None,'2026-12-23','rome inca government law simulation class teacher',1),
'cartographers-table':('#0d2226','Paint a world one pixel at a time, then let it go wrong.','Map maker','make long',0,1,z('cartographers-table'),'2026-12-19','worldbuilding alternate history nations',1),
'the-draw':('#f3fbf8','Nobody picks where they grow up.','Real data','learn',1,1,z('the-draw'),'2026-10-30','map census county income usa opportunity',1),
'novares':('#2b2115','Get better as a long road, with company.','Habit app','apps',1,1,z('novares'),'2026-10-07','fitness sketchbook push ups self improvement',1),
'spiral':('#2a1a0f','A focus timer in 17 KB, for Android.','Android app','apps',1,1,17,'2026-12-15','pomodoro clock study pendulum',1),
'waterlogged':('#edebe2','See the water behind your AI prompts.','Browser extension','apps learn',0,1,None,'2026-12-23','chrome environment ai usage',1)}
LOGO={'stillfall':'stillfall/img/logo.svg','dept-of-buttons':'dept-of-buttons/img/logo.svg','kemetropolis':'kemetropolis/img/logo.png','flop-trot':'flop-trot/img/logo.png','school':'school/logo.svg','spiral':'spiral/img/logo.svg','waterlogged':'waterlogged/img/logo.svg'}
SZ={'fractal':1,'extinction-run':.84,'flyting':1.22,'terminus':1.12,'old-blood':.98,'static-shift':1.04,'cartographers-table':.62,'the-draw':1.05,'novares':1.08}
COVER={'fractal':'games/img/fractal.jpg','school':'games/img/school.jpg','spiral':'games/img/spiral.jpg','waterlogged':'games/img/waterlogged.jpg'}
ICON={'fractal':'fractal/icons/icon-512.png','school':'school/icon.png'}
CR=['#fff7c9','#ffe07a','#ffd0b0','#d9f5c2','#c4f0ee','#cfe4ff','#e5d6ff','#ffd3e6']
def mark(k):
    if k in LOGO: return f'<img src="../{LOGO[k]}" alt="{q(NAME[k])}">'
    t=e(NAME[k])
    if k=='extinction-run': t=''.join(f'<i style="color:{CR[i%8]};rotate:{(-5,4,-3,5)[i%4]}deg">{c}</i>' if c!=' ' else ' ' for i,c in enumerate(NAME[k]));t=f'<span style="white-space:nowrap">{t}</span>'
    return f'<span style="font-family:\'{k}\',Jost,sans-serif;font-size:{SZ[k]}em"{" aria-label=Extinction&#32;Run" if k=="extinction-run" else ""}>{t}</span>'
cover=lambda k:COVER.get(k,f'{k}/img/cover.jpg');icon=lambda k:ICON.get(k,f'{k}/img/icon.png')
size=lambda n:'' if n is None else (f'{n/1024:.1f} MB' if n>=1000 else f'{n} KB')
def tile(k):
    ink,line,lab,gr,ph,off,n,up,ws,_=D[k];c=COL[k]
    bits=[lab,'phone too' if ph else 'computer']+([size(n)] if n else [])
    return f'''<li class="g" data-k="{k}" data-n="{q(NAME[k])}" data-g="{gr}" data-p="{ph}" data-o="{off}" data-s="{n or 99999}" data-u="{up}" data-w="{q((NAME[k]+' '+line+' '+lab+' '+ws).lower())}"><a href="../{k}/" data-go="{k}" data-c="{c}" style="--b:{c};--i:{ink}"><span class="hd"><span class="mk">{mark(k)}</span><span class="ln">{e(line)}</span></span><span class="pic"><img src="../{cover(k)}" width="900" height="562" loading="lazy" alt=""><canvas class="ed" data-e="{k}" data-b="{c}" aria-hidden="true"></canvas></span><span class="ft"><img src="../{icon(k)}" width="34" height="34" loading="lazy" alt=""><span>{e(', '.join(bits))}</span></span></a></li>'''
fonts=''.join(f'@font-face{{font-family:"{k}";src:url(f/{k}.woff2);font-display:swap}}' for k in ['fractal','terminus','old-blood','static-shift','cartographers-table','the-draw','novares'])+'@font-face{font-family:"flyting";src:url(../flyting/fonts/gotisch-900.woff2);font-display:swap}@font-face{font-family:"extinction-run";src:url(../extinction-run/fonts/display.woff2);font-display:swap}'
JO='@font-face{font-family:Jost;src:url(%sf/jost-400.woff2);font-weight:400;font-display:swap}@font-face{font-family:Jost;src:url(%sf/jost-600.woff2);font-weight:600;font-display:swap}@font-face{font-family:Pix;src:url(%sf/pix-700.woff2);font-display:swap}'
S=[ # coming up: icon, name, stage, text, link
('extinction-run/img/icon.png','Extinction Run, together','Being tested','A daily assignment everybody gets, and a class wall where the creatures you finish hang up.','../extinction-run/','Play it alone for now'),
('flyting/img/icon.png','Flyting against real people','Being tested','Leave an insult on an open seat and see who sits down. Five lines each.','../flyting/','Practice on the rivals'),
('games/soon/paradollia.png','Paradollia','Being built','There are no wrong answers in Paradollia. I am making this one by hand, so it gets here when it gets here.','../#paradollia','See the wall'),
('games/soon/headgate.png','Headgate','Being written','The Popol Vuh as a Wild West tall tale. A book first.','../#headgate','Read about it'),
('games/soon/crime.png','The Perfect Crime','Being written','My first novel. Notebooks before typing.','../#crime','Read about it'),
('games/soon/dayboat.png','Dayboat','Samples on the way','A heavy tee, made in the USA. Small mark on the front, hand drawn spirals on the back.','../#shirt','Build one')]
os.makedirs(R+'games/soon',exist_ok=True)
from PIL import Image
for a,b in (('Paradollia','paradollia'),('Headgate','headgate'),('PerfectCrime','crime'),('Dayboat','dayboat')): Image.open(f'/fnw/kit/{a}/{a}-icon-512.png').convert('RGB').resize((256,256),1).save(R+f'games/soon/{b}.png')
soon=''.join(f'<li><img src="../{i}" width="96" height="96" loading="lazy" alt=""><div><h3>{e(n)}</h3><p>{e(t)}</p><a href="{l}">{e(lt)}</a></div><b>{e(st)}</b></li>' for i,n,st,t,l,lt in S)
LOG=[('December 23',["Extinction Run joins the shelf.","Flyting gets woodcut faces and a new insult every day.","Stillfall and First Normal Forum open.","Peter Panic is now Dept. of Buttons.","Fractal launches with a daily run and a board."]),('December 19',["Cartographer's Table, newest version."]),('December 15',["Spiral for Android."])]
log=''.join(f'<li><time>{a}</time>'+''.join(f'<p>{e(x)}</p>' for x in b)+'</li>' for a,b in LOG)
chips=[('all','Everything'),('quick','Quick'),('long','Long'),('strategy','Strategy'),('story','Story'),('silly','Silly'),('learn','Learn something'),('make','Make something'),('apps','Apps')]
data={k:dict(n=NAME[k],c=COL[k],i=D[k][0],l=D[k][1],t=D[k][2],m=mark(k),p=cover(k),o=('spiral/' if k=='spiral' else 'waterlogged/' if k=='waterlogged' else 'school/' if k=='school' else k+'/play/'),b={'spiral':'Get it','waterlogged':'Get it','the-draw':'Open it','novares':'Open it','cartographers-table':'Open it','school':'Open it'}.get(k,'Play')) for k in D}
desc="Sixteen free games, toys and apps. Play them in your browser, or take them offline."
first='stillfall';f=data[first]
page=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>first normal games</title>
<meta name="description" content="{desc}"><link rel="canonical" href="{U}games/"><meta property="og:type" content="website"><meta property="og:title" content="first normal games"><meta property="og:description" content="{desc}"><meta property="og:url" content="{U}games/"><meta property="og:image" content="{U}games/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#1b1a17"><link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png">
<style>{JO%(('',)*3)}{fonts}
*{{box-sizing:border-box;min-width:0}}html{{scroll-behavior:smooth;scroll-padding-top:20px}}body{{margin:0;background:#1b1a17;color:#fbf8f2;font:19px/1.45 Jost,system-ui,sans-serif;overflow-x:clip}}a{{color:inherit}}h1,h2,h3,p,ul{{margin:0;padding:0}}ul{{list-style:none}}button,input,select{{font:inherit;color:inherit}}[hidden]{{display:none!important}}
.in{{padding-inline:max(16px,4vw);max-width:1560px;margin-inline:auto}}:focus-visible{{outline:3px solid currentColor;outline-offset:3px}}.vh{{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}
h2{{font-size:clamp(34px,4.4vw,62px);font-weight:600;line-height:1;letter-spacing:-.02em}}
.edge{{display:block;width:100%;height:clamp(84px,11vw,160px);margin-block:-1px}}
.btn{{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:58px;padding:10px 30px;border:0;font-size:21px;font-weight:600;text-decoration:none;cursor:pointer;background:var(--i);color:var(--b)}}.btn.o{{background:none;color:inherit;box-shadow:inset 0 0 0 2px currentColor}}.btn:hover{{filter:brightness(1.15)}}
/* the front of the shop wears whatever game is in the window */
.win{{background:var(--b);color:var(--i);transition:background .18s}}
.top{{display:flex;align-items:center;gap:4px 26px;padding-block:14px;flex-wrap:wrap}}.top a{{display:flex;align-items:center;min-height:44px;text-decoration:none}}.top a:hover{{text-decoration:underline;text-underline-offset:5px}}.top .w{{font:700 25px/1 Pix,Jost;gap:12px;font-feature-settings:"liga" 0;margin-right:auto}}
.show{{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:26px clamp(28px,4vw,72px);align-items:center;padding-block:clamp(20px,3vw,44px) 26px;min-height:min(66vh,620px)}}
.show .mk{{height:clamp(110px,13vw,190px);font-size:clamp(52px,6.4vw,104px);margin-bottom:20px}}.mk{{display:flex;align-items:center;line-height:.94}}.mk img{{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;object-position:left}}.show .mk img{{height:100%}}.mk i{{font-style:normal;display:inline-block}}
.show p{{font-size:clamp(21px,1.9vw,28px);line-height:1.3;max-width:26ch;min-height:2.6em}}.show .why{{font-size:18px;min-height:0;margin-bottom:12px}}.go{{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}}
.show .shot{{display:block;aspect-ratio:16/10;overflow:hidden;background:#0003}}.shot img{{width:100%;height:100%;object-fit:cover;display:block}}
#dice svg{{width:26px;height:26px}}.spin #dice svg{{animation:sp .4s linear infinite}}@keyframes sp{{to{{rotate:360deg}}}}
.find{{display:grid;gap:18px;padding-block:clamp(26px,4vw,56px) 24px}}.fr{{display:flex;flex-wrap:wrap;gap:14px 30px;align-items:center}}.fr h2{{margin-right:auto}}
#s{{width:min(100%,340px);min-height:52px;background:#fbf8f2;color:#1b1a17;border:0;padding:8px 18px}}#s::placeholder{{color:#5f594d}}select{{min-height:52px;background:#1b1a17;border:2px solid #fbf8f2;padding:6px 14px;cursor:pointer}}
.chips{{display:flex;flex-wrap:wrap;gap:4px 24px}}.chips button{{background:none;border:0;border-bottom:4px solid transparent;padding:8px 0;min-height:44px;cursor:pointer;font-size:20px;color:#cfc8ba}}.chips button:hover{{color:#fbf8f2}}.chips button[aria-pressed=true]{{color:#fbf8f2;border-color:#e2b13c}}.tick{{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}}.tick input{{width:22px;height:22px;accent-color:#e2b13c;margin:0}}
.wall{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,390px),1fr));gap:clamp(12px,1.4vw,22px)}}
.g a{{display:flex;flex-direction:column;height:100%;background:var(--b);color:var(--i);text-decoration:none;overflow:hidden}}.hd{{display:grid;gap:12px;padding:22px 24px 14px;flex:1;align-content:space-between}}.hd .mk{{height:88px;font-size:60px}}.hd .mk img{{height:100%}}.ln{{font-size:20px;line-height:1.3;max-width:30ch;min-height:2.6em}}
.pic{{position:relative;display:block;aspect-ratio:16/10;overflow:hidden}}.pic img{{width:100%;height:100%;object-fit:cover;object-position:top;display:block;transition:scale .35s}}.g a:hover .pic img{{scale:1.04}}.ed{{position:absolute;inset:-1px 0 auto;width:100%;height:52px;transform:scaleY(-1)}}
.wild button{{width:100%;height:100%;min-height:200px;border:3px dashed #8d8676;background:none;cursor:pointer;display:grid;align-content:center;justify-items:center;gap:14px;font-size:clamp(28px,3vw,44px);line-height:1;font-weight:600}}.wild span{{background:#e2b13c;color:#1b1a17;font-size:21px;line-height:1.2;padding:15px 28px}}.wild button:hover{{border-color:#fbf8f2}}
.ft{{display:flex;align-items:center;gap:12px;background:#26241f;color:#fbf8f2;padding:11px 24px;font-size:17px}}.ft img{{display:block}}
#none{{padding:30px 0 60px;font-size:22px}}
.last{{padding-top:clamp(24px,3vw,44px)}}.last ul{{display:flex;gap:16px;overflow-x:auto;padding:16px 4px 6px}}.last a{{display:grid;gap:8px;width:116px;text-decoration:none;font-size:17px;line-height:1.2}}.last img{{width:116px;height:116px;display:block}}
.soon{{background:#e2b13c;color:#1b1a17;padding-block:20px clamp(30px,5vw,70px)}}.soon ul{{margin-top:28px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr));gap:0 60px}}.soon li{{display:grid;grid-template-columns:96px minmax(0,1fr) auto;gap:20px;padding:22px 0;border-top:3px solid #1b1a17;align-items:start}}.soon h3{{font-size:26px;line-height:1.1;margin-bottom:6px}}.soon li>b{{background:#1b1a17;color:#fbf8f2;padding:4px 12px;font-weight:400;font-size:17px;white-space:nowrap}}.soon a{{display:inline-block;margin-top:8px;padding-block:4px;text-underline-offset:4px}}@media(max-width:620px){{.soon li{{grid-template-columns:64px minmax(0,1fr);gap:8px 16px}}.soon li img{{width:64px;height:64px}}.soon li>b{{grid-column:2;justify-self:start;order:-1}}.soon li>img{{grid-row:1/3}}}}
.arch{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:44px clamp(30px,6vw,110px);padding-block:34px 60px}}.arch p{{margin:16px 0 22px;max-width:44ch}}.arch .btn{{--i:#fbf8f2;--b:#1b1a17}}.log li{{border-top:1px solid #6b6557;padding:16px 0}}.log time{{color:#e2b13c}}.log p{{margin:2px 0 0}}.log{{margin-top:20px}}
footer{{color:#cfc8ba}}footer .in{{display:flex;flex-wrap:wrap;gap:4px 28px;padding-block:20px 34px}}footer a{{min-height:44px;display:flex;align-items:center}}footer span{{margin-right:auto;align-self:center}}
@media(max-width:860px){{.show{{grid-template-columns:minmax(0,1fr);min-height:0}}.show .shot{{order:-1}}.show .mk{{height:96px;margin-bottom:12px}}.top{{gap:0 20px}}.top .w{{width:100%}}#s{{width:100%}}.fr h2{{width:100%}}}}
@media(prefers-reduced-motion:reduce){{*{{animation:none!important;transition:none!important;scroll-behavior:auto!important}}}}
</style></head><body>
<div class="win" id="win" style="--b:{f['c']};--i:{f['i']}"><header class="in top"><a class="w" href="../"><img src="icon.png" width="40" height="40" alt="">first normal</a><a href="#games">Games</a><a href="#soon">Coming up</a><a href="../archive/" data-go="house" data-c="#dfe3da">Archive</a></header>
<h1 class="vh">first normal games</h1>
<section class="in show" aria-label="In the window"><div><p class="why" id="why">Today's pick</p><div class="mk" id="wm">{f['m']}</div><p id="wl" aria-live="polite">{e(f['l'])}</p><div class="go"><a class="btn" id="wp" href="../{f['o']}" data-go="{first}" data-c="{f['c']}">{f['b']}</a><a class="btn o" id="wa" href="../{first}/" data-go="{first}" data-c="{f['c']}">More about it</a><button class="btn o" id="dice" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4"/><g fill="currentColor"><rect x="5.500" y="5.500" width="4" height="4"/><rect x="14.500" y="5.500" width="4" height="4"/><rect x="10" y="10" width="4" height="4"/><rect x="5.500" y="14.500" width="4" height="4"/><rect x="14.500" y="14.500" width="4" height="4"/></g></svg>Pick for me</button></div></div>
<a class="shot" id="ws" href="../{first}/" data-go="{first}" data-c="{f['c']}" tabindex="-1" aria-hidden="true"><img src="../{f['p']}" width="1280" height="800" alt=""></a></section></div>
<canvas class="edge" id="we" data-e="{first}" data-a="{f['c']}" data-b="#1b1a17"></canvas>
<main>
<section class="in last" id="last" hidden><h2>Pick up where you left off</h2><ul id="lastl"></ul></section>
<section class="in find" id="games" aria-label="Find a game"><div class="fr"><h2>All of them, all free</h2><label class="vh" for="s">Search the games</label><input id="s" type="search" placeholder="Search: trains, crayon, scary" autocomplete="off"><label><span class="vh">Sort by</span><select id="o"><option value="pick">My order</option><option value="new">Newest changes</option><option value="az">A to Z</option><option value="small">Smallest download</option></select></label></div>
<div class="fr"><div class="chips" id="chips" role="group" aria-label="Kind">{''.join(f'<button type="button" data-f="{a}" aria-pressed="{"true" if a=="all" else "false"}">{b}</button>' for a,b in chips)}</div><label class="tick"><input type="checkbox" id="ph">Plays on a phone</label><label class="tick"><input type="checkbox" id="of">Works offline</label></div><p class="vh" id="cnt" aria-live="polite"></p></section>
<div class="in"><ul class="wall" id="wall">
{chr(10).join(tile(k) for k in D)}
<li class="wild" id="wild"><button type="button">Can't choose?<span>Pick for me</span></button></li></ul><p id="none" hidden>Nothing matches that. <button class="btn o" type="button" id="clr" style="min-height:48px;margin-left:10px">Clear it</button></p></div>
<div style="height:clamp(30px,5vw,70px)"></div><canvas class="edge" data-e="school" data-a="#1b1a17" data-b="#e2b13c"></canvas>
<section class="soon" id="soon"><div class="in"><h2>Coming up</h2><ul>{soon}</ul></div></section>
<canvas class="edge" data-e="house" data-a="#e2b13c" data-b="#1b1a17"></canvas>
<section class="in arch"><div><h2>The archive</h2><p>What the games came from. Creatures, books, machines, a Roblox museum, and the things I stopped on purpose.</p><a class="btn" href="../archive/" data-go="house" data-c="#dfe3da">Go in</a></div><div><h2>What changed</h2><ul class="log">{log}</ul></div></section>
</main><footer><div class="in"><span>Made by first normal</span><a href="../archive/">Archive</a><a href="../">Home</a><a href="../fractal/privacy/">Fractal privacy</a></div></footer>
<script src="edge.js"></script>
<script>
const G={json.dumps(data,separators=(',',':'),ensure_ascii=False)},$=i=>document.getElementById(i),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,K=Object.keys(G);
/* the window */
function put(k,why){{const g=G[k],w=$('win');w.style.setProperty('--b',g.c);w.style.setProperty('--i',g.i);$('wm').innerHTML=g.m;$('wl').textContent=g.l;$('ws').firstElementChild.src='../'+g.p;for(const[i,h]of[['wp',g.o],['wa',k+'/'],['ws',k+'/']]){{const a=$(i);a.href='../'+h;a.dataset.go=k;a.dataset.c=g.c}}$('wp').textContent=g.b;$('wa').hidden=g.o===k+'/';const e=$('we');e.dataset.e=k;e.dataset.a=g.c;if(why)$('why').textContent=why;w.dataset.k=k;if(RM)dispatchEvent(new Event('resize'))}}
const BEST=['stillfall','fractal','dept-of-buttons','extinction-run','flyting','flop-trot','kemetropolis','terminus'],d=new Date(),day=Math.floor((d-d.getTimezoneOffset()*6e4)/864e5);put(BEST[day%BEST.length],"Today's pick");
let busy=0,bag=[];
$('dice').onclick=()=>{{if(busy)return;const now=$('win').dataset.k;bag=bag.filter(k=>k!==now);if(!bag.length)bag=K.filter(k=>k!==now).sort(()=>Math.random()-.5);const hit=bag.pop();if(RM){{put(hit,'How about this one');return}}busy=1;document.body.classList.add('spin');const seq=K.filter(k=>k!==hit&&k!==now).sort(()=>Math.random()-.5).slice(0,6).concat(hit);seq.forEach(k=>{{new Image().src='../'+G[k].p}});let i=0;const step=()=>{{const end=i===seq.length-1;put(seq[i],end?'How about this one':'Hmm');if(end){{busy=0;document.body.classList.remove('spin');return}}i++;setTimeout(step,95+i*i*7)}};step()}};
/* finding things */
const L=[...document.querySelectorAll('.g')],st={{f:'all'}};
function run(){{const w=$('s').value.trim().toLowerCase().split(/\\s+/).filter(Boolean),o=$('o').value;let n=0;L.forEach(e=>{{const x=e.dataset,ok=(st.f==='all'||x.g.split(' ').includes(st.f))&&(!$('ph').checked||x.p==='1')&&(!$('of').checked||x.o==='1')&&w.every(t=>x.w.includes(t));e.hidden=!ok;n+=ok}});
const S={{pick:()=>0,new:(a,b)=>b.dataset.u.localeCompare(a.dataset.u),az:(a,b)=>a.dataset.n.localeCompare(b.dataset.n,'en',{{sensitivity:'base'}}),small:(a,b)=>a.dataset.s-b.dataset.s}}[o];$('wall').append(...[...L].sort(S));$('none').hidden=n>0;$('wall').append($('wild'));const cs=getComputedStyle($('wall')).gridTemplateColumns.split(' ').length;$('wild').hidden=!n;$('wild').style.gridColumn='span '+(cs-n%cs);$('cnt').textContent=n+(n===1?' game':' games');draw()}}
$('chips').onclick=e=>{{const b=e.target.closest('button');if(!b)return;st.f=b.dataset.f;$('chips').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));run()}};$('s').oninput=run;$('o').onchange=$('ph').onchange=$('of').onchange=run;
$('clr').onclick=()=>{{$('s').value='';$('ph').checked=$('of').checked=false;$('chips').firstElementChild.click()}};
/* each tile hangs its own edge over its picture. It only moves while you point at it. */
const one=(c,t,p)=>Edge.paint(c,c.dataset.e,null,c.dataset.b,t,p),draw=()=>document.querySelectorAll('.g:not([hidden]) .ed').forEach(c=>one(c,2,.5));addEventListener('resize',run);$('wild').onclick=()=>{{scrollTo({{top:0,behavior:RM?'auto':'smooth'}});setTimeout(()=>$('dice').click(),RM?0:450)}};$('wp').addEventListener('click',()=>Recent.add($('win').dataset.k));
let hot=0;L.forEach(g=>{{const c=g.querySelector('.ed'),on=()=>{{if(RM)return;const id=++hot,t0=performance.now();const f=n=>{{if(id!==hot)return;one(c,2+(n-t0)/1000,.5+Math.min(.3,(n-t0)/6000));requestAnimationFrame(f)}};requestAnimationFrame(f)}};g.addEventListener('pointerenter',on);g.addEventListener('pointerleave',()=>hot++)}});
/* last played, from this browser only */
const back=()=>{{const r=Recent.get().filter(k=>G[k]);$('last').hidden=!r.length;$('lastl').replaceChildren(...r.map(k=>{{const li=document.createElement('li'),a=document.createElement('a'),i=new Image();i.src='../'+({json.dumps(ICON)}[k]||k+'/img/icon.png');i.alt='';a.href='../'+k+'/';a.dataset.go=k;a.dataset.c=G[k].c;a.append(i,G[k].n);li.append(a);return li}}))}};back();addEventListener('pageshow',back);
run();document.fonts.ready.then(draw);
</script></body></html>'''
open(R+'games/index.html','w',encoding='utf8').write(page)
