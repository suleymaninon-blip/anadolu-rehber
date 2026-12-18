# Yerel lezzetler: ören yeri bazında, kaynaklı (18 Aralık 2026)

Uygulamanın ayrıntı ekranındaki "Yerel lezzetler" kartları ve yapay zekâ mutfak rehberi eskiden 7 büyük bölgeye göreydi ("Ege Mutfağı" = midye dolma, boyoz, kumru…; Karacasu'daki Afrodisyas'a da midye öneriyordu). Artık her ören yerinin kendi listesi var.

## Araştırma kuralları

- Her yer için önce **ilçeyi** bul (adres yer sayfasında: `yerler/icerik/<slug>.json` → `tr.visit.address`). Liste o ilçenin, yoksa o ilin gerçekten bilinen yemekleridir. Ören yeri bir ilçedeyse ve ilçenin kendine özgü bir yemeği kaynakla doğrulanıyorsa onu ÖNE koy (ör. Karacasu için ilçenin kendi pidesi kaynakta varsa).
- 3–5 yemek/ürün. Yemek ağırlıklı; tatlı ya da peynir gibi bir ürün de olabilir. İç bölgeye deniz ürünü, bir ile başka ilin yemeği YAZMA.
- **Her yemeğe en az bir kaynak** (ad + tam URL), açıp okuduğun sayfa olmalı. Kaynak önceliği:
  1. Türk Patent coğrafi işaret kaydı (ci.turkpatent.gov.tr) — varsa `cografiIsaret: true`.
  2. Valilik, il kültür ve turizm müdürlüğü (`<il>.ktb.gov.tr`), belediye, Kültür ve Turizm Bakanlığı / goturkiye.com.
  3. Tanınmış yayın (ör. büyük gazete, üniversite yayını). Yalnız Vikipedi ya da blog YETMEZ.
- Kaynakta yazmayan şeyi yazma: uydurma yemek, uydurma köken, fiyat, lokanta/dükkân adı YOK. Bulamazsan daha az yemek yaz; hiç bulamazsan ilin kaynaklı genel yemeklerini yaz ve `kapsam: "il"` de.
- Aynı ilde birden çok yer varsa araştırmayı bir kez yap, il yemeklerini paylaştır; ilçeye özgü olanları ayrıca ara.
- Açıklama: 1 cümle, en fazla ~120 karakter, sade. `yerTuru`: bu yemeğin bulunduğu mekân türü (ör. "pideciler", "kebapçılar", "esnaf lokantaları", "pastaneler", "pazarlar") — mekân ADI değil.

## Kayıt biçimi (`yerler/lezzet/arastirma/<parti>.json`, dizi)

```json
{
  "id": "2", "slug": "afrodisyas",
  "il": "Aydın", "ilce": "Karacasu",
  "kapsam": "ilce",               // "ilce" | "il"
  "yemekler": [
    {
      "tr": "…", "en": "…",            // yemeğin adı (EN: yaygın İngilizce adı ya da Türkçe ad + kısa açıklama)
      "aciklama_tr": "…", "aciklama_en": "…",
      "yerTuru_tr": "pideciler", "yerTuru_en": "pide bakeries",
      "emoji": "🫓",
      "cografiIsaret": false,
      "kaynak": [{"ad": "Aydın İl Kültür ve Turizm Müdürlüğü", "url": "https://…"}]
    }
  ],
  "not": "belirsizlikler, bulunamayanlar"
}
```

Denetim: `python3 yerler/lezzet/kontrol.py`. Uygulama verisi: `python3 yerler/derle.py` → `assets/lezzet/<dil>.json` (DE/RU/JA çevirileri `yerler/lezzet/ceviri/<dil>.json`).
