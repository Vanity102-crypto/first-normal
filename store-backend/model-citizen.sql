-- Model Citizen: anonymous recordings of how people moved, so they can hide in other people's rooms.
-- Digits and a made up name number only. Needs schema.sql first. Not applied yet. After applying: touch mc/RUNS_ON and rebuild.
insert into shop.items values('model-citizen') on conflict do nothing;
delete from shop.items where k='act-normal';
create schema if not exists mc;
create table if not exists mc.runs(id uuid primary key default gen_random_uuid(), room smallint not null check(room between 0 and 4), start smallint not null check(start between 0 and 39), moves text not null check(moves ~ '^[0-8]{120,270}$'), nick smallint not null check(nick between 0 and 1599), seen int not null default 0, caught int not null default 0, at timestamptz not null default now());
create index if not exists runs_room on mc.runs(room, at desc);
create table if not exists mc.total(id int primary key check(id=1), n bigint not null default 0);
insert into mc.total values(1,0) on conflict do nothing;
create table if not exists mc.hits(who text not null, day date not null default current_date, pushes int not null default 0, marks int not null default 0, primary key(who,day));
alter table mc.runs enable row level security; alter table mc.total enable row level security; alter table mc.hits enable row level security;
revoke all on schema mc from public, anon, authenticated; revoke all on all tables in schema mc from public, anon, authenticated;
create or replace function mc.who() returns text language sql volatile security definer set search_path='' as $$
  select encode(sha256(convert_to(coalesce(split_part((nullif(current_setting('request.headers',true),'')::json)->>'x-forwarded-for',',',1),'none')||current_date::text||(select salt from shop.secret where id=1),'UTF8')),'hex') $$;
create or replace function public.mc_push(p_room int, p_start int, p_moves text, p_nick int) returns uuid language plpgsql volatile security definer set search_path='' as $$
declare w text := mc.who(); c int; i uuid;
begin
  if p_room is null or p_start is null or p_nick is null or p_moves is null or p_room not between 0 and 4 or p_start not between 0 and 39 or p_nick not between 0 and 1599 or p_moves !~ '^[0-8]{120,270}$' then return null; end if;
  delete from mc.hits where day < current_date;
  insert into mc.hits as h(who,pushes) values(w,1) on conflict(who,day) do update set pushes=h.pushes+1 returning pushes into c;
  if c > 200 then return null; end if;
  insert into mc.runs(room,start,moves,nick) values(p_room,p_start,p_moves,p_nick) returning id into i;
  update mc.total set n=n+1 where id=1;
  delete from mc.runs where id in(select id from mc.runs where room=p_room order by at desc offset 300);
  return i;
end $$;
create or replace function public.mc_pull(p_skip uuid[] default '{}') returns jsonb language sql volatile security definer set search_path='' as $$
  select jsonb_build_object('n',(select n from mc.total where id=1),'runs',coalesce((select jsonb_agg(to_jsonb(q)) from (
    select r.id,r.room,r.start,r.moves,r.nick,(extract(epoch from now()-r.at)/3600)::int h from generate_series(0,4) g
    cross join lateral (select * from mc.runs x where x.room=g and x.id <> all(coalesce(p_skip[1:200],'{}')) order by random() limit 3) r) q),'[]'::jsonb)) $$;
create or replace function public.mc_mark(p_id uuid, p_caught boolean) returns void language plpgsql volatile security definer set search_path='' as $$
declare w text := mc.who(); c int;
begin
  insert into mc.hits as h(who,marks) values(w,1) on conflict(who,day) do update set marks=h.marks+1 returning marks into c;
  if c > 600 then return; end if;
  update mc.runs set seen=seen+1, caught=caught+(case when p_caught then 1 else 0 end) where id=p_id;
end $$;
create or replace function public.mc_mine(p_ids uuid[]) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('runs',count(*),'seen',coalesce(sum(seen),0),'caught',coalesce(sum(caught),0)) from mc.runs where id = any(p_ids[1:200]) $$;
create or replace function public.mc_forget(p_ids uuid[]) returns int language plpgsql volatile security definer set search_path='' as $$
declare c int; begin delete from mc.runs where id = any(p_ids[1:200]); get diagnostics c=row_count; return c; end $$;
revoke all on function mc.who() from public, anon, authenticated;
revoke all on function public.mc_push(int,int,text,int), public.mc_pull(uuid[]), public.mc_mark(uuid,boolean), public.mc_mine(uuid[]), public.mc_forget(uuid[]) from public;
grant execute on function public.mc_push(int,int,text,int), public.mc_pull(uuid[]), public.mc_mark(uuid,boolean), public.mc_mine(uuid[]), public.mc_forget(uuid[]) to anon, authenticated;
