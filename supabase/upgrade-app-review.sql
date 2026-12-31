-- Run in the Supabase SQL editor for an existing The Lewk project.
-- Safe to re-run.

alter table public.profiles add column if not exists ai_consent boolean;
alter table public.profiles add column if not exists ai_consent_at timestamptz;

update storage.buckets
set public = false
where id in ('wardrobe-photos', 'outfit-selfies');

drop policy if exists "wardrobe photos read" on storage.objects;
create policy "wardrobe photos read" on storage.objects
  for select using (
    bucket_id = 'wardrobe-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
