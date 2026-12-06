# Ajan talimatı: ören yeri içerik dosyaları

Sana birkaç ören yeri verildi. Her biri için bir içerik dosyası yazacaksın: `/home/claude/anadolu-rehber/yerler/icerik/<slug>.json`.

1. Önce `/home/claude/anadolu-rehber/yerler/SEMA.md` dosyasını **baştan sona** oku (sonundaki "Fotoğraflar" bölümü dahil). Kurallar oradadır ve hepsi zorunludur.
2. Örnek olarak hazır üç dosyaya bak: `icerik/efes.json`, `icerik/gobeklitepe.json`, `icerik/sumela-manastiri.json` (yapı, ton, uzunluk).
3. Yerleri **sırayla, birer birer** işle. Her yer için:
   - Tohum veriyi oku: `/home/claude/anadolu-rehber/yerler/tohum/<slug>.json`. `id` ve `slug` buradan.
   - Web araması ile bilgileri doğrula. Ücret/saat için resmî kaynaklar (turkishmuseums.com, muze.gov.tr, ktb.gov.tr il müdürlükleri). Bulamazsan kesin rakam yazma, okuru resmî siteye yönlendir.
   - Kaynaklar (sources) yalnızca gerçekten var olan, künyesi doğru yayınlar; URL'yi arama sonucundan al.
   - Yerin türüne göre bölümleri uyarla: antik kent, kutsal alan, cami/külliye, müze, kale, saray, bölge (ör. Kapadokya) ya da tarihi kent dokusu (ör. Safranbolu) olabilir. `story.eyebrow`, `monuments.title` vb. buna göre yazılır.
   - Fotoğraflar: Commons dosya sayfaları bu ortamda çoğu zaman doğrudan açılmaz. `allowed_domains: ["commons.wikimedia.org"]` ile web araması yapıp sonuçtaki dosya sayfasının metninden lisansı, yazarı ve neyi gösterdiğini oku. **Dosya adını arama sonucundaki başlıktan harfi harfine kopyala** (büyük/küçük harf, boşluk, uzantı aynen; yanlış ad sayfada kırık fotoğraf demektir). Lisansı ya da yazarı doğrulayamadığın fotoğrafı ekleme. Kapak fotoğrafı (hero) zorunlu; bulabildiğin kadar yapı fotoğrafı ekle.
   - Dosyayı yaz, sonra `cd /home/claude/anadolu-rehber && python3 yerler/kontrol.py <slug>` çalıştır; ✗ çıkarsa düzelt, ✓ görene kadar tekrarla.
4. Başka dosyalara (şablon, derleyici, diğer yerlerin içerikleri) **dokunma**. git komutu çalıştırma.
5. Bitince son mesajında yalnızca kısa bir özet ver, her yer için tek satır: slug — ✓/✗ — fotoğraf sayısı — ücret/saat kaynağı — emin olamadığın en önemli nokta.
