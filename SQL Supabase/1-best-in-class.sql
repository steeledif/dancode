-- Best in Class: the database (docs/ARCHITECTURE.md §21), for build step 2.
-- Paste the whole file into Supabase → SQL Editor → New query → Run, once, on a new project.
-- Private by default: every table has Row Level Security switched on, and nothing is readable
-- unless a policy below says so. There are no tables for likes, views, followers or comments.

create extension if not exists pgcrypto;

-- ───────────────────────── People ─────────────────────────

create table public.profiles (
  id            uuid primary key references auth.users on delete cascade,
  name          text not null check (char_length(name) between 1 and 80),
  bio           text check (char_length(bio) <= 400),
  role_line     text check (char_length(role_line) <= 120),           -- "Physiotherapist, Lagos"
  tier          text not null default 'joiner' check (tier in ('joiner','classmate','fellow','host')),
  is_editor     boolean not null default false,                        -- set by hand by the owner only
  age_band      text not null check (age_band in ('13-17','18+')),
  letters_on    boolean not null default true,
  letters_digest boolean not null default true,
  review_count  int,                                                   -- null = use the setting
  hosting_cap_hours int,                                               -- null = use the setting
  created_at    timestamptz not null default now()
);

create table public.curators (                                         -- volunteer curators (Classmates and Fellows)
  member_id   uuid primary key references public.profiles on delete cascade,
  pillars     text[] not null check (array_length(pillars,1) between 1 and 2),
  approved_at timestamptz not null default now()
);

create table public.curator_applications (
  id         uuid primary key default gen_random_uuid(),
  member_id  uuid not null references public.profiles on delete cascade,
  pillars    text[] not null,
  why        text not null,
  proud_of   text,
  status     text not null default 'new' check (status in ('new','approved','declined')),
  created_at timestamptz not null default now()
);

-- ───────────────────────── The library ─────────────────────────

create table public.pillars (
  id text primary key,                                                -- body, medicine, psychology, philosophy, history, frontier
  n int not null, name text not null, short text not null, colour text not null, tint text not null
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  pillar_id text not null references public.pillars,
  name text not null,
  replaced_by uuid references public.tags,                            -- renames and retirements keep old links working
  unique (pillar_id, name)
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  title text not null, subtitle text,
  made_by uuid references public.profiles,                            -- null = the editor
  created_at timestamptz not null default now()
);

create table public.works (
  id text primary key,
  topic_id uuid references public.topics,
  pillar_id text not null references public.pillars,
  tag_id uuid references public.tags,
  title text not null, author text not null, year text,
  form text, length text,
  evidence int not null check (evidence between 1 and 5),
  mechanism text not null, body jsonb not null default '[]', prompt text not null,
  video jsonb,                                                        -- {source, url, mins, doorway:[start,end], credit}
  transcript jsonb,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz
);

create table public.pairings (
  from_work text references public.works on delete cascade,
  to_work   text references public.works on delete cascade,
  kind text not null check (kind in ('Root','Counterpoint')),
  note text,
  primary key (from_work, to_work)
);

create table public.editorials (
  id uuid primary key default gen_random_uuid(),
  issue int not null unique, title text not null, question text, intro text,
  topic_id uuid references public.topics,
  starts_on date not null, weeks int not null default 8 check (weeks between 1 and 26),
  live_classes int not null default 1,
  live_at timestamptz, live_mins int default 90,
  live_grow text default 'day' check (live_grow in ('day','live','days')), live_grow_days int default 2,
  status text not null default 'planned' check (status in ('planned','running','archived'))
);
create unique index one_running_editorial on public.editorials ((true)) where status = 'running';

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  editorial_id uuid not null references public.editorials on delete cascade,
  n int not null, title text not null, description text,
  unique (editorial_id, n)
);
create table public.chapter_works (
  chapter_id uuid references public.chapters on delete cascade,
  work_id text references public.works on delete cascade,
  position int not null default 0,
  primary key (chapter_id, work_id)
);

