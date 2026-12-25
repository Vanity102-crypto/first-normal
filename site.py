import re,os,shutil,subprocess,zipfile,json,base64,sys
sys.path.insert(0,'/fnw')
R='/fnw/fn/';B='/fnw/br/'
rd=lambda p:open(p,encoding='utf-8').read()
def wr(p,s):
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf-8').write(s)
def sub(s,a,b,n=None):
    assert a in s,('missing',a[:90]);return s.replace(a,b) if n is None else s.replace(a,b,n)
cp=lambda a,b:(os.makedirs(os.path.dirname(b),exist_ok=True),shutil.copy(a,b))
def zipgame(out,folder,name,html,readme):
    os.makedirs(os.path.dirname(out),exist_ok=True)
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z: z.writestr(f'{folder}/{name}.html',html);z.writestr(f'{folder}/READ ME.txt',readme)
    return round(os.path.getsize(out)/1024)
def readme_of(z):
    with zipfile.ZipFile(z) as f: return f.read([n for n in f.namelist() if n.endswith('.txt')][0]).decode(),f.read([n for n in f.namelist() if n.endswith('.html')][0]).decode()
os.chdir(R);subprocess.run('git reset -q --hard origin/main && git clean -fdq',shell=True,check=True)
LOGOH='<style>h1{line-height:0!important;transform:none!important;text-shadow:none!important;font-size:0!important}h1 img{display:block;width:100%;height:auto;max-width:var(--lw,760px)}</style>'
def icons(d,k): cp(B+f'{k}-512.png',R+d+'/img/icon.png');cp(B+f'{k}-share.jpg',R+d+'/img/share.jpg')
def bump(d,n=2):
    p=R+d+'/sw.js';s=rd(p);wr(p,re.sub(r'const C="([\w-]+?)-\d+"',lambda m:f'const C="{m.group(1)}-{n}"',s,1))

# ---------------- Dept. of Buttons (was Peter Panic)
OLD,NEW='peter-panic','dept-of-buttons'
subprocess.run(['git','mv',OLD,NEW],check=True)
def buttons_game(s):
    s=s.replace('<title>Peter Panic</title>','<title>Dept. of Buttons</title>').replace('content="Peter Panic is a funny','content="Dept. of Buttons, starring Peter Panic, is a funny').replace('writeText(`Peter Panic\\n','writeText(`Dept. of Buttons\\n')
    s=sub(s,"function menuPic(){bg(RED);rays(200,180,'#ff5a3a',14,.15);","function menuPic(){bg(BLU,W_,.2);ground(262,GRN);")
    a="at(200,46+up,1,()=>{tx('PETER PANIC',4,6,78,INK);tx('PETER PANIC',0,0,78,W_)},-.035);if(Y0<-90)tx('Two buttons. Both are bad.',200,46+up+66,27,W_,-.02)"
    return sub(s,a,"at(200,46+up,1,()=>{B(-164,-38,328,74,W_,4.5);tx('DEPT. OF',-82,3,44,INK);tx('BUTTONS',70,3,58,RED)},-.03);if(Y0<-90)tx('starring Peter. Two buttons, both bad.',200,46+up+62,22,INK,-.02)")
