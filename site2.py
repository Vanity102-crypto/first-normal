from PIL import Image
cp(B+'fra-mask.png',R+'fractal/icons/mask-512.png')
def jpg(src,dst,w,h=None,q=84):
    os.makedirs(os.path.dirname(dst),exist_ok=True);im=Image.open(src).convert('RGB');h=h or round(im.height*w/im.width);r=max(w/im.width,h/im.height);im=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS);x=(im.width-w)//2;im.crop((x,0,x+w,h)).save(dst,quality=q)
# Peter: smaller sign lettering so the words sit apart
for p in (R+NEW+'/play/index.html',):
    s=rd(p);s=sub(s,"tx('DEPT. OF',-82,3,44,INK);tx('BUTTONS',70,3,58,RED)","tx('DEPT. OF',-97,3,38,INK);tx('BUTTONS',61,3,53,RED)");wr(p,s)
z=R+NEW+'/download/dept-of-buttons-offline.zip';t,o=readme_of(z);zipgame(z,'Dept of Buttons','Dept of Buttons',o.replace("tx('DEPT. OF',-82,3,44,INK);tx('BUTTONS',70,3,58,RED)","tx('DEPT. OF',-97,3,38,INK);tx('BUTTONS',61,3,53,RED)"),t)
# Waterlogged: everything under the line is red
p=R+'waterlogged/index.html';s=rd(p)
s=sub(s,'.hero{position:relative;background:#17191c;border-top:0;padding-block:','.hero{--soft:#fbe3d9;position:relative;background:#b23a26;padding-block:')
s=sub(s,'.hull{background:linear-gradient(#17191c calc(50% - 5px),#edebe2 0 calc(50% + 5px),#b23a26 0);padding-block:clamp(8px,2vw,26px)}','.hull{background:linear-gradient(#17191c calc(50% - 5px),#edebe2 0 calc(50% + 5px),#b23a26 0);padding-block:clamp(26px,6vw,84px) }.hull,.hero,.under{position:relative}.hero{padding-top:0!important}.draft{position:absolute;left:16px;top:0;display:grid;gap:88px;font:400 30px/1 Hull,sans-serif;color:#edebe2;z-index:1}@media(max-width:1320px){.draft{display:none}}')
s=sub(s,'<div class="hero"><div class="w">','<div class="hero"><div class="draft" aria-hidden="true"><span>40</span><span>30</span><span>20</span><span>10</span></div><div class="w">');wr(p,s)
# Flop Trot site: the game's own stitched letters
D='flop-trot';Image.open(B+'flo-word.png').resize((1520,290),Image.LANCZOS).save(R+D+'/img/logo.png',optimize=True)
s=rd(R+D+'/index.html');s=sub(s,'<h1>Flop Trot</h1>','<h1><img src="img/logo.png" alt="Flop Trot" width="1520" height="290"></h1>');s=sub(s,'h1{border-bottom:5px dashed #ffd042;padding-bottom:.08em;display:inline-block}</style>','h1{--lw:980px}</style>'+LOGOH);wr(R+D+'/index.html',s)
jpg(B+'fl1.png',R+D+'/img/cover.jpg',1280,800);jpg(B+'fl2.png',R+D+'/img/1.jpg',1280,800);jpg(B+'fl1.png',R+D+'/img/thumb.jpg',560,350)
ex=Image.new('RGB',(1200,630),'#2e7d68');c=Image.open(B+'flop-cover.png').convert('RGB').crop((0,0,1280,672)).resize((1200,630),Image.LANCZOS);c.save(R+D+'/img/share.jpg',quality=86)
# ---------------- Stillfall
D='stillfall';shutil.rmtree(R+D,ignore_errors=True);shutil.copytree('/fnw/still',R+D+'/play')
def still_ui(s):
    i=s.index('<h1 class="title"');j=s.index('</h1>',i)+5;w=rd(B+'sti.svg')
    s=s[:i]+'<h1 class="title">'+w+'</h1>'+s[j:]
    s=re.sub(r'\.title\{[^}]*\}\n?','.title{line-height:0;margin-left:-6px}\n',s,count=1);s=re.sub(r'\.title svg\{[^}]*\}','.title svg{width:min(100%,clamp(260px,52vw,720px));height:auto;filter:drop-shadow(0 2px 18px rgba(20,8,16,.35))}',s,count=1)
    s=s.replace('.title{font-size:15.6vw}','.title svg{width:86vw}').replace('.title{font-size:clamp(40px,19vh,90px)}','.title svg{width:auto;height:30vh}')
    return s.replace('font-weight:200','font-weight:600').replace('font-weight:300','font-weight:500')
