/* Fractal score server: accounts and the daily board. Standard web Request in, Response out, so it runs on
   Supabase Edge Functions and in plain Node for testing. engine.js is the very file the game uses. */
import './engine.js';
const F=globalThis.Fractal,STAGES=F.CONFIG.daily.stages.length,ALPH='ABCDEFGHJKMNPQRSTVWXYZ23456789';
class Bad extends Error{constructor(m,s=400){super(m);this.status=s}}
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'content-type,x-fractal-key','access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','access-control-max-age':'86400'};
const reply=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...CORS,'content-type':'application/json','cache-control':'no-store'}});
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const UUID=/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/;
function newKey(){
  let s='';while(s.length<20)for(const b of crypto.getRandomValues(new Uint8Array(32)))if(b<ALPH.length*8&&s.length<20)s+=ALPH[b%ALPH.length];
  return'FRAC-'+s.match(/.{5}/g).join('-');
}
// Words that can't appear in a name, checked after undoing the usual letter swaps. Add your own.
const BLOCK=['fuck','shit','cunt','bitch','nigg','fagg','rape','nazi','hitler','porn','penis','vagina','slut','whore','kike','admin','moderator'];
function cleanName(v){
  const name=String(v??'').normalize('NFKC').trim().replace(/\s+/g,' ');
  if(!/^[A-Za-z0-9][A-Za-z0-9 _.-]{1,14}[A-Za-z0-9]$/.test(name))throw new Bad('Names are 3 to 16 letters, numbers, spaces, dots or dashes.');
  const key=name.toLowerCase().replace(/[ _.-]/g,''),plain=key.replace(/0/g,'o').replace(/[1]/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t');
  if(key.length<3)throw new Bad('That name is too short.');
  if(BLOCK.some(w=>plain.includes(w)||key.includes(w)))throw new Bad('Pick a different name.');
  return{name,key};
}
const dayNum=d=>Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6,8))/864e5;
const validDay=d=>/^\d{8}$/.test(d||'')&&new Date(dayNum(d)*864e5).toISOString().slice(0,10).replace(/-/g,'')===d;
const BOARDS=['daily','hardcore'];

