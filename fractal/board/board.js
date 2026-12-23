{
const N=globalThis.FractalNet,$=i=>document.getElementById(i),el=N.el;
const key=d=>`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`,date=s=>new Date(+s.slice(0,4),+s.slice(4,6)-1,+s.slice(6,8));
const nice=s=>date(s).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}),step=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return key(d)};
let day=/(\d{8})/.exec(location.hash)?.[1]||key(new Date()),hard=/hardcore/.test(location.hash),turn=0;
const splits=a=>{const m=Math.max(...a,1);return el('span',{className:'sp',title:a.map(N.time).join('  ')},...a.map(v=>el('i',{style:`height:${Math.max(12,v/m*100)}%`})))};
function mine(){
  // results saved in this browser by the game, newest first
  const out=[];try{for(let i=0;i<localStorage.length;i++){const m=/^sg:(h:)?first:daily-(\d{8})$/.exec(localStorage.key(i));if(m&&!!m[1]===hard)out.push([m[2],JSON.parse(localStorage.getItem(localStorage.key(i)))])}}catch(e){}
  out.sort((a,b)=>b[0].localeCompare(a[0]));const b=$('mine').querySelector('tbody');b.textContent='';
  for(const[d,r]of out.slice(0,14))b.append(el('tr',{},el('td',{style:'width:auto'},nice(d)),el('td',{className:'hs'},r.times?.length?splits(r.times.map(s=>s*1000)):''),el('td',{className:'r'+(r.broke?' br':'')},r.broke?`broke, stage ${r.broke}`:N.time(r.total*1000))));
  $('mine').hidden=!out.length;return out.length;
}
async function draw(){
  const me=++turn,today=key(new Date());$('tD').setAttribute('aria-selected',!hard);$('tH').setAttribute('aria-selected',hard);
  $('day').textContent=day===today?'Today':nice(day);$('next').disabled=day>=today;history.replaceState(null,'','#'+(hard?'hardcore-':'daily-')+day);
  const any=mine();$('sum').hidden=true;$('tab').hidden=true;
  if(!N.on){$('msg').textContent=any?"The shared board isn't open yet, so your results are kept on this device.":"The shared board isn't open yet. Your daily results will show up here, saved on this device.";document.querySelector('.pick .day').hidden=true;return}
  $('msg').textContent='Loading…';
  let r;try{r=await N.board(day,hard?'hardcore':'daily')}catch(e){if(me===turn){$('msg').textContent=e.message+' ';$('msg').append(el('button',{className:'sec',type:'button',on:{click:draw}},'Try again'))}return}
  if(me!==turn)return;
  if(!r.count){$('msg').textContent=day===today?'Nobody is in yet today. You could be first.':'Nobody finished this one.';return}
  $('msg').textContent='';const s=$('sum');s.textContent='';s.hidden=false;
  s.append(el('p',{},el('b',{},r.you?`#${r.you.place} of ${r.count}`:String(r.count)),r.you?(r.count>1&&r.you.beat>=50?`better than ${r.you.beat}% of players`:'your place'):r.count===1?'player so far':'players',r.avg?el('span',{style:'display:block'},`Average finish ${N.time(r.avg)}`):''));
  if(r.count>1)s.append(N.histogram({hist:r.hist,bin:r.you?.bin??-1}));
  const b=$('tab').tBodies[0];b.textContent='';$('tab').hidden=false;
  for(const x of r.rows)b.append(el('tr',{className:x.you?'you':''},el('td',{},String(x.place)),el('td',{className:'n'},x.name),el('td',{className:'hs'},x.splits.length?splits(x.splits):''),el('td',{className:'hs r'},String(x.lost)),el('td',{className:'r'+(x.broke?' br':'')},x.broke?`broke, stage ${x.broke}`:N.time(x.ms))));
  if(r.you&&!r.rows.some(x=>x.you))b.append(el('tr',{className:'you'},el('td',{},String(r.you.place)),el('td',{className:'n'},r.you.name),el('td',{className:'hs'}),el('td',{className:'hs'}),el('td',{className:'r'},r.you.broke?`broke, stage ${r.you.broke}`:N.time(r.you.ms))));
}
$('tD').addEventListener('click',()=>{hard=false;draw()});$('tH').addEventListener('click',()=>{hard=true;draw()});
$('prev').addEventListener('click',()=>{day=step(day,-1);draw()});$('next').addEventListener('click',()=>{day=step(day,1);draw()});
if(N.on){$('acct').hidden=false;N.panel($('acct'),draw)}else document.querySelector('.board').style.gridTemplateColumns='minmax(0,1fr)';
draw();
}
