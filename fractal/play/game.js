/* Fractal, the game page: drawing, input, rules in motion, menus. Maps and numbers come from engine.js. */
{
"use strict";
const F=globalThis.Fractal,{CONFIG,BIOMES,TER,hex,mix,lum,tileColor,xmur3,mulberry}=F,Net=globalThis.FractalNet;
const $=id=>document.getElementById(id),svg=$('map');

/* ---------- drawing ---------- */
function render(){
  const{T,P,edges,capital,biome}=map,c=T[capital];
  const maxD=Math.hypot(map.w,map.h)*.6,f=v=>v.toFixed(1),pt=i=>f(P[i][0])+' '+f(P[i][1]),bc=biome.c.map(hex);
  svg.setAttribute('viewBox',`0 0 ${map.w} ${map.h}`);
  let blockL='',blockD='',riv='',tri='',hatch='',lines='',coast='',faintD='',faintL='';const cols=[];

  T.forEach((t,i)=>{
    const[a,b,d]=t.v,col=t.col;cols[i]=col;
    t.dl=Math.round(Math.hypot(t.cx-c.cx,t.cy-c.cy)/maxD*1100);
    t.path=`M${pt(a)}L${pt(b)}L${pt(d)}Z`;
    tri+=`<path class="t" data-i="${i}"${t.out?' pointer-events="none"':''} style="--d:${t.dl}ms" d="${t.path}" fill="rgb(${col})" stroke="rgb(${col})" stroke-width=".7"/>`;
    if(t.type==='deep'||t.type==='lake')hatch+=`<path d="${t.path}"/>`;
    else if(t.type==='mount'||t.type==='peak'){if(lum(col)<110)blockL+=t.path;else blockD+=t.path}
  });

  // Each edge: coastline, borders between terrain types, and faint outlines where tiles look alike
  for(const e of edges){
    const A=T[e.a],B=T[e.b],seg=`M${pt(e.u)}L${pt(e.w)}`,la=TER[A.type].land,lb=TER[B.type].land;
    if(la!==lb)coast+=seg;
    else if(A.type!==B.type)lines+=seg;
    else if(A.type!=='deep'){const ca=cols[e.a],cb=cols[e.b];
      if((Math.abs(ca[0]-cb[0])+Math.abs(ca[1]-cb[1])+Math.abs(ca[2]-cb[2]))/3<CONFIG.faintOutline){if(lum(ca)<95)faintL+=seg;else faintD+=seg}}
  }

  // rivers widen as they run downhill
  const rc=mix(bc[1],[96,168,196],.6);
  for(const r of map.rivers)for(let k=1;k<r.length;k++)riv+=`<path d="M${pt(r[k-1])}L${pt(r[k])}" stroke-width="${(1.4+3.2*k/r.length).toFixed(2)}"/>`;
  svg.innerHTML=`<defs><pattern id="h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="7" stroke="#a9cbc6" stroke-opacity=".14" stroke-width="1.3"/></pattern>
  <pattern id="bd" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><line x1="0" y1="0" x2="0" y2="6" stroke="#0f0d0a" stroke-opacity=".3" stroke-width="1.2"/></pattern>
  <pattern id="bl" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><line x1="0" y1="0" x2="0" y2="6" stroke="#fff6e2" stroke-opacity=".16" stroke-width="1.2"/></pattern></defs>
  <g>${tri}</g>
  <g class="late" fill="url(#h)" pointer-events="none">${hatch}</g>
  <path class="late" d="${faintD}" stroke="#0f0d0a" stroke-opacity=".16" stroke-width=".8" fill="none" pointer-events="none"/>
  <path class="late" d="${faintL}" stroke="#fff6e2" stroke-opacity=".1" stroke-width=".8" fill="none" pointer-events="none"/>
  <path id="blockD" class="late" d="${blockD}" fill="url(#bd)" pointer-events="none"/>
  <path id="blockL" class="late" d="${blockL}" fill="url(#bl)" pointer-events="none"/>
  <g class="late" pointer-events="none" stroke="rgb(${rc})" stroke-linecap="round" fill="none">${riv}</g>
  <path id="tlines" class="late" d="${lines}" stroke="#0f0d0a" stroke-opacity=".28" stroke-width="1" stroke-linecap="round" fill="none" pointer-events="none"/>
  <g class="late" pointer-events="none" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${coast}" stroke="#0f0d0a" stroke-opacity=".28" stroke-width=".9"/>
  </g>
  <g id="paint" pointer-events="none"></g>
  <path id="front" pointer-events="none"/>
  <g id="pips" pointer-events="none"></g>
  <path id="bh" pointer-events="none"/><path id="border" pointer-events="none"/>
  <g id="fx" pointer-events="none"></g>
  <g id="cap" class="late" pointer-events="none"></g>
  <g id="towns" pointer-events="none"></g>
  <g id="trbl" pointer-events="none"></g>
  <g id="raid" pointer-events="none"></g>
  <g id="fog" pointer-events="none"></g>
  <path id="kb" pointer-events="none"/>`;
  drawCapital();
}

/* ---------- state ---------- */
const prefs={get(k,d){try{const v=localStorage.getItem('sgp:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{v===undefined?localStorage.removeItem('sgp:'+k):localStorage.setItem('sgp:'+k,JSON.stringify(v))}catch(e){}}};
let map=null,rules=null,raid=null,owned=new Set(),cur='',stage=1,mode='run',force='';
let cleared=false,broken=false,strain=0,lost=0,soundOn=prefs.get('sound',true),ac=null;
let t0=null;                       // when this stage's clock started; null until the first claim
let times=[],losses=[],logs=[],log=[];   // finished stages of this run, and a replay of each for the daily board
let runId=null;                    // the score server's ticket for this daily, when there is one
let shifting=prefs.get('shifting',false),shiftR=null,shiftT=0;
let hard=prefs.get('hard',false),hardBank=0,hardLeft=0;   // seconds on the run's clock when this stage began, and left after the last one
let previewing=false,explored=new Set(),fogEls=null,previewTimer=0,pendingPreview=false;
let menuOpen=true,pauseAt=0,animTimer=0;

const stageCount=()=>mode==='daily'?CONFIG.daily.stages.length:CONFIG.stages.count;
const played=n=>Array.from({length:n},(_,k)=>times[k]).every(v=>v!=null);   // every stage up to n finished, with no gaps
const before=()=>times.slice(0,stage-1).reduce((s,v)=>s+(v||0),0);          // time already banked on earlier stages
const elapsed=()=>t0==null?0:(menuOpen&&pauseAt?pauseAt:performance.now())-t0;
const note=(kind,i)=>log.push([kind,i,Math.max(0,Math.round(elapsed()))]);
const fmt=s=>{s=Math.round(s*10)/10;return`${Math.floor(s/60)}:${(s%60).toFixed(1).padStart(4,'0')}`};
const dayOf=d=>`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`,today=()=>dayOf(new Date());
const dateOf=s=>new Date(+s.slice(0,4),+s.slice(4,6)-1,+s.slice(6,8));
const niceDate=s=>dateOf(s).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const sk=(k,h=hard,m=shifting)=>'sg:'+(h?'h:':'')+(m?'s:':'')+k;   // hardcore and shifting records are kept apart from normal ones
const store={get(k,h,m){try{return JSON.parse(localStorage.getItem(sk(k,h,m)))}catch(e){return null}},set(k,v){try{localStorage.setItem(sk(k),JSON.stringify(v))}catch(e){}}};

/* ---------- a run survives closing the page ---------- */
const slot=()=>mode==='daily'?'day':'run';
function snapshot(){
  const s={v:2,seed:cur,stage,mode,hard,shifting,times,losses,logs,hardBank,hardLeft,runId};
  // mid-stage, keep the land too. Shifting ground can't be put back exactly, so that mode restarts the stage.
  if(t0!=null&&!cleared&&!shifting)s.mid={el:Math.round(elapsed()),owned:[...owned],lost,log,strain,explored:[...explored],raid:{at:raid.at,occupied:raid.occupied,wave:raid.wave,gone:raid.gone}};
  return s;
}
let saveT=0;
const saveNow=()=>{if(map&&!cleared&&t0!=null)prefs.set(slot(),snapshot())};
const schedSave=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{saveNow()},700)};
function savedRun(which){
  const s=prefs.get(which,null);
  if(!s||s.v!==2||!s.seed||(which==='day'&&s.seed!==today()))return null;
  return s.mid||s.stage>1?s:null;
}
function resume(s){
  hard=!!s.hard;shifting=!!s.shifting;showMods();
  times=s.times||[];losses=s.losses||[];logs=s.logs||[];runId=s.runId||null;hardLeft=s.hardLeft||0;
  gen(s.seed,{st:s.stage,md:s.mode,from:s.mid,bank:s.hardBank});setHash();
}

/* ---------- menu: pauses the clock, collapse, strain and raiders ---------- */
function openMenu(){
  if(menuOpen)return;pauseAt=performance.now();menuOpen=true;saveNow();
  $('cont').hidden=false;$('cont').textContent=cleared?'Back to the map':'Continue';
  showMenuState();$('menu').hidden=false;document.body.classList.add('menued');$('cont').focus({preventScroll:true});$('menu').scrollTop=0;
}
function closeMenu(){
  if(!menuOpen)return;menuOpen=false;
  if(pauseAt){const d=performance.now()-pauseAt;if(trT)trT+=d;if(t0!=null)t0+=d;if(raid&&raid.next)raid.next+=d;shiftT+=d}
  pauseAt=0;$('menu').hidden=true;document.body.classList.remove('menued');syncTurn();fit();
  if(pendingPreview){pendingPreview=false;if(hard&&map&&!cleared)startPreview()}
  if(t0!=null&&!cleared)tickClock();
}
// normal: total time for the run so far. hardcore: what's left of the run's countdown
function clockText(secs){
  if(!hard){$('clock').classList.remove('low');return fmt(before()+secs)}
  const rem=hardBank-secs;$('clock').classList.toggle('low',rem<15);return fmt(Math.max(0,rem))+' left';
}
let ticking=false;
function tickClock(){
  if(ticking)return;ticking=true;
  (function f(){
    if(t0==null||cleared||menuOpen){ticking=false;return}
    const el=elapsed()/1000;$('clock').textContent=clockText(el);
    if(hard&&el>=hardBank){ticking=false;breakRealm('time');return}
    requestAnimationFrame(f);
  })();
}

/* ---------- starting a stage ---------- */
const wantTall=()=>innerHeight>innerWidth*1.05;
// from: a saved mid-stage snapshot to pick up again. bank: the hardcore clock it was saved with.
function gen(seed,{anim=false,st=stage,md=mode,from=null,bank=0}={}){
  cur=seed;stage=st;mode=md;cleared=broken=false;strain=0;lost=0;log=[];t0=null;
  $('clear').hidden=true;$('clear').classList.remove('broke');
  rules=F.stageRules(mode,stage);
  /* the first few times it lets you make a mistake */if(mode==='run'&&stage<4&&!prefs.get('ok3',0))rules={...rules,breakTime:rules.breakTime*2.2,raiderStep:rules.raiderStep*1.35};
  if(shifting)rules.spacing=rules.spacing.map(v=>v*CONFIG.shift.scale);
  map=F.stageMap(mode,seed,stage,hard,rules);
  map.home=map.biome;if(force)map.biome=BIOMES.find(b=>b.id===force);
  if(wantTall())F.turn(map);
  F.paint(map);
  owned=new Set(from?from.owned:[map.capital]);raidReset();trReset();
  hardBank=bank||(stage===1?0:hardLeft)+rules.hardLimit;
  if(from){lost=from.lost;log=from.log;strain=from.strain;Object.assign(raid,from.raid);t0=(menuOpen?(pauseAt=performance.now()):performance.now())-from.el}
  explored=new Set(from?from.explored:[]);
  shiftR=mulberry(xmur3(seed+'-'+stage+'-shift')());shiftT=performance.now();
  clearTimeout(previewTimer);previewing=pendingPreview=false;$('count').hidden=true;
  redraw();showStrain();
  // the fade-in plays only for a new map, then switches off so zooming never replays it
  clearTimeout(animTimer);anim=anim&&!hard;svg.classList.toggle('anim',anim);if(anim)animTimer=setTimeout(()=>svg.classList.remove('anim'),2200);
  $('clock').classList.toggle('run',t0!=null);$('clock').textContent=clockText(from?from.el/1000:0);
  if(t0!=null&&!menuOpen)tickClock();
  const n=map.towns.length;
  const name=[mode==='daily'?`${seed===today()?'Daily':niceDate(seed)}, stage ${stage} of ${stageCount()}`:`Stage ${stage} of ${stageCount()}`,hard&&'Hardcore',shifting&&'Shifting'].filter(Boolean).join(' · ');
  $('sub').textContent=name;const land=document.createElement('span');land.textContent=` · ${map.shape.label}`;$('sub').append(land);
  $('seed').value=mode==='run'?seed:'';
  if(hard&&!from){if(menuOpen)pendingPreview=true;else startPreview()}
  stats(from?'Picked up where you left off.':`${n===1?'Take the town':`Hold all ${n} towns at once`}. ${hard?'Memorize it.':'The clock starts on your first claim.'}`);
}
// draw the current map again: new colors, or turned for a tall or wide screen. The game carries on untouched.
function redraw(){
  render();buildHits();fogEls=null;wasOver=false;kbAt=-1;
  $('wrap').style.background=map.biome.c[0];setTimeout(drawTr,0);
  $('paint').innerHTML=cleared&&broken?'':[...owned].map(i=>`<path data-i="${i}" d="${map.T[i].path}"/>`).join('');
  if(!broken){drawEdges();refresh()}
  fit();
}
function syncTurn(){if(map&&!!map.turned!==wantTall()){F.turn(map);F.paint(map);svg.classList.remove('anim');redraw()}}
function repaint(){map.biome=BIOMES.find(b=>b.id===force)||map.home;F.paint(map);svg.classList.remove('anim');redraw()}

/* ---------- claiming ---------- */
let painting=false,combo=0;
// ----- the raider -----
// It starts moving the moment the stage is on screen (after the hardcore preview), one tile every raiderStep seconds,
// over open ground you don't hold, toward the nearest town you haven't taken. If it reaches that town first,
// the town is occupied: you can only take it after every other town is yours.
const raidReset=()=>{raid={at:map.raider,occupied:-1,next:0,path:[],gone:map.raider<0,wave:1}};
const raidWalk=i=>{const t=map.T[i];return !shut.has(i)&&!t.out&&TER[t.type].walk&&!owned.has(i)};
function raidPath(){
  const{T,towns}=map,goal=new Set(towns.filter(i=>!owned.has(i)&&i!==raid.occupied));if(!goal.size)return[];
  const prev=new Map([[raid.at,-1]]),q=[raid.at];
  for(let h=0;h<q.length;h++){const j=q[h];if(goal.has(j)){const p=[];let c=j;while(c!==raid.at){p.push(c);c=prev.get(c)}return p.reverse()}
    for(const k of T[j].nb)if(!prev.has(k)&&(raidWalk(k)||goal.has(k))){prev.set(k,j);q.push(k)}}
  return[];
}
const stepMs=()=>rules.raiderStep*1000*(raid&&raid.wave>=2?CONFIG.raid.secondSpeed:1);
function raidStep(){
  if(raid.gone)return;
  raid.path=raidPath();
  if(!raid.path.length){drawRaid();return}   // walled off by your land: it waits
  raid.at=raid.path.shift();
  if(map.towns.includes(raid.at)&&!owned.has(raid.at)){
    if(raid.wave>=2){drawRaid();breakRealm('raid');return}
    // first town falls: it's locked until last, and a second, faster raider marches out of it
    raid.occupied=raid.at;raid.wave=2;raid.path=[];
    raid.next=performance.now()+stepMs()*1.5;
    if(soundOn){tone(160,60,.6);setTimeout(()=>tone(120,50,.5),160)}try{navigator.vibrate?.([40,30,40])}catch(e){}
    stats('A raider took a town. Take it last, and stop the second raider before it reaches another.');
    schedule();
    if(!map.towns.some(i=>!owned.has(i)&&i!==raid.occupied))raid.gone=true;   // nothing left for it to take
  }
  drawRaid();
}
function drawRaid(){
  const g=$('raid');if(!g||!map)return;
  if(raid.gone||raid.at<0){g.innerHTML='';return}
  const{T}=map,t=T[raid.at],route=[raid.at,...raid.path].map(i=>T[i].cx.toFixed(1)+' '+T[i].cy.toFixed(1));
  g.innerHTML=(route.length>1?`<path class="rroute" d="M${route.join('L')}"/>`:'')+
    `<g class="rtok${raid.wave>=2?' w2':''}" style="transform:translate(${t.cx.toFixed(1)}px,${t.cy.toFixed(1)}px)"><path d="M-11 -8L11 -8L0 11Z"/><path class="rin" d="M-4.5 -4L4.5 -4L0 4Z"/></g>`;
}
setInterval(()=>{
  if(!map||!raid||raid.gone||cleared||menuOpen||previewing||document.hidden)return;
  const now=performance.now();
  if(!raid.next){raid.next=now+stepMs();raid.path=raidPath();drawRaid();return}
  if(now>=raid.next){raid.next=now+stepMs();raidStep()}
},100);
const occupiedLock=i=>raid&&raid.occupied===i&&map.towns.some(k=>k!==i&&!owned.has(k));
/* ----- trouble -----
   from stage three on, every kind of land has its own bad day. it closes some ground for a while.
   you can not claim it and the raider can not cross it, so you can hide behind it. it never touches land you hold. */
const TRB={arid:['Dust','#d9b06a','A wall of dust. Wait, or go around it.'],temperate:['Flood','#4f8a93','The rivers are up. Low ground by the water is closed.'],boreal:['A herd','#e3d6b0','A herd is crossing. It does not move for you.'],tundra:['Whiteout','#ffffff','Whiteout. You can not take ground you can not see.'],volcanic:['Ash','#ff6a35','Ash is coming down in patches.'],mesa:['Rockfall','#e6c7aa','Rocks are coming off the mountains.'],amethyst:['Crystals','#ece0ff','Something is growing in a line.'],fungal:['Spores','#9be7d1','Spores. They spread, and then they do not.']};
let shut=new Set(),soon=new Set(),trT=0,trN=0,trPh=0,trSee={},herd=null;
const trReset=()=>{shut=new Set();soon=new Set();trPh=0;herd=null;trT=0;trN=0;const g=$('trbl');if(g)g.innerHTML=''};
const trOk=i=>{const t=map.T[i];return!t.out&&TER[t.type].walk&&!owned.has(i)&&i!==map.capital&&!map.towns.includes(i)};
const blobAt=(c,n)=>{const q=[c],s=new Set(q);for(let h=0;h<q.length&&s.size<n;h++)for(const k of map.T[q[h]].nb)if(!s.has(k)&&!map.T[k].out&&s.size<n){s.add(k);q.push(k)}return[...s]};
function trPick(){
  const{T}=map,id=map.biome.id,all=T.map((t,i)=>i).filter(trOk);if(all.length<8)return[];const any=()=>all[Math.floor(Math.random()*all.length)],n=Math.max(5,Math.round(T.length*(.05+stage*.006)));
  /* it happens close to where you are working */const edge=all.filter(i=>T[i].nb.some(k=>owned.has(k))),near=()=>edge.length&&Math.random()<.75?edge[Math.floor(Math.random()*edge.length)]:any();
  if(id==='temperate')return all.filter(i=>T[i].type==='low'&&T[i].nb.some(k=>/deep|shoal|lake/.test(T[k].type))).sort(()=>Math.random()-.5).slice(0,n*2);
  if(id==='mesa')return all.filter(i=>T[i].nb.some(k=>/mount|peak/.test(T[k].type)));
  if(id==='arid'){const a=T[near()],an=Math.random()*3.14,c=Math.cos(an),d=Math.sin(an);return all.filter(i=>Math.abs((T[i].cx-a.cx)*c+(T[i].cy-a.cy)*d)<34)}
  if(id==='volcanic')return[1,2,3].flatMap(()=>blobAt(any(),Math.ceil(n*.4))).concat(blobAt(near(),Math.ceil(n*.4)));
  if(id==='amethyst'){let c=near(),o=[c];for(let i=0;i<n*4&&o.length<n*1.3;i++){let N=T[c].nb.filter(k=>trOk(k)&&!o.includes(k));if(!N.length){c=o[Math.floor(Math.random()*o.length)];continue}c=N[Math.floor(Math.random()*N.length)];o.push(c)}return o}
  if(id==='boreal'){herd=near();return blobAt(herd,Math.ceil(n*.5))}
  return blobAt(near(),n)}
function drawTr(){const g=$('trbl');if(!g||!map)return;const c=(TRB[map.biome.id]||TRB.arid)[1],{T}=map;let o='';
  for(const i of soon)o+=`<path d="${T[i].path}" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-opacity=".9" stroke-width="1.6" stroke-dasharray="4 4"/>`;
  for(const i of shut){const t=T[i],x=t.cx,y=t.cy;o+=`<path d="${t.path}" fill="${c}" fill-opacity=".72" stroke="#0f0d0a" stroke-opacity=".5" stroke-width="1.2"/><path d="M${(x-7).toFixed(1)} ${(y+5).toFixed(1)}L${(x+7).toFixed(1)} ${(y+5).toFixed(1)}L${x.toFixed(1)} ${(y-7).toFixed(1)}Z" fill="#0f0d0a" fill-opacity=".55"/>`}
  g.innerHTML=o}
setInterval(()=>{
  if(!map||cleared||menuOpen||previewing||document.hidden||t0==null)return;const lvl=mode==='daily'?CONFIG.daily.stages[stage-1]:stage;if(lvl<3)return;const now=performance.now();if(!trT){trT=now+6000;return}
  if(trPh===2&&herd!=null&&now>trN){trN=now+650;const N=map.T[herd].nb.filter(trOk);if(N.length){herd=N[Math.floor(Math.random()*N.length)];shut=new Set(blobAt(herd,Math.max(4,Math.round(map.T.length*.03))).filter(trOk));drawTr()}}
  if(now<trT)return;
  if(trPh===0){soon=new Set(trPick().filter(trOk));if(!soon.size){trT=now+5000;return}trPh=1;trT=now+1500;const q=TRB[map.biome.id]||TRB.arid;if(!trSee[map.biome.id]){trSee[map.biome.id]=1;stats(q[2])}if(soundOn)tone(210,150,.3)}
  else if(trPh===1){shut=new Set([...soon].filter(trOk));soon=new Set();trPh=2;trT=now+(herd!=null?8500:5200+lvl*220);if(soundOn)tone(90,60,.35)}
  else{shut=new Set();herd=null;trPh=0;trT=now+Math.max(5200,12500-lvl*650)+Math.random()*4000}
  drawTr();if(raid&&!raid.gone){raid.path=raidPath();drawRaid()}},120);
const claimable=i=>{const t=map.T[i];return !shut.has(i)&&!occupiedLock(i)&&!owned.has(i)&&!t.out&&TER[t.type].walk&&map.steps[i]>=0&&t.nb.some(k=>owned.has(k))};
const upkeep=()=>[...owned].reduce((s,i)=>s+(i===map.capital?0:TER[map.T[i].type].cost||0),0);
const capacity=()=>rules.base+rules.perTown*map.towns.filter(i=>owned.has(i)).length;

// Which tiles are unsupplied: anything not linked to the capital through your land, then,
// if upkeep is over capacity, the tiles farthest along your supply lines until it fits.
function supplyState(){
  const{T,capital}=map,dist=new Map([[capital,0]]),q=[capital];
  for(let h=0;h<q.length;h++){const j=q[h];for(const k of T[j].nb)if(owned.has(k)&&!dist.has(k)){dist.set(k,dist.get(j)+(TER[T[k].type].cost||1));q.push(k)}}
  const cut=[...owned].filter(i=>!dist.has(i));
  let load=upkeep()-cut.reduce((s,i)=>s+(TER[T[i].type].cost||0),0);
  const cap=capacity(),strained=[];
  const far=[...dist.keys()].filter(i=>i!==capital).sort((a,b)=>dist.get(b)-dist.get(a));
  for(const i of far){if(load<=cap)break;strained.push(i);load-=TER[T[i].type].cost||0}
  return{cut,strained,cap,load:upkeep()};
}
let wasOver=false;
function refresh(){
  const s=supplyState(),bad=new Set([...s.cut,...s.strained]),over=bad.size>0;
  // severity: cut off or next to collapse = 3, the next two after it = 2, the rest = 1. Badly over capacity pushes everything up a level.
  const sev=new Map(),bump=s.load>s.cap*1.6?1:0;
  s.cut.forEach(i=>sev.set(i,3));s.strained.forEach((i,k)=>sev.set(i,Math.min(3,(k===0&&!s.cut.length?3:k<3?2:1)+bump)));
  for(const p of $('paint').children){const v=sev.get(+p.dataset.i)||0;for(const n of[1,2,3])p.classList.toggle('w'+n,v===n)}
  $('supTxt').textContent=`Supply ${s.load} / ${s.cap}`;
  $('supBar').style.width=Math.min(100,s.load/s.cap*100)+'%';
  $('hud').classList.toggle('over',over);
  $('supMsg').textContent=s.cut.length?`${s.cut.length} tile${s.cut.length>1?'s':''} cut off from the capital`:s.strained.length?`Overstretched. ${s.strained.length} tile${s.strained.length>1?'s':''} losing supply`:`Hold a town for +${rules.perTown} supply`;
  if(over&&!wasOver)tone(180,120,.35);
  wasOver=over;
  const held=map.towns.filter(i=>owned.has(i)).length;
  if(!cleared&&!over&&held===map.towns.length)win();
  return s;
}
function win(){
  cleared=true;try{const A=window.FNA;if(A){A.hit('one');stage>4&&A.hit('five');stage>9&&A.hit('ten');!lost&&A.hit('clean');mode==='daily'&&stage>=stageCount()&&A.hit('daily')}if(stage>2)prefs.set('ok3',1)}catch(e){}const secs=Math.max(0,Math.round(elapsed()))/1000,n=stageCount(),last=stage>=n;
  times[stage-1]=secs;losses[stage-1]=lost;logs[stage-1]=log;
  const full=played(n),total=times.slice(0,stage).reduce((s,v)=>s+(v||0),0);
  $('clock').textContent=clockText(secs);$('clock').classList.remove('run');
  for(const p of $('paint').children){p.classList.remove('new','w1','w2','w3');p.classList.add('won')}
  [523,659,784,1047].forEach((f,k)=>setTimeout(()=>soundOn&&blipF(f),k*110));
  showWin(secs,total,n,last,full);
}
function blipF(f){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.1,n+.015);g.gain.exponentialRampToValueAtTime(.0001,n+.5);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+.52)}catch(e){}}
// After the ground moves, every town must still be reachable from the capital, and the cheapest web of
// supply lines linking them all must still fit inside the supply they give. Shifts that break this are undone.
function stillWinnable(){
  const{T,capital,towns}=map,cost=i=>TER[T[i].type].cost||1,walk=i=>!T[i].out&&TER[T[i].type].walk;
  const dj=src=>{const d=new Float64Array(T.length).fill(Infinity),done=new Uint8Array(T.length),q=[src];d[src]=0;
    for(;;){let j=-1,b=Infinity;for(const k of q)if(!done[k]&&d[k]<b){b=d[k];j=k}if(j<0)break;done[j]=1;
      for(const k of T[j].nb)if(walk(k)&&!done[k]){const n=d[j]+cost(k);if(n<d[k]){if(d[k]===Infinity)q.push(k);d[k]=n}}}
    return d};
  const nodes=[capital,...towns],D=new Map(nodes.map(n=>[n,dj(n)]));
  const inT=[capital],rest=towns.slice();let tot=0;
  while(rest.length){let b=Infinity,bj=-1;for(const a of inT)for(let j=0;j<rest.length;j++){const c=D.get(a)[rest[j]];if(c<b){b=c;bj=j}}
    if(bj<0||b===Infinity)return false;tot+=b;inT.push(rest.splice(bj,1)[0])}
  return tot<=rules.base+rules.perTown*towns.length;
}
// Shifting land: swap ground between neighboring land tiles, lift them on the map, then redo supply and routes
function shiftLand(){
  const{T,edges,capital,towns}=map,pinned=new Set([capital,...towns]),walk=ty=>TER[ty].walk;
  const ok=edges.filter(e=>{const A=T[e.a],B=T[e.b];
    if(A.out||B.out||pinned.has(e.a)||pinned.has(e.b)||!TER[A.type].land||!TER[B.type].land)return false;
    if(A.type===B.type&&A.peak===B.peak)return false;
    if(owned.has(e.a)&&!walk(B.type))return false;
    if(owned.has(e.b)&&!walk(A.type))return false;
    return true});
  if(!ok.length)return;
  const ox=shiftR()*map.w,oy=shiftR()*map.h,mid=e=>{const A=T[e.a],B=T[e.b];return Math.hypot((A.cx+B.cx)/2-ox,(A.cy+B.cy)/2-oy)};
  const[p0,p1]=CONFIG.shift.pairs,n=p0+Math.floor(shiftR()*(p1-p0+1)),used=new Set(),picks=[];
  for(let tries=0;tries<n*8&&picks.length<n;tries++){const e=ok[Math.floor(shiftR()*ok.length)];if(used.has(e.a)||used.has(e.b))continue;used.add(e.a);used.add(e.b);picks.push(e)}
  const bc=map.biome.c.map(hex),swap=e=>{const A=T[e.a],B=T[e.b];for(const f of['type','h','m','peak'])[A[f],B[f]]=[B[f],A[f]]};
  const old=new Map();picks.forEach(e=>{old.set(e.a,T[e.a].col);old.set(e.b,T[e.b].col);swap(e)});
  while(picks.length&&!stillWinnable())swap(picks.pop());   // undo swaps until the stage can still be won
  if(!picks.length)return;
  picks.forEach(e=>{T[e.a].col=tileColor(T[e.a],bc);T[e.b].col=tileColor(T[e.b],bc)});
  picks.sort((x,y)=>mid(x)-mid(y));
  if(soundOn){tone(70,45,.5);setTimeout(()=>tone(360,720,.16),120)}
  let end=0;
  picks.forEach(e=>{const delay=Math.round(mid(e)*.8);end=Math.max(end,delay+760);
    for(const i of[e.a,e.b])setTimeout(()=>rise(i,old.get(i),T[i].col),delay)});
  const steps=new Int32Array(T.length).fill(-1),q=[capital];steps[capital]=0;
  for(let h=0;h<q.length;h++){const j=q[h];for(const x of T[j].nb)if(steps[x]<0&&!T[x].out&&TER[T[x].type].walk){steps[x]=steps[j]+1;q.push(x)}}
  map.steps=steps;
  setTimeout(()=>{if(map)drawTerrain()},Math.min(end,400));schedule();setTimeout(()=>{if(map){drawTerrain();schedule()}},end);
}
// A tile lifts out of the flat map as a 3D prism, leaving a dark hole in the 2D surface. At the top it turns
// to its new ground, then drops back in and the map is flat again.
function rise(i,from,to){
  const t=map.T[i],P=map.P,NS='http://www.w3.org/2000/svg',el=svg.querySelector(`path.t[data-i="${i}"]`);if(!el)return;
  const pts=t.v.map(v=>P[v]),g=document.createElementNS(NS,'g'),hole=document.createElementNS(NS,'path');
  hole.setAttribute('d',t.path);hole.setAttribute('class','hole');g.appendChild(hole);
  const sides=[0,1,2].map(()=>{const p=document.createElementNS(NS,'path');g.appendChild(p);return p}),top=document.createElementNS(NS,'path');
  top.setAttribute('class','ptop');g.appendChild(top);$('fx').appendChild(g);
  const H=16+((i*13)%9),dur=720,t0=performance.now(),dark=c=>`rgb(${mix(c,[6,5,4],.45)})`,darker=c=>`rgb(${mix(c,[6,5,4],.65)})`;
  // walls: draw only the ones facing the viewer (their outward side points down the screen)
  const walls=[[0,1],[1,2],[2,0]].map(([a,b])=>{const p=pts[a],q=pts[b],nx=q[1]-p[1],ny=p[0]-q[0],out=(t.cx-p[0])*nx+(t.cy-p[1])*ny<0?1:-1;return{p,q,ny:ny*out,nx:nx*out}});
  const f=v=>v.toFixed(1);
  (function frame(now){
    const e=Math.min(1,(now-t0)/dur),up=e<.38?1-(1-e/.38)**3:e<.62?1:1-((e-.62)/.38)**2,h=up*H,col=e<.5?from:to;
    walls.forEach((w,k)=>{const s=sides[k];if(w.ny<=0||h<.5){s.setAttribute('d','');return}
      s.setAttribute('d',`M${f(w.p[0])} ${f(w.p[1])}L${f(w.q[0])} ${f(w.q[1])}L${f(w.q[0])} ${f(w.q[1]-h)}L${f(w.p[0])} ${f(w.p[1]-h)}Z`);
      s.setAttribute('fill',w.nx>0?dark(col):darker(col))});
    top.setAttribute('d','M'+pts.map(p=>f(p[0])+' '+f(p[1]-h)).join('L')+'Z');top.setAttribute('fill',`rgb(${col})`);
    top.setAttribute('stroke',e>.45&&e<.6?'#fff6e2':'rgba(0,0,0,.35)');
    hole.style.opacity=Math.min(1,h/6).toFixed(2);
    if(e<1)requestAnimationFrame(frame);
    else{el.setAttribute('fill',`rgb(${to})`);el.setAttribute('stroke',`rgb(${to})`);g.remove()}
  })(t0);
}
function drawTerrain(){
  const{T,P,edges}=map,pt=i=>P[i][0].toFixed(1)+' '+P[i][1].toFixed(1);let bd='',bl='',ln='';
  T.forEach(t=>{if(t.type==='mount'||t.type==='peak'){if(lum(t.col)<110)bl+=t.path;else bd+=t.path}});
  for(const e of edges){const A=T[e.a],B=T[e.b];if(TER[A.type].land===TER[B.type].land&&(A.type!==B.type||A.peak!==B.peak))ln+=`M${pt(e.u)}L${pt(e.w)}`}
  $('blockD').setAttribute('d',bd);$('blockL').setAttribute('d',bl);$('tlines').setAttribute('d',ln);
}
setInterval(()=>{
  if(!shifting||!map||cleared||menuOpen||previewing||document.hidden)return;
  const now=performance.now();if(now-shiftT<CONFIG.shift.every*1000)return;shiftT=now;shiftLand();
},250);
// Split a triangle into 4 by its midpoints, `depth` times over: the pieces it fractures into
function shardsOf(t,depth){
  let tris=[t.v.map(v=>map.P[v])];
  for(let d=0;d<depth;d++)tris=tris.flatMap(([a,b,c])=>{const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ab=m(a,b),bc=m(b,c),ca=m(c,a);return[[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]]});
  return tris;
}
function fracture(t,color,depth,delay=0,push=26){
  const NS='http://www.w3.org/2000/svg';let k=0;
  for(const tri of shardsOf(t,depth)){
    const cx=(tri[0][0]+tri[1][0]+tri[2][0])/3,cy=(tri[0][1]+tri[1][1]+tri[2][1])/3,dx=cx-t.cx,dy=cy-t.cy,d=Math.hypot(dx,dy)||1;
    const p=document.createElementNS(NS,'path');p.setAttribute('d','M'+tri.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z');
    p.setAttribute('class','shard');p.setAttribute('fill',color);
    p.style.cssText=`transform-origin:${cx.toFixed(1)}px ${cy.toFixed(1)}px;--dx:${(dx/d*push).toFixed(1)}px;--dy:${(dy/d*push+push*.9).toFixed(1)}px;--r:${(((k*37)%70)-35)}deg;animation-delay:${(delay+k*.012).toFixed(3)}s`;
    $('fx').appendChild(p);setTimeout(()=>p.remove(),1200+delay*1000+k*12);k++;
  }
}
function collapse(i){
  const t=map.T[i];owned.delete(i);lost++;note(1,i);
  $('paint').querySelector(`path[data-i="${i}"]`)?.remove();
  const NS='http://www.w3.org/2000/svg',o=`${t.cx.toFixed(1)}px ${t.cy.toFixed(1)}px`;
  fracture(t,'#ff5a36',1);
  const e=document.createElementNS(NS,'path');e.setAttribute('d',t.path);e.setAttribute('class','echo bad');e.style.transformOrigin=o;
  $('fx').append(e);setTimeout(()=>e.remove(),800);
}
function showStrain(){$('strainBar').style.width=(strain*100).toFixed(1)+'%';$('wrap').style.setProperty('--strain',strain.toFixed(3))}
let strainT=performance.now();
setInterval(()=>{
  const now=performance.now(),dt=Math.min(.5,(now-strainT)/1000);strainT=now;
  if(!map||cleared||menuOpen||document.hidden||t0==null)return;
  const s=supplyState(),over=Math.min(CONFIG.strain.maxRate,Math.max(0,s.load-s.cap)/s.cap+(s.cut.length?.5:0));
  strain=over>0?strain+dt*over/rules.breakTime:Math.max(0,strain-dt/CONFIG.strain.recover);
  if(strain>=1){strain=1;showStrain();breakRealm();return}
  showStrain();
},100);
function breakRealm(reason){
  window.FNA&&FNA.hit('snap');cleared=true;broken=true;$('clock').classList.remove('run');
  const secs=Math.max(0,elapsed())/1000,{T}=map;
  // every tile you held shatters outward from the capital
  const c=T[map.capital];let k=0;
  for(const p of [...$('paint').children]){const t=T[+p.dataset.i];if(!t)continue;
    fracture(t,'#e3201b',2,Math.min(.7,Math.hypot(t.cx-c.cx,t.cy-c.cy)/800),34);p.remove();k++}
  $('border').setAttribute('d','');$('bh').setAttribute('d','');$('front').setAttribute('d','');$('pips').innerHTML='';
  tone(220,40,1.1);setTimeout(()=>tone(110,30,.9),180);try{navigator.vibrate?.([60,40,90])}catch(e){}
  showBreak(reason,secs);
  stats(reason==='time'?'The hardcore clock ran out.':reason==='raid'?'A second town fell to raiders. The realm is overrun.':'Overstretched too long. The realm broke.');
}
(function loop(){setTimeout(loop,rules?rules.collapseEvery:2000);
  if(!map||cleared||menuOpen||document.hidden)return;
  const s=supplyState();
  if(s.cut.length)s.cut.forEach(collapse);
  else if(s.strained.length)collapse(s.strained[0]);
  else return;
  tone(150,70,.5);try{navigator.vibrate?.([20,30,20])}catch(e){}
  drawEdges();refresh();stats(s.cut.length?`Lost ${s.cut.length} cut-off tiles.`:'A tile at the edge of your supply collapsed.');
})();

// Hardcore preview: count down over the open map, then drop the fog
function startPreview(){
  previewing=true;updateFog();let n=CONFIG.hardcore.preview;const c=$('count');c.hidden=false;   // the map lies open until the count is done
  const step=()=>{
    if(n<=0){c.hidden=true;previewing=false;updateFog();stats('Fog is down. Find the towns you memorized.');return}
    c.innerHTML=`<span>${n}</span>`;tone(660,660,.08);n--;previewTimer=setTimeout(step,1000);
  };
  step();
}
function updateFog(){
  const fog=$('fog');if(!fog)return;
  if(!hard||previewing){fog.innerHTML='';fogEls=null;return}
  const{T}=map,add=[];
  for(const i of owned){if(!explored.has(i)){explored.add(i);add.push(i)}for(const k of T[i].nb)if(!explored.has(k)){explored.add(k);add.push(k)}}
  if(!fogEls){
    fogEls=new Map();const NS='http://www.w3.org/2000/svg';
    T.forEach((t,i)=>{if(explored.has(i))return;const p=document.createElementNS(NS,'path');p.setAttribute('d',t.path);fog.appendChild(p);fogEls.set(i,p)});
    return;
  }
  for(const i of add){const p=fogEls.get(i);if(p){fogEls.delete(i);p.classList.add('lift');setTimeout(()=>p.remove(),450)}}
}
function drawEdges(){
  const{T,P,edges}=map,pt=i=>P[i][0].toFixed(1)+' '+P[i][1].toFixed(1);
  let b='';for(const e of edges)if(owned.has(e.a)!==owned.has(e.b))b+=`M${pt(e.u)}L${pt(e.w)}`;
  $('border').setAttribute('d',b);$('bh').setAttribute('d',b);
  let f='';T.forEach((t,i)=>{if(claimable(i))f+=t.path});
  $('front').setAttribute('d',f);
  // cost marks on every tile you could claim next: one small triangle per supply it would cost to hold
  let pp='';T.forEach((t,i)=>{if(!claimable(i))return;const c=TER[t.type].cost||1,y=(map.towns.includes(i)?t.cy+17:t.cy).toFixed(1);
    for(let k=0;k<c;k++){const x=t.cx+(k-(c-1)/2)*11;pp+=`<path d="M${(x-4.8).toFixed(1)} ${(+y+4).toFixed(1)}L${x.toFixed(1)} ${(+y-4.6).toFixed(1)}L${(x+4.8).toFixed(1)} ${(+y+4).toFixed(1)}Z"/>`}});
  $('pips').innerHTML=pp;
  // towns: a triangle inside a triangle. Open ones pulse outward, held ones are green, raided ones crimson.
  const tri=(x,y,r)=>`M${(x-r*.87).toFixed(1)} ${(y+r*.5).toFixed(1)}L${x.toFixed(1)} ${(y-r).toFixed(1)}L${(x+r*.87).toFixed(1)} ${(y+r*.5).toFixed(1)}Z`;
  $('towns').innerHTML=map.towns.map((i,k)=>{const t=T[i],x=t.cx,y=t.cy+2,st=owned.has(i)?'held':raid&&raid.occupied===i?'taken':'open';
    return(st==='open'?`<path class="tring" d="${tri(x,y,13)}" style="animation-delay:${(k*.27).toFixed(2)}s"/>`:'')+
      `<path class="tout ${st}" d="${tri(x,y,13)}"/><path class="tin ${st}" d="${tri(x,y+1.5,5.5)}"/>`}).join('');
  drawRaid();
  if(hard)updateFog();
}
function stats(msg){
  const towns=map.towns.filter(i=>owned.has(i)).length;
  $('info').innerHTML=`${msg} <span class="hold">Holding <b>${owned.size}</b> tiles · towns <b>${towns}/${map.towns.length}</b></span>`;
}
function tone(f0,f1,dur){
  if(!soundOn)return;
  try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;
    o.type='sawtooth';o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+dur);
    g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.05,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+dur);
    o.connect(g).connect(ac.destination);o.start(n);o.stop(n+dur+.02)}catch(e){}
}
function describe(i){
  const{T,capital,towns}=map,t=T[i],ty=TER[t.type];
  const what=i===capital?'Capital':towns.includes(i)?`Town on ${ty.name.toLowerCase()}`:ty.name;
  return`<b>${what}</b>, ${t.h<0?'depth '+(-t.h).toLocaleString():t.h.toLocaleString()} m`;
}
// soft rising notes while you paint in one stroke
function blip(n){
  if(!soundOn)return;
  try{
    ac=ac||new(window.AudioContext||window.webkitAudioContext)();
    const notes=[0,2,4,7,9],semi=notes[n%5]+12*Math.min(2,Math.floor(n/5)),o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime;
    o.type='triangle';o.frequency.value=294*2**(semi/12);
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.11,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+.22);
    o.connect(g).connect(ac.destination);o.start(now);o.stop(now+.24);
  }catch(e){}
}
function claim(i,from){
  const{T,P}=map,t=T[i];owned.add(i);
  if(t0==null){t0=performance.now();$('clock').classList.add('run');tickClock();firstClaim()}
  note(0,i);
  // paint grows out of the edge it shares with the land it came from
  const src=from!=null&&t.nb.includes(from)?from:t.nb.find(k=>owned.has(k)&&k!==i);
  let ox=t.cx,oy=t.cy;
  if(src!=null){const sh=t.v.filter(v=>T[src].v.includes(v));if(sh.length===2){ox=(P[sh[0]][0]+P[sh[1]][0])/2;oy=(P[sh[0]][1]+P[sh[1]][1])/2}}
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d',t.path);p.dataset.i=i;p.setAttribute('class','new');p.style.transformOrigin=`${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
  p.addEventListener('animationend',()=>p.classList.remove('new'),{once:true});
  $('paint').appendChild(p);
  // the tile's own outline echoes outward twice
  for(const delay of[0,.12]){
    const r=document.createElementNS('http://www.w3.org/2000/svg','path');
    r.setAttribute('d',t.path);r.setAttribute('class','echo');
    r.style.transformOrigin=`${t.cx.toFixed(1)}px ${t.cy.toFixed(1)}px`;r.style.animationDelay=delay+'s';
    $('fx').appendChild(r);setTimeout(()=>r.remove(),800);
  }
  const now=performance.now();if(now-lastBlip>45){blip(combo);lastBlip=now}combo++;
  try{navigator.vibrate?.(8)}catch(e){}
  pendingMsg=map.towns.includes(i)?`Took a town. +${rules.perTown} supply.`:`Claimed ${describe(i)}. Costs ${TER[t.type].cost} supply.`;
  schedule();
}
// borders, frontier, supply and the message redraw once per frame, however many tiles a fast drag claims
let lastBlip=0,pendingMsg='',queued=false;
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(!map)return;drawEdges();refresh();if(pendingMsg)stats(pendingMsg);pendingMsg='';schedSave()})}
// Hit testing in map coordinates: a coarse grid of buckets, then an exact inside-triangle check.
let hitGrid=null;const HB=40;
function buildHits(){
  const{T,P}=map,gw=Math.ceil(map.w/HB),gh=Math.ceil(map.h/HB),g=Array.from({length:gw*gh},()=>[]);
  T.forEach((t,i)=>{if(t.out)return;const xs=t.v.map(v=>P[v][0]),ys=t.v.map(v=>P[v][1]);
    for(let y=Math.max(0,Math.floor(Math.min(...ys)/HB));y<=Math.min(gh-1,Math.floor(Math.max(...ys)/HB));y++)
      for(let x=Math.max(0,Math.floor(Math.min(...xs)/HB));x<=Math.min(gw-1,Math.floor(Math.max(...xs)/HB));x++)g[y*gw+x].push(i)});
  hitGrid={g,gw,gh};
}
function tileAtMap(x,y){
  if(!hitGrid||x<0||y<0||x>=map.w||y>=map.h)return -1;
  const{T,P}=map;
  for(const i of hitGrid.g[Math.floor(y/HB)*hitGrid.gw+Math.floor(x/HB)]){
    const[a,b,c]=T[i].v.map(v=>P[v]),s=(p,q)=>(q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]);
    const d1=s(a,b),d2=s(b,c),d3=s(c,a);if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)))return i;
  }
  return -1;
}
const toMap=e=>{const m=svg.getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return[p.x,p.y]};
let last=null,lastPt=null;
let bumped=new Set();
// Dragging onto a tile that isn't touching your land yet: paint the shortest open way to it (up to 4 tiles),
// so a stroke flows around a lake or a ridge instead of dying on it. Blocked ground gives a soft knock.
function routeTo(i,max=4){
  const{T}=map,prev=new Map(),q=[];
  for(const o of owned)for(const k of T[o].nb)if(claimable(k)&&!prev.has(k)){prev.set(k,o);q.push([k,1])}
  for(let h=0;h<q.length;h++){const[j,d]=q[h];if(j===i){const path=[];let c=i;while(!owned.has(c)){path.push(c);c=prev.get(c)}return path.reverse()}
    if(d>=max)continue;
    for(const k of T[j].nb)if(!owned.has(k)&&!prev.has(k)&&!T[k].out&&TER[T[k].type].walk&&map.steps[k]>=0){prev.set(k,j);q.push([k,d+1])}}
  return null;
}
function bump(i){
  if(bumped.has(i))return;bumped.add(i);
  const t=map.T[i],NS='http://www.w3.org/2000/svg',p=document.createElementNS(NS,'path');
  p.setAttribute('d',t.path);p.setAttribute('class','bump');p.style.transformOrigin=`${t.cx.toFixed(1)}px ${t.cy.toFixed(1)}px`;
  $('fx').appendChild(p);setTimeout(()=>p.remove(),420);
  tone(95,70,.12);try{navigator.vibrate?.(14)}catch(e){}
  stats(`${describe(i)}. Blocked. Go around it.`);
}
function visit(i){
  if(i<0||i===last)return;
  if(claimable(i)){claim(i,last);last=i;return}
  if(owned.has(i)){last=i;return}
  const t=map.T[i];
  if(occupiedLock(i)){bump(i);stats('Raided town. Take every other town first.');return}
  if(!TER[t.type].walk||map.steps[i]<0){bump(i);return}
  const path=routeTo(i);if(path){let from=last;for(const k of path){claim(k,from);from=k}last=i}
}
svg.addEventListener('pointerdown',e=>{
  if(cleared||previewing||menuOpen)return;const pt=toMap(e);if(!pt)return;const i=tileAtMap(pt[0],pt[1]);if(i<0)return;
  combo=0;last=null;lastPt=pt;bumped=new Set();
  if(claimable(i)){painting=true;try{svg.setPointerCapture(e.pointerId)}catch(_){}claim(i);last=i;e.preventDefault()}
  else if(owned.has(i)){painting=true;last=i;try{svg.setPointerCapture(e.pointerId)}catch(_){}stats(`${describe(i)}. Yours. Drag outward to keep painting.`)}
  else{const t=map.T[i];if(!TER[t.type].walk||map.steps[i]<0)bump(i);else{const path=routeTo(i);if(path){painting=true;try{svg.setPointerCapture(e.pointerId)}catch(_){}let from=null;for(const k of path){claim(k,from);from=k}last=i}else stats(`${describe(i)}. Too far from your land.`)}}
});
svg.addEventListener('pointermove',e=>{
  if(!painting)return;
  // use every sample the device recorded, and walk the line between them so a fast swipe never skips a tile
  const evs=e.getCoalescedEvents?.()||[];
  for(const ev of evs.length?evs:[e]){
    const pt=toMap(ev);if(!pt)continue;
    const[x0,y0]=lastPt||pt,dx=pt[0]-x0,dy=pt[1]-y0,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/6));
    for(let k=1;k<=n;k++)visit(tileAtMap(x0+dx*k/n,y0+dy*k/n));
    lastPt=pt;
  }
});
const stop=()=>{painting=false;last=null;lastPt=null};
svg.addEventListener('pointerup',stop);svg.addEventListener('pointercancel',stop);
$('reset').addEventListener('click',()=>{
  if(cleared||previewing||menuOpen)return;owned=new Set([map.capital]);if(t0!=null)note(2,0);
  if(hard){explored=new Set();fogEls=null;$('fog').innerHTML=''}   // fog comes back: no peeking at ground you lost
  $('paint').innerHTML=`<path data-i="${map.capital}" d="${map.T[map.capital].path}"/>`;drawEdges();refresh();stats('Back to the capital. The clock keeps running.');schedSave();
});

