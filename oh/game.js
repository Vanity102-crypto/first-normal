// Over Here. You are a lighthouse. Everything comes to the light.
{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const turnTo=(a,b,m)=>{let d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+clamp(d,-m,m)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let touch=matchMedia('(pointer:coarse)').matches;document.body.classList.toggle('touch',touch);

// ---------- the nights. x runs 0 to 1600, y 0 to 1000. A phone turns the map on its side
// boats are [seconds, kind, x, y]
const NIGHTS=[
 {n:'First night',L:[210,560],H:[330,690],need:3,rocks:[[820,900,60],[1180,120,54]],
  hint:'Put the light on the boat. It will follow you.',
  come:[[1,'row',900,430],[15,'row',1560,300],[24,'row',1560,760]]},
 {n:'Rocks',L:[210,430],H:[330,560],need:5,rocks:[[760,520,78],[980,240,60],[1010,780,66],[560,850,52],[640,180,56]],
  hint:'They only see the light. You have to see the rocks for them.',
  come:[[1,'row',1580,500],[12,'sail',1580,160],[24,'row',1580,880],[36,'sail',1580,520]]},
 {n:'All at once',L:[800,500],H:[800,650],need:8,rocks:[[480,300,64],[1120,300,64],[430,720,58],[1170,720,58],[800,190,50]],
  hint:'You can lead more than one. Bring them in together.',
  come:[[1,'row',20,480],[3,'row',20,620],[17,'sail',1580,480],[19,'sail',1580,600],[33,'row',560,20],[34,'row',1050,20],[36,'sail',800,980]]},
 {n:'Something',L:[230,520],H:[350,650],need:5,rocks:[[700,300,66],[860,680,72],[1180,430,60],[520,880,46]],
  hint:'That is not a boat. It likes the light too.',
  come:[[1,'row',1580,240],[8,'thing',1300,820],[16,'sail',1580,620],[30,'row',1580,420],[34,'row',1580,880],[48,'sail',1000,20]]},
 {n:'Moths',L:[800,480],H:[800,640],need:12,rocks:[[400,420,62],[1200,420,62],[560,830,54],[1060,830,54],[600,150,46],[1010,150,46]],
  hint:'Moths shrink the light. Whip it across the sea to shake them off.',
  come:[[1,'ferry',20,300],[7,'moths',1500,100],[18,'row',1580,560],[20,'row',1580,680],[32,'moths',100,900],[36,'ferry',1580,240],[50,'sail',300,980],[52,'sail',1300,980]]},
 {n:'Fog',L:[240,500],H:[360,640],need:6,fog:[[800,300],[1100,720],[600,760]],rocks:[[620,420,60],[840,620,66],[1080,260,62],[1240,640,56],[700,130,46]],
  hint:'Fog eats most of the light. Go around it if you can.',
  come:[[1,'sail',1580,140],[10,'row',1580,460],[30,'thing',1000,900],[22,'tub',1580,820],[36,'sail',1580,320],[48,'sail',1580,700],[52,'row',900,980],[60,'tub',1580,100]]},
 {n:'Weather',L:[800,520],H:[800,680],need:20,wind:[17,5],rocks:[[450,260,60],[1150,260,60],[380,640,56],[1230,640,56],[620,880,48],[1000,880,48]],
  hint:'The sea is pulling everything to the right tonight.',
  come:[[1,'ferry',20,460],[5,'row',20,200],[16,'thing',1500,860],[20,'sail',800,20],[24,'row',20,820],[36,'ferry',20,560],[40,'moths',1500,80],[50,'sail',560,20],[54,'ferry',20,300],[60,'tub',1000,20]]},
 {n:'The moon',L:[260,640],H:[390,770],need:7,moon:[1380,170],sky:[1330,850],rocks:[[700,560,64],[900,800,60],[1050,470,66],[560,260,58]],
  hint:'You have been too bright. The moon came down to see. Take it back to its place.',
  come:[[4,'row',1580,560],[18,'sail',900,20],[32,'row',1580,420],[44,'sail',600,980],[58,'row',300,20],[70,'sail',1580,600],[62,'thing',1000,930],[90,'row',800,20],[110,'sail',1580,500]]},
];
const KIND={row:{pp:1,v:64,turn:2.6,r:19},sail:{pp:2,v:82,turn:1.9,r:22},ferry:{pp:6,v:58,turn:1.05,r:33},tub:{pp:1,v:46,turn:4,r:18}};
const ENDS=['A quiet one. They told people about you.','Nobody hit anything they will admit to.','That many boats have never been here before.','It was only looking at the light. Same as them.','The ferry left a review. Four stars, too many moths.','They say they could not see you. They came anyway.','The whole sea leaned and they still came to you.','The moon went back up. Nobody needs a light in the morning, but they waved.'];

// ---------- saving
let save={open:0,stars:[],best:0,day:'',today:0,f:{}};try{const s=JSON.parse(localStorage.getItem('over-here')||'{}');if(s&&typeof s==='object'){save.open=clamp(s.open|0,0,7);save.best=s.best|0;save.day=String(s.day||'');save.today=s.today|0;if(s.f&&typeof s.f==='object')save.f=s.f;if(Array.isArray(s.stars))save.stars=s.stars.map(x=>clamp(x|0,0,2))}}catch(e){}
const keep=()=>{try{localStorage.setItem('over-here',JSON.stringify(save))}catch(e){}};
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};

// things that only happen now and then. the achievements read these
const note=k=>{if(!save.f[k]){save.f[k]=1;keep()}};

// ---------- sound, all made here
const Snd={on:true,
 wake(){try{if(!this.c){const c=this.c=new(window.AudioContext||window.webkitAudioContext)(),m=this.m=c.createGain();m.gain.value=.45;const k=c.createDynamicsCompressor();m.connect(k);k.connect(c.destination);
  const b=c.createBuffer(1,c.sampleRate*4,c.sampleRate),x=b.getChannelData(0);let l=0;for(let i=0;i<x.length;i++){l=l*.985+(Math.random()*2-1)*.015;x[i]=l*8}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain(),o=c.createOscillator(),og=c.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=480;a.gain.value=.16;o.frequency.value=.13;og.gain.value=.07;o.connect(og);og.connect(a.gain);s.connect(f);f.connect(a);a.connect(m);s.start();o.start()}
  if(this.on)this.c.resume()}catch(e){}},
 set(v){this.on=v;if(this.c)v?this.c.resume():this.c.suspend()},
 n(f,o,len,vol,type='sine',to){const c=this.c;if(!c||!this.on)return;const t=c.currentTime+o,s=c.createOscillator(),a=c.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(to)s.frequency.exponentialRampToValueAtTime(to,t+len);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(vol,t+.012);a.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(a);a.connect(this.m);s.start(t);s.stop(t+len+.05)},
 bell(f,o=0,v=.12){for(const[k,a]of[[1,1],[2.76,.4],[5.4,.16]])this.n(f*k,o,1.8/k+.2,v*a)},
 home(k){const s=[0,2,4,7,9,12,14,16,19,21];for(let i=0;i<Math.min(k,6);i++)this.bell(392*2**(s[i%10]/12),i*.09)},
 horn(){this.n(98,0,1.5,.2,'triangle',92);this.n(147,0,1.5,.08,'triangle',139)},
 come(){this.bell(660,0,.05);this.bell(660,.28,.05)},crash(){this.n(130,0,.35,.3,'triangle',40);this.n(700,0,.07,.07,'square',150)},
 gulp(){this.n(180,0,.5,.28,'sine',50)},wake2(){this.n(55,0,1.6,.3,'triangle',82)},click(){this.n(520,0,.05,.05,'square',380)}};

// ---------- printing. everything is drawn twice, once in night ink and once in day colors, and the light picks
const NIGHT={sea:'#123c40',mark:'#236064',land:'#0a2b2f',cut:'#2b6a66',ink:'#071d20',foam:'#38807a',boat:['#2f726d','#2f726d','#2f726d','#2f726d'],skin:'#5c9a90',cream:'#5c9a90',red:'#25615e',title:'#4a918a',moon:'#d9e4c4',thing:'#1a4a4d',fog:'#24585a',word:'#8fc4b4'};
const DAY={sea:'#ffe3a0',mark:'#f3bd55',land:'#e8492f',cut:'#ffc27a',ink:'#17323a',foam:'#fff8e4',boat:['#1f7f8c','#e8492f','#2b57a5','#17323a'],skin:'#8a4b2f',cream:'#fff8e4',red:'#e8492f',title:'#e8492f',moon:'#fff8e4',thing:'#2b57a5',fog:'#fff8e4',word:'#17323a'};
let C=NIGHT,boil=0,W=1600,H=1000,tall=false,sc=1,ox=0,oy=0,vw=0,vh=0,big=1,dpr=1;
const pt=(x,y)=>tall?[y,1600-x]:[x,y];
// a hand cut blob. three cuts of each one, swapped a few times a second
const blob=(r,n,rough,R)=>{const base=[...Array(n)].map(()=>1+(R()-.5)*rough);return[0,1,2].map(()=>base.map((b,i)=>{const a=i/n*TAU,q=r*(b+(R()-.5)*.045);return[Math.cos(a)*q,Math.sin(a)*q]}))};
const poly=(p,x,y,k=1,ky=k)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(x+q[0]*k,y+q[1]*ky):g.moveTo(x+q[0]*k,y+q[1]*ky));g.closePath()};
const fill=c=>{g.fillStyle=c;g.fill()},stroke=(c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const shape=(c,...p)=>{g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);g.closePath();fill(c)};

