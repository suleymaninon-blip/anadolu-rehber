-- Rehber doğrulama (10 Aralık 2026)
-- Supabase panelinde SQL Editor'e yapıştırıp bir kez çalıştırın. Tekrar çalıştırmak zararsızdır.

-- 1) Yeni sütunlar
alter table public.rehberler
  add column if not exists ruhsat_no text,
  add column if not exists oda_uyelik_no text,
  add column if not exists kimlik_dosya text,
  add column if not exists oda_belge_dosya text,
  add column if not exists kvkk_onay boolean default false,
  add column if not exists kvkk_onay_tarihi timestamptz,
  add column if not exists oren_yerleri integer[] default '{}',
  add column if not exists ek_hizmetler text[] default '{}';

-- Başvuru formu bu sütunlara YAZABİLİR, ama ruhsat/üyelik no ve belge yolları herkese açık OKUNAMAZ
-- (anon'un okuma izni guvenlik_2'deki sütun listesiyle sınırlı; foto_url zaten o listede).
grant insert (foto_url, oren_yerleri, ek_hizmetler, ruhsat_no, oda_uyelik_no, kimlik_dosya, oda_belge_dosya, kvkk_onay, kvkk_onay_tarihi)
  on public.rehberler to anon;

-- Gezdirebildiği ören yerleri herkese açık okunabilir (rehber listesinde "Bu yerin uzmanı" rozeti için)
grant select (oren_yerleri, ek_hizmetler) on public.rehberler to anon;

-- 2) Depolama alanları
-- rehber-belgeler: GİZLİ. Kimlik ve oda kayıt belgesi. Herkes yükleyebilir, yalnız admin görebilir/silebilir.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rehber-belgeler', 'rehber-belgeler', false, 8388608,
        array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- rehber-fotolar: AÇIK. Rehberin profil fotoğrafı (onaylanınca uygulamada görünür).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rehber-fotolar', 'rehber-fotolar', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists rb_belge_yukle on storage.objects;
drop policy if exists rb_belge_admin_oku on storage.objects;
drop policy if exists rb_belge_admin_sil on storage.objects;
drop policy if exists rb_foto_yukle on storage.objects;
drop policy if exists rb_foto_admin_sil on storage.objects;

create policy rb_belge_yukle on storage.objects for insert to anon
  with check (bucket_id = 'rehber-belgeler' and (storage.foldername(name))[1] = 'basvuru');
create policy rb_belge_admin_oku on storage.objects for select to authenticated
  using (bucket_id = 'rehber-belgeler' and public.is_admin());
create policy rb_belge_admin_sil on storage.objects for delete to authenticated
  using (bucket_id = 'rehber-belgeler' and public.is_admin());

create policy rb_foto_yukle on storage.objects for insert to anon
  with check (bucket_id = 'rehber-fotolar' and (storage.foldername(name))[1] = 'basvuru');
create policy rb_foto_admin_sil on storage.objects for delete to authenticated
  using (bucket_id = 'rehber-fotolar' and public.is_admin());
