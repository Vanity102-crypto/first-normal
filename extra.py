import re,os,zipfile,shutil,glob
from PIL import Image
R='/fnw/fn/'
def zipput(k,s):
    off=re.sub(r'<link[^>]*rel="?(?:icon|apple-touch-icon|manifest)"?[^>]*>','',s);off=re.sub(r'<script>[^<]{0,80}serviceWorker.*?</script>','',off,flags=re.S)
    z=glob.glob(R+k+'/download/*.zip')[0];a=zipfile.ZipFile(z);f=[(n,a.read(n)) for n in a.namelist()];a.close()
    with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as o:
        for n,d in f: o.writestr(n,off if n.endswith('.html') else d)
def bump(k):
    p=R+k+'/sw.js';w=open(p).read();open(p,'w').write(re.sub(r'const C="([\w-]+?)-(\d+)"',lambda m:f'const C="{m[1]}-{int(m[2])+1}"',w,count=1))
# Dept. of Buttons: 24 more
p=R+'dept-of-buttons/play/index.html';s=open(p).read();D=open('/fnw/dil.txt').read().strip()
if '@goosegov2' not in s:
    i=s.index('\n@mystery1 m');s=s[:i]+'\n'+D+s[i:];open(p,'w').write(s);zipput('dept-of-buttons',s);bump('dept-of-buttons')
