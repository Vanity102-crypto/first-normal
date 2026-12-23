/* Draws real Fractal maps on a canvas for the website: the live one at the top, and the still scenes. */
globalThis.Poster=(()=>{
"use strict";
const F=globalThis.Fractal,{TER,mix,lum,hex}=F,rgb=c=>`rgb(${c})`,LIME='#c6ff3d',INK='#0f0d0a',BONE='#fff6e2',RED='#e3201b';
const land=(seed,{stage=1,mode='run',tall=false,biome='',scale=1}={})=>{const r=F.stageRules(mode,stage);r.spacing=r.spacing.map(v=>v*scale);const m=F.stageMap(mode,seed,stage,false,r);if(biome)m.biome=F.BIOMES.find(b=>b.id===biome);if(tall)F.turn(m);m.rules=r;return F.paint(m)};
const tri=(c,p)=>{c.beginPath();c.moveTo(p[0][0],p[0][1]);c.lineTo(p[1][0],p[1][1]);c.lineTo(p[2][0],p[2][1]);c.closePath()};
const pts=(m,i)=>m.T[i].v.map(v=>m.P[v]);
function hatch(c,color,step,ang,w){const k=document.createElement('canvas'),s=48;k.width=k.height=s;const x=k.getContext('2d');x.strokeStyle=color;x.lineWidth=w;x.beginPath();for(let d=-s;d<s*2;d+=step){x.moveTo(d,0);x.lineTo(d+(ang>0?s:-s),s)}x.stroke();return c.createPattern(k,'repeat')}
function terrain(c,m){
  const bc=m.biome.c.map(hex),sea=hatch(c,'rgba(169,203,198,.13)',8,-1,1.2),dk=hatch(c,'rgba(15,13,10,.28)',8,1,1.2),lt=hatch(c,'rgba(255,246,226,.15)',8,1,1.2);
  m.T.forEach((t,i)=>{const p=pts(m,i);tri(c,p);c.fillStyle=c.strokeStyle=rgb(t.col);c.lineWidth=.8;c.fill();c.stroke();
    const h=t.type==='deep'||t.type==='lake'?sea:t.type==='mount'||t.type==='peak'?(lum(t.col)<110?lt:dk):null;if(h){tri(c,p);c.fillStyle=h;c.fill()}});
  c.lineCap='round';for(const e of m.edges){const A=m.T[e.a],B=m.T[e.b];if(A.type===B.type)continue;c.strokeStyle='rgba(15,13,10,.26)';c.lineWidth=1;c.beginPath();c.moveTo(...m.P[e.u]);c.lineTo(...m.P[e.w]);c.stroke()}
  c.strokeStyle=rgb(mix(bc[1],[96,168,196],.6));for(const r of m.rivers)for(let k=1;k<r.length;k++){c.lineWidth=1.4+3.2*k/r.length;c.beginPath();c.moveTo(...m.P[r[k-1]]);c.lineTo(...m.P[r[k]]);c.stroke()}
}
const wedge=(c,x,y,r,flip=1)=>{c.beginPath();c.moveTo(x-r*.87,y+r*.5*flip);c.lineTo(x,y-r*flip);c.lineTo(x+r*.87,y+r*.5*flip);c.closePath()};
function town(c,m,i,st,pulse=0){const t=m.T[i],x=t.cx,y=t.cy+2,col=st==='held'?LIME:st==='taken'?RED:BONE;c.lineJoin='round';
  if(st==='open'&&pulse){c.globalAlpha=.8*(1-pulse);c.strokeStyle=BONE;c.lineWidth=2;wedge(c,x,y,13*(1+1.3*pulse));c.stroke();c.globalAlpha=1}
  wedge(c,x,y,13);c.fillStyle='rgba(15,13,10,.6)';c.fill();c.strokeStyle=col;c.lineWidth=2.8;c.stroke();wedge(c,x,y+1.5,5.5);c.fillStyle=col;c.fill()}
function spiral(c,m){const t=m.T[m.capital];for(const[w,col]of[[5.5,INK],[2.4,LIME]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let k=0;k<=60;k++){const a=k/60*Math.PI*4.2,r=1+a*.8;c.lineTo(t.cx+Math.cos(a)*r,t.cy+Math.sin(a)*r)}c.stroke()}}
function realm(c,m,own,{warn=new Map(),grow=null}={}){
  for(const i of own){const g=grow?.get(i)??1,t=m.T[i];tri(c,pts(m,i).map(p=>[t.cx+(p[0]-t.cx)*g,t.cy+(p[1]-t.cy)*g]));const w=warn.get(i);c.fillStyle=w?['','rgba(255,179,71,.45)','rgba(255,106,43,.55)','rgba(227,32,27,.72)'][w]:`rgba(198,255,61,${(.28+.5*(1-g)).toFixed(2)})`;c.fill()}
  const b=m.edges.filter(e=>own.has(e.a)!==own.has(e.b));for(const[w,col]of[[5.5,'rgba(11,10,8,.55)'],[2.6,LIME]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const e of b){c.moveTo(...m.P[e.u]);c.lineTo(...m.P[e.w])}c.stroke()}
}
const walk=(m,i)=>!m.T[i].out&&TER[m.T[i].type].walk&&m.steps[i]>=0,cost=(m,i)=>TER[m.T[i].type].cost||1;
function pips(c,m,own){c.lineJoin='round';m.T.forEach((t,i)=>{if(own.has(i)||!walk(m,i)||!t.nb.some(k=>own.has(k)))return;const n=cost(m,i),y=t.cy+(m.towns.includes(i)?17:0);for(let k=0;k<n;k++){const x=t.cx+(k-(n-1)/2)*11;c.beginPath();c.moveTo(x-4.8,y+4);c.lineTo(x,y-4.6);c.lineTo(x+4.8,y+4);c.closePath();c.fillStyle=BONE;c.strokeStyle=INK;c.lineWidth=1.8;c.stroke();c.fill()}})}
// cheapest path from what you hold to the nearest town you don't
function route(m,own){
  const d=new Map(),pv=new Map(),q=[...own],done=new Set();own.forEach(i=>d.set(i,0));
  while(q.length){let b=0;for(let k=1;k<q.length;k++)if(d.get(q[k])<d.get(q[b]))b=k;const j=q.splice(b,1)[0];if(done.has(j))continue;done.add(j);
    if(m.towns.includes(j)&&!own.has(j)){const p=[];let c=j;while(!own.has(c)){p.unshift(c);c=pv.get(c)}return p}
    for(const k of m.T[j].nb)if(walk(m,k)&&!own.has(k)){const n=d.get(j)+cost(m,k);if(!d.has(k)||n<d.get(k)){d.set(k,n);pv.set(k,j);q.push(k)}}}
  return[];
}
function raider(c,x,y,s=1){c.lineJoin='round';wedge(c,x,y,13*s,-1);c.fillStyle=RED;c.strokeStyle=INK;c.lineWidth=2.6;c.stroke();c.fill();wedge(c,x,y-1.5*s,5*s,-1);c.fillStyle=INK;c.fill()}
const split=(t,n)=>{let a=[t];for(let k=0;k<n;k++)a=a.flatMap(([p,q,r])=>{const h=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2],x=h(p,q),y=h(q,r),z=h(r,p);return[[p,x,z],[x,q,y],[z,y,r],[x,y,z]]});return a};
function shards(c,m,i,t,depth=1,col='227,32,27'){const T=m.T[i];split(pts(m,i),depth).forEach((s,k)=>{const x=(s[0][0]+s[1][0]+s[2][0])/3,y=(s[0][1]+s[1][1]+s[2][1])/3,dx=x-T.cx,dy=y-T.cy,l=Math.hypot(dx,dy)||1,a=(((k*37)%70)-35)/57*t,z=1-.45*t,mx=x+dx/l*34*t,my=y+dy/l*34*t+46*t*t,ca=Math.cos(a)*z,sa=Math.sin(a)*z;
  tri(c,s.map(([u,v])=>[mx+(u-x)*ca-(v-y)*sa,my+(u-x)*sa+(v-y)*ca]));c.fillStyle=`rgba(${col},${(.85*(1-t)).toFixed(2)})`;c.fill()})}
function prism(c,m,i,h,col){const p=pts(m,i),t=m.T[i];tri(c,p);c.fillStyle='#07060a';c.fill();c.strokeStyle='rgba(198,255,61,.4)';c.lineWidth=1.4;c.stroke();
  for(const[a,b]of[[0,1],[1,2],[2,0]]){const u=p[a],v=p[b];let nx=v[1]-u[1],ny=u[0]-v[0];if((t.cx-u[0])*nx+(t.cy-u[1])*ny>0){nx=-nx;ny=-ny}if(ny<=0)continue;c.beginPath();c.moveTo(...u);c.lineTo(...v);c.lineTo(v[0],v[1]-h);c.lineTo(u[0],u[1]-h);c.closePath();c.fillStyle=rgb(mix(col,[6,5,4],nx>0?.45:.65));c.fill()}
  tri(c,p.map(q=>[q[0],q[1]-h]));c.fillStyle=rgb(col);c.fill();c.strokeStyle='rgba(255,246,226,.5)';c.lineWidth=1.2;c.stroke()}
// size a canvas to its box and set it so that `view` [x,y,w,h] of the map covers it
function fit(cv,m,view){const r=cv.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.round(r.width*q)),h=Math.max(1,Math.round(r.height*q));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const[x,y,vw,vh]=view||[0,0,m.w,m.h],s=Math.max(w/vw,h/vh),c=cv.getContext('2d');c.setTransform(s,0,0,s,w/2-(x+vw/2)*s,h/2-(y+vh/2)*s);return c}
return{land,terrain,town,spiral,realm,pips,route,raider,shards,prism,fit,walk,cost,pts,tri,mix,rgb};
})();
