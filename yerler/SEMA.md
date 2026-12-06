# Ören yeri sayfası içerik şeması (anatoliaguides.com)

Her ören yeri için bir içerik dosyası yazılır: `/home/claude/anadolu-rehber/yerler/icerik/<slug>.json`.
Bu dosyadan anatoliaguides.com/<slug>/ (Türkçe) ve anatoliaguides.com/en/<slug>/ (İngilizce) sayfaları üretilir.
Tasarım ve ton, magnesia.com.tr ana sayfasıyla aynıdır. Örnek metin ve ton için Magnesia sayfasının
betiğindeki `i18n`, `timelineData`, `monumentsData`, `sourcesData`, `faqData` verilerine bakın:
`/home/claude/magnesia/index.html` (bu dosyayı değiştirmeyin, sadece okuyun).

Tohum veri (uygulamadan): `/home/claude/anadolu-rehber/yerler/tohum/<slug>.json` — isim, şehir, kısa açıklama, koordinat,
galeri fotoğrafları (3 adet), efsane metni (`efsane`), ünlü kişiler (`unluler`), ücret/saat (eski olabilir).

## Kurallar

1. **Doğruluk her şeyden önce gelir.** Tarih, ölçü, kazı bilgisi ve isimler güvenilir kaynaklardan
   (resmî müze/bakanlık siteleri, kazı başkanlıkları, UNESCO, DergiPark makaleleri, akademik yayınlar)
   web araması ile kontrol edilmelidir. Emin olmadığınız bir bilgiyi yazmayın; daha genel ifade edin.
2. **Ziyaret bilgileri güncel olmalı.** Giriş ücreti (yerli/yabancı, Müzekart geçerliliği), açılış saatleri
   (yaz/kış) için muze.gov.tr / muze.gen.tr / Kültür ve Turizm Bakanlığı gibi resmî kaynakları arayın.
   Kaynakta bulamazsanız kesin rakam yazmayın ("Güncel ücret ve saatler için Müze Kart sitesine bakın" gibi yazın)
   ve `notlar` alanında belirtin. Ücretleri o kaynağın verdiği para biriminde yazın.
3. **Kaynaklar gerçek olmalı.** `sources` bölümündeki her yayın gerçekten var olmalı; başlık, yazar, yıl doğru,
   `url` çalışan bir adres olmalı (DergiPark, DOI, archive.org, UNESCO, kazı sitesi...). Uydurma kaynak kesinlikle yok.
   4–6 kaynak yeterli.
4. **Metni kendiniz yazın.** Kaynaklardan cümle kopyalamayın; Magnesia sayfasındaki gibi akıcı, bilgili,
   gezgine hitap eden bir dille kendi cümlelerinizle yazın. Alıntı (`story.quote`) yalnızca antik yazar
   (Strabon, Pausanias, Herodot vb.) ya da kamu malı bir metinse kullanılır; yoksa `null`.
5. **İki dil:** `tr` ve `en` aynı yapıda, aynı sayıda öğe. İngilizce doğal ve akıcı olsun (çeviri kokmasın).
6. Uzunluk hedefleri: `heroIntro` 2–3 cümle; `story.paragraphs` 3 paragraf (her biri 2–4 cümle);
   `timeline.items` 5–7; `monuments.items` 4–6; `feature.paragraphs` 1–2 ve `feature.highlights` 3; `faq` 5–6.
7. Görsel: `monuments.items[].image` alanına tohumdaki `galeri` dizisinden uygun fotoğrafın sırası (0,1,2) ya da `null`.
   Fotoğrafın neyi gösterdiğinden emin değilseniz `null` yazın. Hero görseli otomatik olarak galeri[0]'dır.
8. JSON geçerli olmalı (çift tırnak, sonda virgül yok). Yazdıktan sonra `python3 -m json.tool` ile kontrol edin.

## Yapı

