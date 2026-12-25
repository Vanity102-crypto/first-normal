"""Wide scenes, 1920x1080. The left third stays quiet so words can sit on it. And the second posters, 1200x1800."""
import sys,json;sys.path.insert(0,'/fnw');sys.path.insert(0,'/fnw/po')
from P import *
from P import D as D1
import keyart as KA
from opts import pere,beast,star
D={}
def jw(body,w=1920,h=1080): return f'<canvas id="c" width="{w*2}" height="{h*2}" style="position:absolute;inset:0;width:{w}px;height:{h}px"></canvas><script>'+open('/fnw/owl/art.js').read()+open('/fnw/pc2/doll.js').read()+f'const c=document.getElementById("c"),g=c.getContext("2d");g.scale(2,2);const W={w},H={h},'+'''{sin,cos,PI,abs,min,max,hypot,floor,sqrt}=Math;let _s=7;const rn=()=>{_s=(_s*16807)%2147483647;return _s/2147483647};
window.go=(async()=>{await new Promise(r=>setTimeout(r,60));await document.fonts.ready;'''+body+'})()</script>'
sv=lambda s,w=1920,h=1080:f'<svg style="position:absolute;inset:0" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{s}</svg>'
OWL=r'''const beak=(X,Y,k)=>{ /* a real bill: brow, cere, hook. engraved along its own curve */
const wd=t=>t<.42?46+44*sin(t/.42*PI/2):t<.93?90*Math.pow(1-(t-.42)/.62,.62):90*Math.pow(1-.51/.62,.62)*(1-(t-.93)/.07)*.98,HT=400,at=(u,t)=>[X+u*wd(t)*k,Y+(t*HT-(1-u*u)*14+Math.abs(u)*10)*k];
/* the lower half, tucked behind and only showing at the sides */
g.fillStyle=Scr.INK;g.beginPath();for(let i=0;i<=30;i++){const a=PI*i/30;g.lineTo(X+cos(a)*88*k,Y+(196+sin(a)*128)*k)}g.fill();for(const s of[-1,1])for(let i=0;i<13;i++){const t=i/13;Scr.sc(g,X+s*(74-t*26)*k,Y+(214+t*74)*k,PI/2+s*.5,26*k,4.4*k,Scr.RUST)}
const path=()=>{g.beginPath();for(let i=0;i<=60;i++)g.lineTo(...at(-1,i/60));for(let i=60;i>=0;i--)g.lineTo(...at(1,i/60));g.closePath()};
g.save();path();g.lineWidth=20*k;g.strokeStyle=Scr.INK;g.lineJoin='round';g.stroke();g.fillStyle=Scr.INK;g.fill();g.clip();
const N=30;for(let j=0;j<=N;j++){const u=-1+2*j/N,lit=max(.1,min(1,1.02-1.15*Math.abs(u+.26)+(u<-.9?.2:0)));for(let i=2;i<58;i++){const t=i/60,p=at(u,t),q=at(u,t+1/58),cere=t<.3,tone=cere?lit*.5:lit*(t>.86?.55:1);g.strokeStyle=cere?'#8fa7b8':Scr.BONE;g.lineWidth=max(.8,wd(t)*2*k/N*(.22+.82*tone));g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke()}}
/* where the cere ends, the ridge, and two nostrils */
g.strokeStyle=Scr.INK;g.lineCap='round';g.lineWidth=7*k;g.beginPath();for(let i=0;i<=20;i++){const u=-1+i/10,[x,y]=at(u,.31-.07*(1-u*u));g.lineTo(x,y)}g.stroke();for(const s of[-1,1]){g.fillStyle=Scr.INK;g.beginPath();g.ellipse(X+s*38*k,Y+84*k,9*k,20*k,s*.45,0,7);g.fill()}
g.restore();
/* bristles fall over the top of it from both sides */
for(const s of[-1,1])for(let i=0;i<64;i++){const t=i/64;Scr.sc(g,X+s*(8+t*92)*k,Y+(-26+t*150+Scr.R()*22)*k,PI/2-s*(.1+t*.42+Scr.R()*.2),(44+Scr.R()*46)*k,5.4*k,i%4===0?Scr.RUST:i%3?Scr.GOLD:Scr.BONE,s*7*k)}};
const face=(CX,ey,k,cut)=>{const ex=292*k,er=232*k;for(let i=0;i<11000;i++){const a=Scr.R()*2*PI,r=(300+Math.pow(Scr.R(),.7)*820)*k,x=CX+cos(a)*r,y=ey+sin(a)*r*.98;if(y<-60||y>H+60||x>W+60||x<cut+Scr.R()*160)continue;const dl=min(hypot(x-(CX-ex),y-ey),hypot(x-(CX+ex),y-ey));if(dl<er*1.55)continue;const light=.3+.7*min(1,max(0,(x-cut)/900));Scr.sc(g,x,y,a+(Scr.R()-.5)*.2,(54+Scr.R()*70)*k,(5+Scr.R()*6)*light*k,((r/k/64|0)%3===0)?Scr.RUST:Scr.R()<.12?Scr.BONE:Scr.GOLD,(Scr.R()-.5)*18)}
for(const s of[-1,1])for(let q=0;q<3;q++)for(let i=0;i<190;i++){const a=i/190*2*PI+q*.02,r=er*(1.03+q*.2),x=CX+s*ex+cos(a)*r,y=ey+sin(a)*r;if((x-CX)*s<16*k)continue;Scr.sc(g,x,y,a+(Scr.R()-.5)*.08,er*(.26+Scr.R()*.12),6.5*k,q===1?Scr.RUST:q?Scr.GOLD:Scr.BONE)}
for(const s of[-1,1])for(let i=0;i<70;i++)Scr.sc(g,CX+s*(14+Scr.R()*26)*k,ey+(-150+i*1.6)*k,s>0?-.5-Scr.R()*.16:PI+.5+Scr.R()*.16,(380+Scr.R()*170)*k,9*k,Scr.BONE,s*-26*k);
for(const s of[-1,1]){const x=CX+s*ex;g.fillStyle=Scr.INK;g.beginPath();g.arc(x,ey,er,0,7);g.fill();g.fillStyle=Scr.GOLD;g.beginPath();g.arc(x,ey,er*.93,0,7);g.fill();for(let i=0;i<260;i++){const a=i/260*2*PI;Scr.sc(g,x+cos(a)*er*.62,ey+sin(a)*er*.62,a,er*.29,4.4*k,i%2?'#e0633a':'#ffe27a')}g.fillStyle=Scr.INK;g.beginPath();g.arc(x-er*.12,ey+er*.06,er*.58,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+er*.16,ey-er*.26,er*.12,0,7);g.fill()}
beak(CX,ey+112*k,k)};'''
TRAIN='''const train=(x,y,k)=>{for(let c=0;c<4;c++){const X=x-c*92*k;Scr.hatch(g,X,y-46*k,X+84*k,y-8*k,5*k,16*k,2.6*k,c?Scr.BONE:Scr.GOLD,(a,b)=>{const u=(a-X)/k,v=(b-y)/k;if(u>12&&u<72&&v>-38&&v<-22&&((u-12)%20)<14)return null;return[1.2,1]});for(let q=0;q<3;q++){g.fillStyle='#ffe27a';g.fillRect(X+(14+q*20)*k,y-37*k,12*k,13*k)}for(const q of[20,64]){g.strokeStyle=Scr.BONE;g.lineWidth=2.6*k;g.beginPath();g.arc(X+q*k,y-5*k,6*k,0,7);g.stroke()}}for(let i=0;i<90;i++){const t=Scr.R();Scr.sc(g,x+(88+t*330)*k,y-28*k+(Scr.R()-.5)*t*150*k,(Scr.R()-.5)*.2,(20+Scr.R()*40)*k,1.8*k,'#ffe27a')}};'''
D['terminus']=('#0d1016',jw('''Scr.seed(5);g.fillStyle=Scr.INK;g.fillRect(0,0,W,H);for(let i=0;i<150;i++)Scr.sc(g,Scr.R()*1100,Scr.R()*560,.5,3+Scr.R()*5,1.6,Scr.R()<.3?Scr.BONE:'#42566a');
for(let r=0;r<3;r++)for(let i=0;i<11;i++){const h=[210,300,420][r]*(.7+Scr.R()*.5);Scr.pine(g,i*118-60+Scr.R()*70+r*30,[850,960,1110][r],h,['#2a3644','#42566a','#7d93a5'][r],.8+r*.25)}'''+OWL+TRAIN+'''{g.fillStyle=Scr.INK;g.beginPath();g.moveTo(W,0);for(let i=0;i<=60;i++){const a=-PI/2-PI*i/60;g.lineTo(1500+cos(a)*(660+Scr.R()*26),500+sin(a)*720)}g.lineTo(W,H);g.fill()}face(1500,500,.98,880);for(let x=0;x<840;x+=14)Scr.sc(g,x,706+sin(x*.004)*10,.0,18,3,'#8fa7b8');train(560,704,.9)'''))
def doll(x,y,s,a,red='#c4271b',bg='#f4ead6'):
    import subprocess
    return KA.G(subprocess.run(['node','-e',f"const D=require('/fnw/pc2/doll.js');console.log(D.figure({json.dumps(a)},'{red}','{bg}'))"],capture_output=True,text=True,check=True).stdout,f'translate({x} {y}) scale({s})')