/* ---------- keyboard: arrows walk a cursor over the map, Enter claims ---------- */
let kbAt=-1;
function drawKb(){$('kb').setAttribute('d',kbAt<0?'':map.T[kbAt].path)}
svg.addEventListener('keydown',e=>{
  if(menuOpen||cleared||previewing)return;
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(dir){
    e.preventDefault();if(kbAt<0)kbAt=map.capital;const c=map.T[kbAt];let best=-1,bs=1e9;
    map.T.forEach((t,i)=>{if(t.out||i===kbAt)return;const x=t.cx-c.cx,y=t.cy-c.cy,al=x*dir[0]+y*dir[1],off=Math.abs(x*dir[1])+Math.abs(y*dir[0]);if(al<=3||off>al*1.4)return;const s=al+off*1.5;if(s<bs){bs=s;best=i}});
    if(best>=0)kbAt=best;drawKb();
    const t=map.T[kbAt];stats(`${describe(kbAt)}. ${owned.has(kbAt)?'Yours.':claimable(kbAt)?`Costs ${TER[t.type].cost}. Enter claims it.`:TER[t.type].walk?'Not next to your land.':'Blocked.'}`);
  }else if((e.key==='Enter'||e.key===' ')&&kbAt>=0){e.preventDefault();last=null;combo=0;bumped=new Set();visit(kbAt);last=null}
});
svg.addEventListener('blur',()=>{kbAt=-1;if(map)drawKb()});