s=still_ui(rd('/fnw/still/index.html'));wr('/fnw/w/still-index.html',s)
s=sub(s,'<title>Stillfall</title>','<title>Stillfall</title><link rel="manifest" href="../manifest.webmanifest"><link rel="icon" href="../img/icon.png"><link rel="apple-touch-icon" href="../img/icon.png"><meta name="robots" content="noindex">')
s=sub(s,'</body>','<script>if("serviceWorker" in navigator&&top===self)navigator.serviceWorker.register("../sw.js").catch(()=>{})</script></body>');wr(R+D+'/play/index.html',s)
for i,n in enumerate(('amber','tide','bloom','cinder','hush','horizon')): jpg(B+f'sw{i}.png',R+D+f'/img/{n}.jpg',1280,800)
jpg(B+'sw1.png',R+D+'/img/cover.jpg',1280,800);jpg(B+'sw1.png',R+D+'/img/thumb.jpg',560,350);icons(D,'sti');cp(B+'sti-dark.svg',R+D+'/img/logo.svg')
cp('/fnw/node_modules/@fontsource/jost/files/jost-latin-600-normal.woff2',R+D+'/fonts/display.woff2');cp('/fnw/node_modules/@fontsource/jost/files/jost-latin-500-normal.woff2',R+D+'/fonts/body.woff2')
t=rd(R+NEW+'/index.html');t=t.replace('/dept-of-buttons/','/stillfall/').replace('Two red buttons, one sweating guy. You are the guy.','You are a mirror droplet falling across eleven worlds.')
i=t.index('<style>@font-face{font-family:Disp');j=t.index('</head>',i)
t=t[:i]+'''<style>@font-face{font-family:Disp;src:url(fonts/display.woff2);font-display:swap}@font-face{font-family:Body;src:url(fonts/body.woff2);font-display:swap}
:root{--bg:#f2a33c;--ink:#2a1020;--btn:#5e2338;--on:#fbebd0;--paper:#5e2338;--pi:#fbebd0;--acc:#f2a33c;--band:#1d4a50;--bi:#cfe6df;--dw:400;color-scheme:only light}
.hero{position:relative;overflow:hidden;background:#f2a33c}.hero::before{content:"";position:absolute;right:9%;top:70px;width:clamp(70px,10vw,140px);aspect-ratio:1;border-radius:50%;background:#fbebd0}.hero svg.d{position:absolute;inset:auto 0 -2px;width:100%;height:56%}.hero .in{position:relative;z-index:1}h1{--lw:800px}.say{margin-top:clamp(30px,6vw,86px)!important;color:#fbebd0}
.worlds{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,2vw,26px)}@media(max-width:700px){.hero svg.d{height:66%;width:240%}.hero::before{right:3%;top:58px}}@media(max-width:640px){.worlds{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>'''+LOGOH+t[j:]
i=t.index('<header class="hero">');j=t.index('<section class="more">')
worlds=''.join(f'<figure><img src="img/{n.lower()}.jpg" width="1280" height="800" loading="lazy" alt="{n}, {d.lower()}"><figcaption>{n}</figcaption></figure>' for n,d in (('Amber','golden dunes under a ringed planet'),('Tide','a sea at dusk'),('Bloom','ground that glows when you land'),('Cinder','red hills with beams firing at you'),('Hush','snow and floating stones'),('Horizon','the edge of a black hole')))
t=t[:i]+'''<header class="hero"><svg class="d" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60H480C700 60 760 150 980 150H1200V300H0Z" fill="#b8432a"/><path d="M0 200C260 150 420 260 700 240S1040 260 1200 230V300H0Z" fill="#5e2338"/></svg><div class="in"><nav class="bar" aria-label="Site"><a href="../games/">first normal games</a><a class="r" href="#get">Install</a></nav>
<div class="top"><h1><img src="img/logo.svg" alt="Stillfall" width="764" height="250"></h1></div><div class="say"><p>You are a mirror droplet falling across eleven worlds.</p><div class="go"><a class="btn" href="play/">Play now</a></div></div></div></header>
<main><div class="in"><div class="stage" id="stage"><img src="img/cover.jpg" width="1280" height="800" alt="Stillfall being played"><button id="here" aria-label="Play Stillfall here"><span class="btn">Play here</span></button></div>
<div class="under small"><span>Free. No ads, no account.</span><a href="play/">Open it full screen</a></div></div>
<section class="in what"><p class="lead">Hold to fall, let go to float. Fall down a slope and it turns into speed, then let go on the way up and you launch. Water fills the orb in the corner while you fly. Spend it and you shoot forward.</p><div class="facts"><div><h3>One button</h3><p>Hold it or don't. Everything else is timing and steering.</p></div><div><h3>33 places</h3><p>Follow the beams on the horizon. Something is at the bottom of each one.</p></div><div><h3>Photo mode</h3><p>Press P any time, move the camera, keep the picture.</p></div></div>
<div class="pics worlds">'''+worlds+'''</div>
<div class="how"><div><h2>How to play</h2><ul><li>Space, a click or a touch to fall</li><li>A and D, the arrows, the mouse or your finger to steer</li><li>Right click to boost, or tap the orb. It uses all of the water</li><li>Land on an animal and it throws you</li><li>Tap a direction twice to roll. A gamepad works too</li></ul></div><div><h2>Good to know</h2><dl><dt>Plays on</dt><dd>Phone, tablet or computer with 3D graphics</dd><dt>If it stutters</dt><dd>Settings, then Picture, then Light</dd><dt>Saves</dt><dd>In your own browser. Nothing is sent anywhere.</dd></dl></div></div></section>
<section class="get" id="get"><div class="in"><div><h2>Put it on your home screen</h2><p>Open it full screen first. On Android or a computer, choose Install from the browser menu. On an iPhone or iPad, tap Share, then Add to Home Screen. After you have played once, it works with no signal.</p><a class="btn" href="play/">Open it full screen</a></div></div></section>
'''+t[j:]
t=t.replace('Dept. of Buttons','Stillfall').replace('content="#5db7f5"','content="#f2a33c"')
t=re.sub(r'(<meta name="description" content=")[^"]*','\\1You are a mirror droplet falling across eleven worlds. Hold to fall, let go to float, and turn every slope into speed. Free in your browser.',t);t=re.sub(r'(<meta property="og:description" content=")[^"]*','\\1Hold to fall, let go to float, and turn every slope into speed. Free in your browser.',t)
wr(R+D+'/index.html',t)
wr(R+D+'/sw.js',rd(R+NEW+'/sw.js').replace('dept-of-buttons','stillfall'));m=json.loads(rd(R+NEW+'/manifest.webmanifest'));m.update(name='Stillfall',short_name='Stillfall',description='You are a mirror droplet falling across eleven worlds.',background_color='#0b0a10',theme_color='#f2a33c');wr(R+D+'/manifest.webmanifest',json.dumps(m))

