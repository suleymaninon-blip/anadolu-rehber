# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

> **Pre-launch:** `index.html` is a temporary "Coming soon" page for anatoliaguides.com (custom domain via `CNAME`). The mobile app lives at `uygulama.html` until launch; at launch move it back to `index.html`.

**Anadolu Rehberi** (brand: **Anatolia Guides**, anatoliaguides.com) is a Turkish historical-site travel guide delivered as standalone HTML files with no build toolchain. Open any file directly in a browser; there is no compile step, no `npm install`, and no dev server.

On `main`:

- `index.html` — temporary "Coming soon" page (4 languages, Kaunos photo). `?degerlendirme=` links are forwarded to `uygulama.html`.
- `uygulama.html` — mobile-first user app (~6 600 lines, `noindex`). Simulates a 430 px phone viewport on desktop. All data (`YERLER` etc.) is inline here.
- `admin-panel.html` — desktop admin dashboard (~1 400 lines). Login via Supabase Auth (email + password).
- `robots.txt` blocks `/uygulama.html`, `/admin-panel.html` and `/web.html`.

On branch `claude/web-sitesi` (not merged yet):

- `web.html` — desktop website with hash routes (`#/`, `#/yerler`, `#/yer/:id`, `#/rehberler`, `#/tur-planla`, `#/hakkimizda`, `#/rehber-ol`, `#/iletisim`), its own 4-language `T` dictionary, `ILETISIM` config (still empty). Screens < 760 px redirect to the mobile app.
- `veri.js` — shared data (YERLER, translations, GALERI_MAP, KOORDINATLAR, LEZZETLER, EFSANELER, UNLULER, UNLULER_DETAY, DONEM_META) used by both the app and `web.html`.
- That branch's `index.html` is the mobile app with a desktop redirect (≥ 1024 px, no query string) to `web.html`. Git does not detect the `index.html` → `uygulama.html` rename on main, so merging needs manual care.

In the sections below, "the app" means `uygulama.html` on main (or `index.html` once launched).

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
| **Leaflet.js** (`unpkg.com/leaflet@1.9.4`) | Interactive map | loaded via CDN `<script>` |
| **Resend** | Transactional email (reservation confirmations) | used only in `admin-panel.html` → `mailGonder()` |
| **Google Fonts** | `Cinzel` (headings) + `Crimson Pro` (body) | loaded via CDN `<link>` |

Supabase Edge Function `tur-planlayici` generates AI tour plans and is called by `turPlaniOlustur()` in `index.html`.

### Supabase tables (accessed via REST)

`yorumlar`, `kullanici_fotograflar`, `rehberler`, `rezervasyonlar`, `komisyonlar`, `rehber_yorumlar`

CRUD wrappers in `admin-panel.html`: `sb()` (GET), `sbPatch()` (PATCH), `sbDelete()` (DELETE).

Row Level Security is defined in `supabase/guvenlik_1_hazirlik.sql` and `supabase/guvenlik_2_kilitleme.sql`. The public site (anon key) can only read approved rows and non-personal columns; `rehberler.email/telefon/sertifika`, `rezervasyonlar` and `komisyonlar` are admin-only. The public site therefore must request explicit columns from `rehberler` and uses the RPCs `rezervasyon_dogrula` and `degerlendirme_bul` instead of reading `rezervasyonlar`.

### Admin panel

- Login uses Supabase Auth (`/auth/v1/token`); the session lives in `sessionStorage` and every REST call sends the admin's access token via `authHeaders()`. Only emails listed in the `admin_kullanicilar` table count as admin (`is_admin()`).
- E-mail is sent through the `mail-gonder` Edge Function (`supabase/functions/mail-gonder`); the Resend key is the `RESEND_API_KEY` Supabase secret. Never put secrets in the HTML files — the repo is public.
- Pages: Dashboard, Rehber Başvuruları, Kullanıcı Fotoğrafları, Rezervasyonlar, Komisyon Yönetimi, Yorum Yönetimi.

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

## Durum ve yapılacaklar (5 Aralık 2026)

The project owner writes in Turkish; answer in Turkish. They are not a developer: give step-by-step panel instructions, and never ask them to paste passwords or API keys into chat (secrets go only into Supabase/Resend panels).

### Yayın durumu
- anatoliaguides.com (+ .com.tr bought) on GitHub Pages via `CNAME`; DNS at Natro: 4 A records 185.199.108–111.153 and `www` CNAME → `suleymaninon-blip.github.io`.
- Site is intentionally offline behind the "Yakında" page until everything is ready.
- Supabase project `vdtfjxyktzbuyyvwbufl` is on the free plan and **pauses after ~1 week of inactivity**; a GitHub Actions keep-alive pings it every 3 days. If requests still fail, ask the owner to resume it in the dashboard.

