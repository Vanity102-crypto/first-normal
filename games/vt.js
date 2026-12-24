/* the poster you press is the poster you land on */
(()=>{const K=u=>{try{return(new URL(u).pathname.match(/([\w-]+)\/(?:index\.html)?$/)||[])[1]||''}catch(e){return''}},E=k=>k&&document.querySelector('[data-poster="'+k+'"]');
const set=(e,n)=>{if(e)e.style.viewTransitionName=n};
addEventListener('pageswap',e=>{if(!e.viewTransition||!e.activation)return;const el=E(K(e.activation.entry.url))||E(K(location.href));set(el,'poster');e.viewTransition.ready.catch(()=>{});e.viewTransition.finished.catch(()=>{}).then(()=>set(el,''))});
addEventListener('pagereveal',e=>{if(!e.viewTransition)return;const f=window.navigation&&navigation.activation&&navigation.activation.from;const el=E(K(location.href))||E(f&&K(f.url));set(el,'poster');e.viewTransition.ready.catch(()=>{});e.viewTransition.finished.catch(()=>{}).then(()=>set(el,''))})})();
