import re,subprocess
from pages import R,LISTJS,edge
old=lambda p: subprocess.run(['git','-C',R,'show','c6a9ee3:'+p],capture_output=True,text=True,check=True).stdout
def sub(s,*prs):
    for a,b in prs:
        assert s.count(a)>=1,a[:80]
        s=s.replace(a,b,1)
    return s
w=lambda p,s:open(R+p,'w',encoding='utf8').write(s)
ec='<style>.edge{display:block;width:100%;height:clamp(84px,11vw,150px);margin-block:-1px}.fnbar{display:flex;flex-wrap:wrap;gap:4px 24px;align-items:center;padding-block:14px}.fnbar a{color:inherit;text-decoration:none;display:flex;align-items:center;gap:10px;min-height:44px}.fnbar a:hover{text-decoration:underline}.fnbar a:first-child{margin-right:auto}</style>'
bar=lambda p='':f'<nav class="fnbar w" aria-label="Site"><a href="../" data-go="house" data-c="#1b1a17"><img src="../games/icon.png" width="30" height="30" alt="">first normal games</a><button type="button" id="any" style="all:unset;cursor:pointer;min-height:44px;display:flex;align-items:center">Pick me another</button></nav>'
js=lambda k:'<script src="../games/edge.js"></script><script src="../games/shop.js"></script><script>Recent.add("%s");'%k+LISTJS+''';document.getElementById('any').onclick=()=>{const k=Object.keys(L).filter(x=>x!=="%s"),n=k[Math.random()*k.length|0];Edge.go('../'+n+'/',n,L[n])}</script>'''%k
# Spiral
s=old('spiral/index.html')
s=sub(s,('</head>',ec+'<style>button:focus-visible{outline:3px solid var(--acc)!important}@media(max-width:699px){.hero .dial{width:min(100%,300px)}}</style></head>'),('<main>',bar()+'<main>'),('<section class="how">',edge('spiral','@','#2a1a0f').replace('style="background:linear-gradient(@ 50%,#2a1a0f 50%)"','')+'<section class="how">'),('</div></section>','</div></section>'+edge('spiral','#2a1a0f','@').replace('style="background:linear-gradient(#2a1a0f 50%,@ 50%)"','')),('</body>',js('spiral')+'</body>'),('Games and apps</a>','Games and apps</a><a style="color:inherit" href="../archive/">Archive</a>'))
w('spiral/index.html',s)
# Waterlogged
s=old('waterlogged/index.html')
s=sub(s,('</head>',ec+'<style>.fnbar{font-size:18px}.under{background:#17191c}.under code{background:#b23a26}.bars .n{flex:none;text-wrap:nowrap}</style></head>'),('<div class="under">',edge('waterlogged','#b23a26','#17191c')+'<div class="under">'),('</body>',js('waterlogged')+'</body>'),('<body>','<body>'+bar()),('More from first normal</a>','More from first normal</a>, or the <a href="../archive/">archive</a>'))
w('waterlogged/index.html',s)
# Fractal keeps its own triangles
s=old('fractal/index.html')
s=sub(s,('<p>Fractal is a <a href="../">first normal</a> game.</p>','<p>Fractal is a <a href="../">first normal</a> game.</p><a href="../games/">All games</a>'),('</body>','<script src="../games/edge.js"></script><script src="../games/shop.js"></script><script>Recent.add("fractal")</script></body>'));w('fractal/index.html',s)
s=old('school/index.html');s=sub(s,('<a href="#settings">Settings</a>','<a href="#settings">Settings</a><a href="../games/">More first normal games</a>') if '../games/' not in s else ('<a href="#settings">Settings</a>','<a href="#settings">Settings</a><a href="../archive/">The archive</a>'),('</body>','<script src="../games/edge.js"></script><script src="../games/shop.js"></script><script>Recent.add("school")</script></body>'));w('school/index.html',s)
# Home
s=old('index.html')
s=sub(s,('play the games</a>','play the games</a><a href="archive/" style="display:flex;align-items:center;min-height:44px;flex:none;font-weight:600">archive</a>'),("['r','flyting/play/','Flyting','#7a3b2a']","['r','extinction-run/play/','Extinction Run','#46a85a'],['r','flyting/play/','Flyting','#a3271f']"),('Extinction Run is getting its own site.','Extinction Run has its own page now, with the other games.'),('eight finished things','nine finished things'),('Eight of them, and they','Nine of them, and they'),('Flop Trot, a denim ragdoll with a button shop.','Extinction Run, a crayon creature against every mass extinction. Flop Trot, a ragdoll with a button shop.'))
s=s.replace('href="games/"','href="./#games"').replace('"https://vanity102-crypto.github.io/first-normal/"','"https://vanity102-crypto.github.io/first-normal/world.html"');s=re.sub(r'(, )?([Nn]o trackers)(, |\. |(?=\.))',lambda m:', ' if m.group(1) and m.group(3)==', ' else '',s) if 0 else s.replace('No trackers, ','').replace('no trackers, ','').replace(', no trackers','').replace('No trackers. ','');w('world.html',s)
s=open(R+'README.md').read() if 0 else old('README.md')
s+='''
## Games shelf, archive and edges (December 2026)

- `index.html` is the storefront: a row of app icons that changes the whole window, a daily pick, a random picker, search, filters, sorting, recently opened, art and coming up. The spiral lives at `world.html`, and old links to it still work.
- `store-backend/schema.sql` is the tally of plays and downloads. It keeps totals only. `store-backend/model-citizen.sql` holds recordings for Model Citizen and is not applied yet.
- `one-line-world/` holds the art. The print files are not in here on purpose.
- `games/edge.js` draws one moving edge per game, between sections and as the cover when a link has `data-go="<game>" data-c="<colour>"`. Add a painter to `E` to give a new game its own.
- `archive/index.html` holds the older projects. Its text and objects come from the worlds on the home page.
- `proper-conduct/` replaced Static Shift. `static-shift/` only forwards there.
- `posters/`, `jars/` and `poems/` are plain pages. Money links go in two lines at the top of `games/shop.js`: SUPPORT for tips and PRINTS for paper posters. Until then nobody is asked for money.
- `extinction-run/` is the solo game. `flyting/` is the November 2026 redesign with the online rooms left out until they open.
'''
w('README.md',s)