### Tamamlananlar
- Security: both `supabase/guvenlik_*.sql` files have been run; RLS verified from outside (personal guide data, reservations and commissions are closed to anon). Admin panel uses Supabase Auth; `mail-gonder` Edge Function deployed (returns 401 without login); Resend key and old admin password removed from HTML.
- Content: 118 sites; 4-language descriptions and coordinates 118/118; galleries 113/118 (checked photo by photo); efsaneler 118 (TR only); ünlü kişiler 100 people on 85 sites (TR only, 40 without portrait); audio guide only Efes.
- Dönem Penceresi (Pollinations images, no auto-open) works.

### Kalan işler
1. EN/DE/RU translations of the 118 efsaneler and 100 ünlü kişiler.
2. Gallery photos for: İstanbul Tarihi Yarımadası, Daskyleion, Diyarbakır Surları, Pompeiopolis, Arsameia (their Cloudinary files were missing or wrong). Minor: Bergama photos 1 and 2 are identical; Teos photo 3 looks like the Pergamon theatre; an Asklepion photo shows the acropolis theatre; Doğubayazıt photos show the mountain.
3. 40 missing portraits for ünlü kişiler.
4. Cost protection: spending limits on Gemini and Replicate; make Dönem Penceresi texts static (7 dönem × 4 dil); rate limits in the `tur-planlayici` and `generate-period-portrait` Edge Functions (their code is not in this repo).
5. Supabase pausing: `.github/workflows/supabase-keepalive.yml` pings the DB every 3 days — check in GitHub → Actions that it runs green.
6. Website: contact info (`ILETISIM`), guide photos and bios, final brand name decision.
7. Redirect anatoliaguides.com.tr → .com (Natro URL forwarding, 301) once the domain is active.
8. Check that "Verify JWT with legacy secret" is OFF on `mail-gonder`, and that "Enforce HTTPS" is on in GitHub Pages.
9. At launch: merge `claude/web-sitesi` into main, move `uygulama.html` back to `index.html` (keep the `?degerlendirme=` handling), remove the Yakında page and the `noindex`/`robots.txt` blocks.

### Anadolu Yönetim Merkezi (5 Aralık 2026)
Desktop "management centre" app, adapted from Stoikos' Stoa Yönetim Merkezi (`stoikos-app/docs/yonetim/stoa-yonetim.html`). Artifact https://claude.ai/artifact/PqaVGps5goDTfvxcsa7g6v (slug `b8f1638c-7650-48cd-a0e3-4477efefbc53`); source `docs/yonetim/anadolu-yonetim.html` (keep the artifact and this file in sync).
- Flow: Süleyman → Genel Müdür splits the task → 1-4 agents report → Genel Müdür checks (max 1 rework round, 2 in "Dikkatli") and writes one summary → Süleyman approves / asks for a fix / rejects.
- 8 agents (internal ids kept from Stoa for the building layout): `dev` Geliştirme, `qa` Kalite & Test, `sup` Rehber & Rezervasyon, `mkt` Pazarlama & Sosyal Medya, `ads` Maliyet & Bütçe, `cnt` Tarih & İçerik (incl. galleries), `grw` Çeviri, `cmp` Rakip & Görünürlük. Web-reading agents: cmp, sup, mkt, cnt (Claude app browser, Mac only).
- **Ören Müdürü** (`oren`, reports to Genel Müdür) leads 10 site agents `o1`–`o10`; the 118 sites are split geographically (o1 Marmara & Troas 12, o2 İzmir Kıyıları 12, o3 Lidya & Menderes 12, o4 Karya 11, o5 Likya 10, o6 Pamfilya & Pisidya 12, o7 Kilikya & Kapadokya 12, o8 Orta Anadolu & Batı Karadeniz 12, o9 Güneydoğu 12, o10 Doğu Anadolu & Doğu Karadeniz 13). Flow: GM gives site-checking work to `oren` → Ören Müdürü picks the relevant site agents (all 10 for "all sites") → they run 3 at a time → Ören Müdürü merges one report into `reports.oren`; sub-reports live in the task's `oren: {assign, reports}`. Each site agent gets its sites' stored data (dates, ücret, saat, açıklama) from the inline `var OREN=` line. When `YERLER` changes, regenerate it with `node docs/yonetim/oren-dagilim.js <out>` and replace that line. New sites must be added to a group in that script.
- Agents never spend money or send email/posts. Approved code tasks: the code task text is copied to the clipboard and pasted into a new Claude Code session with `anadolu-rehber` selected; Süleyman merges the PR.
- "Bulutta" tasks fire the scheduled task **"Anadolu Yönetim · bulut görevi"** (`trig_012xFv6n2q4Ew4R7U5xtGgZj`, no schedule, new session per firing, push notification); the task text arrives as the second message and the session writes its report back with ArtifactData to `tasks/<id>`.
- Capabilities: db (owner writes), desktop, sample, user, mcp (Claude Code Remote: fire_trigger, list_triggers; host:claude_browser: navigate, get_page_text).