-- ───────────────────────── Fellows and classes ─────────────────────────

create table public.series (
  id uuid primary key default gen_random_uuid(),
  fellow_id uuid not null references public.profiles on delete cascade,
  title text not null,
  topic_ids uuid[] not null default '{}',
  complete_at timestamptz
);

create table public.classes (
  id text primary key,
  series_id uuid references public.series on delete cascade,       -- null = imported by the editor
  topic_id uuid references public.topics,
  pillar_id text not null references public.pillars,
  tag_id uuid references public.tags,
  title text not null, by_name text not null,
  mins int not null, evidence int not null check (evidence between 1 and 5),
  mechanism text not null, prompt text not null, body jsonb not null default '[]',
  video jsonb, doorway int4range, transcript jsonb, transcript_kind text check (transcript_kind in ('full','key')),
  credit jsonb,                                                       -- {channel, platform, url}
  planned_on date,
  status text not null default 'coming_soon' check (status in ('coming_soon','in_review','published','returned')),
  review_note text,
  published_at timestamptz
);

create table public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  class_id text references public.classes,                          -- the recording, once there is one
  series_id uuid references public.series,                          -- null = this issue's live class
  editorial_id uuid references public.editorials,
  title text not null, starts_at timestamptz not null, mins int not null default 60,
  hosts uuid[] not null default '{}', arc jsonb, reflection text
);

create table public.live_questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.live_sessions on delete cascade,
  member_id uuid not null references public.profiles on delete cascade,
  text text not null check (char_length(text) between 20 and 600),
  status text not null default 'waiting' check (status in ('waiting','on_the_table','answered','set_aside')),
  created_at timestamptz not null default now()
);

-- ───────────────────────── Members' own work ─────────────────────────

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles on delete cascade,
  format text not null check (format in ('Write','Poem','Sketch','Voice Note')),
  title text not null, body text not null,
  file_path text,                                                     -- sketch or voice note in private storage
  work_id text, class_id text,                                        -- what it responds to (or neither)
  stamp text,                                                         -- a moment in the video, "12:40"
  shared boolean not null default false,
  shared_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.notes (member_id);

create table public.progress (                                        -- the Mind Map: finished and written about
  member_id uuid references public.profiles on delete cascade,
  item_id text not null,                                              -- a work or class id
  finished_at timestamptz not null default now(),
  primary key (member_id, item_id)
);

create table public.citations (
  id uuid primary key default gen_random_uuid(),
  citer_id uuid not null references public.profiles on delete cascade,
  cited_id uuid references public.profiles on delete set null,       -- null when the source is a work, not a member
  source text not null,                                               -- note, work or class id
  passage text not null check (char_length(passage) <= 600),
  private_note text,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Letters ─────────────────────────

create table public.letter_threads (
  id uuid primary key default gen_random_uuid(),
  started_by uuid not null references public.profiles on delete cascade,
  other uuid not null references public.profiles on delete cascade,
  status text not null default 'request' check (status in ('request','open','declined')),
  created_at timestamptz not null default now(),
  unique (started_by, other), check (started_by <> other)
);
create table public.letters (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.letter_threads on delete cascade,
  from_id uuid not null references public.profiles on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create table public.blocks (
  blocker uuid references public.profiles on delete cascade,
  blocked uuid references public.profiles on delete cascade,
  primary key (blocker, blocked)
);

-- ───────────────────────── Looking after the place ─────────────────────────

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null references public.profiles on delete cascade,
  kind text not null check (kind in ('note','class','letter','live')),
  target text not null, reason text not null,
  status text not null default 'open' check (status in ('open','kept','hidden')),
  decided_by uuid references public.profiles, decided_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.suggestions (                                     -- curators suggest works for editorials
  id uuid primary key default gen_random_uuid(),
  curator_id uuid not null references public.profiles on delete cascade,
  title text not null, link text, pillar_id text references public.pillars,
  evidence int check (evidence between 1 and 5), why text not null,
  status text not null default 'new' check (status in ('new','accepted','aside')),
  created_at timestamptz not null default now()
);

create table public.margin (                                          -- the Community Margin for an editorial
  editorial_id uuid references public.editorials on delete cascade,
  note_id uuid references public.notes on delete cascade,
  position int not null default 0,
  chosen_by uuid references public.profiles,
  confirmed boolean not null default false,                           -- curators recommend; the editor confirms
  primary key (editorial_id, note_id)
);

create table public.sources (                                         -- the import pipeline
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('youtube_channel','rss','manual')),
  url text not null, pillar_id text references public.pillars, active boolean not null default true
);
create table public.imported_items (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.sources on delete set null,
  url text not null unique, title text, raw jsonb, ai_suggestion jsonb,
  status text not null default 'new' check (status in ('new','accepted','rejected')),
  created_at timestamptz not null default now()
);

create table public.settings (
  id boolean primary key default true check (id),                     -- one row only
  ai_service text not null default 'gemini-free',
  ai_cap_pence int not null default 0,
  approvals int not null default 1,
  review_count int not null default 3,
  hosting_cap_hours int default 10,
  first_letters_per_day int not null default 3,
  first_letter_min_words int not null default 50,
  reply_min_words int not null default 20
);
insert into public.settings default values;

-- ───────────────────────── Helpers ─────────────────────────

create or replace function public.is_editor() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce((select is_editor from profiles where id = auth.uid()), false) $$;

create or replace function public.is_curator() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from curators where member_id = auth.uid()) $$;

