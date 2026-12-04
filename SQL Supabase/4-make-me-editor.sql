-- Step 4: make yourself the editor (run once, after you have signed up on the site).
-- 1. Supabase → Authentication → Users: copy your user id (a long code like 1a2b3c4d-...).
-- 2. Paste it between the quotes below in place of PASTE-YOUR-USER-ID-HERE.
-- 3. SQL Editor → New query → paste this → Run. It should say "UPDATE 1".

update public.profiles set is_editor = true where id = 'PASTE-YOUR-USER-ID-HERE';
