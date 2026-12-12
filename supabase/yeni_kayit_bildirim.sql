-- Yeni kayıt bildirimi: beş tabloya yeni satır eklenince "yeni-kayit-bildirim" işlevini çağırır,
-- işlev de info@anatoliaguides.com adresine kısa bir e-posta atar.
-- ÖNCE işlevi yayınlayın (Edge Functions), SONRA bu dosyanın tamamını SQL Editor'de bir kez çalıştırın.
-- Gizli anahtar içermez; tekrar çalıştırmak zararsızdır.

create extension if not exists pg_net;

create or replace function public.yeni_kayit_bildir()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform net.http_post(
    url := 'https://vdtfjxyktzbuyyvwbufl.supabase.co/functions/v1/yeni-kayit-bildirim',
    body := jsonb_build_object('tablo', TG_TABLE_NAME, 'id', NEW.id),
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  return NEW;
exception when others then
  -- Bildirim gitmese bile kayıt asla engellenmez.
  return NEW;
end;
$$;

revoke all on function public.yeni_kayit_bildir() from public, anon, authenticated;

drop trigger if exists yeni_kayit_bildir on public.rehberler;
create trigger yeni_kayit_bildir after insert on public.rehberler
  for each row execute function public.yeni_kayit_bildir();

drop trigger if exists yeni_kayit_bildir on public.rezervasyonlar;
create trigger yeni_kayit_bildir after insert on public.rezervasyonlar
  for each row execute function public.yeni_kayit_bildir();

drop trigger if exists yeni_kayit_bildir on public.kullanici_fotograflar;
create trigger yeni_kayit_bildir after insert on public.kullanici_fotograflar
  for each row execute function public.yeni_kayit_bildir();

drop trigger if exists yeni_kayit_bildir on public.yorumlar;
create trigger yeni_kayit_bildir after insert on public.yorumlar
  for each row execute function public.yeni_kayit_bildir();

drop trigger if exists yeni_kayit_bildir on public.rehber_yorumlar;
create trigger yeni_kayit_bildir after insert on public.rehber_yorumlar
  for each row execute function public.yeni_kayit_bildir();

-- Bildirimleri kapatmak isterseniz (ör. yalnız yorumlar için):
--   drop trigger yeni_kayit_bildir on public.yorumlar;