create or replace function public.tier_of(uid uuid) returns text language sql stable security definer set search_path = public as
$$ select tier from profiles where id = uid $$;

-- Classmate opens by itself: 6 notes across 3 pillars in 2 formats (docs/ARCHITECTURE.md §10).
create or replace function public.check_classmate() returns trigger language plpgsql security definer set search_path = public as $$
declare n int; p int; f int;
begin
  select count(*), count(distinct coalesce(w.pillar_id, c.pillar_id)), count(distinct nt.format)
    into n, p, f
    from notes nt left join works w on w.id = nt.work_id left join classes c on c.id = nt.class_id
   where nt.member_id = new.member_id;
  if n >= 6 and p >= 3 and f >= 2 then
    perform set_config('bic.system', 'on', true);                    -- the site itself, not the member, raises the tier
    update profiles set tier = 'classmate' where id = new.member_id and tier = 'joiner';
    perform set_config('bic.system', 'off', true);
  end if;
  return new;
end $$;
create trigger notes_classmate after insert on public.notes for each row execute function public.check_classmate();

-- Members may change their own profile, but never their tier or editor flag.
create or replace function public.guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if not public.is_editor() and (new.tier <> 'joiner' or new.is_editor or new.review_count is not null or new.hosting_cap_hours is not null) then
      raise exception 'Everyone begins as a Joiner';
    end if;
  elsif coalesce(current_setting('bic.system', true), 'off') <> 'on' and not public.is_editor()
     and (new.tier <> old.tier or new.is_editor <> old.is_editor
     or new.review_count is distinct from old.review_count or new.hosting_cap_hours is distinct from old.hosting_cap_hours) then
    raise exception 'Only the editor can change that';
  end if;
  if new.age_band = '13-17' then new.letters_on := false; end if;    -- under-18s never have Letters
  return new;
end $$;
create trigger profiles_guard before insert or update on public.profiles for each row execute function public.guard_profile();

-- Letters: Classmates and above start; first letters 50 words, replies 20; 3 first letters a day; respect off and blocks.
create or replace function public.guard_thread() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.tier_of(new.started_by) = 'joiner' then raise exception 'Starting letters opens at Classmate'; end if;
  if (select age_band from profiles where id = new.started_by) = '13-17' then raise exception 'Letters are off for under-18s'; end if;
  if not (select letters_on from profiles where id = new.other) then raise exception 'This member is not taking letters'; end if;
  if exists (select 1 from blocks where (blocker = new.other and blocked = new.started_by) or (blocker = new.started_by and blocked = new.other)) then
    raise exception 'Letters are not possible between these members'; end if;
  if (select count(*) from letter_threads where started_by = new.started_by and created_at > now() - interval '1 day')
     >= (select first_letters_per_day from settings) then raise exception 'Daily limit on first letters reached'; end if;
  return new;
