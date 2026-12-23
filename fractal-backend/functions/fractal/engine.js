/* Fractal engine. The game, the website and the score server all run this same file.
   It makes maps from a seed, colors them, and replays a finished run to check it.
   Plain script: it puts one object, Fractal, on the global scope. No page code in here. */
globalThis.Fractal=(()=>{
"use strict";
/* Math.sin, cos, hypot and ** may differ in the last digit between browsers, which could give two players
   different maps on the same day. Everything that shapes a map uses these instead: only + - * / and sqrt,
   which every browser must compute identically. dsin and dcos take turns (0 to 1), not radians. */
const sq=x=>x*x,cube=x=>x*x*x,hyp=(x,y)=>Math.sqrt(x*x+y*y);
function dsin(t){
  t-=Math.floor(t);let s=1;if(t>=.5){t-=.5;s=-1}if(t>.25)t=.5-t;
  const x=t*6.283185307179586,z=x*x;
  return s*x*(1-z/6*(1-z/20*(1-z/42*(1-z/72*(1-z/110*(1-z/156))))));
}
const dcos=t=>dsin(t+.25);

/* =====================================================================
   CONFIG — every tunable number lives here. Change values, reload.
   ===================================================================== */
const CONFIG={
  size:{w:1000,h:760},

  // Hidden elevation in meters. Each terrain owns a [min,max] band.
  // Tiles of a type are spread evenly across its band by their raw height.
  // share = part of all LAND tiles for land types (should add to 1).
  terrain:{
    deep: {name:'Open sea',  min:-4200,max:-150,land:false,walk:false,cost:null},
    shoal:{name:'Shoals',    min:-150, max:-1,  land:false,walk:true, cost:3},
    low:  {name:'Lowlands',  min:0,    max:450, land:true, walk:true, cost:1,share:.60},
    high: {name:'Highlands', min:450,  max:1600,land:true, walk:true, cost:2,share:.28},
    mount:{name:'Mountains', min:1600, max:3400,land:true, walk:false,cost:null,share:.07},
    peak: {name:'Peaks',     min:3400, max:5200,land:true, walk:false,cost:null,share:.05},
    lake: {name:'Lake',      min:-120, max:-5,  land:false,walk:false,cost:null}   // inland water, sits in low ground
  },

  // Hidden sun, picked per seed. Direction is random; height above the horizon stays in this band.
  // Real daylight with long but readable shadows sits around 20 to 45 degrees.
  sun:{alt:{min:20,max:45}},
  relief:{pxPerMeter:.07,landMax:.32,waterDamp:.35}, // facet lighting
  // Shadows. Each has limits, like the terrain bands.
  // length:   how far any shadow may reach, in px (a cell is about 55 px)
  // darkness: a shaded spot is never lighter than min or darker than max (sky light always fills shadows)
  // reach:    shadows only count blockers at least this many meters above the ground they fall on
  shadow:{pxPerMeter:.085,length:{min:6,max:120},darkness:{min:.12,max:.42},reach:120,softness:.3,grid:2},
  // Natural features. ridge: how strongly mountains line up into ranges (0 = round blobs)
  // lakes / lakeSize / rivers: [min,max] per map. riverMin: shortest river kept, in steps along cell edges
  features:{ridge:.9,lakes:[0,3],lakeSize:[1,4],rivers:[2,6],riverMin:3},
  // Supply: the capital supports base, every town held adds perTown, each tile costs its terrain cost
  // (capital free). Over the limit, the farthest tiles collapse one per collapseEvery ms. Cut-off land falls at once.
  // Stages: each run is 10 maps that get harder. Every rule moves from its start value on stage 1
  // to its end value on the last stage. Bigger spacing = bigger cells = a smaller, faster map.
  stages:{count:10,
    spacing:{start:[80,90],end:[50,58]},
    towns:{start:2,end:6},
    reach:{start:5,end:7},         // most steps from the capital or a town to the next town
    tight:{start:.72,end:1},       // how much of your full supply the cheapest winning web may use (1 = no slack)
    base:{start:14,end:8},
    perTown:{start:7,end:5},
    collapseEvery:{start:3400,end:1700},
    raiderStep:{start:2.4,end:1.1},   // seconds a raider takes per tile (faster every stage)
    // Break: while overstretched, strain builds. At 100% over capacity it fills in breakTime seconds
    // (less over = slower). It drains when you're stable. Full strain and the realm breaks.
    breakTime:{start:9,end:5},
    hardLimit:{start:45,end:90}},   // hardcore: seconds each stage adds to the run's clock (leftover time carries over)
  strain:{recover:6,maxRate:1.5},   // strain never fills faster than breakTime / maxRate seconds, so you always see it coming
  // Raiders: when the first takes a town, a second sets out from that town, this much faster, for the next closest town.
  // If the second one takes a town, the realm is overrun and the stage is lost.
  raid:{secondSpeed:.8},
  // Hardcore modifier: one countdown for the whole run (each stage adds stages.hardLimit), and a short look at the map before fog covers it.
  // Fog lifts from your land and the tiles beside it, and explored ground stays revealed.
  hardcore:{preview:3},
  // Shifting land modifier: every `every` seconds, `pairs` [min,max] pairs of neighboring land tiles swap ground.
  // Towns and the capital never move, water never moves, and a tile you hold never turns into blocked ground.
  // scale: maps in this mode use cells this much smaller, so the map is bigger and more ground moves
  shift:{every:1.8,pairs:[7,13],scale:.78},
  // Daily: a short run built from the date, the same for everyone. Each entry is the run stage whose rules it uses.
  daily:{stages:[2,4,6,8,10]},
  faintOutline:9               // tiles closer than this in color get a faint outline
};

// Biome palettes: deep, shoal, wet lowland, dry lowland, highland, mountain, peak
const BIOMES=[
  {id:'arid',name:'Arid',c:['#22343a','#4a6a64','#b39a5e','#d4ad68','#9a6c40','#6a4a35','#8f5f3f']},
  {id:'temperate',name:'Temperate',c:['#1f3540','#4b7069','#5f7f3e','#a7a35e','#6f6c48','#5e5a52','#ecebe4']},
  {id:'boreal',name:'Boreal',c:['#1a2e33','#3f6158','#2f5a3a','#6f7f45','#4e5a3e','#55524c','#dedcd3']},
  {id:'tundra',name:'Tundra',c:['#1c2b36','#5d7682','#aab3ae','#dcdfd9','#8f979a','#5d646b','#f6f7f4']},
  {id:'volcanic',name:'Volcanic',c:['#18191d','#3a3b40','#4f4c40','#2f2c2a','#3d3431','#231e1c','#c9481f']},
  {id:'mesa',name:'Red mesa',c:['#2b2422','#5a4740','#a8553a','#cd7d4b','#7d3e2a','#4e2a20','#e6c7aa']},
  {id:'amethyst',name:'Amethyst',c:['#1d1830','#3d3460','#7a5f9e','#b8a0cc','#5b4a7a','#3a2f52','#ece0ff']},
  {id:'fungal',name:'Glowcap',c:['#0e1d20','#1f4a47','#2fa38a','#6c8a5a','#3d5f55','#2a3a38','#9be7d1']}
];

// Map shapes: land = share of all tiles that is land, shoal = extra share that is shallow water
const SHAPES=[
  {label:'One land',land:.56,shoal:.07,f:(x,y,N)=>N(x*2.2,y*2.2)*.9-hyp(x,y*1.1)*.75},
  {label:'Island chain',land:.4,shoal:.17,f:(x,y,N)=>N(x*3.4,y*3.4)-hyp(x,y)*.3},
  {label:'Twin lands',land:.5,shoal:.08,f:(x,y,N,p)=>N(x*2.6,y*2.6)*.8-Math.min(hyp(x+.5,y+p.sy),hyp(x-.5,y-p.sy))*.95+Math.max(0,.18-Math.abs(y-p.ly*x))*1.6*(1-Math.abs(x)*.5)},
  {label:'Inland sea',land:.54,shoal:.07,f:(x,y,N)=>N(x*2.4,y*2.4)*.7-Math.abs(hyp(x,y*1.1)-.58)*1.4},
  {label:'Long coast',land:.5,shoal:.08,f:(x,y,N,p)=>N(x*2.4,y*2.4)*.85+p.side*(p.ax?x:y)*.75-Math.abs(p.ax?y:x)*.15}
];

const{w:W,h:H}=CONFIG.size,TER=CONFIG.terrain;
const LAND_ORDER=['peak','mount','high','low'];   // top down
const colorIndex={deep:0,shoal:1,high:4,mount:5,peak:6,lake:1};

function rulesFor(n){
  const S=CONFIG.stages,t=S.count>1?(n-1)/(S.count-1):0,l=(k)=>S[k].start+(S[k].end-S[k].start)*t;
  return{spacing:[0,1].map(j=>S.spacing.start[j]+(S.spacing.end[j]-S.spacing.start[j])*t),towns:Math.round(l('towns')),reach:Math.round(l('reach')),tight:l('tight'),
    base:Math.round(l('base')),perTown:Math.round(l('perTown')),collapseEvery:Math.round(l('collapseEvery')),breakTime:l('breakTime'),hardLimit:Math.round(l('hardLimit')),raiderStep:l('raiderStep')};
}

/* ---------- random + noise ---------- */
function xmur3(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return(h^=h>>>16)>>>0}}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rng=(seed,salt='')=>mulberry(xmur3(seed+salt)());
function makeNoise(rand){
  const S=256,lat=new Float32Array(S*S).map(()=>rand());
  const v=(x,y)=>lat[(((y%S)+S)%S)*S+(((x%S)+S)%S)],sm=t=>t*t*(3-2*t);
  const n=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=sm(x-xi),yf=sm(y-yi),a=v(xi,yi),b=v(xi+1,yi),c=v(xi,yi+1),d=v(xi+1,yi+1);return a+(b-a)*xf+(c-a)*yf+(a-b-c+d)*xf*yf};
  return(x,y)=>{let s=0,amp=1,f=1,nm=0;for(let i=0;i<5;i++){s+=n(x*f+i*31.7,y*f-i*17.3)*amp;nm+=amp;amp*=.5;f*=2}return s/nm};
}

