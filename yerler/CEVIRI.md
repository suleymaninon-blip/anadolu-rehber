# Ajan talimatı: ören yeri sayfalarını çevirme (DE / RU / JA)

Sana bir dil ve birkaç ören yeri (slug) verildi. Her yer için bir çeviri dosyası yazacaksın:
`/home/claude/anadolu-rehber/yerler/ceviri/<dil>/<slug>.json`

Kaynak: `/home/claude/anadolu-rehber/yerler/icerik/<slug>.json`. Bu dosyada `en` (İngilizce) ve `tr` (Türkçe) içerik var. **İngilizceden çevir**, anlamı netleştirmek gerektiğinde Türkçeye bak. Kaynak dosyalara dokunma.

## Dosya biçimi

```json
{
  "lang": "de",
  "slug": "efes",
  "content": { ... "en" nesnesinin birebir aynı yapısı, metinler çevrilmiş ... },
  "photos": {
    "hero": "kapak fotoğrafı altyazısı",
    "gallery": ["1. galeri altyazısı", "2. galeri altyazısı"],
    "monuments": { "<yapı id>": "altyazı", ... }
  }
}
```

- `content`: `en` nesnesini kopyala, yalnızca metinleri çevir. Anahtarlar, liste uzunlukları ve sıra aynen kalır.
- `photos`: kaynaktaki `photos.hero.en`, `photos.gallery[i].en` ve `photos.monuments.<id>.en` altyazılarının çevirisi. Kaynakta olmayan bölümü yazma (ör. `gallery` yoksa boş liste `[]`, `monuments` yoksa `{}`).

## Değişmeyecekler

- `id`, `group`, `category`, `image`, `url` alanları ve tüm bağlantılar aynen kalır.
- Sayılar, yıllar, ücret rakamları, saatler, mesafeler değişmez (yalnızca biçim dilin alışkanlığına uyabilir: `~3 km`, `08:00`).
- `sources.items[].title` ve `authors`: yayının **özgün adı** kalır (çevirme). Yalnızca `category` ve `desc` çevrilir.
- Antik kaynak alıntılarının (`quote.cite`) künyesi: eser adı o dilde yerleşik adıyla yazılabilir (ör. Pausanias, *Beschreibung Griechenlands*), bölüm numarası aynı kalır.
- Adresler (`visit.address`): resmî posta adresi kısmı (mahalle, cadde, ilçe / il, posta kodu) Türkçe yazımıyla kalır; arkasındaki tarif cümleleri ("The site lies about 4 km …") ve İngilizce adres sözcükleri ("Neighbourhood", "Village", "Castle", "Avenue") hedef dile çevrilir. Alan asla İngilizce bırakılmaz.

## Dil ve üslup

- Doğal, akıcı, yayın kalitesinde bir gezi rehberi dili; kelimesi kelimesine çeviri değil. Ton: bilgili, sakin, abartısız.
- Yer ve kişi adlarında o dilde **yerleşik** adı kullan: DE "Ephesos", "Pergamon", "Troja", "Göbekli Tepe"; RU "Эфес", "Пергам", "Троя"; JA "エフェソス", "ペルガモン", "トロイ". Türkçe bugünkü yer adları (Selçuk, İzmir, Bergama) özgün yazımla kalır; RU'da Kiril harfleriyle (Сельчук, Измир), JA'da katakana ile (セルチュク, イズミル) yazılabilir, ama gerektiğinde ilk geçişte parantez içinde Latin yazımı ver.
- Tarih kısaltmaları: DE "v. Chr." / "n. Chr.", RU "до н. э." / "н. э.", JA "紀元前" / "紀元後" (ya da "前3世紀" gibi).
- `seoTitle` en fazla ~65 karakter (JA ~35 karakter), `seoDescription` ~155 karakter (JA ~80).
- JA: です/ます体, kısa cümleler; Batı rakamları; Avrupa dillerindeki tırnak yerine 「」.
- Ücret/saat metnindeki uyarılar (ör. "gitmeden resmî sitede doğrulayın") korunur; hiçbir bilgiyi ekleme ya da çıkarma.

## Çalışma

1. Yerleri sırayla, birer birer işle. Önce kaynağı oku, sonra tam dosyayı tek seferde yaz (Python ile `json.dump(..., ensure_ascii=False, indent=1)` kullanmak en güvenlisi).
2. Denetle: `cd /home/claude/anadolu-rehber && python3 yerler/ceviri_kontrol.py <dil> <slug>` — ✗ çıkarsa düzelt, ✓ görene kadar tekrarla.
3. Başka dosyaya dokunma, git çalıştırma, web araması gerekmez.
4. Bitince son mesajında her yer için tek satır yaz: `dil/slug — ✓/✗ — emin olmadığın bir terim varsa o`.