end $$;
create trigger threads_guard before insert on public.letter_threads for each row execute function public.guard_thread();

create or replace function public.guard_letter() returns trigger language plpgsql security definer set search_path = public as $$
declare t letter_threads; is_first boolean; words int := array_length(regexp_split_to_array(trim(new.body), '\s+'), 1);
begin
  select * into t from letter_threads where id = new.thread_id;
  if new.from_id not in (t.started_by, t.other) then raise exception 'Not your letters'; end if;
  is_first := not exists (select 1 from letters where thread_id = new.thread_id);
  if is_first and words < (select first_letter_min_words from settings) then raise exception 'A first letter needs more words'; end if;
  if not is_first and words < (select reply_min_words from settings) then raise exception 'A reply needs more words'; end if;
  if t.status = 'declined' then raise exception 'This correspondence is closed'; end if;
  if t.status = 'request' and new.from_id = t.started_by and not is_first then raise exception 'Wait for a reply'; end if;
  if t.status = 'request' and new.from_id = t.other then update letter_threads set status = 'open' where id = t.id; end if;
  return new;
end $$;
create trigger letters_guard before insert on public.letters for each row execute function public.guard_letter();

-- Sharing a note needs Classmate.
create or replace function public.guard_share() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.shared and not coalesce(old.shared, false) then
    if public.tier_of(new.member_id) = 'joiner' then raise exception 'Sharing opens at Classmate'; end if;
    new.shared_at := now();
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger notes_share before insert or update on public.notes for each row execute function public.guard_share();

-- ───────────────────────── Who can see what (Row Level Security) ─────────────────────────

-- Written out one by one so Supabase's checker can see every table has Row Level Security on.
alter table public.profiles enable row level security;
alter table public.curators enable row level security;
alter table public.curator_applications enable row level security;
alter table public.pillars enable row level security;
alter table public.tags enable row level security;
alter table public.topics enable row level security;
alter table public.works enable row level security;
alter table public.pairings enable row level security;
alter table public.editorials enable row level security;
alter table public.chapters enable row level security;
alter table public.chapter_works enable row level security;
alter table public.series enable row level security;
alter table public.classes enable row level security;
alter table public.live_sessions enable row level security;
alter table public.live_questions enable row level security;
alter table public.notes enable row level security;
alter table public.progress enable row level security;
alter table public.citations enable row level security;
alter table public.letter_threads enable row level security;
alter table public.letters enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.suggestions enable row level security;
alter table public.margin enable row level security;
alter table public.sources enable row level security;
alter table public.imported_items enable row level security;
alter table public.settings enable row level security;

-- Public library: anyone may read what is published; only the editor writes.
create policy "read pillars" on public.pillars for select using (true);
create policy "read tags" on public.tags for select using (true);
create policy "read topics" on public.topics for select using (true);
create policy "read works" on public.works for select using (status = 'published' or public.is_editor());
create policy "read pairings" on public.pairings for select using (true);
create policy "read editorials" on public.editorials for select using (status <> 'planned' or public.is_editor());
create policy "read chapters" on public.chapters for select using (true);
create policy "read chapter works" on public.chapter_works for select using (true);
create policy "read series" on public.series for select using (true);
create policy "read classes" on public.classes for select using (status in ('coming_soon','published') or public.is_editor()
  or public.is_curator() or series_id in (select id from series where fellow_id = auth.uid()));
create policy "read live" on public.live_sessions for select using (true);
create policy "read settings" on public.settings for select using (true);
create policy "read margin" on public.margin for select using (confirmed or public.is_editor() or public.is_curator());
create policy "read curators" on public.curators for select using (true);

