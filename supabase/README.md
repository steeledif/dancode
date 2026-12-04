# The database (build step 2)

`schema.sql` is the whole database for Best in Class, written from docs/ARCHITECTURE.md §21.
It has been test-run on Postgres 16: the tables load, and the rules hold (members can't raise their own tier;
Classmate opens by itself at 6 notes across 3 pillars in 2 formats; sharing and starting letters wait for Classmate;
letters need 50 words to start and 20 to reply, wait for a reply, and respect the daily limit, blocks and Letters off;
under-18s always have Letters off; private notes, citations and letters are seen only by the people involved).

## One database for every site (owner, 4 Dec 2026)

Best in Class (with Interpretation School, the Frame Lab and the Sorting Room) and CM share **one** Supabase project and
one account per person. `memberships` (in `schema.sql`) records which sites each person has joined. Run the files in this
order: **`schema.sql`, then `cm.sql`.** Tested together on Postgres 16.

## Setting it up (once)

1. Use the project already made (London region, Data API on, RLS on new tables on).
2. Open **SQL Editor → New query**, paste the whole of `schema.sql`, press **Run**. Then a new query with the whole of
   `cm.sql`, and **Run**.
3. In **Storage**, create a bucket called `notes` (not public), then run the commented-out policy at the end of `schema.sql`.
4. Make yourself the editor: after signing up on the site, run
   `update profiles set is_editor = true where id = '<your user id>';` (Authentication → Users shows the id).
5. Give the site its keys: **Project Settings → API**. The project URL and the publishable (anon) key go into Vercel as
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The secret (service role) key goes into Vercel only,
   as `SUPABASE_SERVICE_ROLE_KEY`, and is never shared in chat or committed.
6. The Numbers dashboard (Curator's Bench → Numbers): the counts table and its summary are already in `schema.sql`.
   Make up a long private password and add it to Vercel as `NUMBERS_KEY` (a Secret). Type the same password once on
   the Numbers tab to see the real figures. Until accounts exist, this keeps the figures private to you.