/* ---------- which run ---------- */
const randomSeed=()=>String(10000000+Math.random()*90000000|0),clean=s=>String(s).replace(/\D/g,'').slice(0,12);
function setHash(){try{const h=mode==='daily'?(cur===today()&&stage===1?'daily':`daily-${cur}-${stage}`):`${cur}-${stage}`;if(location.hash.slice(1)!==h)history.replaceState(null,'','#'+h)}catch(e){}}
function parse(s){
  const st=(v,n)=>Math.max(1,Math.min(n,+(v||1))),d=/^daily(?:-(\d{8}))?(?:-(\d{1,2}))?$/.exec(s||''),m=/^(\d{1,12})(?:-(\d{1,2}))?$/.exec(s||'');
  return d?{seed:d[1]||today(),stage:st(d[2],CONFIG.daily.stages.length),mode:'daily'}:m?{seed:m[1],stage:st(m[2],CONFIG.stages.count),mode:'run'}:null;
}
function go(seed,st=1,md='run',anim=true){
  seed=clean(seed)||randomSeed();
  if(st===1||seed!==cur||md!==mode){times=[];losses=[];logs=[];runId=null;runP=null;hardLeft=0}
  gen(seed,{anim,st,md});setHash();
}
const follow=()=>{const p=parse(location.hash.slice(1));if(p&&(p.seed!==cur||p.stage!==stage||p.mode!==mode))go(p.seed,p.stage,p.mode)};
addEventListener('hashchange',follow);
$('nextBtn').addEventListener('click',()=>{
  if(broken&&hard)go(cur,1,mode);else if(broken)gen(cur,{anim:true});
  else if(stage>=stageCount())go(randomSeed());else go(cur,stage+1,mode);
});
$('retry').addEventListener('click',()=>{const h=hardLeft;gen(cur,{anim:true,bank:hard?hardBank:0});hardLeft=h});
$('new').addEventListener('click',()=>{closeMenu();go(randomSeed())});
$('daily').addEventListener('click',()=>{
  const s=savedRun('day');closeMenu();
  if(s&&!!s.hard===hard&&!!s.shifting===shifting)resume(s);else go(today(),1,'daily');
});
let contRun=null;   // what Continue picks up when the page has just opened
$('cont').addEventListener('click',()=>{const s=contRun;contRun=null;closeMenu();if(s)resume(s)});
$('menuBtn').addEventListener('click',openMenu);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){if(!menuOpen)openMenu();else if(!$('cont').hidden)$('cont').click()}});
// leaving the tab pauses the game and saves it
document.addEventListener('visibilitychange',()=>{if(document.hidden&&map){if(!menuOpen&&!cleared)openMenu();else saveNow()}});
addEventListener('pagehide',saveNow);