do $$ declare t text; begin
  foreach t in array array['pillars','tags','topics','works','pairings','editorials','chapters','chapter_works','live_sessions',
    'settings','sources','imported_items','curators'] loop
    execute format('create policy "editor writes %1$s" on public.%1$I for all using (public.is_editor()) with check (public.is_editor())', t);
  end loop;
end $$;

-- Profiles: everyone signed in can see names and bios; you edit only your own.
create policy "read profiles" on public.profiles for select using (auth.role() = 'authenticated');
create policy "make own profile" on public.profiles for insert with check (id = auth.uid());
create policy "edit own profile" on public.profiles for update using (id = auth.uid() or public.is_editor());

-- Fellows manage their own series and classes; the editor manages all.
create policy "fellow series" on public.series for all
  using (fellow_id = auth.uid() or public.is_editor())
  with check ((fellow_id = auth.uid() and public.tier_of(auth.uid()) in ('fellow','host')) or public.is_editor());
create policy "fellow classes" on public.classes for all
  using (series_id in (select id from series where fellow_id = auth.uid()) or public.is_editor())
  with check (series_id in (select id from series where fellow_id = auth.uid()) or public.is_editor());
create policy "curators review classes" on public.classes for update using (public.is_curator());

-- Notes: yours alone, unless you share one.
create policy "own notes" on public.notes for all using (member_id = auth.uid()) with check (member_id = auth.uid());
create policy "shared notes" on public.notes for select using (shared or public.is_editor());
create policy "own progress" on public.progress for all using (member_id = auth.uid()) with check (member_id = auth.uid());

-- Citations: only the two people involved.
create policy "citations two people" on public.citations for select using (citer_id = auth.uid() or cited_id = auth.uid());
create policy "make citation" on public.citations for insert with check (citer_id = auth.uid());
create policy "remove own citation" on public.citations for delete using (citer_id = auth.uid());

-- Letters: only the two people; the editor reads a thread only when it has been reported.
create policy "threads two people" on public.letter_threads for select using (auth.uid() in (started_by, other)
  or (public.is_editor() and exists (select 1 from reports r where r.kind = 'letter' and r.target = letter_threads.id::text)));
create policy "start thread" on public.letter_threads for insert with check (started_by = auth.uid());
create policy "decline thread" on public.letter_threads for update using (other = auth.uid());
create policy "delete thread" on public.letter_threads for delete using (auth.uid() in (started_by, other));
create policy "letters two people" on public.letters for select using (exists (select 1 from letter_threads t where t.id = thread_id
  and (auth.uid() in (t.started_by, t.other) or (public.is_editor() and exists (select 1 from reports r where r.kind = 'letter' and r.target = t.id::text)))));
create policy "write letter" on public.letters for insert with check (from_id = auth.uid());
create policy "own blocks" on public.blocks for all using (blocker = auth.uid()) with check (blocker = auth.uid());

-- Live questions: you see your own; hosts and the editor see all for their session.
create policy "own questions" on public.live_questions for all using (member_id = auth.uid()) with check (member_id = auth.uid());
create policy "hosts see questions" on public.live_questions for select using (public.is_editor()
  or exists (select 1 from live_sessions s where s.id = session_id and auth.uid() = any (s.hosts)));
create policy "hosts sort questions" on public.live_questions for update using (public.is_editor()
  or exists (select 1 from live_sessions s where s.id = session_id and auth.uid() = any (s.hosts)));

-- Reports go to the editor and curators; the reporter sees their own.
create policy "make report" on public.reports for insert with check (reporter = auth.uid());
create policy "see reports" on public.reports for select using (reporter = auth.uid() or public.is_editor() or public.is_curator());
create policy "decide reports" on public.reports for update using (public.is_editor());

-- Curators.
create policy "apply" on public.curator_applications for insert with check (member_id = auth.uid()
  and public.tier_of(auth.uid()) in ('classmate','fellow','host'));
