// plays the fights with no screen. a person sees the move start, reacts late, and sometimes reads it wrong.
const fs=require('fs');const el=()=>new Proxy(function(){},{get:(t,k)=>k==='classList'?{toggle(){},add(){},remove(){}}:k==='style'?{setProperty(){}}:k==='querySelectorAll'?()=>[]:k==='querySelector'?()=>null:k===Symbol.toPrimitive?()=>'':k in t?t[k]:()=>{},set:()=>true});
const els={};global.document={getElementById:i=>els[i]||(els[i]=el()),addEventListener(){},createElement:el,fonts:{ready:new Promise(()=>{})},hidden:false,querySelectorAll:()=>[]};global.window=global;global.matchMedia=()=>({matches:false});global.localStorage={};global.addEventListener=()=>{};Object.defineProperty(global,'navigator',{value:{},configurable:true});global.location={protocol:'x'};const real=setTimeout;global.setTimeout=()=>0;global.clearTimeout=()=>{};global.innerWidth=1200;
let src=fs.readFileSync('/tmp/all.js','utf8').replace("const $=i=>document.getElementById(i),cv=$('c'),E=Engine(cv)","const $=i=>document.getElementById(i),cv=$('c'),E=null").replace("'use strict';",'');(0,eval)(src);const V=window.__vh;V.mute();
const G=()=>{let u=0;for(let i=0;i<6;i++)u+=Math.random();return u/6*2-1};
const DFN=+(process.argv[3]??1),BUILD=process.argv[4];
/* a person moves when they see it, not when it lands. slow to react, and sometimes wrong */
function play(k,P,tools,o={}){V.SV.won={};V.SV.lo={};V.SV.df=DFN;V.SV.slow=DFN===0?1:0;V.SV.tools=tools;V.fight(k,o);const f=V.F;let last=null,want=null,at=0,T=0,nh=0,big=0;while(!f.over&&T<260){T+=1/60;const a=f.a;
 if(a&&a!==last&&a.ph==='tell'&&a.real&&!a.slip){last=a;let r=a.real;if(f.k==='flu'&&a.real!==a.k&&Math.random()<P.mis*2)r=a.k;if(Math.random()<P.mis)r='LRHD'[Math.random()*4|0];want={k:r,a};at=T+Math.max(.2,P.re+G()*P.sp);if(P.wait&&!a.hold)at=Math.max(at,T+(a.d+.15)/f.speed-P.wait+G()*.1)}
 if(want&&T>=at){if(f.a!==want.a)want=null;else{const m={L:'R',R:'L',H:'D',D:Math.random()<.5?'L':'R'}[want.k],was=f.lock[m]>0,X2=m=>Math.cos(f.tk||0)<0?({L:'R',R:'L'}[m]||m):m;V.act(X2(m));if(was)at=T+.13;else want=null}}
 if(f.locks&&!f.a)for(const q of 'LRD')if(f.lock[q]&&Math.random()<.1)V.act(q);
 if(big&&T>=big){V.release?.();big=0}
 if(!big&&!want&&(f.open>0||f.vul>.1||f.frz>0)&&T>nh&&f.mode!=='shots'){V.act('S');nh=T+P.hit+Math.random()*.12;if(P.big&&(f.open>1||f.vul>1)&&Math.random()<P.big)big=T+.56;else V.release?.()}
 if(f.lights<=2&&f.fl>0&&f.drink<=0&&(f.vul>.4||f.open>1)&&Math.random()<.2)V.act('Q');
 if(f.mode==='shots'&&f.ring<G()*P.ring&&T>nh){V.act('S');nh=T+.5}
 if(f.fuel>=f.need&&Math.random()<P.torch)V.act('B');V.tick(1/60)}return[f.over,T,f.lights]}
const P={new:{re:.52,sp:.2,mis:.13,hit:.38,ring:.32,torch:.012},ok:{re:.4,sp:.14,mis:.06,hit:.31,ring:.22,torch:.03,big:.15},good:{re:.3,sp:.08,mis:.02,hit:.27,ring:.1,torch:.1,big:.35,wait:.2}};
const TL=V.TOOL?Object.keys(V.TOOL):['pitch','salt','camphor','cloak','mirror','oil','hand','shoes','salts','bell','lolly','lamp'],N=+process.argv[2]||60;
if(BUILD){for(const t of['',...TL]){let o=(t||'nothing').padEnd(10);for(const k of['flu','vertigo','gout']){let w=0,s=0,l=0;for(let n=0;n<N;n++){const[r,T,L]=play(k,P.ok,t?[t]:[]);if(r==='won'){w++;s+=T;l+=L}}o+=`${k} ${Math.round(w/N*100)}% ${Math.round(s/(w||1))}s ${(l/(w||1)).toFixed(1)}   `}console.log(o)}process.exit()}
console.log('boss      '+Object.keys(P).map(x=>x.padEnd(26)).join(''));V.ORDERB.forEach((k,i)=>{let o=k.padEnd(10);for(const p in P){let w=0,t=0,l=0;for(let n=0;n<N;n++){const[r,T,L]=play(k,P[p],[...TL].sort(()=>Math.random()-.5).slice(0,i));if(r==='won'||(V.F.k==='yours'&&V.F.hp<=0)){w++;l+=L}t+=T}o+=(`${Math.round(w/N*100)}% won, ${Math.round(t/N)}s, ${(l/(w||1)).toFixed(1)}`).padEnd(26)}console.log(o)});process.exit()
