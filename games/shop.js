/* first normal store: plays, downloads and "I'd want this".
   The server side is store-backend/schema.sql. It keeps totals only, never names. */
(()=>{'use strict';
const HERE=/^(localhost|127)/.test(location.hostname)||location.protocol==='file:';
const API=HERE?'':'https://kzkprcvyyooaignmhujs.supabase.co',KEY='sb_publishable_338jj_G0sseUJ05O5-z6yA_IPOG1cz_';
/* put a tip or shop link here (itch.io, Ko-fi, Stripe) and a "Support this" link shows up in the store footer */
const SUPPORT='';
/* paper posters: put a shop link next to a poster's name and its page gets a Buy button. Names are the folder names, like kemetropolis:'https://...' */
const PRINTS={};
const call=async(f,b)=>{if(!API)return null;try{const r=await fetch(API+'/rest/v1/rpc/'+f,{method:'POST',keepalive:true,headers:{'content-type':'application/json',apikey:KEY},body:JSON.stringify(b||{})});return r.ok?await r.json():null}catch(e){return null}};
const nice=n=>n>=1e4?(n/1e3).toFixed(0)+'k':n.toLocaleString('en-US'),mine=()=>{try{return JSON.parse(localStorage.getItem('firstnormal.want')||'[]')}catch(e){return[]}};
const line=c=>[c?.play?nice(c.play)+(c.play===1?' play':' plays'):'',c?.get?nice(c.get)+(c.get===1?' download':' downloads'):''].filter(Boolean).join(', ');
const Shop=window.Shop={on:!!API,support:SUPPORT,prints:PRINTS,tap:(k,kind)=>call('shop_tap',{p_k:k,p_kind:kind}),counts:()=>call('shop_counts'),line,
 /* ratings are real or they are not there. nothing shows until three people have been */
 ratings:()=>call('shop_ratings'),rate:(k,s,t)=>call('shop_rate',{p_k:k,p_s:s,p_t:t}),avg:r=>{let n=0,t=0;for(const k in r?.s||{}){n+=r.s[k];t+=k*r.s[k]}return[n,n?t/n:0]},stars:r=>{const[n,a]=Shop.avg(r);return n<3?'':a.toFixed(1)+' out of 5'},
 share:async(title,url,b)=>{try{if(navigator.share){await navigator.share({title,url});return}await navigator.clipboard.writeText(url);const t=b.textContent;b.textContent='Link copied';setTimeout(()=>{b.textContent=t},1800)}catch(e){}}};
/* data-tap="id:kind" counts a click. data-count="id" shows the total. data-want="id" is an "I'd want this" button. */
document.addEventListener('click',e=>{const t=e.target.closest('[data-tap]');if(t){const[k,n]=t.dataset.tap.split(':');Shop.tap(k,n)}
 const s=e.target.closest('[data-share]');if(s)Shop.share(document.title,new URL(s.dataset.share||location.pathname,location.href).href,s);
 const w=e.target.closest('[data-want]');if(w&&!w.disabled){const k=w.dataset.want;w.disabled=true;w.textContent='Noted';try{localStorage.setItem('firstnormal.want',JSON.stringify([...new Set([...mine(),k])]))}catch(x){}Shop.tap(k,'want').then(n=>{if(n)w.textContent=nice(n)+(n===1?' wants this':' want this')})}});
const wants=()=>document.querySelectorAll('[data-want]').forEach(b=>{b.hidden=!API;if(mine().includes(b.dataset.want)){b.disabled=true;b.textContent='Noted'}});
const show=async()=>{wants();if(SUPPORT)document.querySelectorAll('[data-support]').forEach(a=>{a.href=SUPPORT;a.hidden=false});if(!API||!document.querySelector('[data-count]'))return;const c=await Shop.counts();if(!c)return;window.dispatchEvent(new CustomEvent('counts',{detail:c}));document.querySelectorAll('[data-count]').forEach(e=>{const t=line(c[e.dataset.count]);if(t)e.textContent=(e.dataset.pre||'')+t})};
/* films only play for people who are fine with movement */
const films=()=>{const still=matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData,o=new IntersectionObserver(x=>x.forEach(({target:v,isIntersecting:i})=>{if(still)return;i?v.play().catch(()=>{}):v.pause()}),{threshold:.25});const W=window.FNV,near=new IntersectionObserver(x=>x.forEach(({target:v,isIntersecting:i})=>{if(i){near.unobserve(v);v.preload='auto'}}),{rootMargin:'60% 0px'});document.querySelectorAll('video[data-film]').forEach(v=>{if(/loop\.mp4/.test(v.getAttribute('src'))&&W){v.src=W.pick('img/',v);W.watch(v)}else if(innerWidth<700||/2g|3g/.test(navigator.connection?.effectiveType||''))v.src=v.getAttribute('src').replace('play.mp4','play-s.mp4');near.observe(v);o.observe(v)})};
document.readyState==='loading'?addEventListener('DOMContentLoaded',()=>{show();films()}):(show(),films());
})();