create policy "see applications" on public.curator_applications for select using (member_id = auth.uid() or public.is_editor());
create policy "decide applications" on public.curator_applications for update using (public.is_editor());
create policy "suggest" on public.suggestions for insert with check (curator_id = auth.uid() and public.is_curator());
create policy "see suggestions" on public.suggestions for select using (curator_id = auth.uid() or public.is_editor());
create policy "decide suggestions" on public.suggestions for update using (public.is_editor());
create policy "curators recommend margin" on public.margin for insert with check ((public.is_curator() and not confirmed) or public.is_editor());
create policy "editor margin" on public.margin for update using (public.is_editor());
create policy "editor margin delete" on public.margin for delete using (public.is_editor());

-- ───────────────────────── The owner's Numbers (anonymous counts) ─────────────────────────
-- Owner, 4 Dec 2026: totals and averages only, nobody named. No cookies: each page load has a random visit id held
-- only in memory. Written only by the site's server (service role); nobody can read rows directly, only the summary.

create table public.site_counts (
  id       bigint generated always as identity primary key,
  at       timestamptz not null default now(),
  visit    text not null check (char_length(visit) <= 64),
  kind     text not null check (kind in ('visit','page','beat','video_start','video_finish','watch','note','answer','cite','app_installed','book_pdf','event_interest','club_join')),
  path     text check (char_length(path) <= 200),
  item     text check (char_length(item) <= 120),
  pillar   text check (char_length(pillar) <= 20),
  sub      text check (char_length(sub) <= 120),                      -- the type: work, class, Doorway or full, a note's format
  seconds  int check (seconds between 0 and 21600),
  source   text check (char_length(source) <= 20),                    -- direct, search, shared, other site
  device   text check (char_length(device) <= 10)
);
create index site_counts_at on public.site_counts (at);
create index site_counts_kind_at on public.site_counts (kind, at);
alter table public.site_counts enable row level security;               -- no policies: only the server's service role reaches it

-- The whole dashboard in one call: numbers_summary(30) for the last 30 days.
create or replace function public.numbers_summary(days int) returns jsonb
language sql stable security definer set search_path = public as $$
  with c as (select * from site_counts where at >= now() - make_interval(days => days)),
  v as (select visit, coalesce(sum(seconds) filter (where kind = 'beat'), 0) as secs,
               count(*) filter (where kind = 'video_start') as vids, count(*) filter (where kind = 'page') as pages
        from c group by visit having count(*) filter (where kind = 'visit') > 0)
  select jsonb_build_object(
    'days', days,
    'members', (select jsonb_build_object('total', count(*), 'joiner', count(*) filter (where tier = 'joiner'), 'classmate', count(*) filter (where tier = 'classmate'),
                 'fellow', count(*) filter (where tier = 'fellow'), 'host', count(*) filter (where tier = 'host'),
                 'new7', count(*) filter (where created_at >= now() - interval '7 days'), 'new30', count(*) filter (where created_at >= now() - interval '30 days')) from profiles),
    'visits', (select count(*) from v),
    'avgVisitSeconds', (select coalesce(round(avg(secs)), 0) from v),
    'avgVideosPerVisit', (select coalesce(round(avg(vids)::numeric, 2), 0) from v),
    'avgPagesPerVisit', (select coalesce(round(avg(pages)::numeric, 2), 0) from v),
    'perDay', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'visits', n) order by d), '[]') from (select date_trunc('day', at)::date d, count(*) n from c where kind = 'visit' group by 1) x),
    'sources', (select coalesce(jsonb_object_agg(source, n), '{}') from (select coalesce(source, 'direct') source, count(*) n from c where kind = 'visit' group by 1) x),
    'devices', (select coalesce(jsonb_object_agg(device, n), '{}') from (select coalesce(device, 'computer') device, count(*) n from c where kind = 'visit' group by 1) x),
    'actions', (select coalesce(jsonb_object_agg(kind, n), '{}') from (select kind, count(*) n from c where kind in ('note','answer','cite','app_installed','book_pdf','event_interest','club_join') group by 1) x),
    'pillars', (select coalesce(jsonb_agg(x), '[]') from (
        select pillar, count(*) filter (where kind = 'video_start') starts, count(*) filter (where kind = 'video_finish') finishes,
               coalesce(sum(seconds) filter (where kind = 'watch'), 0) watch_seconds, count(*) filter (where kind = 'note') notes,
               count(distinct item) filter (where kind = 'video_start') items
        from c where pillar is not null group by pillar) x),
    'types', (select coalesce(jsonb_agg(x), '[]') from (
        select sub as type, count(*) filter (where kind = 'video_start') starts, count(*) filter (where kind = 'video_finish') finishes
        from c where kind in ('video_start','video_finish') group by sub) x),
    'items', (select coalesce(jsonb_agg(x), '[]') from (
        select item, pillar, count(*) filter (where kind = 'video_start') starts, count(*) filter (where kind = 'video_finish') finishes
        from c where kind in ('video_start','video_finish') and item is not null group by item, pillar) x)
  );
