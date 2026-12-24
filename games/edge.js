/* first normal: one moving edge per game.
   <canvas class="edge" data-e="terminus" data-a="#top" data-b="#bottom"> draws the seam between two sections.
   Each painter gets c, size, clock t (seconds), scroll p (0 to 1), and the two colours. a is null when it is used as a cover. */
(()=>{'use strict';
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2,{sin,cos,floor,ceil,max,min,abs,PI}=Math;
const H=(x,y=0,s=0)=>{let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,2246822519);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const N=(x,s=0)=>{const i=floor(x),f=x-i,u=f*f*(3-2*f);return H(i,0,s)*(1-u)+H(i+1,0,s)*u};
const under=(c,w,h,f,b,st=4)=>{c.fillStyle=b;c.beginPath();c.moveTo(0,h+2);for(let x=0;x<=w+st;x+=st)c.lineTo(x,f(x));c.lineTo(w+st,h+2);c.fill()};
const E={
/* metro lines crossing over each other, with a train running the seam */
terminus(c,w,h,t,p,a,b){const L=['#d8432b','#3a66b0','#7d4591','#e0a32e'],g=h*.17,base=h*.27,seg=max(150,w/7);
  const y=(x,k)=>{const o=(k*1.7+.3)*seg,q=(x+o)/seg,i=floor(q),f=q-i,l=n=>floor(H(n,k,7)*3)-1,A=l(i),B=l(i+1),r=g*abs(A-B)/seg,s=.5-r/2,u=r?min(1,max(0,(f-s)/r)):0;return base+k*g*.95+(A+(B-A)*u)*g*.62};
  under(c,w,h,x=>y(x,3)+0,b,3);c.lineWidth=max(6,h*.085);c.lineJoin='round';c.lineCap='butt';
  for(let k=3;k>=0;k--){c.strokeStyle=L[k];c.beginPath();for(let x=-4;x<=w+6;x+=3)c.lineTo(x,y(x,k));c.stroke()}
  for(let k=0;k<4;k++)for(let i=0;i<w/seg+1;i++){if(H(i,k,3)<.42)continue;const x=i*seg-(k*1.7+.3)*seg%seg+seg*.02;c.beginPath();c.arc(x,y(x,k),h*.062,0,TAU);c.fillStyle='#fff';c.fill();c.lineWidth=max(3,h*.03);c.strokeStyle='#15120f';c.stroke()}
  const k=1,X=((t*46+p*w*.9)%(w+260))-130;c.lineWidth=max(12,h*.13);c.lineCap='round';for(let n=0;n<3;n++){c.strokeStyle='#15120f';c.beginPath();for(let x=X-n*h*.66;x<=X-n*h*.66+h*.4;x+=4)c.lineTo(x,y(x,k));c.stroke();c.fillStyle='#ffd97a';for(let q=0;q<3;q++){const x=X-n*h*.66+h*.05+q*h*.15;c.fillRect(x-h*.03,y(x,k)-h*.045,h*.065,h*.06)}}},
/* mud brick going up in steps */
'old-blood'(c,w,h,t,p,a,b){const u=max(18,h*.2),r=5,n=ceil(w/u)+1;for(let i=0;i<n;i++){const z=abs(((i+3)%14)-7)/7,full=floor((1-z)*4.2)+1,k=min(full,floor(full*min(1,.45+p*1.6)+.6));for(let j=0;j<k;j++){const y=h-(j+1)*u*.94,x=i*u-(j%2)*u*.5;c.fillStyle=b;c.fillRect(x-.5,y-.5,u+1,u+1);c.fillStyle=j===k-1?'#e8b27c':H(i,j,2)<.3?'#c06a3a':'#0000';if(c.fillStyle!=='#00000000')c.fillRect(x+2,y+2,u-4,j===k-1?u*.2:u-4)}}c.fillStyle=b;c.fillRect(0,h-u*.55,w,u)},
/* tape tracking */
'static-shift'(c,w,h,t,p,a,b){const T=floor(t*9),s=4;for(let y=0;y<h;y+=s){const q=y/h;let x=-H(y,T,1)*60;while(x<w){const l=8+H(x|0,y,T)*(40+120*q);if(H(x|0,y,T+5)<q*1.15-.08){c.fillStyle=b;c.fillRect(x,y,l,s)}else if(H(x|0,y,T+9)<.05+.1*sin(q*PI)){c.fillStyle='#ffa51f';c.fillRect(x,y,l*.4,s-1)}x+=l}}const Y=((t*22)%(h+30))-15;c.fillStyle='#ffc87340';c.fillRect(0,Y,w,9)},
/* two sides, red and blue, trading blows */
flyting(c,w,h,t,p,a,b){const u=max(46,h*.62),n=ceil(w/u)+3;c.fillStyle=b;c.fillRect(0,h*.8,w,h);for(let i=-1;i<n;i++){const k=.34+.4*H(i,3)+.14*sin(t*1.1+i*1.9)+(i%2?.12:-.12)*sin(p*7),y=h*(1-k)-h*.12;c.fillStyle=i%2?'#1f4a60':'#a3271f';c.beginPath();c.moveTo(i*u,h*.84);c.lineTo(i*u+h*.24,y);c.lineTo(i*u+u*.5+h*.24,y+h*.17);c.lineTo(i*u+u+h*.24,y);c.lineTo(i*u+u,h*.84);c.fill();c.lineWidth=3;c.strokeStyle='#1b120d';c.stroke()}c.fillStyle=b;c.fillRect(0,h*.84,w,h);c.fillStyle='#1b120d';c.fillRect(0,h*.82,w,4)},
/* a coastline painted one square at a time */
'cartographers-table'(c,w,h,t,p,a,b){const u=12,W=ceil(w/u),R=ceil(h/u),q=min(1,p*1.7);for(let x=0;x<W;x++){const s=(1-(N(x*.12,4)*.62+N(x*.4,5)*.25+.04))*R*(1.15-q*.35);for(let y=0;y<R;y++){const d=y-s;let f=null;if(d>2.2)f=b;else if(d>.9)f='#6fa05a';else if(d>0)f='#f0d58c';else if(d>-2.4&&H(x,y,floor(t*1.5+H(x,y)*4))<.2)f='#7fc0c4';if(f){c.fillStyle=f;c.fillRect(x*u,y*u,u+.5,u+.5)}}}const X=floor((t*3)%W);c.fillStyle='#c8412e';c.fillRect(X*u,floor((1-(N(X*.12,4)*.62+N(X*.4,5)*.25+.04))*R*(1.15-q*.35))*u,u,u)},
/* counties turning over */
'the-draw'(c,w,h,t,p,a,b){const u=max(16,h/6),C=['#0e6a66','#48a39a','#a8d8ce','#f2ebd6','#e0c07c','#bd7e2c','#8a4a0c'];for(let y=0;y<h/u;y++)for(let x=0;x<w/u;x++){const q=(y+.5)*u/h,r=H(x,y,floor(t*.35+H(x,y,8)))*1.1-.55,k=q+r*sin(min(1,max(0,q))*PI);if(k<.16)continue;c.fillStyle=k>.86?b:C[floor(H(x,y,floor(t*.35+H(x,y,8))+3)*7)];c.fillRect(x*u,y*u,u-(k>.86?-.6:1.5),u-(k>.86?-.6:1.5))}c.fillStyle=b;c.fillRect(0,h-u*.4,w,u)},
/* the long road, walked as you scroll */
novares(c,w,h,t,p,a,b){const f=x=>h*(.6+.2*sin(x*.006+1)+.09*sin(x*.017)),X=w*min(1,max(0,p*1.35-.12));under(c,w,h,f,b);c.lineCap='round';c.lineWidth=3;c.strokeStyle='#7c2a20';c.setLineDash([1,11]);c.beginPath();for(let x=0;x<=w;x+=6)c.lineTo(x,f(x)-9);c.stroke();c.setLineDash([]);c.lineWidth=4.5;c.beginPath();for(let x=0;x<=X;x+=5)c.lineTo(x,f(x)-9+sin(x*.4)*.8);c.stroke();
  const m=(x,g)=>{c.save();c.translate(x,f(x)-9);g();c.restore()};[.18,.42,.66,.87].forEach((k,i)=>{c.lineWidth=2.6;c.globalAlpha=X>w*k?1:.35;m(w*k,()=>{c.beginPath();if(i%2){c.moveTo(0,0);c.lineTo(0,-h*.3);c.moveTo(-h*.14,-h*.24);c.lineTo(h*.12,-h*.24);c.lineTo(h*.18,-h*.18);c.lineTo(h*.12,-h*.12);c.lineTo(-h*.14,-h*.12)}else{c.moveTo(-h*.15,0);c.lineTo(-h*.15,-h*.2);c.lineTo(0,-h*.33);c.lineTo(h*.15,-h*.2);c.lineTo(h*.15,0)}c.stroke()})});c.globalAlpha=1;
  m(X,()=>{c.lineWidth=3.4;c.beginPath();for(let i=0;i<=70;i++){const r=h*.02+i/70*h*.13,q=i/70*15+X*.02;c.lineTo(cos(q)*r,-h*.17+sin(q)*r)}c.stroke()})},
/* printed dots swelling into the next page */
'dept-of-buttons'(c,w,h,t,p,a,b){const u=max(15,h/6.5);c.fillStyle=b;c.beginPath();for(let y=-1;y<h/u*2+2;y++)for(let x=-1;x<w/u+2;x++){const X=x*u+(y%2?u/2:0),Y=y*u/2,q=Y/h,r=u*.62*max(0,q*1.22-.12+.09*sin(X*.012+t*1.4)+(p-.5)*.18);c.moveTo(X+r,Y);c.arc(X,Y,r,0,TAU)}c.fill()},
/* a pixel skyline, and the sun getting pushed uphill */
kemetropolis(c,w,h,t,p,a,b){const u=max(4,floor(h/22)),W=ceil(w/u),g=(x,y,l,k,f)=>{c.fillStyle=f;c.fillRect(x*u,h-(y+k)*u,l*u+.5,k*u+.5)};
  for(let x=0,i=0;x<W;i++){const l=5+floor(H(i,1)*7),k=5+floor(H(i,2)*9);if(H(i,9)<.24){for(let r=0;r<l+3;r++)g(x+r*.5|0,r,max(1,l+3-r),1,b);x+=l+3;continue}g(x,0,l,k,b);if(H(i,4)<.4)g(x+(l>>1),k,1,3,b);for(let a1=1;a1<l-1;a1+=2)for(let y=2;y<k-1;y+=3)if(H(i*31+a1,y,floor(t*.4+H(i,a1,y)))<.5)g(x+a1,y,1,1,H(i,5)<.5?'#ffce4a':'#35e6e0');x+=l+1}
  const X=floor(W*(.08+.8*min(1,max(0,p)))),Y=3+floor(X/W*8),r=4;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+2)g(X+x,Y+r+y,1,1,y<-1?'#f39a27':'#ffce4a');g(X-9,Y,4,4,'#7fbf2a');g(X-6,Y+3,2,1,'#fff');g(X-5,Y+3,1,1,'#120c22');g(X-9+(floor(t*4)%2),Y-1,1,1,'#4c7a18');g(0,0,W,1,b)},
/* felt cut with pinking shears, then sewn down */
'flop-trot'(c,w,h,t,p,a,b){const z=max(13,h*.13),f=x=>h*(.33+.13*sin(x*.0042+.6+p*.9)+.05*sin(x*.011)),zig=(o,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h+2);for(let i=0,x=-z;x<=w+z;x+=z/2,i++)c.lineTo(x,f(x+o)+o*.16+(i%2?z*.55:0));c.lineTo(w+z,h+2);c.fill()};zig(-160,'#d62f36');c.save();c.translate(0,h*.2);zig(0,b);c.restore();c.setLineDash([13,9]);c.lineDashOffset=-p*150;c.lineWidth=3;c.lineCap='round';c.strokeStyle='#25202e';c.globalAlpha=.75;c.beginPath();for(let x=0;x<=w+8;x+=8)c.lineTo(x,f(x)+h*.2+z*1.25);c.stroke();c.setLineDash([])},
/* three dunes sliding at different speeds, and the drop */
stillfall(c,w,h,t,p,a,b){const L=[['#ffc36b',.24,.0046,.5],['#d9572f',.42,.0061,1.1],['#8a2f3f',.6,.0078,1.9]],y=(x,l)=>h*(l[1]+.17*sin(x*l[2]+p*l[3]*2.4+l[3]*3+t*.03*l[3])+.05*sin(x*l[2]*2.7+l[3]));L.forEach(l=>under(c,w,h,x=>y(x,l),l[0],6));under(c,w,h,x=>h*(.84+.08*sin(x*.0055+p*5)),b,6);const X=((t*70+p*w)%(w+80))-40,q=y(X,L[1]),d=y(X+8,L[1])-q,s=h*.1;c.save();c.translate(X,q-s*.8);c.rotate(Math.atan2(d,8)+PI/2);c.fillStyle='#eaf6f2';c.beginPath();c.moveTo(0,-s*1.5);c.bezierCurveTo(s*.9,-s*.1,s*.8,s*.8,0,s*.8);c.bezierCurveTo(-s*.8,s*.8,-s*.9,-s*.1,0,-s*1.5);c.fill();c.restore()},
/* the timer itself: a row of pendulums drifting apart and falling back in line */
spiral(c,w,h,t,p,a,b){const n=max(15,floor(w/46)),s=w/n,r=min(s*.27,h*.1),m=h*.52,f=t*.35+p*9;c.fillStyle=b;c.fillRect(0,m,w,h);for(const half of[0,1]){c.save();c.beginPath();half?c.rect(0,m,w,h):c.rect(0,0,w,m);c.clip();for(let i=0;i<n;i++){c.fillStyle=i===n-2?'#a8361c':half?(a||'#0000'):b;c.beginPath();c.arc((i+.5)*s,m+sin(f*(1+i*.055)+i*.12)*h*.34,r,0,TAU);c.fill()}c.restore()}},
/* it keeps rising */
waterlogged(c,w,h,t,p,a,b){[['#edebe2',.3,1.1],['#c9553e',.44,-.8],[b,.6,.6]].forEach(([k,y,v],i)=>under(c,w,h,x=>h*(y-(p-.5)*.22+.075*sin(x*.011+t*v+i*2)+.04*sin(x*.027-t*v*1.3)),k,6))},
/* seats filling up */
school(c,w,h,t,p,a,b){const u=max(20,h/5);for(let y=0;y<h/u+1;y++)for(let x=-1;x<w/u+1;x++){const q=(y+.6)/(h/u),s=u*min(1.04,max(0,q*1.05+(p-.5)*.35+.13*sin(x*.8+t*.7+y)));c.fillStyle=y===2&&x===floor(w/u*.62)?'#b8321f':b;c.fillRect(x*u+(u-s)/2,y*u+(u-s)/2,s,s)}},
/* torn paper, one layer of the Earth under another */
'extinction-run'(c,w,h,t,p,a,b){const L=[['#46a85a',.2,1],['#f2b705',.4,2],['#e8502b',.58,3],[b,.76,4]];for(const[k,y,s]of L){const f=x=>h*(y+.12*N(x*.012+p*s*.5,s)-.04+.05*N(x*.09,s+9)+.025*H(x/5|0,s));under(c,w,h,x=>f(x)-5,'#fffdf6',5);under(c,w,h,x=>f(x+3)+2+3*H(x/5|0,s,2),k,5);if(k!==b){c.strokeStyle='#0002';c.lineWidth=3;c.beginPath();for(let x=-20;x<w;x+=13){const v=f(x)+10+H(x|0,s)*6;c.moveTo(x,v+h*.12);c.lineTo(x+9,v)}c.stroke()}}},
/* triangles, from the game that started this */
fractal(c,w,h,t,p,a,b){const s=max(34,h*.62),k=ceil(w/s)+2,P=(i,r)=>[(i-.5+(r%2?.5:0))*s+(H(i,r,1)-.5)*s*.45,r===0?0:r===3?h:h*(r/3)+(H(i,r,2)-.5)*h*.24],M=['#cd7d4b','#8fbf22','#4c672f','#dcdfd9','#ff4b2e','#b8a0cc'];const T=(A,B,C,q,i)=>{const o=H(i,q*10|0,floor(t*.5+H(i,q*10|0)*3)),e=q+(p-.5)*.5;const f=o<1-e*1.25?null:o>1.18-e?b:M[floor(H(i,q*10|0,5)*6)];if(!f)return;c.fillStyle=c.strokeStyle=f;c.lineWidth=.8;c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...C);c.closePath();c.fill();c.stroke()};for(let r=0;r<3;r++)for(let i=-1;i<k;i++){const A=P(i,r),B=P(i+1,r),C=P(i,r+1),D=P(i+1,r+1);r%2?(T(A,B,D,(r+.35)/3,i*2),T(A,C,D,(r+.7)/3,i*2+1)):(T(A,B,C,(r+.35)/3,i*2),T(B,C,D,(r+.7)/3,i*2+1))}c.fillStyle=b;c.fillRect(0,h-2,w,3)},
/* one line, coming back again and again, a little thicker each time */
'one-line-world'(c,w,h,t,p,a,b){const n=17;c.strokeStyle=b;c.lineJoin='round';for(let i=0;i<n;i++){const q=(i+1)/n,y0=q*h;for(let x=0;x<w;x+=14){const y=v=>y0+(sin(v*.006+i*.21+t*.35)*9+sin(v*.0023-t*.2+p*3)*14)*(1-q*.8),m=.5+.5*sin(x*.0045+i*.3+p*2+t*.15);c.lineWidth=.8+q*q*(h/n)*1.25*(.45+.75*m)+(q>.9?h/n:0);c.beginPath();c.moveTo(x-1,y(x-1));c.lineTo(x+15,y(x+15));c.stroke()}}c.fillStyle=b;c.fillRect(0,h*.97,w,h)},
/* a queue of thumbs. One of them is out of step */
'model-citizen'(c,w,h,t,p,a,b){const g=h/2.6,o='#2a1630',odd=floor(w/g*.63);c.lineJoin=c.lineCap='round';for(let r=0;r<2;r++)for(let i=-1;i<w/g+1;i++){const me=r&&i===odd,x=i*g+(r?g/2:0)+((me?0:t*7*(r?1:-1))%g),k=me?t*5.500:t*3.200+(r?0:1.500),y=h*(r?.52:.24)-abs(sin(k))*h*.05-(me?h*.09:0),q=g*.36;c.save();c.translate(x,y);c.rotate(sin(k)*(me?.16:.06));const B=new Path2D();B.moveTo(-q,h);B.lineTo(-q*.94,q);B.bezierCurveTo(-q,-q*.35,q,-q*.35,q*.94,q);B.lineTo(q,h);B.closePath();c.fillStyle='#fff4df';c.fill(B);c.save();c.clip(B);c.fillStyle='#2b3fd6';c.beginPath();c.ellipse(0,q*.08,q*1.300,q*.5,0,0,PI*2);c.fill();c.restore();c.lineWidth=max(2,h*.026);c.strokeStyle=o;c.stroke(B);c.fillStyle=o;for(const e of[-1,1]){c.beginPath();c.arc(e*q*.32+(me?q*.2:0),q*1.250,q*.13,0,PI*2);c.fill()}c.beginPath();c.moveTo(-q*.22+(me?q*.2:0),q*1.750);c.lineTo(q*.22+(me?q*.2:0),q*1.750);c.stroke();c.restore()}c.fillStyle=b;c.fillRect(0,h*.86,w,h)},
/* the shop and the archive: the pixels of the first normal mark */
house(c,w,h,t,p,a,b){const u=max(8,h/10);for(let y=0;y<10;y++)for(let x=0;x<w/u;x++)if(y>8||y-10*(N(x*.16,3)*.75+H(x,y>>1,floor(t*.4+H(x,y)*2))*.32)>-1.6){c.fillStyle=b;c.fillRect(x*u,y*u,u+.6,u+.6)}}
};
const D=min(1.5,devicePixelRatio||1);
function paint(cv,name,a,b,t,p){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const W=ceil(w*D),K=ceil(h*D);if(cv.width!==W||cv.height!==K){cv.width=W;cv.height=K}const c=cv.getContext('2d');c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,w,h);if(a){c.fillStyle=a;c.fillRect(0,0,w,h)}c.save();(E[name]||E.house)(c,w,h,t,p,a,b);c.restore()}
const live=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>{e.isIntersecting?live.add(e.target):live.delete(e.target);kick()}),{rootMargin:'60px'});
let run=0,last=0;const pos=e=>{const r=e.getBoundingClientRect();return max(0,min(1,1-(r.top+r.height/2)/innerHeight))};
/* '@' means whatever colour the page itself is, for pages that follow dark mode */
const val=v=>v==='@'?getComputedStyle(document.body).backgroundColor:v,draw=(e,t)=>paint(e,e.dataset.e,val(e.dataset.a),val(e.dataset.b),t,pos(e));
function tick(n){if(!live.size||document.hidden){run=0;return}run=requestAnimationFrame(tick);if(n-last<32)return;last=n;live.forEach(e=>draw(e,n/1000))}
function kick(){if(RM){live.forEach(e=>draw(e,2));return}if(!run)run=requestAnimationFrame(tick)}
const scan=(r=document)=>r.querySelectorAll('canvas.edge').forEach(e=>{if(e.dataset.on)return;e.dataset.on=1;e.setAttribute('aria-hidden','true');draw(e,2);io.observe(e)});
addEventListener('resize',()=>document.querySelectorAll('canvas.edge').forEach(e=>draw(e,2)));document.addEventListener('visibilitychange',kick);
/* cover the page in the next game's own edge, then go there */
let cover=null;
function go(href,name,col){if(RM||cover){location.href=href;return}cover=document.createElement('div');cover.style.cssText='position:fixed;inset:0;z-index:99;pointer-events:none;overflow:hidden';const s=document.createElement('div'),cv=document.createElement('canvas'),f=document.createElement('div'),eh=min(150,max(70,innerWidth*.11));s.style.cssText=`position:absolute;left:0;right:0;top:0;height:${innerHeight+eh+4}px;transform:translateY(${innerHeight}px);will-change:transform`;cv.style.cssText=`display:block;width:100%;height:${eh}px`;f.style.cssText=`height:${innerHeight+6}px;margin-top:-1px;background:${col}`;s.append(cv,f);cover.append(s);document.body.append(cover);
  const t0=performance.now(),L=440;let gone=0;const fr=n=>{const q=min(1,(n-t0)/L),e=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;s.style.transform=`translateY(${innerHeight-e*(innerHeight+eh)}px)`;paint(cv,name,null,col,n/1000,e);if(q<1)requestAnimationFrame(fr);else if(!gone){gone=1;location.href=href}};requestAnimationFrame(fr);setTimeout(()=>{if(!gone){gone=1;location.href=href}},900)}
addEventListener('pageshow',e=>{if(e.persisted){cover?.remove();cover=null}});
document.addEventListener('click',e=>{const l=e.target.closest('a[data-go]');if(!l||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();go(l.href,l.dataset.go,l.dataset.c||'#1b1a17')});
window.Edge={scan,go,paint,names:Object.keys(E)};scan();
/* what you opened last, kept only in this browser */
window.Recent={get(){try{return JSON.parse(localStorage.getItem('firstnormal.recent')||'[]')}catch(e){return[]}},add(id){try{localStorage.setItem('firstnormal.recent',JSON.stringify([id,...this.get().filter(x=>x!==id)].slice(0,6)))}catch(e){}}};
})();