p=R+NEW+'/play/index.html';g=buttons_game(rd(p));wr(p,g)
txt,off=readme_of(R+NEW+'/download/peter-panic-offline.zip');os.remove(R+NEW+'/download/peter-panic-offline.zip')
kb=zipgame(R+NEW+'/download/dept-of-buttons-offline.zip','Dept of Buttons','Dept of Buttons',buttons_game(off),txt.replace('Peter Panic','Dept. of Buttons'))
s=rd(R+NEW+'/index.html').replace('/peter-panic/','/dept-of-buttons/').replace('peter-panic-offline','dept-of-buttons-offline').replace('Peter Panic','Dept. of Buttons')
s=re.sub(r':root\{--bg.*?</style>',''':root{--bg:#5db7f5;--ink:#14121a;--btn:#e5321f;--on:#ffffff;--paper:#ffffff;--pi:#14121a;--acc:#d02a18;--band:#c9b6ea;--bi:#14121a;--dw:400;color-scheme:only light}.hero{position:relative;background:#5db7f5 radial-gradient(circle,#fff 0 2.4px,transparent 2.9px) 0 0/22px 22px}.hero::before{content:"";position:absolute;inset:0 0 38%;background:linear-gradient(#5db7f5 55%,#5db7f500)}.hero::after{content:"";position:absolute;inset:auto 0 0;height:17%;background:#4fbf62;border-top:7px solid #14121a}.hero .in{position:relative;z-index:1}.btn{border:4px solid #14121a}.stage{border:5px solid #14121a}.logo{display:flex;align-items:center;gap:clamp(12px,4vw,60px)}.logo img{flex:0 1 660px;min-width:0;width:0}.logo img:first-child{flex:0 1 300px}@media(max-width:620px){.logo img:first-child{display:none}.logo img{width:100%;flex:1}}</style>'''+LOGOH,s,1,re.S)
s=sub(s,'<h1>Dept. of Buttons</h1>','<h1 class="logo"><img src="img/face.svg" alt="" width="252" height="206"><img src="img/logo.svg" alt="Dept. of Buttons, starring Peter" width="664" height="436"></h1>')
s=sub(s,'You sit at a desk at the Department of Buttons. Both buttons','You are Peter Panic, and it is your first day at the Department of Buttons. Both buttons')
s=re.sub(r'Download, \d+ KB',f'Download, {kb} KB',s)
wr(R+NEW+'/index.html',s);icons(NEW,'but');cp(B+'but.svg',R+NEW+'/img/logo.svg');cp(B+'but-face.svg',R+NEW+'/img/face.svg')
p=R+NEW+'/sw.js';wr(p,rd(p).replace('peter-panic','dept-of-buttons'));bump(NEW)
p=R+NEW+'/manifest.webmanifest';m=json.loads(rd(p));m.update(name='Dept. of Buttons',short_name='Buttons',background_color='#5db7f5',theme_color='#5db7f5');wr(p,json.dumps(m))
s=rd(R+NEW+'/index.html').replace('content="#ea2c20"','content="#5db7f5"');wr(R+NEW+'/index.html',s)
# old address keeps working, and the old offline copy lets go
def hop(to): return f'<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Peter Panic is now Dept. of Buttons</title><meta name="robots" content="noindex"><link rel="canonical" href="https://vanity102-crypto.github.io/first-normal/dept-of-buttons/"><script>const go=()=>location.replace("{to}"+location.hash);("serviceWorker" in navigator?navigator.serviceWorker.getRegistrations().then(r=>Promise.all(r.filter(x=>x.scope.includes("/peter-panic/")).map(x=>x.unregister()))):Promise.resolve()).then(go,go);setTimeout(go,1500)</script><p>Peter Panic is now called <a href="{to}">Dept. of Buttons</a>. Your save came with you.</p></html>'
wr(R+OLD+'/index.html',hop('../dept-of-buttons/'));wr(R+OLD+'/play/index.html',hop('../../dept-of-buttons/play/'))
wr(R+OLD+'/sw.js','self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("peter-panic-")).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));\n')

# ---------------- KEMETROPOLIS
import art
from lib import font
from fontTools.pens.pointInsidePen import PointInsidePen
F,gs,cm,em=font('press-start-2p')
def bit(c):
    o=[]
    for r in range(7):
        v=0
        for k in range(7):
            q=PointInsidePen(gs,((k+.5)*em/8,(7-r+.5)*em/8));gs[cm[ord(c)]].draw(q);v=v*2+(1 if q.getResult() else 0)
        o.append(v)
    return o
