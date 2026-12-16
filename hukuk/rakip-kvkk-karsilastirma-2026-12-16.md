# Rakiplerin KVKK / gizlilik metinleri: karşılaştırma

16 Aralık 2026. Avukatla görüşmeye hazırlık için. Yalnız sitelerde yayımlanan metinlere dayanır, hukuki görüş değildir.

**İncelenen 9 metin.** GetYourGuide, Viator ve VoiceMap bot korumasıyla erişimi engelledi. izi.TRAVEL'ın gizlilik sayfası bulunamadı. TurVar'ın sitesine (turvar.com.tr) ulaşılamadı.

## 1. Özet tablo

| Site | Veri sorumlusu | KVKK / GDPR | Yurt dışı aktarım | Açık rıza ne için | Çerezler | Saklama süresi | Başvuru adresi |
|---|---|---|---|---|---|---|---|
| **GeziBilen** (sesli rehber, TR) | Bilen Bilişim Ltd. Şti., İstanbul | İkisi de | Yazmıyor ("3. tarafla paylaşmıyoruz" diyor) | Yok; "indirince kabul etmiş olursunuz" | Metinde yok; sayfada Facebook pikseli var (çelişki) | Yok | merhaba@gezibilen.com |
| **Trip Anatolia** (sesli rehber, TR) | Yalnız "TripAnatolia.com"; unvan, adres yok | Hiçbiri | Google, AdMob, Facebook, Sentry sayılmış; ülke ve dayanak yok | Yalnız konum | AdMob reklamı; sayfada Google Analytics var, metinde yok; bant yok | Yok | info@tripanatolia.com |
| **The Guidefy** (rehber–acente, Kuşadası) | Diffea, Kuşadası | Hiçbiri (hazır İngilizce şablon) | "Politikayı kabul = aktarıma onay" | Yok; pazarlama itiraz edilmedikçe | Araç adı yok | "Gerektiği kadar" | Kişisel e-posta (burak@…) |
| **GoTürkiye** (TGA, resmî) | Türkiye Turizm Tanıtım ve Geliştirme Ajansı | İkisi de | "Tedarikçilerimiz"; ad, ülke, m.9 dayanağı yok | Yok (sözleşme + meşru menfaat) | Ayrı çerez politikası; sayfada GTM, Facebook | **Tablo var** (ör. hesap silinince +2 yıl) | kvkk@tga.gov.tr + KEP; 30 gün |
| **Enuygun** (seyahat, TR) | Enuygun A.Ş., İstanbul | Yalnız KVKK | Yurt dışı otel/uçuş: **açık rıza**; Google/Facebook girişi: dayanak yok | Yurt dışı aktarım, pazarlama, fotoğraf | Reklam çerezleri meşru menfaate dayalı (rıza yok) | Neredeyse yok | kvkk@enuygun.com + KEP |
| **muze.gov.tr / MüzeKart** | SICPA Turkey A.Ş. (Bakanlık değil) | Yalnız KVKK | Çerez tablosunda: Google (Analytics), Yandex (harita); m.9 dayanağı yazılmamış | Analitik/işlevsel çerez, **sesli rehber kullanım verisi** | **Örnek düzey:** Kabul/Reddet/Tercih bandı, varsayılan kapalı, çerez başına tablo | Çerezlerde var; kullanıcı verisinde yok | kvkk@sicpa.com.tr + KEP + form |
| **ToursByLocals** (rehber pazaryeri, Kanada) | ToursByLocals Canada Inc. | Yalnız genel + CCPA | Tek cümle; mekanizma yok | Dayanaklar sayılmış, amaçla eşleşmemiş | Çok sayıda reklam izleyicisi (Google, Meta, Microsoft…) | Yok | support@ |
| **Withlocals** (rehber pazaryeri, Hollanda) | Withlocals B.V. | GDPR (KVKK yok) | Geçersiz "Privacy Shield"a dayanıyor (eskimiş) | Pazarlama, Google reklam/analitik (çerez onayıyla) | Çerez onayı + ayrı politika | Yok | dpo@withlocals.com (DPO) |
| **Headout** (tur/bilet, ABD) | Headout Inc., New York | Adı geçmiyor | ABD ve iştirakler; mekanizma yok | "Kullanarak kabul edersiniz" | Bant var (reklam dahil) | **Tablo var** (log 10 yıl, tedarikçi 7 yıl) | privacy@ / dpo@ |

## 2. Hiçbirinde olmayanlar

