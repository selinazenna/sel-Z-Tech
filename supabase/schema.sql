-- =========================================================
-- SEL-Z-TECH — Supabase database schema & security rules
-- Run this whole file once in: Supabase dashboard → SQL Editor → New query → Run
-- Safe to re-run (uses IF NOT EXISTS / OR REPLACE / DROP POLICY IF EXISTS).
-- =========================================================

-- ---------- Profiles (one per account) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'client' check (role in ('client','admin')),
  created_at timestamptz not null default now()
);

-- Create a profile automatically whenever someone signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Website users may update their own name but never their own role.
-- (auth.uid() is null in the SQL Editor / server context, where the owner may set roles.)
create or replace function public.protect_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end; $$;
drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_role();

-- ---------- Saved designs ----------
create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tool text not null,                -- mug | postcard | poster | avatar | tshirt | bottle | pen
  title text not null default 'Untitled design',
  data jsonb not null,               -- editable design (so clients can continue later)
  image_path text,                   -- PNG preview in the "designs" storage bucket
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists designs_user_idx on public.designs(user_id);

-- ---------- Merchandise requests ----------
create table if not exists public.merch_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  design_id uuid references public.designs(id) on delete set null,
  product text not null,
  quantity int not null default 1 check (quantity between 1 and 10000),
  options jsonb not null default '{}'::jsonb,   -- e.g. {"size":"M","colour":"#fff"}
  notes text,
  status text not null default 'new' check (status in ('new','in-review','quoted','in-production','completed','cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists merch_user_idx on public.merch_requests(user_id);

-- ---------- Announcements (Black Friday, launches, offers…) ----------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  body text,
  theme text not null default 'black-friday',
  cta_label text,
  cta_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Portfolio projects added from the admin dashboard ----------
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  status text not null default 'live' check (status in ('live','in-progress','concept')),
  description text,
  tech text[] not null default '{}',
  link text,
  image_url text,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.designs enable row level security;
alter table public.merch_requests enable row level security;
alter table public.announcements enable row level security;
alter table public.portfolio_projects enable row level security;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: update own or admin" on public.profiles;
create policy "profiles: update own or admin" on public.profiles for update using (id = auth.uid() or public.is_admin());

drop policy if exists "designs: owner or admin read" on public.designs;
create policy "designs: owner or admin read" on public.designs for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "designs: owner insert" on public.designs;
create policy "designs: owner insert" on public.designs for insert with check (user_id = auth.uid());
drop policy if exists "designs: owner update" on public.designs;
create policy "designs: owner update" on public.designs for update using (user_id = auth.uid());
drop policy if exists "designs: owner delete" on public.designs;
create policy "designs: owner delete" on public.designs for delete using (user_id = auth.uid());

drop policy if exists "merch: owner or admin read" on public.merch_requests;
create policy "merch: owner or admin read" on public.merch_requests for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "merch: owner insert" on public.merch_requests;
create policy "merch: owner insert" on public.merch_requests for insert with check (user_id = auth.uid() and status = 'new');
drop policy if exists "merch: admin update" on public.merch_requests;
create policy "merch: admin update" on public.merch_requests for update using (public.is_admin());

drop policy if exists "announcements: public read active" on public.announcements;
create policy "announcements: public read active" on public.announcements for select using (
  (active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now())) or public.is_admin());
drop policy if exists "announcements: admin write" on public.announcements;
create policy "announcements: admin write" on public.announcements for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "projects: public read" on public.portfolio_projects;
create policy "projects: public read" on public.portfolio_projects for select using (true);
drop policy if exists "projects: admin write" on public.portfolio_projects;
create policy "projects: admin write" on public.portfolio_projects for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Storage ----------
-- "designs": private PNG previews, each user writes only inside their own folder
insert into storage.buckets (id, name, public) values ('designs', 'designs', false) on conflict (id) do nothing;
-- "public-assets": public images for portfolio projects & announcements (admin upload only)
insert into storage.buckets (id, name, public) values ('public-assets', 'public-assets', true) on conflict (id) do nothing;

drop policy if exists "designs bucket: owner write" on storage.objects;
create policy "designs bucket: owner write" on storage.objects for insert
  with check (bucket_id = 'designs' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "designs bucket: owner update" on storage.objects;
create policy "designs bucket: owner update" on storage.objects for update
  using (bucket_id = 'designs' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "designs bucket: owner or admin read" on storage.objects;
create policy "designs bucket: owner or admin read" on storage.objects for select
  using (bucket_id = 'designs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop policy if exists "designs bucket: owner delete" on storage.objects;
create policy "designs bucket: owner delete" on storage.objects for delete
  using (bucket_id = 'designs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "public-assets: admin write" on storage.objects;
create policy "public-assets: admin write" on storage.objects for insert
  with check (bucket_id = 'public-assets' and public.is_admin());
drop policy if exists "public-assets: admin delete" on storage.objects;
create policy "public-assets: admin delete" on storage.objects for delete
  using (bucket_id = 'public-assets' and public.is_admin());

-- =========================================================
-- v2: ADMIN-ONLY ACCOUNTS — visitors never sign up.
-- Merch requests are sent without an account (name + email), with a PNG of the design.
-- =========================================================
alter table public.merch_requests alter column user_id drop not null;
alter table public.merch_requests
  add column if not exists name text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists design_tool text,
  add column if not exists design_title text,
  add column if not exists design_data jsonb,
  add column if not exists image_path text;

drop policy if exists "merch: owner insert" on public.merch_requests;
drop policy if exists "merch: public insert" on public.merch_requests;
create policy "merch: public insert" on public.merch_requests for insert to anon, authenticated
  with check (
    status = 'new' and user_id is null
    and char_length(coalesce(name, '')) between 2 and 100
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 160
    and char_length(coalesce(phone, '')) <= 40
    and char_length(coalesce(notes, '')) <= 1500
    and char_length(coalesce(design_title, '')) <= 100
    and (image_path is null or image_path like 'requests/%')
  );
drop policy if exists "merch: admin delete" on public.merch_requests;
create policy "merch: admin delete" on public.merch_requests for delete using (public.is_admin());

-- design previews for requests: anyone may ADD a PNG under designs/requests/ (no reading, overwriting or deleting)
drop policy if exists "designs bucket: public request upload" on storage.objects;
create policy "designs bucket: public request upload" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'designs' and (storage.foldername(name))[1] = 'requests' and lower(storage.extension(name)) = 'png');
drop policy if exists "designs bucket: admin delete" on storage.objects;
create policy "designs bucket: admin delete" on storage.objects for delete using (bucket_id = 'designs' and public.is_admin());
update storage.buckets set file_size_limit = 4194304, allowed_mime_types = array['image/png'] where id = 'designs';
update storage.buckets set file_size_limit = 5242880, allowed_mime_types = array['image/png','image/jpeg','image/webp'] where id = 'public-assets';

-- =========================================================
-- Make your account the super admin (after creating it in Authentication → Users):
--   update public.profiles set role = 'admin' where email = 'selztech5@gmail.com';
-- Then turn OFF "Allow new users to sign up" (Authentication → Sign In / Providers).
-- =========================================================