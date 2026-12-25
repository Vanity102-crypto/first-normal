p='/fnw/jarpage.py';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:60]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r('''viewBox="{vb}">{b}''','''width="{vb.split()[2]}" height="{vb.split()[3]}" viewBox="{vb}">{b}''')
r("const body=(X,Y,r,o={})","""/* what you can see right now, in jar units */
let L=0,Rr=960,Tp=0;const R4=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},poly=(c,p,st,lw)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();if(c){x.fillStyle=c;x.fill()}if(st){x.strokeStyle=st;x.lineWidth=lw||6;x.lineJoin='round';x.stroke()}},rn=i=>{const n=sin(i*127.1+3.7)*43758.5;return n-floor(n)};
const body=(X,Y,r,o={})""")
r("const fl=H-17;","const fl=J.fl||H-17;")
# KEMETROPOLIS: a city at night, and a vault between two gates
r("d(){x.fillStyle='#e6bf6a';","d(){for(let i=0;i<70;i++)R4(i%5?'#fff4':'#ffe9b0',floor((L+rn(i)*(Rr-L))/5)*5,floor((Tp+rn(i+90)*(H-150-Tp))/5)*5,5,5);{const P=(X,w,h,c,e)=>{for(let q=0;q<h;q+=16){const v=w*(1-q/h);R4(c,X-v/2,H-q-16,v,16);R4(e,X+v/2-6,H-q-16,6,16)}};P(L+90,360,250,'#2b1f63','#6a45c4');P(Rr-90,420,330,'#33246f','#e0479a');P(Rr-330,250,170,'#271c58','#2fd6c3')}x.fillStyle='#e6bf6a';")
r("jar(480,220,296,'#2fd6c3');","""for(const q of[-1,1]){const a=480+q*110;poly('#c9a04e',[[a,300],[a+q*38,300],[a+q*62,H],[a,H]]);poly('#ffe9b0',[[a-(q>0?4:0),284],[a+q*50,284],[a+q*44,304],[a-(q>0?4:0),304]]);for(let y=330;y<H-20;y+=34)R4('#8f6a2a',a+(q>0?8:-30),y,22,8);R4('#2fd6c3',a-(q>0?0:6),304,6,H-304)}R4('#2fd6c3',370,H-8,220,8);""")
# Stillfall: a stone cup in the dunes
r("d(){x.fillStyle='#e0793a';","d(){x.fillStyle='#fbd27a';x.beginPath();x.arc(Rr-150,Tp+(H-Tp)*.3,78,0,7);x.fill();for(const[c,h,f,v]of[['#eb9335',190,.004,.05],['#e88537',130,.005,.1]]){x.fillStyle=c;x.beginPath();x.moveTo(L-20,H);for(let q=L-20;q<Rr+40;q+=20)x.lineTo(q,H-h+sin(q*f+T*v+h)*46);x.lineTo(Rr+40,H);x.fill()}x.fillStyle='#e0793a';")
r("jar(480,220,296,'#5e2338');im(I.drop,J.x","for(const q of[-1,1]){const a=480+q*110;poly('#5e2338',[[a,292],[a+q*22,286],[a+q*46,340],[a+q*34,420],[a+q*66,500],[a+q*74,H+4],[a,H+4]]);poly('#8a3a40',[[a,292],[a+q*22,286],[a+q*30,350],[a+q*8,430],[a+q*16,H+4],[a,H+4]])}x.fillStyle='#5e2338';x.fillRect(366,H-10,228,16);im(I.drop,J.x")
r("if(j.x>900)j.dir=-1;if(j.x<60)j.dir=1;","if(j.x>Rr-60)j.dir=-1;if(j.x<L+60)j.dir=1;j.x=max(L+40,min(Rr-40,j.x));")
r("J.y=60;J.v=0}","J.y=Tp+70;J.v=0}")
r("set(){J={x:100,y:70,v:0,dir:1}}","set(){J={x:200,y:70,v:0,dir:1}}")
# Flop Trot: a toy bucket in a wallpapered room
r("d(){x.fillStyle='#1f5c4c';x.fillRect(-700,H-14,2500,30);","d(){x.fillStyle='#37896f';for(let a=floor(L/90)*90;a<Rr+90;a+=90)for(let b=0,y=H-150;y>Tp-60;y-=80,b++){x.beginPath();x.arc(a+(b%2?45:0),y,13,0,7);x.fill()}R4('#f3e6cf',L,H-92,Rr-L,78);R4('#d9c6a4',L,H-92,Rr-L,8);x.fillStyle='#1f5c4c';x.fillRect(-700,H-14,2500,30);")
r("jar(700,220,296,'#fffaf0');const j=J;","""x.strokeStyle='#25202e';x.lineWidth=8;x.beginPath();x.arc(700,306,122,PI*1.08,PI*1.92);x.stroke();for(const q of[-1,1])poly('#e0453e',[[700+q*110,296],[700+q*126,296],[700+q*122,H-12],[700+q*110,H-12]],'#25202e',5);x.globalAlpha=.94;R4('#e0453e',588,H-96,224,86);x.globalAlpha=1;R4('#ffd042',588,H-76,224,14);R4('#ffd042',588,H-44,224,14);R4('#25202e',580,H-14,240,8);R4('#fffaf0',568,288,30,16);R4('#fffaf0',802,288,30,16);const j=J;""")
r("J={a:-.9,f:0,p:0}","J={a:-.9,f:0,p:0,fl:H-96}")
# Proper Conduct: room to breathe
a=s.index("'proper-conduct':{c:");b=s.index("'model-citizen':{c:");q=s[a:b]
q=q.replace("im(I.lihua,180,H-190,300,350)","im(I.lihua,190,H-168,264,310)").replace("480-130*q","600-130*q").replace("480+130*q","600+130*q").replace("body(max(380,min(580,px??480)),60","body(max(500,min(700,px??600)),Tp+40").replace("j.sp.push([480+","j.sp.push([600+").replace("moveTo(310,by);x.lineTo(650,by);x.lineTo(600,H);x.lineTo(360,H)","moveTo(430,by);x.lineTo(770,by);x.lineTo(720,H);x.lineTo(480,H)").replace("fillRect(300,by-6","fillRect(420,by-6")
q=q.replace("im(I.lihua","R4('#22392f',L,H-26,Rr-L,40);im(I.lihua").replace("There is no jar. Tap","Tap")
s=s[:a]+q+s[b:]
# Model Citizen: a glass donation box, and a finger with the rest of its arm
r("jar(480,220,296,'#2a1630');const Y=","""x.fillStyle='#fff5';x.fillRect(370,296,220,H-330);x.strokeStyle='#2a1630';x.lineWidth=8;x.strokeRect(366,296,228,H-306);R4('#f7a6be',376,290,208,12);R4('#2a1630',350,290,40,14);R4('#2a1630',570,290,40,14);R4('#2a1630',352,H-24,256,24);x.fillStyle='#fff6';x.fillRect(384,312,14,H-370);const Y=""")
r("im(I.finger,300,Y-20,190,326);","if(I.finger.complete&&I.finger.naturalWidth)x.drawImage(I.finger,0,0,280,8,205,Tp-10,190,Y-183-Tp+14);im(I.finger,300,Y-20,190,326);")
r("x.beginPath();x.rect(-900,0,2800,H);x.clip();","")
r("for(let a=-8;a<18;a++)for(let b=-8;b<6;b++)if((a+b)%2)","for(let a=-8;a<18;a++)for(let b=floor(Tp/100)-1;b<6;b++)if((a+b)%2)")
r("if(b.y<20)b.x=9999}","if(b.y<Tp-30)b.x=9999}")
# Fractal: a depot held up by its own triangles, on the map
r("fractal:{c:'#1a1712'","fractal:{c:'#1a1712',map(){for(let i=0,y=H;y>Tp-70;y-=70,i++)for(let X=L-80-(i%2?40:0),j=0;X<Rr+80;X+=80,j++){const v=rn(i*31+j);if(v>.45)poly(v>.9?'#2f3a17':'#221f18',[[X,y],[X+80,y],[X+40,y-70]])}}")
r("d(){for(const b of B){x.save();x.translate(b.x,b.y);x.rotate(b.a);x.fillStyle=b.out","d(){GAMES.fractal.map();for(const b of B){x.save();x.translate(b.x,b.y);x.rotate(b.a);x.fillStyle=b.out")
r("jar(480,220,296,'#e8e4da')}","""{const hot=J.r>0?'#ff4b2e':'#e8e4da';x.strokeStyle=hot;x.lineWidth=5;x.lineJoin='round';for(const q of[-1,1]){const a=480+q*112,o=a+q*38;x.beginPath();x.moveTo(a,296);x.lineTo(a,H-8);x.moveTo(o,316);x.lineTo(o,H-8);x.moveTo(a,296);for(let y=296,i=0;y<H-40;y+=44,i++)x.lineTo(i%2?a:o,y+44);x.stroke()}x.beginPath();x.moveTo(L,H-8);x.lineTo(Rr,H-8);x.stroke()}}""")
# Dept. of Buttons: an envelope tray and a snack machine, with the names on their fronts
r("set(){J={l:0,r:0}}","set(){J={l:0,r:0,fl:H-84}}")
r("d(){x.fillStyle='#8fe0a0';x.fillRect(-900,H-60,2800,80);","d(){x.fillStyle='#fff';for(let i=0;i<4;i++){const X=L+((i*.31+T*.006)%1.2-.1)*(Rr-L),Y=Tp+60+(i%3)*((H-300-Tp)/3);x.beginPath();x.arc(X,Y,26,0,7);x.arc(X+34,Y-12,34,0,7);x.arc(X+74,Y,28,0,7);x.rect(X,Y,74,28);x.fill()}x.fillStyle='#8fe0a0';x.fillRect(-900,H-40,2800,80);")
r("x.save();jar(260,180,246,'#14121a');jar(700,180,246,'#14121a');x.restore();","""for(const[c,X]of[['#f6e6b8',260],['#ff9fb6',700]]){for(const q of[-1,1])poly(c,[[X+q*92,240],[X+q*108,240],[X+q*108,H-60],[X+q*92,H-60]],'#14121a',7);poly(c,[[X-118,H-84],[X+118,H-84],[X+118,H-16],[X-118,H-16]],'#14121a',7)}""")
r("x.fillText('Rent',260,H-70);x.fillText('Snacks',700,H-70)","x.fillText('Rent',260,H-38);x.fillText('Snacks',700,H-38)")
r("body(s?700:260,40,19","body(s?700:260,180,19")
r("size();const g=GAMES[k];","size();L=-ox;Rr=cv.width/S-ox;Tp=H-cv.height/S;const g=GAMES[k];")
# taps rain from the top of what you can see
r(".d();x.restore()","x")if 0 else None
# phone layout: the jar gets the screen
r("@media(max-width:760px){.hd{grid-template-columns:1fr}","@media(max-width:760px){body{height:100dvh;min-height:560px}.top a:not(.w){display:none}.top{padding-block:10px 2px}.hd{grid-template-columns:1fr;padding-block:0 6px}.hd h1{font-size:40px}.hd p{font-size:17px;line-height:1.3}#st{min-height:0}.ft{padding-block:8px 14px;gap:4px 20px}.ft p{flex-basis:100%;min-height:2.6em}")
r("#pick button{width:58px;height:58px}","#pick button{width:52px;height:52px}")
r("Everything here is free. If something made you laugh, its jar is below, and you have to play it to tip it. This is pretend money, so be generous.","Everything here is free. You have to play a jar to tip it. This is pretend money, so be generous.")
open(p,'w').write(s)
