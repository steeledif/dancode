-- CM (Civic Media): "Value everything, we sort everything." The open sister platform (docs/civic-media/PLAN.md).
-- Run AFTER 1-best-in-class.sql, in the one shared project (owner, 4 Dec 2026: one database for every site, one account per
-- person). SQL Editor → New query → paste all → Run, once. (It can also run on its own, which is how it was tested.)
-- Every table has Row Level Security on. Readers' readings are private; only totals are ever shown.

create extension if not exists pgcrypto;

-- ───────────────────────── People (skipped if Best in Class's schema.sql already made them) ─────────────────────────

create table if not exists public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  name       text not null check (char_length(name) between 1 and 80),
  age_band   text not null check (age_band in ('13-17','18+')),
  is_editor  boolean not null default false,                           -- set by hand by the owner only
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function public.is_editor() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce((select is_editor from profiles where id = auth.uid()), false) $$;

-- Only CM's own minimal profiles get these rules; Best in Class's schema.sql has its own guard and policies.
do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'profiles_guard') then
    create function public.cm_guard_profile() returns trigger language plpgsql security definer set search_path = public as $f$
    begin
      if (tg_op = 'INSERT' and new.is_editor) or (tg_op = 'UPDATE' and new.is_editor <> old.is_editor) then
        if not public.is_editor() then raise exception 'Only the editor can change that'; end if; end if;
      return new;
    end $f$;
    create trigger cm_profiles_guard before insert or update on public.profiles for each row execute function public.cm_guard_profile();
    create policy "cm: see names" on public.profiles for select using (true);
    create policy "cm: make your profile" on public.profiles for insert with check (id = auth.uid());
    create policy "cm: change your profile" on public.profiles for update using (id = auth.uid());
  end if;
end $$;

-- ───────────────────────── Posts and their labels ─────────────────────────

create table public.cm_posts (
  id         uuid primary key default gen_random_uuid(),
  author     uuid not null references public.profiles on delete cascade,
  frame      text not null check (frame in ('play','story','satire','opinion','persuasion','advert','instruction','fact')),
  audience   text not null default 'all' check (audience in ('all','13+','18+')),
  paid_by    text check (char_length(paid_by) <= 80),                    -- who paid, for adverts (and anything sponsored)
  title      text not null check (char_length(title) between 1 and 140),
  body       text not null default '' check (char_length(body) <= 5000),
  link       text check (link ~ '^https://' and char_length(link) <= 500),
  pledge     boolean not null check (pledge),                            -- "I made this as <frame> and I own how it travels"
  status     text not null default 'live' check (status in ('live','hidden','removed')), -- hidden/removed only for law and safety
  created_at timestamptz not null default now(),
  check (frame <> 'advert' or paid_by is not null)
);
create index cm_posts_frame_at on public.cm_posts (frame, created_at desc);
create index cm_posts_author on public.cm_posts (author);

-- Every label change is kept, so a creator can't quietly relabel a post after readers have taken it.
create table public.cm_label_changes (
  id         bigint generated always as identity primary key,
  post       uuid not null references public.cm_posts on delete cascade,
  old_frame  text not null,
  new_frame  text not null,
  readings_before int not null,
  at         timestamptz not null default now()
);

-- ───────────────────────── How readers took it ─────────────────────────

create table public.cm_readings (
  post       uuid not null references public.cm_posts on delete cascade,
  reader     uuid not null references public.profiles on delete cascade,
  taken_as   text not null check (taken_as in ('play','story','satire','opinion','persuasion','advert','instruction','fact')),
  me         text check (me in ('better','same','worse')),               -- the me test: if I live by this, am I better off?
  everyone   text check (everyone in ('yes','correction')),             -- the everyone test
  correction text check (char_length(correction) <= 500),
  dose       text check (dose in ('once','sometimes','often')),          -- how much of this I'd take in
  at         timestamptz not null default now(),
  primary key (post, reader)
);

create table public.cm_reports (
  id         bigint generated always as identity primary key,
  post       uuid not null references public.cm_posts on delete cascade,
  reporter   uuid not null references public.profiles on delete cascade,
  reason     text not null check (reason in ('illegal','unsafe','counterfeit')), -- counterfeit = a frame label that lies
  detail     text check (char_length(detail) <= 500),
  status     text not null default 'open' check (status in ('open','upheld','dismissed')),
  decided_by uuid references public.profiles, decided_at timestamptz,
  at         timestamptz not null default now(),
  unique (post, reporter)
);

-- ───────────────────────── Rules ─────────────────────────

-- Who may see a post: everyone sees all-ages; signed-in 13–17s also see 13+; 18+ needs an adult account.
create or replace function public.cm_can_see(aud text) returns boolean language sql stable security definer set search_path = public as $$
  select case aud
    when 'all' then true
    when '13+' then auth.uid() is not null
    else coalesce((select age_band = '18+' from profiles where id = auth.uid()), false) end
$$;

