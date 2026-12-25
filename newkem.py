import re,os,shutil,zipfile
from PIL import Image
R='/fnw/fn/'
rd=lambda p:open(p,encoding='utf-8').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)
def sub(s,a,b): assert a in s,a[:80]; return s.replace(a,b,1)
HEAD='<link rel="manifest" href="../manifest.webmanifest"><link rel="icon" href="../img/icon.png"><link rel="apple-touch-icon" href="../img/icon.png"><meta name="robots" content="noindex">'
SW='<script>if("serviceWorker" in navigator&&top===self)navigator.serviceWorker.register("../sw.js").catch(()=>{})</script>'
def install(d,src,folder):
    s=rd(src);z=R+d+f'/download/{d}-offline.zip'
    with zipfile.ZipFile(z) as f: txt=f.read([n for n in f.namelist() if n.endswith('.txt')][0]).decode()
    with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as f: f.writestr(f'{folder}/{folder}.html',s);f.writestr(f'{folder}/READ ME.txt',txt)
    kb=round(os.path.getsize(z)/1024)
    i=s.index('</title>')+8;t=s[:i]+HEAD+s[i:];i=t.rindex('</body>');wr(R+d+'/play/index.html',t[:i]+SW+t[i:])
    p=R+d+'/sw.js';w=rd(p);wr(p,re.sub(r'const C="([\w-]+?)-(\d+)"',lambda m:f'const C="{m[1]}-{int(m[2])+1}"',w,count=1))
    p=R+d+'/index.html';s=re.sub(r'Download, [\d.]+ [KM]B',f'Download, {kb} KB',rd(p));wr(p,s);return kb
if __name__=="__main__" and "install" in __import__("sys").argv: print(install('kemetropolis','in/kem.html','KEMETROPOLIS'),install('flop-trot','in/flop.html','Flop Trot'))
D=R+'kemetropolis/';shutil.copy('in/kemlogo.png',D+'img/logo.png')
if os.path.exists(D+'img/logo.svg'): os.remove(D+'img/logo.svg')
J=lambda n,o,w,h:Image.open(f'in/s/k-{n}.png').convert('RGB').resize((w,h),Image.LANCZOS).save(D+f'img/{o}.jpg',quality=88)
for n,o in(('Boss','1'),('Valley','2'),('Condor','3'),('Stealth','4'),('Poker','5'),('Lake','6')): J(n,o,1280,720)
im=Image.open('in/s/k-Valley.png').convert('RGB');w=im.height*8//5;x=(im.width-w)//2;Image.open('in/s/k-Walk.png').convert('RGB').crop((0,0,w,im.height)).resize((960,600),Image.LANCZOS).save(D+'img/cover.jpg',quality=88)
Image.open('in/s/k-Walk.png').convert('RGB').crop((0,0,w,im.height)).resize((560,350),Image.LANCZOS).save(D+'img/thumb.jpg',quality=86)
s=rd(D+'index.html')
s=re.sub(r'<img src="img/logo\.svg" alt="KEMETROPOLIS"[^>]*>','<img src="img/logo.png" alt="KEMETROPOLIS" width="1302" height="162" style="image-rendering:pixelated">',s)
i=s.index('<p class="lead">');j=s.index('</div></section></div>',i)
s=s[:i]+'''<p class="lead">Kep is a small round green bug in cyber Egypt. His job is pushing the sun for the Gilded, who live in towers and have never pushed anything. One day the pump breaks, and he keeps walking. Down the Nile, through the underworld and up the Andes.</p><div class="facts"><div><h3>About forty scenes</h3><p>Boss fights, stealth, poker, a rhythm festival, a condor to fly. It changes game on you a lot.</p></div><div><h3>Eight endings</h3><p>Your heart gets weighed. What you did counts.</p></div><div><h3>A place of your own</h3><p>Earn stones and build a territory between runs. A beetle with a plot.</p></div></div>'''+s[j:]
C=[('1','Ra-Aten. The sun that has never lost.'),('2','The Sacred Valley, with a llama.'),('3','Riding a condor through 26 drones.'),('4','Sneaking out. Dashing smells.'),('5','The house always wins. They checked.'),('6','The Mirror Pool shows what the stream wants.')]
s=re.sub(r'<div class="pics n\d">.*?</div>(?=<div class="how">)','<div class="pics n2">'+''.join(f'<figure><img src="img/{a}.jpg" width="1280" height="720" loading="lazy" alt="{b}"><figcaption>{b}</figcaption></figure>' for a,b in C)+'</div>',s,flags=re.S)
s=sub(s,'<li>A and D to move, W to hop, E to talk</li><li>Space moves the talking along</li>','<li>A and D or the arrows to push, W to hop, E to talk</li><li>Space moves the talking along</li><li>A controller works. On a phone you get a pad and buttons</li>')
s=re.sub(r'<dt>Plays on</dt><dd>.*?</dd><dt>Status</dt><dd>.*?</dd>','<dt>Plays on</dt><dd>Computer, tablet or phone. Turn a phone sideways</dd><dt>Status</dt><dd>Finished</dd>',s);wr(D+'index.html',s)
F=R+'flop-trot/index.html';s=rd(F);print(re.sub(r'<style>.*?</style>','',s,flags=re.S)[900:5200])