SH='<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="10" dy="16" stdDeviation="9" flood-color="#5a2a12" flood-opacity=".38"/></filter><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .1  0 0 0 .22 0"/></filter></defs>'
CUR='M0 0L0 148L34 116L58 172L86 160L62 106L110 104Z'
def grain(w,h): return f'<rect width="{w}" height="{h}" filter="url(#gr)" opacity=".5" style="mix-blend-mode:multiply"/>'
def bar(cx,cy,w,s,by): # a puppeteer's cross in her fist, five strings from its ends to five holes in the arrow
    e=[(cx-w/2,cy),(cx-w*.2,cy+44),(cx,cy+10),(cx+w*.2,cy-30),(cx+w/2,cy)];h=[(9,34),(28,50),(50,70),(71,88),(92,97)]
    q=[(cx+(x-46)*s,by+y*s) for x,y in h];e=[e[0],e[1],e[2],e[3],e[4]]
    st=''.join(f'<path d="M{a:.0f} {b:.0f}L{x:.0f} {y:.0f}" stroke="#1d1a1a" stroke-width="3.5"/>' for (a,b),(x,y) in zip(e,q))
    kn=''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="8" fill="#1d1a1a"/>' for x,y in q)+''.join(f'<circle cx="{a:.0f}" cy="{b:.0f}" r="7" fill="#1d1a1a"/>' for a,b in e)
    wood=f'<g filter="url(#sh)"><path d="M{cx-w/2-22} {cy-13}h{w+44}v26h{-w-44}z" fill="#1d1a1a"/><path d="M{cx-w*.2-22} {cy+54}L{cx+w*.2+4} {cy-48}l20 14L{cx-w*.2+2} {cy+66}z" fill="#1d1a1a"/></g>'
    return f'<g filter="url(#sh)"><path transform="translate({cx-46*s} {by}) scale({s})" d="{CUR}" fill="#fffaf0" stroke="#1d1a1a" stroke-width="7" stroke-linejoin="round"/></g>'+st+kn,wood