# ---------------- every page that points at the old name
for d in sorted(os.listdir(R)):
    p=R+d+'/index.html'
    if os.path.exists(p) and d not in (OLD,'games'):
        s=rd(p);s2=s.replace('../peter-panic/','../dept-of-buttons/').replace('<b>Peter Panic</b>','<b>Dept. of Buttons</b>')
        if s2!=s: wr(p,s2)

# ---------------- the shelf
p=R+'games/index.html';s=rd(p)
def card(s,href,new_b,new_i,logo,name,rep=()):
    i=s.index(f'<a class="g" href="{href}"');j=s.index('</a>',i)+4;c=s[i:j]
    c=re.sub(r'--b:[^;]+;--i:[^;]+;',f'--b:{new_b};--i:{new_i};',c)
    if logo: c=re.sub(r'<h3.*?</h3>',f'<h3 class="lg"><img src="{logo}" alt="{name}"></h3>',c)
    for a,b in rep: c=sub(c,a,b)
    return s[:i]+c+s[j:]
s=card(s,'../peter-panic/','#5db7f5','#14121a','../dept-of-buttons/img/logo.svg','Dept. of Buttons, starring Peter',[('../peter-panic/','../dept-of-buttons/')])
s=card(s,'../kemetropolis/','#1b1440','#ffe9b0','../kemetropolis/img/logo.svg','KEMETROPOLIS')
s=card(s,'../flop-trot/','#2e7d68','#fffdf4','../flop-trot/img/logo.png','Flop Trot')
s=card(s,'../spiral/','#cfac7f','#2a1a0f','../spiral/img/logo.svg','Spiral')
s=card(s,'../waterlogged/','#17191c','#edebe2','../waterlogged/img/logo.svg','Waterlogged')
wr(R+'school/logo.svg',rd(B+'for.svg'));s=card(s,'../school/','#e2b13c','#1b1a17','../school/logo.svg','First Normal Forum')
sf='<a class="g" href="../stillfall/" style="--b:#f2a33c;--i:#2a1020;--z:10.5"><h3 class="lg"><img src="../stillfall/img/logo.svg" alt="Stillfall"></h3><p>Hold to fall, let go to float. Eleven worlds, one long drop.</p><img src="../stillfall/img/cover.jpg" width="900" height="562" loading="lazy" alt=""><span>Flying<i>New</i></span></a>'
i=s.index('<a class="g" href="../dept-of-buttons/"');s=s[:i]+sf+s[i:]
s=sub(s,'<p><b>Stillfall</b><span>You are a mirror droplet falling across the dunes of six worlds.</span></p>','')
s=s.replace('Fourteen small games','Fifteen small games')
s=sub(s,'.tools{grid','.g h3.lg{font-size:0!important;line-height:0}.g h3.lg img{aspect-ratio:auto;width:auto;max-width:100%;height:clamp(74px,8.4vw,118px);object-fit:contain;object-position:left center;margin:0 0 4px}.g:hover h3.lg img{transform:none}.tools .g h3.lg img{height:72px}.tools{grid',1)
wr(p,s)
Image.open(R+'waterlogged/img/share.jpg').crop((0,0,864,540)).resize((900,562)).save(R+'games/img/waterlogged.jpg',quality=86)

