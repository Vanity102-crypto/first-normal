/* Shared by every page: small helpers, the poet you play as, the line composer and the top bar. */
'use strict';
const V=window.Verse,$=(q,r=document)=>r.querySelector(q);
const el=(t,a,...kids)=>{const n=document.createElement(t);if(typeof a==='string')n.className=a;else for(const k in a||{}){if(k==='on')for(const e in a.on)n.addEventListener(e,a.on[e]);else if(k==='html')n.innerHTML=a.html;else if(a[k]===true)n.setAttribute(k,'');else if(a[k]!=null&&a[k]!==false)n.setAttribute(k,a[k])}n.append(...kids.flat().filter(k=>k!=null&&k!==false));return n};
const drawn=(code,mood,flip)=>el('div',{class:flip?'flip':'',html:window.Faces.face(code,mood)});
const ROOT=document.documentElement.dataset.root||'',GAMES=location.protocol==='file:'?'https://vanity102-crypto.github.io/first-normal/games/':ROOT+'../games/';
const store={get(k){try{return localStorage.getItem('flyting.'+k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem('flyting.'+k):localStorage.setItem('flyting.'+k,v)}catch(e){}}};
function toast(t){$('.toast')?.remove();const n=el('div',{class:'toast',role:'status'},t);document.body.append(n);setTimeout(()=>n.remove(),3600)}
async function copy(t,done){try{await navigator.clipboard.writeText(t);toast(done||'Copied.')}catch(e){toast('Copying is blocked here. Select the text instead.')}}

const Net={
  get key(){return store.get('key')},
  me:(()=>{try{return JSON.parse(store.get('me')||'null')}catch(e){return null}})(),
  setMe(m,key){if(key!==undefined)store.set('key',key);this.me=m;store.set('me',m?JSON.stringify(m):null);bar()},
  async call(method,path,body,key){
    if(!window.FLYTING_API)throw Error(window.FLYTING_NOTE||'The tavern is closed right now. The gauntlet is still open.');
    let r;const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
    try{r=await fetch(window.FLYTING_API+path,{method,signal:c.signal,headers:{...(body?{'content-type':'application/json'}:{}),...(key||this.key?{'x-flyting-key':key||this.key}:{})},body:body?JSON.stringify(body):undefined})}
    catch(e){throw Error("Can't reach the tavern. Check your connection and try again.")}finally{clearTimeout(t)}
    const o=await r.json().catch(()=>({error:'The tavern is not answering. Try again in a minute.'}));
    if(!r.ok){const e=Error(o.error||'Something went wrong.');e.status=r.status;throw e}return o;
  }
};
// the face you wear before you sign up is kept, so it is the one you get
const myFace=()=>Net.me?.face||store.get('face')||(()=>{const f=window.Faces.random();store.set('face',f);return f})();

function dialog(...kids){const d=el('dialog',null,...kids);document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal();return d}
/* Opens the poet maker. Resolves true once there is a poet, false if they back out. */
function needPoet(why){
  if(Net.key&&Net.me)return Promise.resolve(true);
  return new Promise(res=>{
    let ok=false,code=myFace();
    const pic=el('div','pic'),parts=el('div'),err=el('p',{class:'err',role:'alert'}),name=el('input',{maxlength:16,autocomplete:'off',spellcheck:'false'}),go=el('button',{class:'btn main'},'Make my poet');
    const paint=()=>{pic.replaceChildren(drawn(code));parts.replaceChildren(...partRows(()=>code,c=>{code=c;store.set('face',c);paint()}))};paint();
    const form=el('form',{on:{submit:async e=>{e.preventDefault();go.disabled=true;err.textContent='';
      try{const p=await Net.call('POST','/player',{name:name.value,face:code});ok=true;Net.setMe({name:p.name,face:p.face},p.key);showKey(p.key)}catch(x){err.textContent=x.message;go.disabled=false}}}},
      el('h2',null,'Draw your poet'),el('p',null,why||'Your name and portrait go beside every line you write. No email and no password.'),
      el('div','maker',pic,parts),el('label','field','Name',name),err,
      el('div','row',go,el('button',{type:'button',class:'btn',on:{click(){code=window.Faces.random();store.set('face',code);paint()}}},'Shuffle'),el('button',{type:'button',class:'link',on:{click(){d.close();signIn().then(res)}}},'I have a key'),el('button',{type:'button',class:'link',on:{click(){d.close()}}},'Not now')));
    const d=dialog(form);let moved=false;
    const showKey=k=>{form.replaceChildren(el('h2',null,'Keep this key'),el('p',null,'It is the only way to be this poet on another device. It can\'t be looked up or sent again, so save it somewhere safe.'),el('div','key',k),el('div','row',el('button',{type:'button',class:'btn',on:{click(){copy(k,'Key copied.')}}},'Copy the key'),el('button',{type:'button',class:'btn main',on:{click(){d.close()}}},'I saved it')))};
    d.addEventListener('close',()=>{if(ok)res(true);else if(!$('dialog[open]'))res(false)});
  });
}
function partRows(get,set){return window.Faces.PARTS.map(([label,opts],i)=>{const n=+get()[i]%opts.length,step=k=>()=>{const c=get().split('');c[i]=(n+k+opts.length)%opts.length;set(c.join(''))};
  return el('div','part',el('span',null,label),el('button',{type:'button','aria-label':'Previous '+label.toLowerCase(),on:{click:step(-1)}},'‹'),el('b',null,opts[n]),el('button',{type:'button','aria-label':'Next '+label.toLowerCase(),on:{click:step(1)}},'›'))})}
function signIn(){return new Promise(res=>{
  let ok=false;const err=el('p',{class:'err',role:'alert'}),k=el('input',{autocomplete:'off',spellcheck:'false',placeholder:'FLYT-'});
  const d=dialog(el('form',{on:{submit:async e=>{e.preventDefault();err.textContent='';try{const key=k.value.trim().toUpperCase(),p=await Net.call('GET','/player',null,key);ok=true;Net.setMe({name:p.name,face:p.face},key);d.close()}catch(x){err.textContent=x.message}}}},
    el('h2',null,'Use your key'),el('p',null,'Paste the key you were given when you made your poet.'),el('label','field','Player key',k),err,el('div','row',el('button',{class:'btn main'},'Sign in'),el('button',{type:'button',class:'link',on:{click(){d.close()}}},'Cancel'))));
  d.addEventListener('close',()=>res(ok))})}

/* The composer. ctx() gives the engine what it is scoring against, or null when there is nothing to answer. */
function Composer(host,{ctx,onStrike,label='Strike',hint,placeholder='Write your line'}){
  const edge=el('span','edge'),blade=el('div',{class:'blade','aria-hidden':'true'},el('span','pommel'),el('span','grip'),el('span','guard'),edge,el('span','tip')),meter=el('span','meter'),chips=el('div','chips'),err=el('p',{class:'err',role:'alert'});
  const ta=el('textarea',{rows:1,maxlength:120,placeholder,'aria-label':'Your line of verse',autocomplete:'off',enterkeyhint:'send'}),go=el('button',{class:'btn main',type:'button',disabled:true},label);
  let busy=false;
  const fit=()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight+6,120)+'px'};
  function update(){
    fit();
    const c=ctx(),text=ta.value,a=c?V.analyze(text,c):null,t=c?.rule.target,syl=a?a.syl:V.syllables(text),n=t||Math.min(Math.max(syl,8),18),sp=c?.rule.split||0;
    if(edge.childElementCount!==n||edge.dataset.s!=sp){edge.dataset.s=sp;edge.replaceChildren(...Array.from({length:n},(_,i)=>el('span','notch'+(sp&&i===sp?' gap':''))))}
    [...edge.children].forEach((d,i)=>d.classList.toggle('lit',i<syl));blade.classList.toggle('true',!!t&&syl===t);blade.classList.toggle('over',!!t&&syl>t);
    meter.textContent=t?`${syl} of ${t}`:`${syl} syllable${syl===1?'':'s'}`;
    const out=[];if(c){if(!a.ws.length)out.push(el('span','chip',hint?hint(c):''));else{const k=a.parry.kind;out.push(el('span','chip '+(c.rule.parry==='open'?'':k==='perfect'?'good':k==='slant'?'mid':'bad'),a.parry.label));
      a.parts.filter(p=>!['Base','Riposte','Echo','Clash'].includes(p.label)).forEach(p=>out.push(el('span','chip '+(p.v>0?'good':'bad'),p.label)));out.push(a.ok?el('span','chip est','Hits for '+a.dmg):el('span','chip bad','At least three words'))}}
    chips.replaceChildren(...out);go.disabled=busy||!a?.ok;
  }
  async function strike(){const c=ctx(),text=ta.value.trim().replace(/\s+/g,' ');if(busy||!c||!V.analyze(text,c).ok)return;err.textContent='';busy=true;update();
    try{const keep=await onStrike(text);if(!keep)ta.value=''}catch(e){err.textContent=e.message}busy=false;update()}
  ta.addEventListener('input',()=>{err.textContent='';update()});ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();strike()}});go.addEventListener('click',strike);
  host.replaceChildren(el('div','blade-row',blade,meter),chips,el('div','entry',ta,go),err);update();
  return{update,ta,focus(){if(!matchMedia('(pointer:coarse)').matches)ta.focus({preventScroll:true})},set value(v){ta.value=v;update()},lock(b){busy=b;update()}};
}
/* A line on a scroll. o: who, blue, line+rule to underline what must be answered */
function ribbon(text,o={}){
  const r=el('p','rib'+(o.blue?' blue':''));if(o.who)r.append(el('span','said',o.who));
  text.split(/\s\/\s/).forEach((seg,si,all)=>{if(si)r.append(el('br'));const toks=seg.split(/(\s+)/);toks.forEach((tok,i)=>{const ws=V.words(tok),k=o.rule?.parry,l=o.line;
    if(l&&(k==='rhyme'||k==='mono')&&si===all.length-1&&i===toks.length-1)r.append(el('mark',null,tok));
    else if(l&&k==='stave'&&ws.some(w=>!V.LIGHT.has(w)&&V.onset(w)===l.stave))r.append(el('span','stv',tok));
    else if(l&&k==='season'&&ws.some(w=>V.seasonOf(w)===l.season))r.append(el('span','stv',tok));else r.append(tok)})});return r}