_ar,_wd=bar(916,652,340,1.42,768)
D['proper-conduct']=('#f4ead6',sv(SH+'<rect width="1920" height="1080" fill="#f4ead6"/><g filter="url(#sh)">'+''.join(f'<path d="M{i*80} 0h80v34l-40 34l-40 -34Z" fill="#c4271b"/>' for i in range(24))+'</g><g filter="url(#sh)">'+doll(1470,548,2.72,dict(la=86,lb=-8,ra=-40,rb=64,h=-6,b=2))+'</g>'+_wd+'<circle cx="916" cy="652" r="40" fill="#c4271b"/><path d="M890 634q26 -10 52 0M890 652q26 -10 52 0M890 670q26 -10 52 0" stroke="#f4ead6" stroke-width="5" fill="none" stroke-linecap="round"/>'+_ar+''.join(f'<path d="M{i*96} 1080v-26l48 -30l48 30v26Z" fill="#c4271b"/>' for i in range(21))+grain(1920,1080)))
KEMJS='''const u=5,w=W/u,h=H/u,B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]].map(r=>r.map(v=>v/16+.03)),dt=(x,y)=>B[y&3][x&3],px=(x,y,c)=>{g.fillStyle=c;g.fillRect(x*u,y*u,u,u)};
const sky=(st,a,b)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=max(0,min(.999,(y-a)/(b-a)))*(st.length-1),k=floor(v);px(x,y,st[min(st.length-1,k+(v-k>dt(x,y)?1:0))])}};
const sun=(cx,cy,R,glow=1)=>{const C=['#fff6c4','#ffe27a','#ffc23d','#f79327','#d9601f'];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const d=hypot(x-cx,y-cy);if(d<R){if(d>R-1.4){px(x,y,'#5c1f1a');continue}const v=max(0,min(.999,((y-cy)+(x-cx)*.25)/(2*R)+.5))*4,k=floor(v);px(x,y,C[k+(v-k>dt(x,y)?1:0)])}else if(glow)for(const[q,i]of[[7,2],[14,1],[24,0]])if(d<R+q){if(dt(x,y)<.16+.2*i)px(x,y,'#ffd76a');break}}};
const KEP=["....gggg....","..gggggggg..",".ggggwwggww.",".gggwkkgwkk.","ggggwkkgwkk.","gggggwwggww.","gggggggggggg","ggdddddddggg","ggddddddgggg",".gggggggggg.","..kk...kk...",".kkk..kkk..."],P={g:'#8fdc2f',w:'#ffffff',k:'#120c22',d:'#4e9a1e'};const kep=(X,Y,z=1)=>{KEP.forEach((r,j)=>[...r].forEach((c,i)=>{if(P[c]){g.fillStyle=P[c];g.fillRect((X+i*z)*u,(Y+j*z)*u,z*u,z*u)}}))};
const pyr=(cx,by,q,a,b,gold)=>{for(let y=0;y<q;y++){const hw=y;for(let x=-hw;x<=hw;x++){const Y=by-q+y,br=(y%8===0)||((x+400+((y/8|0)%2)*8)%16===0);px(cx+x,Y,y<q*.12&&gold?'#ffce4a':x>hw*.24?(br?'#241447':b):(br?'#4b2f7a':a))}}};'''
KEPJS=open('/fnw/po/kep.js').read()+r'''
/* Kep with his whole weight in it. B is the ball, r is about how big he is */
const kepPush=(cx,cy,r,B,sl=0)=>{const z=max(1,Math.round(r/8)),dx=(B[0]-cx)/z,dy=(B[1]-cy)/z,k=(B[2]+0)/z,L=hypot(dx,dy)||1,hx=B[2]?dx-dx/L*k*.98:11,hy=B[2]?dy-dy/L*k*.98:0;kepBlob(cx,cy,z,{lean:2,sq:.8,edx:-3,look:[1,-1],wind:3,fy:typeof top==='function'?[-5,3].map(x=>Math.round((top(cx+x*z)-cy)/z)-2):0,back:[[[8,-3],[max(9,hx-1),hy-1]]],arms:[[[8,2],[max(9,hx),hy+4]]],sweat:[[-10,-8,2],[-13,-1,1],[-7,-13,1]]});for(let i=0;i<14;i++)px(Math.round(cx-r*(1.2+rn()*1.4)),Math.round(cy+r*(1.15-rn()*.5)),i%2?'#ffd76a':'#e6a85a')};'''
SUNJS='const jag=(x,y,t)=>0;'+open('/fnw/po/sun.js').read()
CITY="""const city=(x0,x1,by,lo,hi,c)=>{let X=x0;while(X<x1){const bw=8+rn()*13|0,bh=lo+rn()*(hi-lo)|0;for(let y=0;y<bh;y++)for(let x=0;x<bw&&X+x<x1;x++){const on=x%3===1&&y%4===2&&y>3&&rn()<.34;px(X+x,by-y,on?(rn()<.5?'#35e6e0':'#ffce4a'):c||'#1d1338')}X+=bw+(rn()*4|0)}};
const steps=(top,x0)=>{for(let x=x0;x<w;x++){const t=top(x);for(let y=floor(t);y<h;y++){const d=y-floor(t);px(x,y,d<1?'#ffe27a':d<3?'#d98a3a':d<4?'#2a1636':(y%8===0||(x+(floor(y/8)%2)*8)%16===0)?'#38234c':(y-t>34?'#4a2f60':'#5d3d74'))}}};"""
D['kemetropolis']=('#150f38',jw(KEMJS+KEPJS+SUNJS+CITY+"""sky(['#150f38','#2c1a5c','#5a2470','#a03468','#e0583f','#ffa03a'],0,188);for(let i=0;i<110;i++)px(rn()*w|0,rn()*80|0,rn()<.6?'#ffe9b0':'#8f6bd8');
city(0,w,196,12,60);pyr(70,196,64,'#6a45a4','#3b2468',1);pyr(150,196,40,'#5d3b96','#33205c',1);for(let y=196;y<h;y++)for(let x=0;x<w;x++)px(x,y,y===196?'#ffd59a':'#d18a4a');for(let i=0;i<260;i++)px(rn()*w|0,198+rn()*18|0,rn()<.5?'#b8703a':'#eab06a');
/* one sun. he has to get it up the stairs */const top=x=>226-floor((x-150)/9)*4;aten(298,94,60,{turn:.25});steps(top,150);kepPush(222,166,24,[262,134,14],.44)"""))
TW=lambda x,y,s,f=0:KA.thumb(x,y,s,face=f)
import random as _r;_r.seed(4)
crowd=''.join(TW(930+x*92+(46 if y%2 else 0)+_r.randrange(-8,9),470+y*84,1.25+y*.1,6 if x<6 else -6) for y in range(8) for x in range(12) if not(3<=x<=6 and 3<=y<=5))
D['model-citizen']=('#f7a6be',sv('<rect width="1920" height="1080" fill="#f7a6be"/>'+''.join(KA.R(x*120,y*120,120,120,'#f390ae') for x in range(16) for y in range(9) if (x+y)%2)+f'<ellipse cx="1400" cy="830" rx="240" ry="100" fill="#ffe9a8"/>'+crowd+TW(1400,860,2.1)+KA.C(1390,760,13,'#fff',KA.INK,5)+KA.C(1417,760,13,'#fff',KA.INK,5)+KA.C(1391,757,5,KA.INK)+KA.C(1418,757,5,KA.INK)+KA.P('M1452 700q18 26 0 34q-18 -8 0 -34',f='#5db7f5',s=KA.INK,w=5)+KA.finger(1420,560,1.9)+TW(300,1010,1.5,6)+TW(460,1040,1.6,6)))
D['fractal']=('#14110d',jw(re.search(r"\n(const cw=.*|g\.fillStyle='#14110d';g\.fillRect.*?)\"\"\"",open('/fnw/po/P.py').read()[open('/fnw/po/P.py').read().index("D['fractal']"):],re.S)[1].replace('j<24','j<16').replace('i<15','i<24').replace('const hx=430,hy=560','const hx=1420,hy=470').replace('const w=(cx*.55+cy)-1330+N(cx*.01,cy*.01)*190','const w=(1920-cx)*.62+cy*.35-720+N(cx*.01,cy*.01)*190').replace('d<440+','d<470+').replace('cx+ox*(.6+','cx-ox*(1.2+').replace('[[190,330],[640,300],[210,860],[600,800],[330,1010]]','[[1180,250],[1660,220],[1230,760],[1640,700],[1800,460]]')))
D['stillfall']=('#7a3416','<img src="file:///fnw/in/still-wide.png" style="position:absolute;inset:0;width:1920px;height:1080px;object-fit:cover">')
D['flyting']=('#1b120d',f'''<script src="{B}flyting/faces.js"></script><div style="position:absolute;inset:0;background:#1b120d"></div><svg style="position:absolute;inset:0" width="1920" height="1080"><path d="M640 0H1450L1290 1080H480Z" fill="#a3271f"/><path d="M1450 0H1920V1080H1290Z" fill="#1f4a60"/></svg><div class="f" id="f1" style="left:640px;top:330px;width:560px;height:814px"></div><div class="f" id="f2" style="left:1380px;top:424px;width:500px;height:727px;transform:scaleX(-1)"></div><svg style="position:absolute;inset:0" width="1920" height="1080"><defs><path id="tx" d="M1040 232C1270 176 1560 288 1860 206"/><path id="ty" d="M1040 352C1270 296 1560 408 1860 326"/></defs><g stroke="#1b120d" stroke-width="10" stroke-linejoin="round"><path d="M1030 150L960 190L1000 290L950 420L1040 400Z" fill="#c4ab78"/><path d="M1000 118C1260 56 1570 172 1890 84L1890 372C1570 456 1300 356 1242 372C1220 470 1240 580 1154 742C1172 580 1140 480 1150 386C1100 388 1050 396 1000 408Z" fill="#f3e4c0"/></g><g font-family="fl" font-size="122" fill="#1b120d" text-anchor="middle"><text><textPath href="#tx" startOffset="50%">your goose</textPath></text><text><textPath href="#ty" startOffset="50%">resigned</textPath></text></g></svg><style>.f{{position:absolute}}.f svg{{width:100%;height:100%;overflow:visible}}</style><script>window.go=(async()=>{{await new Promise(r=>setTimeout(r,60));const k=window.Faces.face;f1.innerHTML=k('6112000','shout');f2.innerHTML=k('8031011','hurt');await document.fonts.ready}})()</script>''')
D['dept-of-buttons']=('#5db7f5','<div style="position:absolute;right:120px;top:-20px;width:1200px;height:1800px;transform:scale(.8);transform-origin:100% 0">'+D1['dept-of-buttons'][1].split('<img src=')[0].replace('<rect width="1200" height="1800" fill="#5db7f5"/><rect width="1200" height="1800" fill="url(#d)"/>','').replace('<svg style="position:absolute;inset:0"','<svg style="position:absolute;inset:0;overflow:visible"')+'</div>')
D['dept-of-buttons']=('#5db7f5','<div style="position:absolute;inset:0;background:radial-gradient(#8fd0ff 9px,#0000 9.8px) 0 0/34px 34px"></div>'+D['dept-of-buttons'][1]+sv(KA.btn(170,930,1.35)+KA.btn(500,960,1.5)))
from P import KIDJS
D['extinction-run']=('#fffdf4',jw(KIDJS+"""
Kid.init(g,W,H);Kid.seed(21);paper({s:58,holes:[.12,.5,.88]});
rex(1330,948,1.06,{up:1});trilo(1650,954,.56,{sad:1,up:1});me(1830,952,.62);rock(1700,236,104,-.6,3);grass(952,84);
Kid.word('oh no',1600,470,62,C.blk,10,{sp:.18});Kid.word('me',1796,640,54,C.blk,9);arrow([[1836,656],[1842,696],[1834,736]],C.blk,8);
"""))
D['flop-trot']=('#ff9a6b','<img src="file:///fnw/in/flop-wide.png" style="position:absolute;inset:0;width:1920px;height:1080px;object-fit:cover">')
D['old-blood']=('#1c4490','<img src="file:///fnw/po/obw.png" style="position:absolute;inset:0;width:1920px;height:1080px">')
_sc=D1['school'][1];_sc=_sc[_sc.index("const L=["):_sc.index("g.fillStyle='#1b1a17';g.fillRect(0,H-236")]
D['school']=('#e2b13c',jw("await document.fonts.load('700 30px px','a');"+_sc.replace('path=y=>600+','path=y=>1330+').replace('while(y<H-215)','while(y<H+60)').replace("g.fillStyle='#1b1a17';const sp","g.fillStyle='#1b1a17';const FD=x=>.13+.87*min(1,max(0,(x-560)/520));const sp").replace('g.fillText(w,x,y)','(g.globalAlpha=FD(x),g.fillText(w,x,y),g.globalAlpha=1)').replace('17+y/H*21','19+y/H*22').replace('py=1064','py=700').replace('(y-1010)/110','(y-650)/110').replace('*330*(1-y','*210*(1-y')))
D['the-draw']=('#0b4f4c',jw("const DD="+json.dumps([[dj[0].get(r[0]),(r[1] or [None])[0] if isinstance(r[1],list) else r[1]] for r in dj[1]],separators=(',',':'))+""";g.fillStyle='#0b4f4c';g.fillRect(0,0,W,H);const A=DD.filter(d=>d[0]&&d[1]!=null).sort((a,b)=>b[1]-a[1]),n=A.length,co=['#48a39a','#74bdb2','#a8d8ce','#ece3c6','#e0c07c','#d09a4e','#bd7e2c','#96540f'];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const d of A){const q=d[0].match(/-?[0-9.]+/g).map(Number);for(let k=0;k<q.length;k+=2){x0=min(x0,q[k]);x1=max(x1,q[k]);y0=min(y0,q[k+1]);y1=max(y1,q[k+1])}}const s=1330/(x1-x0);g.save();g.translate(560,540-(y1-y0)*s/2+10);g.scale(s,s);g.translate(-x0,-y0);A.forEach((d,i)=>{g.fillStyle=co[min(7,i/n*8|0)];g.fill(new Path2D(d[0]))});g.lineWidth=.35/s*1;g.strokeStyle='#0b4f4c';A.forEach(d=>g.stroke(new Path2D(d[0])));g.restore();const G=g.createLinearGradient(300,0,1000,0);G.addColorStop(0,'#0b4f4c');G.addColorStop(1,'#0b4f4c00');g.fillStyle=G;g.fillRect(0,0,1000,H);"""))
D['cartographers-table']=('#4f97a3','<img src="file:///fnw/po/cartw.png" style="position:absolute;inset:0;width:1920px;height:1080px;image-rendering:pixelated">')
_nv=D1['novares'][1];_nv=_nv[_nv.index("g.fillStyle='#e9cfa4'"):_nv.index("</script>")-len("})()")]
D['novares']=('#e9cfa4',jw("for(let i=0;i<9000;i++){g.fillStyle=rn()<.5?'#fff4dc22':'#8a5a2a18';g.fillRect(rn()*W,rn()*H,2+rn()*26,1.3)}"+_nv[_nv.index('const P=t'):].replace('const y=1560-1330*Math.pow(t,.62),k=1-t;return[600+sin(t*9.2+.5)*(430*Math.pow(k,.8)+34)*(1-.35*t),y,.16+Math.pow(k,1.15)*1.05]','const y=1060-790*Math.pow(t,.62),k=1-t;return[1180+sin(t*8+.9)*(620*Math.pow(k,.8)+30)*(1-.35*t),y,.12+Math.pow(k,1.15)*.8]').replace('m(300,300,150,190);m(880,290,190,230);m(610,262,110,150)','m(880,300,150,190);m(1500,300,200,250);m(1180,268,110,150)').replace('610+cos','1180+cos').replace('112+sin','116+sin').replace('RP(250,1290,2.5)','RP(1500,770,2.7)')))
D['spiral']=('#cfac7f',jw("""g.fillStyle='#cfac7f';g.fillRect(0,0,W,H);const n=15,cx=1390,cy=540;for(let i=0;i<n;i++){const R=60+i*46,a0=i*.42-1.2,L=5.2-i*.13;for(let q=0;q<140;q++){const t=q/140,a=a0-L*(1-t);g.strokeStyle=i===9?'#a8361c':'#2a1a0f';g.globalAlpha=t*t*.75;g.lineWidth=1+t*(i===9?20:11);g.lineCap='butt';g.beginPath();g.arc(cx,cy,R,a,a+L/140+.004);g.stroke()}g.globalAlpha=1;g.fillStyle=i===9?'#a8361c':'#2a1a0f';g.beginPath();g.arc(cx+cos(a0)*R,cy+sin(a0)*R,i===9?26:12+i*.7,0,7);g.fill()}const G=g.createLinearGradient(250,0,900,0);G.addColorStop(0,'#cfac7f');G.addColorStop(1,'#cfac7f00');g.fillStyle=G;g.fillRect(0,0,900,H);"""))
D['waterlogged']=('#17191c','<img src="file:///fnw/po/wlw.png" style="position:absolute;inset:0;width:1920px;height:1080px">')
D['one-line-world']=('#0d1016','<img src="file:///fnw/fn/one-line-world/zoom/snow-moon-ink.webp" style="position:absolute;left:-420px;top:-1010px;width:2700px;filter:contrast(1.12) sepia(.25)"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#0d1016ee 4%,#0d1016aa 28%,#0d101600 60%)"></div>')
D['paradollia']=('#fff','<img src="file:///fnw/para/lion.png" style="position:absolute;right:90px;top:14px;width:940px">')

