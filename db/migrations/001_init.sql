create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null, business text not null default '', email text not null, phone text not null default '',
  service text not null, engagement text not null default '', budget text not null default '', message text not null,
  visitor text not null, handled boolean not null default false, created_at timestamptz not null default now()
);
create index if not exists enquiries_visitor on enquiries (visitor, created_at);
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, title text not null, industry text not null, summary text not null,
  challenge text not null default '', solution text not null default '',
  services text[] not null default '{}', technology text[] not null default '{}',
  image_url text, live_url text, published boolean not null default false, sort integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists media (id uuid primary key, type text not null, data bytea not null, created_at timestamptz not null default now());
create table if not exists login_attempts (visitor text not null, at timestamptz not null default now());
create index if not exists login_attempts_visitor on login_attempts (visitor, at);