# ---------------- home: the December rebuild, public edition
h=rd('/fnw/site.html')
h=sub(h,"const src='roms/'+rom.f;","const src=rom.f;")
i=h.index("setRom('headgate','eastongue.html'");j=h.index("{const w=wById('oxygen')",i)
h=h[:i]+"setRom('terminus','terminus/play/','TERMINUS');setRom('oldblood','old-blood/play/','Old Blood');setRom('novares','novares/play/','NOVARES');\n{const w=wById('headgate');w.st='chapters 1 to 6 written';w.isnew=1}\n"+h[j:]
h=sub(h," w.t[1]+=' The full Extinction Run is on the same cartridge.'".strip(),"w.t[1]+=' Extinction Run is getting its own site.'")
i=h.index("{const w=wById('poems');w.n=");j=h.index("{const w=wById('forum');",i);h=h[:i]+h[j:]
h=h.replace("['a','Drawn Asunder']","['a','the poem']").replace('margin-bottom:18px">Drawn Asunder</h3>','margin-bottom:18px"></h3>')
h=re.sub(r"const ASUNDER=\[.*?\];","const ASUNDER=[];",h,count=1,flags=re.S)
h=h.replace("{const w=wById('forum');w.st='folding into the simulations'}","{const w=wById('forum');w.n='The weekly question';w.st='folded into the forum'}").replace("w.st='became a game, The Line'","w.st='became a game, Stillfall'")
for a,b in (("rom:{f:'fractal.html',n:'Fractal'}","rom:{f:'fractal/play/',n:'Fractal'}"),("rom:{f:'peter.html',n:'Peter Panic'}","rom:{f:'dept-of-buttons/play/',n:'Dept. of Buttons'}"),("{id:'peter',n:'Peter Panic'","{id:'peter',n:'Dept. of Buttons'"),("pal:['#C3271B','#FFFFFF','#8FD3FF','#9c1f15']","pal:['#5DB7F5','#14121A','#E5321F','#4aa3e0']"),("['now','118 dilemmas, 32 endings']","['the name','Peter Panic was taken, his office wasn\\'t']"),("rom:{f:'spiral.html',n:'Spiral'}","rom:{f:'art/spiral.html',n:'Spiral'}"),("rom:{f:'kemet.html',n:'KEMETROPOLIS'}","rom:{f:'kemetropolis/play/',n:'KEMETROPOLIS'}"),("rom:{f:'platform/index.html',n:'First Normal, the simulations'}","rom:{f:'school/',n:'First Normal Forum'}"),("{id:'sims',n:'The simulations',k:'tool',st:'prototype, three cases playable'","{id:'sims',n:'First Normal Forum',k:'tool',st:'out, three cases playable'"),("pal:['#4a2f1d','#FBF3E6','#D9652B','#5d3d28']","pal:['#E2B13C','#1B1A17','#B8321F','#c99a2e']"),("{id:'shirt',n:'The Shirt'","{id:'shirt',n:'Dayboat, the shirt'"),("['now','waiting on samples, then a small first run']","['now','it\\'s called Dayboat. waiting on samples']"),
 ("['why a spiral',","['why Dayboat','In Egypt the sun crossed the sky in a boat, one for the day and one for the night. Here a day boat is a small one that goes out and comes home the same day. It says how it looks.'],\n['why a spiral',")): h=sub(h,a,b,1)
