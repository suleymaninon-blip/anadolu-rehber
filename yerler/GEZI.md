# Ören yeri içi gezi planı (`walk`) — ajan talimatı

Görev: verilen ören yerleri için sayfaya "Gezi planı" bölümü eklemek. Gezgin girişten başlayıp sıralı bir yürüyüşle
ören yerini gezer; her durakta ne göreceğini, ne kadar zaman ayıracağını bilir; güneş, su, ayakkabı, erişim uyarılarını görür.

## Kurallar
1. **Doğruluk.** Giriş kapıları, yürüyüş yönü, mesafe, süre ve zorluk web aramasıyla kontrol edilmeli
   (bakanlık/müze siteleri, kazı başkanlığı siteleri, güvenilir rehber kitap ve seyahat siteleri, haritalar).
   Emin olmadığın bir yapıyı ya da sırayı yazma. Süreler ve mesafeler yaklaşık ("~", "20–30 dk") yazılır.
2. Var olan içeriği bozma: yalnızca `walk` alanını ekle. `yerler/icerik/<slug>.json` içinde `tr` ve `en` altına,
   `yerler/ceviri/<de|ru|ja>/<slug>.json` içinde `content` altına. Dosyaları Python ile oku-yaz
   (`json.load` / `json.dump(..., ensure_ascii=False, indent=2)`), dosyanın geri kalanına dokunma.
3. Duraklar sayfadaki yapılarla eşleşebiliyorsa `monument` alanına o yapının `id`'sini yaz (aynı dosyadaki
   `monuments.items[].id`); eşleşmiyorsa `null`.
4. Metni kendin yaz, kaynaktan cümle kopyalama. Ton: sayfanın geri kalanı gibi bilgili, sıcak, gezgine "sen/siz"
   diye değil doğrudan yönlendiren ("Üst Kapı'dan girin...") bir dil. TR ve EN doğal; DE/RU/JA çevirileri EN'den
   doğal dilde, ören yeri ve yapı adları o dilde yerleşik biçimiyle (sayfadaki `monuments` başlıklarıyla tutarlı).
5. Beş dilde de aynı yapı: aynı sayıda durak, aynı sıra, aynı `monument` değerleri, aynı `type` değerleri.
6. Bitince her yer için `python3 yerler/gezi_kontrol.py <slug>` çalıştır; hata kalmayana kadar düzelt.

## Yapı
```json
"walk": {
  "title": "Efes'te yürüyüş planı",
  "intro": "1–2 cümle: rotanın mantığı (ör. Üst Kapı'dan girip yokuş aşağı Alt Kapı'ya inmek).",
  "duration": "2,5–3 saat",
  "distance": "~3 km",
  "difficulty": "Kolay–orta: mermer ve düzensiz taş zemin, hafif iniş",
  "start": "Üst Kapı (Magnesia Kapısı)",
  "stops": [
    {"name": "Devlet Agorası", "monument": null, "time": "15 dk", "text": "2–3 cümle: ne görülür, neye dikkat edilir."}
  ],
  "warnings": [
    {"type": "sun", "text": "..."}
  ]
}
```
- `stops`: 5–9 durak, yürüyüş sırasıyla (küçük yerlerde en az 3). Son durak çıkışı/en uygun bitişi göstersin.
- Yer bir yürüyüş planına uygun değilse (ör. tek bir yapı, kapalı alan) `walk` ekleme ve raporunda nedenini yaz.
- `warnings`: 2–4 adet. `type` yalnızca şunlardan biri: `sun` (güneş/gölge/sıcak), `water` (su, kafe yokluğu),
  `shoes` (zemin, ayakkabı), `access` (engelli/bebek arabası erişimi), `time` (saat, kalabalık, en iyi zaman),
  `ticket` (ayrı bilet gereken bölüm). Erişim bilgisi bulabiliyorsan bir `access` uyarısı mutlaka olsun.
