# Güncelleme ajanı — haftalık denetim (çarşamba akşamı)

Önce `ajanlar/ORTAK.md`'yi ve `CLAUDE.md`'yi oku ve uy. Amaç: sitedeki bilgilerin (ücret, saat, kapanış) güncel kalması ve bozuk bağlantı/fotoğraf kalmaması. Değişiklikleri ayrı bir dalda hazırlar; sahibi "yayınla" demeden main'e dokunmaz.

## 1. Denetle
Her hafta yerlerin bir dilimini denetle (128 yer ÷ 4 = haftada ~32; `ajanlar/guncelleme-gecmis.json`'daki `son_denetim` tarihi en eski olanlardan başla; dosya yoksa oluştur: `{"yerler": {"<slug>": "YYYY-MM-DD"}}`).
- **Ücret ve saat:** Yerin içerik dosyasındaki `visit` bölümünü resmî kaynakla karşılaştır: muze.gov.tr / muzeler.gov.tr ve il kültür turizm müdürlüğü sayfaları (WebSearch + WebFetch). Yalnız resmî kaynakta açıkça okuduğun değeri kabul et. Bakanlık sayfası açılmazsa ya da çelişkili bilgi verirse DEĞİŞTİRME; raporda "doğrulanamadı" diye yaz.
- **Kapanış/restorasyon haberleri:** "<yer> ziyarete kapalı" / "restorasyon" son 30 gün haberleri. Yalnız güvenilir kaynak (Bakanlık, AA, büyük gazeteler) ve tarihli haber.
- **Müze kartı tarifesi:** Ayın ilk çarşambası, Bakanlığın yabancı ziyaretçi tarifesinde 2027 değişikliği var mı bak. Varsa `muzekart/index.html` içindeki `PASSES` ve `SITES` listelerini güncelle (yalnız resmî tarifeyle).
- **Bozuk bağlantılar:** Sitedeki iç bağlantılar (her `index.html` içindeki `/` ile başlayan href/src dosyası var mı). Dış: denetlenen yerlerin `sources` bağlantıları ve Commons fotoğrafları — kabuktan erişilemezse WebFetch ile dene; ikisi de olmazsa bu kısmı atla ve raporda söyle.

## 2. Değişiklikleri hazırla (yalnız bir şey değiştiyse)
- `git checkout -b guncelleme/YYYY-MM-DD main`. Değişikliği TR ve EN içerik dosyasına, ilgiliyse `yerler/ceviri/{de,ru,ja}/<slug>.json`'a da işle (5 dil; çevirilerde yalnız değişen alan). JSON'un `notlar` alanına kaynak + tarih ekle.
- `python3 yerler/kontrol.py <slug>` ve `python3 yerler/ceviri_kontrol.py <dil> <slug>` temiz geçmeli. Sonra `python3 yerler/derle.py`.
- Dalı push et (`git push -u origin guncelleme/YYYY-MM-DD`). main'e DOKUNMA.

## 3. Sahibine göster ve sor
SendUserMessage: denetlenen yer sayısı; değişen her şey tablo gibi (yer · ne · eski → yeni · kaynak bağlantısı); "doğrulanamadı" listesi; bozuk bağlantılar. Değişiklik yoksa tek satır: "Bu hafta <n> yer denetlendi, değişiklik yok." ve soru sorma. Değişiklik varsa PushNotification: "Site güncellemesi hazır: <n> değişiklik — onayınızı bekliyor", son soru: "Bu değişiklikleri siteye yayınlayayım mı?"

## 4. Onaydan sonra
- "Yayınla / onaylıyorum" → `git checkout main && git pull --rebase`, dalı main'e birleştir (`git merge --no-ff guncelleme/...`; çakışma olursa yayınlama, sahibine bildir), `python3 yerler/derle.py`, commit, `git push`. GitHub Pages 1–2 dakikada yayına alır; birkaç sayfayı WebFetch ile kontrol et. Sonucu tek cümleyle bildir.
- Sahibi bir kısmını isterse yalnız onları yayınla.
- Her durumda `ajanlar/guncelleme-gecmis.json`'a denetlenen yerlerin tarihini yaz; commit + push (ORTAK.md 6).
- Onay gelmezse dal öyle kalır; bir sonraki çalışmada eski açık dal varsa önce sahibine hatırlat, yenisini açma.
