'use strict';
{
const N=['I','II','III','IV','V'],RANK={S:4,A:3,B:2,C:1};
let P;try{P=Object.assign({beaten:{},timer:false,openAll:false},JSON.parse(store.get('v1')||'{}'));if(!P.beaten||typeof P.beaten!=='object')P.beaten={}}catch(e){P={beaten:{},timer:false,openAll:false}}
const save=()=>store.set('v1',JSON.stringify(P));let S=null,comp;
const show=id=>{for(const i of['pick','duel','end'])$('#'+i).hidden=i!==id;document.body.classList.toggle('fighting',id==='duel');scrollTo(0,0)};
function list(){
  $('#optTimer').checked=P.timer;$('#optOpen').checked=P.openAll;
  $('#list').replaceChildren(...RIVALS.map((r,i)=>{const g=P.beaten[r.id],on=P.openAll||!i||P.beaten[RIVALS[i-1].id];
    return el('li',null,el('button',{class:'rival',disabled:!on,on:{click:()=>start(r)}},el('span','pic',drawn(Faces.RIVAL[r.id])),el('span','tx',el('h3',null,on?r.name:'Someone is waiting'),on?el('i',null,r.epithet):el('i',null,'Beat '+RIVALS[i-1].name+' first'),el('br'),on?r.tradition:''),el('span','st',g?el('b',null,g):null,g?'Beaten':on?'Fight':'')))}))}
$('#optTimer').onchange=e=>{P.timer=e.target.checked;save()};$('#optOpen').onchange=e=>{P.openAll=e.target.checked;save();list()};
const rule=()=>S.r.phases[S.ph].rule,ctx=()=>S&&S.line&&!S.over?{rule:rule(),line:S.line,usedWords:S.words,usedEnds:S.ends,momentum:S.mom,names:S.r.names}:null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,tk={},bk={};
const mood=(w,m,len=26)=>{const box=$(w==='r'?'#pr':'#py'),code=w==='r'?Faces.RIVAL[S.r.id]:myFace(),a=drawn(code,m);clearInterval(tk[w]);clearTimeout(bk[w]);box.replaceChildren(a);if(calm)return;
  if(m==='shout'){const b=drawn(code,'shut');b.style.display='none';box.append(b);let n=0;const N=Math.max(6,Math.round(len/3.2)),f=x=>{a.style.display=x?'none':'';b.style.display=x?'':'none'};tk[w]=setInterval(()=>{n++;f(n%2||Math.random()<.18);if(n>=N){clearInterval(tk[w]);if(w==='r')mood('r','shut')}},105)}
  else if(m==='shut'){const s=String(code),c=s.slice(0,3)+'2'+s.slice(4),lid=()=>{const b=drawn(c,'shut');b.style.display='none';box.append(b);a.style.display='none';b.style.display='';setTimeout(()=>{b.remove();a.style.display='';bk[w]=setTimeout(lid,1700+Math.random()*3600)},120)};if(!'23'.includes(s[3]))bk[w]=setTimeout(lid,900+Math.random()*2600)}};
const flinch=w=>{const n=$(w==='r'?'#pr':'#py').firstChild;n.classList.add('hitme')};
function start(r){
  stop();S={r,ph:0,idx:{},hp:r.hp,you:60,mom:0,words:new Set(),ends:new Set(),turns:0,best:0,log:[],line:null,over:false};show('duel');
  $('#nr').textContent=r.name;$('#lines').replaceChildren(el('div','about',el('p',null,r.blurb),el('p',null,el('b',null,r.stakes))));$('#log').scrollTop=0;
  mood('r','shut');mood('y','shut');bars();rules();
  comp=Composer($('#comp'),{ctx,onStrike:strike,hint:c=>c.rule.parry==='season'?`Stay in ${c.line.season}: ${SEASON_HINT[c.line.season]}`:parryHint(c)});comp.lock(true);const me=S;setTimeout(()=>S===me&&next(),500)}
function rules(){const r=rule(),b=(a,t)=>el('span',null,el('b',null,a+' '),t);$('#rules').replaceChildren(...[
  b('Block:',{rhyme:'rhyme their last word',mono:'hold the one rhyme, never repeat an end word',stave:'two words on their stave',season:'keep their season'}[r.parry]),b('Meter:',r.target?r.target+' syllables'+(r.split?', 7 and 7':''):'free'),r.weak&&b('Fears',r.weak),r.resist&&b('Shrugs off',r.resist),r.barb===2&&b('Barbs','sting double'),r.barb<0&&b('Barbs','are vulgar here'),r.turn===2&&b('Stolen words','hit double'),r.rebuttal&&b('But, yet, because','land'),r.allit===2&&b('Alliteration','hits double')].filter(Boolean))}
function bars(){const s=S,h=Math.max(0,s.hp),y=Math.max(0,s.you);$('#br').style.transform=`scaleX(${h/s.r.hp})`;$('#by').style.transform=`scaleX(${y/60})`;$('#hr').textContent=`${h} of ${s.r.hp}`;$('#hy').textContent=`${y} of 60`;[...$('#mom').children].forEach((d,i)=>d.classList.toggle('on',i<s.mom))}
const add=n=>{$('#lines').append(n);const l=$('#log');requestAnimationFrame(()=>l.scrollTop=l.scrollHeight)};
function next(){
  if(S.over)return;const f=S.hp/S.r.hp,np=S.r.phases.findIndex((p,i,a)=>f>p.above||i===a.length-1);
  if(np!==S.ph){S.ph=np;S.mom=0;rules();bars();if(S.r.phases[np].banner)add(el('p','news',S.r.phases[np].banner))}
  const L=S.r.phases[S.ph].lines,i=S.idx[S.ph]??Math.floor(Math.random()*L.length);S.idx[S.ph]=i+1;const raw=L[i%L.length];
  S.line=typeof raw==='string'?V.lineFrom(raw):V.lineFrom(raw.t,{stave:raw.stave||null,season:raw.season||null});S.ends.add(S.line.end);S.log.push(['r',S.line.text]);
  mood('r','shout',S.line.text.length);mood('y','shut');add(el('div','turn in',ribbon(S.line.text,{who:S.r.name,line:S.line,rule:rule()})));comp.lock(false);comp.focus();clock()}
async function strike(text){
  stop();const s=S,a=V.analyze(text,ctx()),k=a.parry.kind;s.turns++;s.log.push(['y',text]);comp.lock(true);s.line=null;
  s.hp-=a.dmg;s.best=Math.max(s.best,a.dmg);const inc=s.hp>0?Math.round(s.r.dmg*(1-a.parry.block)):0;s.you-=inc;s.mom=a.newMom;V.words(text).filter(w=>!V.STOP.has(w)).forEach(w=>s.words.add(V.stem(w)));s.ends.add(a.end);
  mood('y','shout',text.length);mood('r',a.dmg>=14||s.hp<=0?'hurt':'shut');flinch('r');if(inc)flinch('y');
  add(el('div','turn you in',ribbon(text,{who:'You',blue:true}),el('p','tally',el('b',null,'Hits for '+a.dmg),el('span',k==='perfect'?'ok':k==='slant'?'':'no',a.parry.label+'. '),s.hp<=0?`${s.r.name} has no answer. `:inc?el('span','no',`You take ${inc}. `):'Fully blocked. ',sum(a))));bars();
  setTimeout(()=>{if(S!==s)return;s.hp<=0?finish(true):s.you<=0?finish(false):next()},s.hp<=0||s.you<=0?1500:1100)}
let tick;const stop=()=>{clearInterval(tick);$('#timer').hidden=true};
function clock(){stop();if(!P.timer)return;const s=S,end=Date.now()+6e4;$('#timer').hidden=false;tick=setInterval(()=>{const l=end-Date.now();$('#timer i').style.transform=`scaleX(${Math.max(0,l/6e4)})`;
  if(l<=0){stop();if(S!==s||s.over)return;comp.lock(true);s.line=null;s.turns++;s.mom=0;s.you-=s.r.dmg;add(el('p','news',`Time ran out. You take ${s.r.dmg}.`));mood('y','hurt');bars();setTimeout(()=>S===s&&(s.you<=0?finish(false):next()),1000)}},200)}
function finish(won){
  const s=S,r=s.r,pct=Math.max(0,s.you)/60,g=won?(pct>=.75&&s.turns<=Math.ceil(r.hp/22)+1?'S':pct>=.5?'A':pct>=.25?'B':'C'):null,i=RIVALS.indexOf(r);s.over=true;stop();
  if(won&&!(RANK[P.beaten[r.id]]>=RANK[g])){P.beaten[r.id]=g;save()}
  const st=(b,t)=>el('span',null,el('b',null,String(b)),t),txt=s.log.map(([w,t])=>(w==='r'?r.name:'You')+': '+t).join('\n');
  $('#end').replaceChildren(el('div','after',el('div','pic'+(won?' win':''),won?drawn(myFace(),'shout',true):drawn(Faces.RIVAL[r.id])),el('div',null,el('h2',null,won?'The hall is yours':'The hall turns from you'),el('p',{style:'margin-top:12px;font-style:italic;font-size:1.25rem'},`${r.name}: “${won?r.yieldLine:r.winLine}”`),
    el('div','stats',g&&st(g,'Grade'),st(s.turns,'Exchanges'),st(s.best,'Best strike'),st(Math.max(0,s.you),'Nerve left')),
    el('div','row',won&&i<4?el('button',{class:'btn main',on:{click:()=>start(RIVALS[i+1])}},'Next rival'):won?el('a',{class:'btn main',href:'../index.html'},'Answer today\'s insult'):null,el('button',{class:'btn'+(won?'':' main'),on:{click:()=>start(r)}},'Fight again'),el('button',{class:'btn',on:{click:()=>{list();show('pick')}}},'Back to the gauntlet')),
    el('div','sheet whole',...s.log.map(([w,t])=>el('p',w,t.replace(/\s\/\s/g,' / ')))),el('button',{class:'btn',on:{click:()=>copy(txt,'Poem copied.')}},'Copy the poem'))));show('end')}
new ResizeObserver(()=>{const l=$('#log');l.scrollTop=l.scrollHeight}).observe($('.pit'));
list();show('pick');
}
