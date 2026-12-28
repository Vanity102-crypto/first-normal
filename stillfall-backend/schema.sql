-- The Far Shore: levels people made in Stillfall. Run once in the Supabase SQL editor (or any Postgres 14+). Safe to run again.
-- Everything sits in its own schema, which Supabase's public data API does not expose. The only way in is the "stillfall" edge function.
create schema if not exists stillfall;

create table if not exists stillfall.players(
  id uuid primary key default gen_random_uuid(),
  key_hash text not null unique,                   -- SHA-256 of a random key made in the player's browser. The key itself is never stored
  name text check(char_length(name) between 3 and 16), -- empty until they post a level or sign a time
  name_key text unique,                            -- lowercased, separators removed: "Sir Bob" and "sir_bob" are one name
  mod boolean not null default false,              -- can look after the levels from inside the game
  banned boolean not null default false,           -- can still play, can not post
  created_at timestamptz not null default now()
);

create table if not exists stillfall.levels(
  id uuid primary key default gen_random_uuid(),
  code text not null unique check(code ~ '^[A-Z0-9]{6}$'),
  owner uuid references stillfall.players(id) on delete cascade, -- empty for the ones made by Stillfall
  name text not null, line text not null default '',
  data jsonb,                                      -- the level. Empty for the ones made by Stillfall, those come with the game
  print text not null,                             -- SHA-256 of what is in it, so the same level can not go up twice
  len int not null, things int not null, looks int[] not null, kinds int[] not null, pic jsonb not null,
  guess int not null, diff int not null,           -- 0 easy, 1 normal, 2 hard, 3 very hard. diff is the guess until enough people have tried it
  state text not null default 'live' check(state in('live','held','hidden')), -- held: reported, waits for a look
  looked boolean not null default false,           -- somebody looked at it and it is fine, so reports no longer hold it
  featured_at timestamptz,
  plays int not null default 0, tries int not null default 0, clears int not null default 0, likes int not null default 0,
  made_ms int not null default 0,                  -- how long the one who made it took
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index if not exists levels_print on stillfall.levels(print);
create index if not exists levels_new on stillfall.levels(created_at desc) where state='live';
create index if not exists levels_owner on stillfall.levels(owner);

create table if not exists stillfall.marks(        -- one line for each player and level: what they did with it
  level_id uuid not null references stillfall.levels(id) on delete cascade,
  player_id uuid not null references stillfall.players(id) on delete cascade,
  tries int not null default 0, liked boolean not null default false, best int, best_at timestamptz,
  report text, report_at timestamptz,
  primary key(level_id,player_id)
);
create index if not exists marks_best on stillfall.marks(level_id,best) where best is not null;
create index if not exists marks_player on stillfall.marks(player_id);

create table if not exists stillfall.runs(         -- flights going on now. Cleared after two days
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references stillfall.levels(id) on delete cascade,
  player_id uuid not null references stillfall.players(id) on delete cascade,
  print text not null, counts boolean not null, started_at timestamptz not null default now(), done_at timestamptz
);
create index if not exists runs_old on stillfall.runs(started_at);
create index if not exists runs_level on stillfall.runs(level_id);
create index if not exists runs_player on stillfall.runs(player_id);

create table if not exists stillfall.hits(who text not null,slot bigint not null,n int not null default 1,primary key(who,slot));

create table if not exists stillfall.shots(        -- the picture of a level, taken inside it by its maker. Made anew on the server from its pixels
  level_id uuid primary key references stillfall.levels(id) on delete cascade,
  jpg bytea not null check(octet_length(jpg) < 400000), sha text not null, made_at timestamptz not null default now()
);

alter table stillfall.shots enable row level security;
alter table stillfall.players enable row level security;
alter table stillfall.levels enable row level security;
alter table stillfall.marks enable row level security;
alter table stillfall.runs enable row level security;
alter table stillfall.hits enable row level security;

-- ---- looking after it, from the SQL editor. Each takes the code on the level's page
create or replace function stillfall.make_mod(who text) returns text language sql set search_path='' as $$
  with u as (update stillfall.players set mod=true where name_key=lower(regexp_replace(who,'[ _.-]','','g')) returning name) select coalesce((select name||' can look after the levels now' from u),'Nobody has that name') $$;
create or replace function stillfall.hide(c text) returns text language sql set search_path='' as $$
  with u as (update stillfall.levels set state='hidden',featured_at=null where code=upper(c) returning name) select coalesce((select name||' is hidden' from u),'No level has that code') $$;
create or replace function stillfall.show(c text) returns text language sql set search_path='' as $$
  with u as (update stillfall.levels set state='live',looked=true where code=upper(c) returning name) select coalesce((select name||' is up, and reports no longer hide it' from u),'No level has that code') $$;
create or replace function stillfall.feature(c text,on_ boolean default true) returns text language sql set search_path='' as $$
  with u as (update stillfall.levels set featured_at=case when on_ then now() end where code=upper(c) returning name) select coalesce((select name||case when on_ then ' is featured' else ' is not featured' end from u),'No level has that code') $$;
create or replace view stillfall.to_look_at with (security_invoker=true) as
  select l.code,l.name,l.line,p.name as maker,l.state,count(m.report)::int as reports,array_agg(distinct m.report) as why,l.plays,l.likes
  from stillfall.levels l join stillfall.marks m on m.level_id=l.id and m.report is not null left join stillfall.players p on p.id=l.owner
  where not l.looked and l.state<>'hidden' group by l.id,p.name order by l.state='held' desc,reports desc;

revoke all on schema stillfall from public;
revoke all on all tables in schema stillfall from public;
revoke all on all functions in schema stillfall from public;