export function makeApi(sql,{salt='fractal',now=()=>Date.now()}={}){
  // simple limits, counted per hashed address (or per player) in fixed windows
  async function limit(who,max,secs){
    const slot=Math.floor(now()/1000/secs)*100000+secs;
    const[r]=await sql`insert into fractal.hits(who,slot) values(${who},${slot}) on conflict(who,slot) do update set n=fractal.hits.n+1 returning n`;
    if(r.n>max)throw new Bad('Too many tries. Wait a little and try again.',429);
  }
  async function player(req,need=true){
    const k=req.headers.get('x-fractal-key');
    if(!k){if(need)throw new Bad('Sign in first.',401);return null}
    const[p]=await sql`select id,name,hidden from fractal.players where key_hash=${await sha(k.trim().toUpperCase())}`;
    if(!p)throw new Bad("That key doesn't match a player.",401);return p;
  }
  // where a run stands among everyone on its board that day
  async function standing(day,board,key,extra=0){
    const rows=await sql`select r.rank_key::float8 as k,r.ms,r.broke from fractal.runs r join fractal.players p on p.id=r.player_id where r.day=${day} and r.board=${board} and not p.hidden order by r.rank_key limit 20000`;
    const ks=rows.map(r=>r.k),count=ks.length+extra,better=ks.filter(k=>k<key).length,worse=ks.filter(k=>k>key).length;
    const held=rows.filter(r=>!r.broke).map(r=>r.ms),avg=held.length?Math.round(held.reduce((a,b)=>a+b,0)/held.length):0;
    // nine bars for held runs across the middle of the pack, and a last one for everyone who broke
    const lo=held.length?held[0]:0,hi=held.length?held[Math.min(held.length-1,Math.floor(held.length*.95))]:1,bin=k=>k>=1e9?9:Math.min(8,Math.max(0,Math.floor((k-lo)/Math.max(1,hi-lo)*8.999)));
    const hist=Array(10).fill(0);ks.forEach(k=>hist[bin(k)]++);if(extra)hist[bin(key)]++;
    return{count,place:better+1,beat:count>1?Math.floor(worse/(count-1)*100):0,avg,hist,bin:bin(key)};
  }
  const official=async r=>({...await standing(r.day,r.board,Number(r.rank_key)),saved:true,ms:r.ms,broke:r.broke});
  async function attach(run,p){
    // the first run a player puts their name on is the one that counts for that day
    const[old]=await sql`select * from fractal.runs where player_id=${p.id} and day=${run.day} and board=${run.board}`;
    if(old)return official(old);
    const[r]=await sql`update fractal.runs set player_id=${p.id} where id=${run.id} and player_id is null and finished_at is not null returning *`.catch(e=>{if(e.code==='23505')return[];throw e});
    if(r)return official(r);
    const[again]=await sql`select * from fractal.runs where player_id=${p.id} and day=${run.day} and board=${run.board}`;
    if(again)return official(again);
    throw new Bad('That run belongs to someone else.',403);
  }
  const routes={
    async'POST /player'(req,b,ip){
      const{name,key:nk}=cleanName(b.name);await limit('new:'+ip,6,3600);
      const key=newKey();
      const[p]=await sql`insert into fractal.players(name,name_key,key_hash) values(${name},${nk},${await sha(key)}) on conflict(name_key) do nothing returning name`;
      if(!p)throw new Bad('That name is taken.',409);return{name:p.name,key};
    },
    async'GET /player'(req){
      const p=await player(req);
      const rows=await sql`select day,board,ms,broke,rank_key::float8 as k from fractal.runs where player_id=${p.id} order by day desc`;
      const held=rows.filter(r=>!r.broke),days=new Set(rows.map(r=>dayNum(r.day))),t=Math.floor(now()/864e5);
      // today may not be played yet, and "today" can be a day ahead of UTC for some players
      let s=[t+1,t,t-1].find(d=>days.has(d)),streak=0;while(s!=null&&days.has(s)){streak++;s--}
      const[bp]=await sql`select min(pl)::int as pl from (select 1+(select count(*) from fractal.runs o join fractal.players q on q.id=o.player_id where not q.hidden and o.day=r.day and o.board=r.board and o.rank_key<r.rank_key) as pl from fractal.runs r where r.player_id=${p.id}) x`;
      return{name:p.name,played:rows.length,held:held.length,streak,best:held.length?Math.min(...held.map(r=>r.ms)):0,avg:held.length?Math.round(held.reduce((a,r)=>a+r.ms,0)/held.length):0,bestPlace:bp?.pl||0,
        recent:rows.slice(0,30).map(({day,board,ms,broke})=>({day,board,ms,broke}))};
    },
    async'PATCH /player'(req,b){
      const p=await player(req),{name,key}=cleanName(b.name);await limit('ren:'+p.id,5,86400);
      const[r]=await sql`update fractal.players set name=${name},name_key=${key} where id=${p.id} returning name`.catch(e=>{if(e.code==='23505')throw new Bad('That name is taken.',409);throw e});
      return{name:r.name};
    },
    async'DELETE /player'(req){const p=await player(req);await sql`delete from fractal.players where id=${p.id}`;return{ok:true}},
    async'POST /run'(req,b,ip){
      if(!validDay(b.day)||!BOARDS.includes(b.board))throw new Bad('Unknown daily.');
      if(Math.abs(dayNum(b.day)-now()/864e5+.5)>1.6)throw new Bad('That daily is closed.');
      await limit('run:'+ip,40,3600);
      if(Math.random()<.2)await sql`delete from fractal.runs where player_id is null and started_at<now()-interval '3 days'`.then(()=>sql`delete from fractal.hits where slot<${Math.floor(now()/1000-2*86400)*100000}`);
      const[r]=await sql`insert into fractal.runs(day,board) values(${b.day},${b.board}) returning id`;return{id:r.id};
    },
    async'POST /run/:id/finish'(req,b,ip,id){
      await limit('fin:'+ip,60,3600);
      const p=await player(req,false),[run]=await sql`select *,extract(epoch from now()-started_at)*1000 as age from fractal.runs where id=${id}`;
      if(!run)throw new Bad('That run has expired.',404);
      if(!run.finished_at){
        const{ms,broke,stages}=b,int=Number.isInteger;
        if(!int(ms)||ms<1||ms>216e5||!int(broke)||broke<0||broke>STAGES||!Array.isArray(stages)||stages.length!==(broke?broke-1:STAGES))throw new Bad('The run is incomplete.');
        const sum=stages.reduce((a,s)=>a+(int(s?.ms)?s.ms:NaN),0);
        if(broke?!(sum<=ms):sum!==ms)throw new Bad('The times do not add up.');
        if(Number(run.age)>2*864e5)throw new Bad('That run has expired.');
        if(ms>Number(run.age)+4000)throw new Bad('The clock does not match.');
        let lost=0;
        stages.forEach((s,k)=>{
          const rules=F.stageRules('daily',k+1),why=F.verify(F.stageMap('daily',run.day,k+1,run.board==='hardcore',rules),rules,s.log,s.ms);
          if(why)throw new Bad(`stage ${k+1} did not replay (${why}).`,422);
          lost+=s.log.filter(e=>e[0]===1).length;
        });
        const rank=broke?1e9*(STAGES+1-broke)+ms:ms;
        const[done]=await sql`update fractal.runs set finished_at=now(),ms=${ms},broke=${broke},splits=${stages.map(s=>s.ms)},lost=${lost},rank_key=${rank} where id=${id} and finished_at is null returning *`;
        Object.assign(run,done||(await sql`select * from fractal.runs where id=${id}`)[0]);
      }
      if(p)return attach(run,p);
      return{...await standing(run.day,run.board,Number(run.rank_key),run.player_id?0:1),saved:!!run.player_id,ms:run.ms,broke:run.broke};
    },
    async'POST /run/:id/claim'(req,b,ip,id){
      const p=await player(req),[run]=await sql`select * from fractal.runs where id=${id}`;
      if(!run?.finished_at)throw new Bad('That run has expired.',404);return attach(run,p);
    },
    async'GET /board'(req,b,ip,id,q){
      const day=q.get('day'),board=q.get('board')||'daily';if(!validDay(day)||!BOARDS.includes(board))throw new Bad('Unknown board.');
      const p=await player(req,false).catch(()=>null);
      const rows=await sql`select p.id as pid,p.name,r.ms,r.broke,r.lost,r.splits,rank() over(order by r.rank_key)::int as place from fractal.runs r join fractal.players p on p.id=r.player_id where r.day=${day} and r.board=${board} and not p.hidden order by r.rank_key,r.finished_at limit 100`;
      const[me]=p?await sql`select * from fractal.runs where player_id=${p.id} and day=${day} and board=${board}`:[];
      const s=me?await official(me):await standing(day,board,0);
      return{day,board,count:s.count,avg:s.avg,hist:s.hist,rows:rows.map(({pid,...r})=>({...r,you:!!p&&pid===p.id})),you:me?{place:s.place,beat:s.beat,bin:s.bin,ms:me.ms,broke:me.broke,name:p.name}:null};
    },
  };
  return async req=>{
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:CORS});
    try{
      const u=new URL(req.url),path=u.pathname.replace(/^.*?\/fractal(?=\/|$)/,'').replace(/\/+$/,'')||'/',m=/^\/run\/([^/]+)\/(finish|claim)$/.exec(path);
      if(path==='/')return reply({ok:true});
      if(m&&!UUID.test(m[1]))throw new Bad('That run has expired.',404);
      const f=routes[`${req.method} ${m?`/run/:id/${m[2]}`:path}`];if(!f)throw new Bad('Not found.',404);
      const ip=(await sha(salt+(req.headers.get('x-forwarded-for')||'').split(',')[0].trim()+Math.floor(now()/864e5))).slice(0,24);
      await limit('all:'+ip,240,60);
      let b={};if(req.method==='POST'||req.method==='PATCH'){const t=await req.text();if(t.length>300000)throw new Bad('Too large.',413);try{b=JSON.parse(t||'{}')}catch(e){throw new Bad('Bad request.')}if(!b||typeof b!=='object')throw new Bad('Bad request.')}
      return reply(await f(req,b,ip,m?.[1],u.searchParams));
    }catch(e){
      if(e instanceof Bad)return reply({error:e.message},e.status);
      console.error(e);return reply({error:'Server error.'},500);
    }
  };
}