/* ---------- geometry ---------- */
// Points are scattered past the frame on every side, so edge cells are cut cleanly by the frame
// instead of being squeezed into thin slivers along it.
function poisson(r,rand){
  const pad=r*1.2,BW=W+pad*2,BH=H+pad*2;
  const cs=r/Math.SQRT2,gw=Math.ceil(BW/cs),gh=Math.ceil(BH/cs),grid=new Int32Array(gw*gh).fill(-1),pts=[],act=[],m=0;
  const add=p=>{pts.push(p);act.push(p);grid[Math.floor(p[1]/cs)*gw+Math.floor(p[0]/cs)]=pts.length-1};
  add([BW/2+rand()*20,BH/2+rand()*20]);
  while(act.length){
    const i=Math.floor(rand()*act.length),p=act[i];let ok=false;
    for(let k=0;k<24&&!ok;k++){
      const a=rand(),d=r*(1+rand()),q=[p[0]+dcos(a)*d,p[1]+dsin(a)*d];
      if(q[0]<0||q[1]<0||q[0]>=BW||q[1]>=BH)continue;
      const gx=Math.floor(q[0]/cs),gy=Math.floor(q[1]/cs);let far=true;
      for(let y=Math.max(0,gy-2);y<=Math.min(gh-1,gy+2)&&far;y++)for(let x=Math.max(0,gx-2);x<=Math.min(gw-1,gx+2);x++){
        const j=grid[y*gw+x];if(j>=0&&sq(pts[j][0]-q[0])+sq(pts[j][1]-q[1])<r*r){far=false;break}
      }
      if(far){add(q);ok=true}
    }
    if(!ok)act.splice(i,1);
  }
  return pts.map(([x,y])=>[x-pad,y-pad]);
}
function delaunay(P){
  const n=P.length,pts=P.concat([[-1e4,-1e4],[W/2,1e4],[W+1e4,-1e4]]);
  function mk(a,b,c){
    const[ax,ay]=pts[a],[bx,by]=pts[b],[cx,cy]=pts[c],d=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by))||1e-9;
    const A=ax*ax+ay*ay,B=bx*bx+by*by,C=cx*cx+cy*cy;
    const ux=(A*(by-cy)+B*(cy-ay)+C*(ay-by))/d,uy=(A*(cx-bx)+B*(ax-cx)+C*(bx-ax))/d;
    return{v:[a,b,c],x:ux,y:uy,r:sq(ax-ux)+sq(ay-uy)};
  }
  let tris=[mk(n,n+1,n+2)];
  for(let i=0;i<n;i++){
    const[px,py]=pts[i],bad=[],keep=[];
    for(const t of tris)(sq(px-t.x)+sq(py-t.y)<t.r?bad:keep).push(t);
    const ec=new Map();
    for(const t of bad){const[a,b,c]=t.v;for(const[u,w]of[[a,b],[b,c],[c,a]]){const k=u<w?u+','+w:w+','+u;if(!ec.has(k))ec.set(k,{u,w,c:0});ec.get(k).c++}}
    tris=keep;
    for(const e of ec.values())if(e.c===1)tris.push(mk(e.u,e.w,i));
  }
  return tris.filter(t=>t.v.every(v=>v<n)).map(t=>t.v);
}