TW=[[bit(c),h] for c,h in zip('KEMETROPOLIS',[30,24,35,27,38,26,22,30,0,28,24,32])]
TOW='const TOWERS='+json.dumps(TW,separators=(',',':'))+''';
/* the name as a skyline: each letter is a tower with its lights on, and the sun is stuck in it */
function towers(cx,base){const x0=Math.round(cx-89.5);TOWERS.forEach(([b,h],i)=>{const x=x0+i*15;
 if(!h){circ(x+7,base-7,7,'#f2992e');ctx.save();ctx.beginPath();ctx.rect(x,base-15,16,10);ctx.clip();circ(x+7,base-7,7,'#ffd34d');ctx.restore();ctx.fillStyle='#fff3c4';ctx.fillRect(x+3,base-11,3,2);return}
 let k=1;for(let r=1;r<6;r++){const n=v=>v.toString(2).split('1').length-1;if(n(b[r])<n(b[k])||n(b[r])===n(b[k])&&Math.abs(r-4)<Math.abs(k-4))k=r}
 const rows=[];b.forEach((v,r)=>{rows.push(v,v);if(r===k)for(let j=14;j<h;j++)rows.push(v)});
 for(const o of[1,0])rows.forEach((v,r)=>{ctx.fillStyle=o?'#000':'#ffe9b0';for(let c=0;c<7;c++)if(v>>(6-c)&1)ctx.fillRect(x+c*2+o,base-h+r+o,2,1)});
 ctx.fillStyle='#2fd6c3';for(let y=base-h+2*k+3+(i%2)*2;y<base-7;y+=6)for(let c=0;c<7;c++)if(b[k]>>(6-c)&1){if((y*7+i*3)%5)ctx.fillRect(x+c*2+(c%2),y,1,1);break}
})}
'''
def kemet_game(s):
    s=sub(s,'function sceneTitle(){',TOW+'function sceneTitle(){',1)
    s=sub(s,"ctx.fillRect(56,10,208,48);bigtxt('KEMETROPOLIS',160,14,16,'#ffe08a');","ctx.fillRect(56,3,208,58);towers(160,45);")
    s=sub(s,"txt('THE BALLAD OF KEP',160,40,'#fff','center');","txt('THE BALLAD OF KEP',160,50,'#fff','center');")
    s=sub(s,"bigtxt('KEMETROPOLIS',0,-8,20,'#ffd34d')","towers(0,14)")
    s=sub(s,"    globe(160,58,26);\n","    obelisk(160,88);\n")
    s=sub(s,"bigtxt('UNIVERSA',160,96,16,'#cfe6ff');bigtxt('STUDIOS',160,114,10,'#8fc4ff');","bigtxt('OBELISK',160,96,16,'#ffe9b0');bigtxt('PICTURES',160,115,8,'#e8c35a');")
    i=s.index(' function globe(cx,cy,r){');j=s.index(' return{name:\'intro\'',i)
    return s[:i]+''' /* studio logo: an obelisk with its own private weather. It only rains on one side. */
 function obelisk(cx,by){
  ctx.fillStyle='#8a6d10';ctx.fillRect(cx-19,by-4,38,4);ctx.fillStyle='#e8c35a';ctx.fillRect(cx-16,by-8,32,4);
  for(let y=0;y<54;y++){const w=5+Math.round(y/54*4);ctx.fillStyle='#e8c35a';ctx.fillRect(cx-w,by-62+y,w,1);ctx.fillStyle='#b98f26';ctx.fillRect(cx,by-62+y,w,1)}
  for(let y=0;y<8;y++){const w=Math.round(y*.7);ctx.fillStyle='#fff3c4';ctx.fillRect(cx-w,by-70+y,w+1,1);ctx.fillStyle='#ffd34d';ctx.fillRect(cx+1,by-70+y,w,1)}
  ctx.fillStyle='#2fd6c3';for(let k=0;k<5;k++)ctx.fillRect(cx-3+(k%2)*4,by-52+k*8,2,3);
  const d=Math.round(Math.sin(t*1.4)*2);ctx.fillStyle='#8fa6c8';ctx.fillRect(cx+20+d,by-62,34,7);ctx.fillRect(cx+26+d,by-68,18,7);ctx.fillStyle='#cfe6ff';ctx.fillRect(cx+28+d,by-68,10,2);
  ctx.fillStyle='#4fb8ff';for(let k=0;k<9;k++)ctx.fillRect(cx+22+k*4+d,by-53+((k*17+t*60)%48|0),1,4);
  ctx.fillStyle='#8fbf2c';ctx.fillRect(cx+32,by-6,8,6);ctx.fillStyle='#fff';ctx.fillRect(cx+33,by-8,3,3);ctx.fillRect(cx+37,by-7,3,3);ctx.fillStyle='#000';ctx.fillRect(cx+34,by-7,1,1);ctx.fillRect(cx+38,by-6,1,1);
 }
'''+s[j:]
D='kemetropolis';p=R+D+'/play/index.html';wr(p,kemet_game(rd(p)))
z=R+D+'/download/kemetropolis-offline.zip';txt,off=readme_of(z);kb=zipgame(z,'KEMETROPOLIS','KEMETROPOLIS',kemet_game(off),txt)
s=rd(R+D+'/index.html');s=sub(s,'<h1>KEMETROPOLIS</h1>','<h1><img src="img/logo.svg" alt="KEMETROPOLIS" width="1100" height="316"></h1>')
s=sub(s,'--band:#e0308f;--bi:#ffffff','--band:#2fd6c3;--bi:#120c22');s=sub(s,'.hero{background:linear-gradient(#1b1033,#4b1d5c 46%,#b03a6a 78%,#f08a3c)}h1{font-size:clamp(25px,6.6vw,82px)!important;line-height:1.15;text-shadow:.06em .06em 0 #e0308f}','.hero{background:#1b1440}h1{--lw:1100px;border-bottom:8px solid #2fd6c3}')
s=sub(s,'</style></head>','</style>'+LOGOH.replace('font-size:0!important','font-size:0!important;padding-top:10px')+'</head>');s=re.sub(r'Download, \d+ KB',f'Download, {kb} KB',s)
wr(R+D+'/index.html',s);icons(D,'kem');cp(B+'kem.svg',R+D+'/img/logo.svg');bump(D)