let S=null,mode='title',T=0,lampX=0,lampY=0,aimX=0,aimY=0,squeeze=false,keys={},shake=0,sayT=0,spotV=0;
const say=(s,d=5)=>{$('say').firstElementChild.textContent=s;$('say').style.opacity=1;sayT=d};

function build(i,seed){
  const R=rng(seed??(i*77+5)),N=i<0?tonight(R):NIGHTS[i];
  tall=innerHeight>innerWidth*1.05;W=tall?1000:1600;H=tall?1600:1000;
  const P=a=>{const[x,y]=pt(a[0],a[1]);return{x,y}};
  S={i,N,R,t:0,L:P(N.L),H:P(N.H),need:N.need,rocks:[],boats:[],swim:[],things:[],moths:[],fog:[],bits:[],moon:null,home:0,lost:0,total:0,chain:0,chainT:0,bestChain:0,next:0,dawn:0,over:0,met:{}};
  for(const[x,y,r]of N.rocks){const p=P([x,y]);S.rocks.push({...p,r,p:blob(r*1.08,11,.34,R),in:blob(r*.62,8,.4,R),h:R(),kind:S.rocks.length%6,f:R()<.5?-1:1})}
  S.come=N.come.map(c=>({t:c[0],k:c[1],...P([c[2],c[3]])}));S.total=S.come.reduce((a,c)=>a+(KIND[c.k]?.pp||0),0);
  for(const f of N.fog||[]){const p=P(f);S.fog.push({...p,hx:p.x,hy:p.y,a:R()*9,p:blob(185,13,.3,R)})}
  if(N.moon){S.moon={...P(N.moon),r:92,v:0,a:0,see:0,p:blob(92,26,.02,R)};S.sky=P(N.sky)}
  const w=N.wind||[0,0];S.wind=tall?{x:w[1],y:-w[0]}:{x:w[0],y:w[1]};
  S.isle=blob(92,13,.22,R);S.fish=[...Array(9)].map(()=>({x:R()*W,y:R()*H,a:R()*TAU,n:4+(R()*4|0),k:R(),ph:R()*9}));S.waves=[...Array(470)].map(()=>[R()*(W+1200)-600,R()*(H+1200)-600,9+R()*19,R()*9,R()]);
  aimX=lerp(S.L.x,W/2,.7);aimY=lerp(S.L.y,H/2,.7);lampX=aimX;lampY=aimY;size();
}
// tonight is the same sea for everybody, and it does not stop
function tonight(R){
  const rocks=[];let n=0;while(rocks.length<7&&n++<400){const x=140+R()*1320,y=110+R()*780,r=44+R()*30;if(hyp(x-800,y-500)<285||hyp(x-800,y-660)<200||rocks.some(q=>hyp(q[0]-x,q[1]-y)<q[2]+r+130))continue;rocks.push([x,y,r])}
  const come=[];let t=1;for(let k=0;k<90;k++){const q=R(),e=R()*4|0,u=R(),kind=k>2&&k%9===5?'thing':k>4&&k%8===6?'moths':q<.42?'row':q<.76?'sail':q<.88?'tub':'ferry';come.push([t,kind,...(e===0?[20,120+u*760]:e===1?[1580,120+u*760]:e===2?[120+u*1360,20]:[120+u*1360,980])]);t+=Math.max(3.4,10-k*.16)}
  return{n:'Tonight',L:[800,490],H:[800,645],need:1e9,rocks,come,fog:R()<.4?[[400,300],[1200,700]]:[],wind:R()<.35?[(R()-.5)*26,(R()-.5)*14]:[0,0],hint:'Same sea for everybody tonight. Three boats lost and the lamp goes out.'};
}
function begin(i){Snd.wake();const d=dayKey();build(i,i<0?[...d].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7):undefined);setMode('play');hud();say(S.N.hint,8);Snd.horn();cv.focus()}
const spotR=()=>{let r=(squeeze?72:118)*(S.glow||1)*(1-.075*Math.min(7,S.moths.filter(m=>m.on).length));if(S.fog.some(f=>hyp(f.x-lampX,f.y-lampY)<165))r*=.6;return r};
// is this point in the light? the beam widens from the lamp to the spot
function lit(x,y,pad=0){const r=spotR(),dx=lampX-S.L.x,dy=lampY-S.L.y,l=hyp(dx,dy)||1;if(hyp(x-lampX,y-lampY)<r+pad)return true;const u=((x-S.L.x)*dx+(y-S.L.y)*dy)/l;if(u<30||u>l)return false;return Math.abs((x-S.L.x)*dy-(y-S.L.y)*dx)/l<lerp(10,r,u/l)+pad}