# Cartographer's Table: save the picture, and play your eras back
p=R+'cartographers-table/play/index.html';s=open(p).read()
if 'picBtn' not in s:
    a='<button class="text-btn" id="dataBtn"';assert a in s
    s=s.replace(a,'<button class="text-btn" id="picBtn" title="Save your map as a picture">Save picture</button>\n      <button class="text-btn" id="lapBtn" title="Watch every era you have simulated" hidden>Play it back</button>\n      '+a,1)
    i=s.rindex('</body>');s=s[:i]+'''<div id="lap" hidden style="position:fixed;inset:0;z-index:99;background:#0d2226;display:grid;place-items:center"><canvas id="lapC" style="max-width:96vw;max-height:86vh;image-rendering:pixelated"></canvas><button class="text-btn" id="lapX" style="position:absolute;right:20px;top:20px;min-height:44px">Close</button></div>
<script>{
const $=i=>document.getElementById(i),snap=(k=1)=>{const m=$('mapCanvas'),o=$('overlay'),c=document.createElement('canvas');c.width=m.width*k;c.height=m.height*k;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle=getComputedStyle($('world')).backgroundColor||'#4f97a3';if(/, 0\\)/.test(x.fillStyle)||x.fillStyle==='rgba(0, 0, 0, 0)')x.fillStyle='#4f97a3';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);if(o&&o.getContext)x.drawImage(o,0,0,c.width,c.height);return c};
let F=[],t=0;$('picBtn').onclick=()=>{const m=$('mapCanvas'),c=snap(Math.max(1,Math.round(1800/m.width)));c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download="My map, Cartographer's Table.png";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)})};
$('simulateBtn').addEventListener('click',()=>{if(!F.length)F.push(snap());setTimeout(()=>{F.push(snap());if(F.length>80)F.splice(1,1);$('lapBtn').hidden=F.length<2},350)});
const stop=()=>{clearInterval(t);$('lap').hidden=true;$('lap').style.display='none'};$('lap').style.display='none';$('lapBtn').onclick=()=>{$('lap').hidden=false;$('lap').style.display='grid';const c=$('lapC'),x=c.getContext('2d');c.width=F[0].width;c.height=F[0].height;let i=0;const d=()=>{x.drawImage(F[i%F.length],0,0);i++};d();clearInterval(t);t=setInterval(d,480);$('lapX').focus()};$('lapX').onclick=stop;$('lap').onclick=e=>{if(e.target===$('lap'))stop()};addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('lap').hidden)stop()});
}</script>'''+s[i:];open(p,'w').write(s);zipput('cartographers-table',s);bump('cartographers-table')
# Novares: a reminder for your own calendar, nothing is sent anywhere
open(R+'novares/reminder.ics','w',newline='').write('\r\n'.join(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//first normal//Novares//EN','BEGIN:VEVENT','UID:novares-daily@first-normal','DTSTAMP:20261224T000000Z','DTSTART:20261226T080000','DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:Novares\\, today\'s work','DESCRIPTION:Pere says go on\\, he\'ll wait. https://vanity102-crypto.github.io/first-normal/novares/play/','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Novares','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''])) 
p=R+'novares/index.html';s=open(p).read()
if 'reminder.ics' not in s: s=re.sub(r'(<div class="how">.*?</ul>)',r'\1<p style="margin-top:18px"><a href="reminder.ics" download="Novares reminder.ics">Put a daily 8 AM reminder in your own calendar</a></p>',s,count=1,flags=re.S);open(p,'w').write(s)
# Flop Trot: his own new pictures
D=R+'flop-trot/';
for i,k in enumerate(('stretch','boom','ride','moon')): Image.open(f'/fnw/in/{k}.png').convert('RGB').save(D+f'img/{i+1}.jpg',quality=88)
Image.open('/fnw/in/box.png').convert('RGB').save(D+'img/box.jpg',quality=88)
p=D+'index.html';s=open(p).read();C=['He stretches. Let go and he snaps back.','Everything does something. This was a fridge and some TNT.','Leave a pogo stick in his way and he climbs on.','You can buy the moon. There is another way to get there.']
s=re.sub(r'<div class="pics n\d">.*?</div>(?=<div class="how">)','<div class="pics n2">'+''.join(f'<figure><img src="img/{i+1}.jpg" width="1140" height="855" loading="lazy" alt="{c}"><figcaption>{c}</figcaption></figure>' for i,c in enumerate(C))+'</div>',s,flags=re.S)
s=s.replace('<dd>Still being worked on</dd>','<dd>Finished, and I keep adding things</dd>').replace('Pull his arms, slap him with a fish, fire him from a cannon. He keeps walking.','Pull his arms, slap him with a fish, fire him from a cannon. 17 tools, 28 dares, 8 dolls. He keeps walking.');open(p,'w').write(s)
# sizes on pages, and the map of the site
for k in ('dept-of-buttons','cartographers-table','terminus','kemetropolis','flop-trot','proper-conduct'):
    p=R+k+'/index.html';kb=round(os.path.getsize(glob.glob(R+k+'/download/*.zip')[0])/1024);s=open(p).read();s=re.sub(r'(download>Download, )[^<]*',lambda m:m[1]+(f'{kb/1024:.1f} MB' if kb>999 else f'{kb} KB'),s);open(p,'w').write(s)
p=R+'sitemap.xml';s=open(p).read().replace('2026-12-23','2026-12-24')
for u in ('poems/','posters/','jars/'):
    if f'first-normal/{u}<' not in s: s=s.replace('</urlset>',f'<url><loc>https://vanity102-crypto.github.io/first-normal/{u}</loc><lastmod>2026-12-24</lastmod></url></urlset>')
open(p,'w').write(s)
s=open(R+'jars/index.html').read()
from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1200,'height':630});g.goto('http://localhost:8201/jars/');g.wait_for_timeout(500);g.evaluate("for(let i=0;i<9;i++)0");g.mouse.move(600,420);g.mouse.down();g.wait_for_timeout(9000);g.screenshot(path='/tmp/a.png');Image.open('/tmp/a.png').convert('RGB').save(R+'jars/share.jpg',quality=88)
    for k in ('proper-conduct','kemetropolis','terminus','old-blood','novares','flop-trot'):
        Image.open(f'/fnw/ka/p/{k}-wide.png').convert('RGB').resize((1200,675),1).crop((0,22,1200,652)).save(R+f'{k}/img/share.jpg',quality=88)
print('extra ok')
