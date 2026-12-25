"""last step: packaging, the spiral's old bits, sizes, map"""
import re,os,json,zipfile,glob,datetime
from site3 import R,U
def cutsec(s,mark):
    i=s.index(mark);d=0
    for m in re.finditer(r'<section\b|</section>',s[i:]):
        d+=1 if m[0]!='</section>' else -1
        if d==0: return s[:i]+s[i+m.end():]
s=open(R+'world.html',encoding='utf8').read()
if 'id="noteband"' in s:
    b=re.search(r'<section class="band note" id="noteband">',s);s=cutsec(s,b[0])
s=s.replace('<section class="band newband" id="newband">','<section class="band newband" id="newband" hidden style="display:none">')
s=re.sub(r'<a href="#newband"[^>]*>.*?</a>|<button[^>]*data-to="newband"[^>]*>.*?</button>','',s)
s=s.replace('<button data-go="new">new</button>','')
open(R+'world.html','w',encoding='utf8').write(s)
def pack(k,name,line,color,ver):
    h=open(R+f'{k}/play/index.html',encoding='utf8').read();h=re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>','',h);h=re.sub(r"\nif\('serviceWorker'in navigator.*?\n","\n",h)
    for f in glob.glob(R+f'{k}/download/*'): os.remove(f)
    z=zipfile.ZipFile(R+f'{k}/download/{k}-offline.zip','w',zipfile.ZIP_DEFLATED);z.writestr(f'{name}/{name}.html',h);z.writestr(f'{name}/READ ME.txt',f'{name}\n\n{line}\n\nUnzip this folder, then open "{name}.html" in Chrome, Edge, Firefox or Safari.\nIt works with no internet. Your progress is saved in that browser.\n\nNew versions: {U}{k}/\nA first normal game.\n');z.close()
    m=json.load(open(R+f'{k}/manifest.webmanifest'));m.update(name=name,short_name=name,description=line,background_color=color,theme_color=color);json.dump(m,open(R+f'{k}/manifest.webmanifest','w'))
    p=R+f'{k}/sw.js';w=open(p).read();open(p,'w').write(re.sub(r'const C="[\w-]+"',f'const C="{k}-{ver}"',w,count=1))
from site3 import C
import base64
IDC=dict({k:(v[0],v[1]) for k,v in C.items()},flyting=('#1b120d','#fbf3e0'),fractal=('#14110d','#c6ff3d'),**{})
IDC['cartographers-table']=('#4f97a3','#fff6dc');IDC['the-draw']=('#0b4f4c','#fffaf0')
def ident(k,h):
    # IDENT: the mark builds from the ground up, then gets out of the way. once per visit, and never inside another page
    MKR=json.load(open('/fnw/logo.json'));bg,ink=IDC[k];h=re.sub(r'<script id="fn-id">.*?</script>','',h,flags=re.S)
    j='''<script id="fn-id">(()=>{try{if(top!==self||sessionStorage.fnid||matchMedia('(prefers-reduced-motion:reduce)').matches)return;sessionStorage.fnid=1}catch(e){return}const L=%s,d=document.createElement('div'),c=document.createElement('canvas'),P=8;d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:%s;display:grid;place-content:center;justify-items:center;pointer-events:none;transition:opacity .28s';d.setAttribute('aria-hidden','true');c.width=37*P;c.height=38*P;c.style.cssText='width:148px;height:152px;image-rendering:pixelated';d.append(c);document.documentElement.append(d);const x=c.getContext('2d');x.fillStyle='%s';const t0=performance.now();let r=37;const f=t=>{const k=Math.min(1,(t-t0)/520),to=37-Math.floor(k*38);for(;r>to&&r>=0;r--)for(let i=0;i<L[r].length;i++)if(L[r][i]==='#')x.fillRect(i*P,r*P,P,P);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>d.style.opacity=0,900);setTimeout(()=>d.remove(),1250)})()</script>'''%(json.dumps(MKR,separators=(',',':')),bg,ink)
    i=h.index('<body');i=h.index('>',i)+1;return h[:i]+j+h[i:]
if __name__=='__main__':
    for k in IDC:
        p=R+f'{k}/play/index.html'
        if os.path.exists(p):
            h=open(p,encoding='utf8').read();n=ident(k,h)
            if n!=h: open(p,'w',encoding='utf8').write(n)
            for zf in glob.glob(R+f'{k}/download/*.zip') if k not in('terminus','proper-conduct') else []:
                z=zipfile.ZipFile(zf);I=[(i,z.read(i)) for i in z.infolist()];z.close();o=zipfile.ZipFile(zf,'w',zipfile.ZIP_DEFLATED)
                for i,b in I:
                    if i.filename.endswith('.html') and b'<body' in b and k!='flyting': b=ident(k,b.decode('utf8')).encode()
                    o.writestr(i.filename,b)
                o.close()
            sw=R+f'{k}/sw.js'
            if os.path.exists(sw): w=open(sw).read();open(sw,'w').write(re.sub(r'const C="([\w-]+?)-(\d+)"',lambda m:f'const C="{m[1]}-{max(20,int(m[2]))}"',w,count=1))
    pack('terminus','Mind the Owls','You woke up on the wrong train. Owls run the post here.','#0d1016',5);pack('proper-conduct','Proper Conduct','Lihua uses your computer for you. Catch her when she lies.','#f4ead6',5)
    t=open(R+'sitemap.xml').read();t=re.sub(r'2026-12-2\d','2026-12-23',t);open(R+'sitemap.xml','w').write(t)
    p=R+'README.md';t=open(p).read()
    if 'posters are drawn' not in t: t+='- The posters are drawn by scripts, one technique each. `games/vt.js` makes the poster you press become the poster you land on. `games/edge.js` has one quiet edge per page now.\n- `terminus/` is Mind the Owls, a new game since December 23, 2026. The old metro tycoon is in the git history.\n';open(p,'w').write(t)