const splash=(x,y,n,v=90)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.3+Math.random());S.bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-40,l:.5+Math.random()*.5,s:4+Math.random()*7})}};
function arrive(k,x,y){
  const a=Math.atan2(S.L.y-y,S.L.x-x)+(S.R()-.5)*.5;
  if(k==='thing'){S.things.push({x,y,a:S.R()*TAU,v:20,see:0,belly:0,hide:0,ph:S.R()*9});return}
  if(k==='moths'){for(let i=0;i<6;i++)S.moths.push({x:x+S.R()*90,y:y+S.R()*90,vx:0,vy:0,ph:S.R()*9,off:0,on:false});return}
  S.boats.push({k,...KIND[k],x,y,a,s:KIND[k].v*.45,see:0,c:S.R()*4|0,ph:S.R()*9,wake:[],seat:[...Array(KIND[k].pp)].map(()=>S.R())});Snd.come();
}
function landed(n,x,y){S.home+=n;S.chain=S.chainT>0?S.chain+1:1;S.chainT=5;S.bestChain=Math.max(S.bestChain,S.chain);if(S.chain>2)note('three');Snd.home(S.chain+n-1);splash(x,y,8,70);S.bits.push({x,y:y-40,vx:0,vy:-36,l:1.5,txt:S.chain>1?S.chain+' together':n>1?n+' home':'Home'});hud()}
function wreck(b){splash(b.x,b.y,16,150);shake=.35;Snd.crash();S.sunk=(S.sunk||0)+1;for(let i=0;i<b.pp;i++){const a=i/b.pp*TAU;S.swim.push({x:b.x+Math.cos(a)*22,y:b.y+Math.sin(a)*22,l:26,ph:S.R()*9,see:0,safe:1.2})}if(!S.met.swim){S.met.swim=1;say('They can swim, but not for long. Bring them in, or send a boat over them.',6)}}
const drown=()=>{S.lost++;hud()};
// steer around nothing. they trust you completely
function step(dt){
  T+=dt;boil=calm?0:(T*6|0)%3;shake=Math.max(0,shake-dt);if(sayT>0&&(sayT-=dt)<=0)$('say').style.opacity=0;
  const live=mode==='play'&&!S.over;S.t+=dt;
  if(mode==='title'){const a=T*.32;aimX=lerp(aimX,pointer?pointer[0]:W*.55+Math.cos(a)*W*.3,.06);aimY=lerp(aimY,pointer?pointer[1]:H*.42+Math.sin(a*1.7)*H*.22,.06)}
  const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ky=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);if(kx||ky){const v=(keys.ShiftLeft||keys.ShiftRight?1500:720)*dt/hyp(kx,ky);aimX+=kx*v;aimY+=ky*v}
  aimX=clamp(aimX,0,W);aimY=clamp(aimY,0,H);
  // the lamp is heavy, but only a little
  const px=lampX,py=lampY,k=1-Math.exp(-dt*13);lampX+=(aimX-lampX)*k;lampY+=(aimY-lampY)*k;spotV=lerp(spotV,hyp(lampX-px,lampY-py)/dt,.3);
  if(live)while(S.next<S.come.length&&S.come[S.next].t<=S.t){const c=S.come[S.next++];arrive(c.k,c.x,c.y)}
  S.chainT-=dt;const hurry=squeeze?1.5:1;
  for(const b of S.boats){
    const on=lit(b.x,b.y,b.r*.6);b.see=on?1.1:b.see-dt;const d=hyp(lampX-b.x,lampY-b.y);
    if(on||b.see>0){b.a=turnTo(b.a,Math.atan2(lampY-b.y,lampX-b.x),b.turn*dt*(on?1:.3))}
    const want=on?(d<34?b.v*.25:b.v*hurry):b.see>-2.5?b.v*.8:b.v*.36;b.s+=(want-b.s)*Math.min(1,dt*1.7);
    b.x+=(Math.cos(b.a)*b.s+S.wind.x)*dt;b.y+=(Math.sin(b.a)*b.s+S.wind.y)*dt;b.on=on;
    if((b.wt=(b.wt||0)-dt)<0){b.wt=.16;b.wake.unshift([b.x,b.y]);if(b.wake.length>9)b.wake.pop()}
    // off the edge they turn around, nobody leaves
    if(b.x<10||b.x>W-10||b.y<10||b.y>H-10){b.a=turnTo(b.a,Math.atan2(H/2-b.y,W/2-b.x),4*dt);b.x=clamp(b.x,6,W-6);b.y=clamp(b.y,6,H-6)}
    for(const o of S.boats)if(o!==b){const dx=b.x-o.x,dy=b.y-o.y,q=hyp(dx,dy)||1,m=b.r+o.r+7;if(q<m){b.x+=dx/q*(m-q)*.5;b.y+=dy/q*(m-q)*.5}}
    for(const s of S.swim)if(s.safe<=0&&hyp(s.x-b.x,s.y-b.y)<b.r+17){s.l=-9;b.pp++;b.seat.push(.5);Snd.bell(520)}
    // your own island is soft sand
    {const dx=b.x-S.L.x,dy=b.y-S.L.y,q=hyp(dx,dy);if(q<96){b.x=S.L.x+dx/q*96;b.y=S.L.y+dy/q*96}}
    if(hyp(b.x-S.H.x,b.y-S.H.y)<56){b.gone=1;landed(b.pp,S.H.x,S.H.y);continue}
    for(const r of S.rocks)if(hyp(b.x-r.x,b.y-r.y)<r.r+b.r*.5){b.gone=1;wreck(b);break}
  }
  for(const s of S.swim){const on=lit(s.x,s.y,6);s.on=on;s.safe-=dt;if(!on)s.l-=dt;if(on||s.see>0){const a=Math.atan2(lampY-s.y,lampX-s.x);if(hyp(lampX-s.x,lampY-s.y)>14){s.x+=Math.cos(a)*36*hurry*dt;s.y+=Math.sin(a)*36*hurry*dt}}s.see=on?1:s.see-dt;s.x+=S.wind.x*dt*.6;s.y+=S.wind.y*dt*.6;s.x=clamp(s.x,8,W-8);s.y=clamp(s.y,8,H-8);
    for(const r of S.rocks){const dx=s.x-r.x,dy=s.y-r.y,q=hyp(dx,dy)||1;if(q<r.r+12){s.x=r.x+dx/q*(r.r+12);s.y=r.y+dy/q*(r.r+12)}}
    if(hyp(s.x-S.H.x,s.y-S.H.y)<56){s.gone=1;landed(1,S.H.x,S.H.y)}else if(s.l<-8)s.gone=1;else if(s.l<=0){s.gone=1;drown()}}
  for(const m of S.things){
    if(m.hide>0){m.hide-=dt;if(m.hide<=0){const e=S.R()*4|0,u=S.R();m.x=e<2?(e?W-60:60):u*W;m.y=e<2?u*H:(e>2?H-60:60);m.see=0}continue}
    const on=lit(m.x,m.y,24);if(on&&m.see<=0)Snd.wake2();m.see=on?3.4:m.see-dt;const near=S.boats.reduce((a,b)=>Math.min(a,hyp(b.x-m.x,b.y-m.y)),1e9);
    if(m.see>0)m.a=turnTo(m.a,Math.atan2(lampY-m.y,lampX-m.x),1.5*dt);else m.a+=Math.sin(T*.5+m.ph)*dt*.5;
    m.v+=((m.see>0?67:18)-m.v)*Math.min(1,dt*1.2);m.x+=Math.cos(m.a)*m.v*dt;m.y+=Math.sin(m.a)*m.v*dt;m.open=near<110;
    if(m.x<30||m.x>W-30||m.y<30||m.y>H-30){m.a=turnTo(m.a,Math.atan2(H/2-m.y,W/2-m.x),3*dt);m.x=clamp(m.x,20,W-20);m.y=clamp(m.y,20,H-20)}
    {const dx=m.x-S.H.x,dy=m.y-S.H.y,q=hyp(dx,dy);if(q<150){m.x=S.H.x+dx/q*150;m.y=S.H.y+dy/q*150}}
    for(const b of S.boats)if(!b.gone&&hyp(b.x-m.x,b.y-m.y)<b.r+27){b.gone=1;m.belly+=b.pp;Snd.gulp();splash(b.x,b.y,12,120);if(!S.met.eat){S.met.eat=1;say('It has them. Lead it into a rock and it will cough them up.',7)}}
    for(const s of S.swim)if(!s.gone&&s.safe<=0&&hyp(s.x-m.x,s.y-m.y)<34){s.gone=1;m.belly++;Snd.gulp()}
    for(const r of S.rocks)if(hyp(m.x-r.x,m.y-r.y)<r.r+20){Snd.crash();splash(m.x,m.y,18,170);shake=.4;const a0=Math.atan2(m.y-r.y,m.x-r.x);for(let i=0;i<m.belly;i++)S.swim.push({x:m.x+Math.cos(a0+(i-m.belly/2)*.5)*34,y:m.y+Math.sin(a0+(i-m.belly/2)*.5)*34,l:30,ph:i,see:0,safe:1});if(m.belly)note('cough');m.belly=0;m.hide=9;S.bonk=(S.bonk||0)+1;break}
  }
  for(const m of S.moths){m.off-=dt;const a=Math.atan2(lampY-m.y,lampX-m.x)+Math.sin(T*5+m.ph)*.9,f=m.off>0?-260:330;m.vx+=Math.cos(a)*f*dt;m.vy+=Math.sin(a)*f*dt;const v=hyp(m.vx,m.vy),mx=m.off>0?230:150;if(v>mx){m.vx*=mx/v;m.vy*=mx/v}m.x+=m.vx*dt;m.y+=m.vy*dt;const q=hyp(m.x-lampX,m.y-lampY);m.on=m.off<=0&&q<95;if(q<230&&spotV>1500&&m.off<=0)m.off=7+m.ph*.4;m.x=clamp(m.x,-60,W+60);m.y=clamp(m.y,-60,H+60)}
  for(const f of S.fish){f.a+=Math.sin(T*.4+f.ph)*dt*.6;f.x=(f.x+Math.cos(f.a)*24*dt+W)%W;f.y=(f.y+Math.sin(f.a)*24*dt+H)%H}
  for(const f of S.fog){f.x=f.hx+Math.sin(T*.11+f.a)*90;f.y=f.hy+Math.cos(T*.08+f.a)*60}
  const M=S.moon;if(M&&!M.up){const on=lit(M.x,M.y,M.r*.6);M.see=on?1:M.see-dt;const d=hyp(lampX-M.x,lampY-M.y);if(M.see>0&&d>12)M.a=Math.atan2(lampY-M.y,lampX-M.x);M.v+=((M.see>0&&d>12?46*hurry:0)-M.v)*Math.min(1,dt*.9);M.x=clamp(M.x+Math.cos(M.a)*M.v*dt,40,W-40);M.y=clamp(M.y+Math.sin(M.a)*M.v*dt,40,H-40);
    for(const b of S.boats){const dx=b.x-M.x,dy=b.y-M.y,q=hyp(dx,dy)||1;if(q<M.r+b.r){b.x=M.x+dx/q*(M.r+b.r);b.y=M.y+dy/q*(M.r+b.r)}}
    {const dx=M.x-S.L.x,dy=M.y-S.L.y,q=hyp(dx,dy);if(q<190){M.x=S.L.x+dx/q*190;M.y=S.L.y+dy/q*190}}
    for(const r of S.rocks)if(hyp(r.x-M.x,r.y-M.y)<M.r+r.r*.7){r.gone=1;Snd.crash();splash(r.x,r.y,24,220);shake=.5;if(!S.met.rock){S.met.rock=1;say('It does not notice rocks.',4)}}S.rocks=S.rocks.filter(r=>!r.gone);
    if(hyp(M.x-S.sky.x,M.y-S.sky.y)<44){M.up=.01;note('moon');Snd.home(6);say(S.home>=S.need?'There it goes.':'There it goes. Now get the rest of them in.',5)}}
  else if(M)M.up+=dt;
  for(const b of S.bits){b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(!b.txt)b.vy+=190*dt}
  S.boats=S.boats.filter(b=>!b.gone);S.swim=S.swim.filter(b=>!b.gone);S.bits=S.bits.filter(b=>b.l>0);
  if(live)judge();
  if(S.over){S.over+=dt;if(S.won)S.dawn=Math.min(1,S.dawn+dt*.45);if(S.over>(S.won?2.6:1.6)&&mode==='play')finish()}
}
function judge(){
  if(S.i<0){if(S.lost>=3){S.over=.01;S.won=false;Snd.horn()}return}
  const left=S.come.slice(S.next).reduce((a,c)=>a+(KIND[c.k]?.pp||0),0)+S.boats.reduce((a,b)=>a+b.pp,0)+S.swim.length+S.things.reduce((a,m)=>a+m.belly,0),moon=!S.moon||S.moon.up;
  if(left===0&&S.home>=S.need&&moon){S.over=.01;S.won=true;Snd.horn();Snd.home(6)}
  else if(S.home+left<S.need){S.over=.01;S.won=false;Snd.horn()}
}
function hud(){$('home').textContent=S.i<0?S.home+' home':S.home+' of '+S.need+' home';$('lost').textContent=S.i<0?S.lost+' of 3 lost':S.lost+' lost';$('lost').hidden=!S.lost&&S.i>=0}
function finish(){
  const daily=S.i<0,all=S.home>=S.total;let t,p;
  if(daily){const d=dayKey(),n=S.home,rec=n>save.best;if(save.day!==d){save.day=d;save.today=0}save.today=Math.max(save.today,n);save.best=Math.max(save.best,n);keep();t=n+' home';p='The lamp went out. '+(rec?'That is your best night.':'Your best night is '+save.best+'.')+(S.bestChain>1?' You brought '+S.bestChain+' in together.':'')}
  else if(S.won){save.stars[S.i]=Math.max(save.stars[S.i]|0,all?2:1);save.open=Math.max(save.open,Math.min(7,S.i+1));keep();t=S.i===7?'Morning':all?'Everyone':'Enough of them';p=ENDS[S.i]+' '+(all?'All '+S.total+' came home.':S.home+' of '+S.total+' came home.')+(S.bestChain>1?' You brought '+S.bestChain+' in together.':'')}
  else{t='Too dark';p='Not enough of them made it. They will try again if you will.'}
  $('sT').textContent=t;$('sP').textContent=p;$('sA').textContent=S.won&&!daily?(S.i===7?'Tonight':'Next night'):'Again';$('sB').textContent=S.won?'Same night again':'';$('sB').hidden=!S.won||daily;
  act=[S.won&&!daily?()=>begin(S.i===7?-1:S.i+1):()=>begin(S.i),()=>begin(S.i)];setMode('sheet');$('sA').focus({preventScroll:true});
}
let act=[()=>{},()=>{}];
function setMode(m){mode=m;document.body.classList.toggle('play',m==='play');$('title').hidden=m!=='title';$('sheet').hidden=m!=='sheet'&&m!=='pause';keys={};squeeze=false;
  if(m==='pause'){$('sT').textContent='Paused';$('sP').textContent=touch?'Drag anywhere to point the light. It sits a little above your finger. Hold Squeeze for a small light that makes them hurry.':'Point the light with the mouse or the arrow keys. Hold the button or space to squeeze it small, and they hurry. M is sound.';$('sA').textContent='Keep going';$('sB').textContent='Start over';$('sB').hidden=false;act=[()=>{setMode('play');cv.focus()},()=>begin(S.i)];$('sA').focus({preventScroll:true})}
  if(m==='title')list()}
