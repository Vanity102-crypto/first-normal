-- First Normal school: accounts, forum and workshop. Safe to run again.
-- Its own schema, which Supabase's public data API does not expose. The only way in is the "school" edge function.
create schema if not exists school;
create table if not exists school.users(
  id text primary key default 'p'||replace(gen_random_uuid()::text,'-',''),
  handle text not null check(char_length(handle) between 3 and 24),
  handle_key text not null unique,
  key_hash text not null unique,             -- SHA-256 of the player key. The key itself is never stored
  admin boolean not null default false,      -- editors: can hide posts and choose the weekly case
  banned boolean not null default false,
  private jsonb,                             -- the player's own save
  created_at timestamptz not null default now()
);
create table if not exists school.docs(
  coll text not null check(coll in('runs','votes','profiles','workshop','reviews','comments','reports')),
  user_id text not null references school.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key(coll,user_id)
);
create table if not exists school.featured(id text primary key check(id='main'),data jsonb not null);
create table if not exists school.hits(who text not null,slot bigint not null,n int not null default 1,at timestamptz not null default now(),primary key(who,slot));
alter table school.users enable row level security;
alter table school.docs enable row level security;
alter table school.featured enable row level security;
alter table school.hits enable row level security;
revoke all on schema school from public;
revoke all on all tables in schema school from public;
