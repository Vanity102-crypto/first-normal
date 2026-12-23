/* Player accounts and the daily board. An account is a player name plus a secret key made by the server:
   no email, no password, nothing personal. The key is kept in this browser and shown to the player once. */
globalThis.FractalNet=(()=>{
"use strict";
const API=String(globalThis.FRACTAL_API||'').replace(/\/+$/,''),subs=[];
const get=k=>{try{return JSON.parse(localStorage.getItem('sgp:'+k))}catch(e){return null}},set=(k,v)=>{try{v==null?localStorage.removeItem('sgp:'+k):localStorage.setItem('sgp:'+k,JSON.stringify(v))}catch(e){}};
let isFresh=false;
const say=()=>subs.forEach(f=>f());
class Refused extends Error{constructor(m,s){super(m);this.refused=true;this.status=s}}
async function call(path,body,method){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000),key=get('key'),h={};
  if(body)h['content-type']='application/json';if(key)h['x-fractal-key']=key;
  let r;try{r=await fetch(API+path,{method:method||(body?'POST':'GET'),headers:h,body:body?JSON.stringify(body):undefined,signal:c.signal})}
  catch(e){throw new Error("Can't reach the board right now.")}finally{clearTimeout(t)}
  let j=null;try{j=await r.json()}catch(e){}
  if(r.status>=500||!j)throw new Error("The board is having trouble. Try again in a minute.");
  if(!r.ok){if(r.status===401){set('key');set('me');say()}throw new Refused(j.error||'That did not work.',r.status)}
  return j;
}
const keep=j=>{set('key',j.key||get('key'));set('me',{name:j.name});say();return j};
const el=(t,p={},...kids)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(p))k==='on'?Object.entries(v).forEach(([n,f])=>e.addEventListener(n,f)):k in e?e[k]=v:e.setAttribute(k,v);e.append(...kids);return e};
const time=ms=>{const s=Math.round(ms/100)/10;return`${Math.floor(s/60)}:${(s%60).toFixed(1).padStart(4,'0')}`};
const N={
  on:!!API,me:()=>API&&get('key')?get('me'):null,key:()=>get('key'),fresh:()=>isFresh,changed:f=>subs.push(f),time,el,
  async create(name){const j=keep(await call('/player',{name}));isFresh=true;return j},
  async signIn(key){const old=get('key');set('key',key.trim().toUpperCase());try{return keep(await call('/player'))}catch(e){set('key',old);say();throw e}},
  signOut(){set('key');set('me');isFresh=false;say()},
  profile:()=>call('/player'),
  rename:async name=>keep(await call('/player',{name},'PATCH')),
  async remove(){await call('/player',null,'DELETE');N.signOut()},
  start:async(day,hard)=>(await call('/run',{day,board:hard?'hardcore':'daily'})).id,
  finish:(id,body)=>call(`/run/${id}/finish`,body),
  claim:id=>call(`/run/${id}/claim`,{}),
  board:(day,b)=>call(`/board?day=${day}&board=${b}`),
  // where everyone finished, as bars; the bar you landed in is lit
  histogram(r){
    const m=Math.max(...r.hist,1),w=el('div',{className:'hist',role:'img','aria-label':'How today\'s players finished, fastest on the left'});
    r.hist.forEach((n,i)=>w.append(el('i',{className:i===r.bin?'you':'',style:`height:${Math.max(4,n/m*100)}%`})));return w;
  },
  // the account box, used by the game and the board page
  panel(box,done){
    const draw=()=>N.panel(box,done),err=el('p',{className:'err',role:'alert'}),me=N.me();box.textContent='';
    const act=(b,f)=>async e=>{e?.preventDefault();err.textContent='';b.disabled=true;try{await f()}catch(x){err.textContent=x.message}finally{b.disabled=false}};
    if(!me){
      const n=el('input',{id:'acName',maxLength:16,autocomplete:'nickname',spellcheck:false,required:true}),b=el('button',{className:'fb',type:'submit'},'Make my player');
      const k=el('input',{id:'acKey',autocomplete:'off',spellcheck:false,required:true,placeholder:'FRAC-…'}),kb=el('button',{className:'sec',type:'submit'},'Sign in');
      box.append(el('h2',{},'Join the board'),el('p',{},'Pick a name and your daily times go on the shared board. No email and no password.'),
        el('form',{on:{submit:act(b,async()=>{await N.create(n.value);draw();done?.()})}},el('label',{htmlFor:'acName'},'Player name'),el('div',{className:'row'},n,b)),err,
        el('details',{},el('summary',{},'I already have a player key'),el('form',{on:{submit:act(kb,async()=>{await N.signIn(k.value);draw();done?.()})}},el('label',{htmlFor:'acKey'},'Player key'),el('div',{className:'row'},k,kb))));
      return;
    }
    const code=el('code',{className:'key'},isFresh?N.key():N.key().slice(0,9)+'-••••-••••-••••-••••'),show=el('button',{className:'sec',type:'button'},isFresh?'Copy key':'Show key');let open=isFresh;
    show.addEventListener('click',async()=>{if(!open){open=true;code.textContent=N.key();show.textContent='Copy key';return}try{await navigator.clipboard.writeText(N.key());show.textContent='Copied'}catch(e){show.textContent='Select it to copy'}setTimeout(()=>show.textContent='Copy key',1600)});
    const st=el('dl',{className:'pstats'}),rn=el('input',{id:'acRen',maxLength:16,value:me.name,spellcheck:false}),rb=el('button',{className:'sec',type:'submit'},'Rename');
    const del=el('button',{className:'sec danger',type:'button'},'Delete my player');let sure=false;
    del.addEventListener('click',act(del,async()=>{if(!sure){sure=true;del.textContent='Delete for good? Tap again';setTimeout(()=>{sure=false;del.textContent='Delete my player'},4000);return}await N.remove();draw();done?.()}));
    box.append(el('h2',{},me.name),isFresh?el('p',{className:'warnp'},'This key is your account. Save it somewhere safe: it is the only way to sign in on another device, and nobody can recover it for you.'):'',
      el('div',{className:'row'},code,show),st,err,
      el('details',{},el('summary',{},'Rename, sign out or delete'),el('form',{on:{submit:act(rb,async()=>{await N.rename(rn.value);draw();done?.()})}},el('label',{htmlFor:'acRen'},'Player name'),el('div',{className:'row'},rn,rb)),
        el('div',{className:'row'},el('button',{className:'sec',type:'button',on:{click:()=>{N.signOut();draw();done?.()}}},'Sign out'),del),el('p',{className:'fine'},'Signing out keeps your scores. You need your key to come back. Deleting removes your name and every score.')));
    N.profile().then(p=>{const add=(k,v)=>st.append(el('div',{},el('dt',{},k),el('dd',{},v)));add('Dailies',String(p.played));add('Held',String(p.held));add('Streak',String(p.streak));add('Best daily',p.best?time(p.best):'·');add('Average',p.avg?time(p.avg):'·');add('Best place',p.bestPlace?'#'+p.bestPlace:'·')}).catch(e=>{if(!N.me())draw();else err.textContent=e.message});
  }
};
return N;
})();
