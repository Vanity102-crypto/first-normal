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

-- ratings: a score from 1 to 5 and up to three stamps. Totals only. No text, no names.
create table if not exists shop.score(k text not null references shop.items(k) on delete cascade, s smallint not null check(s between 1 and 5), n bigint not null default 0, primary key(k,s));
create table if not exists shop.stamp(k text not null references shop.items(k) on delete cascade, t text not null check(t in('funny','pretty','weird','hard','calm','confusing','one-more','made-me-think')), n bigint not null default 0, primary key(k,t));
alter table shop.score enable row level security; alter table shop.stamp enable row level security;
revoke all on shop.score, shop.stamp from public, anon, authenticated;
create or replace function public.shop_ratings() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_object_agg(i.k, jsonb_build_object('s',(select jsonb_object_agg(s,n) from shop.score x where x.k=i.k),'t',(select jsonb_object_agg(t,n) from shop.stamp y where y.k=i.k))),'{}'::jsonb) from shop.items i where exists(select 1 from shop.score z where z.k=i.k) $$;
create or replace function public.shop_rate(p_k text, p_s int, p_t text[]) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare h json; w text; fresh int; x text;
begin
  if p_s is null or p_s not between 1 and 5 or not exists(select 1 from shop.items where k=p_k) then return null; end if;
  h := nullif(current_setting('request.headers',true),'')::json;
  w := encode(sha256(convert_to(coalesce(split_part(h->>'x-forwarded-for',',',1),'none')||current_date::text||(select salt from shop.secret where id=1),'UTF8')),'hex');
  delete from shop.seen where at < now()-interval '1 day';
  if (select count(*) from shop.seen where who=w) < 120 then
    insert into shop.seen(who,k,kind) values(w,p_k,'rate') on conflict do nothing;
    get diagnostics fresh = row_count;
    if fresh>0 then
      insert into shop.score as t values(p_k,p_s,1) on conflict(k,s) do update set n=t.n+1;
      for x in select distinct u from unnest(coalesce(p_t,'{}')) u where u in('funny','pretty','weird','hard','calm','confusing','one-more','made-me-think') limit 3 loop
        insert into shop.stamp as t values(p_k,x,1) on conflict(k,t) do update set n=t.n+1;
      end loop;
    end if;
  end if;
  return public.shop_ratings()->p_k;
end $$;
revoke all on function public.shop_ratings() from public; revoke all on function public.shop_rate(text,int,text[]) from public;
grant execute on function public.shop_ratings() to anon, authenticated; grant execute on function public.shop_rate(text,int,text[]) to anon, authenticated;