/* ---------- the daily on the shared board ---------- */
let runP=null;
const firstKey=(d=cur)=>'first:daily-'+d;
function firstClaim(){
  if(mode!=='daily'||shifting||stage!==1||!Net?.on||cur!==today()||store.get(firstKey()))return;
  runP=Net.start(cur,hard).then(id=>{runId=id;saveNow();return id}).catch(()=>null);
}
async function sendRun(broke,ms){
  const box=$('rank');box.hidden=false;box.textContent='Sending to the board…';
  const id=runId||await runP,body={ms,broke,stages:times.slice(0,broke?broke-1:stageCount()).map((s,k)=>({ms:Math.round(s*1000),log:logs[k]}))};
  if(!id){box.textContent='The board could not be reached when this daily started, so it stays on this device.';return}
  const send=async()=>{
    try{showRank(await Net.finish(id,body),id)}
    catch(e){box.textContent=e.refused?`The board didn't accept this run: ${e.message}`:'The board could not be reached. ';if(!e.refused){const b=btn('Try again',()=>{box.textContent='Sending…';send()});box.append(b)}}
  };
  send();
}
const btn=(t,f)=>{const b=document.createElement('button');b.type='button';b.className='sec';b.textContent=t;b.addEventListener('click',f);return b};
function showRank(r,id){
  const box=$('rank');box.textContent='';lastRank=r;
  const p=document.createElement('p'),b=document.createElement('b');
  b.textContent=r.count<2?'You are the first one in today.':r.beat>=50?`Better than ${r.beat}% of today's players.`:`${r.count-r.place} player${r.count-r.place===1?'':'s'} behind you, ${r.place-1} ahead.`;
  p.append(b);if(r.count>1&&r.avg)p.append(` The average finish is ${fmt(r.avg/1000)}.`);box.append(p);
  if(r.count>1)box.append(Net.histogram(r));
  if(r.saved){const a=document.createElement('a');a.href='../board/'+(hard?'#hardcore':'');a.textContent=`You're #${r.place} of ${r.count}. See the board`;box.append(a)}
  else{
    const f=document.createElement('form');f.className='namer';f.innerHTML='<label for="nm">Put a name on it to join the board</label><div><input id="nm" maxlength="16" autocomplete="nickname" spellcheck="false" placeholder="Player name"><button class="fb" type="submit">Save score</button></div><p class="err" role="alert"></p>';
    f.addEventListener('submit',async e=>{e.preventDefault();const er=f.querySelector('.err');er.textContent='';
      try{if(!Net.me())await Net.create(f.nm?.value??f.querySelector('input').value);const x=await Net.claim(id);showRank(x,id);if(Net.fresh())openAccount()}catch(x){er.textContent=x.message}});
    if(Net.me()){f.querySelector('input').hidden=true;f.querySelector('label').textContent=`Save it as ${Net.me().name}`}
    box.append(f);
  }
}