function list(){$('go').textContent=save.open?'Night '+(save.open+1):'Light it';$('daily').textContent=save.day===dayKey()&&save.today?'Tonight, '+save.today+' home':'Tonight';$('daily').hidden=!save.stars.length;$('nights').innerHTML='';if(save.open)NIGHTS.forEach((n,i)=>{if(i>save.open)return;const b=document.createElement('button');b.textContent=(i+1)+(save.stars[i]===2?' *':'');b.title=b.ariaLabel='Night '+(i+1)+', '+n.n+(save.stars[i]===2?', everyone home':'');b.onclick=()=>begin(i);$('nights').append(b)})}

// ---------- drawing
function sea(){
  g.fillStyle=C.sea;g.fillRect(-600,-600,W+1200,H+1200);g.lineCap='butt';
  for(const h of[0,1]){g.beginPath();for(const w of S.waves){if((w[4]>.72)!==!!h)continue;const x=w[0]+Math.sin(T*.5+w[3])*9+((S.wind.x*T*1.4)%40),y=w[1]+Math.sin(T*.8+w[3])*4,l=w[2];g.moveTo(x-l,y);g.lineTo(x-l*.3,y-5);g.lineTo(x+l*.35,y-1);g.lineTo(x+l,y-6)}stroke(C.mark,h?6:3)}
}
function shoal(f){const c=f.k<.33?C.boat[0]:f.k<.66?C.red:C.boat[2];for(let i=0;i<f.n;i++){const x=f.x-Math.cos(f.a)*i*19+Math.sin(i*2.4)*17,y=f.y-Math.sin(f.a)*i*17+Math.cos(i*3.1)*14;g.save();g.translate(x,y);g.rotate(f.a+Math.sin(T*6+i+f.ph)*.16);shape(c,12,0,3,-6,-7,-2,-14,-7,-12,0,-14,7,-7,2,3,6);g.restore()}}
function rock(r){
  poly(r.p[boil],r.x,r.y+9,1.16,.98);stroke(C.foam,4);
  poly(r.p[boil],r.x,r.y+13,1,.84);fill(C.ink);poly(r.p[boil],r.x,r.y-4,.97,.84);fill(C.land);
  const n=r.in[boil];g.beginPath();for(let i=0;i<n.length;i++){const a=n[i],k=r.r*.3;g.moveTo(r.x+a[0],r.y-6+a[1]*.8);g.lineTo(r.x+a[0]*.55+k*.25,r.y-10+a[1]*.4-k*.2)}stroke(C.cut,5);
  g.beginPath();g.moveTo(r.x-r.r*.2,r.y-r.r*.1);g.lineTo(r.x+r.r*.12,r.y-r.r*.42);g.lineTo(r.x+r.r*.3,r.y+r.r*.05);stroke(C.cut,6);onRock(r);
}
// what lives on each rock. at night it is only a shape
function onRock(r){g.save();g.translate(r.x,r.y-r.r*.34);g.scale(r.f*1.15,1.15);const k=r.kind,w=Math.sin(T*2+r.h*9);
  if(k===0){g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(4,-22,15,-48);stroke(C.ink,9);for(let i=0;i<6;i++){const a=-2.9+i*.54+w*.04;g.beginPath();g.moveTo(15,-48);g.quadraticCurveTo(15+Math.cos(a)*22,-54+Math.sin(a)*20,15+Math.cos(a)*38,-40+Math.sin(a)*17);stroke(C===DAY?'#1f7f8c':C.cut,9)}}
  if(k===1){shape(C.ink,-24,10,-24,-22,24,-22,24,10);shape(C.cream,-19,7,-19,-18,19,-18,19,7);shape(C.ink,-31,-18,0,-46,31,-18);shape(C.boat[2],-21,-22,0,-40,21,-22);shape(C.ink,-6,8,-6,-9,6,-9,6,8);shape(C.ink,13,-31,13,-49,21,-49,21,-25);for(let i=0;i<3;i++){g.beginPath();g.arc(19+i*7+w*3,-58-i*13,5+i*2,0,TAU);fill(C.foam)}}
  if(k===2){shape(C.ink,-24,6,-20,-14,14,-16,19,-34,34,-31,35,-22,26,-19,20,-2,18,9,12,9,11,-2,-13,-2,-14,9,-20,9);shape(C.cream,-18,-3,-16,-11,16,-12,22,-29,31,-27,24,-22,17,-5);g.beginPath();g.moveTo(22,-33);g.quadraticCurveTo(14,-42,9,-37);stroke(C.ink,4);g.beginPath();g.arc(27,-27,1.8,0,TAU);fill(C.ink)}
  if(k===3){g.beginPath();g.moveTo(-34,10);g.lineTo(-30,-36);g.moveTo(34,10);g.lineTo(30,-36);stroke(C.ink,6);g.beginPath();g.moveTo(-30,-34);g.quadraticCurveTo(0,-25,30,-34);stroke(C.ink,3);const c=[C.red,C.cream,C.boat[0]];for(let i=0;i<3;i++){const x=-20+i*15,q=w*3;shape(c[i],x,-30,x+12,-30,x+12+q,-8,x+q,-10)}}
  if(k===4){for(const[x,y]of[[-17,2],[3,-6],[20,3]]){const b=(T*.7+x)%5<.3?4:0;g.beginPath();g.ellipse(x,y-9,8,13,0,0,TAU);fill(C.ink);g.beginPath();g.ellipse(x+2,y-7,5,9,0,0,TAU);fill(C.cream);g.beginPath();g.arc(x+1,y-23-b,7,0,TAU);fill(C.ink);shape(C===DAY?'#f2a52c':C.cut,x+6,y-25-b,x+17,y-22-b,x+6,y-20-b)}}
  if(k===5){g.beginPath();g.moveTo(-30,8);g.lineTo(10,-52);stroke(C.ink,8);g.beginPath();g.moveTo(-20,-24);g.lineTo(17,-22);stroke(C.ink,6);shape(C.cream,-13,-21,5,-46,19,-19,3+w*2,-7);shape(C.ink,-36,10,-40,-10,-22,4,-8,-6,2,10)}
  g.restore()}
