-- first normal store: a plain tally of plays, downloads and "I'd want this". No accounts, no names. Safe to run again.
create schema if not exists shop;
create table if not exists shop.items(k text primary key check(k ~ '^[a-z0-9-]{2,40}$'));
create table if not exists shop.tally(k text not null references shop.items(k) on delete cascade, kind text not null check(kind in('play','get','want')), n bigint not null default 0, primary key(k,kind));
-- who: a one-way hash of address + day + a secret, only so one person can't run the number up. Wiped after a day.
create table if not exists shop.seen(who text not null, k text not null, kind text not null, at timestamptz not null default now(), primary key(who,k,kind));
create index if not exists seen_at on shop.seen(at);
create table if not exists shop.secret(id int primary key check(id=1), salt text not null);
insert into shop.secret values(1, replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','')) on conflict do nothing;
alter table shop.items enable row level security; alter table shop.tally enable row level security; alter table shop.seen enable row level security; alter table shop.secret enable row level security;
revoke all on schema shop from public, anon, authenticated; revoke all on all tables in schema shop from public, anon, authenticated;
insert into shop.items select unnest(array['fractal','school','stillfall','dept-of-buttons','kemetropolis','flop-trot','terminus','old-blood','static-shift','flyting','cartographers-table','the-draw','novares','spiral','waterlogged','extinction-run','one-line-world','print-valley-sun','print-mist-peak','print-snow-moon','print-terrace-moon','print-roof-cat','print-banded-cliff','print-rim-tree','dayboat-tee','headgate','the-perfect-crime','paradollia','flyting-online','extinction-run-online']) on conflict do nothing;
-- added December 24: Proper Conduct, the posters and the tip jars
insert into shop.items select unnest(array['proper-conduct','model-citizen','slightly-off','tip-jar','poster-paradollia','poster-kemetropolis','poster-model-citizen','poster-stillfall','poster-proper-conduct','poster-fractal','poster-dept-of-buttons','poster-old-blood','poster-extinction-run','poster-flyting','poster-flop-trot','poster-terminus','poster-school','poster-the-draw','poster-cartographers-table','poster-novares','poster-spiral','poster-waterlogged','poster-one-line-world','poster-slightly-off']) on conflict do nothing;
create or replace function public.shop_counts() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_object_agg(k,v),'{}'::jsonb) from (select k, jsonb_object_agg(kind,n) v from shop.tally group by k) t $$;
create or replace function public.shop_tap(p_k text, p_kind text) returns bigint language plpgsql volatile security definer set search_path='' as $$
declare h json; ip text; w text; fresh int; total bigint; wait interval := case p_kind when 'play' then interval '30 minutes' else interval '1 day' end;
begin
  if p_kind not in('play','get','want') or not exists(select 1 from shop.items where k=p_k) then return null; end if;
  h := nullif(current_setting('request.headers',true),'')::json;
  ip := coalesce(split_part(h->>'x-forwarded-for',',',1),'none');
  w := encode(sha256(convert_to(ip||current_date::text||(select salt from shop.secret where id=1),'UTF8')),'hex');
  delete from shop.seen where at < now()-interval '1 day';
  if (select count(*) from shop.seen where who=w) < 80 then
    insert into shop.seen as s(who,k,kind) values(w,p_k,p_kind) on conflict(who,k,kind) do update set at=now() where s.at < now()-wait;
    get diagnostics fresh = row_count;
    if fresh>0 then insert into shop.tally as t values(p_k,p_kind,1) on conflict(k,kind) do update set n=t.n+1; end if;
  end if;
  select n into total from shop.tally where k=p_k and kind=p_kind; return coalesce(total,0);
end $$;
revoke all on function public.shop_counts() from public; revoke all on function public.shop_tap(text,text) from public;
grant execute on function public.shop_counts() to anon, authenticated; grant execute on function public.shop_tap(text,text) to anon, authenticated;
