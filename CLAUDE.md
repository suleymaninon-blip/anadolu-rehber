# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

> **Ana sayfa (7 Aralık 2026):** `index.html` artık sahibinin tasarladığı TR/EN ana sayfa (harita, zaman çizelgesi, 118 yer dizini). Mantığı `assets/anasayfa.js`, stili `assets/anasayfa.css` (Tailwind: `yerler/anasayfa.tailwind.config.js`), yer verisi kökteki `sites-data.js` — bu dosya `node yerler/anasayfa.js` ile uygulamadaki YERLER + hazır sayfalardan ÜRETİLİR, elle düzenlenmez (derle.py her derlemede çalıştırır). Sayfası olmayan yerler "Rehber hazırlanıyor" görünür. `?degerlendirme=` yönlendirmesi korunuyor. Mobil uygulama hâlâ `uygulama.html`.

**Anadolu Rehberi** (brand: **Anatolia Guides**, anatoliaguides.com) is a Turkish historical-site travel guide delivered as standalone HTML files with no build toolchain. Open any file directly in a browser; there is no compile step, no `npm install`, and no dev server.

On `main`:

- `index.html` — public TR/EN homepage (see note above). `?degerlendirme=` links are forwarded to `uygulama.html`.
- `uygulama.html` — mobile-first user app (~6 600 lines, `noindex`). Simulates a 430 px phone viewport on desktop. All data (`YERLER` etc.) is inline here.
- `admin-panel.html` — desktop admin dashboard (~1 400 lines). Login via Supabase Auth (email + password).
- `robots.txt` blocks `/uygulama.html`, `/admin-panel.html`, `/web.html`, `/nokta/` and `/kayitli/`; sitemap at `/sitemap.xml`.

On branch `claude/web-sitesi` (old desktop-site draft from 5 Dec, not merged; superseded by the homepage and `yerler/` pages — check with the owner before reviving it):

- `web.html` — desktop website with hash routes (`#/`, `#/yerler`, `#/yer/:id`, `#/rehberler`, `#/tur-planla`, `#/hakkimizda`, `#/rehber-ol`, `#/iletisim`), its own 4-language `T` dictionary, `ILETISIM` config (still empty). Screens < 760 px redirect to the mobile app.
- `veri.js` — shared data (YERLER, translations, GALERI_MAP, KOORDINATLAR, LEZZETLER, EFSANELER, UNLULER, UNLULER_DETAY, DONEM_META) used by both the app and `web.html`.
- That branch's `index.html` is the mobile app with a desktop redirect (≥ 1024 px, no query string) to `web.html`. Git does not detect the `index.html` → `uygulama.html` rename on main, so merging needs manual care.

In the sections below, "the app" means `uygulama.html` on main (or `index.html` once launched).

## Ören yeri tanıtım sayfaları (`yerler/`)

Magnesia (magnesia.com.tr) tasarımında, her ören yeri için TR/EN statik sayfa: `/<slug>/` ve `/en/<slug>/`. Bu sayfalar istisna olarak harici `yerler/site.css` kullanır.