/* ---------- end of a stage ---------- */
let lastResult=null,lastRank=null;
function splitBars(n){
  const max=Math.max(...times.filter(v=>v!=null),1);
  $('splits').innerHTML=Array.from({length:n},(_,k)=>{const v=times[k],br=broken&&k===stage-1;
    return`<li class="${br?'br':v==null?'no':''}"><i style="height:${br?100:v==null?8:Math.max(8,v/max*100)}%"></i><span>${br?'broke':v==null?'·':fmt(v)}</span></li>`}).join('');
}
function streak(){let n=0;const d=new Date();for(let k=0;k<400;k++){const s=dayOf(d),has=[false,true].some(h=>store.get(firstKey(s),h,false));if(has)n++;else if(k)break;d.setDate(d.getDate()-1)}return n}
function untilNext(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n;return`${Math.floor(m/36e5)}h ${Math.floor(m%36e5/6e4)}m`}
function endCard(title,big,text){
  $('clearT').textContent=title;$('clearTime').textContent=big;$('clearP').textContent=text;$('rank').hidden=true;$('rank').textContent='';
  splitBars(stageCount());$('splits').hidden=mode!=='daily'&&stage<stageCount()&&!broken;
}
function showWin(secs,total,n,last,full){
  const mk='best:'+(mode==='daily'?'daily-':'')+cur+'-'+stage,best=store.get(mk),isBest=best==null||secs<best;if(isBest)store.set(mk,secs);
  const say=[];let official=false;
  if(last&&full){
    const rk=(mode==='daily'?'daily-':'run-')+cur,rb=store.get('best:'+rk);if(rb==null||total<rb)store.set('best:'+rk,total);
    if(mode==='daily'){
      let first=store.get(firstKey());official=first==null;
      if(official){first={total,times:times.slice(0,n),losses:losses.slice(0,n)};store.set(firstKey(),first)}
      lastResult=first;const st=streak();
      say.push(official?(cur===today()?'Your official time for today.':`Your official time for ${niceDate(cur)}.`):`Practice. ${first.broke?`Officially you broke on stage ${first.broke}.`:`Your official time is ${fmt(first.total)}.`}`);
      if(st>1&&!shifting)say.push(`${st} days in a row.`);if(cur===today())say.push(`Next daily in ${untilNext()}.`);
    }else say.push(rb!=null&&total>=rb?`Your best on this seed is ${fmt(rb)}.`:'Your best run on this seed.');
  }else if(last)say.push('Some stages were skipped, so this run has no total.');
  else{
    if(best!=null)say.push(isBest?'New best on this map.':`Best on this map ${fmt(best)}.`);
    say.push(lost?`${lost} tile${lost>1?'s':''} fell.`:'Nothing fell.');if(stage>1)say.push(`Run so far ${fmt(total)}.`);
  }
  if(hard){hardLeft=Math.max(0,hardBank-secs);say.push(last?`${fmt(hardLeft)} left on the clock.`:`${fmt(hardLeft)} left, plus ${fmt(F.stageRules(mode,stage+1).hardLimit)} for the next stage.`)}
  endCard(last?(mode==='daily'?'Daily held':'Run held'):`Stage ${stage} held`,fmt(last&&full?total:secs),say.join(' '));
  if(official&&(runId||runP))sendRun(0,Math.round(times.reduce((s,v)=>s+Math.round(v*1000),0)));
  $('nextBtn').textContent=last?(mode==='daily'?'Play a run':'New run'):`Stage ${stage+1}`;
  $('share').hidden=!(mode==='daily'&&last&&full);
  // a daily's official try has no do-overs, so Retry waits until that is on the books
  $('retry').hidden=mode==='daily'&&!store.get(firstKey());
  // save the start of the next stage, or clear the slot when the run is over
  prefs.set(slot(),last?undefined:{...snapshot(),stage:stage+1,mid:undefined,hardBank:0});
  setTimeout(()=>{if(cleared){$('clear').hidden=false;$('nextBtn').focus({preventScroll:true})}},650);
}
function showBreak(reason,secs){
  let text=`Your realm held for ${fmt(secs)}.`,official=false;
  if(mode==='daily'&&played(stage-1)){
    let first=store.get(firstKey());official=first==null;
    if(official){first={broke:stage,total:before()+secs,times:times.slice(0,stage-1),losses:losses.slice(0,stage-1)};store.set(firstKey(),first);text+=' That was your official daily.'}
    else text+=first.broke?` Officially you broke on stage ${first.broke}.`:` Your official time is ${fmt(first.total)}.`;
    lastResult=first;
  }
  times.length=Math.min(times.length,stage-1);
  endCard(reason==='time'?'Out of time':reason==='raid'?'Overrun':'Broken',`Stage ${stage}`,text);
  if(official&&(runId||runP))sendRun(stage,Math.round((before()+secs)*1000));
  $('clear').classList.add('broke');$('nextBtn').textContent=hard?'Restart run':'Retry stage';
  $('share').hidden=mode!=='daily'||!store.get(firstKey());$('retry').hidden=true;
  // a broken run can be picked up at this stage again, except in hardcore
  prefs.set(slot(),hard||mode==='daily'?undefined:{...snapshot(),mid:undefined});
  setTimeout(()=>{if(broken){$('clear').hidden=false;$('nextBtn').focus({preventScroll:true})}},1000);
}
function shareText(){
  const r=lastResult,n=CONFIG.daily.stages.length,tags=[hard&&'hardcore',shifting&&'shifting'].filter(Boolean).join(', ');
  const row=Array.from({length:n},(_,k)=>r.broke?(k<r.broke-1?'▲':k===r.broke-1?'▼':'△'):'▲').join('');
  const home=/^https?:$/.test(location.protocol)&&document.documentElement.dataset.site?new URL('../',location.href).href.split('#')[0]:'';
  return[`Fractal ${niceDate(cur)}${tags?` (${tags})`:''}`,`${row} ${r.broke?`broke on stage ${r.broke}`:fmt(r.total)}`,lastRank&&lastRank.count>1&&lastRank.beat>=50?`better than ${lastRank.beat}% of players`:'',home].filter(Boolean).join('\n');
}
$('share').addEventListener('click',async()=>{
  const b=$('share'),text=shareText(),flash=t=>{b.textContent=t;setTimeout(()=>b.textContent='Share',1600)};
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text);flash('Copied')}catch(e){flash('Copy blocked')}
});

