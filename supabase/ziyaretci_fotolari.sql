-- Ziyaretçilerden: ören yeri sayfalarında ziyaretçi fotoğrafları + beğeni (11 Aralık 2026)
-- Supabase panelinde SQL Editor'e yapıştırıp bir kez "Run" deyin. Tekrar çalıştırmak zararsızdır.

-- 1) Yeni sütunlar
alter table public.kullanici_fotograflar add column if not exists sehir text;
alter table public.kullanici_fotograflar add column if not exists aciklama text;
alter table public.kullanici_fotograflar add column if not exists izin_onay boolean not null default false;
alter table public.kullanici_fotograflar add column if not exists begeni integer not null default 0;
alter table public.kullanici_fotograflar add column if not exists one_cikan boolean not null default false;

-- 2) Ziyaretçi (anon) yalnızca bu alanları gönderebilir; beğeni ve öne çıkarma ona kapalı
revoke insert on public.kullanici_fotograflar from anon;
grant insert (oren_yeri_id, kullanici_adi, sehir, aciklama, izin_onay, foto_url, onaylandi) on public.kullanici_fotograflar to anon;

-- 3) Gönderim kuralları: onaysız, izin kutusu işaretli, foto yalnızca bizim Cloudinary hesabımızdan,
--    ad ve açıklama makul uzunlukta
drop policy if exists onaysiz_eklenir on public.kullanici_fotograflar;
create policy onaysiz_eklenir on public.kullanici_fotograflar for insert to anon
  with check (
    onaylandi is not true
    and izin_onay is true
    and foto_url like 'https://res.cloudinary.com/dsnmabr1p/%'
    and char_length(coalesce(kullanici_adi, '')) between 2 and 60
    and char_length(coalesce(sehir, '')) <= 60
    and char_length(coalesce(aciklama, '')) <= 160
  );

-- 4) Beğeni: herkes onaylı bir fotoğrafa +1 / -1 verebilir (tarayıcı başına bir kez, sayfada tutulur)
create or replace function public.foto_begen(p_id public.kullanici_fotograflar.id%type, p_yon integer default 1)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.kullanici_fotograflar
     set begeni = greatest(0, begeni + case when p_yon < 0 then -1 else 1 end)
   where id = p_id and onaylandi = true
  returning begeni;
$$;
revoke all on function public.foto_begen(public.kullanici_fotograflar.id%type, integer) from public;
grant execute on function public.foto_begen(public.kullanici_fotograflar.id%type, integer) to anon, authenticated;

-- 5) Aynı kişinin seri yüklemesine karşı: aynı adla 1 saatte en fazla 10 onaysız gönderi
create or replace function public.foto_seri_engel() returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.kullanici_fotograflar
       where onaylandi is not true
         and lower(kullanici_adi) = lower(new.kullanici_adi)
         and olusturma_tarihi > now() - interval '1 hour') >= 10 then
    raise exception 'Çok fazla gönderi; lütfen daha sonra tekrar deneyin.';
  end if;
  return new;
end;
$$;
drop trigger if exists foto_seri_engel on public.kullanici_fotograflar;
create trigger foto_seri_engel before insert on public.kullanici_fotograflar
  for each row execute function public.foto_seri_engel();
