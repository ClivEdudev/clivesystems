-- Clivo: the messenger of the Clive orbit. Run once in the Supabase SQL editor (or as a migration).
-- People sign in with c-ID: the Netlify function /api/clivo/session checks the c-ID and signs them in to a
-- Supabase account that belongs to that c-ID. Every rule below is enforced by the database (row level security),
-- not only by the app.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- tables
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  cid_uid text unique not null,                 -- the c-ID account (Telegram id); never shown in the app
  name text not null default 'Clive orbit',
  avatar text,                                  -- one of the site's avatars (g01, b07, n12 …) or null
  bio text not null default '' check (char_length(bio) <= 160),
  role text not null default 'member' check (role in ('member','owner')),
  dm_policy text not null default 'everyone' check (dm_policy in ('everyone','nobody')),
  banned boolean not null default false,
  last_seen timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('dm','group','channel')),
  slug text unique,                             -- official project chats: lounge, english, russian …
  title text not null default '' check (char_length(title) <= 60),
  about text not null default '' check (char_length(about) <= 300),
  emoji text not null default '💬',
  color text not null default '#5B7CFF',
  official boolean not null default false,
  dm_key text unique,                           -- "<uuid>:<uuid>" sorted, so two people share one DM
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  last_msg_at timestamptz not null default now()
);