-- Authors may edit their words and relabel, but every relabel is logged; status is for the editor alone.
create or replace function public.cm_guard_post() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.status <> 'live' and not public.is_editor() then raise exception 'New posts start live'; end if;
    if new.audience = '18+' and (select age_band from profiles where id = new.author) = '13-17' then
      raise exception 'Under-18s can''t post for 18+'; end if;
    return new;
  end if;
  if new.status is distinct from old.status and not public.is_editor() then raise exception 'Only the editor can hide or remove a post'; end if;
  if new.author <> old.author or new.created_at <> old.created_at then raise exception 'That can''t change'; end if;
  if new.frame <> old.frame then
    insert into cm_label_changes (post, old_frame, new_frame, readings_before)
      values (old.id, old.frame, new.frame, (select count(*) from cm_readings where post = old.id));
  end if;
  return new;
end $$;
create trigger cm_posts_guard before insert or update on public.cm_posts for each row execute function public.cm_guard_post();

-- Nobody reads their own post into the totals.
create or replace function public.cm_guard_reading() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select author from cm_posts where id = new.post) = new.reader then raise exception 'You can''t read your own post into the totals'; end if;
  if new.everyone = 'correction' and coalesce(trim(new.correction), '') = '' then raise exception 'Say what the correction is'; end if;
  return new;
end $$;
create trigger cm_readings_guard before insert or update on public.cm_readings for each row execute function public.cm_guard_reading();

-- ───────────────────────── The totals (never who) ─────────────────────────

-- One post: how readers took it against the label. Totals only; nothing returned names a reader.
create or replace function public.cm_post_stats(p uuid) returns jsonb language sql stable security definer set search_path = public as $$
  select case when not exists (select 1 from cm_posts where id = p and status = 'live' and public.cm_can_see(audience)) then null else
  jsonb_build_object(
    'readings', count(r.*),
    'match', count(r.*) filter (where r.taken_as = (select frame from cm_posts where id = p)),
    'takenAs', coalesce((select jsonb_object_agg(taken_as, n) from (select taken_as, count(*) n from cm_readings where post = p group by 1) x), '{}'),
    'me', coalesce((select jsonb_object_agg(me, n) from (select me, count(*) n from cm_readings where post = p and me is not null group by 1) x), '{}'),
    'everyone', coalesce((select jsonb_object_agg(everyone, n) from (select everyone, count(*) n from cm_readings where post = p and everyone is not null group by 1) x), '{}'),
    'dose', coalesce((select jsonb_object_agg(dose, n) from (select dose, count(*) n from cm_readings where post = p and dose is not null group by 1) x), '{}'),
    'relabels', (select count(*) from cm_label_changes where post = p)
  ) end
  from cm_readings r where r.post = p
$$;

-- One creator's label record: of all readings of their live posts, how many matched the label.
create or replace function public.cm_creator_stats(u uuid) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'posts', (select count(*) from cm_posts where author = u and status = 'live'),
    'readings', count(r.*),
    'match', count(r.*) filter (where r.taken_as = p.frame),
    'upheldCounterfeit', (select count(*) from cm_reports c join cm_posts q on q.id = c.post where q.author = u and c.reason = 'counterfeit' and c.status = 'upheld')
  )
  from cm_posts p left join cm_readings r on r.post = p.id
  where p.author = u and p.status = 'live'
$$;

-- ───────────────────────── Who can do what ─────────────────────────

alter table public.cm_posts enable row level security;
alter table public.cm_label_changes enable row level security;
alter table public.cm_readings enable row level security;
alter table public.cm_reports enable row level security;

create policy "see posts" on public.cm_posts for select
  using ((status = 'live' and public.cm_can_see(audience)) or author = auth.uid() or public.is_editor());
create policy "post as yourself" on public.cm_posts for insert with check (author = auth.uid());
create policy "edit your own" on public.cm_posts for update using (author = auth.uid() or public.is_editor());
create policy "delete your own" on public.cm_posts for delete using (author = auth.uid() or public.is_editor());

create policy "see label history" on public.cm_label_changes for select
  using (exists (select 1 from cm_posts p where p.id = post and ((p.status = 'live' and public.cm_can_see(p.audience)) or p.author = auth.uid())) or public.is_editor());

create policy "read in" on public.cm_readings for insert with check (reader = auth.uid()
  and exists (select 1 from cm_posts p where p.id = post and p.status = 'live' and public.cm_can_see(p.audience)));
create policy "see your own readings" on public.cm_readings for select using (reader = auth.uid());
create policy "change your reading" on public.cm_readings for update using (reader = auth.uid());
create policy "take back your reading" on public.cm_readings for delete using (reader = auth.uid());

create policy "report" on public.cm_reports for insert with check (reporter = auth.uid() and status = 'open');
create policy "see your reports" on public.cm_reports for select using (reporter = auth.uid() or public.is_editor());
create policy "decide reports" on public.cm_reports for update using (public.is_editor());

grant execute on function public.cm_post_stats(uuid), public.cm_creator_stats(uuid) to anon, authenticated;
