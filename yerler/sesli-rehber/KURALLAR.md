# Sesli rehber metinleri: yazım kuralları

ElevenLabs ile seslendirilecek 2–2,5 dakikalık anlatımlar. Her yer için dil başına bir dosya:
`yerler/sesli-rehber/metin/<dil>/<slug>.txt` (düz metin, paragraflar arasında boş satır).
Örnek ve ölçü: `metin/tr/truva.txt`, `metin/en/truva.txt`. Denetim: `python3 yerler/sesli-rehber/kontrol.py <dil> [slug]`.

## Kaynak: yalnız sitedeki doğrulanmış içerik
- Bilgiler YALNIZ `yerler/icerik/<slug>.json` içinden (tr için `tr`, en için `en` alanı; de/ru/ja için `yerler/ceviri/<dil>/<slug>.json` → `content`): heroIntro, story, feature, monuments, legend, people, timeline, stats. `notlar` alanını oku: orada "emin olunamayan" diye geçen bir şeyi YAZMA.
- Yeni bilgi, yeni sayı, yeni tarih, yeni isim UYDURMA. İçerikte "olabilir", "düşünülür", "geleneğe göre", "efsaneye göre" diye geçen ihtiyatı aynen koru. Efsane, efsane olduğu belli edilerek anlatılır.
- Ücret, saat, kapanış günü, yol tarifi YOK (değişir; uygulama bunları ayrıca gösteriyor).

## Anlatım: sıkmadan, merak uyandırarak
- Uzunluk: TR/EN/DE/RU 1.700–2.400 karakter (≈2–2,5 dk); JA 700–1.100 karakter.
- Kuruluş (sıra esnek):
  1. **Kanca** (1–2 cümle): şaşırtıcı bir ayrıntı, bir soru ya da bir sahne. "Hoş geldiniz", "Bu sesli rehberde…" gibi kalıplarla BAŞLAMA.
  2. Burası neresi, neden önemli (kısa).
  3. 2–3 çarpıcı öykü/ayrıntı (feature ve monuments'ten seç; liste sayma, anlat).
  4. Varsa efsane ya da bir kişi, kısaca ve canlı.
  5. Kapanış: gezerken bakılacak bir şey ya da akılda kalacak bir düşünce. Son satır tek başına: "İyi gezmeler." (en: "Enjoy your visit.", de: "Viel Freude beim Erkunden.", ru: "Приятной прогулки.", ja: "どうぞ、ごゆっくりお楽しみください。")
- Dinleyen orada da olabilir evde de: "şu an bulunduğunuz" gibi yere bağlayan ifadeleri az kullan; yön tarif etme ("sağınızda" yok).
- Konuşma dili: kısa ve orta cümleler, "siz" hitabı, doğal geçişler ("Peki…", "Ama asıl ilginç olan…"). Bir paragraf 2–5 cümle. Tek bir metinde en fazla iki soru cümlesi.
- Abartı yok: "inanılmaz", "muhteşem", "büyüleyici" gibi sıfatları yığma (metin başına en fazla bir).
- Tarih ve sayı dinlenirken anlaşılmalı: aynı paragrafta ikiden fazla tarih/sayı verme.

## Seslendirmeye uygun yazım (TTS doğru okusun)
- Kısaltma YOK: MÖ → "milattan önce", MS → "milattan sonra" (gerekmedikçe MS yazma), km → "kilometre", m → "metre", yy. → "yüzyıl", vb./örn. yok. en: BC/AD yerine "BC" ve "AD" yazılabilir ama "c." yerine "around"; de: "v. Chr." yerine "vor Christus"; ru: "до н. э." yerine "до нашей эры".
- Sıra sayıları yazıyla: "3. yüzyıl" → "üçüncü yüzyıl", "II. Mehmed" → "İkinci Mehmed". Yıllar rakamla kalabilir (1988, 1453); "MÖ 2920" gibi kesin olmayan yıllarda "yaklaşık" ekle.
- Parantez, köşeli parantez, eğik çizgi, tilde (~), yüzde işareti, emoji, madde işareti, başlık YOK. Tırnak az.
- Yabancı adları içerikteki yazımla yaz (Türkçede Türkçe yazımı).

## Diğer diller
- en: `en` içeriğinden kendi başına yazılmış doğal İngilizce (Türkçenin kelimesi kelimesine çevirisi değil), aynı bilgiler.
- de/ru/ja: o dilin içeriğinden; yoksa İngilizce metnin dikkatli, doğal çevirisi. Japoncada です・ます体.