# ---------------- Flop Trot: newest build, same head as the other games
D='flop-trot';p=R+D+'/play/index.html';cur=rd(p);new=rd('/fnw/w/flop.html');new=new[new.index('<!DOCTYPE html>',20):]
HEAD='<link rel="manifest" href="../manifest.webmanifest"><link rel="icon" href="../img/icon.png"><link rel="apple-touch-icon" href="../img/icon.png"><meta name="robots" content="noindex">'
planck=rd('/fnw/g/lib/planck.min.js') if os.path.exists('/fnw/g/lib/planck.min.js') else None
tag='<script src="https://cdnjs.cloudflare.com/ajax/libs/planck-js/1.5.1/planck.min.js"></script>'
new=sub(new,tag,'<script>'+planck.replace('</script','<\\/script')+'</script>')
base=new
new=sub(new,'<title>Flop Trot</title>','<title>Flop Trot</title>'+HEAD)
new=new[:new.rindex('</body>')]+'<script>if("serviceWorker" in navigator&&top===self)navigator.serviceWorker.register("../sw.js").catch(()=>{})</script></body></html>\n'
wr(p,new);z=R+D+'/download/flop-trot-offline.zip';txt,_=readme_of(z);kb=zipgame(z,'Flop Trot','Flop Trot',base,txt)
s=rd(R+D+'/index.html');s=re.sub(r'Download, [\d.]+ [KM]B',f'Download, {kb} KB',s);wr(R+D+'/index.html',s);cp(B+'flo-512.png',R+D+'/img/icon.png');bump(D)