function person(x,y,c,arms){g.beginPath();g.ellipse(x,y+3,6.5,8,0,0,TAU);fill(c);g.beginPath();g.arc(x,y-7,5,0,TAU);fill(C.skin);shape(C.ink,x-7,y-9,x+7,y-9,x+4,y-10,x+3,y-15,x-3,y-15,x-4,y-10);if(arms){const w=Math.sin(T*9+x)*4;g.beginPath();g.moveTo(x-5,y);g.lineTo(x-11,y-13+w);g.moveTo(x+5,y);g.lineTo(x+11,y-13-w);stroke(C.skin,3.5)}}
function boat(b){
  if(b.wake.length>2){g.beginPath();b.wake.forEach((w,i)=>{if(!i)return;const s=2+i*1.5;g.moveTo(w[0]-s*1.6,w[1]+6);g.lineTo(w[0]+s*1.6,w[1]+5)});stroke(C.foam,2.5)}
  const f=Math.cos(b.a)<0?-1:1,c=C.boat[b.c],k=big;g.save();g.translate(b.x,b.y+Math.sin(T*2.4+b.ph)*2);g.scale(f*k,k);g.rotate(Math.sin(T*1.9+b.ph)*.05+Math.sin(b.a)*.13);
  const w=C.cream;
  if(b.k==='row'||b.k==='tub'){b.seat.forEach((s,i)=>person((i-(b.seat.length-1)/2)*13-2,-9,C.boat[(b.c+1)%4],b.on));
    if(b.k==='row'){shape(C.ink,-29,-7,29,-10,20,12,-20,12);shape(c,-26,-5,26,-8,18,8,-18,8);g.beginPath();g.moveTo(-21,1);g.lineTo(20,-2);stroke(w,3);const o=Math.sin(T*(b.s*.09)+b.ph)*9;g.beginPath();g.moveTo(-2,-6);g.lineTo(-10+o,14);stroke(C.ink,4)}
    else{shape(C.ink,-26,-12,25,-12,19,12,-19,12);shape(w,-22,-9,21,-9,16,7,-16,7);g.beginPath();g.moveTo(-15,-3);g.lineTo(14,-3);stroke(c,4);shape(C.ink,20,-12,24,-24,29,-24,28,-20,25,-20,25,-10)}}
  if(b.k==='sail'){shape(C.ink,-32,-6,33,-10,22,13,-22,13);shape(c,-28,-4,28,-7,19,9,-19,9);b.seat.forEach((s,i)=>person(-19+i*12,-8,C.boat[(b.c+1+i)%4],b.on));g.beginPath();g.moveTo(9,-6);g.lineTo(9,-60);stroke(C.ink,4);shape(C.ink,13,-62,38,-15,11,-11);shape(w,15,-52,32,-17,14,-14);g.beginPath();g.moveTo(16,-34);g.lineTo(25,-31);stroke(C.red,5)}
  if(b.k==='ferry'){shape(C.ink,-52,-10,54,-12,40,18,-42,18);shape(c,-47,-7,48,-9,36,13,-38,13);shape(C.ink,-38,-36,28,-36,32,-9,-40,-9);shape(w,-34,-32,24,-32,27,-11,-36,-11);b.seat.forEach((s,i)=>{const x=-29+i*10;if(i<6)person(x,-14,C.boat[(b.c+1+i)%4],false)});shape(C.ink,2,-58,17,-58,15,-34,0,-34);shape(C.red,4,-54,14,-54,12,-37,3,-37);g.beginPath();g.moveTo(-40,2);g.lineTo(38,0);stroke(w,3)}
  g.restore();
}
function swimmer(s){const y=s.y+Math.sin(T*4+s.ph)*3;g.beginPath();g.ellipse(s.x,s.y+7,17*big,6*big,0,0,TAU);stroke(C.foam,3);const w=Math.sin(T*10+s.ph)*5;g.beginPath();g.moveTo(s.x-5,y+3);g.lineTo(s.x-13*big,y-10*big+w);g.moveTo(s.x+5,y+3);g.lineTo(s.x+13*big,y-10*big-w);stroke(C.skin,5);g.beginPath();g.arc(s.x,y-3,8*big,0,TAU);fill(C.skin);if(s.l<8&&!s.on&&(T*4|0)%2){g.beginPath();g.arc(s.x,y-3,17*big,0,TAU);stroke(C.red,4)}}
// it is long, flat and polite looking until it opens
function thing(m){
  if(m.hide>0)return;g.save();g.translate(m.x,m.y);const f=Math.cos(m.a)<0?-1:1;g.rotate(m.a+(f<0?Math.PI:0));g.scale(f*big,big);const w=i=>Math.sin(T*3.4-i*.8+m.ph)*(3+i*2.1);
  const up=[],dn=[];for(let i=0;i<9;i++){const x=34-i*19,h=(i===0?17:i<4?25-i:22-i*2.5)*(1+(i===2||i===3?Math.min(.7,m.belly*.18):0));up.push([x,w(i)-h]);dn.unshift([x,w(i)+h*.8])}
  const tx=34-9*19,ty=w(9);const body=k=>{g.beginPath();up.forEach((q,i)=>i?g.lineTo(q[0],q[1]-k):g.moveTo(q[0]+k,q[1]-k));g.lineTo(tx-20-k,ty-24-k);g.lineTo(tx-6,ty);g.lineTo(tx-20-k,ty+22+k);dn.forEach(q=>g.lineTo(q[0],q[1]+k));if(m.open){g.lineTo(34+k,w(0)+15+k);g.lineTo(58+k,24+k);g.lineTo(24,2);g.lineTo(62+k,-20-k)}else g.lineTo(60+k,1);g.closePath()};
  body(5);fill(C.ink);body(0);fill(C.thing);g.beginPath();for(let i=1;i<8;i++){const x=34-i*19;g.moveTo(x,w(i)-13+i);g.lineTo(x-8,w(i)+1);g.lineTo(x,w(i)+11-i)}stroke(C.mark,3.5);
  g.beginPath();g.arc(28,w(0)-7,7.5,0,TAU);fill(C.cream);g.beginPath();g.arc(30,w(0)-7,3.6,0,TAU);fill(C.ink);g.restore();
}
function tower(){
  const was=C;  const L=S.L;poly(S.isle[boil],L.x,L.y+18,1.12,.8);stroke(C.foam,4);poly(S.isle[boil],L.x,L.y+20,1,.7);fill(C.ink);poly(S.isle[boil],L.x,L.y+8,.96,.68);fill(C.land);g.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU+.3;g.moveTo(L.x+Math.cos(a)*66,L.y+10+Math.sin(a)*42);g.lineTo(L.x+Math.cos(a)*50,L.y+4+Math.sin(a)*30)}stroke(C.cut,5);
  C=DAY; // you can always see yourself
  // it leans toward whatever it is looking at
  const lean=clamp((lampX-L.x)/700,-1,1)*13,y=L.y+6,x=L.x,e=u=>x+lean*u*u,k=(u,s)=>[e(u)+s*lerp(31,19,u),y-u*118];
  g.beginPath();for(const u of[0,.25,.5,.75,1])g.lineTo(k(u,-1)[0]-5,k(u,-1)[1]);for(const u of[1,.75,.5,.25,0])g.lineTo(k(u,1)[0]+5,k(u,1)[1]);g.lineTo(x+37,y+6);g.lineTo(x-37,y+6);g.closePath();fill(C.ink);
  for(let i=0;i<5;i++){const a=i/5,b=(i+1)/5;shape(i%2?C.cream:C.red,...k(a,-1),...k(b,-1),...k(b,1),...k(a,1))}
  shape(C.ink,x-9,y+3,x-9,y-22,x,y-29,x+9,y-22,x+9,y+3);
  const hx=e(1),hy=y-118;shape(C.ink,hx-31,hy+2,hx+31,hy+2,hx+27,hy-9,hx-27,hy-9);shape('#ffe3a0',hx-17,hy-9,hx+17,hy-9,hx+17,hy-36,hx-17,hy-36);g.beginPath();for(const q of[-17,0,17]){g.moveTo(hx+q,hy-8);g.lineTo(hx+q,hy-37)}stroke(C.ink,4);shape(C.ink,hx-26,hy-35,hx+26,hy-35,hx+4,hy-58,hx+3,hy-68,hx-3,hy-68,hx-4,hy-58);shape(C.red,hx-19,hy-39,hx+19,hy-39,hx,hy-55);
  // harbor
  const h=S.H,r=56,q=1+.03*Math.sin(T*2.5);g.setLineDash([17,13]);g.lineDashOffset=-T*14;g.beginPath();g.ellipse(h.x,h.y,r*q,r*q*.82,0,0,TAU);stroke(C.ink,11);g.beginPath();g.ellipse(h.x,h.y,r*q,r*q*.82,0,0,TAU);stroke(C.cream,6);g.setLineDash([]);
  const a=Math.atan2(L.y+14-h.y,L.x-h.x),wx=h.x+Math.cos(a)*18,wy=h.y+Math.sin(a)*14,vx=h.x+Math.cos(a)*78,vy=h.y+Math.sin(a)*58;g.beginPath();g.moveTo(vx,vy);g.lineTo(wx,wy);stroke(C.ink,24);g.beginPath();g.moveTo(vx,vy);g.lineTo(wx,wy);stroke(C.cream,15);g.setLineDash([3,10]);g.beginPath();g.moveTo(vx,vy);g.lineTo(wx,wy);stroke(C.ink,15);g.setLineDash([]);C=was;
}
function moonAt(){const M=S.moon;if(!M)return;
  if(!M.up){g.setLineDash([20,15]);g.lineDashOffset=-T*12;g.beginPath();g.arc(S.sky.x,S.sky.y,104,0,TAU);stroke(C.cream,6);g.setLineDash([]);g.fillStyle=C.word;g.font='900 25px Cut';g.textAlign='center';g.fillText('moon goes here',S.sky.x,S.sky.y+9)}
  const rise=M.up?M.up*M.up*170:0,x=M.x,y=M.y-rise;if(y<-400)return;poly(M.p[boil],x,y+12,1.05);fill(C.ink);poly(M.p[boil],x,y,1);fill(C.moon);for(const[a,b,r]of[[-34,-24,17],[28,-42,10],[34,20,21],[-22,36,12],[-52,14,7]]){g.beginPath();g.ellipse(x+a,y+b,r,r*.8,0,0,TAU);fill(C.mark);g.beginPath();g.arc(x+a,y+b,r*.8,.5,2.4);stroke(C.ink,3)}}
