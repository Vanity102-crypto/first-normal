// Tests the score server against a real Postgres: DATABASE_URL=postgres://… npm test   (it empties the fractal tables)
import postgres from 'postgres';import{makeApi}from'./functions/fractal/api.js';
const sql=postgres(process.env.DATABASE_URL),F=globalThis.Fractal;let clock=Date.now(),fails=0,n=0;
const api=makeApi(sql,{now:()=>clock});
await sql`truncate fractal.players,fractal.runs,fractal.hits cascade`;
const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL',m)}};
let ipn=1;
const call=async(m,p,b,key,ip='9.9.9.'+(ipn++%250))=>{const r=await api(new Request('http://x/functions/v1/fractal'+p,{method:m,headers:{'x-forwarded-for':ip,...(key?{'x-fractal-key':key}:{})},body:b===undefined?undefined:JSON.stringify(b)}));return{s:r.status,...await r.json()}};
const utc=new Date(clock).toISOString().slice(0,10).replace(/-/g,'');
export function botStage(day,st,hard,gap){
  const rules=F.stageRules('daily',st),map=F.stageMap('daily',day,st,hard,rules),T=map.T,own=new Set([map.capital]),log=[];let t=0;
  for(;;){const todo=new Set(map.towns.filter(i=>!own.has(i)));if(!todo.size)break;
    const d=new Map(),pv=new Map(),q=[];for(const i of own){d.set(i,0);q.push(i)}const done=new Set();let hit=-1;
    while(q.length){q.sort((a,b)=>d.get(a)-d.get(b));const j=q.shift();if(done.has(j))continue;done.add(j);if(todo.has(j)){hit=j;break}
      for(const k of T[j].nb)if(!own.has(k)&&!T[k].out&&F.TER[T[k].type].walk&&map.steps[k]>=0){const c=d.get(j)+F.TER[T[k].type].cost;if(!d.has(k)||c<d.get(k)){d.set(k,c);pv.set(k,j);q.push(k)}}}
    const path=[];let c=hit;while(!own.has(c)){path.unshift(c);c=pv.get(c)}for(const i of path){own.add(i);log.push([0,i,t]);t+=gap}}
  return{ms:Math.max(500,t),log};
}
const honest=(day,hard,gap)=>{const stages=[1,2,3,4,5].map(s=>botStage(day,s,hard,gap));return{stages,ms:stages.reduce((a,s)=>a+s.ms,0),broke:0}};
const run=async(body,key,{board='daily',age=600}={})=>{const r=await call('POST','/run',{day:utc,board});await sql`update fractal.runs set started_at=now()-${age}*interval '1 second' where id=${r.id}`;return{id:r.id,...await call('POST',`/run/${r.id}/finish`,body,key)}};
// accounts
const A=await call('POST','/player',{name:'Sir Bob'});ok(A.s===200&&/^FRAC(-[A-Z0-9]{5}){4}$/.test(A.key),'create '+JSON.stringify(A));
ok((await call('POST','/player',{name:'sir_bob'})).s===409,'same name, other spelling');
for(const bad of['ab','x'.repeat(17),'<img src=x>','sh1thead','',null,'a__'])ok((await call('POST','/player',{name:bad})).s===400,'bad name '+bad);
ok((await call('GET','/player',undefined,'FRAC-AAAAA-AAAAA-AAAAA-AAAAA')).s===401,'wrong key');
ok((await call('GET','/player',undefined,A.key.toLowerCase())).name==='Sir Bob','key in lower case');
const[stored]=await sql`select * from fractal.players`;ok(!JSON.stringify(stored).includes(A.key.slice(5)),'key is not stored');
// honest runs
const h1=honest(utc,false,120),r1=await run(h1,A.key);ok(r1.s===200&&r1.saved&&r1.place===1,'honest run '+JSON.stringify(r1));
const again=await run(honest(utc,false,60),A.key);ok(again.ms===r1.ms,'only the first counts');
const G=await run(honest(utc,false,200));ok(G.s===200&&!G.saved&&G.count===2&&G.place===2,'guest sees standing '+JSON.stringify(G));
const B=await call('POST','/player',{name:'Mara'}),cl=await call('POST',`/run/${G.id}/claim`,{},B.key);ok(cl.saved&&cl.place===2,'guest claims it '+JSON.stringify(cl));
ok((await call('POST',`/run/${G.id}/claim`,{},A.key)).ms===r1.ms,'claiming a second run gives back the official one');
const C=await call('POST','/player',{name:'Ox'+'en'});ok((await call('POST',`/run/${G.id}/claim`,{},C.key)).s===403,"can't take someone else's run");
const br=await run({stages:h1.stages.slice(0,2),broke:3,ms:h1.stages[0].ms+h1.stages[1].ms+900},C.key);ok(br.saved&&br.place===3&&br.bin===9,'broken run ranks last '+JSON.stringify(br));
ok((await run(honest(utc,true,120),A.key,{board:'hardcore'})).place===1,'hardcore board');
// cheats
const mod=f=>{const x=structuredClone(h1);f(x);x.ms=x.stages.reduce((a,s)=>a+s.ms,0);return x};
const cheat=async(name,b,o)=>{const r=await run(b,null,o);ok(r.s===400||r.s===422,'cheat let through: '+name+' '+JSON.stringify(r))};
await cheat('skips a tile',mod(x=>x.stages[2].log.splice(3,1)));
await cheat('empty stage',mod(x=>x.stages[1].log=[]));
await cheat('another day\'s maps',{...honest('20250101',false,120)});
await cheat('normal run on the hardcore board',h1,{board:'hardcore'});
await cheat('impossibly fast',mod(x=>x.stages.forEach(s=>{s.log.forEach((e,i)=>e[2]=i);s.ms=400})));
await cheat('longer than it has existed',h1,{age:1});
await cheat('total is not the sum',{...h1,ms:h1.ms-5000});
await cheat('missing stage',{...h1,stages:h1.stages.slice(1)});
await cheat('junk',{stages:'x',broke:'0',ms:null});
{const day=utc,rules=F.stageRules('daily',5),map=F.stageMap('daily',day,5,false,rules),own=new Set([map.capital]),log=[];let t=0;
 for(let ch=true;ch;){ch=false;for(const i of[...own])for(const k of map.T[i].nb)if(!own.has(k)&&!map.T[k].out&&F.TER[map.T[k].type].walk&&map.steps[k]>=0){own.add(k);log.push([0,k,t]);t+=300;ch=true}}
 await cheat('paints everything and ignores supply',mod(x=>x.stages[4]={ms:t,log}))}
