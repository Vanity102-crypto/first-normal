import sys;sys.path.insert(0,'/fnw/con');from data import *;import fin,re,json,glob,zipfile,base64,subprocess,shutil
subprocess.run(['pyftsubset',R+'games/f/pix-700.woff2','--text=first normal','--flavor=woff2','--layout-features=','--output-file=/tmp/px.woff2'],check=True)
PX=base64.b64encode(open('/tmp/px.woff2','rb').read()).decode();I=open(R+'games/intro.js').read()
MU=open('/fnw/con/music.js').read();open(R+'games/music.js','w').write(MU);MK_=['copy-it-wrong','dept-of-buttons','fractal','flyting','old-blood','cartographers-table','novares','the-draw']
def ident(k,h):
    if k=='fractal':# its page only lets files run, so these two go in a file
        r=_id(k,h);js='\n;'.join(re.findall(r'<script id="fn-(?:id|mu|ac)">(.*?)</script>',r,flags=re.S)[::1]);r=re.sub(r'<script id="fn-(?:id|mu|ac)">.*?</script>','',r,flags=re.S).replace('url(data:font/woff2;base64,'+PX+')','url(../../games/f/pix-700.woff2)');r=r.replace('<script src="fn.js"></script>','').replace('</body>','<script src="fn.js"></script></body>');open(R+'fractal/play/fn.js','w').write(js);return r
    return _id(k,h)
import life,icons;ICT=icons.table();open(R+'games/ach-ic.js','w').write('window.FNIC='+json.dumps(ICT,separators=(',',':')))
def _id(k,h):
    h=life.add(k,h)
    h=re.sub(r'<script id="fn-mu">.*?</script>','',h,flags=re.S)
    if k in MK_: h=h.replace('</body>','<script id="fn-mu">'+MU+"window.fnMusic=FNMusic('%s')</script></body>"%k,1) if h.count('</body>')==1 else h[:h.rindex('</body>')]+'<script id="fn-mu">'+MU+"window.fnMusic=FNMusic('%s')</script>"%k+h[h.rindex('</body>'):]
    h=re.sub(r'<script id="fn-id">.*?</script>','',h,flags=re.S);h=re.sub(r'<style id="fn-pix">.*?</style>','',h,flags=re.S)
    h=re.sub(r'<script id="fn-ac">.*?</script>','',h,flags=re.S)
    AC='<script id="fn-ac">window.FNIC='+json.dumps({q:v for q,v in ICT.items() if q in('',k)},separators=(',',':'))+';'+open(R+'games/ach.js',encoding='utf8').read()+"FNA.start('%s')</script>"%k
    j=AC+'<style id="fn-pix">@font-face{font-family:Pix;src:url(data:font/woff2;base64,'+PX+')}</style><script id="fn-id">'+I+'''(()=>{try{if(top!==self)return}catch(e){return}let f=0;try{f=+localStorage['fn.intro.%s'];localStorage['fn.intro.%s']=1}catch(e){}const b=document.createElement('div');b.style.cssText='position:fixed;inset:0;z-index:2147483647';document.body.append(b);const go=()=>FNIntro(b,'%s',{fast:f,done:()=>b.remove()});document.fonts.load('700 20px Pix').then(go,go)})()</script>'''%(k,k,k)
    i=h.index('>',h.index('<body'))+1;return h[:i]+j+h[i:]
if not os.path.exists(R+'copy-it-wrong/sw.js'):
    s=open(R+'terminus/sw.js').read();open(R+'copy-it-wrong/sw.js','w').write(s.replace('terminus','copy-it-wrong'));m=json.load(open(R+'terminus/manifest.webmanifest'));json.dump(m,open(R+'copy-it-wrong/manifest.webmanifest','w'))
if not os.path.exists(R+'from-zero/sw.js'):
    os.makedirs(R+'from-zero/download',exist_ok=True);s=open(R+'terminus/sw.js').read();open(R+'from-zero/sw.js','w').write(s.replace('terminus','from-zero'));m=json.load(open(R+'terminus/manifest.webmanifest'));m.update(name='From Zero',short_name='From Zero',description=D['from-zero'][1],background_color='#eef3e6',theme_color='#eef3e6');json.dump(m,open(R+'from-zero/manifest.webmanifest','w'))
if not os.path.exists(R+'blot/sw.js'):
    os.makedirs(R+'blot/download',exist_ok=True);s=open(R+'terminus/sw.js').read();open(R+'blot/sw.js','w').write(s.replace('terminus','blot'));m=json.load(open(R+'terminus/manifest.webmanifest'));m.update(name='Blot',short_name='Blot',description=D['blot'][1],background_color='#f3b7a6',theme_color='#f3b7a6');json.dump(m,open(R+'blot/manifest.webmanifest','w'))