/* ---------- generation pipeline ---------- */
function generate(seed,rules,biomeId=''){
  const R=rng(seed),shape=SHAPES[Math.floor(R()*SHAPES.length)];
  const p={sy:(R()-.5)*.5,ly:(R()-.5)*.6,side:R()<.5?1:-1,ax:R()<.65};
  const noise=makeNoise(R),ox=R()*50,oy=R()*50,N=(x,y)=>noise(x+ox,y+oy)*2-1;
  const raw=(x,y)=>shape.f(x/W*2-1,y/H*2-1,N,p);
  const[s0,s1]=rules.spacing,P=poisson(s0+R()*(s1-s0),R);

  // 1. cells and neighbors
  const T=delaunay(P).map(v=>{const cx=(P[v[0]][0]+P[v[1]][0]+P[v[2]][0])/3,cy=(P[v[0]][1]+P[v[1]][1]+P[v[2]][1])/3;return{v,cx,cy,base:raw(cx,cy),nb:[]}}).filter(t=>t.v.some(k=>P[k][0]>=0&&P[k][0]<=W&&P[k][1]>=0&&P[k][1]<=H));
  T.forEach(t=>t.out=t.cx<0||t.cx>W||t.cy<0||t.cy>H);  // mostly off the frame: open sea, never playable
  const em=new Map(),edges=[];
  T.forEach((t,i)=>{const v=t.v;for(const[u,w]of[[v[0],v[1]],[v[1],v[2]],[v[2],v[0]]]){const k=u<w?u+','+w:w+','+u;if(!em.has(k))em.set(k,[]);em.get(k).push(i)}});
  for(const[k,ids]of em){const[u,w]=k.split(',').map(Number);if(ids.length===2){T[ids[0]].nb.push(ids[1]);T[ids[1]].nb.push(ids[0]);edges.push({u,w,a:ids[0],b:ids[1]})}}

  // 1b. mountain ranges: ridged noise lifts thin lines across the higher ground, so peaks form chains
  const F=CONFIG.features,ridgeN=makeNoise(rng(seed,'r'));
  const bs=T.map(t=>t.base).sort((a,b)=>a-b),bq=x=>bs[Math.floor(x*(bs.length-1))];
  const b0=bq(1-shape.land),spread=(bq(.97)-b0)||1;
  T.forEach(t=>{const n=ridgeN(t.cx/210,t.cy/210),r=cube(1-Math.abs(n*2-1)),w=Math.max(0,Math.min(1,(t.base-b0)/spread*1.4));t.raw=t.base+r*w*spread*F.ridge});

  // 2. terrain type by rank of raw height
  const sorted=T.map(t=>t.raw).sort((a,b)=>a-b),q=x=>sorted[Math.max(0,Math.min(sorted.length-1,Math.floor(x*sorted.length)))];
  const cut={};let acc=0;
  for(const id of LAND_ORDER){acc+=TER[id].share;cut[id]=q(1-shape.land*acc)}
  const shoalCut=q(1-shape.land-shape.shoal);
  T.forEach(t=>t.type=t.out?'deep':LAND_ORDER.find(id=>t.raw>=cut[id])||(t.raw>=shoalCut?'shoal':'deep'));

  // 2b. lakes: settle in the lowest inland hollows and spread into the lowest ground beside them
  const inland=t=>t.type==='low'&&!t.out&&t.nb.every(k=>TER[T[k].type].land);
  const hollows=T.map((t,i)=>i).filter(i=>inland(T[i])).sort((a,b)=>T[a].nb.filter(k=>T[k].raw<T[a].raw).length-T[b].nb.filter(k=>T[k].raw<T[b].raw).length||T[a].raw-T[b].raw);
  let lakes=F.lakes[0]+Math.floor(R()*(F.lakes[1]-F.lakes[0]+1));
  for(const i of hollows){
    if(!lakes)break;const t=T[i];if(!inland(t)||t.nb.some(k=>T[k].type==='lake'))continue;
    const size=F.lakeSize[0]+Math.floor(R()*(F.lakeSize[1]-F.lakeSize[0]+1)),body=[i];t.type='lake';
    while(body.length<size){
      let pick=-1;for(const j of body)for(const k of T[j].nb)if(inland(T[k])&&(pick<0||T[k].raw<T[pick].raw))pick=k;
      if(pick<0)break;T[pick].type='lake';body.push(pick);
    }
    lakes--;
  }

  // 3. keep the largest walkable region; anything walkable but cut off sinks to open sea
  const comp=new Int32Array(T.length).fill(-1);let best=-1,bestN=0,cid=0;
  T.forEach((t,i)=>{if(comp[i]>=0||!TER[t.type].walk)return;const st=[i];comp[i]=cid;let c=0;
    while(st.length){const j=st.pop();c++;for(const k of T[j].nb)if(comp[k]<0&&TER[T[k].type].walk){comp[k]=cid;st.push(k)}}
    if(c>bestN){bestN=c;best=cid}cid++});
  T.forEach((t,i)=>{if(TER[t.type].walk&&comp[i]!==best)t.type='deep'});
  const inMain=i=>comp[i]===best&&TER[T[i].type].walk;

  // 4. hidden elevation: spread each type evenly over its [min,max] band
  for(const id in TER){
    const list=T.filter(t=>t.type===id).sort((a,b)=>a.raw-b.raw),{min,max}=TER[id];
    list.forEach((t,k)=>t.h=Math.round(min+(max-min)*(k+.5)/list.length));
  }

  // 5. moisture (color only)
  const wet=makeNoise(rng(seed,'w'));
  T.forEach(t=>{let m=wet(t.cx/170,t.cy/170);if(t.nb.some(k=>!TER[T[k].type].land))m+=.18;t.m=Math.max(0,Math.min(1,(m-.3)*1.6))});

  // 6. capital near the middle of the land, towns spread as far apart as possible
  let mx=0,my=0,mc=0;T.forEach((t,i)=>{if(inMain(i)&&TER[t.type].land){mx+=t.cx;my+=t.cy;mc++}});mx/=mc||1;my/=mc||1;
  let capital=-1,cd=1e9;
  T.forEach((t,i)=>{if(inMain(i)&&t.type==='low'){const d=sq(t.cx-mx)+sq(t.cy-my);if(d<cd){cd=d;capital=i}}});
  if(capital<0)capital=T.findIndex((t,i)=>inMain(i));
  const bfs=src=>{const d=new Int32Array(T.length).fill(-1),qu=[...src];src.forEach(i=>d[i]=0);
    for(let h=0;h<qu.length;h++){const j=qu[h];for(const k of T[j].nb)if(d[k]<0&&inMain(k)){d[k]=d[j]+1;qu.push(k)}}return d};
  const steps=bfs([capital]),towns=[],want=rules.towns;
  // Towns spread out, but every stage is checked to be winnable: the cheapest web of supply lines
  // linking the capital and all towns must fit inside the supply they give, times the stage's tightness.
  const cost=i=>TER[T[i].type].cost||1;
  const dj=src=>{const d=new Float64Array(T.length).fill(Infinity),done=new Uint8Array(T.length),q=[src];d[src]=0;
    for(;;){let j=-1,b=Infinity;for(const k of q)if(!done[k]&&d[k]<b){b=d[k];j=k}if(j<0)break;done[j]=1;
      for(const k of T[j].nb)if(inMain(k)&&!done[k]){const n=d[j]+cost(k);if(n<d[k]){if(d[k]===Infinity)q.push(k);d[k]=n}}}
    return d};
  const web=(nodes,D)=>{const inT=[nodes[0]],rest=nodes.slice(1);let tot=0;
    while(rest.length){let b=Infinity,bj=-1;for(const a of inT)for(let j=0;j<rest.length;j++){const c=D.get(a)[rest[j]];if(c<b){b=c;bj=j}}
      if(bj<0)return Infinity;tot+=b;inT.push(rest.splice(bj,1)[0])}
    return tot};
  const D=new Map([[capital,dj(capital)]]),banned=new Set();
  for(let tries=0;towns.length<want&&tries<80;tries++){
    const d=bfs([capital,...towns]);let bi=-1,bv=3;
    T.forEach((t,i)=>{if(!banned.has(i)&&TER[t.type].land&&TER[t.type].walk&&d[i]<=rules.reach&&d[i]>bv+R()*.9){bv=d[i];bi=i}});
    if(bi<0)break;
    D.set(bi,dj(bi));
    if(web([capital,...towns,bi],D)>(rules.base+rules.perTown*(towns.length+1))*rules.tight){banned.add(bi);D.delete(bi);continue}
    towns.push(bi);
  }

  // 7. vertex heights (average of touching tiles) for facet lighting
  const vs=P.map(()=>[0,0]);T.forEach(t=>t.v.forEach(v=>{vs[v][0]+=t.h;vs[v][1]++}));
  const vh=vs.map(([s,c])=>c?s/c:0);

  // 7b. rivers: start high in the hills and run downhill along cell edges until they reach the sea, a lake or another river
  const vadj=P.map(()=>new Set()),vtiles=P.map(()=>[]);
  T.forEach((t,i)=>{const[a,b,c]=t.v;vadj[a].add(b).add(c);vadj[b].add(a).add(c);vadj[c].add(a).add(b);t.v.forEach(v=>vtiles[v].push(i))});
  const wetV=v=>vtiles[v].some(i=>!TER[T[i].type].land),onMap=v=>P[v][0]>=0&&P[v][0]<=W&&P[v][1]>=0&&P[v][1]<=H;
  const srcs=[];vh.forEach((z,v)=>{if(vtiles[v].length&&onMap(v)&&!wetV(v)&&vtiles[v].some(i=>T[i].type==='high'||T[i].type==='mount'))srcs.push(v)});
  for(let k=srcs.length-1;k>0;k--){const j=Math.floor(R()*(k+1));[srcs[k],srcs[j]]=[srcs[j],srcs[k]]}
  const used=new Set(),rivers=[],wantR=F.rivers[0]+Math.floor(R()*(F.rivers[1]-F.rivers[0]+1));
  for(const s of srcs){
    if(rivers.length>=wantR)break;if(used.has(s)||[...vadj[s]].some(v=>used.has(v)))continue;
    const path=[s];let v=s,ok=false;
    for(let n=0;n<90;n++){
      let nx=-1,nz=Infinity;for(const u of vadj[v])if(vh[u]<nz&&onMap(u)&&!path.includes(u)){nz=vh[u];nx=u}   // lowest way out, spilling over a saddle if it must
      if(nx<0)break;path.push(nx);v=nx;
      if(wetV(v)||used.has(v)){ok=true;break}
    }
    if(ok&&path.length>=F.riverMin){rivers.push(path);path.forEach(u=>used.add(u))}
  }

  // 8. hidden sun
  const S=rng(seed,'s'),sun={az:S()*Math.PI*2,alt:(CONFIG.sun.alt.min+S()*(CONFIG.sun.alt.max-CONFIG.sun.alt.min))*Math.PI/180};

  const biome=BIOMES.find(b=>b.id===biomeId)||BIOMES[Math.floor(rng(seed,'b')()*BIOMES.length)];
  // 9. the raider: one per stage, starting 5 to 9 tiles of open ground from the nearest town, away from the capital
  const ER=rng(seed,'e'),tdist=new Int32Array(T.length).fill(-1),tq=[...towns];towns.forEach(i=>tdist[i]=0);
  for(let h=0;h<tq.length;h++){const j=tq[h];for(const k of T[j].nb)if(tdist[k]<0&&inMain(k)){tdist[k]=tdist[j]+1;tq.push(k)}}
  const spots=T.map((t,i)=>i).filter(i=>inMain(i)&&!towns.includes(i)&&i!==capital&&steps[i]>=4&&tdist[i]>=5&&tdist[i]<=9);
  const raider=spots.length?spots[Math.floor(ER()*spots.length)]:-1;
  return{seed,w:W,h:H,T,P,vh,edges,capital,towns,steps,shape,biome,sun,rivers,raider};
}