create table if not exists public.members (
  chat_id uuid not null references public.chats(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('member','admin')),
  muted boolean not null default false,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz not null default now(),
  primary key (chat_id, user_id)
);
create index if not exists members_user on public.members(user_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  kind text not null default 'text' check (kind in ('text','image','progress','game','system')),
  body text not null default '' check (char_length(body) <= 4000),
  data jsonb not null default '{}'::jsonb,
  reply_to uuid references public.messages(id) on delete set null,
  edited_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists messages_chat_time on public.messages(chat_id, created_at desc);

create table if not exists public.reactions (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  chat_id uuid not null references public.chats(id) on delete cascade,
  emoji text not null check (char_length(emoji) <= 8),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

create table if not exists public.blocks (
  blocker uuid not null references public.profiles(id) on delete cascade,
  blocked uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.messages(id) on delete set null,
  reported uuid references public.profiles(id) on delete set null,
  reporter uuid not null references public.profiles(id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 300),
  snapshot text,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- games live in a chat; every move is appended through game_move(), so two players never overwrite each other
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  type text not null check (type in ('ttt','duel','quiz','focus','chain','roleplay','rps','dice','icebreak')),
  opts jsonb not null default '{}'::jsonb,
  seed int not null default floor(random() * 2147483647)::int,
  moves jsonb not null default '[]'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists games_chat on public.games(chat_id);

-- ---------------------------------------------------------------- helpers
create or replace function public.is_member(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where chat_id = c and user_id = auth.uid());
$$;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'owner');
$$;
create or replace function public.is_banned() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select banned from profiles where id = auth.uid()), true);
$$;
create or replace function public.can_post(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_member(c) and not public.is_banned()
    and ((select kind from chats where id = c) <> 'channel' or public.is_owner()
      or exists (select 1 from members m where m.chat_id = c and m.user_id = auth.uid() and m.role = 'admin'));
$$;
-- in a DM, nobody can post if either person blocked the other
create or replace function public.dm_blocked(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from chats ch
    join members a on a.chat_id = ch.id and a.user_id = auth.uid()
    join members b on b.chat_id = ch.id and b.user_id <> auth.uid()
    join blocks k on (k.blocker = a.user_id and k.blocked = b.user_id) or (k.blocker = b.user_id and k.blocked = a.user_id)
    where ch.id = c and ch.kind = 'dm');
$$;

-- ---------------------------------------------------------------- row level security
alter table public.profiles enable row level security;
alter table public.chats enable row level security;
alter table public.members enable row level security;
alter table public.messages enable row level security;
alter table public.reactions enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.games enable row level security;

-- table access (new Supabase projects grant nothing by default; row-level security below decides which rows)
revoke all on public.profiles, public.chats, public.members, public.messages, public.reactions, public.blocks, public.reports, public.games from anon;
grant select, insert, update, delete on public.profiles, public.chats, public.members, public.messages, public.reactions, public.blocks, public.reports, public.games to service_role;
grant select on public.profiles, public.chats, public.members, public.messages, public.reactions, public.games to authenticated;
grant insert on public.messages, public.reactions, public.blocks, public.reports to authenticated;
grant select, delete on public.blocks to authenticated;
grant delete on public.members, public.reactions to authenticated;
grant select on public.reports to authenticated;
grant update (resolved) on public.reports to authenticated;

drop policy if exists p_profiles_read on public.profiles;
create policy p_profiles_read on public.profiles for select to authenticated using (true);
drop policy if exists p_profiles_update on public.profiles;
create policy p_profiles_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (bio, avatar, dm_policy, last_seen) on public.profiles to authenticated;

drop policy if exists p_chats_read on public.chats;
create policy p_chats_read on public.chats for select to authenticated using (official or public.is_member(id));
drop policy if exists p_chats_update on public.chats;
create policy p_chats_update on public.chats for update to authenticated
  using (public.is_owner() or exists (select 1 from members m where m.chat_id = id and m.user_id = auth.uid() and m.role = 'admin'));
revoke update on public.chats from authenticated;
grant update (title, about, emoji, color) on public.chats to authenticated;

drop policy if exists p_members_read on public.members;
create policy p_members_read on public.members for select to authenticated using (public.is_member(chat_id) or user_id = auth.uid());
drop policy if exists p_members_update on public.members;
create policy p_members_update on public.members for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke update on public.members from authenticated;
grant update (muted, last_read_at) on public.members to authenticated;
drop policy if exists p_members_leave on public.members;
create policy p_members_leave on public.members for delete to authenticated
  using (user_id = auth.uid() or public.is_owner()
    or exists (select 1 from members m where m.chat_id = members.chat_id and m.user_id = auth.uid() and m.role = 'admin'));

drop policy if exists p_messages_read on public.messages;
create policy p_messages_read on public.messages for select to authenticated using (public.is_member(chat_id));
drop policy if exists p_messages_insert on public.messages;
create policy p_messages_insert on public.messages for insert to authenticated
  with check (user_id = auth.uid() and kind <> 'system' and public.can_post(chat_id) and not public.dm_blocked(chat_id));
drop policy if exists p_messages_update on public.messages;
create policy p_messages_update on public.messages for update to authenticated
  using (user_id = auth.uid() or public.is_owner());
revoke update on public.messages from authenticated;
grant update (body, edited_at, deleted_at) on public.messages to authenticated;

drop policy if exists p_reactions_read on public.reactions;
create policy p_reactions_read on public.reactions for select to authenticated using (public.is_member(chat_id));
drop policy if exists p_reactions_add on public.reactions;
create policy p_reactions_add on public.reactions for insert to authenticated
  with check (user_id = auth.uid() and public.is_member(chat_id) and not public.is_banned()
    and exists (select 1 from messages m where m.id = message_id and m.chat_id = reactions.chat_id));
drop policy if exists p_reactions_del on public.reactions;
create policy p_reactions_del on public.reactions for delete to authenticated using (user_id = auth.uid());

drop policy if exists p_blocks_own on public.blocks;
create policy p_blocks_own on public.blocks for all to authenticated using (blocker = auth.uid()) with check (blocker = auth.uid() and blocked <> auth.uid());

drop policy if exists p_reports_add on public.reports;
create policy p_reports_add on public.reports for insert to authenticated with check (reporter = auth.uid());
drop policy if exists p_reports_owner on public.reports;
create policy p_reports_owner on public.reports for select to authenticated using (public.is_owner() or reporter = auth.uid());
drop policy if exists p_reports_resolve on public.reports;
create policy p_reports_resolve on public.reports for update to authenticated using (public.is_owner());

drop policy if exists p_games_read on public.games;
create policy p_games_read on public.games for select to authenticated using (public.is_member(chat_id));

-- ---------------------------------------------------------------- triggers
-- keep chats sorted by their last message, and stop message floods (8 in 10 seconds)
create or replace function public.t_message_in() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from messages where user_id = new.user_id and created_at > now() - interval '10 seconds') >= 8 then
    raise exception 'slow down' using errcode = 'P0001';
  end if;
  new.created_at := now();
  update chats set last_msg_at = now() where id = new.chat_id;
  return new;
