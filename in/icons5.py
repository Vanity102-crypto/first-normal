from playwright.sync_api import sync_playwright as S;from PIL import Image
import base64,json
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page();g.add_init_script("localStorage['fn.intro.dept-of-buttons']=1;window.requestAnimationFrame=()=>0");g.route('**/dept-of-buttons/play/',lambda r:r.fulfill(body=open('/fnw/fn/dept-of-buttons/play/index.html').read().replace('let c,Z=1,k=0,fr=0,T=0;','let c,Z=1,k=0,fr=0,T=0;window.__e=s=>eval(s);',1),content_type='text/html'));g.goto('http://localhost:8201/dept-of-buttons/play/');g.wait_for_timeout(700)
    d=g.evaluate("s=>__e(s)","""(()=>{const v=document.createElement('canvas');v.width=v.height=1024;const old=c;c=v.getContext('2d');c.scale(1024/200,1024/200);c.lineCap=c.lineJoin='round';Z=1024/200*.62;T=.2;k=3;fr=1;c.fillStyle='#58b7ff';c.fillRect(0,0,200,200);c.fillStyle='#ffffff66';for(let y=0,r=0;y<210;y+=11,r++)for(let x=r%2*5.5;x<210;x+=11){c.beginPath();c.arc(x,y,1+y/200*2.6,0,7);c.fill()}
      Z=1;peter(96,312,1.92,{e:'worry',nolegs:1,sweat:0,look:[.5,1],p:.35,h:[[-40,-4],[24,-66]]});for(const[x,y,s]of[[40,60,2],[158,44,1.6],[30,104,1.5]])at(x,y,s,()=>P([[0,-7],[4,1],[0,5],[-4,1]],W_,2));redbtn(156,207,1.7,0);const u=v.toDataURL();c=old;return u})()""");open('/fnw/ic2/dob.png','wb').write(base64.b64decode(d.split(',')[1]))
    m=json.load(open('/fnw/mark.json'))['d']
    for n,sz,k in (('app-512',512,.62),('app-192',192,.62),('app-mask-512',512,.5)):
        g=b.new_page(viewport={'width':sz,'height':sz});q=sz*k/38;g.set_content(f'<body style="margin:0;background:#0b0b0c"><svg width="{sz}" height="{sz}" viewBox="0 0 {sz} {sz}" shape-rendering="crispEdges"><g transform="translate({(sz-37*round(q))/2} {(sz-38*round(q))/2}) scale({round(q)})"><path fill="#fbf8f2" d="{m}"/></g></svg>');g.screenshot(path=f'/fnw/ic2/{n}.png');g.close()
c=Image.new('RGB',(1500,420),'#808');x=0
for f in('dob','app-512','app-mask-512'): a=Image.open(f'/fnw/ic2/{f}.png').convert('RGB').resize((400,400),1);c.paste(a,(x,0));x+=405
a=Image.open('/fnw/ic2/dob.png').convert('RGB').resize((92,92),1);c.paste(a,(x,0));c.save('/tmp/zz.png')