# ---------------- Spiral
s=rd(R+'spiral/index.html');i=s.index('<div class="name"><svg');j=s.index('</div>',i)
s=s[:i]+'<h1 style="line-height:0"><img src="img/logo.svg" width="560" height="242" alt="Spiral" style="width:min(100%,340px);height:auto;margin-left:-4px"></h1>'+s[j+6:]
s=re.sub(r'<link rel="icon" href="data:[^"]+">','<link rel="icon" href="img/icon.png"><link rel="apple-touch-icon" href="img/icon.png">',s)
s=sub(s,"background:color-mix(in srgb,var(--acc) ${Math.round(i/14*100)}%,var(--ink))","background:${i===14?'var(--acc)':'var(--ink)'}")
s=sub(s,'.name{display:flex;align-items:center;gap:16px}.name svg{width:68px;flex:none}\n','@media(prefers-color-scheme:dark){h1 img{filter:brightness(0) invert(.88) sepia(.25)}}\n')
s=sub(s,'border-radius:16px;','');wr(R+'spiral/index.html',s);icons('spiral','spi');cp(B+'spi.svg',R+'spiral/img/logo.svg')

# ---------------- Waterlogged: ship hull
s=rd(R+'waterlogged/index.html')
s=re.sub(r':root\{color-scheme:light dark;.*?\n:root\[data-theme.*?\n',':root{color-scheme:dark;--bg:#17191c;--ink:#edebe2;--soft:#b9b8b0;--line:#4a4d52;--card:#edebe2;--deep:#b23a26;--deeper:#b23a26;--foam:#fff6ee;--mist:#fbe3d9;--buoy:#edebe2;--on-buoy:#17191c}\n@font-face{font-family:Hull;src:url(fonts/hull.woff2);font-display:swap}\n',s,1,re.S)
s=s.replace('"Barlow Semi Condensed",Barlow,"Arial Narrow",sans-serif;text-wrap:balance','Hull,"Barlow Semi Condensed",sans-serif;font-weight:400!important;text-wrap:balance').replace('font:700 44px/1 "Barlow Semi Condensed",Barlow,sans-serif;color:var(--buoy)','font:400 44px/1 Hull,sans-serif;color:var(--buoy)')
s=s.replace('font-weight:700 clamp','font-weight:400 clamp').replace('font:700 clamp(23px,2.6vw,30px)/1.35 "Barlow Semi Condensed",Barlow,sans-serif','font:400 clamp(21px,2.4vw,28px)/1.35 Hull,sans-serif')
s=s.replace('font:700 20px/1.1 "Barlow Semi Condensed",Barlow,sans-serif','font:400 20px/1.1 Hull,sans-serif')
s=s.replace('border-radius:12px;overflow:hidden;background:var(--card);box-shadow:0 18px 40px -18px #07313f80','overflow:hidden;background:var(--card);color:#17191c').replace('border-radius:6px;','').replace('border-radius:5px;','').replace('border-radius:0 4px 4px 0','border-radius:0').replace('border-radius:4px 4px 12px 12px;','')
s=s.replace('.chip{background:#0d3341;color:#eaf6f7','.chip{background:#17191c;color:#edebe2;border-bottom:7px solid #b23a26').replace('.me{align-self:flex-end;background:light-dark(#e2f0f3,#1a4757);border-radius:14px 14px 3px 14px;','.me{align-self:flex-end;background:#d5d2c6;').replace('.ctl button{background:var(--card);color:var(--ink);border:2px solid var(--ink)','.ctl button{background:#17191c;color:#edebe2;border:2px solid #17191c')
s=s.replace('border-bottom:1px solid var(--line)','border-bottom:2px solid #17191c').replace('.bar i{width:11px;height:11px;border-radius:50%;border:2px solid var(--soft)}','.bar i{width:9px;height:9px;border-radius:50%;background:#17191c}').replace('font-size:14px;color:var(--soft)}\n.page','font-size:14px;color:#3a3c40}\n.page')
s=s.replace('background:linear-gradient(var(--deep),var(--deeper) 62%,#042029)','background:var(--deep)').replace('.steps code{background:#04202a','.steps code{background:#17191c')
s=s.replace("const top = H - Math.max(...h), f = g.createLinearGradient(0, top, 0, H); f.addColorStop(0, 'rgba(58,150,178,.42)'); f.addColorStop(1, 'rgba(12,74,99,.62)');","const top = H - Math.max(...h), f = 'rgba(38,84,98,.5)';").replace("g.strokeStyle = 'rgba(214,242,247,.9)'; g.lineWidth = 1.5","g.strokeStyle = '#17191c'; g.lineWidth = 3").replace("g.fillStyle = 'rgba(48,138,167,.88)'","g.fillStyle = 'rgba(38,84,98,.9)'")
i=s.index('<svg class="wave"');j=s.index('</svg>',i)+6;s=s[:i]+s[j:]
s=sub(s,'<h1>Waterlogged</h1>\n','')
mark='<div class="hull"><div class="w"><h1><img src="img/logo.svg" width="1060" height="200" alt="Waterlogged"></h1></div></div>'
s=sub(s,'<main>\n','<main>\n'+mark+'\n')
s=sub(s,'.hero{padding-block:','.hull{background:linear-gradient(#17191c calc(50% - 5px),#edebe2 0 calc(50% + 5px),#b23a26 0);padding-block:clamp(8px,2vw,26px)}.hull h1{line-height:0}.hull img{width:100%;height:auto}.hero{position:relative;background:#17191c;border-top:0;padding-block:')
s=s.replace('content="#0b4a60"','content="#17191c"').replace('version 1.0.0','version 1.1.0')
s=sub(s,'<style>@font-face{font-family:"Barlow"','<link rel="icon" href="img/icon.png"><style>@font-face{font-family:"Barlow"',1)
wr(R+'waterlogged/index.html',s);icons('waterlogged','wat');cp(B+'wat.svg',R+'waterlogged/img/logo.svg');cp('/fnw/node_modules/@fontsource/saira-stencil-one/files/saira-stencil-one-latin-400-normal.woff2',R+'waterlogged/fonts/hull.woff2')
# the extension
X='/fnw/ext/waterlogged-extension/';shutil.rmtree('/fnw/ext',ignore_errors=True);os.makedirs('/fnw/ext')
zipfile.ZipFile(R+'waterlogged/waterlogged-extension.zip').extractall('/fnw/ext')
u=rd(X+'ui.css')
u=re.sub(r':root\{.*?\}\}\n',''':root{
  --ground:#edebe2; --panel:#f8f6ef; --ink:#17191c; --soft:#55564f; --rule:#c9c6b9;
  --water:#b23a26; --water-top:#17191c; --action:#17191c; --on-action:#edebe2; --warn:#8a4b12;
  --sans:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;
  --gauge:Hull,Bahnschrift,"DIN Alternate","Roboto Condensed",sans-serif;
  color-scheme:light dark;
}
@media (prefers-color-scheme:dark){:root{
  --ground:#17191c; --panel:#22252a; --ink:#edebe2; --soft:#b0aea4; --rule:#43464c;
  --water:#c9462f; --water-top:#edebe2; --action:#edebe2; --on-action:#17191c; --warn:#f0b57a;
}}
@font-face{font-family:Hull;src:url(hull.woff2)}
''',u,1,re.S)
u=u.replace('border-radius:4px;','').replace('border-radius:0 0 14px 14px;','').replace('background:linear-gradient(var(--water-top),var(--water))','background:var(--water);border-top:4px solid var(--ink)')
wr(X+'ui.css',u);cp(R+'waterlogged/fonts/hull.woff2',X+'hull.woff2')
q=rd(X+'dashboard.html').replace('border-radius:0 0 26px 26px;','').replace('border-radius:4px 4px 0 0','').replace('border-radius:3px;','').replace('border-radius:4px;','').replace('font:600 22px/1.2 var(--gauge)','font:400 27px/1.1 var(--gauge)').replace('h2{font:600 18px/1.3 var(--gauge)','h2{font:400 21px/1.3 var(--gauge)').replace('line-height:1;font-weight:600}','line-height:1;font-weight:400}');wr(X+'dashboard.html',q)
q=rd(X+'popup.html').replace('line-height:1;font-weight:600','line-height:1;font-weight:400');wr(X+'popup.html',q)
o=rd(X+'overlay.js')
for a,b in (('color:#eaf6f7;background:#0d3341;border:1px solid #2f6b7c;border-radius:4px 4px 12px 12px;','color:#edebe2;background:#17191c;border:0;border-bottom:7px solid #b23a26;'),('box-shadow:0 4px 14px rgba(3,20,28,.28);',''),('#9fdbe6','#edebe2'),('color:#a9d0d8','color:#c9c6b9'),('border-radius:3px;background:#1a4c5d','background:#33363b'),('background:#256277','background:#4a4d52'),("g.addColorStop(0, `rgba(58,150,178,${o * .8})`); g.addColorStop(1, `rgba(12,74,99,${Math.min(.92, o * 1.15)})`);","g.addColorStop(0, `rgba(38,84,98,${o})`); g.addColorStop(1, `rgba(38,84,98,${o})`);"),('ctx.strokeStyle = `rgba(214,242,247,${Math.min(1, o + .3)})`; ctx.lineWidth = 1.5','ctx.strokeStyle = `rgba(23,25,28,${Math.min(1, o + .4)})`; ctx.lineWidth = 3'),('rgba(48,138,167,','rgba(38,84,98,')): o=sub(o,a,b)
wr(X+'overlay.js',o);wr(X+'manifest.json',sub(rd(X+'manifest.json'),'"version": "1.0.0"','"version": "1.1.0"'));wr(X+'README.txt',rd(X+'README.txt').replace('drop icon','W icon'))
for n in (16,32,48,128): cp(B+f'wat-{n}.png',X+f'icons/{n}.png')
z=R+'waterlogged/waterlogged-extension.zip';os.remove(z)
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as f:
    for r,_,fs in os.walk('/fnw/ext'):
        for n in fs: f.write(os.path.join(r,n),os.path.relpath(os.path.join(r,n),'/fnw/ext'))

