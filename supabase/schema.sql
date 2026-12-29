-- Vestis schema. Run in the Supabase SQL editor.
-- Also create private storage buckets: wardrobe-photos, outfit-selfies.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  style_preference text,
  trial_started_at timestamptz default now(),
  subscription_status text default 'trial',
  promo_code_used text,
  keep_selfies boolean default true,
  enhance_photos_default boolean default true,
  wardrobe_dna jsonb,
  created_at timestamptz default now()
);

create table if not exists public.wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text,
  category text,
  color text,
  color_alternatives jsonb,
  style text,
  season text,
  details text,
  pairs_with text,
  image_url text,
  is_starter boolean default false,
  last_worn_date timestamptz,
  wear_count integer default 0,
  created_at timestamptz default now()
);

create table if not exists public.outfit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  selfie_url text,
  detected_items jsonb,
  unmatched_items jsonb,
  worn_date date,
  created_at timestamptz default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination text,
  start_date date,
  end_date date,
  transportation text,
  bag_setup text,
  days jsonb,
  special_events jsonb,
  manual_notes text,
  weather_data jsonb,
  calendar_events jsonb,
  generated_plan jsonb,
  created_at timestamptz default now()
);

create table if not exists public.tryon_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  garment_id uuid,
  result_image_url text,
  created_at timestamptz default now()
);

create table if not exists public.google_tokens (
  user_id uuid primary key references auth.users(id) on delete cascade,
  access_token text,
  refresh_token text,
  expires_at timestamptz,
  scope text
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  user_email text,
  kind text,
  message text,
  context jsonb,
  created_at timestamptz default now()
);

create table if not exists public.promo_codes (
  code text primary key,
  active boolean default true,
  used_by uuid[] default '{}'
);

alter table public.profiles enable row level security;
alter table public.wardrobe_items enable row level security;
alter table public.outfit_logs enable row level security;
alter table public.trips enable row level security;
alter table public.tryon_history enable row level security;
alter table public.google_tokens enable row level security;
alter table public.feedback enable row level security;
alter table public.promo_codes enable row level security;

create policy "profiles self" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "wardrobe self" on public.wardrobe_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "outfit logs self" on public.outfit_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "trips self" on public.trips
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tryon self" on public.tryon_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "google tokens self" on public.google_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "feedback insert self" on public.feedback
  for insert with check (auth.uid() = user_id);
create policy "promo read active" on public.promo_codes
  for select using (active = true);
create policy "promo update used_by" on public.promo_codes
  for update using (active = true);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, trial_started_at, subscription_status)
  values (new.id, now(), 'trial')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

insert into storage.buckets (id, name, public)
values
  ('wardrobe-photos', 'wardrobe-photos', true),
  ('outfit-selfies', 'outfit-selfies', false)
on conflict (id) do nothing;

create policy "wardrobe photos read" on storage.objects
  for select using (bucket_id = 'wardrobe-photos');
create policy "wardrobe photos write" on storage.objects
  for insert with check (bucket_id = 'wardrobe-photos' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "wardrobe photos update" on storage.objects
  for update using (bucket_id = 'wardrobe-photos' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "wardrobe photos delete" on storage.objects
  for delete using (bucket_id = 'wardrobe-photos' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "selfies read" on storage.objects
  for select using (bucket_id = 'outfit-selfies' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "selfies write" on storage.objects
  for insert with check (bucket_id = 'outfit-selfies' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "selfies delete" on storage.objects
  for delete using (bucket_id = 'outfit-selfies' and auth.uid()::text = (storage.foldername(name))[1]);