function world(){
  sea();const all=[...S.rocks.map(r=>[r.y,()=>rock(r)]),...S.boats.map(b=>[b.y,()=>boat(b)]),...S.swim.map(b=>[b.y,()=>swimmer(b)]),[S.L.y+30,tower]];
  if(C===DAY)S.fish.forEach(shoal);if(mode==='title')words();if(S.art)S.art(g,C,C===DAY);for(const m of S.things)thing(m);all.sort((a,b)=>a[0]-b[0]);for(const a of all)a[1]();moonAt();
  for(const f of S.fog){const L=[[-120,22,62],[-62,-26,78],[14,-44,88],[88,-16,72],[134,26,54],[44,34,80],[-46,38,76]],put=(o,c)=>{g.beginPath();for(const[x,y,r]of L){const q=r+o+Math.sin(T*.7+x)*5;g.moveTo(f.x+x+q,f.y+y);g.ellipse(f.x+x,f.y+y,q,q*.74,0,0,TAU)}fill(c)};g.save();g.globalAlpha=.94;put(6,C.mark);put(0,C.fog);g.restore();g.beginPath();for(const[x,y,r]of L.slice(1,5)){g.moveTo(f.x+x-r*.5,f.y+y);g.ellipse(f.x+x,f.y+y,r*.5,r*.32,0,Math.PI,TAU*.86)}stroke(C.mark,5)}
  for(const m of S.moths){const w=Math.abs(Math.sin(T*17+m.ph))*13+4;g.save();g.translate(m.x,m.y);g.rotate(Math.atan2(m.vy,m.vx));shape(C.ink,9,0,-4,-w-3,-11,-w*.5,-7,0,-11,w*.5,-4,w+3);shape(C.cream,6,0,-3,-w,-8,-w*.5,-5,0,-8,w*.5,-3,w);g.restore()}
  for(const b of S.bits){if(b.txt){g.font='900 42px Cut';g.textAlign='center';g.lineJoin='round';g.strokeStyle='#071d20';g.lineWidth=11;g.strokeText(b.txt,b.x,b.y);g.fillStyle='#ffe3a0';g.fillText(b.txt,b.x,b.y)}else{const s=b.s*Math.min(1,b.l*3);shape(C.foam,b.x-s,b.y,b.x,b.y-s,b.x+s,b.y+s*.4)}}
}
function words(){const s=tall?265:330;g.font=`900 ${s}px Cut`;g.textAlign='left';g.textBaseline='alphabetic';const x=tall?60:96,y=tall?390:330;for(const[c,o]of[[C.ink,13],[C.title,0]]){g.fillStyle=c;g.fillText('Over',x+o,y+o);g.fillText('Here',x+(tall?130:235)+o,y+s*.8+o)}}
function beam(grow=0){const r=spotR()+grow+(calm?0:Math.sin(T*7)*1.5),hx=S.L.x+clamp((lampX-S.L.x)/700,-1,1)*13,hy=S.L.y-134,a=Math.atan2(lampY-hy,lampX-hx),d=hyp(lampX-hx,lampY-hy);g.beginPath();
  if(d>r+8){const q=Math.acos(clamp(r/d,-1,1)),e=Math.PI-q;g.moveTo(hx+Math.cos(a-1.57)*9,hy+Math.sin(a-1.57)*9);for(let i=0;i<=26;i++){const an=a+lerp(-e,e,i/26);g.lineTo(lampX+Math.cos(an)*r*(1+(i%2)*.012),lampY+Math.sin(an)*r)}g.lineTo(hx+Math.cos(a+1.57)*9,hy+Math.sin(a+1.57)*9);g.closePath()}
  else{for(let i=0;i<30;i++){const an=i/30*TAU;g.lineTo(lampX+Math.cos(an)*r,lampY+Math.sin(an)*r)}g.closePath()}}
