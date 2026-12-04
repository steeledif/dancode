# SQL Supabase: the files to run in Supabase, in order

`1-best-in-class.sql` is the whole database for Best in Class, written from docs/ARCHITECTURE.md §21.
It has been test-run on Postgres 16: the tables load, and the rules hold (members can't raise their own tier;
Classmate opens by itself at 6 notes across 3 pillars in 2 formats; sharing and starting letters wait for Classmate;
letters need 50 words to start and 20 to reply, wait for a reply, and respect the daily limit, blocks and Letters off;
under-18s always have Letters off; private notes, citations and letters are seen only by the people involved).

## One database for every site (owner, 4 Dec 2026)

Best in Class (with Interpretation School, the Frame Lab and the Sorting Room) and CM share **one** Supabase project and
one account per person. `memberships` (in `schema.sql`) records which sites each person has joined. Run the files in this
order: **`1-best-in-class.sql`, then `2-cm.sql`.** Tested together on Postgres 16.

## Setting it up (once)

Run them in number order, each in **SQL Editor → New query → paste the whole file → Run**.

1. **`1-best-in-class.sql`**: Best in Class, Interpretation School, the shared accounts and the memberships list.
2. **`2-cm.sql`**: CM (Civic Media).
3. **`3-storage.sql`**: first make a bucket in **Storage → New bucket** called `notes` with "Public" off, then run this.
4. **`4-make-me-editor.sql`**: after you have signed up on the site, put your user id in it (Authentication → Users)
   and run it.
5. Give the site its keys: **Project Settings → API**. The project URL and the publishable (anon) key go into Vercel as
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The secret (service role) key goes into Vercel only,
   as `SUPABASE_SERVICE_ROLE_KEY` (tick Sensitive), and is never shared in chat or committed.
6. The Numbers dashboard (Curator's Bench → Numbers): the counts table and its summary are already in `1-best-in-class.sql`.
   Make up a long private password and add it to Vercel as `NUMBERS_KEY` (a Secret). Type the same password once on
   the Numbers tab to see the real figures. Until accounts exist, this keeps the figures private to you.