i=h.index("{id:'line',n:'The Line'");j=h.index("{id:'spiralapp'",i);old=h[i:j];sp=re.search(r"s:\[.*?\],\n",old,re.S).group(0)
h=h[:i]+"{id:'line',n:'Stillfall',k:'game',st:'playable, eleven worlds',isnew:1,pal:['#F2A33C','#2A1020','#1D4A50','#d98c2b'],\nb:'You\\'re a mirror droplet falling across eleven worlds. Hold to fall, let go to float.',\n"+sp+"d:[['what it is','The game that came out of the Watchers. You are the Drop. Fall down a slope and it becomes speed, let go on the way up and you launch. You never run out. Water fills an orb while you fly, and you can spend it all on one boost.'],\n['the eleven worlds','Amber, Lull, Tide, Bloom, Crown, Cinder, Shelf, Comb, Hush, Squall and Horizon. Each one hides three places off the path, under a beam you can see from far away.'],\n['what it replaced','It used to be The Line, one lane in space with bosses at the end. Too much of it was models that didn\\'t belong together. This one is drawn one way the whole way through.']],\np:[['sketches','drops, triangles, hourglasses'],['the tech tree','rules for the machines'],['The Line','one lane, one move'],['scrapped it','kept the drop'],['now','Stillfall, eleven worlds']],\nt:['The machines only existed in a tech tree.','Now you can be one.'],rom:{f:'stillfall/play/',n:'Stillfall'}},\n"+h[j:]
h=sub(h,'src="roms/art/${w.id}.jpg"','src="art/${w.id}.jpg"')
h=re.sub(r"setRom\('oxygen'[^)]*\);",'',h)
left=sorted(set(re.findall(r"setRom\('(\w+)','([^']+)'",h))|set(re.findall(r"rom:?=?\{f:'([^']+)'()",h)));print(left)
h=sub(h,'<button data-go="shelf">the shelf</button>','<button data-go="shelf">the shelf</button><a href="games/" style="display:flex;align-items:center;min-height:44px;flex:none;font-weight:600;text-decoration:underline;text-decoration-color:var(--red)">play the games</a>')
h=sub(h,'<h2>the shirt.</h2>','<h2>dayboat.</h2>');h=sub(h,'My first thing for sale. Mark on the front',"That's what I'm calling the clothing. The shirt is my first thing for sale. Mark on the front")
h=sub(h,'data-go="shirt">the shirt<','data-go="shirt">dayboat<');wr(R+'index.html',h)
A='/fnw/art-src/'
for f in ('fractal','headgate','kemet','paradollia','peter','sims','spiralapp'): cp(A+f+'.jpg',R+f'art/{f}.jpg')
jpg(B+'sw1.png',R+'art/line.jpg',640,360);cp('/fnw/w/spiral.html',R+'art/spiral.html')
jpg('/fnw/kit/Forum/Forum-logo.png',R+'art/sims.jpg',640,360)
wr(R+'README.md',rd(R+'README.md').replace('`fractal/` and `school/` have accounts','`peter-panic/` only forwards to `dept-of-buttons/`, the name it has now.\n`fractal/` and `school/` (First Normal Forum) have accounts'))
h=rd(R+'index.html')
for a,b in (('floptrot.html','flop-trot/play/'),('flyting.html','flyting/play/'),('carto.html','cartographers-table/play/'),('draw.html','the-draw/play/'),('static.html','static-shift/play/'),('waterlogged.html','waterlogged/')): h=sub(h,f"['r','{a}'",f"['r','{b}'")
wr(R+'index.html',h);jpg('/fnw/kit/Headgate/Headgate-logo.png',R+'art/headgate.jpg',640,360)

if os.path.exists('/fnw/br/school.png'): jpg('/fnw/br/school.png',R+'games/img/school.jpg',900,562)
if os.path.exists('/fnw/br/hull.png'): jpg('/fnw/br/hull.png',R+'games/img/waterlogged.jpg',900,562)