/* ---------- options ---------- */
function showSound(){$('sound').setAttribute('aria-pressed',soundOn);$('sound').setAttribute('aria-label',soundOn?'Sound on':'Sound off');$('sound').title=soundOn?'Sound on':'Sound off'}
$('sound').addEventListener('click',()=>{soundOn=!soundOn;showSound();prefs.set('sound',soundOn);if(soundOn)blip(2)});
function showMods(){$('hard').setAttribute('aria-pressed',hard);$('shift').setAttribute('aria-pressed',shifting)}
$('hard').addEventListener('click',()=>{hard=!hard;showMods();prefs.set('hard',hard);showMenuState()});
$('shift').addEventListener('click',()=>{shifting=!shifting;showMods();prefs.set('shifting',shifting);showMenuState()});
const COLORS=[['#c6ff3d','Lime'],['#3de0ff','Cyan'],['#ff4fd8','Magenta'],['#ffb000','Amber'],['#f4f1ea','Bone']];
function setPaint(c){document.documentElement.style.setProperty('--paint',c);prefs.set('paint',c);
  $('colors').innerHTML=COLORS.map(([v,n])=>`<button type="button" role="radio" aria-label="${n}" aria-checked="${v===c}" data-c="${v}" style="--c:${v}"></button>`).join('')}
