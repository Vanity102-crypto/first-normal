import sys,re,json,base64,os,shutil
sys.argv=['x'];src=open('/fnw/site.py').read()
# reuse the game edits without touching the repo
exec(src[:src.index("os.chdir(R)")]);
exec(src[src.index("def buttons_game"):src.index("p=R+NEW+'/play/index.html'")])
import art
from lib import font
from fontTools.pens.pointInsidePen import PointInsidePen
exec(src[src.index("F,gs,cm,em=font"):src.index("D='kemetropolis'")])
W='/fnw/w/';O='/fnw/pub/'
fix=lambda s:s.replace("tx('DEPT. OF',-82,3,44,INK);tx('BUTTONS',70,3,58,RED)","tx('DEPT. OF',-97,3,38,INK);tx('BUTTONS',61,3,53,RED)")
pt=fix(buttons_game(rd(W+'peter.html')));wr(O+'peter.html',pt);km=kemet_game(rd('/fnw/g/kemet.html'));wr(O+'kemet.html',km)
# wedjat
l=rd(B+'wed.svg').replace('viewBox="40 40 1120 460"','viewBox="536 196 600 126"');i=l.index('>')+1
inner=l[i:l.rindex('</svg>')];inner=inner[inner.index('<g transform="translate(546'):inner.index('<rect')]
wr(O+'wedjat.html',rd(W+'wedjat-new.html').replace('LOGO',l[:i]+inner+'</svg>',1))
# headgate tale title
h=rd(W+'headgate.html');k=h.index('fillText("HEADGATE",v/2+2.5,451)');a=h.rindex('e.fillStyle="rgba(224,51,122,.28)"',0,k);z='se(e,"HEADGATE",v/2,450,d.bone,d.ink,10),';b=h.index(z,k)+len(z)
import xml.etree.ElementTree as ET
ops=[]
def walk(e,tr):
    t=e.tag.split('}')[-1]
    if e.get('transform'): tr=tr+[e.get('transform')]
    if t=='rect': d='M{0} {1}h{2}v{3}h-{2}z'.format(*(e.get(k) for k in ('x','y','width','height')))
    else: d=e.get('d')
    if d:
        nums=[]
        for q in tr:
            for n,a in re.findall(r'(\w+)\(([^)]*)\)',q): nums.append([n]+[float(v) for v in a.split()])
        ops.append([d,e.get('fill'),nums,e.get('stroke') or 0,float(e.get('stroke-width') or 0)])
    for c in e: walk(c,tr)
walk(ET.fromstring(rd(B+'hea.svg')),[])
draw='(()=>{e.save();e.translate(v/2-372-60*.6966,262-112*.6966);e.scale(.6966,.6966);for(const[d,f,t,s,w]of '+json.dumps(ops,separators=(',',':'))+'){e.save();for(const[n,...a]of t){if(n=="translate")e.translate(a[0],a[1]);if(n=="scale")e.scale(a[0],a[0])}const p=new Path2D(d);if(s){e.strokeStyle=s;e.lineWidth=w;e.lineCap="round";e.stroke(p)}else{e.fillStyle=f;e.fill(p)}e.restore()}e.restore()})(),'
h=h[:a]+draw+h[b:];wr(O+'headgate.html',h)
# forum platform: the private build
wr(O+'forum/index.html',''),wr(O+'forum/app.js','')
# hub: public home, with the private-only pieces put back and the games loaded from its own files
s=rd(R+'index.html');o=rd('/fnw/site.html')
for a,b in (('fractal/play/','roms/fractal.html'),('dept-of-buttons/play/','roms/peter.html'),('stillfall/play/','roms/stillfall/index.html'),('art/spiral.html','roms/spiral.html'),('kemetropolis/play/','roms/kemet.html'),('school/','roms/platform/index.html')): s=sub(s,"rom:{f:'"+a+"'","rom:{f:'"+b+"'")
for a,b in (('terminus/play/','roms/terminus/index.html'),('old-blood/play/','roms/oldblood.html'),('novares/play/','roms/novares.html'),('flop-trot/play/','roms/floptrot.html'),('flyting/play/','roms/flyting.html'),('cartographers-table/play/','roms/carto.html'),('the-draw/play/','roms/draw.html'),('static-shift/play/','roms/static.html'),('waterlogged/','roms/waterlogged.html')): s=sub(s,"'"+a+"'","'"+b+"'")
s=sub(s,'src="art/${w.id}.jpg"','src="roms/art/${w.id}.jpg"')
s=re.sub(r'<a href="games/"[^>]*>play the games</a>','<a href="https://vanity102-crypto.github.io/first-normal/games/" target="_blank" rel="noopener" style="display:flex;align-items:center;min-height:44px;flex:none;font-weight:600">the live games</a>',s)
i=o.index("setRom('headgate'");j=o.index("setRom('terminus'",i);k=o.index("{const w=wById('headgate')",j);m=o.index("{const w=wById('oxygen')",k)
s=sub(s,"setRom('terminus'",o[i:j].replace("'eastongue.html'","'roms/eastongue.html'")+"setRom('oxygen','roms/extinction.html','Extinction Run');setRom('terminus'",1)
a=s.index("{const w=wById('headgate');w.st=");b=s.index("{const w=wById('oxygen')",a);s=s[:a]+o[k:m]+s[b:]
i=o.index("{const w=wById('poems');w.n=");j=o.index("{const w=wById('forum');",i);s=sub(s,"{const w=wById('forum');w.n=",o[i:j]+"{const w=wById('forum');w.n=",1)
s=sub(s,'const ASUNDER=[];',re.search(r"const ASUNDER=\[.*?\];",o,re.S).group(0));s=s.replace("['a','the poem']","['a','Drawn Asunder']").replace('margin-bottom:18px"></h3>${ASUNDER','margin-bottom:18px">Drawn Asunder</h3>${ASUNDER')
wr(O+'hub/index.html',s);wr(O+'hub/roms/peter.html',pt);wr(O+'hub/roms/kemet.html',km);cp(W+'flop.html',O+'hub/roms/floptrot.html');wr(O+'hub/roms/eastongue.html',h)
shutil.rmtree(O+'hub/roms/stillfall',ignore_errors=True);shutil.copytree('/fnw/still',O+'hub/roms/stillfall');cp(W+'still-index.html',O+'hub/roms/stillfall/index.html')
for f in ('line','headgate','sims'): cp(R+f'art/{f}.jpg',O+f'hub/roms/art/{f}.jpg')
# waterlogged page and extension
shutil.rmtree(O+'water',ignore_errors=True);shutil.copytree(R+'waterlogged',O+'water');os.remove(O+'water/waterlogged-extension.zip')
X='/fnw/ext/waterlogged-extension/';files=[]
for r,_,fs in os.walk(X):
    for f in sorted(fs):
        p=os.path.join(r,f);rel=os.path.relpath(p,X)
        files.append({'path':rel,'base64':base64.b64encode(open(p,'rb').read()).decode()} if f.endswith(('.png','.woff2')) else {'path':rel,'text':rd(p)})
wr(O+'water/extension-files.json',json.dumps(files))