$$;
revoke all on function public.numbers_summary(int) from public, anon, authenticated;

-- ───────────────────────── Which sites someone has joined ─────────────────────────
-- Owner, 4 Dec 2026: one shared database and one account per person for every site (Best in Class, its Interpretation
-- School with the Frame Lab and Sorting Room, and CM). Joining another site is one tap, but always the person's choice.

create table public.memberships (
  member_id  uuid not null references public.profiles on delete cascade,
  site       text not null check (site in ('bic','frame-lab','sorting-room','cm')),
  status     text not null default 'joined' check (status in ('invited','joined','declined','left')),
  changed_at timestamptz not null default now(),
  primary key (member_id, site)
);
alter table public.memberships enable row level security;

-- Members join, decline or leave for themselves. Invitations and the Sorting Room are for the editor to give.
create or replace function public.guard_membership() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_editor() then new.changed_at := now(); return new; end if;
  if new.status = 'invited' then raise exception 'Only the editor sends invitations'; end if;
  if new.site = 'sorting-room' and new.status = 'joined' and not exists (
       select 1 from memberships where member_id = new.member_id and site = 'sorting-room' and status = 'invited') then
    raise exception 'The Sorting Room is by invitation'; end if;
  if new.site in ('frame-lab','sorting-room') and new.status = 'joined'
     and (select age_band from profiles where id = new.member_id) <> '18+' then
    raise exception 'The Frame Lab and the Sorting Room are for adults (18+)'; end if;
  new.changed_at := now();
  return new;
end $$;
create trigger memberships_guard before insert or update on public.memberships for each row execute function public.guard_membership();

create policy "see your memberships" on public.memberships for select using (member_id = auth.uid() or public.is_editor());
create policy "join or decline" on public.memberships for insert with check (member_id = auth.uid() or public.is_editor());
create policy "change your membership" on public.memberships for update using (member_id = auth.uid() or public.is_editor());
create policy "editor removes" on public.memberships for delete using (public.is_editor());

-- ───────────────────────── Starting content ─────────────────────────

insert into public.pillars (id, n, name, short, colour, tint) values
  ('body', 1, 'The Body', 'Body', '#3F7330', '#EAF0E4'),
  ('medicine', 2, 'Medicine & Clinical Upkeep', 'Medicine', '#24506A', '#E6ECEF'),
  ('psychology', 3, 'Psychology & Behavioural Science', 'Psychology', '#4B3A63', '#ECE9EF'),
  ('philosophy', 4, 'Philosophy & Applied Ethics', 'Philosophy', '#6E3157', '#F2E8EE'),
  ('history', 5, 'History & Civilisation', 'History', '#9A3412', '#F2E9E3'),
  ('frontier', 6, 'The Frontier', 'Frontier', '#7A5A14', '#F0ECE1');

-- Private storage for sketches and voice notes: see 3-storage.sql (run after making the "notes" bucket).