let grain=null;
function draw(){
  const j=shake>0&&!calm?shake*16:0,k=sc*dpr;g.setTransform(k,0,0,k,(ox+(Math.random()-.5)*j)*dpr,(oy+(Math.random()-.5)*j)*dpr);
  C=NIGHT;world();
  g.save();if(S.dawn>0){const e=S.dawn*S.dawn;g.beginPath();g.arc(S.L.x,S.L.y-120,40+e*2400,0,TAU)}else{beam(7);fill('#071d20');beam()}
  if(!(S.over&&!S.won&&S.over>.5&&(T*9|0)%2)&&!(S.over>1.1&&!S.won)){g.clip();C=DAY;world()}g.restore();C=NIGHT;
  // who is coming, and who is off alone in the dark
  if(mode==='play'&&!S.over){for(let i=S.next;i<S.come.length&&S.come[i].t<S.t+3;i++){const c=S.come[i];if((T*3|0)%2){const x=clamp(c.x,46,W-46),y=clamp(c.y,70,H-46);g.beginPath();g.arc(x,y,24,0,TAU);fill(c.k in KIND?'#ffe3a0':'#e8492f');if(c.k in KIND){shape('#071d20',x-4,y-14,x+5,y-14,x+3,y+4,x-2,y+4);shape('#071d20',x-3,y+8,x+4,y+8,x+4,y+14,x-3,y+14)}else{g.fillStyle='#071d20';g.font='900 36px Cut';g.textAlign='center';g.fillText('?',x,y+13)}}}
    if(!touch){g.beginPath();g.arc(aimX,aimY,5,0,TAU);fill('#17323a')}}
  g.setTransform(1,0,0,1,0,0);if(grain){g.fillStyle=grain;g.fillRect(0,0,cv.width,cv.height)}
}
function size(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=vw*dpr;cv.height=vh*dpr;sc=Math.min(vw/W,vh/H); // always show the whole sea
  ox=(vw-W*sc)/2;oy=(vh-H*sc)/2;big=sc<.5?1.7:sc<.7?1.45:1.32;
  // paper. ink never covers all the way
  const n=128*Math.ceil(dpr),t=document.createElement('canvas');t.width=t.height=n;const q=t.getContext('2d'),im=q.createImageData(n,n);for(let i=0;i<n*n;i++){const v=Math.random();im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v>.5?255:0;im.data[i*4+3]=v>.985?38:v<.03?22:v*7}q.putImageData(im,0,0);grain=g.createPattern(t,'repeat')}

