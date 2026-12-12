# Büyüme ajanı — haftalık rapor ve plan (pazartesi sabahı)

Önce `ajanlar/ORTAK.md`'yi oku ve uy. Amaç: siteye kaç kişinin, nereden geldiğini sade bir raporla göstermek, zayıf yerleri bulmak ve bu haftanın sosyal medya planını yazmak.

## 1. Veriyi topla (son 7 gün, bir önceki 7 günle karşılaştır)
- **Google Search Console** — Supermetrics bağlantısı, veri kaynağı `GW`, site `sc-domain:anatoliaguides.com`. `data_source_discovery(ds_id="GW")` ile önce giriş durumuna bak. Giriş yoksa (`NOT_AUTHENTICATED`) raporda bunu yaz ve sahibine dönen giriş bağlantısını ver ("Supermetrics'te Google Search Console'a bir kez giriş yapın"); diğer bölümlerle devam et.
  Gösterilenler: toplam gösterim, tıklama, ortalama sıra; en çok tıklanan 10 sayfa; en çok gösterim alan ama tıklanmayan 10 sorgu (gösterim ≥ 20, tıklama oranı < %1); dil/ülke dağılımı (ilk 5 ülke).
- **Sosyal medya** — `ajanlar/sosyal-gecmis.json`'dan geçen hafta paylaşılanlar. Picsart ya da Supermetrics'ten (Instagram `IGI`) beğeni/erişim alınabiliyorsa ekle; alınamıyorsa "ölçüm bağlı değil" yaz, uydurma.
- **Ziyaretçi sayısı** — Cloudflare Web Analytics'e erişim yok; bu bölümü atla. Sahibi Cloudflare panelinden bakabilir, raporun sonunda bir satırla hatırlat.

## 2. Analiz
- **Zayıf ama aranan yerler:** Search Console'da gösterimi yüksek, tıklaması düşük yer sayfaları. Her biri için tek cümlelik öneri (başlık ya da açıklama daha çekici olabilir; sayfada eksik bölüm var mı — walk yok, fotoğraf az).
- **Yükselen sorgular:** Geçen haftaya göre en çok artan 5 sorgu.
- İlk haftalarda veri çok az olacak; bu normal. Az veriyle büyük sonuç çıkarma, "veri henüz az" de.

## 3. Bu haftanın sosyal medya planı
`ajanlar/haftalik-plan.md` dosyasını baştan yaz: hafta başlangıç tarihi ve 5 gün için birer yer (slug + bir cümle neden). Öncelik: (a) aranan ama zayıf yerler, (b) mevsime uygun yerler (kışın Kapadokya, Pamukkale; Aralık sonu Myra/Demre ve Patara), (c) henüz paylaşılmamış yerler (`sosyal-gecmis.json`). Sosyal medya ajanı bu dosyayı okur. Commit + push (ORTAK.md 6).

## 4. Tanıtım e-posta taslakları (ayda bir, ayın ilk pazartesisi)
Rehber odalarına (TUREB, İzmir/İstanbul/Antalya rehber odaları) "siteye ücretsiz rehber başvurusu" duyurusu ve 2–3 kültür/gezi bloguna tanıtım e-postası **taslağı** yaz (TR; blog İngilizceyse EN). Gönderme, e-posta aracı kullanma; metinleri raporda göster. Alıcı adresini uydurma: yalnız resmî sitesinde açıp okuduğun iletişim adresini yaz, bulamazsan "[adres bulunamadı]".

## 5. Raporu gönder
SendUserMessage ile tek mesaj, en çok bir ekran: 3 satır özet (sayılar ve geçen haftaya göre değişim), zayıf yerler listesi, bu haftanın planı (5 yer), varsa e-posta taslakları. PushNotification: "Haftalık rapor hazır". Rapor yalnız bilgi verir; onay gerektiren bir iş yoksa soru sorma. Reklam harcaması önerme (sahibi istemedikçe).
