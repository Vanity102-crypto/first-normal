{
const b=document.getElementById('inst'),s=document.getElementById('instS'),o=document.getElementById('openg');let ev=null;
const here=()=>{b.hidden=true;s.textContent='Fractal is installed on this device.'};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;b.hidden=false;o.className='sec'});
b.addEventListener('click',async()=>{if(!ev)return;ev.prompt();const r=await ev.userChoice;ev=null;if(r.outcome!=='accepted'){b.hidden=true;o.className='fb';s.textContent="No problem. The steps below work whenever you want it."}});
addEventListener('appinstalled',here);
if(matchMedia('(display-mode:standalone)').matches||navigator.standalone)here();
}