/* ---------- color ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
// Shadows, decided per tile so every triangle stays one flat color.
// A height map is built from the faceted ground, then from a few points on each tile a line is traced
// toward the hidden sun. If a ridge blocks it, that part of the tile is shaded. The tile darkens by the
// average, so a tile half behind a ridge gets half the shade.
function tileShadows(map){
  const{T,P,vh,sun}=map,W=map.w,H=map.h,SH=CONFIG.shadow,g=SH.grid,gw=Math.ceil(W/g),gh=Math.ceil(H/g),hf=new Float32Array(gw*gh);
  const k=SH.pxPerMeter/g,z=i=>Math.max(0,vh[i])*k;   // the sea surface is flat at 0
  for(const t of T){
    const[a,b,c]=t.v,ax=P[a][0]/g,ay=P[a][1]/g,bx=P[b][0]/g,by=P[b][1]/g,cx=P[c][0]/g,cy=P[c][1]/g,za=z(a),zb=z(b),zc=z(c);
    const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(!den)continue;
    const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(gw-1,Math.ceil(Math.max(ax,bx,cx)));
    const y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(gh-1,Math.ceil(Math.max(ay,by,cy)));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const px=x+.5,py=y+.5,l1=((by-cy)*(px-cx)+(cx-bx)*(py-cy))/den,l2=((cy-ay)*(px-cx)+(ax-cx)*(py-cy))/den,l3=1-l1-l2;
      if(l1>=-.01&&l2>=-.01&&l3>=-.01)hf[y*gw+x]=l1*za+l2*zb+l3*zc;
    }
  }
  let top=0;for(const v of hf)if(v>top)top=v;
  const dx=Math.cos(sun.az),dy=Math.sin(sun.az),rise=Math.tan(sun.alt),maxD=SH.length.max/g,minD=SH.length.min/g,dk=SH.darkness,floor=SH.reach*k;
  const at=(x,y)=>hf[Math.max(0,Math.min(gh-1,Math.round(y)))*gw+Math.max(0,Math.min(gw-1,Math.round(x)))];
  const shadeAt=(x,y)=>{
    const z0=at(x,y);if(z0>=top)return 0;
    let d=minD;
    while(d<=maxD){
      const sx=x+dx*d,sy=y+dy*d;if(sx<0||sy<0||sx>=gw||sy>=gh)return 0;
      const rz=z0+d*rise;if(rz>top)return 0;
      if(at(sx,sy)-z0>=floor&&at(sx,sy)>rz)return(dk.min+(dk.max-dk.min)*Math.min(1,(at(sx,sy)-rz)/(floor*4)))*(1-(d/maxD)**2);
      d+=1;
    }
    return 0;
  };
  return T.map(t=>{
    if(t.out)return 0;
    const c=[t.cx/g,t.cy/g],pts=[c,...t.v.map(v=>[c[0]+(P[v][0]/g-c[0])*.6,c[1]+(P[v][1]/g-c[1])*.6])];
    return pts.reduce((s,p)=>s+shadeAt(p[0],p[1]),0)/pts.length;
  });
}
function tileColor(t,bc){
  let col=t.shd>0?mix(tileBase(t,bc),[255,246,226],t.shd):mix(tileBase(t,bc),[8,7,5],-t.shd);
  return t.dk?mix(col,[12,10,18],t.dk):col;
}
function tileBase(t,bc){return t.type==='low'?mix(bc[3],bc[2],t.m):t.type==='high'?mix(bc[4],bc[2],t.m*.3):bc[colorIndex[t.type]]}


// Light every tile from the map's sun and store its flat color in t.col
function paint(map){
  const{T,P,vh,sun}=map,RL=CONFIG.relief,bc=map.biome.c.map(hex),topLand=TER.peak.max,botSea=TER.deep.min,dark=tileShadows(map);
  const L=[Math.cos(sun.az)*Math.cos(sun.alt),Math.sin(sun.az)*Math.cos(sun.alt),Math.sin(sun.alt)];
  T.forEach((t,i)=>{
    const land=TER[t.type].land,z=k=>(land?Math.max(0,vh[k]):Math.min(0,vh[k]))*RL.pxPerMeter;
    const[a,b,d]=t.v,x0=P[a][0],y0=P[a][1];
    const u=[P[b][0]-x0,P[b][1]-y0,z(b)-z(a)],w=[P[d][0]-x0,P[d][1]-y0,z(d)-z(a)];
    let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(n[2]<0)n=n.map(v=>-v);
    const lam=(n[0]*L[0]+n[1]*L[1]+n[2]*L[2])/(Math.hypot(...n)||1);
    let shd=Math.max(-RL.landMax,Math.min(RL.landMax,(lam-L[2])*2.6));
    if(land)shd+=(t.h/topLand-.3)*.16;
    else shd=shd*RL.waterDamp-(t.h/botSea)*.28;          // deeper water is darker
    t.shd=shd;t.dk=dark[i]||0;t.col=tileColor(t,bc);
  });
  return map;
}
// The same map turned on its diagonal, so a tall screen gets a tall map. Tiles keep their numbers and neighbors.
function turn(map){
  map.P=map.P.map(([x,y])=>[y,x]);for(const t of map.T)[t.cx,t.cy]=[t.cy,t.cx];
  [map.w,map.h]=[map.h,map.w];map.sun={az:Math.PI/2-map.sun.az,alt:map.sun.alt};map.turned=!map.turned;
  return map;
}

/* ---------- which map belongs to which stage ---------- */
const stageRules=(mode,stage)=>rulesFor(mode==='daily'?CONFIG.daily.stages[stage-1]:stage);
const mapSeed=(mode,seed,stage,hard)=>mode==='daily'?(hard?'hdaily-':'daily-')+seed+'-'+stage:seed+'-'+stage;
// The map for a stage. A land too cramped for its towns, or with no raider, is dealt again from the next salt,
// the same way for everyone.
function stageMap(mode,seed,stage,hard,rules,biomeId=''){
  const base=mapSeed(mode,seed,stage,hard),need=Math.max(1,Math.ceil(rules.towns*.6));let best=null,score=-1;
  for(let k=0;k<6;k++){
    const m=generate(k?base+'~'+k:base,rules,biomeId),s=Math.min(m.towns.length,need)*2+(m.raider>=0?1:0);
    if(s>score){best=m;score=s}
    if(s>=need*2+1)break;
  }
  return best;
}