- **VERBİS kaydı:** hiçbir metin söz etmiyor.
- **Yurt dışı aktarımda standart sözleşme (KVKK m.9, 2024 değişikliği):** hiçbiri bu dayanağı göstermiyor. Enuygun açık rızaya dayanıyor, diğerleri dayanak yazmıyor ya da "kabul etmekle onaylamış olursunuz" diyor.
- **Yabancı platformlar** (ToursByLocals, Withlocals, Headout): Türkiye veya KVKK'dan hiç söz etmiyor. Türkiye'deki rehberle çalıştıkları hâlde yalnız kendi ülkelerinin kurallarını yazıyorlar.

## 3. Örnek alınabilecek iyi uygulamalar

1. **muze.gov.tr çerez yönetimi:** Kabul / Reddet / Tercihleri yönet bandı, analitik çerezler varsayılan kapalı, her çerez için sahip, amaç, süre, hukuki sebep ve "yurt dışı aktarım var: Google" bilgisi tek tabloda.
2. **muze.gov.tr sesli rehber:** sesli rehber kullanım verisi yalnız ayrı izinle toplanıyor, izin verilmezse uygulama yine çalışıyor.
3. **GoTürkiye saklama tablosu:** her veri türü için ayrı süre. Başvuruya 30 gün içinde yanıt veriliyor, KEP adresi var.
4. **Withlocals rehberle paylaşım:** talepte rehbere yalnız ad soyad ve profil bağlantısı gidiyor, onaylanınca telefon da gidiyor, fatura bilgisi hiçbir zaman gitmiyor. Bizim "Rehbere ilet" akışımız için iyi bir anlatım örneği.
5. **Headout ve Withlocals:** ayrı bir veri koruma görevlisi adresi (dpo@) var.

## 4. Anatolia Guides ile karşılaştırma (avukata sorulacaklar)

Durumumuz CLAUDE.md'deki notlara göre:

| Konu | Bizde | Rakiplerde | Avukata soru |
|---|---|---|---|
| Veri sorumlusu | Okyay Adıgüzel (kişi); hesaplar Süleyman adına | Çoğu şirket | Kişi mi kalsın, şirket mi kurulsun? Hesap sahipliği tutarsızlığı |
| Yurt dışı aktarım | Supabase, Cloudinary, Google, Cloudflare; standart sözleşme talepleri gönderildi (13 Aralık) | Hiçbiri standart sözleşme göstermiyor | Sözleşmeler gelince metne nasıl yazılsın? Kurul'a bildirim |
| Açık rıza | Kaldırıldı (Kurul 2026/347 ilke kararı); yalnız m.5/2-c | Enuygun, MüzeKart rızaya dayanıyor | Pazarlama e-postası başlarsa ayrı rıza gerekecek mi? |
| Çerez | Cloudflare Web Analytics (çerezsiz); çerez bandı yok | MüzeKart'ta bant ve tablo | Çerezsiz analitikte bant gerekli mi? Kısa bir çerez bölümü ekleyelim mi? |
| Saklama süresi | İletişim talebi 2 yıl, reddedilen başvuru 6 ay | GoTürkiye, Headout tablo veriyor | Diğer veriler (fotoğraf, yorum, log) için de süre yazalım mı? |
| Başvuru | info@anatoliaguides.com | Büyükler kvkk@ + KEP | KEP adresi ve ayrı kvkk@ adresi gerekli mi? |
| VERBİS | — | Hiçbiri yazmıyor | Kayıt yükümlülüğümüz var mı (çalışan/ciro eşiği, yurt dışı yerleşik)? |
| Rehberle paylaşım | Talep "rehbere iletildi" olunca ad + iletişim gidiyor | Withlocals en net anlatıyor | Gizlilik sayfamızda bu adımlar ayrıntılı yazılsın mı? |

## Kaynaklar

- gezibilen.com/privacy-policy (2 Aralık 2026)
- tripanatolia.com/Privacy (22 Mart 2025)
- freeprivacypolicy.com/live/a91274d3-45b4-4dd8-8bcc-eeac2b6216ec (The Guidefy, 1 Kasım 2024)
- goturkiye.com/privacy (tarih yok)
- enuygun.com/aydinlatma-metni (3 Ocak 2022)
- muze.gov.tr/kisisel-verilerin-islenmesi, /internet-sitesi-kullanicisi-aydinlatma-metni, /cerezpolitikasi (tarih yok)
- toursbylocals.com/policy/privacy-policy (9 Aralık 2026)
- withlocals.com/tr/info/privacy-policy (4 Eylül 2026)
- headout.com/tr/privacy-policy (20 Ocak 2026)