// ---------- input
let pointer=null;const toW=(x,y)=>[(x-ox)/sc,(y-oy)/sc],fingers=new Map();
const point=(e,t)=>{const p=toW(e.clientX,e.clientY-(t?58:0));pointer=p;if(mode==='play'){aimX=p[0];aimY=p[1]}};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')point(e);else if(fingers.get(e.pointerId)===1)point(e,1)});
cv.addEventListener('pointerdown',e=>{Snd.wake();if(e.pointerType==='mouse'){squeeze=mode==='play';return}if(!touch){touch=true;document.body.classList.add('touch')}if([...fingers.values()].includes(1)){fingers.set(e.pointerId,2);squeeze=true}else{fingers.set(e.pointerId,1);point(e,1)}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerType==='mouse')squeeze=false;const f=fingers.get(e.pointerId);if(f===2)squeeze=false;fingers.delete(e.pointerId)});
$('sq').addEventListener('pointerdown',e=>{e.preventDefault();squeeze=true;fingers.set(e.pointerId,2)});
addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return;if(/Arrow|Space/.test(e.code)&&mode==='play')e.preventDefault();if(e.repeat)return;keys[e.code]=1;if(e.code==='Space'&&mode==='play')squeeze=true;if(e.code==='KeyP'||e.code==='Escape'){if(mode==='play'&&!S.over)setMode('pause');else if(mode==='pause')act[0]()}if(e.code==='KeyM')sound(!Snd.on)});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code==='Space')squeeze=false});addEventListener('blur',()=>{keys={};squeeze=false;fingers.clear()});addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'&&!S.over)setMode('pause');if(Snd.c)Snd.c.suspend()}else if(Snd.on&&Snd.c)Snd.c.resume()});
const sound=v=>{Snd.set(v);$('snd').textContent='Sound '+(v?'on':'off')};
const home=()=>{build(Math.min(save.open,7));S.come=[];S.moon=null;S.fog=[];S.rocks=S.rocks.slice(0,0);const p=pt(1180,690);mode='title';arrive('sail',...p);arrive('row',...pt(1330,560));S.boats.forEach(b=>b.s=10);S.L={x:tall?800:1330,y:tall?1010:780};S.H={x:tall?660:1170,y:tall?1120:880};S.waves=S.waves;setMode('title');size()};
$('snd').onclick=()=>{Snd.wake();sound(!Snd.on)};$('go').onclick=()=>begin(save.open);$('daily').onclick=()=>begin(-1);$('pauseB').onclick=()=>{if(!S.over)setMode('pause')};$('sA').onclick=()=>{Snd.click();act[0]()};$('sB').onclick=()=>act[1]();$('sC').onclick=home;
addEventListener('resize',()=>{const t=innerHeight>innerWidth*1.05;if(t!==tall&&mode==='title')home();else size();draw()});
let lt=0,auto=true;function frame(t){if(!auto)return;requestAnimationFrame(frame);const d=Math.min(.1,(t-lt)/1000||0);lt=t;if(mode==='pause')return;const n=Math.max(1,Math.ceil(d*70));if(d)for(let i=0;i<n;i++)step(d/n);draw()}
home();requestAnimationFrame(frame);document.fonts.load('900 40px Cut').then(()=>draw());
window.__oh={get S(){return S},get mode(){return mode},step,draw,begin,aim(x,y){aimX=x;aimY=y},squeeze(v){squeeze=v},lamp:()=>[lampX,lampY],lit,stop(){auto=false},size:()=>[W,H],NIGHTS,
 /* for posters. look at x,y this close */view(k,x,y){sc=k;ox=vw/2-x*k;oy=vh/2-y*k;big=1.32},set(x,y){lampX=aimX=x;lampY=aimY=y}};
}
