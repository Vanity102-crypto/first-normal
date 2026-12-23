-- Fractal score server. Run once in the Supabase SQL editor (or any Postgres 14+). Safe to run again.
-- Everything sits in its own schema, which Supabase's public data API does not expose:
-- the only way in is the "fractal" edge function.
create schema if not exists fractal;

create table if not exists fractal.players(
  id uuid primary key default gen_random_uuid(),
  name text not null check(char_length(name) between 3 and 16),
  name_key text not null unique,            -- lowercased, separators removed: "Sir Bob" and "sir_bob" are one name
  key_hash text not null unique,            -- SHA-256 of the player key. The key itself is never stored
  hidden boolean not null default false,    -- set to true to take a player off the board
  created_at timestamptz not null default now()
);

create table if not exists fractal.runs(
  id uuid primary key default gen_random_uuid(),
  player_id uuid references fractal.players(id) on delete cascade,   -- empty until someone puts a name on it
  day text not null check(day ~ '^\d{8}$'),
  board text not null check(board in('daily','hardcore')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  ms int,                                   -- total time
  broke int,                                -- stage it broke on, or 0 when held to the end
  splits int[],
  lost int,
  rank_key bigint                           -- lower is better: held runs by time, then broken ones by how far they got
);
create unique index if not exists runs_one_per_day on fractal.runs(player_id,day,board) where player_id is not null;
create index if not exists runs_board on fractal.runs(day,board,rank_key) where player_id is not null;

create table if not exists fractal.hits(who text not null,slot bigint not null,n int not null default 1,primary key(who,slot));

alter table fractal.players enable row level security;
alter table fractal.runs enable row level security;
alter table fractal.hits enable row level security;
revoke all on schema fractal from public;
revoke all on all tables in schema fractal from public;
