create table if not exists sessions (
  id int primary key,
  state text not null default 'waiting',
  player_a text,
  player_b text,
  points int not null default 1,
  vote_end_at timestamptz,
  winner text,
  created_at timestamptz default now()
);

create table if not exists votes (
  id bigint generated always as identity primary key,
  session_id int not null references sessions (id) on delete cascade,
  viewer_id text not null,
  choice text not null,
  created_at timestamptz default now(),
  unique (session_id, viewer_id)
);

create table if not exists leaderboard (
  player_name text primary key,
  points_total int not null default 0
);

insert into sessions (id, state, points)
values (1, 'waiting', 1)
on conflict (id) do nothing;
