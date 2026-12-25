import sys;sys.path.insert(0,'/fnw/po');import P,W;from playwright.sync_api import sync_playwright as S;from PIL import Image
# a filled in bubble: one long pencil line going back and forth, thick enough that it is grey and not teeth
fz=W.jw(P.FZJS+"""g.fillStyle='#eef3e6';g.fillRect(0,0,W,H);
const cx=500,cy=530,rx=420,ry=285;g.save();g.beginPath();g.ellipse(cx,cy,rx-14,ry-14,0,0,7);g.fillStyle='#fbfcf4';g.fill();
g.beginPath();g.ellipse(cx,cy,rx+6,ry+2,0,0,7);g.clip();g.lineCap=g.lineJoin='round';let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
for(const[c,w,n,k]of[['#6b6b66',46,17,1],['#4a4a48',34,15,.97],['#333331',15,21,.95]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<=n;i++){const x=cx-rx*k+2*rx*k*i/n,u=(x-cx)/rx,h=ry*Math.sqrt(Math.max(0,1-u*u))*k;const t=x+34+r()*16,b=x-34-r()*16;if(!i)g.moveTo(b,cy+h);g.lineTo(t,cy-h*(.93+r()*.09));g.lineTo(b+2*rx*k/n*.5,cy+h*(.93+r()*.09))}g.stroke()}g.restore();
g.strokeStyle='#1d7a55';g.lineWidth=36;g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.stroke();PEN(700,560,860,104,Math.PI+.86)""",1024,1024)
man='<ellipse cx="0" cy="-452" rx="34" ry="44"/><path d="M-12 -416L12 -416L14 -388Q50 -384 54 -352L62 -190Q62 -172 50 -172Q38 -172 37 -190L32 -300L34 -190L30 0Q30 14 46 18L46 26L8 26L4 -170L-4 -170L-8 26L-46 26L-46 18Q-30 14 -30 0L-34 -190L-32 -300L-37 -190Q-38 -172 -50 -172Q-62 -172 -62 -190L-54 -352Q-50 -384 -14 -388Z"/>'
# the shadow has its arm up. he does not
shade=man.replace('M-12 -416L12 -416L14 -388Q50 -384 54 -352L62 -190Q62 -172 50 -172Q38 -172 37 -190L32 -300','M-12 -416L12 -416L14 -388Q36 -386 50 -404L104 -520Q112 -536 124 -530Q136 -524 130 -508L78 -376Q66 -346 38 -336L32 -300')
so=f'<svg width="1024" height="1024" viewBox="0 0 1024 1024" style="display:block"><rect width="1024" height="1024" fill="#fdfdfb"/><path d="M0 500L1024 400V1024H0Z" fill="#151515"/><g fill="#fdfdfb" transform="translate(322 575) matrix(1.5 -.06 -.86 -.82 0 0)">{shade}</g><g transform="translate(322 570) scale(1.08)"><g fill="#fdfdfb" stroke="#fdfdfb" stroke-width="26" stroke-linejoin="round">{man}</g><g fill="#151515">{man}</g><path d="M-14 -430H14V-400H-14Z" fill="#151515"/></g></svg>'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':1024,'height':1024});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/privacy/')
    for n,h in(('from-zero',fz),('slightly-off',so)): g.set_content('<body style="margin:0">'+h);g.wait_for_timeout(700);g.screenshot(path=f'/tmp/i_{n}.png')
o=Image.new('RGB',(1130,512),'#888')
for i,n in enumerate(('from-zero','slightly-off')):
    a=Image.open(f'/tmp/i_{n}.png').convert('RGB').resize((512,512),1);a.save(f'/tmp/f_{n}.png');o.paste(a.resize((440,440)),(i*450,0));o.paste(a.resize((64,64),1),(920+i*80,10));o.paste(a.resize((36,36),1),(920+i*80,90))
o.save('/tmp/si.png')