const parryHint=c=>({rhyme:`Rhyme with “${c.line.end}”`,mono:`Hold the rhyme of “${c.line.end}”`,stave:`Two words on the ${V.onsetLabel(c.line.stave||'')} sound`,season:`Stay in ${c.line.season}`,open:'Say anything. They have to answer it.'}[c.rule.parry]);
const sum=a=>a.parts.map(p=>`${p.label} ${p.v>0?'+':''}${p.v}`).join(', ')+'. '+a.mults.map(m=>`${m.label} ×${m.v}`).join(', ')+'.';

let turns=0;
function bar(){const b=$('.bar-top');if(!b)return;const here=document.body.dataset.page,L=(id,href,t,n)=>el('a',{href:ROOT+href,'aria-current':here===id?'page':null},t,n?el('span',{class:'badge','aria-label':n+' waiting on you'},String(n)):null);
  b.replaceChildren(el('div','wrap',el('a',{class:'logo',href:ROOT+'index.html'},'Flyting'),el('nav',{'aria-label':'Main'},L('play','play/index.html','The gauntlet'),el('a',{href:ROOT+'index.html#get'},'Download'),el('a',{href:GAMES},'All games'))))}
function setTurns(n){turns=n;document.title=document.title.replace(/^\(\d+\) /,'');if(n)document.title=`(${n}) `+document.title;bar()}
document.addEventListener('DOMContentLoaded',()=>{bar();
  $('footer')?.replaceChildren(el('div','wrap',el('span','logo','Flyting'),el('a',{href:GAMES},'More first normal games'),el('a',{href:GAMES.replace('games/','archive/')},'Archive')));
  if(Net.key&&document.body.dataset.page!=='duels')Net.call('GET','/duels').then(d=>setTurns(d.mine.filter(m=>m.status==='live'&&m.turn===m.me).length)).catch(()=>{});
  if('serviceWorker'in navigator&&/^https:$/.test(location.protocol)&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register(ROOT+'sw.js').catch(()=>{})});