exec(open('/fnw/po/CI.py').read())
from P import FZJS
D['blot']=('#f3b7a6','<img src="file:///fnw/in/blot-wide.png" style="position:absolute;inset:0;width:1920px;height:1080px">')
D['from-zero']=('#eef3e6',jw(FZJS+"""g.fillStyle='#eef3e6';g.fillRect(0,0,W,H);g.fillStyle='#23231f';for(let i=0;i<30;i++)g.fillRect(22,18+i*36.4,40,13);const N=18,M=22;for(let r=0;r<M;r++)for(let c=0;c<N;c++){const x=960+c*62,y=40+r*47.5,on=ZERO((x-1487)/420,(y-540)/390);OV(x,y,24,14.5,on,r*31+c*7+3)}
PEN(1180,884,560,40,1.13);"""))
D['copy-it-wrong']=('#f6f2e9',jw(CIJS+"let n=0;for(let r=0;r<3;r++)for(let c=0;c<4;c++,n++)put(850+c*262,60+r*320,2.75,n===11?.42:n*.15,n===11?.9:n*.7+1,n===11?'#c8321f':'#23409b',n===11?8:5.5,n===11);"))
exec(open('/fnw/po/B2.py').read())

D['visiting-hours']=('#17171e','<img src="file:///fnw/vh/art/wide.png" style="position:absolute;inset:0;width:1920px;height:1080px">')

