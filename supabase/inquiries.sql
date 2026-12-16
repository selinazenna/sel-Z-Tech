-- =========================================================
-- SEL-Z-TECH — v3: project inquiries from the Contact page
-- Run this once in Supabase → SQL Editor (after schema.sql). Safe to run again.
--
-- Visitors (no account) may ADD an inquiry and upload ONE attachment.
-- They can never read, change or delete anything. Only the admin can.
-- =========================================================

create table if not exists public.inquiries (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  name              text not null,
  email             text not null,
  phone             text,
  budget            text,
  services          text,
  project_title     text not null,
  description       text not null,
  preferred_contact text,
  attachment_path   text,
  attachment_name   text,
  status            text not null default 'new'
                    check (status in ('new', 'replied', 'in-progress', 'won', 'closed'))
);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);

alter table public.inquiries enable row level security;

drop policy if exists "inquiries: public insert" on public.inquiries;
create policy "inquiries: public insert" on public.inquiries for insert to anon, authenticated
  with check (
    status = 'new'
    and char_length(name) between 2 and 120
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 160
    and char_length(coalesce(phone, '')) <= 40
    and char_length(coalesce(budget, '')) <= 60
    and char_length(coalesce(services, '')) <= 400
    and char_length(project_title) between 2 and 150
    and char_length(description) between 20 and 5000
    and char_length(coalesce(preferred_contact, '')) <= 40
    and char_length(coalesce(attachment_name, '')) <= 200
    and (attachment_path is null or attachment_path like 'uploads/%')
  );

drop policy if exists "inquiries: admin read" on public.inquiries;
create policy "inquiries: admin read" on public.inquiries for select using (public.is_admin());
drop policy if exists "inquiries: admin update" on public.inquiries;
create policy "inquiries: admin update" on public.inquiries for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "inquiries: admin delete" on public.inquiries;
create policy "inquiries: admin delete" on public.inquiries for delete using (public.is_admin());

-- Private bucket for attachments (8 MB; documents and images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('inquiries', 'inquiries', false, 8388608, array[
  'application/pdf', 'text/plain',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- anyone may ADD a file under inquiries/uploads/ (no reading, overwriting or deleting)
drop policy if exists "inquiries bucket: public upload" on storage.objects;
create policy "inquiries bucket: public upload" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'inquiries' and (storage.foldername(name))[1] = 'uploads');
drop policy if exists "inquiries bucket: admin read" on storage.objects;
create policy "inquiries bucket: admin read" on storage.objects for select using (bucket_id = 'inquiries' and public.is_admin());
drop policy if exists "inquiries bucket: admin delete" on storage.objects;
create policy "inquiries bucket: admin delete" on storage.objects for delete using (bucket_id = 'inquiries' and public.is_admin());