P=[('over-here','Over Here',D['over-here'][1],'#123c40',1),('blot','Blot',D['blot'][1],'#f3b7a6',1),('from-zero','From Zero',D['from-zero'][1],'#eef3e6',1),('terminus','Mind the Owls',D['terminus'][1],'#0d1016',6),('proper-conduct','Proper Conduct',D['proper-conduct'][1],'#f4ead6',6),('copy-it-wrong','Copy It Wrong',D['copy-it-wrong'][1],'#f6f2e9',2)]
if not os.path.exists(R+'headworks/sw.js'):
    s=open(R+'terminus/sw.js').read();open(R+'headworks/sw.js','w').write(s.replace('terminus','headworks'));m=json.load(open(R+'terminus/manifest.webmanifest'));m.update(name='Headworks',short_name='Headworks',description=D['headworks'][1],background_color='#dba65a',theme_color='#dba65a');json.dump(m,open(R+'headworks/manifest.webmanifest','w'))
if not os.path.exists(R+'slightly-off/sw.js'):
    s=open(R+'terminus/sw.js').read();open(R+'slightly-off/sw.js','w').write(s.replace('terminus','slightly-off'));m=json.load(open(R+'terminus/manifest.webmanifest'));m.update(name='Slightly Off',short_name='Slightly Off',description=D['slightly-off'][1],background_color='#ffffff',theme_color='#ffffff');json.dump(m,open(R+'slightly-off/manifest.webmanifest','w'))
if os.path.exists(R+'visiting-hours/play/index.html'):
    if not os.path.exists(R+'visiting-hours/sw.js'):
        os.makedirs(R+'visiting-hours/download',exist_ok=True);s=open(R+'terminus/sw.js').read();open(R+'visiting-hours/sw.js','w').write(s.replace('terminus','visiting-hours'));shutil.copy(R+'terminus/manifest.webmanifest',R+'visiting-hours/')
    P.append(('visiting-hours','Visiting Hours',D['visiting-hours'][1],'#17171e',1))
for k in [x for x in D if os.path.exists(R+f'{x}/play/index.html')]:
    p=R+f'{k}/play/index.html';h=open(p,encoding='utf8').read();open(p,'w',encoding='utf8').write(ident(k,h))
    if k in [x[0] for x in P]: continue
    for zf in glob.glob(R+f'{k}/download/*.zip'):
        z=zipfile.ZipFile(zf);L=[(i,z.read(i)) for i in z.infolist()];z.close();o=zipfile.ZipFile(zf,'w',zipfile.ZIP_DEFLATED);done=0
        if k in('kemetropolis','old-blood','extinction-run','cartographers-table','flop-trot'): L=[(i,re.sub(r'<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>','',h).encode() if i.filename.endswith('.html') else b) for i,b in L]
        for i,b in L:
            if i.filename.endswith('.html') and b'<body' in b and (k!='flyting' or 'play' in i.filename or len(L)<4): b=ident(k,b.decode('utf8')).encode();done+=1
            o.writestr(i.filename,b)
        o.close();print(k,'zip',done)
    sw=R+f'{k}/sw.js'
    if os.path.exists(sw): w=open(sw).read();open(sw,'w').write(re.sub(r'const C="([\w-]+?)-(\d+)"',lambda m:f'const C="{m[1]}-{max(22,int(m[2])+ (0 if int(m[2])>=22 else 0))}"',w,count=1))
for a in P: fin.pack(*a)
for _k in ('fractal',):
    _p=R+_k+'/index.html';_h=open(_p).read()
    if "media-src" not in _h and "img-src 'self' data:;" in _h: _h=_h.replace("img-src 'self' data:;","img-src 'self' data:; media-src 'self';",1);open(_p,'w').write(_h)
t=open(R+'sitemap.xml').read().replace(f'<url><loc>{U}slips/</loc><lastmod>2026-12-23</lastmod></url>','')
for u in ['copy-it-wrong/']+(['visiting-hours/'] if len(P)>3 else [])+['slightly-off/','headworks/','poems/','from-zero/','blot/','over-here/']:
    if u not in t: t=t.replace('</urlset>',f'<url><loc>{U}{u}</loc><lastmod>2026-12-23</lastmod></url></urlset>')
open(R+'sitemap.xml','w').write(t)
r=open(R+'README.md').read()
if 'player/' not in r: open(R+'README.md','a').write('''
## Player, slips and ratings (December 2026)

- `player/?g=<game>` frames `<game>/play/` and plays the studio intro (`games/intro.js`). Opened on its own, each game carries the same intro inside its file. Recently played games and the days in a row live in the browser only.
- The mark sits 20 across and 12 down on every page. Keep it there.
- The "Where it slipped" part of each page says what was being copied and what came out. The rest of them are at the bottom of `copy-it-wrong/`.
- Ratings are `shop_rate` and `shop_ratings` in `store-backend/schema.sql`. Totals only, no text, and nothing shows until three people have rated.
- `games/wide/` is the full screen art, `posters/wide/` the same thing as wallpapers.
- `copy-it-wrong/` and `visiting-hours/` are new games since December 23, 2026.
''')
print('packed')