# ---------------- First Normal Forum (address stays /school/)
p=R+'school/index.html';s=rd(p)
s=sub(s,'<title>First Normal, a school of history simulations</title>','<title>First Normal Forum, write the law and live with it</title>')
s=sub(s,'aria-label="First Normal, home"><canvas class="logo px" id="logo" width="37" height="37" aria-hidden="true"></canvas><span>first normal</span>','aria-label="First Normal Forum, home"><img class="logo" src="mark.svg" width="60" height="37" alt=""><canvas id="logo" width="37" height="37" hidden></canvas><span>first normal forum</span>')
s=sub(s,'data-r="forum">Forum</a>','data-r="forum">The floor</a>');wr(p,s)
wr(R+'school/mark.svg',art.svg(224,138,art.seats(7.4,1,-3,'#1B1A17','#B8321F')))
cp(B+'for-512.png',R+'school/icon.png');cp(B+'for-share.jpg',R+'school/share.jpg')
p=R+'school/app.js';s=rd(p).replace('Source: First Normal, a school of history simulations','Source: First Normal Forum').replace('On First Normal the same','On First Normal Forum the same').replace("x.fillText('first normal', 158, 1298)","x.fillText('first normal forum', 158, 1298)");wr(p,s)

# ---------------- Fractal: the mark
cp(B+'fra-icon.svg',R+'fractal/icons/icon.svg')
for n in (180,192,512): cp(B+f'fra-{n}.png',R+f'fractal/icons/icon-{n}.png')
wr(B+'fra-mask.svg',art.svg(240,240,art.R(0,0,240,240,'#1A1712')+art.G(art.frac(),34,46,.68)))
p=R+'fractal/index.html';s=rd(p);s=sub(s,'<a class="word" href="./">Fractal</a>','<a class="word" href="./" style="display:flex;align-items:center;gap:8px"><img src="icons/icon.svg" width="34" height="34" alt="">Fractal</a>');wr(p,s)
p=R+'fractal/sw.js';wr(p,sub(rd(p),'fractal-2026-12-23','fractal-2026-12-23b'))
exec(open('/fnw/site2.py').read())