```json
{
  "id": "1",
  "slug": "efes",
  "notlar": "Sizin için not: emin olunamayan noktalar, ücret kaynağı, vb. (sayfada görünmez)",
  "tr": {
    "seoTitle": "Efes Antik Kenti | Tarihi, Yapıları ve Ziyaret Rehberi",
    "seoDescription": "150-160 karakter açıklama",
    "name": "Efes",
    "heroEyebrow": "İzmir · Selçuk",
    "heroTagline": "Kısa, şiirsel bir alt başlık",
    "heroIntro": "2–3 cümlelik giriş",
    "stats": [ {"value": "MÖ 10. yy", "label": "Kuruluş"}, {"value": "...", "label": "..."}, {"value": "...", "label": "..."}, {"value": "...", "label": "..."} ],
    "story": {
      "eyebrow": "KENT",
      "title": "Bölüm başlığı",
      "paragraphs": ["...", "...", "..."],
      "quote": {"text": "...", "cite": "— Strabon, Geographika XIV"},
      "note": {"title": "Karıştırılmasın / Biliyor muydunuz?", "text": "..."}
    },
    "timeline": {
      "title": "Bölüm başlığı",
      "intro": "1 cümle",
      "groups": [ {"id": "early", "label": "Erken Dönem"}, {"id": "roman", "label": "Roma"} ],
      "items": [ {"group": "early", "period": "MÖ 10. yüzyıl", "title": "...", "desc": "2 cümle"} ]
    },
    "monuments": {
      "title": "Kentte neler görülür?",
      "intro": "1 cümle",
      "categories": [ {"id": "sacred", "label": "Kutsal Alan"}, {"id": "civic", "label": "Kamusal"} ],
      "items": [ {"id": "celsus", "category": "civic", "tag": "Kütüphane", "title": "Celsus Kütüphanesi",
                  "meta": "MS 117 · ölçü/kısa bilgi", "short": "1–2 cümle", "detail": "3–4 cümle", "image": 0} ]
    },
    "feature": {
      "eyebrow": "ÖNE ÇIKAN",
      "title": "Bu yere özgü bir konu (Magnesia'daki Hermogenes bölümü gibi)",
      "paragraphs": ["..."],
      "highlights": [ {"title": "...", "text": "1–2 cümle"}, {"title": "...", "text": "..."}, {"title": "...", "text": "..."} ]
    },
    "legend": {"title": "Efsanenin başlığı", "text": "Tohumdaki efsane metnine sadık, 1–3 paragraf; paragraflar \\n\\n ile ayrılır"},
    "people": [ {"name": "Herakleitos", "role": "Filozof", "period": "MÖ 535–475", "summary": "1–2 cümle"} ],
    "sources": {
      "intro": "1 cümle",
      "items": [ {"category": "Kazı Tarihi", "authors": "Yazar · Dergi/Yayınevi (yıl)", "title": "Yayın başlığı (özgün dilinde)", "desc": "1 cümle", "url": "https://..."} ]
    },
    "visit": {
      "title": "Efes'e nasıl gidilir?",
      "intro": "1 cümle",
      "address": "Açık adres",
      "hours": "Yaz: ... · Kış: ...",
      "fee": "Ücret bilgisi + Müzekart",
      "facilities": "Otopark, kafe, süre önerisi",
      "distances": [ {"from": "Selçuk", "km": "~3 km", "time": "~5 dk"} ],
      "routes": [ {"title": "Günübirlik öneri 1", "text": "2 cümle"}, {"title": "Öneri 2", "text": "2 cümle"} ],
      "transport": "Toplu taşıma ile ulaşım, 1–2 cümle",
      "tips": "Ziyaret ipuçları, 1–2 cümle"
    },
    "faq": [ {"q": "...", "a": "..."} ]
  },
  "en": { "...": "tr ile aynı yapı" }
}
```

- `people`: tohumdaki `unluler` listesinden (varsa) en fazla 4 kişi; yoksa boş dizi `[]`. Bilgileri doğrulayın.
- `legend`: tohumda `efsane` varsa onu temel alın (başlık + metin), İngilizcesini siz çevirin; yoksa `null`.
- `distances`: 4–6 satır (yakın ilçe/şehir merkezi, en yakın havalimanı dahil). Mesafe ve süreler yaklaşık olsun.
- Bölüm başlıkları (`story.eyebrow` vb.) büyük harfle kısa olabilir; Magnesia'daki gibi.

## Fotoğraflar (ek — zorunlu)

Fotoğraflar yalnızca **Wikimedia Commons**'tan ve yalnızca serbest lisanslı olanlardan seçilir:
Public domain, CC0, CC BY, CC BY-SA (herhangi bir sürüm). NC (ticari olmayan), ND (türetilemez),
"fair use" ya da lisansı belirsiz dosyalar **kullanılmaz**. Her dosyanın Commons sayfasını açıp
(https://commons.wikimedia.org/wiki/File:...) lisansını, yazarını ve fotoğrafın gerçekten o yapıyı
gösterdiğini doğrulayın. İnsanların ana konu olduğu fotoğrafları seçmeyin. Kapak için yatay ve en az
1600 px genişliğinde, etkileyici bir genel görünüm seçin.

İçerik dosyasının en üst düzeyine (tr/en dışına) şu alan eklenir:

```json
"photos": {
  "hero":    {"file": "Ephesus Celsus Library Façade.jpg", "author": "Benh LIEU SONG", "license": "CC BY-SA 3.0",
              "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0", "tr": "Celsus Kütüphanesi", "en": "Library of Celsus"},
  "gallery": [ {aynı yapı}, {aynı yapı} ],
  "monuments": { "<monuments.items[].id>": {aynı yapı} }
}
```

- `file`: "File:" öneki olmadan, Commons'taki tam dosya adı (boşluklu haliyle).
- `author`: Commons sayfasındaki yazar/fotoğrafçı adı (kullanıcı adı olabilir). Public domain ise "Public domain" yazılabilir.
- `gallery`: 2 fotoğraf (hikâye bölümünün yanında küçük görünür).
- `monuments`: olabildiğince her yapı için bir fotoğraf; uygun ve lisansı doğru bir fotoğraf yoksa o yapıyı listeye koymayın.
- `monuments.items[].image` alanı artık kullanılmaz (`null` bırakılabilir).