/* ---------- replay ----------
   A stage log is a list of [kind, tile, ms]: 0 claimed, 1 collapsed, 2 territory reset. verify() plays it back on the
   real map and returns '' when it holds up, or a short reason when it doesn't. */
function verify(map,rules,log,ms){
  const{T,capital,towns}=map,int=Number.isInteger;
  if(!int(ms)||ms<400||ms>36e5)return'time';
  if(!Array.isArray(log)||!log.length||log.length>3000)return'log';
  const cost=i=>i===capital?0:TER[T[i].type].cost||0;
  let owned=new Set([capital]),prev=0,overSince=-1,claims=0;
  const over=()=>{
    let load=0;for(const i of owned)load+=cost(i);
    if(load>rules.base+rules.perTown*towns.filter(i=>owned.has(i)).length)return true;
    const seen=new Set([capital]),q=[capital];for(const j of q)for(const k of T[j].nb)if(owned.has(k)&&!seen.has(k)){seen.add(k);q.push(k)}
    return seen.size!==owned.size;
  };
  const patience=rules.collapseEvery*3+800;   // overstretched land has to start falling within this long
  for(const e of log){
    if(!Array.isArray(e)||e.length!==3||!e.every(int))return'log';
    const[k,i,t]=e;
    if(t<prev||t>ms+50)return'order';
    if(overSince>=0&&t-overSince>patience)return'held too long';
    prev=t;
    if(k===0){
      if(!T[i]||owned.has(i)||T[i].out||!TER[T[i].type].walk||map.steps[i]<0||!T[i].nb.some(n=>owned.has(n)))return'claim';
      owned.add(i);claims++;
    }else if(k===1){if(i===capital||!owned.delete(i))return'collapse';overSince=-1}
    else if(k===2)owned=new Set([capital]);
    else return'log';
    if(over()){if(overSince<0)overSince=t}else overSince=-1;
  }
  if(overSince>=0||over())return'overstretched';
  if(!towns.every(i=>owned.has(i)))return'towns';
  if(ms<claims*22)return'too fast';
  return'';
}
return{CONFIG,BIOMES,SHAPES,TER,W,H,rulesFor,stageRules,mapSeed,stageMap,generate,paint,turn,verify,xmur3,mulberry,rng,hex,mix,lum,tileColor,tileBase,delaunay,dsin,dcos};
})();