- İçerik: `yerler/icerik/<slug>.json` (şema ve kurallar `yerler/SEMA.md`; fotoğraflar yalnızca serbest lisanslı Wikimedia Commons dosyaları).
- Tohum veri: `node yerler/tohum.js` uygulamadaki YERLER/GALERI_MAP/KOORDINATLAR/EFSANELER/UNLULER'den `yerler/tohum/` ve `yerler/yerler.json` üretir.
- Derleme: `python3 yerler/derle.py` (Jinja2) → kök klasöre `<slug>/index.html` ve `en/<slug>/index.html`. Şablon: `yerler/sablon.html`.
- CSS: Tailwind 3.4 ile `yerler/site.in.css` + `yerler/tailwind.config.js` → `yerler/site.css` (`npx tailwindcss@3.4.17 -c yerler/tailwind.config.js -i yerler/site.in.css -o yerler/site.css --minify`).
- **Ön izleme kilidi (8 Aralık 2026; 12 Aralık'ta site açılınca kaldırıldı):** sahibi siteyi hazır olana kadar şifreyle kapattırdı. `assets/kilit.js` (index.html, uygulama.html, muzekart/index.html, rota/index.html ve şablonun `<head>`'inde) şifre ekranı gösterir; şifrenin yalnızca SHA-256 özeti dosyada, doğru girilince `localStorage.ag_onizleme` hatırlar. Statik sitede gerçek güvenlik değildir. Kilit açıkken `YAYINDA = False` (noindex, sitemap yok, robots.txt'te Sitemap satırı yok). Yayına açarken: üç dosyadaki `kilit.js` satırını ve index.html'deki noindex'i kaldır, `YAYINDA = True`, robots.txt'e Sitemap satırını geri ekle.
- **5 dil (9 Aralık 2026):** tr, en, de, ru, ja. TR/EN `icerik/<slug>.json` içinde; DE/RU/JA çevirileri `yerler/ceviri/<dil>/<slug>.json` (`content` = `en` ile aynı yapı, `photos` = altyazılar). Ajan talimatı `yerler/CEVIRI.md`, denetim `python3 yerler/ceviri_kontrol.py <dil> <slug>`. Çevirisi olan dillerde `/<dil>/<slug>/` sayfası üretilir, dil seçici yalnızca mevcut dilleri gösterir. Ana sayfa i18n `assets/anasayfa.js` (5 dil; sites-data.js'te `name_de` vb. ve `langs`). Kısa filmler (`assets/film/<ad>-tr|en.mp4`, `FILMS` sözlüğü anasayfa.js'te; 01 Anadolu, 02 Efes, yan kart tıklanınca ana oynatıcıya geçer) 5 dilde seslendirmeli (`FILM_LANGS`). Durum (10 Aralık 2026): hazır 112 yerin tamamı 5 dilde (DE/RU/JA 112'şer); ana dilden çeviriler yapısal olarak denetlendi, anadili konuşan biri tarafından okunmadı.
- Rehber bağlantıları: uygulama `?yer=<id>`, `?rehber=<id|hepsi>`, `?basvuru=1` derin bağlantılarını destekler. Onaylı rehber yokken `derle.py` içinde `REHBER_VAR = False` (yer sayfaları başvuruya yönlendirir) ve ana sayfadaki rehber bölümü başvuru çağrısıdır; ilk rehberler onaylanınca `REHBER_VAR = True` yapılıp ana sayfa bölümü rezervasyona çevrilmeli.
- Mobil uygulama henüz açılmadı (12 Aralık 2026): `derle.py`'de `UYGULAMA_VAR = False` → yer sayfalarında "Uygulamada aç" yerine tıklanmayan "Uygulama yakında" (`ui.appSoon`), rehber kutusu metni (`guideSoonText`) uygulamadan söz etmiyor; ana sayfa rehber bölümünde de düğme "Uygulama yakında" (`gd_btn_app`, bağlantısız `<span>`), `gd_desc` "uygulamamız da yakında" diyor. Uygulama yayına girince `UYGULAMA_VAR = True`, index.html'de span'ı yeniden `/uygulama.html` bağlantısı yap ve bu metinleri eski hâline çevir.
- Ajan talimatı `yerler/AJAN.md`, denetim `python3 yerler/kontrol.py <slug>`. Doğrulanmış efsaneleri uygulamaya yazmak için: `python3 yerler/efsane_esitle.py uygulama.html` (web dalında `veri.js`).
- Durum (12 Aralık 2026): 128/128 yer hazır (5 dilde). Son 6 yer (Adada, Kremna, Notion, Kelenderis, Perre, Pompeiopolis) fotoğrafları Commons API'sinden tarayıcı üzerinden doğrulanarak tamamlandı (liste /home/claude/bekleyen-icerik/FOTOGRAFLAR.md). Adada ve Pompeiopolis'in Commons'ta yalnız birer serbest fotoğrafı var (Adada dikey, Pompeiopolis kare mozaik; galeri yok). Walk yalnız Notion'da; diğer beşi bilerek atlandı (Adada, Kremna, Perre: işaretli rota doğrulanamadı; Kelenderis: kazı altında; Pompeiopolis: ziyarete açık değil). Fotoğrafı az olanlar (Stratonikeia, Daskyleion, Kolophon, Arykanda, Selge, Assos, İshak Paşa, Adada, Pompeiopolis) için ayrı fotoğraf turu planlı. İpucu: Commons API'si (commons.wikimedia.org/w/api.php?origin=*) kabuktan erişilemez ama Claude in Chrome'da javascript_tool ile fetch edilebilir.

## Müze kartı hesaplayıcı (`muzekart/`, 10 Aralık 2026)

`/muzekart/index.html`: tek dosya, 5 dil (dil `ag_lang` ile ana sayfayla ortak), `kilit.js` + noindex. Seçilen yerleri tek tek bilet, bölge kartları (Ege, Akdeniz, Kapadokya, İstanbul; bütün kombinasyonlar) ve Museum Pass Türkiye ile karşılaştırır; T.C. vatandaşına Müzekart (300 TL, 1 Aralık 2026 tarifesi) bilgisini gösterir. Fiyatlar dosyadaki `PASSES` ve `SITES` listelerinde (Bakanlık yabancı ziyaretçi tarifesi, Ekim–Aralık 2026; 2027'de değişmesi bekleniyor, o zaman yalnızca bu listeler güncellenir). Yer rehberi bağlantıları `sites-data.js`'ten gelir. Ana sayfada mevsim bölümünün altında hesaplayıcıya giden kart var (`mp_*` i18n anahtarları). Yayına açarken bu dosyadaki `kilit.js` satırını ve noindex'i de kaldır; sitemap satırı `derle.py`'de hazır. Rehberler onaylanınca (`REHBER_VAR = True`) sonuç kartındaki "118 yerin dizini" düğmesi rehber rezervasyonuna çevrilebilir.

## Rehber başvuru sayfası (`rehber-ol/`, 10 Aralık 2026)

`/rehber-ol/index.html`: sitenin tasarımında tek dosya başvuru formu (TR/EN, `ag_lang` ortak; DE/RU/JA'da EN), `kilit.js` + noindex. Ana sayfadaki ve yer sayfalarındaki "Rehber olarak başvur" bağlantıları buraya gider (artık `uygulama.html?basvuru=1` değil; uygulamanın kendi formu uygulama içinde duruyor). Gönderilen alanlar uygulamadaki `rehberBasvuruGonder()` ile aynı; ören yeri listesi `sites-data.js`'ten. Sitemap satırı `derle.py`'de hazır. Yayına açarken `kilit.js` satırını ve noindex'i kaldır.

## Gezi planı (`walk`, 10 Aralık 2026)

İçerik JSON'larında isteğe bağlı `walk` alanı (tr/en `icerik/`, de/ru/ja `ceviri/.../content`): başlangıç, süre, mesafe, zorluk, 5–9 sıralı durak (`monument` → `#m-<id>` bağlantısı), 2–4 uyarı (sun/water/shoes/access/time/ticket). Şablonda `#walk` bölümü (yapıların altında, koyu zemin), menüde yalnızca walk varsa görünür. Ajan talimatı `yerler/GEZI.md`, denetim `python3 yerler/gezi_kontrol.py <slug>`. Durum (10 Aralık 2026): 112 hazır yerin 92'sinde walk var (5 dilde, `gezi_kontrol.py` hepsinde tamam); süreler/mesafeler yaklaşık, sahada doğrulanmadı, çeviriler anadili konuşan biri tarafından okunmadı. Küçük yerlerde en az 3 durak. Bilerek atlanan 20 yer (gezi düzeni yok / tek yapı / kapalı): adramytteion: kazı alanı çevrili, izinle giriliyor; amisos: kent Samsun altında, sıralı tur yok; aigeai: kazı alanı kapalı, tek görülebilir yapı Ayas Kalesi; bursa-ulu-cami: tek yapı, çalışan cami; daskyleion: aktif kazı alanı, ziyaret düzeni yok; dogubayazit-eski-sehir: giriş/rota bilgisi yok, dağınık; karahantepe: ziyaret düzeni kesinleşmemiş, kapalı olabilir (sayfadaki saatler de şüpheli); keramos: köy içinde dağınık, işaretli düzen yok; kolophon: işletilen ören yeri değil, tarla/zeytinlik içinde; kultepe: ziyaretçi yolu bilgisi bulunamadı, kazı sezonunda kapalı bölümler; klazomenai: dağınık kazı noktaları, ziyaret düzeni belirsiz; kyme: resmî ören yeri yok, özel arazi/sanayi bölgesi; kyzikos: tarla ve özel mülk içinde, erişim/saat doğrulanamadı; mevlana-muzesi: tek yapı, kapalı mekân; myrina: resmî ören yeri değil, dağınık; philadelphia: tek görülecek yer St. Jean Kilisesi, surlar dağınık; samsat: antik kent baraj gölü altında; soli-pompeiopolis: resmî giriş/saat yok, kazı süren açık alan; trabzon-ayasofyasi: tek yapı (cami); tralles: ziyarete henüz açılmadı (düzenleme sürüyor). Ziyaret düzeni netleşince (ör. Tralles, Karahantepe) yeniden denenebilir.

Gezi haritası ve canlı konum (10 Aralık 2026): içerik JSON'unun kökünde isteğe bağlı `walkGeo` = {start:[lat,lng], stops:[[lat,lng],…] (walk.stops ile aynı sıra), note}. Varsa şablon `#walk-map` + "Konumumu göster" düğmesi çizer, mantık `assets/gezi-harita.js` (Leaflet; GPS `watchPosition`, en yakın durak ≤40 m ise "buradasınız" + sıradaki durak mesafesi, 2 km üstü "uzaktasınız"). Çevrimdışıyken karo yok, rota koyu zeminde çizilir. Durum: yalnızca Efes (koordinatlar turkisharchaeonews/Pleiades; Alt Kapı yerine Arkadiane doğu ucu). Ana sayfa haritası da `assets/anasayfa.js`'teki `L` adlı yardımcı Leaflet'i gölgelediği için bozuktu; adı `yerelAlan` yapıldı — yeni kodda global `L` adını kullanma.

## Nokta kaydetme aracı (`nokta/`, 10 Aralık 2026)

`/nokta/` (kilit + noindex + robots Disallow): sahibi sahada yapı koordinatı kaydeder. Ören yeri + nokta (giriş, gezi durakları, sayfadaki yapılar ya da elle ad) seçilir; 30 sn boyunca GPS toplanır (watchPosition + 2 sn'de bir getCurrentPosition; yalnız izin hatası durdurur), >20 m ölçümler atılır, 1/acc² ağırlıklı ortalama. Kayıtlar localStorage `ag_noktalar`; "Gönder" JSON dosyası paylaşır. Durak listesi `nokta/duraklar.js` (derle.py `nokta_duraklar()` üretir). İşleme: `python3 yerler/nokta_isle.py <dosya.json>` (rapor) / `--yaz` (walkGeo.start/stops/monuments/custom'a yazar). Harita yalnızca bütün durakların koordinatı varsa çizilir.

## Çevrimdışı kullanım (10 Aralık 2026)

`/sw.js` (service worker, kök kapsam) + `/assets/cevrimdisi.js` (her sayfada yüklü) + `/kayitli/` + `/manifest.webmanifest` (ikonlar `assets/ikon-*.png`). Yer sayfalarının hero'sunda "Çevrimdışı kaydet" (`#offline-btn`, şablonda): sayfa + CSS/JS + sayfadaki bütün fotoğraflar `ag-kayit-v1` önbelleğine, liste localStorage `ag_kayitli`'ye. sw.js: sayfalar ve sitenin dosyaları ağ-önce (7 sn zaman aşımı, sonra önbellek; güncellemeler hemen görünür), yazı tipleri/Leaflet önbellek-önce, fotoğraflar yalnızca kayıtlıysa önbellekten; ağ yokken önbellekte olmayan sayfa `/kayitli/` gösterir. `uygulama.html`, `admin-panel.html` ve filmler hariç. Önbellek yapısı değişirse sürüm eklerini (`-v1`) artır. Harita karoları kaydedilmez.

## Rota planlayıcı (`rota/`, 10 Aralık 2026)

`/rota/index.html`: tek dosya, 5 dil (`ag_lang` ortak), `kilit.js` + noindex, Leaflet + OSM karosu. Yapay zekâ KULLANMAZ: `sites-data.js` koordinatlarıyla tarayıcıda çalışır. Bölge (sites-data `region`), başlangıç noktası (`HUBS`), gün (1–7), tempo (günde 2/3/4 yer), ilgi alanları (`atmosphere` etiketleri). Seçim: puan (featured +3, UNESCO +2, sayfası hazır +1, ilgi +2,5) eksi uzaklık/80, yarıçap 80+70×gün km; sıralama en yakın komşu + 2-opt + or-opt; mesafeler kuş uçuşu ×1,3, 65 km/sa. 450 km üstü yol günlerinde uyarı çıkar. "Bu rotada müze kartı alınır mı?" düğmesi `/muzekart/?yerler=<slug,…>` açar (muzekart bu parametreyi okur). Paylaşım bağlantısı: `?bolge=&bas=&gun=&tempo=&ilgi=&lang=`. Ana sayfada müze kartı kartının yanında (`rt_*` i18n). Yayına açarken `kilit.js` satırını ve noindex'i kaldır; sitemap satırı `derle.py`'de hazır.

## No build system

There are no scripts to run. To work on this project:

- **Develop**: Open `index.html` or `admin-panel.html` directly in a browser (or use `python3 -m http.server` / VS Code Live Server for local serving).
- **Lint/format**: Not configured. There is no linter, formatter, or test suite.
- **Deploy**: Commit and push; the HTML files are served as-is.

## Architecture

### Data model

All 118 historical sites are hardcoded in `YERLER` (in `uygulama.html` on main; in `veri.js` on the web branch). Each entry is a plain JS object:

```js
{
  id, isim, sehir, bolge, baslangic, bitis, donem,
  unesco, renk, emoji, foto, medeniyetler, aciklama,
  ucret, saatler, park, audioGuideSlug?
}
```

- `bolge`: `'ege' | 'marmara' | 'akdeniz' | 'ic' | 'guneydogu' | 'dogu' | 'karadeniz'`
- `donem`: string `'1'`–`'7'` (Taş Devri → Osmanlı)
- `baslangic` / `bitis`: year integers (negative = BCE)

User-generated content (reviews, photos, reservations, guides) lives entirely in Supabase — it is never in the HTML files.

### External services

| Service | Purpose | Key constant |
|---|---|---|
| **Supabase** (`vdtfjxyktzbuyyvwbufl.supabase.co`) | DB + Edge Functions | `SUPABASE_URL`, `SUPABASE_KEY` in both files |
| **Cloudinary** (account `dsnmabr1p`) | Image hosting & CDN transforms | `CLOUD` in `index.html`, `CLOUDINARY_UPLOAD_PRESET = 'anadolu_kullanici'` |
| **Leaflet.js** 1.9.4 | Interactive map | yerel: `/assets/leaflet/` (13 Aralık 2026'dan beri; unpkg KULLANMA) |
| **Gmail API** (Google Workspace, info@) | Transactional email via `mail-gonder` and `yeni-kayit-bildirim` (Resend only as fallback) | Supabase secrets `GMAIL_*` |
| **Yazı tipleri** | Cinzel, Cormorant Garamond, Inter, Plus Jakarta Sans, Crimson Pro (+ Noto Sans/Serif JP) | yerel: `/assets/fonts/fonts.css` ve yalnız Japonca için `fonts-jp.css` (fontsource değişken fontları, OFL; 13 Aralık 2026'dan beri Google Fonts KULLANMA — KVKK yurt dışı aktarım) |

Supabase Edge Function `tur-planlayici` generates AI tour plans and is called by `turPlaniOlustur()` in `index.html`.

### Supabase tables (accessed via REST)

`yorumlar`, `kullanici_fotograflar`, `rehberler`, `rezervasyonlar`, `komisyonlar`, `rehber_yorumlar`

CRUD wrappers in `admin-panel.html`: `sb()` (GET), `sbPatch()` (PATCH), `sbDelete()` (DELETE).

Rehber doğrulama (10 Aralık 2026): başvuru formu profil fotoğrafı (açık `rehber-fotolar` kovası), ruhsat no, oda üyelik no, kimlik ve oda kayıt belgesi (GİZLİ `rehber-belgeler` kovası, yalnız admin imzalı bağlantıyla görür), gezdirebildiği ören yerlerini (`oren_yerleri` int[]) ister (kimlik/oda belgesi 12 Aralık'ta, KVKK açık rıza kutusu 13 Aralık'ta kaldırıldı; yerine aydınlatma metnine bağlantılı bilgi cümlesi — bkz. "Gizlilik sayfası"). Gerekli SQL: `supabase/rehber_dogrulama.sql` (sahibi panelde çalıştırmalı). Admin panelinde belgeler 5 dk imzalı bağlantıyla açılır, "Belgeleri sil" ve reddetme belgeleri depodan siler. Rehber listesinde o yerin uzmanları "Bu yerin uzmanı" rozetiyle öne çıkar.

Row Level Security is defined in `supabase/guvenlik_1_hazirlik.sql` and `supabase/guvenlik_2_kilitleme.sql`. The public site (anon key) can only read approved rows and non-personal columns; `rehberler.email/telefon/sertifika`, `rezervasyonlar` and `komisyonlar` are admin-only. The public site therefore must request explicit columns from `rehberler` and uses the RPCs `rezervasyon_dogrula` and `degerlendirme_bul` instead of reading `rezervasyonlar`.

### Admin panel (yeniden tasarım 11 Aralık 2026)

- `admin-panel.html`: site + uygulama için TEK ortak panel, açık tema (Inter + Cinzel marka), mobil uyumlu (≤860 px yan menü çekmece). Menü: Genel bakış · İçerik (ziyaretçi fotoğrafları, ören yeri yorumları) · Rehberler (rehberler ve başvurular, rehber yorumları) · Ziyaretçiler (iletişim talepleri) · Raporlar (istatistik) · Ayarlar (ekip ve roller). Sayfa `#hash` ile açılır (`#fotolar`, `#talepler`…).
- Bütün tablolar bir kez `V`'ye yüklenir, sayfalar oradan çizilir (`ciz()`); 5 dakikada bir yenilenir. Ören yeri adları `/sites-data.js`'ten (118 yer). Kullanıcı metni her yerde `e()` ile kaçırılır.
- Üst çubukta kaynak süzgeci (Tümü / Web / Uygulama): kayıtlardaki `kaynak` sütununa göre. Siteden ve uygulamadan eklenen kayıtlara `kaynak` değerini `assets/kaynak.js` koyar (`<script src="/assets/kaynak.js" data-kaynak="web|uygulama">`; uygulama.html, şablon, rehber-ol). Sütun/izin yoksa kayıt kaynaksız yeniden gönderilir.
- Roller: `admin_kullanicilar.rol` = `yonetici` | `moderator`. Moderatör yalnız fotoğraf, ören yeri yorumu ve rehber yorumu yönetir; rehberler, talepler (kişisel veri) ve ekip sayfası ona gizli ve RLS'te kapalı (`is_yonetici()`). RPC'ler: `panel_ben`, `panel_ekip`, `panel_ekip_kaydet`, `panel_ekip_sil`, `rehber_puan_guncelle`. Gerekli SQL: `supabase/panel_roller.sql` (sahibi çalıştırmadıysa panel herkesi yönetici sayar ve Ekip sayfasında uyarı gösterir). Yeni kişinin giriş yapması için ayrıca Supabase Authentication'da hesap açılmalı.
- Login uses Supabase Auth (`/auth/v1/token`); oturum `sessionStorage`'da. E-posta `mail-gonder` Edge Function üzerinden (Resend anahtarı `RESEND_API_KEY` sırrı). Never put secrets in the HTML files — the repo is public.
- 12 Aralık: panel bronz palete ve yeni logoya geçirildi (favicon, giriş ve yan menüde Hattuşa işareti); giden bütün e-postalar da (logo `assets/ikon-192.png`, düğmeler #87652C). Rehber "Onayla" artık rehbere onay e-postası (`rehberOnaylandiMaili`, TR+EN), bekleyen başvuruyu "Reddet" ret e-postası (`rehberRedMaili`) atar. Yeni kayıt bildirimi: `supabase/functions/yeni-kayit-bildirim` (Verify JWT kapalı; tetikleyici yalnız {tablo,id} yollar, işlev kaydı servis anahtarıyla okur ve yalnız son 5 dk'daki kayıtlar için info@'ya e-posta atar, gizli anahtar gerekmez) + `supabase/yeni_kayit_bildirim.sql` (pg_net tetikleyicileri: rehberler, rezervasyonlar, kullanici_fotograflar, yorumlar, rehber_yorumlar). 12 Aralık: sahibi işlevi yayınladı ve SQL'i çalıştırdı; işlev dışarıdan denendi (GET 405, sahte id 404, eksik 400 — JWT kapalı, servis anahtarıyla okuma çalışıyor).
- Komisyon sayfası yeni panelde yok (komisyonsuz model); `komisyonlar` tablosu duruyor, eski kod git geçmişinde.

### Multilingual system

`index.html` detects `navigator.language` and picks one of four locales: `tr | en | de | ru`. All UI strings go through `t(key)` which looks up `TERCUMELER[aktifDil]`. The `YERLER` objects themselves have locale-keyed description objects (e.g., `aciklamaEN`, `aciklamaDE`) for some entries.

### CSS conventions

- All styles are `<style>` blocks inside each HTML file — no external stylesheets.
- Class names and variable names use Turkish throughout (`aktif`, `bolge`, `donem`, `kart`, `ekran`, etc.).
- Design tokens: accent `#B85C2A` (burnt orange), dark `#1A1A18`, surface `#FAFAF8`.
- Active state uses class `aktif`; hidden state uses class `gizli`.

### Key UI patterns in `index.html`

- **Screens** (`.ekran`): slide in from the right with `transform: translateX(100%)` → `.acik` removes it.
- **Modals** (e.g., `.unlu-modal`, `.rehber-modal`): fixed overlay, fade via `opacity` + `pointer-events`.
- **Cards** (`.kart`): rendered by `kartHtml()` and inserted via `innerHTML` in `kartlarGoster()`.
- **Filtering**: `getFiltreli()` applies `aktifDonem`, `aktifBolge`, `zamanYili`, and `aramaSorgusu` against `YERLER`.
- **Favourites**: stored in a `Set` called `favoriler` and persisted to `localStorage`.

## Adding or editing historical sites

Edit the `YERLER` array in `uygulama.html` (main) — or `veri.js` once `claude/web-sitesi` is merged; until then, keep both in sync. The site immediately reflects the change — no rebuild needed. Keep the `id` unique and never reuse or renumber ids (Supabase rows reference them via `oren_yeri_id`). Ids 115, 119 and 121 were removed on purpose (119 duplicated 33 Anavarza, 121 duplicated 101 Smyrna), so ids are not contiguous; new sites continue from 122. If a site has audio-guide support, add `audioGuideSlug: '<slug>'`; omitting it hides the audio-guide button automatically.

## Image handling

Cloudinary images are transformed via `cldUrl(key, width)` in the app, which constructs `https://res.cloudinary.com/dsnmabr1p/image/upload/f_auto,q_auto,w_{w}/{key}`. Wikipedia images and fallback emoji are also used; `foto: null` on a `YERLER` entry triggers the emoji fallback.

## Sahibiyle çalışma ve kalıcı notlar

The project owner writes in Turkish; answer in Turkish. They are not a developer: give step-by-step panel instructions, and never ask them to paste passwords or API keys into chat (secrets go only into Supabase/Resend panels).

- Domain: anatoliaguides.com on GitHub Pages via `CNAME`; DNS at Natro (4 A records 185.199.108–111.153, `www` CNAME → `suleymaninon-blip.github.io`). anatoliaguides.com.tr forwards to .com. Current launch state: see "Güncel yapılacaklar" at the end of this file.
- Supabase project `vdtfjxyktzbuyyvwbufl` is on the free plan and pauses after ~1 week of inactivity; `.github/workflows/supabase-keepalive.yml` pings it every 3 days. If requests still fail, ask the owner to resume it in the dashboard.
- Claude chats in the owner's app (claude.ai/chat links) cannot be read from a Code session; ask the owner to paste the relevant part or share a Claude Docs link instead.

Older open items (from 5 Dec 2026, not re-checked since — verify before working on them): EN/DE/RU translations of the efsaneler and ünlü kişiler in the app; ~40 missing ünlü portraits; static Dönem Penceresi texts (7 dönem × 4 dil) and rate limits in the `tur-planlayici` / `generate-period-portrait` Edge Functions (their code is not in this repo). The owner also mentioned the "Stoa yönetim merkezi" from the Stoikos project (separate repo `stoikos-app`; add it with `add_repo` to read it).

## Nasıl kullanılır bölümü (10 Aralık 2026)

Ana sayfada mevsim/araç kartlarından sonra `#nasil`: dört araç sekmesi (müze kartı, rota, gezi planı+konum, çevrimdışı), her birine kısa film `assets/film/nasil/0N-*.mp4` (+ .jpg poster; 1280p, ~550 KB, sessiz otomatik oynar, "Ses" düğmesi, bitince sıradakine geçer). Mantık `assets/nasil.js`, metinler `anasayfa.js` i18n `hw_*` (5 dil; anasayfa.js dil değişince `ag-lang` olayı yayar, `window.agT`). Filmlerin kaynağı /home/claude/ag-nasil-kullanilir (Animation Studio; score.js/song.js/film.js, 76 sn tam film). 5 dil (12 Aralık 2026): ekran yazıları `i18n.js`'te, dil `lang.js` (`globalThis.LANG`); dosyalar `assets/film/nasil/<klip>-<tr|en|de|ru|ja>.mp4/.jpg`, nasil.js dile göre seçer (diğer dillerde en). Üretim: /home/claude/nasil-render.sh (5 dil sırayla, dil başına ~4 dk) + /home/claude/nasil-cut.sh <dil> <klasör> (bölümleri 17,9/35,4/52,9/70,4 sn'de keser, music.wav ile). Kiril yazı tipleri Cormorant + Manrope (fontsource), Japonca Noto CJK JP. Renkler bronz palete çevrildi. `hw_note` artık boş. Tasarım tuvali: https://claude.ai/artifact/CXr63DhakMfYH4mt59Eeg7

## Kapadokya filmi (11 Aralık 2026)

Ana sayfa filmler bölümünde 03 olarak yayında: `assets/film/kapadokya-<tr|en|de|ru|ja>.mp4` + `kapadokya-poster.jpg`, i18n `film_*_kap`, `film_label_next` artık "· 04" (Magnesia). Yan sütundaki film kartları artık `renderFilmAlts()` ile FILMS'ten üretiliyor (yeni film = FILMS'e bir satır + i18n anahtarları). Kaynak /home/claude/kapadokya: `video_kartli.mp4` (59,85 sn; klip 6'nın ilk 2,6 sn'si film çerçevesi yüzünden kesildi, klip 2 hafif büyütüldü), müzik `muzik-a.mp3`, sesler `ses/` (ElevenLabs Multilingual v2; TR Şükrü Terzi, EN Daniel - Steady Broadcaster, DE David, RU Artem Lebedev, JA Ryuzen — JA'da `<break>` işlenmediği için `jaseg.py` ile cümle uzunluğuna göre bölündü, %10 hızlandırıldı), karışım `mix.py`. Sesler kulakla değil ölçümle kontrol edildi.

## Rehber modeli: komisyonsuz iletişim (10 Aralık 2026)

Sahibinin kararı: lansmanda platform ücret ve komisyon ALMAZ, ödemeye aracılık etmez; yalnızca ziyaretçiyi ruhsatlı rehberle buluşturur (komisyonlu model ancak avukat/TUREB görüşünden sonra). Uygulamada "Rezervasyon" → "İletişim" sekmesi, "Bu Rehberle İletişime Geç", bilgilerin yalnız seçilen rehberle paylaşılacağını söyleyen bilgi cümlesi (13 Aralık'a kadar KVKK onay kutusuydu) ve "ücret almaz" notu; komisyon kaydı kodu kaldırıldı. Tablo adı geriye uyum için hâlâ `rezervasyonlar`; `durum` değerleri aynı (`onaylandi` = panelde "rehbere iletildi", değerlendirme doğrulaması buna bağlı). Admin panelinde "İletişim Talepleri": "Rehbere ilet" rehbere (ziyaretçi bilgileriyle) ve ziyaretçiye (talep numarasıyla) e-posta atar; komisyon sayfası ve kartları gizli (silinmedi). E-posta (12 Aralık 2026): `anatoliaguides.com` Resend'de doğrulandı (bölge İrlanda eu-west-1; Natro DNS'inde `resend._domainkey` TXT, `rsend` ve `send` CNAME → *.forge.rmta.net, `_dmarc` TXT `v=DMARC1; p=none;`), `mail-gonder` artık `Anatolia Guides <info@anatoliaguides.com>` adresinden gönderiyor ve panelden yayınlandı (Verify JWT kapalı, yetki kodda). Sitedeki metinler de bu modele göre (12 Aralık): "ayırt/book/rezervasyon" yerine "doğrudan iletişim" (ana sayfa `gd_desc`, `gd_3_d`; derle.py `guideText`, `guideSoonText`; rehber-ol `c1s`), rehber bölümünde düğmelerin altında `gd_fee` notu: "Başvuru ve listelenme ücretsizdir. Ziyaretçiyle rehber doğrudan anlaşır; ödemeye aracılık etmeyiz." (bilerek "komisyon almayız" denmedi; komisyona geçilirse bu not güncellenmeli). Rehber hizmet seçenekleri (13 Aralık 2026): 6326 s. Kanun m. 4/6 rehberin tur, paket tur, ulaşım ve konaklama vermesini yasaklıyor (acentacılık); m. 6/4–5 yazılı sözleşme ve taban ücret zorunlu. Bu yüzden rehber-ol ve uygulama formundan "Kendi aracıyla tur" ve "Otel / havalimanı karşılama" kaldırıldı, "Çok günlü turlar" → "Çok günlü rehberlik", "Kişiye özel rota planlama" → "Kişiye özel gezi programı", "Müze bileti ve kart organizasyonu" → "Müze kartı ve bilet konusunda bilgilendirme"; ücret alanında taban ücret notu, onay e-postasında (TR+EN) yazılı sözleşme/taban ücret/acentacılık hatırlatması var. Yeni hizmet seçeneği eklerken transfer, konaklama, araç, paket tur, bilet satışı EKLEME. Rehber ve yorum modallarının z-index'i alt menünün (200) üstüne alındı (gönder düğmesi alt menünün altında kalıyordu).


## Ziyaretçilerden: ziyaretçi fotoğrafları (11 Aralık 2026)

Yer sayfalarında `#visitors` bölümü (şablonda `#visit`'in üstünde), mantık `assets/ziyaretci.js`, metinler `derle.py` `ZF_UI` (5 dil). Ziyaretçi ad, isteğe bağlı şehir/not ve fotoğraf gönderir; fotoğraf tarayıcıda 2400 px'e küçültülüp Cloudinary'ye (`anadolu_kullanici` ön ayarı, `kullanici_fotolar`) yüklenir, `kullanici_fotograflar`'a `onaylandi:false, izin_onay:true` yazılır; izin kutusu zorunlu. Yalnız onaylılar görünür (öne çıkan → beğeni → tarih sırası, 24 adet), kalp beğenisi `foto_begen` RPC'si, tarayıcıda `ag_begeni`. Gerekli SQL: `supabase/ziyaretci_fotolari.sql` (sütunlar sehir/aciklama/izin_onay/begeni/one_cikan, insert politikası, RPC, saatte 10 gönderi sınırı) — sahibi çalıştırmadan gönderim politikası eski kalır ve beğeni görünmez (bölüm yine de onaylı fotoları gösterir). Admin panelinde Kullanıcı Fotoğrafları kartları şehir/not/beğeni/izin gösterir, onaylılarda "⭐ Öne çıkar". Uygulamadaki (`uygulama.html`) foto formuna da izin kutusu eklendi. Kaldırma talepleri için `info@anatoliaguides.com` yazıyor — o adres kurulmalı.

## Zaman Yolculuğu: atlas simülasyonu (11 Aralık 2026)

Ana sayfa atlasında 5. düğme "✦ Zaman Yolculuğu" (`data-atlas-btn="zaman"`, i18n `atlas_time`). Basınca harita karanlık görünüme geçer (CSS `#atlas-map.zaman-acik` döşemeleri tersine çevirir), yer işaretleri gizlenir ve 22 olay oynar: medeniyet ışık olarak doğar (`nokta`), göçler iz bırakarak ilerler (`goc`, Catmull-Rom eğri), ticaret/kültür etkileri akan ışıklarla (`etki`), çöküşte ışık söner (`son`, `son:[olay indeksleri]`). Veri `assets/zaman-veri.js` (`window.AG_ZAMAN`: renkler, 5 dilde arayüz ve olay metinleri, `slug` → "Rehberi oku" bağlantısı), motor `assets/zaman.js` (haritanın üstünde canvas; `window.agAtlas()` anasayfa.js'ten haritayı verir; diğer bölge düğmeleri `agZaman.kapat()` çağırır). Masaüstünde açıklama kartı haritanın sol altında, mobilde haritanın altında. Tarihler yaklaşık, gösterim basitleştirilmiş (sayfada notu var). Kaynak denetimi (11 Aralık 2026): 22 olay UNESCO, Britannica, World History Encyclopedia, The Met, Livius, PNAS ile karşılaştırıldı; her olayda `kaynak: [ad, url]` kartta gösterilir, antik geleneğe dayanan tartışmalı olaylarda (Hattiler/Alacahöyük, Frig göçü, İyon göçü) `tartisma: true` kartta uyarı yazdırır. Düzeltilenler: Kral Yolu Dareios dönemi (Kyros değil), Selçuklu önce İznik sonra Konya, Kadeş antlaşması "günümüze ulaşan en eski", Galatlar Bitinya kralının daveti, Roma Asya eyaleti (merkez önce Bergama, sonra Efes), 1299 "geleneksel tarih". Zaman Yolculuğu ya da Anadolu'nun Mirası açıkken harita ≥640 px ekranlarda %50 büyür (460 → 690 px, ekran yüksekliğine göre sınırlı; index.html `#atlas-map.zaman-acik`, zaman.js `ac`/`kapat` içinde `invalidateSize`); bölge düğmeleri kapatınca eski boya döner. Telefonda değişmez (açıklama kartı zaten haritanın altında). Yeni olay eklerken kaynak da ekle. Yeni olay = `olaylar` dizisine kronolojik sırada bir nesne (5 dil); `son` indeksleri kayarsa güncelle. Tailwind sınıfları için `yerler/anasayfa.tailwind.config.js` içeriğinde zaman.js var; değişince anasayfa.css'i yeniden derle.

## Eksik medeniyetler: 10 yeni yer (11 Aralık 2026)

Uygulamaya ids 122–131 eklendi (toplam 128 yer, 122 hazır sayfa, 5 dilde): arslantepe, karkamis, karatepe-aslantas, cayonu, asikli-hoyuk, midas-sehri, selimiye-camii-ve-kulliyesi, birgi, osk-vank-manastiri, deyrulzafaran-manastiri. Arayüzdeki "118" metinleri (index.html, anasayfa.js, muzekart, kayitli, admin) 128 yapıldı; `#index-118` çapası bilerek değişmedi. Uygulamada `ucret:null` artık "—" gösterir (Çayönü, Deyrulzafaran: ücret doğrulanamadı); `ucret:0` hâlâ "₺0" (ücretsiz ya da bilinmeyen eski kayıtlar karışık). Koordinat düzeltmeleri: Karkamış, Karatepe, Midas Şehri (~15 km kayıktı), Öşk Vank (~13 km), Birgi (~200 m). Walk yok: karkamis (askerî sınır bölgesi), cayonu (ziyarete açık mı belirsiz), osk-vank-manastiri (tek yapı, iç kapalı, çökme riski), deyrulzafaran-manastiri (yalnız rehberli tur). Zayıf fotoğraf: Çayönü (2), Aşıklı Höyük (kapak 800 px), Karkamış (kapak 1910 tarihli), Deyrulzafaran (3). Belirsizlikler her JSON'un `notlar` alanında (tarife 3 €/5 € çelişkisi, Karatepe saatleri, Karkamış erişimi, Arslantepe Ağustos 2026'da yeniden açıldı). Zaman Yolculuğu'na Geç Hitit, Karatepe ve Beylikler sahneleri eklendi (25 olay).

## Telefon görünümü sadeleştirme (11 Aralık 2026)

Taşma düzeltmesi (12 Aralık 2026): şablonun telefon CSS'inde `.grid > * { min-width: 0; }` var; yoksa `m-kaydir` şeridi ya da uzaklık tablosu ızgara sütununu ekrandan genişletiyordu (16 sayfada efsane/ünlüler ve ziyaret bölümü yana kayıyordu). Kökteki `404.html` GitHub Pages'in hata sayfası; `/tr/ /en/ /de/ /ru/ /ja/` kök adresleri `<dil>/index.html` ile ana sayfaya `?lang=<dil>` yönlendirir (noindex, 12 Aralık) (5 dil, `ag_lang`; yanlış yazılmış yer adresine `sites-data.js`'ten en yakın sayfayı önerir; bağlantılar kökten `/`).
Yalnız <640 px'te (masaüstü değişmedi), CSS ile: `.m-kaydir` kart ızgaralarını yana kaydırılan şeride çevirir (ana sayfa: atmosfer, mevsim, görsel seçki, rehber adımları; yer sayfaları: tarihçe, yapılar, öne çıkan, ünlü kişiler, kaynaklar, rotalar, ulaşım/ipuçları). `.m-devam.m-kapali > .m-ek` hikâyenin 3. paragrafından, efsanenin 2. paragrafından sonrasını gizler, "Devamını oku" (`readMore`) açar. Gezi planında 4'ten fazla durak varsa ilk 3'ü görünür, "Bütün durakları göster" (`wMore`) ya da "Konumumu göster" hepsini açar. Metinler `derle.py` `MOBIL_UI`. Ana sayfanın CSS'i index.html `<style>`'da, yer sayfalarınınki şablon `<head>`'inde (Tailwind derlemesi gerekmez). Sonuç: ana sayfa telefonda 26 → 11 ekran, yer sayfaları ~20–25 → ~13–17 ekran.

## Anadolu'nun Mirası: atlasın 6. düğmesi (11 Aralık 2026)

"✧ Anadolu'nun Mirası" (`data-atlas-btn="miras"`, i18n `atlas_gifts`): Anadolu'da doğan ya da Anadolu'dan dünyaya yayılan 21 buluş/eser eskiden yeniye ışık olarak yanar (Göbeklitepe anıtsal yapı, Karacadağ buğdayı, Çayönü bakırı, Çatalhöyük aynası, Kültepe tabletleri, Hititçe, Kadeş antlaşması, Lidya sikkesi, Thales, Artemis Tapınağı, Hippodamos planı, Herodotos, Mausoleion, Pergamon parşömeni [tartisma], Galenos, Ayasofya kubbesi, Divriği, Mesnevi, Piri Reis haritası, Selimiye, İstanbul'dan Avrupa'ya çiçek aşılaması). Veri `assets/miras-veri.js` (`window.AG_MIRAS`; aynı şema, kategoriler teknik/yapi/yazi/ekonomi/bilim/tip, `sure` ile olay süresi), motor ortak: `assets/zaman.js` artık `agZaman.ac('zaman'|'miras')` alır, `agZaman.aktif` hangisinin açık olduğunu verir. Her olayın kaynağı kartta; "ilk" iddiaları kaynağın ölçüsünde ("bilinen en eski", "en eskilerinden biri"). Düzeltme: döngüde `dt` negatif olabiliyordu (RAF zamanı < performance.now), pos −1'e düşüp kart hatası veriyordu; `Math.max(0, …)` eklendi.

## İstanbul filmi (11 Aralık 2026)

Ana sayfa filmler bölümünde 04: `assets/film/istanbul-<tr|en|de|ru|ja>.mp4` + `istanbul-poster.jpg`, i18n `film_*_ist`, FILMS'te `istanbul`; `film_label_next` artık "· 05" (Magnesia). Kaynak /home/claude/istanbul: 6 Gemini klibi (sıra: Haliç'ten yarımada, Ayasofya içi, Hipodrom+Sultanahmet, Yerebatan+Medusa, Topkapı çinileri, gün batımında Süleymaniye) 9,53 sn'ye kırpılıp 0,6 sn geçişle + Efes'teki marka kartı (`/home/claude/efes/kart.mp4`) → `video_kartli.mp4` (59,96 sn, `video.py`); müzik `/home/claude/efes/m2.mp3`; sesler `ses/` (ElevenLabs Multilingual v2, sesin kendi ayarlarıyla, Kapadokya'daki gibi: TR Şükrü Terzi, EN Daniel, DE David, RU Artem Lebedev, JA Ryuzen; JA `jaseg.py` ile bölündü, %15 hızlandırıldı); karışım `mix.py` (EN 1,04, DE 1,03 tempo). Ortam sesi: Gemini kliplerinin kendi sesleri (martı, dalga, güvercin kanadı, sarnıç damlası) `ortam.py` ile aynı kesimle `ortam.wav`; açılışta ilk 2 sn yalnız martılar (+9 dB), müzik 1,8 sn'de 3 sn'lik girişle başlar, anlatım 2,0 sn'de. Metin `seslendirme.md`. Sesler kulakla değil ölçümle kontrol edildi.

## Filmlerde yapay zekâ notu ve Phaselis filmi (11 Aralık 2026)

Ana sayfa filmler bölümünde sağ sütunun altında `film_ai_note` (5 dil): görüntüler yapay zekâ ile canlandırıldı, ayrıntılar gerçek yerlerden farklı olabilir. Sahibinin isteği: ziyaretçi "burası orası değil" demesin. Bu yüzden sıradaki film (05 Phaselis) yazıdan değil, gerçek fotoğraftan canlandırılacak (Gemini'de fotoğraf + "animate, keep exactly as in the photo" istemi). İstemler ve fotoğraf bağlantıları /home/claude/phaselis/canlandirma.md, seslendirme /home/claude/phaselis/seslendirme.md (5 dil). Kullanılan Commons fotoğrafları (BY-SA, atıf şart): Zamir94, Ravages, Köksalkarul (kamu malı), Dosseman ×2 — film yayına girince atıflar film açıklamasına eklenecek. Film 05 olunca `film_label_next` 06 yapılacak.

## Side filmi (12 Aralık 2026)

Ana sayfa filmler bölümünde 05: `assets/film/side-<tr|en|de|ru|ja>.mp4` + `side-poster.jpg`, i18n `film_*_side` + `film_side_credit`, FILMS'te `side`; `film_label_next` artık "· 06". Phaselis'in yeterli fotoğrafı olmadığı için Side seçildi; ilk "gerçek fotoğraftan canlandırılan" film (6 Commons fotoğrafı → Gemini image-to-video). FILMS girdisine isteğe bağlı `credit` anahtarı eklendi: varsa açıklamanın altında `#film-main-credit` satırında fotoğrafçı + lisans gösterilir (BY/BY-SA atıf şartı; yeni fotoğraftan canlandırılan filmlerde de ekle). Kaynak /home/claude/side: kaynak/u1–u6 (sıra u4 geniş Apollon, u5 surlar, u6 tiyatro, u3 anıtsal çeşme, u2 harabe+tiyatro, u1 gün batımında Apollon), `video.py`, `ortam.py` (klip sesleri; u4 +4, u6 +3, u1 +2 dB), müzik /home/claude/kapadokya/muzik-b.mp3, `mix.py` (tr b 1,0; en b 1,03; de b 1,02; ru a 1,0; ja b 1,1), sesler `ses/` (İstanbul'daki sesler), metin `seslendirme.md`, `canlandirma.md`. Sesler kulakla değil ölçümle kontrol edildi (~−20,5 LUFS).

## Gizlilik sayfası ve kimlik belgesinin kaldırılması (12 Aralık 2026)

`/gizlilik/index.html`: KVKK aydınlatma metni (TR asıl, EN çeviri; DE/RU/JA'da EN). Veri sorumlusu **Okyay Adıgüzel** (sahibinin ortağı; uygulama mağazası ve banka hesapları onun adına), iletişim info@anatoliaguides.com (Google Workspace). Bağlantılar: ana sayfa alt bilgisi (`footer_privacy`), yer sayfaları alt bilgisi ve ziyaretçi foto izin kutusu (`ui.privacy`, derle.py MOBIL_UI), rehber-ol KVKK kutusu (`kvkk_link`); sitemap'te var. Yeni form ya da hizmet sağlayıcı eklenirse bu sayfayı ve tarihini güncelle. Saklama süreleri (iletişim talebi 2 yıl, reddedilen başvuru 6 ay) sahibi tarafından onaylandı (12 Aralık 2026).
E-posta Gmail API'ye geçti (13 Aralık 2026): `mail-gonder` ve `yeni-kayit-bildirim` info@anatoliaguides.com'dan Gmail API ile gönderiyor (Supabase sırları `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`; ikisi de yayında, deneme bildirimi `gmailapi.google.com` üzerinden geldi). Google Cloud: kuruluş anatoliaguides.com, proje `anatolia-mail-517609`, OAuth izin ekranı Dahili (Internal; yenileme anahtarı 7 günde düşmez), istemci "Anatolia Guides e-posta" (Web, yönlendirme OAuth Playground), kapsam yalnız `gmail.send`. İlk gizli anahtar (…1m1a) sohbette göründüğü için devre dışı bırakıldı, yenisi (…JBzE) kullanılıyor; eskisi bir süre sonra silinmeli. Kuruluşta yanlışlıkla açılan boş `anatolia-mail` projesi de silinebilir (sahibine soruldu). `RESEND_API_KEY` yalnız Gmail sırları yoksa yedek; gizlilik sayfasından Resend çıkarıldı. Resend hesabı/DNS kayıtları ayrıca kapatılabilir.
Yurt dışı aktarımı azaltma (13 Aralık 2026): Google Fonts ve unpkg (Leaflet) kaldırıldı, ikisi de siteden servis ediliyor (sw.js'te `/assets/(fonts|leaflet)/` önbellek-önce); gizlilik sayfasındaki "Dış kaynaklar" maddesi buna göre güncellendi. Kalan dış kaynaklar: Wikimedia Commons fotoğrafları, OpenStreetMap karoları, Cloudflare Web Analytics, (uygulamada) Cloudinary. Yurt dışı aktarım (KVKK m.9, 7499 s. Kanun): Supabase/Cloudinary/Google/Cloudflare yurt dışında (Resend 13 Aralık'ta bırakıldı); açık rıza düzenli aktarım için dayanak değil, Kurul standart sözleşmesi + 5 iş günü içinde bildirim gerekiyor. Sahibi avukatla yürütecek; sayfada "çalışmamız sürmektedir" yazıyor — sözleşmeler tamamlanınca güncelle.
FORMLAR GEÇİCİ KAPALI (13 Aralık 2026, sahibinin kararı; KVKK yurt dışı aktarım netleşene kadar): rehber-ol'da `BASVURU_ACIK=false` (form gizli, yerine "Başvurular çok yakında" + info@'ya mailto; `#soon`), yer sayfalarında `derle.py` `ZF_ACIK = False` (ziyaretçi fotoğrafı yükleme formu ve düğmesi üretilmez, boş galeride `ZF_SOON` yazar; onaylı fotoğraflar görünmeye devam eder). Açmak için ikisini true yap, `python3 yerler/derle.py`. Uygulamadaki (uygulama.html) formlar açık bırakıldı (uygulama yayında değil). E-posta: `mail-gonder` ve `yeni-kayit-bildirim` artık GMAIL_CLIENT_ID/SECRET/REFRESH_TOKEN varsa Gmail API (info@ Workspace) ile gönderir, yoksa Resend'e düşer; Resend 13 Aralık'ta KVKK sözleşmesini reddetti, verileri ABD'de saklıyor. KVKK standart sözleşme talepleri (13 Aralık 2026, 12:31): sahibinin onayıyla info@'dan (CC suleymaninon@gmail.com) Supabase (legal@supabase.io), Cloudinary (privacy@cloudinary.com), Resend (support@resend.com), Cloudflare (privacyquestions@cloudflare.com), Anthropic (privacy@anthropic.com) adreslerine "SS-2 imzalar mısınız" e-postası gitti; GitHub'a da aynı gün privacy@github.com adresine yazıldı (gizlilik formu "Other" için bu adresi gösteriyor). Hesapların hepsi suleymaninon@gmail.com adına (Supabase bölgesi Frankfurt); gizlilik sayfasında veri sorumlusu Okyay — bu tutarsızlığı avukat çözecek. Gelen cevaplar avukat için tabloya dökülecek; avukat görmeden sözleşme imzalanmayacak. Açık rıza kutuları kaldırıldı (13 Aralık 2026): Kurul'un 2026/347 İlke Kararı'na göre işleme başka bir hukuki sebebe (m. 5/2-c) dayanıyorsa ayrıca açık rıza istenmemeli, aydınlatmaya onay da istenmemeli. rehber-ol ve uygulama.html'deki başvuru kutusu (`kvkk`/`bKvkk`) ve uygulamadaki iletişim talebi kutusu (`rKvkk`) yerine aydınlatma metnine bağlantılı bilgi cümlesi var; `kvkk_onay` artık gönderilmiyor (sütun eski kayıtlar için duruyor). Gizlilik sayfasında hukuki sebepler yalnız m. 5/2-c (ziyaretçi fotoğrafı dahil). Ziyaretçi fotoğrafı kutusu (`zf-consent`) KVKK rızası değil, fotoğrafı kendisinin çektiği beyanı ve yayın izni; duruyor. Yeni form eklerken açık rıza kutusu KOYMA. `yeni-kayit-bildirim` e-postaları artık kişisel veri içermez (ad, ruhsat/oda no, not, yorum metni yok; yalnız yer/şehir/tarih/puan) — avukat onayı bekleniyor.
Rehber başvurusu artık kimlik ve oda belgesi İSTEMİYOR (rehber-ol ve uygulama.html): ruhsat no ya da oda üyelik no, en az biri zorunlu; `kimlik_dosya`/`oda_belge_dosya` gönderilmiyor (sütunlar ve `rehber-belgeler` kovası eski kayıtlar için duruyor, panel bunları göstermeye devam eder).
Ana sayfa alt bilgisi: `footer_about` (içerik satılık değil; "rehberlerden para almayız" bilerek yazılmadı, ileride komisyon olabilir), `footer_contact`; paylaşım görseli `assets/og-anasayfa.jpg`. Cloudflare Web Analytics (token a63f5991…) herkese açık sayfalarda `</body>` öncesi.
Yayın: `yayin` dalı kilit/noindex'siz, YAYINDA=True hazır; sahibi Noel (Demre/Aziz Nikolaos) videosu hazır olunca açılmasını istiyor. Açarken: `git checkout yayin && git rebase main && python3 yerler/derle.py`, kontrol, main'e birleştir. Noel filmi istemleri /home/claude/noel/uretim.md (4 yazıdan + 2 gerçek fotoğraftan sahne), seslendirme /home/claude/noel/seslendirme.md.

## Noel / Aziz Nikolaos filmi (12 Aralık 2026)

Ana sayfa filmler bölümünde 06: `assets/film/noel-<tr|en|de|ru|ja>.mp4` + `noel-poster.jpg`, i18n `film_*_noel` + `film_noel_credit` (Myra: Ingo Mehling CC BY-SA 3.0, kilise: Dosseman CC BY-SA 4.0), FILMS'te `noel`; `film_label_next` artık "· 07"; sıradaki film kartı (`film_2_title`/`film_2_desc`) Magnesia yerine Afrodisyas (sahibinin isteği, 12 Aralık). Kaynak /home/claude/noel: `klip/k1–k6` (k4 yerine `k4fix.mp4`: Gemini klibinde 5,6–6,45 sn arasında kese kendiliğinden havalanıp düşüyordu; o kısım çıkarıldı, 0,35 sn geçiş, klip %8,7 yavaşlatıldı; k2 yerine `k2fix.mp4`: 5,0–7,75 sn arasında ekmek sepeti keseye dönüp altın dökülüyordu, çıkarıldı, ilk kısım %25 yavaş, klip 8,53 sn; bu yüzden video.py'de klip süreleri `LS=[10.03,8.53,10.03,9.53,9.53,9.53]`, toplam yine 59,98) (Patara, genç Nikolaos, Myra mezarları, gece altın kesesi, Aziz Nikolaos Kilisesi, kırmızı pelerinli yaşlı adam), `video.py` (her dil için `kart/kart-<dil>.mp4` ile `video-<dil>.mp4`; yeni marka kartı: Hattuşa işareti + "Anatolia Guides" + dilinde yeni yıl dileği, 6,4 sn), `ortam.py`, `seg.py` (seslendirme.md'den cümle uzunluğuyla bölme), `mix.py` (tr b, en/de/ru/ja a; ja 1,1 tempo; müzik `muzik-b.mp3` ElevenLabs "Nicholas At Dusk", çıngıraklı; alternatif `muzik-a.mp3`). ~−20,5 LUFS, kulakla değil ölçümle kontrol edildi. Sosyal medya için dikey (1080×1920) TR/EN: /home/claude/noel/dikey/noel-dikey-<tr|en>.mp4 (@anatolia.guides).

## Bronz palet ve yeni logo (12 Aralık 2026)

Sahibi Hattuşa Aslanlı Kapı'nın sivri kemerinden "A" logosunu (kendi ürettirdi; renkler Bazalt #2B2722, Kalker #F3EEE4, Hitit bronzu #A8803F, Açık bronz #C9A96A) seçti; site kiremitten bronza çevrildi. Token adları DEĞİŞMEDİ (`terracotta` artık bronz): metin/düğme için koyu bronz **#87652C** (krem üzerinde 5,0:1, beyaz yazı 5,35:1 — #A8803F metin için AA'yı geçmiyor, yalnız dolgu/süs), `bronze` #A8803F, koyu zeminde vurgu `gold` #C9A96A, koyu zemin `obsidian`/`olive` #2B2722. Değişen yerler: iki Tailwind config (+ anasayfa.css, site.css yeniden derlendi), muzekart/rota/rehber-ol/gizlilik/kayitli/nokta `--terra`, anasayfa.js harita işaretleri, zaman.js, manifest ve theme-color, og-anasayfa.jpg. `uygulama.html` sonradan geçirildi (aşağıda). Koyu zemindeki düğmeler açık bronz (`bg-gold text-obsidian`, 7,5:1), menü çubuğu `.glass-nav` sıcak bazalt. Logo: `assets/logo.svg` (işaret, sahibinin SVG'si, C2PA metası silindi) ve `assets/favicon.svg` (bazalt kare + kalker işaret, iç kemersiz). İşaret satır içi SVG olarak (`stroke=currentColor`) ana sayfa üst menüsünde ve alt bilgide, yer sayfalarının üst menüsünde (eski baş harf dairesi yerine, `text-gold`) ve muzekart/rota/rehber-ol/gizlilik/kayitli `.mark` içinde. ikon-192/512, ikon-maskable-512 (işaret %58), apple-touch-icon: bazalt zemin + açık bronz işaret (Playwright ile üretildi). Yer sayfalarının eski veri-URI favicon'u kaldırıldı. Mühür ve sikke çalışmaları /home/claude/logo.
**Mobil uygulama da geçirildi (12 Aralık 2026 akşamı):** `uygulama.html`'de #B85C2A→#87652C, #E8A855/#D4A855→#C9A96A, #1A1A18→#2B2722, #FFF0E8→#F5EEDF, #8B3A1A→#6B4E22 (rgba karşılıkları dahil; YERLER `renk` değerlerine dokunulmadı). Kibele görseli her yerde `/assets/favicon.svg` (başlık, film kapağı, filigran, paylaşım tuvali); başlık 'ANATOLIA GUIDES', title/paylaşım/alt bilgi 'Anatolia Guides · anatoliaguides.com', favicon + apple-touch-icon + theme-color site ile aynı.

## Güncel yapılacaklar (12 Aralık 2026 akşamı)

**SİTE YAYINDA (12 Aralık 2026, ~22:15):** `yayin` dalı main'e alındı; ön izleme kilidi ve noindex herkese açık sayfalardan kalktı (uygulama.html, admin, nokta, kayitli kapalı kalır), sitemap açık (645 adres). Artık main doğrudan yayındır; `yayin` dalı kullanılmıyor. Google Search Console: alan adı mülkü info@anatoliaguides.com hesabında doğrulandı (Workspace üzerinden otomatik), sitemap (tam URL ile) gönderildi, 12 Aralık: Başarılı, 645 sayfa.
Sahibinin yapacakları: (`rehber_dogrulama.sql`, `ziyaretci_fotolari.sql`, `panel_roller.sql` 12 Aralık'ta çalıştırıldı ve doğrulandı; anon belge yükleme izni `rb_belge_yukle` de 12 Aralık'ta kaldırıldı, depoda yalnız `rb_belge_admin_oku` ve `rb_belge_admin_sil` var) Okyay gizlilik metnini okudu (12 Aralık); avukat (KVKK m.9 standart sözleşmeler, gizlilik metni, ortaklık sözleşmesi); eski kimlik belgesi yok (sahibi kontrol etti); X ve Instagram biyografi + site bağlantısı + X passkey.
Açılışı beklemeyenler (12 Aralık'ta biten: Resend doğrulama + gönderen adresi, .com.tr → .com Natro "Direkt" yönlendirme, GitHub Pages Enforce HTTPS açık, `mail-gonder` JWT kapalı, keep-alive yeşil): fotoğrafı az yerler için fotoğraf turu (Adada, Pompeiopolis tek fotoğraflı); Gemini/Replicate harcama sınırı (uygulama açılmadan); DE/RU/JA metinlerinin anadili konuşan birine okutulması.

## Sabah e-posta özeti (13 Aralık 2026)

Sahibinin kuralları (değiştirme):
- Posta kutusu yalnız **info@anatoliaguides.com** (Google Workspace). Gmail bağlantısı bu hesapla olmalı, kişisel hesapla değil; başka hesap görünüyorsa dur ve sahibine söyle.
- **Hiçbir e-posta onaysız gönderilmez.** Rehberlere ve ziyaretçilere cevaplar yalnız Gmail'de **taslak** olarak hazırlanır; `send_message`, `reply`, `forward` kullanılmaz. Silme, arşivleme, spam işaretleme de yapılmaz.
- Zamanlanmış görev "Sabah e-posta özeti" (trig_013aMk94991dec4VQiFBmvYs, 12 Aralık kuruldu): her gün 07:40 Europe/Istanbul çalışır, 08:00'de özet hazırdır; her seferinde yeni oturum, telefon bildirimi açık. Kuralların tamamı görevin isteminde. Görev bağlayıcısız oluşturuldu; Gmail'in görev ayarlarına (claude.ai/code/routines) eklenip eklenmediğini ilk çalışmada kontrol et.

Özetin içeriği (Türkçe, kısa):
1. Son özetten (ya da son 24 saatten) beri gelen bildirim e-postaları — `yeni-kayit-bildirim` işlevinin attıkları: yeni rehber başvurusu, iletişim talebi, ziyaretçi fotoğrafı, ören yeri yorumu, rehber yorumu. Her biri için tek satır + "panelde onay bekliyor" (admin-panel.html'deki ilgili sayfa: `#rehberler`, `#talepler`, `#fotolar`, yorumlar).
2. Cevap bekleyen ziyaretçi soruları (info@'ya yazan gerçek kişiler, otomatik bildirimler hariç), **en eskisi en üstte**, her birinde geçen süre. Talebe 48 saat içinde dönülmeli: 36 saati geçenler "48 saat dolmak üzere", 48'i geçenler "süre geçti" diye işaretlenir. Her biri için cevap taslağı hazırlanır (sorunun dilinde; rehber modeli komisyonsuz, ödemeye aracılık yok — bkz. "Rehber modeli").
3. Google uyarıları: Search Console (ve diğer Google) e-postaları varsa konu + ne yapılması gerektiği.
Hiçbir şey yoksa "Gece yeni bir şey gelmedi" de.

## Ajanlar: sosyal medya, büyüme, güncelleme (13 Aralık 2026)

Talimatlar `ajanlar/` klasöründe: `ORTAK.md` (ortak kurallar: onaysız dışarıya hiçbir şey çıkmaz, sade Türkçe, uydurma yok), `SOSYAL.md` (hafta içi her sabah bir yer gönderisi; Picsart üzerinden Instagram @anatolia.guides ve X @anatoliaguides, ikisi de 13 Aralık'ta Picsart'a bağlı; Commons künyesi zorunlu), `BUYUME.md` (pazartesi haftalık rapor: Search Console Supermetrics `GW` üzerinden — 13 Aralık'ta Supermetrics'te GSC girişi YOK, sahibi bir kez giriş yapmalı; `ajanlar/haftalik-plan.md`'yi yazar), `GUNCELLEME.md` (çarşamba: ücret/saat/kapanış ve bozuk bağlantı denetimi; değişiklikleri `guncelleme/YYYY-MM-DD` dalında hazırlar, "yayınla" onayından sonra main'e alır). Kayıtlar: `ajanlar/sosyal-gecmis.json`, `ajanlar/guncelleme-gecmis.json`, `ajanlar/haftalik-plan.md`. Zamanlanmış görevler: "AG · Sosyal medya gönderisi", "AG · Haftalık büyüme raporu", "AG · Haftalık site güncellemesi". E-posta bu ajanlarda yok (yukarıdaki "Sabah e-posta özeti" ve sahibinin Claude Duet'i).


## Bekleyen: Akurgal kitabından yararlanma (13 Aralık 2026)

Sahibi Ekrem Akurgal'ın *Anadolu Kültür Tarihi* (TÜBİTAK 1998) PDF'sini yükledi; inceleme ve öneriler /home/claude/akurgal/NOTLAR.md (OCR metni aynı klasörde). Sahibi "şimdilik bekle, sonra konuşuruz" dedi: hiçbir şey uygulanmadı. Öneriler: (1) ~20 yer sayfasına kaynak olarak ekleme ve eksik tamamlama, (2) Zaman Yolculuğu'na Hurri/Mitanni, Karia, Likya sahneleri, (3) İngilizce sosyal medya hikâyeleri, (4) yeni yer adayları (Zincirli, Eflatunpınar, Fasıllar, Bayraklı, Limyra, Beycesultan, Hacılar, Kaman-Kalehöyük). Kitap telifli: metin/fotoğraf kopyalanmaz, OCR metni repoya konmaz; 1998 tarihli, güncel kaynakla çapraz kontrol şart.
