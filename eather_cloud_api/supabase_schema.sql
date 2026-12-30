create table if not exists public.eather_users (
  id text primary key,
  email text not null unique,
  name text not null,
  provider text not null,
  avatar_url text not null default '',
  password_salt text,
  password_hash text,
  created_at bigint not null
);

create table if not exists public.eather_sessions (
  token_hash text primary key,
  user_id text not null references public.eather_users(id) on delete cascade,
  expires_at bigint not null
);

create index if not exists eather_sessions_user_id_idx
  on public.eather_sessions(user_id);
create index if not exists eather_sessions_expires_at_idx
  on public.eather_sessions(expires_at);

create table if not exists public.eather_desktop_codes (
  code_hash text primary key,
  user_id text not null references public.eather_users(id) on delete cascade,
  code_challenge text not null,
  expires_at bigint not null
);

create index if not exists eather_desktop_codes_expires_at_idx
  on public.eather_desktop_codes(expires_at);

alter table public.eather_users enable row level security;
alter table public.eather_sessions enable row level security;
alter table public.eather_desktop_codes enable row level security;

revoke all on public.eather_users from anon, authenticated;
revoke all on public.eather_sessions from anon, authenticated;
revoke all on public.eather_desktop_codes from anon, authenticated;
grant all on public.eather_users to service_role;
grant all on public.eather_sessions to service_role;
grant all on public.eather_desktop_codes to service_role;