$('colors').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(b){setPaint(b.dataset.c);$('colors').querySelector('[aria-checked=true]').focus()}});
// capital marks, drawn as one stroke around 0,0
const poly=(n,r,rot=0)=>Array.from({length:n+1},(_,k)=>{const a=(k/n)*2*Math.PI+rot;return(k?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1)}).join('');
const MARKS={
  Spiral:Array.from({length:61},(_,k)=>{const a=k/60*Math.PI*4.2,r=1+a*.8;return(k?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1)}).join(''),
  Keep:'M-8 9V-8H-4V-4H-2V-8H2V-4H4V-8H8V9ZM-2 9V4H2V9',
  Sun:poly(20,4.6)+Array.from({length:8},(_,k)=>{const a=k*Math.PI/4;return`M${(Math.cos(a)*7.6).toFixed(1)} ${(Math.sin(a)*7.6).toFixed(1)}L${(Math.cos(a)*11).toFixed(1)} ${(Math.sin(a)*11).toFixed(1)}`}).join(''),
  Prism:'M0 -10L9 5L0 10L-9 5ZM0 -10V10M-9 5L0 2L9 5',
  Star:Array.from({length:11},(_,k)=>{const a=k*Math.PI/5-Math.PI/2,r=k%2?4.4:10.5;return(k?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1)}).join('')};
