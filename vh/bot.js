// plays the fights with no screen. a person sees the move start, reacts late, and sometimes reads it wrong.
const fs=require('fs');const el=()=>new Proxy(function(){},{get:(t,k)=>k==='classList'?{toggle(){},add(){},remove(){}}:k==='style'?{setProperty(){}}:k==='querySelectorAll'?()=>[]:k==='querySelector'?()=>null:k===Symbol.toPrimitive?()=>'':k in t?t[k]:()=>{},set:()=>true});
const els={};global.document={getElementById:i=>els[i]||(els[i]=el()),addEventListener(){},createElement:el,fonts:{ready:new Promise(()=>{})},hidden:false};global.window=global;global.matchMedia=()=>({matches:false});global.localStorage={};global.addEventListener=()=>{};Object.defineProperty(global,'navigator',{value:{},configurable:true});global.location={protocol:'x'};const real=setTimeout;global.setTimeout=()=>0;global.clearTimeout=()=>{};global.innerWidth=1200;
let src=fs.readFileSync('/tmp/all.js','utf8').replace("const $=i=>document.getElementById(i),cv=$('c'),E=Engine(cv)","const $=i=>document.getElementById(i),cv=$('c'),E=null").replace("'use strict';",'');(0,eval)(src);const V=window.__vh;V.mute();
const G=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return u/6*2-1};
function play(k,P,tools,o={}){V.SV.won={};V.SV.tools=tools;V.fight(k,o);const f=V.F;let last=null,at=0,want=null,T=0,nextHit=0,seenCoat=0;while(!f.over&&T<260){T+=1/60;const a=f.a;
 if(a&&a!==last&&(a.ph==='tell')){last=a;const r=P.re+G()*P.sp;at=f.t+Math.max(.12,r);let k2=a.real;if(f.k==='flu'&&a.real!==a.k&&Math.random()<P.mis*3)k2=a.k;if(Math.random()<P.mis)k2='LRHD'[Math.random()*4|0];want={k:k2,a};
   // people wait for the swing, so they aim near the end of the tell
   const aim=f.t+a.d+(a.hold?a.hold*1.05+.27:0)+.15-.2+G()*P.time;if(!a.slip)at=Math.max(at,aim)}
 if(want&&f.t>=at){if(want.a.slip){want=null}else if(want.a.ph==='back'||f.a!==want.a){if(want.a.ph!=='back'||Math.random()<P.fool){}else want=null}if(want){const m={L:'R',R:'L',H:'D',D:Math.random()<.5?'L':'R'}[want.k];if(f.lock[m]){V.act(m);if(!f.lock[m]){V.act(m);want=null}else at=f.t+.1}else{V.act(m);want=null}}}
 if(f.locks&&!f.a)for(const q of 'LRD')if(f.lock[q]&&Math.random()<.12)V.act(q);
 if((f.open>0||f.vul>.12&&(!f.a||f.a.ph==='rest'||f.a.slip))&&f.t>nextHit+P.re*.35&&f.st>P.keep){V.act('S');nextHit=f.t+.27+Math.random()*.1}
 if(f.lights<=2&&f.fl>0&&f.drink<=0&&(f.vul>.4||f.open>1)&&Math.random()<.2)V.act('Q');
 if(f.mode==='shots'&&f.ring<G()*P.ring&&f.t>nextHit){V.act('S');nextHit=f.t+.5}
 if(f.fuel>=f.need&&Math.random()<P.torch)V.act('B');V.tick(1/60)}return[f.over,T,f.lights]}
const P={new:{re:.46,sp:.2,time:.3,mis:.2,fool:.85,ring:.32,torch:.012,keep:.6},ok:{re:.36,sp:.13,time:.2,mis:.09,fool:.5,ring:.2,torch:.03,keep:1.4},good:{re:.24,sp:.06,time:.07,mis:.015,fool:.2,ring:.08,torch:.1,keep:1.9}};
const TL=['pitch','salt','camphor','cloak','mirror','oil','hand','shoes','salts','bell','lolly','lamp'];
console.log('boss      '+Object.keys(P).map(x=>x.padEnd(26)).join(''));V.ORDERB.forEach((k,i)=>{let o=k.padEnd(10);for(const p in P){let w=0,t=0,l=0;const N=+process.argv[2]||120;for(let n=0;n<N;n++){const [r,T,L]=play(k,P[p],[...TL].sort(()=>Math.random()-.5).slice(0,i));if(r==='won'||(V.F.k==='yours'&&V.F.hp<=0)){w++;l+=L}t+=T}o+=(`${Math.round(w/N*100)}% won, ${Math.round(t/N)}s, ${(l/(w||1)).toFixed(1)}`).padEnd(26)}console.log(o)});process.exit()
