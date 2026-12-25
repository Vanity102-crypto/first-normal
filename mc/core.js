/* Model Citizen: the room, the little brain, and the thing that judges you. Same file runs in the page and in the tests. */
const W=1600,H=1000,HZ=6,STEP=30,R=22,N=9,F=76,HID=36;
const S2=Math.SQRT1_2,DX=[1,S2,0,-S2,-1,-S2,0,S2,0],DY=[0,S2,1,S2,0,-S2,-1,-S2,0];
/* rooms: furniture as [x,y,w,h], pads as [x,y] */
const ROOMS=[
{n:'The Lobby',c:'#f7a6be',c2:'#f390ae',f:[[340,250,150,96],[1110,250,150,96],[340,650,150,96],[1110,650,150,96],[735,440,130,120]],p:[[160,160],[600,140],[1000,140],[1440,160],[180,500],[620,400],[980,400],[1420,500],[620,640],[980,640],[160,860],[600,880],[1000,880],[1440,860]]},
{n:'The Copy Room',c:'#9fd8c3',c2:'#86cbb3',f:[[250,180,96,150],[250,660,96,150],[1254,180,96,150],[1254,660,96,150],[640,300,320,80],[640,640,320,80]],p:[[130,480],[460,140],[800,170],[1140,140],[1470,480],[460,480],[640,500],[960,500],[1140,480],[460,860],[800,850],[1140,860],[130,130],[1470,870]]},
{n:'The Canteen',c:'#ffc46b',c2:'#fbb34e',f:[[300,210,130,110],[740,210,130,110],[1180,210,130,110],[520,480,130,110],[960,480,130,110],[300,750,130,110],[740,750,130,110],[1180,750,130,110]],p:[[140,300],[590,240],[1030,240],[1460,300],[360,530],[800,420],[800,640],[1240,530],[590,860],[1030,860],[140,840],[1460,840],[180,560],[1430,560]]},
{n:'The Gym',c:'#a9b8f5',c2:'#94a5ec',f:[[200,440,220,70],[1180,440,220,70],[700,160,200,70],[700,770,200,70]],p:[[150,150],[480,260],[800,330],[1120,260],[1450,150],[300,330],[1300,330],[600,500],[1000,500],[300,640],[1300,640],[480,820],[800,660],[1120,820]]},
{n:'The Party',c:'#cda6ee',c2:'#bd90e4',f:[[480,300,110,110],[1010,300,110,110],[480,590,110,110],[1010,590,110,110],[720,110,160,80]],p:[[160,200],[360,470],[800,270],[1240,470],[1440,200],[700,450],[900,450],[800,560],[160,780],[360,850],[800,840],[1240,850],[1440,780],[800,700]]}];
const SPAWN=[];for(let j=0;j<5;j++)for(let i=0;i<8;i++)SPAWN.push([120+i*194,90+j*205]);
const COOL=10*HZ,PRESS=3,REACH=40;
const hit=(rm,x,y)=>x<R+16||x>W-R-16||y<R+16||y>H-R-10||rm.f.some(f=>x>f[0]-R&&x<f[0]+f[2]+R&&y>f[1]-R&&y<f[1]+f[3]+R);
const body=(rm,s)=>{let[x,y]=SPAWN[s%SPAWN.length];while(hit(rm,x,y))x+=20;return{x,y,h:[8,8,8,8,8,8,8,8,8],run:1,pad:rm.p.map(()=>-999),st:0,n:0,style:0,px:x,py:y}};
/* one step. Returns the pad number if this step finished a print, otherwise -1 */
function move(rm,b,a,t){b.px=b.x;b.py=b.y;if(a<8){const k=STEP/2;for(let i=0;i<2;i++){const nx=b.x+DX[a]*k,ny=b.y+DY[a]*k;if(!hit(rm,nx,ny)){b.x=nx;b.y=ny}else if(!hit(rm,nx,b.y))b.x=nx;else if(!hit(rm,b.x,ny))b.y=ny}}
 b.run=a===b.h[8]?b.run+1:1;b.h.shift();b.h.push(a);if(a<8){b.st=0;return-1}b.st++;if(b.st>=PRESS)for(let i=0;i<rm.p.length;i++)if(t-b.pad[i]>COOL&&Math.hypot(rm.p[i][0]-b.x,rm.p[i][1]-b.y)<REACH){b.pad[i]=t;b.n++;return i}return-1}