let mark=prefs.get('mark','Spiral');if(!MARKS[mark])mark='Spiral';
function drawCapital(){const c=map.T[map.capital],d=MARKS[mark];$('cap').innerHTML=`<g transform="translate(${c.cx.toFixed(1)} ${c.cy.toFixed(1)})"><path class="u" d="${d}"/><path class="o" d="${d}"/></g>`}
function setMark(m){mark=m;prefs.set('mark',m);$('marks').innerHTML=Object.entries(MARKS).map(([n,d])=>`<button type="button" role="radio" aria-label="${n}" aria-checked="${n===m}" data-m="${n}"><svg viewBox="-14 -14 28 28"><path d="${d}"/></svg></button>`).join('');if(map&&$('cap'))drawCapital()}
$('marks').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b){setMark(b.dataset.m);$('marks').querySelector('[aria-checked=true]').focus()}});
$('biome').innerHTML='<option value="">Biome from the seed</option>'+BIOMES.map(b=>`<option value="${b.id}">${b.name}</option>`).join('');
$('biome').addEventListener('change',e=>{force=e.target.value;if(map)repaint()});
$('f').addEventListener('submit',e=>{e.preventDefault();const s=clean($('seed').value);if(!s)return;closeMenu();go(s)});
$('copy').addEventListener('click',async()=>{const b=$('copy');try{await navigator.clipboard.writeText(clean($('seed').value)||cur);b.textContent='Copied'}catch(_){b.textContent='Copy blocked'}setTimeout(()=>b.textContent='Copy',1500)});

/* ---------- menu state ---------- */
function showMenuState(){
  const f=store.get(firstKey(today())),d=savedRun('day'),st=streak();
  $('dailyS').textContent=f?(f.broke?`Broke on stage ${f.broke}. Play again for practice`:`${fmt(f.total)} today. Play again for practice`):d&&!!d.hard===hard&&!!d.shifting===shifting?`Resume at stage ${d.stage} of ${CONFIG.daily.stages.length}`:`5 stages, one try that counts${st>1?`. ${st} day streak`:''}`;
  $('modS').textContent=hard&&shifting?'One clock, fog, and ground that moves.':hard?'One clock for the whole run, and fog after a 3 second look.':shifting?'Tiles trade places while you play. Not ranked on the board.':'';
  if(Net?.on){const me=Net.me();$('acct').hidden=false;$('acct').textContent=me?me.name:'Make a player name'}
}
/* ---------- account ---------- */
function openAccount(){const d=$('acctBox');Net.panel(d.querySelector('div'));if(!d.open)d.showModal()}
$('acct').addEventListener('click',openAccount);
$('acctX').addEventListener('click',()=>$('acctBox').close());
Net?.changed(()=>showMenuState());

/* ---------- fit the whole map on screen ---------- */
function fit(){
  if(!map)return;
  const w=$('wrap'),top=w.getBoundingClientRect().top+scrollY,info=innerHeight<=480?8:innerHeight>innerWidth?64:42;
  const mw=Math.max(260,(innerHeight-top-info)*map.w/map.h)+'px';w.style.maxWidth=mw;$('hud').style.maxWidth=mw;$('info').style.maxWidth=mw;
}
let fitT=0;addEventListener('resize',()=>{fit();clearTimeout(fitT);fitT=setTimeout(()=>{syncTurn();fit()},160)});
document.addEventListener('fullscreenchange',()=>{$('fs').textContent=document.fullscreenElement?'Exit full screen':'Full screen'});
$('fs').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){$('fs').hidden=true}});
if(!document.documentElement.requestFullscreen)$('fs').hidden=true;

/* ---------- start ---------- */
showSound();showMods();setPaint(prefs.get('paint','#c6ff3d'));setMark(mark);
$('how').open=!prefs.get('seen',false);prefs.set('seen',true);
{
  const p=parse(location.hash.slice(1)),d=savedRun('day'),r=savedRun('run');
  const match=p&&[d,r].find(s=>s&&s.seed===p.seed&&s.mode===p.mode&&(s.stage===p.stage||p.mode==='daily'));
  contRun=match||(p?null:d||r);
  if(p&&!match){go(p.seed,p.stage,p.mode,false);$('cont').hidden=false;$('cont').textContent=p.mode==='daily'&&p.seed===today()?"Play today's daily":'Play this map'}
  else{
    if(contRun){$('cont').hidden=false;$('cont').textContent=`Continue ${contRun.mode==='daily'?'daily':'run'}, stage ${contRun.stage}`}
    gen(randomSeed());   // something to stand on behind the menu
  }
  showMenuState();
}
if(document.documentElement.dataset.site&&'serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{});
/* a glint of light goes over the ground now and then, triangle by triangle */
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{if(!map||document.hidden||menuOpen||previewing)return;const T=map.T,a=T[Math.random()*T.length|0];if(!a||a.out)return;let L=[a],seen=new Set([a]);for(let q=0;q<7;q++){const l=L[L.length-1],n=l.nb.map(i=>T[i]).filter(t=>t&&!t.out&&!seen.has(t));if(!n.length)break;const t=n[Math.random()*n.length|0];seen.add(t);L.push(t)}L.forEach((t,i)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',t.path);p.setAttribute('fill','#fff');p.style.cssText='pointer-events:none;opacity:0';svg.append(p);p.animate([{opacity:0},{opacity:.3},{opacity:0}],{duration:620,delay:i*85,easing:'ease-out'}).onfinish=()=>p.remove()})},900);
}