D['slightly-off']=('#fff','<img src="file:///fnw/ka/sa02.png" style="position:absolute;inset:0;width:1920px;height:1080px">')

D['headworks']=('#dba65a','<img src="file:///fnw/ka/hw-w.jpg" style="position:absolute;inset:0;width:1920px;height:1080px">')

import P as _P
_P.D['kemetropolis']=('#150f38',jw(KEMJS.replace('const u=5','const u=6')+KEPJS+SUNJS+CITY+"""sky(['#150f38','#2c1a5c','#5a2470','#a03468','#e0583f','#ffa03a'],0,262);/*<!--KEM-->*/for(let i=0;i<120;i++)px(rn()*w|0,rn()*130|0,rn()<.6?'#ffe9b0':'#8f6bd8');
city(0,w,272,20,84);const top=x=>258-floor(x/9)*5;aten(130,120,56,{turn:.25});steps(top,0);kepPush(56,196,30,[101,160,14],.55)""",1200,1800)+'<img src="file:///fnw/in/kemlogo.png" style="position:absolute;left:60px;top:66px;width:1080px;image-rendering:pixelated">'+_P.mark(1092,1706,48,'#ffe9b0'))

D['over-here']=('#123c40','<img src="file:///fnw/oh/art/wide.png" style="position:absolute;inset:0;width:1920px;height:1080px">')
