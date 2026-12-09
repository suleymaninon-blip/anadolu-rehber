// Anatolia Guides ana sayfa mantığı. Veri: /sites-data.js (node yerler/anasayfa.js ile üretilir).
(function () {
  const SITES = window.ANATOLIA_SITES_DATA || [];
  const READY = SITES.filter(s => s.ready).length;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  const qs = new URLSearchParams(location.search);
  let currentLang = qs.get('lang') === 'tr' || qs.get('lang') === 'en' ? qs.get('lang')
    : (store.get('ag_lang', null) || ((navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'en'));
  let currentView = 'visual';
  let activeAtmosphere = null;
  let activeEra = null;
  let savedSlugs = store.get('ag_saved_slugs', []);
  let map, markersLayer;

  const i18n = {
    en: {
      nav_films: 'Films', nav_timeline: 'Timeline', nav_atlas: 'Atlas', nav_index: 'Index 118', nav_guides: 'Guides',
      gd_kicker: 'GUIDE NETWORK · MOBILE APP', gd_title: 'Our Guide Network Is Opening',
      gd_desc: 'Booking certified local guides through Anatolia Guides is coming soon. We are now inviting our first licensed guides — if you guide in Anatolia, apply today. Meanwhile, carry all 118 sites in your pocket with the app: map, legends, famous people and nearby sites.',
      gd_btn_guide: 'Apply as a Guide', gd_btn_app: 'Open the App',
      gd_1_t: 'Apply', gd_1_d: 'Fill in a short form with your licence, regions, languages and experience.',
      gd_2_t: 'Get approved', gd_2_d: 'We review your application and publish your profile.',
      gd_3_t: 'Meet travellers', gd_3_d: 'Visitors find and book you from the site pages and the app.',
      hero_kicker: 'TWELVE MILLENNIA · 118 ARCHAEOLOGICAL SITES · 7 REGIONS',
      hero_title_1: 'Independent Field Guides to the', hero_title_2: 'Civilizations of Anatolia.',
      hero_sub: 'Researched, curated and published independently for curious travellers — no ads, no sponsored listings.',
      hero_btn: 'Explore', atm_kicker: 'DISCOVER BY ATMOSPHERE', atm_title: 'How Do You Wish to Walk Anatolia?',
      reset_all: 'View All 118 Sites →', atm_1: 'Quiet & Uncrowded', atm_2: 'Where Stone Meets Sea',
      atm_3: 'Monumental Theatres', atm_4: 'Dawn of Humanity', atm_5: 'UNESCO World Heritage',
      atm_ex_1: 'Priene, Sagalassos, Arykanda, Labranda', atm_ex_2: 'Knidos, Assos, Patara, Phaselis',
      atm_ex_3: 'Aspendos, Miletus, Termessos, Kibyra', atm_ex_4: 'Göbeklitepe, Karahantepe, Çatalhöyük',
      atm_ex_5: 'Ephesus, Aphrodisias, Hattusa, Ani',
      tl_kicker: '12,000 YEARS OF CONTINUITY', tl_title: 'Civilizations Timeline',
      tl_d1: '9600 – 5500 BCE', tl_l1: 'Neolithic & Taş Tepeler', tl_d2: '1650 – 1180 BCE', tl_l2: 'Hittite Empire',
      tl_d3: '1200 – 546 BCE', tl_l3: 'Phrygian & Lydian', tl_d4: '1000 – 334 BCE', tl_l4: 'Ionian, Carian & Lycian',
      tl_d5: '334 – 133 BCE', tl_l5: 'Hellenistic Kingdoms', tl_d6: '133 BCE – 395 CE', tl_l6: 'Roman Asia',
      tl_d7: '395 – 1453 CE', tl_l7: 'Byzantine & Medieval',
      films_kicker: 'VISUAL CHRONICLES · FIELD FILMS', films_title: 'Short Films from the Ancient World',
      films_sub: "One-minute cinematic essays bringing Homer's epics, forgotten sanctuaries and architectural masterpieces to life.",
      film_label_1: '01 · 01:03 MIN', film_1_place: 'ANATOLIA · 10 SITES', film_label_2: 'COMING NEXT · 02', film_label_3: 'COMING NEXT · 03',
      film_troy_title: 'Anatolia: A Story Twelve Thousand Years Long',
      film_troy_desc: 'From Göbekli Tepe to Ani — ten sites, one journey across the civilizations of Anatolia.',
      film_2_title: 'Hermogenes & The Marble of Magnesia', film_2_desc: 'The architectural revolution of the pseudodipteral temple in the Meander Valley.',
      film_3_title: 'Taş Tepeler: Before Agriculture', film_3_desc: 'Göbeklitepe and Karahantepe under the first light of Upper Mesopotamia.',
      idx_kicker: 'THE COMPLETE DIRECTORY', idx_title: '118 Archaeological Sites',
      tab_visual: 'Visual Selection (24)', tab_full: 'Full Index (118)', all_regions: 'All 7 Regions',
      atlas_kicker: 'GEOGRAPHIC ATLAS', atlas_title: 'Explore by Region & Proximity',
      atlas_all: 'All Anatolia', atlas_aegean: 'Aegean', atlas_lycia: 'Lycia & Pamphylia', atlas_tas: 'Taş Tepeler',
      mag_kicker: 'GUIDE OF THE WEEK', mag_btn: 'Read the Guide', mag_title: 'Magnesia on the Maeander',
      mag_desc: 'Discover the architectural genius of Hermogenes, the sacred precinct of Artemis Leucophryene and one of the largest marble stadiums of antiquity.',
      mag_v1: '400 BCE', mag_s1: 'Refounded', mag_v2: '~30,000', mag_s2: 'Stadium Seats', mag_s3: 'From Ephesus',
      sea_kicker: 'SEASONAL CURATION', sea_title: 'When to Walk Anatolia',
      sea_1_k: 'SPRING · APR–MAY', sea_1_t: 'Meander Valley in Bloom', sea_1_d: 'Wildflowers carpet Magnesia, Priene and Aphrodisias under soft morning light.',
      sea_2_k: 'SUMMER · JUN–AUG', sea_2_t: 'Highland Sanctuaries', sea_2_d: 'Escape the coastal heat in the highlands of Sagalassos and Ani, or in the cool valleys around Sumela.',
      sea_3_k: 'AUTUMN · SEP–NOV', sea_3_t: 'Taş Tepeler & Lycia', sea_3_d: 'Mild temperatures for Göbeklitepe, Mount Nemrut and quiet Lycian coastal walks.',
      sea_4_k: 'WINTER · DEC–MAR', sea_4_t: 'Solitude Among Marble', sea_4_d: 'Walk Ephesus, Pergamon and Side in crisp winter light without crowds.',
      ed_1: 'Source-Based', ed_1_d: 'Every guide draws on excavation reports, academic publications and official sources, listed at the end of each page.',
      ed_2: 'No Ads', ed_2_d: 'No banners and no sponsored listings — the focus is on the sites themselves.',
      ed_3: 'Up-to-date Visitor Info', ed_3_d: 'Opening hours and admission fees are checked against official Ministry sources; where they conflict, we say so.',
      news_quote: '“Twice a month: one ancient city, one architectural detail, one enduring story.”', news_soon: 'The newsletter is coming soon.',
      footer_tagline: 'Independent Field Guides to the Civilizations of Anatolia',
      footer_desc: 'Anatolia Guides is an independent cultural guide to 118 archaeological sites across Türkiye.',
      footer_copy: '© 2026 Anatolia Guides · Independent Cultural Publication', footer_count: '118 Archaeological Sites · 7 Regions of Anatolia',
      saved_title: 'Field Notes & Saved', saved_sub: 'Your personal reading & exploration list', credits: 'Photo credits',
      search_hero: 'Search 118 sites: Ephesus, Magnesia, Göbeklitepe, Sagalassos…', search_idx: 'Filter by site name, city, era or region…',
      sites: 'sites', read: 'Read Guide →', soon: 'Guide in preparation', soon_short: 'Soon',
      no_saved: 'No saved sites yet. Click ☆ on any site to add it.', unesco: 'UNESCO',
      filter: { quiet: 'Quiet & Uncrowded', coastal: 'Where Stone Meets Sea', theatres: 'Monumental Theatres', neolithic: 'Dawn of Humanity', unesco: 'UNESCO World Heritage' },
      ready_note: n => `${n} of 118 guides published — more are added every week.`,
    },
    tr: {
      nav_films: 'Filmler', nav_timeline: 'Zaman Çizelgesi', nav_atlas: 'Atlas', nav_index: 'Dizin 118', nav_guides: 'Rehberler',
      gd_kicker: 'REHBER AĞI · MOBİL UYGULAMA', gd_title: 'Rehber Ağımız Kuruluyor',
      gd_desc: 'Sertifikalı yerel rehberleri Anatolia Guides üzerinden ayırtmak çok yakında mümkün olacak. İlk lisanslı rehberlerimizi arıyoruz — Anadolu’da rehberlik yapıyorsanız hemen başvurun. Bu arada 118 ören yerini uygulamayla cebinizde taşıyabilirsiniz: harita, efsaneler, ünlü kişiler ve yakındaki yerler.',
      gd_btn_guide: 'Rehber Olarak Başvur', gd_btn_app: 'Uygulamayı Aç',
      gd_1_t: 'Başvurun', gd_1_d: 'Lisansınızı, bölgelerinizi, dillerinizi ve deneyiminizi kısa bir formla gönderin.',
      gd_2_t: 'Onaylanın', gd_2_d: 'Başvurunuzu inceleyip profilinizi yayına alıyoruz.',
      gd_3_t: 'Gezginlerle buluşun', gd_3_d: 'Ziyaretçiler sizi yer sayfalarından ve uygulamadan bulup ayırtır.',
      hero_kicker: 'ON İKİ BİN YIL · 118 ÖREN YERİ · 7 BÖLGE',
      hero_title_1: 'Anadolu Uygarlıkları İçin', hero_title_2: 'Bağımsız Alan Rehberleri.',
      hero_sub: 'Meraklı gezginler için araştırılmış, özenle derlenmiş ve bağımsız yayımlanan kültür rehberi — reklamsız, sponsorlu içeriksiz.',
      hero_btn: 'Keşfet', atm_kicker: 'ATMOSFERE GÖRE KEŞFET', atm_title: 'Anadolu’yu Nasıl Gezmek İstersiniz?',
      reset_all: 'Tüm 118 Ören Yerini Gör →', atm_1: 'Kalabalıktan Uzak & Sakin', atm_2: 'Denizle Buluşan Kentler',
      atm_3: 'Anıtsal Tiyatrolar', atm_4: 'İnsanlığın Şafağı', atm_5: 'UNESCO Dünya Mirası',
      atm_ex_1: 'Priene, Sagalassos, Arykanda, Labranda', atm_ex_2: 'Knidos, Assos, Patara, Phaselis',
      atm_ex_3: 'Aspendos, Milet, Termessos, Kibyra', atm_ex_4: 'Göbeklitepe, Karahantepe, Çatalhöyük',
      atm_ex_5: 'Efes, Afrodisyas, Hattuşa, Ani',
      tl_kicker: '12.000 YILLIK SÜREKLİLİK', tl_title: 'Uygarlıklar Zaman Çizelgesi',
      tl_d1: 'MÖ 9600 – 5500', tl_l1: 'Neolitik & Taş Tepeler', tl_d2: 'MÖ 1650 – 1180', tl_l2: 'Hitit İmparatorluğu',
      tl_d3: 'MÖ 1200 – 546', tl_l3: 'Frig & Lidya', tl_d4: 'MÖ 1000 – 334', tl_l4: 'İyonya, Karya & Likya',
      tl_d5: 'MÖ 334 – 133', tl_l5: 'Helenistik Krallıklar', tl_d6: 'MÖ 133 – MS 395', tl_l6: 'Roma Asya’sı',
      tl_d7: 'MS 395 – 1453', tl_l7: 'Bizans & Orta Çağ',
      films_kicker: 'GÖRSEL KRONİKLER · KISA FİLMLER', films_title: 'Antik Dünyadan Kısa Filmler',
      films_sub: 'Homeros destanlarını, unutulmuş kutsal alanları ve mimari başyapıtları canlandıran 1 dakikalık sinematik anlatılar.',
      film_label_1: '01 · 01:03 DK', film_1_place: 'ANADOLU · 10 ÖREN YERİ', film_label_2: 'SIRADAKİ · 02', film_label_3: 'SIRADAKİ · 03',
      film_troy_title: 'Anadolu: On İki Bin Yılın Hikâyesi',
      film_troy_desc: 'Göbeklitepe’den Ani’ye — on ören yeri, Anadolu medeniyetlerinde tek bir yolculuk.',
      film_2_title: 'Hermogenes & Magnesia’nın Mermeri', film_2_desc: 'Menderes Vadisi’nde psödodipteros tapınağın getirdiği mimari devrim.',
      film_3_title: 'Taş Tepeler: Tarımdan Önce', film_3_desc: 'Yukarı Mezopotamya’nın ilk ışığında Göbeklitepe ve Karahantepe.',
      idx_kicker: 'TAM DİZİN', idx_title: '118 Ören Yeri',
      tab_visual: 'Görsel Seçki (24)', tab_full: 'Tam Dizin (118)', all_regions: 'Tüm 7 Bölge',
      atlas_kicker: 'COĞRAFİ ATLAS', atlas_title: 'Bölge ve Yakınlığa Göre Keşfet',
      atlas_all: 'Tüm Anadolu', atlas_aegean: 'Ege', atlas_lycia: 'Likya & Pamfilya', atlas_tas: 'Taş Tepeler',
      mag_kicker: 'HAFTANIN REHBERİ', mag_btn: 'Rehberi Oku', mag_title: 'Menderes Magnesiası',
      mag_desc: 'Mimar Hermogenes’in dehasını, Artemis Leukophryene’nin kutsal alanını ve antik dünyanın en büyük mermer stadyumlarından birini keşfedin.',
      mag_v1: 'MÖ 400', mag_s1: 'Yeniden kuruluş', mag_v2: '~30.000', mag_s2: 'Stadyum kapasitesi', mag_s3: 'Efes’e uzaklık',
      sea_kicker: 'MEVSİMLERE GÖRE', sea_title: 'Anadolu’yu Ne Zaman Gezmeli?',
      sea_1_k: 'İLKBAHAR · NİSAN–MAYIS', sea_1_t: 'Çiçek Açan Menderes Vadisi', sea_1_d: 'Yumuşak sabah ışığında Magnesia, Priene ve Afrodisyas kır çiçekleriyle kaplanır.',
      sea_2_k: 'YAZ · HAZİRAN–AĞUSTOS', sea_2_t: 'Yaylalardaki Kutsal Alanlar', sea_2_d: 'Kıyının sıcağından Sagalassos ve Ani’nin yaylalarına ya da Sümela çevresinin serin vadilerine kaçın.',
      sea_3_k: 'SONBAHAR · EYLÜL–KASIM', sea_3_t: 'Taş Tepeler & Likya', sea_3_d: 'Göbeklitepe, Nemrut Dağı ve sakin Likya kıyı yürüyüşleri için ılık günler.',
      sea_4_k: 'KIŞ · ARALIK–MART', sea_4_t: 'Mermerin Arasında Sessizlik', sea_4_d: 'Efes, Bergama ve Side’yi kalabalıksız, berrak kış ışığında gezin.',
      ed_1: 'Kaynaklara Dayalı', ed_1_d: 'Her rehber kazı raporlarına, akademik yayınlara ve resmî kaynaklara dayanır; kaynaklar sayfanın sonunda listelenir.',
      ed_2: 'Reklamsız', ed_2_d: 'Afiş yok, sponsorlu içerik yok — odak ören yerlerinin kendisinde.',
      ed_3: 'Güncel Ziyaret Bilgisi', ed_3_d: 'Açılış saatleri ve giriş ücretleri Bakanlığın resmî kaynaklarından kontrol edilir; kaynaklar çeliştiğinde bunu belirtiriz.',
      news_quote: '“Ayda iki kez: bir antik kent, bir mimari detay, bir kadim hikâye.”', news_soon: 'Bülten çok yakında.',
      footer_tagline: 'Anadolu Uygarlıkları İçin Bağımsız Alan Rehberleri',
      footer_desc: 'Anatolia Guides, Türkiye’deki 118 ören yerini tanıtan bağımsız bir kültür rehberidir.',
      footer_copy: '© 2026 Anatolia Guides · Bağımsız Kültür Yayını', footer_count: '118 Ören Yeri · Anadolu’nun 7 Bölgesi',
      saved_title: 'Saha Notlarım & Kaydedilenler', saved_sub: 'Kişisel okuma ve keşif listeniz', credits: 'Fotoğraf künyeleri',
      search_hero: '118 ören yerinde ara: Efes, Magnesia, Göbeklitepe, Sagalassos…', search_idx: 'Ad, şehir, dönem ya da bölgeye göre süz…',
      sites: 'ören yeri', read: 'Rehberi Aç →', soon: 'Rehber hazırlanıyor', soon_short: 'Yakında',
      no_saved: 'Henüz kaydedilmiş ören yeri yok. Eklemek için ☆ işaretine tıklayın.', unesco: 'UNESCO',
      filter: { quiet: 'Kalabalıktan Uzak & Sakin', coastal: 'Denizle Buluşan Kentler', theatres: 'Anıtsal Tiyatrolar', neolithic: 'İnsanlığın Şafağı', unesco: 'UNESCO Dünya Mirası' },
      ready_note: n => `118 rehberden ${n} tanesi yayında — her hafta yenileri ekleniyor.`,
    },
  };
  const ERA_LABEL = {
    en: { Neolithic: 'Neolithic & Taş Tepeler', Hittite: 'Hittite Empire', Phrygian: 'Phrygian & Lydian', Ionian: 'Ionian, Carian & Lycian', Hellenistic: 'Hellenistic Kingdoms', Roman: 'Roman Asia', Byzantine: 'Byzantine & Medieval' },
    tr: { Neolithic: 'Neolitik & Taş Tepeler', Hittite: 'Hitit İmparatorluğu', Phrygian: 'Frig & Lidya', Ionian: 'İyonya, Karya & Likya', Hellenistic: 'Helenistik Krallıklar', Roman: 'Roma Asya’sı', Byzantine: 'Bizans & Orta Çağ' },
  };
  const t = k => i18n[currentLang][k];
  const siteUrl = s => s.ready ? (currentLang === 'tr' ? `/${s.slug}/` : `/en/${s.slug}/`) : null;
  const nameOf = s => currentLang === 'tr' ? s.name_tr : s.name_en;
  const photo = (slug, w) => { const s = SITES.find(x => x.slug === slug); return s && s.image ? s.image.replace(/([?&](?:width|w_)=?)\d+/, (m, a) => a + w).replace(/w_\d+/, 'w_' + w) : ''; };
  const norm = v => String(v || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');

  function setLanguage(lang) {
    currentLang = lang; store.set('ag_lang', lang);
    document.documentElement.lang = lang;
    const on = 'px-2.5 py-1 rounded-full bg-olive text-travertine transition', off = 'px-2.5 py-1 rounded-full transition';
    document.getElementById('btn-lang-en').className = lang === 'en' ? on : off;
    document.getElementById('btn-lang-tr').className = lang === 'tr' ? on : off;
    document.querySelectorAll('[data-i18n]').forEach(el => { const v = t(el.getAttribute('data-i18n')); if (typeof v === 'string') el.textContent = v; });
    document.getElementById('hero-search').placeholder = t('search_hero');
    document.getElementById('index-search').placeholder = t('search_idx');
    renderFeatured();
    const note = document.getElementById('ready-note'); if (note) note.textContent = t('ready_note')(READY);
    renderSites(); renderSaved(); renderMapMarkers();
    setFilmLang();
  }

  // Kısa film: dile göre seslendirme (TR/EN); tıklayınca oynar
  function setFilmLang() {
    const v = document.getElementById('film-1-video'); if (!v) return;
    const src = '/assets/film/anadolu-' + (currentLang === 'tr' ? 'tr' : 'en') + '.mp4';
    if (v.getAttribute('src') !== src) { const playing = !v.paused; v.setAttribute('src', src); if (playing) v.play(); }
  }
  (function () {
    const v = document.getElementById('film-1-video'), b = document.getElementById('film-1-play'); if (!v || !b) return;
    b.addEventListener('click', () => { b.classList.add('hidden'); v.controls = true; v.play(); });
    v.addEventListener('ended', () => { v.controls = false; v.load(); b.classList.remove('hidden'); });
  })();

  // Haftanın rehberi: fotoğrafı bol, hazır rehberler arasından her hafta (pazartesi) sıradaki
  const FEAT_POOL = SITES.filter(s => s.ready && s.photos >= 5 && s.stats_tr);
  const weekNo = Math.floor((Date.now() / 86400000 + 3) / 7); // 1 Ocak 1970 perşembe; +3 ile hafta pazartesi başlar
  const FEAT = FEAT_POOL.length ? FEAT_POOL[weekNo % FEAT_POOL.length] : SITES.find(s => s.slug === 'magnesia');
  function renderFeatured() {
    if (!FEAT) return;
    const tr = currentLang === 'tr';
    document.getElementById('feat-title').textContent = nameOf(FEAT);
    document.getElementById('feat-desc').textContent = (tr ? FEAT.intro_tr : FEAT.intro_en) || (tr ? FEAT.summary_tr : FEAT.summary_en);
    document.getElementById('feat-stats').innerHTML = ((tr ? FEAT.stats_tr : FEAT.stats_en) || []).map(x =>
      `<div><div class="font-serif-display text-2xl text-olive">${esc(x.value)}</div><div class="text-[10px] uppercase tracking-wider text-stone">${esc(x.label)}</div></div>`).join('');
    const img = document.getElementById('feat-img'); const u = photo(FEAT.slug, 1200);
    if (u && img.src !== u) img.src = u; img.alt = nameOf(FEAT);
    document.getElementById('magnesia-flagship-link').href = siteUrl(FEAT) || '#index-118';
  }

  function switchView(view) {
    currentView = view;
    const on = 'px-4 py-2 rounded-full text-xs tracking-wider uppercase bg-olive text-travertine transition';
    const off = 'px-4 py-2 rounded-full text-xs tracking-wider uppercase border border-olive/20 hover:border-olive/50 transition';
    document.getElementById('tab-visual').className = view === 'visual' ? on : off;
    document.getElementById('tab-full').className = view === 'full' ? on : off;
    renderSites();
  }
  function filterByAtmosphere(atm) { activeAtmosphere = atm; activeEra = null; switchView('full'); scrollToIndex(); }
  function filterByEra(era) { activeEra = era; activeAtmosphere = null; switchView('full'); scrollToIndex(); }
  function resetFilters() {
    activeAtmosphere = null; activeEra = null;
    document.getElementById('index-search').value = ''; document.getElementById('hero-search').value = '';
    document.getElementById('region-filter').value = 'all';
    renderSites();
  }
  function scrollToIndex() {
    const q = document.getElementById('hero-search').value.trim();
    if (q) { document.getElementById('index-search').value = q; currentView = 'full'; switchView('full'); }
    renderSites();
    document.getElementById('index-118').scrollIntoView({ behavior: 'smooth' });
  }

  function getFilteredSites() {
    const q = norm(document.getElementById('index-search').value.trim());
    const reg = document.getElementById('region-filter').value;
    return SITES.filter(s => {
      if (reg !== 'all' && s.region !== reg) return false;
      if (activeAtmosphere && !s.atmosphere.includes(activeAtmosphere)) return false;
      if (activeEra && !s.eraTags.includes(activeEra)) return false;
      if (q && !norm([s.name_en, s.name_tr, s.city, s.era_en, s.era_tr, s.region, s.region_tr].join(' ')).includes(q)) return false;
      return true;
    }).sort((a, b) => (b.ready - a.ready));
  }

  function star(s) {
    const on = savedSlugs.includes(s.slug);
    return `<button type="button" data-save="${esc(s.slug)}" aria-label="☆" class="${on ? 'text-terracotta' : 'text-stone hover:text-olive'}">${on ? '★' : '☆'}</button>`;
  }

  function renderSites() {
    const filtered = getFilteredSites();
    const badge = document.getElementById('active-filter-badge');
    if (activeAtmosphere || activeEra) {
      badge.classList.remove('hidden'); badge.classList.add('inline-flex');
      document.getElementById('active-filter-text').textContent = activeAtmosphere ? t('filter')[activeAtmosphere] : ERA_LABEL[currentLang][activeEra];
    } else { badge.classList.add('hidden'); badge.classList.remove('inline-flex'); }
    document.getElementById('results-count').textContent = `${filtered.length} ${t('sites')}`;
    const visualGrid = document.getElementById('visual-grid'), fullList = document.getElementById('full-index-list');

    if (currentView === 'visual') {
      visualGrid.classList.remove('hidden'); fullList.classList.add('hidden');
      const show = filtered.filter(s => s.featured).slice(0, 24);
      visualGrid.innerHTML = show.map(s => {
        const url = siteUrl(s), name = nameOf(s);
        return `<article class="group bg-white rounded-2xl overflow-hidden border border-olive/10 hover:shadow-lg transition flex flex-col">
          <div class="relative h-56 overflow-hidden bg-sand">
            <a href="${url}">${s.image ? `<img src="${esc(s.image)}" alt="${esc(name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />` : ''}</a>
            <span class="absolute top-3 right-3 w-8 h-8 rounded-full bg-travertine/90 backdrop-blur flex items-center justify-center text-sm">${star(s)}</span>
            <span class="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-olive/80 text-travertine text-[10px] tracking-wider uppercase">${esc(currentLang === 'tr' ? s.region_tr : s.region)}${s.unesco ? ' · UNESCO' : ''}</span>
          </div>
          <div class="p-6 flex-1 flex flex-col">
            <div class="text-[10px] tracking-[0.18em] uppercase text-bronze mb-1">${esc(currentLang === 'tr' ? s.era_tr : s.era_en)}</div>
            <a href="${url}" class="font-serif-display text-2xl text-olive group-hover:text-terracotta transition">${esc(name)}</a>
            <p class="text-xs text-stone leading-relaxed mt-2 mb-5 flex-1">${esc(currentLang === 'tr' ? s.summary_tr : s.summary_en)}</p>
            <div class="pt-3 border-t border-olive/10 flex items-center justify-between text-[11px] text-stone">
              <span>${esc(s.city)}</span>
              <a href="${url}" class="text-olive font-medium hover:text-terracotta">${t('read')}</a>
            </div>
          </div>
        </article>`;
      }).join('');
    } else {
      visualGrid.classList.add('hidden'); fullList.classList.remove('hidden');
      fullList.innerHTML = filtered.map(s => {
        const url = siteUrl(s), name = nameOf(s);
        const meta = `${esc(currentLang === 'tr' ? s.region_tr : s.region)} · ${esc(s.city)}`;
        const body = url
          ? `<a href="${url}" class="flex-1 pr-3"><span class="font-serif-display text-xl text-olive group-hover:text-terracotta transition">${esc(name)}</span><span class="block text-[10px] tracking-wider uppercase text-stone">${meta}</span></a>`
          : `<div class="flex-1 pr-3 opacity-60" title="${t('soon')}"><span class="font-serif-display text-xl text-olive">${esc(name)}</span><span class="block text-[10px] tracking-wider uppercase text-stone">${meta} · ${t('soon_short')}</span></div>`;
        return `<div class="flex items-center justify-between py-2.5 border-b border-olive/10 group">${body}<span class="text-sm px-2">${star(s)}</span></div>`;
      }).join('');
    }
  }

  function toggleSave(slug) {
    savedSlugs = savedSlugs.includes(slug) ? savedSlugs.filter(x => x !== slug) : savedSlugs.concat(slug);
    store.set('ag_saved_slugs', savedSlugs);
    renderSites(); renderSaved();
  }
  function renderSaved() {
    document.getElementById('saved-count').textContent = savedSlugs.length;
    const box = document.getElementById('saved-list');
    if (!savedSlugs.length) { box.innerHTML = `<p class="text-xs text-stone">${t('no_saved')}</p>`; return; }
    box.innerHTML = savedSlugs.map(slug => {
      const s = SITES.find(x => x.slug === slug); if (!s) return '';
      const url = siteUrl(s), name = esc(nameOf(s));
      return `<div class="flex items-center justify-between p-3.5 rounded-xl bg-white border border-olive/10">
        ${url ? `<a href="${url}" class="font-serif-display text-xl text-olive hover:text-terracotta">${name}</a>` : `<span class="font-serif-display text-xl text-olive opacity-60">${name} · ${t('soon_short')}</span>`}
        <button type="button" data-save="${esc(slug)}" class="text-xs text-stone hover:text-terracotta">✕</button></div>`;
    }).join('');
  }
  function toggleSavedDrawer(open) { document.getElementById('saved-drawer').classList.toggle('hidden', !open); }

  function initMap() {
    if (!window.L) return;
    map = L.map('atlas-map', { scrollWheelZoom: false }).setView([38.9, 34.5], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    markersLayer = L.layerGroup().addTo(map);
    renderMapMarkers();
  }
  function renderMapMarkers() {
    if (!markersLayer) return;
    markersLayer.clearLayers();
    SITES.forEach(s => {
      if (s.lat == null) return;
      const url = siteUrl(s);
      const link = url ? `<a href="${url}" style="color:#A85A3A;font-size:11px;font-weight:600">${t('read')}</a>` : `<span style="font-size:11px;color:#888">${t('soon')}</span>`;
      L.circleMarker([s.lat, s.lng], { radius: s.ready ? 6 : 4, fillColor: s.ready ? '#A85A3A' : '#8A6B42', color: '#FAF8F4', weight: 1.5, fillOpacity: s.ready ? 0.95 : 0.6 })
        .bindPopup(`<strong>${esc(nameOf(s))}</strong><br/><span style="font-size:11px;color:#666">${esc(s.city)}</span><br/>${link}`)
        .addTo(markersLayer);
    });
  }
  function focusRegion(lat, lng, zoom) { if (map) map.setView([lat, lng], zoom, { animate: true }); }

  function renderCredits() {
    const ul = document.getElementById('photo-credits'); if (!ul) return;
    ul.innerHTML = (window.ANATOLIA_PHOTO_CREDITS || []).map(c =>
      `<li>${esc(c.name)}: <a class="underline" href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.author)}</a>, <a class="underline" href="${esc(c.licenseUrl)}" target="_blank" rel="noopener">${esc(c.license)}</a>, Wikimedia Commons</li>`).join('');
  }

  // Sayfadaki sabit fotoğraflar (kapak, film, Magnesia) sitenin doğrulanmış fotoğraflarından gelir
  document.querySelectorAll('img[data-photo]').forEach(img => { const u = photo(img.dataset.photo, img.dataset.w || 1200); if (u) img.src = u; else img.remove(); });

  // Hazır rehber sayısı notu (dizin başlığının altına)
  const head = document.querySelector('#index-118 [data-i18n="idx_title"]');
  if (head) { const p = document.createElement('p'); p.id = 'ready-note'; p.className = 'text-sm text-stone mt-2'; head.after(p); }

  // Olaylar
  document.addEventListener('click', e => { const b = e.target.closest('[data-save]'); if (b) { e.preventDefault(); toggleSave(b.dataset.save); } });
  document.getElementById('index-search').addEventListener('input', () => { if (currentView !== 'full') switchView('full'); else renderSites(); });
  document.getElementById('region-filter').addEventListener('change', renderSites);
  document.getElementById('hero-search').addEventListener('keydown', e => { if (e.key === 'Enter') scrollToIndex(); });
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('main-nav');
    if (window.scrollY > 40) { nav.classList.add('glass-nav', 'text-olive'); nav.classList.remove('text-white'); }
    else { nav.classList.remove('glass-nav', 'text-olive'); nav.classList.add('text-white'); }
  });

  Object.assign(window, { setLanguage, switchView, filterByAtmosphere, filterByEra, resetFilters, scrollToIndex, toggleSavedDrawer, focusRegion });
  renderCredits();
  setLanguage(currentLang);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMap); else initMap();
})();