ok((await call('POST','/run',{day:'20250101',board:'daily'})).s===400,'old daily');ok((await call('POST','/run',{day:'20261399',board:'daily'})).s===400,'no such day');
ok((await call('POST','/run/not-a-uuid/finish',{})).s===404,'bad id');ok((await call('GET',"/board?day=1'or'1&board=daily")).s===400,'injection');
// board, profile, limits
let bd=await call('GET',`/board?day=${utc}&board=daily`,undefined,B.key);ok(bd.count===3&&bd.rows[0].name==='Sir Bob'&&bd.rows[1].you&&bd.you.place===2&&!JSON.stringify(bd).includes('pid'),'board '+JSON.stringify(bd));
const y=new Date(clock-864e5).toISOString().slice(0,10).replace(/-/g,'');await sql`insert into fractal.runs(player_id,day,board,finished_at,ms,broke,rank_key) select id,${y},'daily',now(),90000,0,90000 from fractal.players where name='Sir Bob'`;
const pr=await call('GET','/player',undefined,A.key);ok(pr.streak===2&&pr.played===3&&pr.bestPlace===1,'profile '+JSON.stringify(pr));
await sql`update fractal.players set hidden=true where name='Sir Bob'`;bd=await call('GET',`/board?day=${utc}&board=daily`);ok(bd.count===2&&!bd.rows.some(r=>r.name==='Sir Bob'),'hidden player is off the board');
ok((await call('PATCH','/player',{name:'Mara'},A.key)).s===409&&(await call('PATCH','/player',{name:'Bobby'},A.key)).name==='Bobby','rename');
let lim=0;for(let i=0;i<9;i++)if((await call('POST','/player',{name:'spam'+i},null,'7.7.7.7')).s===429)lim++;ok(lim===3,'signup limit '+lim);
await call('DELETE','/player',undefined,A.key);const[{c}]=await sql`select count(*)::int c from fractal.runs r left join fractal.players p on p.id=r.player_id where p.name='Bobby'`;ok(c===0&&(await call('GET','/player',undefined,A.key)).s===401,'delete removes scores');
// two tabs finishing at once still leaves one official run
const D=await call('POST','/player',{name:'Twin'}),two=await Promise.all([run(honest(utc,false,130),D.key),run(honest(utc,false,140),D.key)]);const[{t2}]=await sql`select count(*)::int t2 from fractal.runs r join fractal.players p on p.id=r.player_id where p.name='Twin'`;ok(t2===1&&two.every(r=>r.s===200),'race '+t2+JSON.stringify(two));
// speed
const big=await call('POST','/run',{day:utc,board:'daily'});await sql`update fractal.runs set started_at=now()-interval '9 minutes' where id=${big.id}`;const t=process.cpuUsage();await call('POST',`/run/${big.id}/finish`,h1);const u=process.cpuUsage(t);console.log('checking a run took',Math.round((u.user+u.system)/1000),'ms of CPU');
await sql`truncate fractal.players,fractal.runs,fractal.hits cascade`;console.log(`${n-fails} of ${n} checks passed`);await sql.end();process.exit(fails?1:0);