const dir=(x,y)=>(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8;
const near=(rm,b,t)=>{let a=-1,c=-1,da=1e9,dc=1e9;for(let i=0;i<rm.p.length;i++){if(t-b.pad[i]<=COOL)continue;const d=Math.hypot(rm.p[i][0]-b.x,rm.p[i][1]-b.y);if(d<da){c=a;dc=da;a=i;da=d}else if(d<dc){c=i;dc=d}}return[a,da,c]};
const turn=(a,b)=>a>7||b>7?0:((b-a+12)%8)-4;
/* what a thumb knows: its last few steps, the walls around it, the two nearest pads, how long it has done the same thing, which way it keeps turning, whose habits it has */
function see(rm,b,t,style,o=new Float32Array(F)){o.fill(0);for(let i=0;i<4;i++)o[i*9+b.h[8-i]]=1;for(let d=0;d<8;d++)if(hit(rm,b.x+DX[d]*STEP,b.y+DY[d]*STEP))o[36+d]=1;
 const[n1,d1,n2]=near(rm,b,t);if(n1>=0){if(d1<REACH-6)o[52]=1;else o[44+dir(rm.p[n1][0]-b.x,rm.p[n1][1]-b.y)]=1;o[53]=Math.min(1,d1/500)}if(n2>=0)o[54+dir(rm.p[n2][0]-b.x,rm.p[n2][1]-b.y)]=1;
 o[62+(b.run>8?4:b.run>4?3:b.run>2?2:b.run-1)]=1;let s=0;for(let i=1;i<9;i++)s+=turn(b.h[i-1],b.h[i]);o[67+(s<-1?0:s>1?2:1)]=1;o[70]=Math.min(1,Math.abs(s)/8);o[71+style]=1;return o}
/* turn the whole view by a quarter, so a habit learned going left also works going up */
const PERM=[1,2,3].map(q=>{const m=new Int32Array(F).map((_,i)=>i),r=(s)=>{for(let d=0;d<8;d++)m[s+d]=s+(d+q*2)%8};for(let i=0;i<4;i++)r(i*9);r(36);r(44);r(54);return m});
/* the brain. 76 in, 36 in the middle, 9 out. 3,105 numbers */
class Net{constructor(w){this.w=w||Float32Array.from({length:F*HID+HID+HID*N+N},()=>(Math.random()-.5)*.25);this.h=new Float32Array(HID);this.p=new Float32Array(N)}
 run(x){const w=this.w,h=this.h,p=this.p,B=F*HID,C=B+HID,D=C+HID*N;for(let j=0;j<HID;j++)h[j]=w[B+j];for(let i=0;i<F;i++){const v=x[i];if(v){const q=i*HID;for(let j=0;j<HID;j++)h[j]+=w[q+j]*v}}for(let j=0;j<HID;j++)if(h[j]<0)h[j]*=.05;let m=-1e9;for(let k=0;k<N;k++){let s=w[D+k];for(let j=0;j<HID;j++)s+=h[j]*w[C+j*N+k];p[k]=s;if(s>m)m=s}let z=0;for(let k=0;k<N;k++)z+=p[k]=Math.exp(p[k]-m);for(let k=0;k<N;k++)p[k]/=z;return p}
 /* one pass over samples [x,a], small batches, Adam */
 learn(data,lr=.003,bs=32){const w=this.w,n=w.length,B=F*HID,C=B+HID,D=C+HID*N;this.m||(this.m=new Float32Array(n),this.v=new Float32Array(n),this.k=0);const g=new Float32Array(n),dh=new Float32Array(HID);let loss=0,c=0;
  for(let i=data.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[data[i],data[j]]=[data[j],data[i]]}
  for(const[x,a]of data){const p=this.run(x),h=this.h;loss-=Math.log(p[a]+1e-9);dh.fill(0);for(let k=0;k<N;k++){const e=p[k]-(k===a?1:0);g[D+k]+=e;for(let j=0;j<HID;j++){dh[j]+=e*w[C+j*N+k];g[C+j*N+k]+=e*h[j]}}for(let j=0;j<HID;j++){if(h[j]<0)dh[j]*=.05;g[B+j]+=dh[j]}for(let i=0;i<F;i++){const v=x[i];if(v){const q=i*HID;for(let j=0;j<HID;j++)g[q+j]+=dh[j]*v}}
   if(++c%bs===0){this.k++;const c1=1-Math.pow(.9,this.k),c2=1-Math.pow(.999,this.k);for(let i=0;i<n;i++){const q=g[i]/bs+w[i]*1e-5;this.m[i]=.9*this.m[i]+.1*q;this.v[i]=.999*this.v[i]+.001*q*q;w[i]-=lr*(this.m[i]/c1)/(Math.sqrt(this.v[i]/c2)+1e-7)}g.fill(0)}}return loss/Math.max(1,c)}}
const pick=(p,rnd=Math.random,min=.03)=>{let z=0;for(let k=0;k<N;k++)if(p[k]>=min)z+=p[k];let r=rnd()*z;for(let k=0;k<N;k++)if(p[k]>=min&&(r-=p[k])<=0)return k;return 8};
/* the first workers, before anybody taught them anything */
function worker(rm,b,t,m){if(m.idle>0){m.idle--;return 8}const[a,d,c]=near(rm,b,t);if(m.g==null||t-b.pad[m.g]<=COOL){if(m.g!=null&&Math.random()<.25)m.idle=2+Math.random()*7|0;m.g=Math.random()<.75||c<0?a:c}if(m.g<0||m.g==null){const k=b.h[8]<8&&Math.random()<.85?b.h[8]:Math.random()*8|0;return hit(rm,b.x+DX[k]*STEP,b.y+DY[k]*STEP)?(k+3)%8:k}const p=rm.p[m.g],x=p[0]-b.x,y=p[1]-b.y;if(Math.hypot(x,y)<REACH-10)return 8;const last=b.h[8],w=dir(x,y);let best=8,bs=1e9;for(let k=0;k<8;k++){if(hit(rm,b.x+DX[k]*STEP,b.y+DY[k]*STEP))continue;let s=1-(DX[k]*x+DY[k]*y)/Math.hypot(x,y);if(k===last)s-=.09;if(last<8&&Math.abs(turn(last,k))>3)s+=.7;if(s<bs){bs=s;best=k}}return best<8?best:Math.random()*8|0}
/* turn a run of moves back into lessons */
function lessons(rm,start,moves,style,quarter=true){const b=body(rm,start),o=[];for(let t=0;t<moves.length;t++){const x=see(rm,b,t,style);o.push([x,moves[t]]);if(quarter)for(let q=0;q<3;q++){const y=new Float32Array(F);for(let i=0;i<F;i++)y[PERM[q][i]]=x[i];o.push([y,moves[t]<8?(moves[t]+(q+1)*2)%8:8])}move(rm,b,moves[t],t)}return o}
function workers(n,T,style=0){const o=[];for(let i=0;i<n;i++){const rm=ROOMS[i%5],b=body(rm,Math.random()*40|0),m={idle:Math.random()*6|0};for(let t=0;t<T;t++){const s=style<0?Math.random()*5|0:style,a=worker(rm,b,t,m);o.push([see(rm,b,t,s),a]);move(rm,b,a,t)}}return o}
/* the judge: how surprised is the brain by what you just did, given every set of habits it knows? */
class Judge{constructor(net,styles){this.net=net;this.s=styles;this.w=styles.map(()=>1/styles.length);this.p=new Float32Array(N)}
 look(rm,b,t){if(t!==this.t){this.pp=this.p.slice();this.t=t}this.q=this.s.map(s=>Float32Array.from(this.net.run(see(rm,b,t,s))));this.p.fill(0);this.q.forEach((q,i)=>{for(let k=0;k<N;k++)this.p[k]+=this.w[i]*q[k]});return this.p}
 saw(a){const p=this.p;let H=0;for(let k=0;k<N;k++)H-=p[k]*Math.log(p[k]+1e-9);const e=Math.min(4.5,-Math.log(p[a]+1e-9));let z=0;this.w=this.w.map((w,i)=>{const v=(w*.94+.06/this.w.length)*(this.q[i][a]+.004);z+=v;return v}).map(v=>v/z);let m=0;for(let k=1;k<N;k++)if(p[k]>p[m])m=k;return{e,over:e-H,top:m===a}}
 /* hands are slower than the room. a step that was right a moment ago still counts */
 late(a){const p=this.pp;if(!p||!p[a])return 9;let H=0;for(let k=0;k<N;k++)H-=p[k]*Math.log(p[k]+1e-9);return Math.min(4.5,-Math.log(p[a]+1e-9))-H}}
if(typeof module!=='undefined')module.exports={W,H,HZ,STEP,F,HID,N,ROOMS,SPAWN,body,move,see,Net,Judge,pick,worker,lessons,workers,near,turn,hit,DX,DY,PRESS,REACH,dir};
