-- UC-01: Set up a household. Entities: Household, Member, Chore (starter chores only), AuditEntry, and the invite.
-- Writes go only through the functions below; the web app and agents cannot write tables directly.
-- Product model: product/technical/data.md, workflow create-household, policies roles-and-permissions, audit-everything.

create table households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  time_zone text not null,
  week_start smallint not null default 1 check (week_start between 0 and 6), -- 1 = Monday (proposed)
  created_by uuid not null,
  created_at timestamptz not null default now()
);

create table members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  user_id uuid not null,
  first_name text not null check (length(btrim(first_name)) > 0),
  role text not null check (role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  unique (household_id, user_id)
);
create index members_user_idx on members (user_id);

create table chores (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  note text,
  effort smallint not null default 1 check (effort between 1 and 5),
  state text not null default 'active' check (state in ('active', 'archived')),
  created_by uuid not null,
  created_at timestamptz not null default now()
);
create index chores_household_idx on chores (household_id);

-- Only the hash of an invite token is stored. The raw token exists only in the link.
create table invites (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  token_hash text not null unique,
  created_by uuid not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid
);

create table audit_entries (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  actor_user uuid,
  action text not null,
  subject text,
  result text not null default 'ok',
  channel text not null default 'web',
  created_at timestamptz not null default now()
);
create index audit_household_idx on audit_entries (household_id, created_at);

-- Append-only audit log: nobody can update or delete rows, not even through a function.
create function audit_entries_immutable() returns trigger language plpgsql as $$
begin raise exception 'audit_entries_are_append_only'; end $$;
create trigger audit_entries_no_update before update or delete on audit_entries
  for each row execute function audit_entries_immutable();
revoke all on function audit_entries_immutable() from public, anon, authenticated;

alter table households enable row level security;
alter table members enable row level security;
alter table chores enable row level security;
alter table invites enable row level security;
alter table audit_entries enable row level security;

-- Membership check used by the read policies. security definer avoids recursive policy evaluation.
create function is_member(hid uuid) returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (select 1 from members m where m.household_id = hid and m.user_id = auth.uid())
$$;

create policy households_read on households for select to authenticated using (is_member(id));
create policy members_read on members for select to authenticated using (is_member(household_id));
create policy chores_read on chores for select to authenticated using (is_member(household_id));
create policy audit_read on audit_entries for select to authenticated using (is_member(household_id));
-- invites: no policy and no grant, so they are private to the functions.

revoke all on households, members, chores, invites, audit_entries from public, anon, authenticated;
grant select on households, members, chores, audit_entries to authenticated;
revoke all on function is_member(uuid) from public, anon;
grant execute on function is_member(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Functions (the only write path)
-- ---------------------------------------------------------------------------

create function require_user() returns uuid language plpgsql stable as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  return uid;
end $$;
revoke all on function require_user() from public, anon, authenticated;

-- Create a household; the caller becomes its admin. Starter chores are optional and only those given are created.
create function create_household(p_name text, p_time_zone text, p_first_name text, p_starter_chores text[] default '{}')
  returns uuid language plpgsql security definer set search_path = public as $$
declare
  uid uuid := require_user();
  hid uuid;
  c text;
begin
  if p_name is null or length(btrim(p_name)) = 0 then raise exception 'household_name_required'; end if;
  if p_first_name is null or length(btrim(p_first_name)) = 0 then raise exception 'first_name_required'; end if;
  if not exists (select 1 from pg_timezone_names where name = p_time_zone) then raise exception 'time_zone_invalid'; end if;

  insert into households (name, time_zone, created_by) values (btrim(p_name), p_time_zone, uid) returning id into hid;
  insert into members (household_id, user_id, first_name, role) values (hid, uid, btrim(p_first_name), 'admin');
  insert into audit_entries (household_id, actor_user, action, subject) values (hid, uid, 'household.created', hid::text);

  foreach c in array coalesce(p_starter_chores, '{}') loop
    if length(btrim(c)) > 0 then
      insert into chores (household_id, name, created_by) values (hid, btrim(c), uid);
      insert into audit_entries (household_id, actor_user, action, subject) values (hid, uid, 'chore.created', btrim(c));
    end if;
  end loop;
  return hid;
end $$;

-- Create a single-use invite that expires in 7 days. Admins only. Returns the raw token, which is never stored.
-- A non-member gets the same error as for a household that does not exist.
create function create_invite(p_household_id uuid) returns text
  language plpgsql security definer set search_path = public as $$
declare
  uid uuid := require_user();
  tok text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if not exists (select 1 from members where household_id = p_household_id and user_id = uid and role = 'admin') then
    raise exception 'not_found';
  end if;
  insert into invites (household_id, token_hash, created_by, expires_at)
    values (p_household_id, encode(sha256(convert_to(tok, 'UTF8')), 'hex'), uid, now() + interval '7 days');
  insert into audit_entries (household_id, actor_user, action, subject) values (p_household_id, uid, 'invite.created', null);
  return tok;
end $$;

-- Join with an invite token. Single use; expires after 7 days.
create function join_household(p_token text, p_first_name text) returns uuid
  language plpgsql security definer set search_path = public as $$
declare
  uid uuid := require_user();
  inv invites%rowtype;
begin
  if p_first_name is null or length(btrim(p_first_name)) = 0 then raise exception 'first_name_required'; end if;
  select * into inv from invites where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') for update;
  if not found then raise exception 'invite_not_found'; end if;
  if inv.used_at is not null then raise exception 'invite_already_used'; end if;
  if inv.expires_at <= now() then raise exception 'invite_expired'; end if;
  if exists (select 1 from members where household_id = inv.household_id and user_id = uid) then raise exception 'already_member'; end if;

  insert into members (household_id, user_id, first_name, role) values (inv.household_id, uid, btrim(p_first_name), 'member');
  update invites set used_at = now(), used_by = uid where id = inv.id;
  insert into audit_entries (household_id, actor_user, action, subject) values (inv.household_id, uid, 'member.joined', uid::text);
  return inv.household_id;
end $$;

revoke all on function create_household(text, text, text, text[]), create_invite(uuid), join_household(text, text) from public, anon;
grant execute on function create_household(text, text, text, text[]), create_invite(uuid), join_household(text, text) to authenticated;
