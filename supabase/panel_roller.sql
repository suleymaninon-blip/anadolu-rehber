-- Yönetim paneli: roller ve kayıt kaynağı (11 Aralık 2026)
-- Supabase → SQL Editor → New query → bu dosyanın tamamını yapıştırın → Run.
-- Birden fazla kez çalıştırılabilir. Mevcut admin hesabınız "yönetici" olarak kalır, hiçbir şey kapanmaz.
--
-- Roller:
--   yonetici  → her şey (rehberlerin kişisel bilgileri ve belgeleri, iletişim talepleri, ayarlar)
--   moderator → yalnız ziyaretçi fotoğrafları, ören yeri yorumları ve rehber yorumları

-- 1) Yönetici listesine rol ve ad
alter table public.admin_kullanicilar add column if not exists rol text not null default 'yonetici';
alter table public.admin_kullanicilar add column if not exists ad text;
alter table public.admin_kullanicilar add column if not exists eklenme timestamptz not null default now();
alter table public.admin_kullanicilar drop constraint if exists admin_rol_gecerli;
alter table public.admin_kullanicilar add constraint admin_rol_gecerli check (rol in ('yonetici', 'moderator'));

-- 2) Giriş yapan kişi yönetici mi?
create or replace function public.is_yonetici()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.admin_kullanicilar
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) and rol = 'yonetici'
  );
$$;
revoke all on function public.is_yonetici() from public;
grant execute on function public.is_yonetici() to anon, authenticated;

-- 3) Kişisel veri içeren tablolar yalnız yöneticiye
do $$
declare t text;
begin
  foreach t in array array['rehberler','rezervasyonlar','komisyonlar'] loop
    execute format('drop policy if exists admin_tam_erisim on public.%I', t);
    execute format('create policy admin_tam_erisim on public.%I for all to authenticated using (public.is_yonetici()) with check (public.is_yonetici())', t);
  end loop;
end $$;

-- (Moderatör rehber adlarını herkese açık sütunlardan okur; e-posta/telefon göremez.)
drop policy if exists moderator_rehber_ad on public.rehberler;

-- Rehber belgeleri (kimlik, oda kaydı) yalnız yöneticiye
drop policy if exists rb_belge_admin_oku on storage.objects;
drop policy if exists rb_belge_admin_sil on storage.objects;
create policy rb_belge_admin_oku on storage.objects for select to authenticated
  using (bucket_id = 'rehber-belgeler' and public.is_yonetici());
create policy rb_belge_admin_sil on storage.objects for delete to authenticated
  using (bucket_id = 'rehber-belgeler' and public.is_yonetici());

-- 4) Panel: ben kimim?
create or replace function public.panel_ben()
returns table (email text, rol text, ad text)
language sql stable security definer set search_path = public
as $$
  select a.email, a.rol, a.ad from public.admin_kullanicilar a
  where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''));
$$;
revoke all on function public.panel_ben() from public;
grant execute on function public.panel_ben() to authenticated;

-- 5) Panel: ekip listesi ve düzenleme (yalnız yönetici)
create or replace function public.panel_ekip()
returns table (email text, rol text, ad text, eklenme timestamptz)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.is_yonetici() then raise exception 'Yetkiniz yok'; end if;
  return query select a.email, a.rol, a.ad, a.eklenme from public.admin_kullanicilar a order by a.eklenme;
end;
$$;
revoke all on function public.panel_ekip() from public;
grant execute on function public.panel_ekip() to authenticated;

create or replace function public.panel_ekip_kaydet(p_email text, p_rol text, p_ad text)
returns void
language plpgsql security definer set search_path = public
as $$
declare ben text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if not public.is_yonetici() then raise exception 'Yetkiniz yok'; end if;
  if p_rol not in ('yonetici', 'moderator') then raise exception 'Geçersiz rol'; end if;
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Geçersiz e-posta'; end if;
  if lower(p_email) = ben and p_rol <> 'yonetici' then raise exception 'Kendi yöneticiliğinizi kaldıramazsınız'; end if;
  insert into public.admin_kullanicilar (email, rol, ad) values (lower(trim(p_email)), p_rol, nullif(trim(p_ad), ''))
  on conflict (email) do update set rol = excluded.rol, ad = excluded.ad;
end;
$$;
revoke all on function public.panel_ekip_kaydet(text, text, text) from public;
grant execute on function public.panel_ekip_kaydet(text, text, text) to authenticated;

create or replace function public.panel_ekip_sil(p_email text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_yonetici() then raise exception 'Yetkiniz yok'; end if;
  if lower(p_email) = lower(coalesce(auth.jwt() ->> 'email', '')) then raise exception 'Kendinizi silemezsiniz'; end if;
  delete from public.admin_kullanicilar where lower(email) = lower(p_email);
end;
$$;
revoke all on function public.panel_ekip_sil(text) from public;
grant execute on function public.panel_ekip_sil(text) to authenticated;

-- 6) Kayıt kaynağı: web sitesi mi, mobil uygulama mı?
do $$
declare t text;
begin
  foreach t in array array['kullanici_fotograflar','yorumlar','rehberler','rezervasyonlar','rehber_yorumlar'] loop
    execute format('alter table public.%I add column if not exists kaynak text', t);
    execute format('alter table public.%I drop constraint if exists %I', t, t || '_kaynak_gecerli');
    execute format('alter table public.%I add constraint %I check (kaynak is null or kaynak in (''web'', ''uygulama''))', t, t || '_kaynak_gecerli');
    execute format('grant insert (kaynak) on public.%I to anon', t);
  end loop;
end $$;

-- 7) Rehber yorumu onaylanınca rehberin puanını günceller (moderatör de çağırabilir; yalnız puan/yorum sayısı değişir)
create or replace function public.rehber_puan_guncelle(p_rehber_id text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Yetkiniz yok'; end if;
  update public.rehberler r set
    ortalama_puan = coalesce((select round(avg(y.puan)::numeric, 2) from public.rehber_yorumlar y where y.rehber_id::text = p_rehber_id and y.onaylandi), 0),
    yorum_sayisi = (select count(*) from public.rehber_yorumlar y where y.rehber_id::text = p_rehber_id and y.onaylandi)
  where r.id::text = p_rehber_id;
end;
$$;
revoke all on function public.rehber_puan_guncelle(text) from public;
grant execute on function public.rehber_puan_guncelle(text) to authenticated;
