-- Step 3: private storage for sketches and voice notes.
-- FIRST make the bucket by hand: Supabase → Storage → New bucket → name it notes → leave "Public" OFF → Create.
-- THEN paste this whole file into SQL Editor → New query → Run.
-- Files are kept at notes/<member id>/<file>; this lets each member reach only their own folder.

create policy "own files" on storage.objects for all
  using (bucket_id = 'notes' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'notes' and (storage.foldername(name))[1] = auth.uid()::text);
