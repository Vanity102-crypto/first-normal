// A fair player: one lamp, a hand that moves at human speed, and a new decision only a few times a second.
window.makeBot=function(i,o={}){const G=__oh;G.stop();G.begin(i);const slow=o.slow||1,sp=(o.hand||1500)/60;let tx=0,ty=0,ax=0,ay=0,think=0,whip=0,cur=null,wob=o.wob||0;const st={t:0};
 const cell=40;
 const route=(b,gx,gy,S)=>{const[W,H]=G.size(),nx=Math.ceil(W/cell),ny=Math.ceil(H/cell),block=(x,y)=>{for(const r of S.rocks)if(Math.hypot(x-r.x,y-r.y)<r.r+(b.r||12)+24)return 9e9;if(Math.hypot(x-S.L.x,y-S.L.y)<96)return 9e9;let c=1;for(const m of S.things)if(m.hide<=0){const d=Math.hypot(x-m.x,y-m.y);if(d<170)c+=(170-d)/14}return c};
  const D=new Float64Array(nx*ny).fill(1e18),s=Math.min(ny-1,gy/cell|0)*nx+Math.min(nx-1,gx/cell|0);D[s]=0;const q=[[0,s]];while(q.length){let m=0;for(let k=1;k<q.length;k++)if(q[k][0]<q[m][0])m=k;const[d,c]=q.splice(m,1)[0];if(d>D[c])continue;const x=c%nx,y=c/nx|0;for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=nx||Y>=ny)continue;const k=block((X+.5)*cell,(Y+.5)*cell);const nd=d+Math.hypot(dx,dy)*Math.min(k,60);if(nd<D[Y*nx+X]){D[Y*nx+X]=nd;q.push([nd,Y*nx+X])}}}
  let x=Math.max(0,Math.min(nx-1,b.x/cell|0)),y=Math.max(0,Math.min(ny-1,b.y/cell|0));for(let n=0;n<3;n++){let bd=D[y*nx+x],bx=x,by=y;for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=nx||Y>=ny)continue;if(D[Y*nx+X]<bd){bd=D[Y*nx+X];bx=X;by=Y}}x=bx;y=by}
  if(Math.hypot(b.x-gx,b.y-gy)<120)return[gx,gy,D[y*nx+x]];return[(x+.5)*cell,(y+.5)*cell,D[y*nx+x]]};
 return n=>{for(let k=0;k<n&&G.mode==='play';k++){const S=G.S;st.t+=1/60;think-=1/60;
   if(think<=0){think=.18*slow;let best=null,bs=-1e9;const danger=b=>{if(!b.a&&b.a!==0)return 0;let m=9;for(const r of S.rocks)for(let t=0;t<5;t+=.5)if(Math.hypot(b.x+Math.cos(b.a)*b.s*t-r.x,b.y+Math.sin(b.a)*b.s*t-r.y)<r.r+b.r+12){m=Math.min(m,t);break}return m<9?(9-m)*70:0};
    const list=[...S.boats.map(b=>({b,v:danger(b)+b.pp*18-Math.hypot(b.x-S.H.x,b.y-S.H.y)*.45+(b===cur?150:0)})),...S.swim.map(b=>({b,v:(28-b.l)*14-Math.hypot(b.x-S.H.x,b.y-S.H.y)*.5+(b===cur?120:0)}))];
    for(const m of S.things)if(m.belly&&m.hide<=0&&S.rocks.length)list.push({b:m,v:60+m.belly*30-S.boats.length*60,rock:1});
    if(S.moon&&!S.moon.up)list.push({b:S.moon,v:-160+(S.moon===cur?120:0),moon:1});
    for(const q of list)if(q.v>bs){bs=q.v;best=q}
    cur=best&&best.b;if(best){if(best.rock){const r=S.rocks.reduce((a,r)=>Math.hypot(r.x-cur.x,r.y-cur.y)<Math.hypot(a.x-cur.x,a.y-cur.y)?r:a);tx=r.x;ty=r.y}else if(best.moon){const d=Math.hypot(S.sky.x-cur.x,S.sky.y-cur.y)||1,u=Math.min(d,85);tx=cur.x+(S.sky.x-cur.x)/d*u;ty=cur.y+(S.sky.y-cur.y)/d*u}else[tx,ty]=route(cur,S.H.x,S.H.y,S)}
    tx+=(Math.random()-.5)*wob;ty+=(Math.random()-.5)*wob;
    if(S.moths.filter(m=>m.on).length>=3&&whip<=0)whip=.7}
   if(whip>0){whip-=1/60;if(whip>.35){const[W,H]=G.size();ax+=(ax>W/2?-1:1)*2600/60}else{const d=Math.hypot(tx-ax,ty-ay)||1,u=Math.min(d,2600/60);ax+=(tx-ax)/d*u;ay+=(ty-ay)/d*u}}
   else{const d=Math.hypot(tx-ax,ty-ay)||1,u=Math.min(d,sp);ax+=(tx-ax)/d*u;ay+=(ty-ay)/d*u}
   G.aim(ax,ay);G.squeeze(false);G.step(1/60)}
  const S=G.S;return{mode:G.mode,won:S.won,home:S.home,need:S.need,total:S.total,lost:S.lost,sunk:S.sunk||0,chain:S.bestChain,t:Math.round(S.t)}}};
