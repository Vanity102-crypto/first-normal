import sys;from playwright.sync_api import sync_playwright as S;from PIL import Image
J=open('/fnw/bl/creature.js').read();F="@font-face{font-family:M;src:url(http://localhost:8201/games/f/blot.woff2)}@font-face{font-family:F;font-weight:600;src:url(data:font/woff2;base64,%s)}"%__import__('base64').b64encode(open('/fnw/bl/node_modules/@fontsource/familjen-grotesk/files/familjen-grotesk-latin-600-normal.woff2','rb').read()).decode()
PAPER="""g.fillStyle='#fbf6ea';g.fillRect(0,0,W,H);{const r=RNG(2);g.globalAlpha=.05;g.fillStyle='#7a5a30';for(let i=0;i<W*H/900;i++)g.fillRect(r()*W,r()*H,1+r()*7,1+r()*2);g.globalAlpha=1}SM=900;const dots=(n,cx,cy,r0,r1,s,q0,q1,sd)=>{const r=RNG(sd);g.globalCompositeOperation='multiply';for(let i=0;i<n;i++){const a=r()*6.3,d=r0+r()*(r1-r0),q=q0+r()*r()*(q1-q0),c=stain({...born(r),hair:0,legs:0,horn:0,tail:0},s,Math.max(8,q));g.drawImage(c,cx+Math.cos(a)*d-q*PAD,cy+Math.sin(a)*d-q*PAD,q*PAD*2,q*PAD*2)}g.globalCompositeOperation='source-over'};
const word=(x,y,h,col='#1d1830',gn={},sz=2)=>{g.fillStyle=col;g.font=`400 ${h}px M`;g.textAlign='left';g.fillText('BL',x,y);const w=g.measureText('BL').width,r=h*.33;creature(g,x+w+r*1.02,y-h*.315,r,Object.assign({hair:2,legs:2,horn:0,tail:0,mouth:0,lid:0,spot:0,body:0,sd:4021,eyes:1,ex:0,es:.5},gn),{size:sz,look:[.3,-.4]});g.fillStyle=col;g.font=`400 ${h}px M`;g.fillText('T',x+w+r*2.02,y)};"""
A={}
A['p1']=(1200,1800,PAPER+"""
const G={hair:5,legs:5,horn:2,tail:0,mouth:4,lid:0,spot:0,body:3,sd:99125,eyes:1,ex:-.03,es:.56};creature(g,600,700,455,G,{size:2,look:[.12,.98]});dots(16,600,700,560,800,2,5,30,8);
const T={hair:4,legs:2,horn:0,tail:0,mouth:1,lid:0,spot:0,body:0,sd:31,eyes:1,ex:0,es:.52};creature(g,652,1372,46,T,{size:0,look:[-.1,-1],feet:1});
word(70,1700,300,'#1d1830',{hair:0,legs:0,mouth:0,sd:77},5);g.fillStyle='#1d1830';g.font='600 46px F';g.textAlign='right';['Two of the same','make one that','is neither.'].forEach((s,i)=>g.fillText(s,1130,1508+i*56));""")
A['p2']=(1200,1800,"""SM=700;g.fillStyle='#1d1830';g.fillRect(0,0,W,H);g.save();g.beginPath();const m=46;g.rect(m,m,W-m*2,H-m*2);g.clip();{const w=W,h=H;"""+PAPER.replace("const dots","var dots").replace("const word","var word")+"""}g.restore();
const R=RNG(23),mk=(s,d)=>{if(!d)return{s,g:born(R),n:SY[R()*SY.length|0]};const a=mk(s-1,d-1),b=mk(s-1,d-1);return{s,g:breed(a.g,b.g,R),n:nameOf(a.n,b.n,R),p:[a,b]}};let q=mk(9,4);q.g.mouth=3;q.g.lid=0;q.g.hair=2;q.g.es=.5;
const Y=[440,872,1160,1372,1530],RR=[232,112,66,41,24],L=[];const go=(n,x,sp,d)=>{L.push([n,x,d]);if(n.p&&d<4)n.p.forEach((m,i)=>{const X=x+(i?sp:-sp);g.strokeStyle='#1d1830';g.lineCap='round';pen(g,curve([x+(i?1:-1)*RR[d]*.5,Y[d]+RR[d]*.7],[X,Y[d]+RR[d]*.85],[X,Y[d+1]-RR[d+1]*.8],12),[7,5,4,3][d],R);go(m,X,sp/2,d+1)})};go(q,600,272,0);for(const[n,x,d]of L)creature(g,x,Y[d],RR[d],n.g,{size:n.s,look:d?[(600-x)/600,-.8]:[0,.6]});
g.fillStyle='#1d1830';g.textAlign='center';g.font='600 52px F';g.fillText('Takes after everybody.',600,1668);{const h=74;g.font=`400 ${h}px M`;g.textAlign='left';g.fillText('BLOT',96,162)}""")
A['icon']=(1024,1024,PAPER+"""
const G={hair:2,legs:3,horn:0,tail:0,mouth:0,lid:0,spot:0,body:3,sd:4021,eyes:1,ex:0,es:.58};creature(g,512,540,330,G,{size:2,look:[.25,.3]});""")
A['logo']=(1360,500,PAPER[PAPER.index('SM='):]+"SM=400;word(20,400,360);")
WIDE="""()=>{ox=innerWidth*.665-JW*Z/2;wall();const b=__bl;Math.random=RNG(11);R=RNG(31);
const put=(s,x,y,G)=>{const q=b.add(s,x,y,G);q.age=0;return q};put(7,100,370,{eyes:1,mouth:3,horn:2,hair:2,lid:0,es:.5});put(6,262,400,{mouth:0,hair:4,lid:0});put(5,344,290,{horn:4,mouth:5});put(4,205,280,{lid:1,mouth:2});put(3,262,205,{eyes:2,mouth:1,hair:6});put(2,58,235);put(1,120,240);put(4,348,440,{hair:3,mouth:4});put(0,180,470);put(0,30,470);put(2,190,460);put(1,320,180);
for(let i=0;i<140;i++)step(.016);pop=[];P=[];b.setcur(3);cur.g=Object.assign(cur.g,{hair:4,mouth:1,horn:0,lid:0});b.at(208);for(let i=0;i<20;i++)step(.016);pop=[];over=0;draw();for(const i of['ti','sc','rt','wn'])$(i).style.display='none'}"""
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for k in sys.argv[1:] or [*A,'wide']:
        if k=='wide':
            c=b.new_context(viewport={'width':1920,'height':1080});g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto('http://localhost:8201/blot/play/');g.wait_for_timeout(1200);g.evaluate(WIDE);g.evaluate("()=>{step=()=>{};const d=draw;draw=()=>{};d()}");g.wait_for_timeout(300);g.screenshot(path='/fnw/in/blot-wide.png');continue
        W,H,js=A[k];g=b.new_page(viewport={'width':W,'height':H});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto('http://localhost:8201/privacy/');g.set_content(f'<style>{F}</style><body style="margin:0"><canvas id=c width={W} height={H}></canvas><script>{J};window.go=async()=>{{await document.fonts.load("40px M");await document.fonts.load("600 40px F");const W={W},H={H},g=c.getContext("2d");{js}}}</script>');g.evaluate('go()');g.wait_for_timeout(200);g.screenshot(path=f'/fnw/in/blot-{k}.png',omit_background=k=='logo')
Image.open('/fnw/in/blot-icon.png').convert('RGB').resize((512,512),1).save('/fnw/fn/blot/img/icon.png')
i=Image.open('/fnw/in/blot-logo.png');i=i.crop(i.getbbox());print('logo',i.size);i.resize((900,i.height*900//i.width),1).save('/fnw/fn/blot/img/logo.png');o=Image.new('RGB',(1900,800),'#777');x=0
for k in('p1','p2','icon','wide'):
    i=Image.open(f'/fnw/in/blot-{k}.png').convert('RGB');i=i.resize((i.width*760//i.height,760)) if k!='wide' else i.resize((880,495));i=i.resize((160,160)) if k=='icon' else i;o.paste(i,(x if k!='wide' else 1020,0 if k!='icon' else 560) if k!='icon' else (1020,520));x+=i.width+4
o.save('/tmp/zz.png')
