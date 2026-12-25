/* rows you can throw, and arrow keys that work anywhere. left and right go along a row, up and down change rows, enter opens */
(()=>{const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,SEL='.tr,#rl,.wl,.ft nav,.rest ul,.o div,.pn,.two,.gr,.pg,.g,.wall,#wall,[data-row]',rows=()=>[...document.querySelectorAll(SEL)].filter(r=>r.offsetParent&&r.getClientRects().length&&items(r).length),items=r=>[...r.querySelectorAll(r.matches('ul.wall')?'li>button:first-child':'a[href],button')].filter(x=>x.offsetWidth&&!x.disabled);
/* throwing */
document.querySelectorAll(SEL).forEach(r=>{let x0=0,s0=0,v=0,lx=0,lt=0,on=0,mv=0,raf=0;const live=()=>r.scrollWidth>r.clientWidth+4;
const slide=()=>{if(on||Math.abs(v)<.02){raf=0;return}r.scrollLeft-=v*16;v*=.95;raf=requestAnimationFrame(slide)};
r.addEventListener('dragstart',e=>live()&&e.preventDefault());
r.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button||!live())return;on=1;mv=0;v=0;x0=lx=e.clientX;s0=r.scrollLeft;lt=e.timeStamp;cancelAnimationFrame(raf)});
addEventListener('pointermove',e=>{if(!on)return;const d=e.clientX-x0;if(!mv&&Math.abs(d)<6)return;if(!mv){mv=1;r.style.cursor='grabbing';r.style.userSelect='none'}r.scrollLeft=s0-d;const dt=Math.max(1,e.timeStamp-lt);v=v*.6+(e.clientX-lx)/dt*.4;lx=e.clientX;lt=e.timeStamp});
addEventListener('pointerup',e=>{if(!on)return;on=0;r.style.cursor='';r.style.userSelect='';if(mv){if(e.timeStamp-lt>90)v=0;if(!RM&&Math.abs(v)>.05)raf=requestAnimationFrame(slide);setTimeout(()=>mv=0,30)}});
r.addEventListener('click',e=>{if(mv){e.preventDefault();e.stopPropagation()}},true);r.addEventListener('wheel',()=>{v=0},{passive:true})});
/* arrows */
const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)||document.querySelector('dialog[open]'),mid=e=>{const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2,b]};
const land=(r,x)=>{x.focus({preventScroll:true});const B=RM?'auto':'smooth',a=x.getBoundingClientRect(),b=r.getBoundingClientRect();if(r.scrollWidth>r.clientWidth+4)r.scrollTo({left:r.scrollLeft+a.left-b.left-(b.width-a.width)/2,behavior:B});const c=x.getBoundingClientRect(),t=c.top+c.height/2-innerHeight/2;if(c.top<90||c.bottom>innerHeight-40)scrollBy({top:t,behavior:B})};
const near=()=>{let b=null,d=1e9;for(const r of rows()){const q=r.getBoundingClientRect(),y=Math.max(q.top,Math.min(innerHeight/2,q.bottom)),k=Math.abs(y-innerHeight/2);if(q.bottom>60&&q.top<innerHeight-60&&k<d){d=k;b=r}}return b};
addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[e.key];if(!k||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||typing())return;const A=document.activeElement,at=A&&A!==document.body?A.closest(SEL):null;
if(document.getElementById('tp')&&!at&&scrollY<200)return;/* the top of a game page has its own */
if(!at){if(Math.abs(k)===2)return;const r=near();if(!r||r.id==='rl')return;const L=items(r),q=r.getBoundingClientRect(),vis=L.filter(x=>{const b=x.getBoundingClientRect();return b.right>q.left+20&&b.left<q.right-20&&b.top<innerHeight-20&&b.bottom>60});if(!vis.length)return;e.preventDefault();land(r,k>0?vis[0]:vis[vis.length-1]);return}
const L=items(at),i=L.indexOf(A),[x,y]=mid(A);
if(Math.abs(k)===1){if(at.id==='rl'||at.id==='tr')return;const n=L[i+k];if(n){e.preventDefault();land(at,n)}return}
/* up and down. inside a grid first, then the next row over */
const dir=k/2;let best=null,bd=1e9;if(at.matches('.gr,.two,.pg,.g,#wall:not(ul.wall)'))for(const z of L){const[a,b]=mid(z);if((b-y)*dir>14){const d=Math.abs(b-y)*3+Math.abs(a-x);if(d<bd){bd=d;best=z}}}if(best){e.preventDefault();land(at,best);return}
const R=rows(),j=R.indexOf(at)+dir,r=R[j];if(!r)return;e.preventDefault();const sel=r.querySelector('[aria-selected=true]');if(sel){land(r,sel);return}let b=null,q=1e9;for(const z of items(r)){const[a,c]=mid(z),d=Math.abs(a-x)+Math.abs(c)*(dir>0?.2:-.2);if(d<q){q=d;b=z}}if(b)land(r,b)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.activeElement?.closest?.(SEL))document.activeElement.blur()})})();
