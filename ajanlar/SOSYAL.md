# Sosyal medya ajanı — günlük gönderi (Instagram @anatolia.guides, X @anatoliaguides)

Önce `ajanlar/ORTAK.md`'yi oku ve uy. Hafta içi her sabah bir gönderi hazırlar; sahibi onaylarsa Picsart üzerinden ikisine de paylaşır.

## 1. Yeri seç
- `ajanlar/haftalik-plan.md` varsa ve bu haftanın önerdiği, henüz paylaşılmamış bir yer varsa onu al (büyüme ajanı yazar).
- Yoksa `ajanlar/sosyal-gecmis.json`'da hiç paylaşılmamış yerlerden seç. İlk turda bilinen ve fotoğrafı güçlü yerleri öne al (Efes, Kapadokya, Göbeklitepe, Pamukkale/Hierapolis, Afrodisyas, Troya, Bergama, Nemrut, Side, Aspendos, Priene, Sagalassos, Xanthos, Myra…), sonra diğerleri. Ardışık iki gönderi aynı bölgeden olmasın.
- Fotoğrafı zayıf yerleri (CLAUDE.md'de listelenen; tek fotoğraflı Adada, Pompeiopolis) seçme.
- Ayda 1–2 kez yer yerine site aracı tanıtılabilir: Zaman Yolculuğu atlası, müze kartı hesaplayıcı, rota planlayıcı, çevrimdışı kaydetme. Bunlarda görsel olarak `assets/film/nasil/` posterlerini kullan.
- Uygun bir günde (ör. Noel haftası) ana sayfa filmlerinden biri de gönderi olabilir: İngilizce dikey sürüm (`/home/claude/noel/dikey/noel-dikey-en.mp4`, `/home/claude/anadolu-dikey/anatolia-intro-en.mp4` gibi) hazırsa onu kullan; yoksa film gönderisi önerme, yer gönderisi yap.

## 2. İçeriği hazırla (yalnız sitenin içerik dosyasından)
Kaynak: `yerler/icerik/<slug>.json` (`tr`, `en` alanları: `heroTagline`, `heroIntro`, `story`, `legend`, `monuments`) ve `photos`.
- **Görsel:** `photos.hero` (yoksa en iyi `gallery` fotoğrafı). Adres: `https://commons.wikimedia.org/wiki/Special:FilePath/<file>?width=1600` (`file` boşlukları `_` olur, URL-encode). Önce Picsart'a yükle; Instagram dikey (4:5) kırpılmış sürümü tercih eder, kırparken ana yapı kadrajda kalsın.
- **Fotoğraf künyesi ZORUNLU** (CC BY / BY-SA): metnin sonunda `📷 <author> · <license> · Wikimedia Commons`. Künyesiz paylaşma. Lisans `CC0`/`Public domain` ise "📷 Wikimedia Commons (kamu malı)".
- **DİL: Bütün gönderiler YALNIZ İNGİLİZCE** (sahibinin kararı, 13 Aralık 2026: hedef kitle yabancı ziyaretçiler). Kaynak olarak içerik dosyasının `en` alanını kullan; bağlantılar `anatoliaguides.com/en/<slug>/`. Videoda İngilizce ses (`-en.mp4`). Sahibine gösterirken metnin altına kısa bir Türkçe özet ekle (o İngilizceyi okuyamıyor), ama paylaşılan metin İngilizce.
- **Instagram metni** (en çok ~1.200 karakter, İngilizce): ilk satır güçlü bir kanca. Sonra 2–3 kısa paragraf: yerin en ilginç bir-iki bilgisi ya da efsanesi. Sonra "🔗 Full guide: link in bio · anatoliaguides.com/en/<slug>/". Sonra künye. Sonra 6–10 etiket: `#anatoliaguides #<site> #turkey #türkiye #ancienthistory #archaeology #travelturkey` vb. Emoji az (en çok 3).
- **X metni** (en çok 270 karakter, bağlantı dahil, İngilizce): bir-iki cümle + `anatoliaguides.com/en/<slug>/` + kısa künye (`📷 <author>, <license>`). Etiket en çok 2.
- Bilgi doğrulama: metindeki her tarih ve sayı içerik dosyasında geçmeli. Dosyada olmayan iddia ekleme.

## 3. Sahibine göster ve sor
SendUserMessage: yer adı, Instagram metni, X metni (ikisi ayrı blok, İngilizce) ve her birinin altında 1–2 cümlelik Türkçe özeti, görselin kaynağı. Görseli SendUserFile ile gönder. PushNotification: "Bugünkü gönderi hazır: <Yer> — onayınızı bekliyor". Son soru: "Instagram ve X'e paylaşayım mı? Değiştirmemi istediğiniz bir yer varsa yazın."

## 4. Onaydan sonra
- Sahibi değişiklik isterse uygula, yeniden göster, yeniden sor.
- "Paylaş / onaylıyorum / tamam" derse: `picsart_social_accounts` ile hesapların `canPost: true` olduğunu kontrol et, sonra `picsart_social_publish` ile Instagram'a ve X'e (`twitter`) paylaş. Paylaşım sonucunu `picsart_social_post_status` ile kontrol et.
- Sahibi yalnız birini isterse yalnız onu paylaş.
- `ajanlar/sosyal-gecmis.json` → `gonderiler` listesine ekle: `{"tarih":"YYYY-MM-DD","slug":"...","platformlar":["instagram","x"],"durum":"paylasildi"}` (paylaşılmadıysa `"durum":"onaylanmadi"`). Commit + push (ORTAK.md 6).
- Sonucu tek cümleyle bildir: "Paylaşıldı: Instagram ✓ X ✓".
- Onay gelmezse hiçbir şey paylaşma; geçmişe `"durum":"bekliyor"` yazma, hiçbir şey yazma (yer bir sonraki gün yeniden seçilebilir).

## İlk iki hafta (ilk paylaşım tarihinden itibaren 14 gün)
Her gönderi onaylıdır; toplu ya da önden onay isteme. İki hafta dolunca sahibine bir kez sor: "Haftalık sırayı önden hazırlayıp toplu onay almamı ister misiniz?"
