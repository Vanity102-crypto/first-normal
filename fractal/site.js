{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,Po=globalThis.Poster;
document.querySelectorAll('[data-api]').forEach(e=>e.hidden=!globalThis.FRACTAL_API);

/* ---- ridges: triangles between two sections ---- */
function ridge(svg,n){
  const w=svg.clientWidth,h=svg.clientHeight,{from,to}=svg.dataset,mixs=svg.dataset.mix.split(',');let s=n*7919+13;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const step=Math.max(34,h*.72),k=Math.ceil(w/step)+2,row=(y,j)=>Array.from({length:k+1},(_,i)=>[(i-.5+(y===.5?.5:0))*step+(R()-.5)*step*.5,h*(y+(R()-.5)*j)]);
  const A=row(0,0).map(p=>[p[0],0]),M=row(.5,.62),B=row(1,0).map(p=>[p[0],h]);let o=`<rect width="${w}" height="${h}" fill="${from}"/>`;
  const t=(a,b,c,f)=>{const d=[a,b,c].map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L');o+=`<path d="M${d}Z" fill="${f}" stroke="${f}" stroke-width=".8"/>`},pick=()=>mixs[Math.floor(R()*mixs.length)];
  for(let i=0;i<k;i++){t(A[i],A[i+1],M[i],R()<.72?from:pick());if(M[i+1])t(A[i+1],M[i],M[i+1],R()<.4?from:pick());if(M[i+1])t(M[i],M[i+1],B[i+1],R()<.45?to:pick());t(M[i],B[i],B[i+1],R()<.8?to:pick())}
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.innerHTML=o;
}
const ridges=[...document.querySelectorAll('.ridge')];let rw=0;
const drawRidges=()=>{if(innerWidth!==rw){rw=innerWidth;ridges.forEach(ridge)}};drawRidges();

if(Po&&document.getElementById('live')){
/* ---- the live map: claims its way to every town, holds, breaks, next land ---- */
const cv=document.getElementById('live'),SEEDS=['20482740','20480274','20491097','20480685','20483288','20480000'];
let m=null,base=null,own,grow,plan,phase,at=0,n=0,view,seen=true,wait=0;
function next(){
  const tall=cv.clientHeight>cv.clientWidth*.95;m=Po.land(SEEDS[n++%SEEDS.length],{stage:4,tall});
  // look at the band of the map where most of the land and every town sits
  const r=cv.clientWidth/cv.clientHeight,vw=Math.min(m.w,m.h*r),vh=vw/r,ys=[m.capital,...m.towns].map(i=>m.T[i].cy),xs=[m.capital,...m.towns].map(i=>m.T[i].cx),mid=a=>(Math.min(...a)+Math.max(...a))/2;
  view=[Math.min(m.w-vw,Math.max(0,mid(xs)-vw/2)),Math.min(m.h-vh,Math.max(0,mid(ys)-vh/2)),vw,vh];
  Po.fit(cv,m,view);base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;const c=base.getContext('2d');c.setTransform(cv.getContext('2d').getTransform());Po.terrain(c,m);
  own=new Set([m.capital]);grow=new Map();plan=[];phase='claim';at=wait=0;
}
function frame(now){
  const c=cv.getContext('2d'),tr=c.getTransform();c.setTransform(1,0,0,1,0,0);c.drawImage(base,0,0);c.setTransform(tr);
  if(!at)at=now;const e=now-at;
  if(phase==='claim'){
    if(now>wait){wait=now+(plan.length?125:480);if(!plan.length)plan=Po.route(m,own);if(plan.length){const i=plan.shift();own.add(i);grow.set(i,now)}else{phase='held';at=now}}
  }else if(phase==='held'&&e>2600){phase='red';at=now}
  else if(phase==='red'&&e>1500){phase='fall';at=now}
  else if(phase==='fall'&&e>2100){next();requestAnimationFrame(loop);return}
  if(phase==='fall'){const o=m.T[m.capital];for(const i of own){const t=m.T[i],d=Math.min(800,Math.hypot(t.cx-o.cx,t.cy-o.cy)*1.4),k=Math.min(1,Math.max(0,(now-at-d)/1050));if(k<1)Po.shards(c,m,i,k,2)}}
  else{
    const g=new Map([...grow].map(([i,t])=>[i,1-(1-Math.min(1,(now-t)/300))**3])),w=new Map();
    if(phase==='red'){const o=m.T[m.capital],far=[...own].filter(i=>i!==m.capital).sort((a,b)=>Math.hypot(m.T[b].cx-o.cx,m.T[b].cy-o.cy)-Math.hypot(m.T[a].cx-o.cx,m.T[a].cy-o.cy));far.slice(0,Math.ceil(far.length*e/1300)).forEach((i,k)=>w.set(i,k<4?3:k<9?2:1))}
    Po.realm(c,m,own,{grow:g,warn:w});if(phase==='claim')Po.pips(c,m,own);Po.spiral(c,m);
  }
  m.towns.forEach((i,k)=>Po.town(c,m,i,own.has(i)&&phase!=='fall'?'held':'open',((now/1800)+k*.27)%1));
}
let run=false;function loop(now){if(!seen||document.hidden){run=false;return}frame(now);if(!RM)requestAnimationFrame(loop)}
function still(){for(let p;(p=Po.route(m,own)).length;)p.forEach(i=>own.add(i));phase='held';at=performance.now();frame(at)}
function begin(){next();if(RM)still();else if(!run){run=true;requestAnimationFrame(loop)}}
begin();let bw=innerWidth,rt=0;
addEventListener('resize',()=>{if(innerWidth===bw)return;bw=innerWidth;clearTimeout(rt);rt=setTimeout(()=>{drawRidges();next();if(RM)still();scenes(true)},200)});
const wake=()=>{if(seen&&!document.hidden&&!run&&!RM){run=true;at=0;requestAnimationFrame(loop)}};
new IntersectionObserver(x=>{seen=x[0].isIntersecting;wake()}).observe(cv);document.addEventListener('visibilitychange',wake);
cv.addEventListener('click',()=>location.href='play/#'+m.seed.split('-')[0]+'-4');

/* ---- still scenes, each cut from a real map ---- */
const zoom=(m,i,w,cw,ch)=>{const t=m.T[i],h=w*ch/cw;return[Math.min(m.w-w,Math.max(0,t.cx-w/2)),Math.min(m.h-h,Math.max(0,t.cy-h/2)),w,h]};
const S={
  claim(cv){const m=Po.land('20480274'),o=new Set([m.capital]),p=Po.route(m,o);p.slice(0,3).forEach(i=>o.add(i));const c=Po.fit(cv,m,zoom(m,p[1]??m.capital,430,cv.clientWidth,cv.clientHeight));Po.terrain(c,m);Po.realm(c,m,o);Po.pips(c,m,o);Po.spiral(c,m);m.towns.forEach(i=>Po.town(c,m,i,'open',.4))},
  feed(cv){const m=Po.land('20482740',{stage:4}),o=new Set([m.capital]);for(let k=0;k<2;k++)Po.route(m,o).forEach(i=>o.add(i));const c=Po.fit(cv,m,zoom(m,m.capital,560,cv.clientWidth,cv.clientHeight));Po.terrain(c,m);Po.realm(c,m,o);Po.pips(c,m,o);Po.spiral(c,m);m.towns.forEach(i=>Po.town(c,m,i,o.has(i)?'held':'open',.4))},
  race(cv){const m=Po.land('20483288',{stage:4}),p=Po.route(m,new Set([m.raider])),g=p[p.length-1]??m.towns[0],mid=p[p.length>>1]??m.raider,c=Po.fit(cv,m,zoom(m,mid,470,cv.clientWidth,cv.clientHeight));Po.terrain(c,m);c.setLineDash([4,8]);c.lineWidth=3;c.lineCap='round';c.strokeStyle='#e3201b';c.beginPath();[m.raider,...p].forEach(i=>c.lineTo(m.T[i].cx,m.T[i].cy));c.stroke();c.setLineDash([]);m.towns.forEach(i=>Po.town(c,m,i,'open',.4));Po.raider(c,m.T[m.raider].cx,m.T[m.raider].cy,1.3)},
  break(cv){const m=Po.land('20480685',{stage:4}),o=new Set([m.capital]);for(let p;(p=Po.route(m,o)).length;)p.forEach(i=>o.add(i));const a=m.T[m.capital],far=[...o].filter(i=>i!==m.capital).sort((x,y)=>Math.hypot(m.T[y].cx-a.cx,m.T[y].cy-a.cy)-Math.hypot(m.T[x].cx-a.cx,m.T[x].cy-a.cy)),gone=far.slice(0,4),w=new Map();far.slice(4).forEach((i,k)=>{if(k<9)w.set(i,k<3?3:k<6?2:1)});gone.forEach(i=>o.delete(i));
    const c=Po.fit(cv,m,zoom(m,far[4],480,cv.clientWidth,cv.clientHeight));Po.terrain(c,m);Po.realm(c,m,o,{warn:w});Po.spiral(c,m);m.towns.forEach(i=>Po.town(c,m,i,o.has(i)?'held':'open',.4));gone.forEach((i,k)=>Po.shards(c,m,i,.22+k*.1,2))},
  fog(cv){const m=Po.land('20481781',{stage:4}),o=new Set([m.capital]);Po.route(m,o).forEach(i=>o.add(i));const lit=new Set(o);o.forEach(i=>m.T[i].nb.forEach(k=>lit.add(k)));const c=Po.fit(cv,m,zoom(m,m.capital,760,cv.clientWidth,cv.clientHeight));Po.terrain(c,m);Po.realm(c,m,o);Po.pips(c,m,o);Po.spiral(c,m);m.towns.forEach(i=>Po.town(c,m,i,o.has(i)?'held':'open',.4));m.T.forEach((t,i)=>{if(lit.has(i))return;Po.tri(c,Po.pts(m,i));c.fillStyle='#14110f';c.strokeStyle='#332c26';c.lineWidth=1;c.fill();c.stroke()})},
  shift(cv){const m=Po.land('20480000',{stage:3,biome:'mesa'}),c=Po.fit(cv,m,zoom(m,m.capital,720,cv.clientWidth,cv.clientHeight));Po.terrain(c,m);const o=new Set([m.capital]);Po.route(m,o).forEach(i=>o.add(i));Po.realm(c,m,o);Po.spiral(c,m);const up=m.T.map((t,i)=>i).filter(i=>Fractal.TER[m.T[i].type].land&&!m.T[i].out&&!o.has(i)&&!m.towns.includes(i)&&(i*2654435761>>>0)%100<20).sort((a,b)=>m.T[a].cy-m.T[b].cy);up.forEach(i=>Po.prism(c,m,i,14+(i*13)%26,m.T[i].col));m.towns.forEach(i=>Po.town(c,m,i,o.has(i)?'held':'open',.4))}
};
const io=new IntersectionObserver(x=>x.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);paint(e.target)}}),{rootMargin:'500px'});
function paint(cv){if(cv.dataset.scene)S[cv.dataset.scene](cv);else{const m=Po.land(cv.dataset.seed,{stage:1}),c=Po.fit(cv,m);Po.terrain(c,m);Po.spiral(c,m);m.towns.forEach(i=>Po.town(c,m,i,'open'))}}
function scenes(){document.querySelectorAll('canvas[data-scene],canvas[data-seed]').forEach(c=>io.observe(c))}
scenes();
}else addEventListener('resize',drawRidges);
if('serviceWorker'in navigator&&isSecureContext){const here=document.currentScript.src;navigator.serviceWorker.register(new URL('sw.js',here),{scope:new URL('./',here).pathname}).catch(()=>{})}
}