end $$;
drop trigger if exists messages_in on public.messages;
create trigger messages_in before insert on public.messages for each row execute function public.t_message_in();

-- only the owner of a message may edit its text; the site owner may only delete it
create or replace function public.t_message_edit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.deleted_at is not null then raise exception 'deleted'; end if;
  if new.body is distinct from old.body then
    if old.user_id <> auth.uid() or old.kind <> 'text' then raise exception 'not yours'; end if;
    new.edited_at := now();
  end if;
  if new.deleted_at is not null and old.deleted_at is null then new.deleted_at := now(); new.body := ''; new.data := '{}'::jsonb; end if;
  return new;
end $$;
drop trigger if exists messages_edit on public.messages;
create trigger messages_edit before update on public.messages for each row execute function public.t_message_edit();

-- ---------------------------------------------------------------- functions the app calls
-- the official project chats; everybody joins them on their first visit
create or replace function public.join_officials() returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into members(chat_id, user_id) select id, auth.uid() from chats where official on conflict do nothing;
end $$;

create or replace function public.join_chat(c uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from chats where id = c and official) then raise exception 'not open'; end if;
  insert into members(chat_id, user_id) values (c, auth.uid()) on conflict do nothing;
end $$;

-- start (or reopen) a private chat with someone
create or replace function public.open_dm(other uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare k text; c uuid; me uuid := auth.uid();
begin
  if me is null or other is null or other = me then raise exception 'bad user'; end if;
  if public.is_banned() then raise exception 'banned'; end if;
  k := least(me::text, other::text) || ':' || greatest(me::text, other::text);
  select id into c from chats where dm_key = k;
  if c is not null then
    insert into members(chat_id, user_id) values (c, me) on conflict do nothing;
    return c;
  end if;
  if (select dm_policy from profiles where id = other) = 'nobody' and not public.is_owner() then raise exception 'closed'; end if;
  if exists (select 1 from blocks where (blocker = other and blocked = me) or (blocker = me and blocked = other)) then raise exception 'blocked'; end if;
  insert into chats(kind, dm_key, created_by) values ('dm', k, me) returning id into c;
  insert into members(chat_id, user_id) values (c, me), (c, other);
  return c;
end $$;

create or replace function public.create_group(t text, e text, col text, people uuid[]) returns uuid
language plpgsql security definer set search_path = public as $$
declare c uuid; p uuid;
begin
  if public.is_banned() then raise exception 'banned'; end if;
  if char_length(coalesce(t,'')) < 1 then raise exception 'name it'; end if;
  insert into chats(kind, title, emoji, color, created_by) values ('group', left(t, 60), coalesce(nullif(e,''),'💬'), coalesce(nullif(col,''),'#5B7CFF'), auth.uid()) returning id into c;
  insert into members(chat_id, user_id, role) values (c, auth.uid(), 'admin');
  foreach p in array coalesce(people, '{}') loop
    if p <> auth.uid() and not exists (select 1 from blocks where blocker = p and blocked = auth.uid()) then
      insert into members(chat_id, user_id) values (c, p) on conflict do nothing;
    end if;
  end loop;
  insert into messages(chat_id, user_id, kind, body) values (c, auth.uid(), 'system', 'created');
  return c;
end $$;

create or replace function public.add_to_group(c uuid, people uuid[]) returns void
language plpgsql security definer set search_path = public as $$
declare p uuid;
begin
  if not exists (select 1 from members m join chats ch on ch.id = m.chat_id where m.chat_id = c and m.user_id = auth.uid() and ch.kind = 'group') then raise exception 'not allowed'; end if;
  foreach p in array coalesce(people, '{}') loop
    if not exists (select 1 from blocks where blocker = p and blocked = auth.uid()) then
      insert into members(chat_id, user_id) values (c, p) on conflict do nothing;
    end if;
  end loop;
end $$;

-- my chats with the last message and how many I haven't read (replaced by the v2 version below)
drop function if exists public.my_chats();
create or replace function public.my_chats() returns table (
  id uuid, kind text, slug text, title text, about text, emoji text, color text, official boolean, last_msg_at timestamptz,
  muted boolean, unread int, last jsonb, other jsonb, members int)
language sql stable security definer set search_path = public as $$
  select ch.id, ch.kind, ch.slug, ch.title, ch.about, ch.emoji, ch.color, ch.official, ch.last_msg_at, m.muted,
    (select count(*)::int from messages x where x.chat_id = ch.id and x.created_at > m.last_read_at and x.user_id is distinct from auth.uid() and x.deleted_at is null) as unread,
    (select jsonb_build_object('body', case when x.deleted_at is null then left(x.body, 120) else '' end, 'kind', x.kind, 'user_id', x.user_id, 'at', x.created_at, 'deleted', x.deleted_at is not null, 'data', case when x.kind in ('game','progress') then x.data else null end)
       from messages x where x.chat_id = ch.id order by x.created_at desc limit 1) as last,
    case when ch.kind = 'dm' then (select jsonb_build_object('id', p.id, 'name', p.name, 'avatar', p.avatar, 'last_seen', p.last_seen)
       from members o join profiles p on p.id = o.user_id where o.chat_id = ch.id and o.user_id <> auth.uid() limit 1) end as other,
    (select count(*)::int from members y where y.chat_id = ch.id) as members
  from members m join chats ch on ch.id = m.chat_id
  where m.user_id = auth.uid()
  order by ch.last_msg_at desc;
$$;

-- games: create with its message in one step, then append moves
create or replace function public.game_new(c uuid, t text, o jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  if not public.can_post(c) or public.dm_blocked(c) then raise exception 'not allowed'; end if;
  insert into games(chat_id, type, opts, created_by) values (c, t, coalesce(o, '{}'::jsonb), auth.uid()) returning id into g;
  insert into messages(chat_id, user_id, kind, body, data) values (c, auth.uid(), 'game', t, jsonb_build_object('game_id', g, 'type', t));
  return g;
end $$;

create or replace function public.game_move(g uuid, m jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c uuid; mv jsonb;
begin
  select chat_id into c from games where id = g for update;
  if c is null or not public.is_member(c) or public.is_banned() then raise exception 'not allowed'; end if;
  if jsonb_array_length((select moves from games where id = g)) >= 600 then raise exception 'game over'; end if;
  mv := coalesce(m, '{}'::jsonb) || jsonb_build_object('u', auth.uid(), 't', (extract(epoch from clock_timestamp()) * 1000)::bigint, 'r', floor(random() * 1000000)::int);
  update games set moves = moves || jsonb_build_array(mv), updated_at = now() where id = g;
  return mv;
end $$;

-- the site owner's tools
create or replace function public.owner_ban(p uuid, yes boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'owner only'; end if;
  update profiles set banned = yes where id = p and role <> 'owner';
end $$;

grant execute on function public.join_officials, public.join_chat, public.open_dm, public.create_group, public.add_to_group,
  public.my_chats, public.game_new, public.game_move, public.owner_ban to authenticated;

-- ---------------------------------------------------------------- the official project chats
insert into chats(kind, slug, title, about, emoji, color, official) values
  ('channel','clive','Clive Systems','News from Clive: new apps, updates and what is coming next.','🪐','#5B7CFF', true),
  ('group','lounge','Choyxona','The lounge of the orbit. Say hi, ask anything, share what you are working on.','🫖','#E2574C', true),
  ('group','english','English · ClivEdu Class','Lessons, homework questions and practice for Clive''s English groups.','🎓','#22CFC6', true),
  ('group','russian','Русский · Gap','Practise Russian together. Gap lessons, streaks, questions about endings and cases.','🗺️','#E2574C', true),
  ('group','german','Deutsch · Sprachwerk','German learners: Linie A1, Berlin missions and Sprachwerk questions.','🇩🇪','#F5C04A', true),
  ('group','vaqt','Vaqt · focus garden','Focus together, show your garden, keep each other going.','🌷','#3DDC97', true),
  ('group','reja','Reja · study planner','Deadlines, timetables and how you plan your week.','📅','#9B7BFF', true),
  ('group','games','O‘yinxona · games','Word duels, quizzes, tic-tac-toe and role-play. Relax from learning here.','🎲','#FF9B3D', true),
  ('group','math','Hisob · matematika','Maths together: the daily target, sprint scores, and help with any problem. Stuck? Send a screenshot from Hisob.','➗','#FF6B2C', true)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- live updates and photos
do $$ begin
  begin alter publication supabase_realtime add table public.messages; exception when others then null; end;
  begin alter publication supabase_realtime add table public.reactions; exception when others then null; end;
  begin alter publication supabase_realtime add table public.games; exception when others then null; end;
  begin alter publication supabase_realtime add table public.members; exception when others then null; end;
  begin alter publication supabase_realtime add table public.chats; exception when others then null; end;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('clivo', 'clivo', false, 3145728, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;
-- photos are stored as <chat id>/<file>; only members of that chat can upload or see them
drop policy if exists clivo_read on storage.objects;
create policy clivo_read on storage.objects for select to authenticated
  using (bucket_id = 'clivo' and public.is_member(((storage.foldername(name))[1])::uuid));
drop policy if exists clivo_write on storage.objects;
create policy clivo_write on storage.objects for insert to authenticated
  with check (bucket_id = 'clivo' and public.is_member(((storage.foldername(name))[1])::uuid) and not public.is_banned());

-- ================================================================ Clivo v2 (safe to run again)
-- per-person chat settings, saved messages, pinned messages, voice/files, polls, last-seen privacy
alter table public.members add column if not exists pinned boolean not null default false;
alter table public.members add column if not exists archived boolean not null default false;
alter table public.members add column if not exists mute_until timestamptz;
alter table public.members add column if not exists cleared_at timestamptz;
grant update (muted, last_read_at, pinned, archived, mute_until, cleared_at) on public.members to authenticated;

alter table public.profiles add column if not exists show_seen boolean not null default true;
grant update (bio, avatar, dm_policy, last_seen, show_seen) on public.profiles to authenticated;

alter table public.chats add column if not exists pinned_msg uuid references public.messages(id) on delete set null;
alter table public.chats drop constraint if exists chats_kind_check;
alter table public.chats add constraint chats_kind_check check (kind in ('dm','group','channel','saved'));
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text','image','progress','game','system','voice','file'));
alter table public.games drop constraint if exists games_type_check;
alter table public.games add constraint games_type_check check (type in ('ttt','duel','quiz','focus','chain','roleplay','rps','dice','icebreak','poll'));
create index if not exists messages_body_search on public.messages using gin (to_tsvector('simple', body));

-- my own "Saved messages" chat
create or replace function public.open_saved() returns uuid
language plpgsql security definer set search_path = public as $$
declare c uuid; k text := 'saved:' || auth.uid()::text;
begin
  if auth.uid() is null then raise exception 'sign in'; end if;
  select id into c from chats where dm_key = k;
  if c is null then
    insert into chats(kind, dm_key, title, emoji, color, created_by) values ('saved', k, 'Saved', '🔖', '#5B7CFF', auth.uid()) returning id into c;
  end if;
  insert into members(chat_id, user_id, role) values (c, auth.uid(), 'admin') on conflict do nothing;
  return c;
end $$;

-- pin (or unpin with m = null) a message at the top of a chat
create or replace function public.pin_message(c uuid, m uuid) returns void
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  select kind into k from chats where id = c;
  if not public.is_member(c) or public.is_banned() then raise exception 'not allowed'; end if;
  if k not in ('dm','saved') and not public.is_owner()
     and not exists (select 1 from members where chat_id = c and user_id = auth.uid() and role = 'admin') then raise exception 'not allowed'; end if;
  if m is not null and not exists (select 1 from messages where id = m and chat_id = c and deleted_at is null) then raise exception 'not allowed'; end if;
  update chats set pinned_msg = m where id = c;
end $$;

drop function if exists public.my_chats();
create or replace function public.my_chats() returns table (
  id uuid, kind text, slug text, title text, about text, emoji text, color text, official boolean, last_msg_at timestamptz,
  muted boolean, mute_until timestamptz, pinned boolean, archived boolean, cleared_at timestamptz, my_role text, created_by uuid,
  pinned_msg uuid, unread int, mentions int, others_read timestamptz, last jsonb, other jsonb, members int)
language sql stable security definer set search_path = public as $$
  select ch.id, ch.kind, ch.slug, ch.title, ch.about, ch.emoji, ch.color, ch.official, ch.last_msg_at,
    m.muted, m.mute_until, m.pinned, m.archived, m.cleared_at, m.role, ch.created_by, ch.pinned_msg,
    (select count(*)::int from messages x where x.chat_id = ch.id and x.created_at > greatest(m.last_read_at, coalesce(m.cleared_at, m.last_read_at))
       and x.user_id is distinct from auth.uid() and x.deleted_at is null) as unread,
    (select count(*)::int from messages x where x.chat_id = ch.id and x.created_at > m.last_read_at and x.deleted_at is null
       and x.data -> 'mentions' ? auth.uid()::text) as mentions,
    (select max(o.last_read_at) from members o where o.chat_id = ch.id and o.user_id <> auth.uid()) as others_read,
    (select jsonb_build_object('id', x.id, 'body', case when x.deleted_at is null then left(x.body, 120) else '' end, 'kind', x.kind, 'user_id', x.user_id, 'at', x.created_at,
        'deleted', x.deleted_at is not null, 'data', case when x.kind in ('game','progress','file','voice') then x.data else null end)
       from messages x where x.chat_id = ch.id and x.deleted_at is null and (m.cleared_at is null or x.created_at > m.cleared_at) order by x.created_at desc limit 1) as last,
    case when ch.kind = 'dm' then (select jsonb_build_object('id', p.id, 'name', p.name, 'avatar', p.avatar, 'role', p.role,
        'last_seen', case when p.show_seen then p.last_seen end, 'show_seen', p.show_seen)
       from members o join profiles p on p.id = o.user_id where o.chat_id = ch.id and o.user_id <> auth.uid() limit 1) end as other,
    (select count(*)::int from members y where y.chat_id = ch.id) as members
  from members m join chats ch on ch.id = m.chat_id
  where m.user_id = auth.uid()
  order by m.pinned desc, ch.last_msg_at desc;
$$;
grant execute on function public.my_chats, public.open_saved, public.pin_message to authenticated;

-- voice messages, files and photos up to 20 MB
update storage.buckets set file_size_limit = 20971520, allowed_mime_types = array[
  'image/jpeg','image/png','image/webp','image/gif',
  'audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/aac','audio/wav',
  'application/pdf','text/plain','application/zip','application/x-zip-compressed',
  'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/octet-stream'] where id = 'clivo';

-- last-seen privacy is kept by the database: when someone hides it, the time is never stored
alter table public.profiles alter column last_seen drop not null;
create or replace function public.t_profile_seen() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.show_seen = false then new.last_seen := null;
  elsif new.last_seen is null then new.last_seen := now(); end if;
  return new;
end $$;
drop trigger if exists profiles_seen on public.profiles;
create trigger profiles_seen before insert or update on public.profiles for each row execute function public.t_profile_seen();
update public.profiles set last_seen = null where show_seen = false;
-- Clivo 2.4: profile photos (public bucket "avatars": anyone can see, each person writes only their own folder)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];
drop policy if exists avatars_read on storage.objects;
create policy avatars_read on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists avatars_write on storage.objects;
create policy avatars_write on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text and not public.is_banned());
drop policy if exists avatars_delete on storage.objects;
create policy avatars_delete on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
-- reactions can hold Clive wolf emoji (:w-awkward:)
alter table public.reactions drop constraint if exists reactions_emoji_check;
alter table public.reactions add constraint reactions_emoji_check check (char_length(emoji) <= 24);
-- voice notes arrive with codec parameters; allow them as they come
update storage.buckets set allowed_mime_types = array_cat(allowed_mime_types, array['video/webm','audio/x-m4a','audio/mp4a-latm','audio/x-wav','audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4;codecs=mp4a.40.2'])
  where id = 'clivo' and not ('video/webm' = any(allowed_mime_types));
create index if not exists messages_user on public.messages(user_id);
create index if not exists messages_reply on public.messages(reply_to);
create index if not exists reactions_chat on public.reactions(chat_id);
create index if not exists reactions_user on public.reactions(user_id);
create index if not exists blocks_blocked on public.blocks(blocked);
-- nobody signed out can call the functions; signed-in people can
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef loop
    execute format('revoke execute on function %s from public, anon', f.sig);
    execute format('grant execute on function %s to authenticated', f.sig);
  end loop;
end $$;
-- ---------------------------------------------------------------- Clivo 3: what other messengers don't have
-- a status with an end time ({e: emoji, t: text, k: kind, until: ms}); focus, class and sleep make delivery quiet
alter table public.profiles add column if not exists status jsonb;
alter table public.profiles drop constraint if exists profiles_status_size;
alter table public.profiles add constraint profiles_status_size check (status is null or char_length(status::text) <= 300);
grant update (status) on public.profiles to authenticated;

-- questions and answers: the asker (or an admin) marks the reply that answered a question; helpers collect thanks
create table if not exists public.answers (
  question uuid primary key references public.messages(id) on delete cascade,
  answer uuid not null references public.messages(id) on delete cascade,
  chat_id uuid not null references public.chats(id) on delete cascade,
  helper uuid references public.profiles(id) on delete set null,
  marked_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists answers_chat on public.answers(chat_id);
create index if not exists answers_helper on public.answers(helper);
create index if not exists answers_answer on public.answers(answer);
alter table public.answers enable row level security;
drop policy if exists answers_read on public.answers;
create policy answers_read on public.answers for select using (public.is_member(chat_id));
revoke all on public.answers from anon, authenticated;
grant select on public.answers to authenticated;

create or replace function public.mark_answer(q uuid, a uuid) returns void
language plpgsql security definer set search_path = public as $$
declare qm messages; am messages;
begin
  select * into qm from messages where id = q and deleted_at is null;
  select * into am from messages where id = a and deleted_at is null;
  if qm.id is null or am.id is null or qm.chat_id <> am.chat_id then raise exception 'not allowed'; end if;
  if not public.is_member(qm.chat_id) or public.is_banned() then raise exception 'not allowed'; end if;
  if auth.uid() is distinct from qm.user_id and not public.is_owner()
     and not exists (select 1 from members where chat_id = qm.chat_id and user_id = auth.uid() and role = 'admin') then raise exception 'not allowed'; end if;
  if am.user_id is null or am.user_id = qm.user_id then raise exception 'not allowed'; end if;
  insert into answers(question, answer, chat_id, helper, marked_by) values (q, a, qm.chat_id, am.user_id, auth.uid())
  on conflict (question) do update set answer = excluded.answer, helper = excluded.helper, marked_by = excluded.marked_by, created_at = now();
end $$;
create or replace function public.unmark_answer(q uuid) returns void
language plpgsql security definer set search_path = public as $$
declare qm messages;
begin
  select * into qm from messages where id = q;
  if qm.id is null then return; end if;
  if auth.uid() is distinct from qm.user_id and not public.is_owner()
     and not exists (select 1 from members where chat_id = qm.chat_id and user_id = auth.uid() and role = 'admin') then raise exception 'not allowed'; end if;
  delete from answers where question = q;
end $$;
create or replace function public.helped(p uuid) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from answers where helper = p;
$$;
do $$ begin begin alter publication supabase_realtime add table public.answers; exception when others then null; end; end $$;

-- living blocks: a shared checklist, an event with RSVPs, a Hisob maths challenge
alter table public.games drop constraint if exists games_type_check;
alter table public.games add constraint games_type_check check (type in ('ttt','duel','quiz','focus','chain','roleplay','rps','dice','icebreak','poll','todo','event','math'));

-- the person on the other side of a DM comes with their status
drop function if exists public.my_chats();
create or replace function public.my_chats() returns table (
  id uuid, kind text, slug text, title text, about text, emoji text, color text, official boolean, last_msg_at timestamptz,
  muted boolean, mute_until timestamptz, pinned boolean, archived boolean, cleared_at timestamptz, my_role text, created_by uuid,
  pinned_msg uuid, unread int, mentions int, others_read timestamptz, last jsonb, other jsonb, members int)
language sql stable security definer set search_path = public as $$
  select ch.id, ch.kind, ch.slug, ch.title, ch.about, ch.emoji, ch.color, ch.official, ch.last_msg_at,
    m.muted, m.mute_until, m.pinned, m.archived, m.cleared_at, m.role, ch.created_by, ch.pinned_msg,
    (select count(*)::int from messages x where x.chat_id = ch.id and x.created_at > greatest(m.last_read_at, coalesce(m.cleared_at, m.last_read_at))
       and x.user_id is distinct from auth.uid() and x.deleted_at is null) as unread,
    (select count(*)::int from messages x where x.chat_id = ch.id and x.created_at > m.last_read_at and x.deleted_at is null
       and x.data -> 'mentions' ? auth.uid()::text) as mentions,
    (select max(o.last_read_at) from members o where o.chat_id = ch.id and o.user_id <> auth.uid()) as others_read,
    (select jsonb_build_object('id', x.id, 'body', case when x.deleted_at is null then left(x.body, 120) else '' end, 'kind', x.kind, 'user_id', x.user_id, 'at', x.created_at,
        'deleted', x.deleted_at is not null, 'data', case when x.kind in ('game','progress','file','voice') then x.data else null end)
       from messages x where x.chat_id = ch.id and x.deleted_at is null and (m.cleared_at is null or x.created_at > m.cleared_at) order by x.created_at desc limit 1) as last,
    case when ch.kind = 'dm' then (select jsonb_build_object('id', p.id, 'name', p.name, 'avatar', p.avatar, 'role', p.role,
        'last_seen', case when p.show_seen then p.last_seen end, 'show_seen', p.show_seen, 'status', p.status)
       from members o join profiles p on p.id = o.user_id where o.chat_id = ch.id and o.user_id <> auth.uid() limit 1) end as other,
    (select count(*)::int from members y where y.chat_id = ch.id) as members
  from members m join chats ch on ch.id = m.chat_id
  where m.user_id = auth.uid()
  order by m.pinned desc, ch.last_msg_at desc;
$$;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef loop
    execute format('revoke execute on function %s from public, anon', f.sig);
    execute format('grant execute on function %s to authenticated', f.sig);
  end loop;
end $$;

-- Shaxmat: chess games played through Clivo chats (moves are UCI strings, the board lives in the Shaxmat app)
alter table public.games drop constraint if exists games_type_check;
alter table public.games add constraint games_type_check check (type in ('ttt','duel','quiz','focus','chain','roleplay','rps','dice','icebreak','poll','todo','event','math','chess'));

-- Clivo calls and lessons: a call is a games row (type 'call'); the voice is peer to peer, the desk travels by broadcast
alter table public.games drop constraint if exists games_type_check;
alter table public.games add constraint games_type_check check (type in ('ttt','duel','quiz','focus','chain','roleplay','rps','dice','icebreak','poll','todo','event','math','chess','call'));
