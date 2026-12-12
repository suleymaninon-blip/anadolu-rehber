-- 12 Aralık 2026: rehber başvurusu artık kimlik/oda belgesi istemiyor.
-- Gizli rehber-belgeler kovasına herkesin (anon) yükleme iznini kaldırır.
-- Yönetici eski belgeleri görmeye ve silmeye devam eder (rb_belge_admin_oku / rb_belge_admin_sil).
-- Tekrar çalıştırmak güvenlidir.
drop policy if exists rb_belge_yukle on storage.objects;
