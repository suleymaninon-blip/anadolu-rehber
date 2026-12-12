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
  const LANGS = ['tr', 'en', 'de', 'ru', 'ja'];
  const navLang = (navigator.language || '').toLowerCase().slice(0, 2);
  let currentLang = LANGS.includes(qs.get('lang')) ? qs.get('lang')
    : (LANGS.includes(store.get('ag_lang', null)) ? store.get('ag_lang', null) : (LANGS.includes(navLang) ? navLang : 'en'));
  let currentView = 'visual';
  let activeAtmosphere = null;
  let activeEra = null;
  let savedSlugs = store.get('ag_saved_slugs', []);
  let map, markersLayer;

  const i18n = {
    en: {
      nav_films: 'Films', nav_timeline: 'Timeline', nav_atlas: 'Atlas', nav_index: 'Index 128', nav_guides: 'Guides',
      gd_kicker: 'GUIDE NETWORK · MOBILE APP', gd_title: 'Our Guide Network Is Opening',
      gd_desc: 'Soon you will be able to contact certified local guides directly through Anatolia Guides. We are now inviting our first licensed guides — if you guide in Anatolia, apply today. Our mobile app is coming soon too: all 128 sites in your pocket, with map, legends, famous people and nearby sites.',
      gd_btn_guide: 'Apply as a Guide', gd_btn_app: 'App coming soon',
      gd_1_t: 'Apply', gd_1_d: 'Fill in a short form with your licence, regions, languages and experience.',
      gd_2_t: 'Get approved', gd_2_d: 'We review your application and publish your profile.',
      gd_3_t: 'Meet travellers', gd_3_d: 'Visitors find you on the site pages and contact you directly.', gd_fee: 'Applying and being listed is free. Visitors and guides agree directly; we do not handle payments.',
      hero_kicker: 'TWELVE MILLENNIA · 128 ARCHAEOLOGICAL SITES · 7 REGIONS',
      hero_title_1: 'Independent Field Guides to the', hero_title_2: 'Civilizations of Anatolia.',
      hero_sub: 'For travellers who plan their journeys around ancient sites. From Ephesus to Kibyra, each of the 128 sites is researched with the same care and told with its sources — no ads, no sponsors.',
      ap_kicker: 'OUR APPROACH',
      ap_1_t: 'Every site, the same depth', ap_1_d: 'Famous or little-known: history, monuments, legends, people, visitor information and sources.',
      ap_2_t: 'Made for planning', ap_2_d: 'Route planner, Museum Pass calculator and map in one place, linked to each other.',
      ap_3_t: 'Independent and sourced', ap_3_d: 'No ads, no sponsored content; every fact is sourced on its page.',
      hero_btn: 'Explore', atm_kicker: 'DISCOVER BY ATMOSPHERE', atm_title: 'How Do You Wish to Walk Anatolia?',
      reset_all: 'View All 128 Sites →', atm_1: 'Quiet & Uncrowded', atm_2: 'Where Stone Meets Sea',
      atm_3: 'Monumental Theatres', atm_4: 'Dawn of Humanity', atm_5: 'UNESCO World Heritage',
      atm_ex_1: 'Priene, Sagalassos, Arykanda, Labranda', atm_ex_2: 'Knidos, Assos, Patara, Phaselis',
      atm_ex_3: 'Aspendos, Miletus, Termessos, Kibyra', atm_ex_4: 'Göbeklitepe, Karahantepe, Çatalhöyük',
      atm_ex_5: 'Ephesus, Aphrodisias, Hattusa, Ani',
      tl_kicker: '12,000 YEARS OF CONTINUITY', tl_title: 'Civilizations Timeline',
      tl_d1: '9600 – 5500 BCE', tl_l1: 'Neolithic & Taş Tepeler', tl_d2: '1650 – 1180 BCE', tl_l2: 'Hittite Empire',
      tl_d3: '1200 – 546 BCE', tl_l3: 'Phrygian & Lydian', tl_d4: '1000 – 334 BCE', tl_l4: 'Ionian, Carian & Lycian',
      tl_d5: '334 – 133 BCE', tl_l5: 'Hellenistic Kingdoms', tl_d6: '133 BCE – 395 CE', tl_l6: 'Roman Asia',
      tl_d8: '1071 – 1308 CE', tl_l8: 'Seljuks & Beyliks',
      tl_d9: '1299 – 1922 CE', tl_l9: 'Ottoman Empire',
      tl_d7: '395 – 1453 CE', tl_l7: 'Byzantine & Medieval',
      films_kicker: 'VISUAL CHRONICLES · FIELD FILMS', films_title: 'Short Films from the Ancient World',
      films_sub: "One-minute cinematic essays bringing Homer's epics, forgotten sanctuaries and architectural masterpieces to life.",
      film_label_1: '01 · 01:03 MIN', film_1_place: 'ANATOLIA · 10 SITES', film_label_2: 'COMING NEXT · 02', film_label_3: 'COMING NEXT · 03',
      film_troy_title: 'Anatolia: A Story Twelve Thousand Years Long',
      film_troy_desc: 'From Göbekli Tepe to Ani — ten sites, one journey across the civilizations of Anatolia.',
      film_2_title: 'Aphrodisias: The City of the Goddess and Her Sculptors', film_2_desc: 'Marble quarries, a famous school of sculptors, the stadium and the Tetrapylon: Aphrodisias in one minute.',
      film_label_efes: '02 · 01:00 MIN', film_efes_place: 'EPHESUS · SELÇUK', film_label_next: 'COMING NEXT · 07', film_ai_note: '✦ The footage in these films was created with AI; details may differ from the real sites.', film_label_kap: "03 · 01:00 MIN", film_kap_place: "CAPPADOCIA · NEVŞEHİR", film_kap_title: "Cappadocia: The Story Inside the Stone", film_kap_desc: "From volcanic ash to fairy chimneys, rock-cut churches, underground cities and balloons at dawn — one minute in Cappadocia.", film_label_ist: "04 · 01:00 MIN", film_ist_place: "ISTANBUL · HISTORIC PENINSULA", film_ist_title: "Istanbul: Where Two Continents Meet", film_ist_desc: "Hagia Sophia, the Hippodrome, the Basilica Cistern, Topkapı and Süleymaniye — the historic peninsula in one minute.", film_label_side: '05 · 01:00 MIN', film_side_place: 'SIDE · ANTALYA', film_side_title: 'Side: The Pomegranate City by the Sea', film_side_desc: 'The temple of Apollo, the great theatre, the monumental fountain and the city walls — one minute on the Pamphylian coast. Animated from real photographs.', film_side_credit: 'Source photos: Saffron Blaze (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0), Nick Irvine-Fortescue (CC BY 2.0), Buzancar (CC BY-SA 4.0), Mickapr (CC BY-SA 4.0), Maksym Kozlenko (CC BY-SA 4.0) — Wikimedia Commons', film_label_noel: '06 · 01:00 MIN', film_noel_place: 'PATARA · MYRA (DEMRE)', film_noel_title: 'Saint Nicholas: Santa’s Story Began in Anatolia', film_noel_desc: 'Born in Patara, bishop of Myra: how the generous bishop of Lycia became Santa Claus. One minute on the Lycian coast for the New Year.', film_noel_credit: 'Myra and church scenes animated from photos: Ingo Mehling (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0) — Wikimedia Commons',
      film_efes_title: 'Ephesus: The Light That Never Faded',
      film_efes_desc: 'From the last column of the Artemision to the Library of Celsus at sunset — one minute in the great city of Ionia.',
      film_3_title: 'Taş Tepeler: Before Agriculture', film_3_desc: 'Göbeklitepe and Karahantepe under the first light of Upper Mesopotamia.',
      idx_kicker: 'THE COMPLETE DIRECTORY', idx_title: '128 Archaeological Sites',
      tab_visual: 'Visual Selection (24)', tab_full: 'Full Index (128)', all_regions: 'All 7 Regions',
      atlas_kicker: 'GEOGRAPHIC ATLAS', atlas_title: 'Explore by Region & Proximity',
      atlas_all: 'All Anatolia', atlas_aegean: 'Aegean', atlas_lycia: 'Lycia & Pamphylia', atlas_tas: 'Taş Tepeler', atlas_time: 'Time Journey', atlas_gifts: 'Anatolia’s Legacy',
      mag_kicker: 'GUIDE OF THE WEEK', mag_btn: 'Read the Guide', mag_title: 'Magnesia on the Maeander',
      mag_desc: 'Discover the architectural genius of Hermogenes, the sacred precinct of Artemis Leucophryene and one of the largest marble stadiums of antiquity.',
      mag_v1: '400 BCE', mag_s1: 'Refounded', mag_v2: '~30,000', mag_s2: 'Stadium Seats', mag_s3: 'From Ephesus',
      sea_kicker: 'SEASONAL CURATION', sea_title: 'When to Walk Anatolia',
      sea_1_k: 'SPRING · APR–MAY', sea_1_t: 'Meander Valley in Bloom', sea_1_d: 'Wildflowers carpet Magnesia, Priene and Aphrodisias under soft morning light.',
      sea_2_k: 'SUMMER · JUN–AUG', sea_2_t: 'Highland Sanctuaries', sea_2_d: 'Escape the coastal heat in the highlands of Sagalassos and Ani, or in the cool valleys around Sumela.',
      sea_3_k: 'AUTUMN · SEP–NOV', sea_3_t: 'Taş Tepeler & Lycia', sea_3_d: 'Mild temperatures for Göbeklitepe, Mount Nemrut and quiet Lycian coastal walks.',
      sea_4_k: 'WINTER · DEC–MAR', sea_4_t: 'Solitude Among Marble', sea_4_d: 'Walk Ephesus, Pergamon and Side in crisp winter light without crowds.',
      mp_kicker: 'PLAN YOUR TICKETS', mp_title: 'Is a Museum Pass worth it for your route?', mp_desc: 'Tick the sites you plan to visit; the calculator compares single tickets with every Museum Pass and shows the cheapest plan.', mp_btn: 'Open the Calculator', rt_kicker: 'PLAN YOUR JOURNEY', rt_title: 'Plan your route, day by day', rt_desc: 'Choose a region, a starting point and the number of days; the planner arranges the sites day by day on a map.', rt_btn: 'Open the Planner', hw_kicker: "HOW IT WORKS", hw_title: "Four tools that plan your trip, each in half a minute", hw_desc: "Short films show what each tool does on the way: tickets, route, the walk on site and reading offline.", hw_t1: "Museum card", hw_t2: "Route planner", hw_t3: "Walk plan & location", hw_t4: "Save offline", hw_d1: "Tick the sites you will visit: single tickets, regional passes and Museum Pass side by side, with your saving.", hw_d2: "Pick a region, a start, days and pace; the sites are ordered day by day on a map, right in your browser.", hw_d3: "On site, the stops are on the map in order and your location tells you which monument you are standing at.", hw_d4: "Save a site page with its photos and open it where there is no signal, even in airplane mode.", hw_o1: "Open the calculator", hw_o2: "Open the planner", hw_o3: "See the Ephesus walk", hw_o4: "See saved pages", hw_sound: "Sound", hw_note: "",
      ed_1: 'Source-Based', ed_1_d: 'Every guide draws on excavation reports, academic publications and official sources, listed at the end of each page.',
      ed_2: 'No Ads', ed_2_d: 'No banners and no sponsored listings — the focus is on the sites themselves.',
      ed_3: 'Up-to-date Visitor Info', ed_3_d: 'Opening hours and admission fees are checked against official Ministry sources; where they conflict, we say so.',
      news_quote: '“Twice a month: one ancient city, one architectural detail, one enduring story.”', news_soon: 'The newsletter is coming soon.',
      footer_tagline: 'Independent Field Guides to the Civilizations of Anatolia',
      footer_desc: 'Anatolia Guides is an independent guide for cultural travellers, covering 128 archaeological sites across Türkiye in equal depth.', footer_about: 'Every guide is written from cited sources. What we write about a site is never for sale: no payment changes our content or rankings.', footer_contact: 'Contact', footer_privacy: 'Privacy',
      footer_copy: '© 2026 Anatolia Guides · Independent Cultural Publication', footer_count: '128 Archaeological Sites · 7 Regions of Anatolia',
      saved_title: 'Field Notes & Saved', saved_sub: 'Your personal reading & exploration list', credits: 'Photo credits',
      search_hero: 'Search 128 sites: Ephesus, Magnesia, Göbeklitepe, Sagalassos…', search_idx: 'Filter by site name, city, era or region…',
      sites: 'sites', read: 'Read Guide →', soon: 'Guide in preparation', soon_short: 'Soon',
      no_saved: 'No saved sites yet. Click ☆ on any site to add it.', unesco: 'UNESCO',
      filter: { quiet: 'Quiet & Uncrowded', coastal: 'Where Stone Meets Sea', theatres: 'Monumental Theatres', neolithic: 'Dawn of Humanity', unesco: 'UNESCO World Heritage' },
      ready_note: n => `${n} of 128 guides published — more are added every week.`,
    },
    tr: {
      nav_films: 'Filmler', nav_timeline: 'Zaman Çizelgesi', nav_atlas: 'Atlas', nav_index: 'Dizin 128', nav_guides: 'Rehberler',
      gd_kicker: 'REHBER AĞI · MOBİL UYGULAMA', gd_title: 'Rehber Ağımız Kuruluyor',
      gd_desc: 'Sertifikalı yerel rehberlerle Anatolia Guides üzerinden doğrudan iletişime geçmek çok yakında mümkün olacak. İlk lisanslı rehberlerimizi arıyoruz — Anadolu’da rehberlik yapıyorsanız hemen başvurun. Mobil uygulamamız da yakında: 128 ören yeri harita, efsaneler, ünlü kişiler ve yakındaki yerlerle cebinizde.',
      gd_btn_guide: 'Rehber Olarak Başvur', gd_btn_app: 'Uygulama yakında',
      gd_1_t: 'Başvurun', gd_1_d: 'Lisansınızı, bölgelerinizi, dillerinizi ve deneyiminizi kısa bir formla gönderin.',
      gd_2_t: 'Onaylanın', gd_2_d: 'Başvurunuzu inceleyip profilinizi yayına alıyoruz.',
      gd_3_t: 'Gezginlerle buluşun', gd_3_d: 'Ziyaretçiler sizi yer sayfalarından bulup doğrudan iletişime geçer.', gd_fee: 'Başvuru ve listelenme ücretsizdir. Ziyaretçiyle rehber doğrudan anlaşır; ödemeye aracılık etmeyiz.',
      hero_kicker: 'ON İKİ BİN YIL · 128 ÖREN YERİ · 7 BÖLGE',
      hero_title_1: 'Anadolu Uygarlıkları İçin', hero_title_2: 'Bağımsız Alan Rehberleri.',
      hero_sub: 'Yolculuğunu ören yerleri etrafında kuran kültür gezginleri için. Efes’ten Kibyra’ya, 128 ören yerinin her biri aynı özenle araştırıldı ve kaynaklarıyla anlatıldı; reklamsız, sponsorsuz.',
      ap_kicker: 'YAKLAŞIMIMIZ',
      ap_1_t: 'Her yer aynı derinlikte', ap_1_d: 'Ünlüsü de az bilineni de: tarih, anıtlar, efsaneler, kişiler, ziyaret bilgisi ve kaynakça.',
      ap_2_t: 'Planlamak için yapıldı', ap_2_d: 'Rota planlayıcı, müze kartı hesabı ve harita aynı yerde, birbirine bağlı.',
      ap_3_t: 'Bağımsız ve kaynaklı', ap_3_d: 'Reklam yok, sponsorlu içerik yok; her bilginin kaynağı sayfasında.',
      hero_btn: 'Keşfet', atm_kicker: 'ATMOSFERE GÖRE KEŞFET', atm_title: 'Anadolu’yu Nasıl Gezmek İstersiniz?',
      reset_all: 'Tüm 128 Ören Yerini Gör →', atm_1: 'Kalabalıktan Uzak & Sakin', atm_2: 'Denizle Buluşan Kentler',
      atm_3: 'Anıtsal Tiyatrolar', atm_4: 'İnsanlığın Şafağı', atm_5: 'UNESCO Dünya Mirası',
      atm_ex_1: 'Priene, Sagalassos, Arykanda, Labranda', atm_ex_2: 'Knidos, Assos, Patara, Phaselis',
      atm_ex_3: 'Aspendos, Milet, Termessos, Kibyra', atm_ex_4: 'Göbeklitepe, Karahantepe, Çatalhöyük',
      atm_ex_5: 'Efes, Afrodisyas, Hattuşa, Ani',
      tl_kicker: '12.000 YILLIK SÜREKLİLİK', tl_title: 'Uygarlıklar Zaman Çizelgesi',
      tl_d1: 'MÖ 9600 – 5500', tl_l1: 'Neolitik & Taş Tepeler', tl_d2: 'MÖ 1650 – 1180', tl_l2: 'Hitit İmparatorluğu',
      tl_d3: 'MÖ 1200 – 546', tl_l3: 'Frig & Lidya', tl_d4: 'MÖ 1000 – 334', tl_l4: 'İyonya, Karya & Likya',
      tl_d5: 'MÖ 334 – 133', tl_l5: 'Helenistik Krallıklar', tl_d6: 'MÖ 133 – MS 395', tl_l6: 'Roma Asya’sı',
      tl_d8: 'MS 1071 – 1308', tl_l8: 'Selçuklu & Beylikler',
      tl_d9: 'MS 1299 – 1922', tl_l9: 'Osmanlı İmparatorluğu',
      tl_d7: 'MS 395 – 1453', tl_l7: 'Bizans & Orta Çağ',
      films_kicker: 'GÖRSEL KRONİKLER · KISA FİLMLER', films_title: 'Antik Dünyadan Kısa Filmler',
      films_sub: 'Homeros destanlarını, unutulmuş kutsal alanları ve mimari başyapıtları canlandıran 1 dakikalık sinematik anlatılar.',
      film_label_1: '01 · 01:03 DK', film_1_place: 'ANADOLU · 10 ÖREN YERİ', film_label_2: 'SIRADAKİ · 02', film_label_3: 'SIRADAKİ · 03',
      film_troy_title: 'Anadolu: On İki Bin Yılın Hikâyesi',
      film_troy_desc: 'Göbeklitepe’den Ani’ye — on ören yeri, Anadolu medeniyetlerinde tek bir yolculuk.',
      film_2_title: 'Afrodisyas: Tanrıçanın ve Heykeltıraşlarının Kenti', film_2_desc: 'Mermer ocakları, ünlü heykeltıraş okulu, stadyum ve Tetrapylon: Afrodisyas’ta bir dakika.',
      film_label_efes: '02 · 01:00 DK', film_efes_place: 'EFES · SELÇUK', film_label_next: 'SIRADAKİ · 07', film_ai_note: '✦ Filmlerdeki görüntüler yapay zekâ ile canlandırılmıştır; ayrıntılar gerçek yerlerden farklı olabilir.', film_label_kap: "03 · 01:00 DK", film_kap_place: "KAPADOKYA · NEVŞEHİR", film_kap_title: "Kapadokya: Taşın İçindeki Hikâye", film_kap_desc: "Volkan külünden peri bacalarına, kaya kiliselerinden yeraltı şehirlerine ve şafakta balonlara — Kapadokya’da bir dakika.", film_label_ist: "04 · 01:00 DK", film_ist_place: "İSTANBUL · TARİHİ YARIMADA", film_ist_title: "İstanbul: İki Kıtanın Buluştuğu Yer", film_ist_desc: "Ayasofya, Hipodrom, Yerebatan, Topkapı ve Süleymaniye — Tarihi Yarımada’da bir dakika.", film_label_side: '05 · 01:00 DK', film_side_place: 'SİDE · ANTALYA', film_side_title: 'Side: Denizin Kıyısındaki Nar Kenti', film_side_desc: 'Apollon Tapınağı, büyük tiyatro, anıtsal çeşme ve surlar — Pamfilya kıyısında bir dakika. Gerçek fotoğraflardan canlandırıldı.', film_side_credit: 'Kaynak fotoğraflar: Saffron Blaze (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0), Nick Irvine-Fortescue (CC BY 2.0), Buzancar (CC BY-SA 4.0), Mickapr (CC BY-SA 4.0), Maksym Kozlenko (CC BY-SA 4.0) — Wikimedia Commons', film_label_noel: '06 · 01:00 DK', film_noel_place: 'PATARA · MYRA (DEMRE)', film_noel_title: 'Aziz Nikolaos: Noel Baba’nın Hikâyesi Anadolu’da Başladı', film_noel_desc: 'Patara’da doğdu, Myra’ya piskopos oldu: Likyalı cömert piskoposun Noel Baba’ya dönüşen hikâyesi. Yeni yıl için Likya kıyısında bir dakika.', film_noel_credit: 'Myra ve kilise sahneleri fotoğraflardan canlandırıldı: Ingo Mehling (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0) — Wikimedia Commons',
      film_efes_title: 'Efes: Sönmeyen Işık',
      film_efes_desc: 'Artemision’un son sütunundan gün batımındaki Celsus Kütüphanesi’ne — İonia’nın büyük kentinde bir dakika.',
      film_3_title: 'Taş Tepeler: Tarımdan Önce', film_3_desc: 'Yukarı Mezopotamya’nın ilk ışığında Göbeklitepe ve Karahantepe.',
      idx_kicker: 'TAM DİZİN', idx_title: '128 Ören Yeri',
      tab_visual: 'Görsel Seçki (24)', tab_full: 'Tam Dizin (128)', all_regions: 'Tüm 7 Bölge',
      atlas_kicker: 'COĞRAFİ ATLAS', atlas_title: 'Bölge ve Yakınlığa Göre Keşfet',
      atlas_all: 'Tüm Anadolu', atlas_aegean: 'Ege', atlas_lycia: 'Likya & Pamfilya', atlas_tas: 'Taş Tepeler', atlas_time: 'Zaman Yolculuğu', atlas_gifts: 'Anadolu’nun Mirası',
      mag_kicker: 'HAFTANIN REHBERİ', mag_btn: 'Rehberi Oku', mag_title: 'Menderes Magnesiası',
      mag_desc: 'Mimar Hermogenes’in dehasını, Artemis Leukophryene’nin kutsal alanını ve antik dünyanın en büyük mermer stadyumlarından birini keşfedin.',
      mag_v1: 'MÖ 400', mag_s1: 'Yeniden kuruluş', mag_v2: '~30.000', mag_s2: 'Stadyum kapasitesi', mag_s3: 'Efes’e uzaklık',
      sea_kicker: 'MEVSİMLERE GÖRE', sea_title: 'Anadolu’yu Ne Zaman Gezmeli?',
      sea_1_k: 'İLKBAHAR · NİSAN–MAYIS', sea_1_t: 'Çiçek Açan Menderes Vadisi', sea_1_d: 'Yumuşak sabah ışığında Magnesia, Priene ve Afrodisyas kır çiçekleriyle kaplanır.',
      sea_2_k: 'YAZ · HAZİRAN–AĞUSTOS', sea_2_t: 'Yaylalardaki Kutsal Alanlar', sea_2_d: 'Kıyının sıcağından Sagalassos ve Ani’nin yaylalarına ya da Sümela çevresinin serin vadilerine kaçın.',
      sea_3_k: 'SONBAHAR · EYLÜL–KASIM', sea_3_t: 'Taş Tepeler & Likya', sea_3_d: 'Göbeklitepe, Nemrut Dağı ve sakin Likya kıyı yürüyüşleri için ılık günler.',
      sea_4_k: 'KIŞ · ARALIK–MART', sea_4_t: 'Mermerin Arasında Sessizlik', sea_4_d: 'Efes, Bergama ve Side’yi kalabalıksız, berrak kış ışığında gezin.',
      mp_kicker: 'BİLETİNİ PLANLA', mp_title: 'Rotan için müze kartı alınır mı?', mp_desc: 'Gideceğin yerleri işaretle; hesaplayıcı tek tek biletleri her Museum Pass seçeneğiyle karşılaştırır ve en ucuz planı gösterir.', mp_btn: 'Hesaplayıcıyı Aç', rt_kicker: 'YOLCULUĞUNU PLANLA', rt_title: 'Rotanı gün gün planla', rt_desc: 'Bölgeni, başlangıç noktanı ve gün sayını seç; planlayıcı ören yerlerini haritada gün gün sıralar.', rt_btn: 'Planlayıcıyı Aç', hw_kicker: "NASIL KULLANILIR", hw_title: "Yolculuğunu planlayan dört araç, her biri yarım dakikada", hw_desc: "Kısa filmler her aracın yolda ne işe yaradığını gösterir: bilet, rota, ören yerindeki yürüyüş ve çevrimdışı okuma.", hw_t1: "Müze kartı", hw_t2: "Rota planlayıcı", hw_t3: "Gezi planı ve konum", hw_t4: "Çevrimdışı kaydet", hw_d1: "Gezeceğin yerleri işaretle: tek tek bilet, bölge kartları ve Museum Pass yan yana, kazancınla birlikte.", hw_d2: "Bölge, başlangıç, gün ve tempo seç; ören yerleri haritada gün gün sıralanır, doğrudan tarayıcında.", hw_d3: "Ören yerinde duraklar haritada sırayla; konumun hangi yapının önünde olduğunu söyler.", hw_d4: "Yer sayfasını fotoğraflarıyla kaydet, çekmeyen yerde, uçak modunda bile aç.", hw_o1: "Hesaplayıcıyı aç", hw_o2: "Planlayıcıyı aç", hw_o3: "Efes gezi planını gör", hw_o4: "Kayıtlı sayfalar", hw_sound: "Ses", hw_note: "",
      ed_1: 'Kaynaklara Dayalı', ed_1_d: 'Her rehber kazı raporlarına, akademik yayınlara ve resmî kaynaklara dayanır; kaynaklar sayfanın sonunda listelenir.',
      ed_2: 'Reklamsız', ed_2_d: 'Afiş yok, sponsorlu içerik yok — odak ören yerlerinin kendisinde.',
      ed_3: 'Güncel Ziyaret Bilgisi', ed_3_d: 'Açılış saatleri ve giriş ücretleri Bakanlığın resmî kaynaklarından kontrol edilir; kaynaklar çeliştiğinde bunu belirtiriz.',
      news_quote: '“Ayda iki kez: bir antik kent, bir mimari detay, bir kadim hikâye.”', news_soon: 'Bülten çok yakında.',
      footer_tagline: 'Anadolu Uygarlıkları İçin Bağımsız Alan Rehberleri',
      footer_desc: 'Anatolia Guides, kültür gezginleri için Türkiye’deki 128 ören yerini aynı derinlikte anlatan bağımsız bir rehberdir.', footer_about: 'Her rehber kaynak gösterilerek yazılır. Bir ören yeri hakkında yazdıklarımız satılık değildir: hiçbir ödeme içeriğimizi ya da sıralamamızı değiştirmez.', footer_contact: 'İletişim', footer_privacy: 'Gizlilik ve KVKK',
      footer_copy: '© 2026 Anatolia Guides · Bağımsız Kültür Yayını', footer_count: '128 Ören Yeri · Anadolu’nun 7 Bölgesi',
      saved_title: 'Saha Notlarım & Kaydedilenler', saved_sub: 'Kişisel okuma ve keşif listeniz', credits: 'Fotoğraf künyeleri',
      search_hero: '128 ören yerinde ara: Efes, Magnesia, Göbeklitepe, Sagalassos…', search_idx: 'Ad, şehir, dönem ya da bölgeye göre süz…',
      sites: 'ören yeri', read: 'Rehberi Aç →', soon: 'Rehber hazırlanıyor', soon_short: 'Yakında',
      no_saved: 'Henüz kaydedilmiş ören yeri yok. Eklemek için ☆ işaretine tıklayın.', unesco: 'UNESCO',
      filter: { quiet: 'Kalabalıktan Uzak & Sakin', coastal: 'Denizle Buluşan Kentler', theatres: 'Anıtsal Tiyatrolar', neolithic: 'İnsanlığın Şafağı', unesco: 'UNESCO Dünya Mirası' },
      ready_note: n => `128 rehberden ${n} tanesi yayında — her hafta yenileri ekleniyor.`,
    },
    de: {
      nav_films: 'Filme', nav_timeline: 'Zeitleiste', nav_atlas: 'Atlas', nav_index: 'Index 128', nav_guides: 'Guides',
      gd_kicker: 'GUIDE-NETZWERK · MOBILE APP', gd_title: 'Unser Guide-Netzwerk entsteht',
      gd_desc: 'Bald können Sie zertifizierte lokale Guides über Anatolia Guides direkt kontaktieren. Wir suchen jetzt unsere ersten lizenzierten Guides — wenn Sie in Anatolien führen, bewerben Sie sich noch heute. Auch unsere mobile App kommt bald: alle 128 Stätten in der Tasche, mit Karte, Legenden, berühmten Persönlichkeiten und Orten in der Nähe.',
      gd_btn_guide: 'Als Guide bewerben', gd_btn_app: 'App bald verfügbar',
      gd_1_t: 'Bewerben', gd_1_d: 'Senden Sie uns in einem kurzen Formular Lizenz, Regionen, Sprachen und Erfahrung.',
      gd_2_t: 'Freigabe erhalten', gd_2_d: 'Wir prüfen Ihre Bewerbung und veröffentlichen Ihr Profil.',
      gd_3_t: 'Reisende treffen', gd_3_d: 'Besucher finden Sie auf den Stättenseiten und kontaktieren Sie direkt.', gd_fee: 'Bewerbung und Eintrag sind kostenlos. Besucher und Guides einigen sich direkt; wir wickeln keine Zahlungen ab.',
      hero_kicker: 'ZWÖLF JAHRTAUSENDE · 128 ARCHÄOLOGISCHE STÄTTEN · 7 REGIONEN',
      hero_title_1: 'Unabhängige Reiseführer zu den', hero_title_2: 'Kulturen Anatoliens.',
      hero_sub: 'Für Reisende, die ihre Reise rund um antike Stätten planen. Von Ephesos bis Kibyra ist jede der 128 Stätten mit derselben Sorgfalt recherchiert und mit Quellen beschrieben — ohne Werbung, ohne Sponsoren.',
      ap_kicker: 'UNSER ANSATZ',
      ap_1_t: 'Jede Stätte gleich gründlich', ap_1_d: 'Ob berühmt oder kaum bekannt: Geschichte, Bauwerke, Legenden, Persönlichkeiten, Besucherinfos und Quellen.',
      ap_2_t: 'Zum Planen gemacht', ap_2_d: 'Routenplaner, Museum-Pass-Rechner und Karte an einem Ort, miteinander verknüpft.',
      ap_3_t: 'Unabhängig und belegt', ap_3_d: 'Keine Werbung, keine gesponserten Inhalte; jede Angabe ist auf ihrer Seite belegt.',
      hero_btn: 'Entdecken', atm_kicker: 'NACH STIMMUNG ENTDECKEN', atm_title: 'Wie möchten Sie Anatolien erleben?',
      reset_all: 'Alle 128 Stätten ansehen →', atm_1: 'Ruhig & abseits der Massen', atm_2: 'Wo Stein auf Meer trifft',
      atm_3: 'Monumentale Theater', atm_4: 'Morgenröte der Menschheit', atm_5: 'UNESCO-Welterbe',
      atm_ex_1: 'Priene, Sagalassos, Arykanda, Labranda', atm_ex_2: 'Knidos, Assos, Patara, Phaselis',
      atm_ex_3: 'Aspendos, Milet, Termessos, Kibyra', atm_ex_4: 'Göbekli Tepe, Karahan Tepe, Çatalhöyük',
      atm_ex_5: 'Ephesos, Aphrodisias, Hattuša, Ani',
      tl_kicker: '12.000 JAHRE KONTINUITÄT', tl_title: 'Zeitleiste der Kulturen',
      tl_d1: '9600 – 5500 v. Chr.', tl_l1: 'Neolithikum & Taş Tepeler', tl_d2: '1650 – 1180 v. Chr.', tl_l2: 'Hethiterreich',
      tl_d3: '1200 – 546 v. Chr.', tl_l3: 'Phryger & Lyder', tl_d4: '1000 – 334 v. Chr.', tl_l4: 'Ionien, Karien & Lykien',
      tl_d5: '334 – 133 v. Chr.', tl_l5: 'Hellenistische Königreiche', tl_d6: '133 v. Chr. – 395 n. Chr.', tl_l6: 'Römische Provinz Asia',
      tl_d8: '1071 – 1308 n. Chr.', tl_l8: 'Seldschuken & Beyliks',
      tl_d9: '1299 – 1922 n. Chr.', tl_l9: 'Osmanisches Reich',
      tl_d7: '395 – 1453 n. Chr.', tl_l7: 'Byzanz & Mittelalter',
      films_kicker: 'BILDCHRONIKEN · KURZFILME', films_title: 'Kurzfilme aus der Antike',
      films_sub: 'Einminütige filmische Essays, die Homers Epen, vergessene Heiligtümer und architektonische Meisterwerke lebendig werden lassen.',
      film_label_1: '01 · 01:03 MIN', film_1_place: 'ANATOLIEN · 10 STÄTTEN', film_label_2: 'DEMNÄCHST · 02', film_label_3: 'DEMNÄCHST · 03',
      film_troy_title: 'Anatolien: Eine Geschichte von zwölftausend Jahren',
      film_troy_desc: 'Von Göbekli Tepe bis Ani — zehn Stätten, eine Reise durch die Kulturen Anatoliens.',
      film_2_title: 'Aphrodisias: Die Stadt der Göttin und ihrer Bildhauer', film_2_desc: 'Marmorbrüche, eine berühmte Bildhauerschule, das Stadion und das Tetrapylon: Aphrodisias in einer Minute.',
      film_label_efes: '02 · 01:00 MIN', film_efes_place: 'EPHESOS · SELÇUK', film_label_next: 'DEMNÄCHST · 07', film_ai_note: '✦ Die Bilder dieser Filme wurden mit KI erzeugt; Details können von den realen Orten abweichen.', film_label_kap: "03 · 01:00 MIN", film_kap_place: "KAPPADOKIEN · NEVŞEHİR", film_kap_title: "Kappadokien: Die Geschichte im Stein", film_kap_desc: "Von Vulkanasche zu Feenkaminen, Felsenkirchen, unterirdischen Städten und Ballons im Morgenlicht — eine Minute in Kappadokien.", film_label_ist: "04 · 01:00 MIN", film_ist_place: "ISTANBUL · HISTORISCHE HALBINSEL", film_ist_title: "Istanbul: Wo zwei Kontinente sich begegnen", film_ist_desc: "Hagia Sophia, Hippodrom, Yerebatan-Zisterne, Topkapı und Süleymaniye — die historische Halbinsel in einer Minute.", film_label_side: '05 · 01:00 MIN', film_side_place: 'SIDE · ANTALYA', film_side_title: 'Side: Die Granatapfelstadt am Meer', film_side_desc: 'Apollontempel, großes Theater, Prachtbrunnen und Stadtmauern — eine Minute an der Küste Pamphyliens. Aus echten Fotos animiert.', film_side_credit: 'Ausgangsfotos: Saffron Blaze (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0), Nick Irvine-Fortescue (CC BY 2.0), Buzancar (CC BY-SA 4.0), Mickapr (CC BY-SA 4.0), Maksym Kozlenko (CC BY-SA 4.0) — Wikimedia Commons', film_label_noel: '06 · 01:00 MIN', film_noel_place: 'PATARA · MYRA (DEMRE)', film_noel_title: 'Der heilige Nikolaus: Die Geschichte des Weihnachtsmanns begann in Anatolien', film_noel_desc: 'Geboren in Patara, Bischof von Myra: wie der großzügige Bischof Lykiens zum Weihnachtsmann wurde. Eine Minute an der lykischen Küste zum neuen Jahr.', film_noel_credit: 'Szenen von Myra und der Kirche aus Fotos animiert: Ingo Mehling (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0) — Wikimedia Commons',
      film_efes_title: 'Ephesos: Das Licht, das nie erlosch',
      film_efes_desc: 'Von der letzten Säule des Artemisions bis zur Celsus-Bibliothek im Abendlicht — eine Minute in der großen Stadt Ioniens.',
      film_3_title: 'Taş Tepeler: Vor dem Ackerbau', film_3_desc: 'Göbekli Tepe und Karahan Tepe im ersten Licht Obermesopotamiens.',
      idx_kicker: 'DAS VOLLSTÄNDIGE VERZEICHNIS', idx_title: '128 archäologische Stätten',
      tab_visual: 'Bildauswahl (24)', tab_full: 'Gesamtindex (128)', all_regions: 'Alle 7 Regionen',
      atlas_kicker: 'GEOGRAFISCHER ATLAS', atlas_title: 'Nach Region und Nähe entdecken',
      atlas_all: 'Ganz Anatolien', atlas_aegean: 'Ägäis', atlas_lycia: 'Lykien & Pamphylien', atlas_tas: 'Taş Tepeler', atlas_time: 'Zeitreise', atlas_gifts: 'Anatoliens Erbe',
      mag_kicker: 'GUIDE DER WOCHE', mag_btn: 'Guide lesen', mag_title: 'Magnesia am Mäander',
      mag_desc: 'Entdecken Sie das architektonische Genie des Hermogenes, den heiligen Bezirk der Artemis Leukophryene und eines der größten Marmorstadien der Antike.',
      mag_v1: '400 v. Chr.', mag_s1: 'Neugründung', mag_v2: '~30.000', mag_s2: 'Plätze im Stadion', mag_s3: 'Von Ephesos',
      sea_kicker: 'NACH JAHRESZEIT', sea_title: 'Wann man Anatolien bereisen sollte',
      sea_1_k: 'FRÜHLING · APR–MAI', sea_1_t: 'Das blühende Mäandertal', sea_1_d: 'Wildblumen bedecken Magnesia, Priene und Aphrodisias im weichen Morgenlicht.',
      sea_2_k: 'SOMMER · JUN–AUG', sea_2_t: 'Heiligtümer im Hochland', sea_2_d: 'Entfliehen Sie der Hitze der Küste ins Hochland von Sagalassos und Ani oder in die kühlen Täler um Sumela.',
      sea_3_k: 'HERBST · SEP–NOV', sea_3_t: 'Taş Tepeler & Lykien', sea_3_d: 'Milde Temperaturen für Göbekli Tepe, den Nemrut Dağı und ruhige Küstenwanderungen in Lykien.',
      sea_4_k: 'WINTER · DEZ–MÄR', sea_4_t: 'Stille zwischen Marmor', sea_4_d: 'Erleben Sie Ephesos, Pergamon und Side im klaren Winterlicht ohne Gedränge.',
      mp_kicker: 'TICKETS PLANEN', mp_title: 'Lohnt sich ein Museum Pass für Ihre Route?', mp_desc: 'Markieren Sie die Orte, die Sie besuchen möchten; der Rechner vergleicht Einzeltickets mit jedem Museum Pass und zeigt den günstigsten Plan.', mp_btn: 'Zum Rechner', rt_kicker: 'REISE PLANEN', rt_title: 'Planen Sie Ihre Route Tag für Tag', rt_desc: 'Wählen Sie Region, Startpunkt und Anzahl der Tage; der Planer ordnet die Stätten Tag für Tag auf einer Karte.', rt_btn: 'Zum Routenplaner', hw_kicker: "SO FUNKTIONIERT ES", hw_title: "Vier Werkzeuge für Ihre Reise, jedes in einer halben Minute", hw_desc: "Kurze Filme zeigen, was jedes Werkzeug unterwegs leistet: Tickets, Route, der Rundgang vor Ort und Lesen ohne Netz.", hw_t1: "Museumskarte", hw_t2: "Routenplaner", hw_t3: "Rundgang & Standort", hw_t4: "Offline speichern", hw_d1: "Markieren Sie Ihre Stätten: Einzeltickets, Regionalpässe und Museum Pass nebeneinander, mit Ihrer Ersparnis.", hw_d2: "Region, Startpunkt, Tage und Tempo wählen; die Stätten werden Tag für Tag auf der Karte geordnet, direkt im Browser.", hw_d3: "Vor Ort stehen die Stationen der Reihe nach auf der Karte, und Ihr Standort zeigt, vor welchem Bauwerk Sie stehen.", hw_d4: "Speichern Sie eine Seite mit ihren Fotos und öffnen Sie sie ohne Empfang, sogar im Flugmodus.", hw_o1: "Zum Rechner", hw_o2: "Zum Routenplaner", hw_o3: "Rundgang Ephesos", hw_o4: "Gespeicherte Seiten", hw_sound: "Ton", hw_note: "",
      ed_1: 'Quellenbasiert', ed_1_d: 'Jeder Guide stützt sich auf Grabungsberichte, Fachliteratur und offizielle Quellen, die am Ende jeder Seite aufgeführt sind.',
      ed_2: 'Werbefrei', ed_2_d: 'Keine Banner, keine gesponserten Einträge — im Mittelpunkt stehen die Stätten selbst.',
      ed_3: 'Aktuelle Besucherinfos', ed_3_d: 'Öffnungszeiten und Eintrittspreise werden mit offiziellen Quellen des Ministeriums abgeglichen; wo sie sich widersprechen, sagen wir es.',
      news_quote: '„Zweimal im Monat: eine antike Stadt, ein architektonisches Detail, eine zeitlose Geschichte.“', news_soon: 'Der Newsletter startet bald.',
      footer_tagline: 'Unabhängige Reiseführer zu den Kulturen Anatoliens',
      footer_desc: 'Anatolia Guides ist ein unabhängiger Führer für Kulturreisende, der 128 archäologische Stätten in der Türkei gleich gründlich beschreibt.', footer_about: 'Jeder Führer wird mit Quellenangaben geschrieben. Was wir über eine Stätte schreiben, ist nicht käuflich: Keine Zahlung ändert unsere Inhalte oder Reihenfolgen.', footer_contact: 'Kontakt', footer_privacy: 'Datenschutz',
      footer_copy: '© 2026 Anatolia Guides · Unabhängige Kulturpublikation', footer_count: '128 archäologische Stätten · 7 Regionen Anatoliens',
      saved_title: 'Notizen & Gemerkt', saved_sub: 'Ihre persönliche Lese- und Entdeckungsliste', credits: 'Bildnachweise',
      search_hero: '128 Stätten durchsuchen: Ephesos, Magnesia, Göbekli Tepe, Sagalassos…', search_idx: 'Nach Name, Stadt, Epoche oder Region filtern…',
      sites: 'Stätten', read: 'Guide öffnen →', soon: 'Guide in Vorbereitung', soon_short: 'Bald',
      no_saved: 'Noch keine Stätten gemerkt. Klicken Sie bei einer Stätte auf ☆, um sie hinzuzufügen.', unesco: 'UNESCO',
      filter: { quiet: 'Ruhig & abseits der Massen', coastal: 'Wo Stein auf Meer trifft', theatres: 'Monumentale Theater', neolithic: 'Morgenröte der Menschheit', unesco: 'UNESCO-Welterbe' },
      ready_note: n => `${n} von 128 Guides veröffentlicht — jede Woche kommen neue hinzu.`,
    },
    ru: {
      nav_films: 'Фильмы', nav_timeline: 'Хронология', nav_atlas: 'Атлас', nav_index: 'Указатель 128', nav_guides: 'Гиды',
      gd_kicker: 'СЕТЬ ГИДОВ · МОБИЛЬНОЕ ПРИЛОЖЕНИЕ', gd_title: 'Наша сеть гидов скоро откроется',
      gd_desc: 'Скоро через Anatolia Guides можно будет напрямую связаться с сертифицированными местными гидами. Сейчас мы приглашаем первых лицензированных гидов — если вы проводите экскурсии в Анатолии, подайте заявку уже сегодня. Скоро выйдет и наше мобильное приложение: все 128 памятников в кармане — с картой, легендами, известными людьми и местами поблизости.',
      gd_btn_guide: 'Стать гидом', gd_btn_app: 'Приложение скоро',
      gd_1_t: 'Подайте заявку', gd_1_d: 'Укажите в короткой форме лицензию, регионы, языки и опыт.',
      gd_2_t: 'Получите одобрение', gd_2_d: 'Мы рассмотрим заявку и опубликуем ваш профиль.',
      gd_3_t: 'Встречайте путешественников', gd_3_d: 'Посетители находят вас на страницах памятников и связываются с вами напрямую.', gd_fee: 'Подача заявки и размещение бесплатны. Посетитель и гид договариваются напрямую; мы не участвуем в оплате.',
      hero_kicker: 'ДВЕНАДЦАТЬ ТЫСЯЧЕЛЕТИЙ · 128 АРХЕОЛОГИЧЕСКИХ ПАМЯТНИКОВ · 7 РЕГИОНОВ',
      hero_title_1: 'Независимые путеводители', hero_title_2: 'по цивилизациям Анатолии.',
      hero_sub: 'Для путешественников, которые строят поездку вокруг древних памятников. От Эфеса до Кибиры каждый из 128 памятников изучен с одинаковой тщательностью и описан со ссылками на источники — без рекламы и спонсоров.',
      ap_kicker: 'НАШ ПОДХОД',
      ap_1_t: 'Каждый памятник — одинаково подробно', ap_1_d: 'Знаменитый или малоизвестный: история, сооружения, легенды, люди, информация для посетителей и источники.',
      ap_2_t: 'Создано для планирования', ap_2_d: 'Планировщик маршрута, калькулятор Museum Pass и карта — в одном месте и связаны между собой.',
      ap_3_t: 'Независимо и с источниками', ap_3_d: 'Никакой рекламы и спонсорских материалов; у каждого факта на странице есть источник.',
      hero_btn: 'Исследовать', atm_kicker: 'ВЫБЕРИТЕ НАСТРОЕНИЕ', atm_title: 'Какой вы хотите увидеть Анатолию?',
      reset_all: 'Все 128 памятников →', atm_1: 'Тихие и безлюдные', atm_2: 'Где камень встречает море',
      atm_3: 'Монументальные театры', atm_4: 'Заря человечества', atm_5: 'Всемирное наследие ЮНЕСКО',
      atm_ex_1: 'Приена, Сагалассос, Арикана, Лабранда', atm_ex_2: 'Книд, Ассос, Патара, Фаселис',
      atm_ex_3: 'Аспендос, Милет, Термессос, Кибира', atm_ex_4: 'Гёбекли-Тепе, Карахан-Тепе, Чатал-Хююк',
      atm_ex_5: 'Эфес, Афродисиас, Хаттуса, Ани',
      tl_kicker: '12 000 ЛЕТ НЕПРЕРЫВНОЙ ИСТОРИИ', tl_title: 'Хронология цивилизаций',
      tl_d1: '9600 – 5500 до н. э.', tl_l1: 'Неолит и Таш-Тепелер', tl_d2: '1650 – 1180 до н. э.', tl_l2: 'Хеттская держава',
      tl_d3: '1200 – 546 до н. э.', tl_l3: 'Фригия и Лидия', tl_d4: '1000 – 334 до н. э.', tl_l4: 'Иония, Кария и Ликия',
      tl_d5: '334 – 133 до н. э.', tl_l5: 'Эллинистические царства', tl_d6: '133 до н. э. – 395 н. э.', tl_l6: 'Римская провинция Азия',
      tl_d8: '1071 – 1308 н. э.', tl_l8: 'Сельджуки и бейлики',
      tl_d9: '1299 – 1922 н. э.', tl_l9: 'Османская империя',
      tl_d7: '395 – 1453 н. э.', tl_l7: 'Византия и Средневековье',
      films_kicker: 'ВИЗУАЛЬНЫЕ ХРОНИКИ · КОРОТКИЕ ФИЛЬМЫ', films_title: 'Короткие фильмы о древнем мире',
      films_sub: 'Минутные кинематографические очерки, оживляющие эпос Гомера, забытые святилища и шедевры архитектуры.',
      film_label_1: '01 · 01:03 МИН', film_1_place: 'АНАТОЛИЯ · 10 ПАМЯТНИКОВ', film_label_2: 'СКОРО · 02', film_label_3: 'СКОРО · 03',
      film_troy_title: 'Анатолия: история длиной в двенадцать тысяч лет',
      film_troy_desc: 'От Гёбекли-Тепе до Ани — десять памятников, одно путешествие по цивилизациям Анатолии.',
      film_2_title: 'Афродисиас: город богини и её скульпторов', film_2_desc: 'Мраморные карьеры, знаменитая школа скульпторов, стадион и Тетрапилон: Афродисиас за одну минуту.',
      film_label_efes: '02 · 01:00 МИН', film_efes_place: 'ЭФЕС · СЕЛЬЧУК', film_label_next: 'СКОРО · 07', film_ai_note: '✦ Кадры в этих фильмах созданы с помощью ИИ; детали могут отличаться от реальных мест.', film_label_kap: "03 · 01:00 МИН", film_kap_place: "КАППАДОКИЯ · НЕВШЕХИР", film_kap_title: "Каппадокия: история, скрытая в камне", film_kap_desc: "От вулканического пепла к «дымоходам фей», скальным церквям, подземным городам и воздушным шарам на рассвете — одна минута в Каппадокии.", film_label_ist: "04 · 01:00 МИН", film_ist_place: "СТАМБУЛ · ИСТОРИЧЕСКИЙ ПОЛУОСТРОВ", film_ist_title: "Стамбул: там, где встречаются два континента", film_ist_desc: "Святая София, Ипподром, цистерна Еребатан, Топкапы и Сулеймание — исторический полуостров за одну минуту.", film_label_side: '05 · 01:00 МИН', film_side_place: 'СИДЕ · АНТАЛЬЯ', film_side_title: 'Сиде: гранатовый город у моря', film_side_desc: 'Храм Аполлона, большой театр, монументальный фонтан и городские стены — одна минута на побережье Памфилии. Оживлено по настоящим фотографиям.', film_side_credit: 'Исходные фото: Saffron Blaze (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0), Nick Irvine-Fortescue (CC BY 2.0), Buzancar (CC BY-SA 4.0), Mickapr (CC BY-SA 4.0), Maksym Kozlenko (CC BY-SA 4.0) — Wikimedia Commons', film_label_noel: '06 · 01:00 МИН', film_noel_place: 'ПАТАРА · МИРА (ДЕМРЕ)', film_noel_title: 'Святой Николай: история Санта-Клауса началась в Анатолии', film_noel_desc: 'Родился в Патаре, стал епископом Миры: как щедрый епископ Ликии превратился в Санта-Клауса. Одна минута на ликийском побережье к Новому году.', film_noel_credit: 'Сцены Миры и церкви оживлены по фотографиям: Ingo Mehling (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0) — Wikimedia Commons',
      film_efes_title: 'Эфес: свет, который не погас',
      film_efes_desc: 'От последней колонны Артемисиона до библиотеки Цельса на закате — одна минута в великом городе Ионии.',
      film_3_title: 'Таш-Тепелер: до земледелия', film_3_desc: 'Гёбекли-Тепе и Карахан-Тепе в первом свете Верхней Месопотамии.',
      idx_kicker: 'ПОЛНЫЙ УКАЗАТЕЛЬ', idx_title: '128 археологических памятников',
      tab_visual: 'Избранное (24)', tab_full: 'Полный указатель (128)', all_regions: 'Все 7 регионов',
      atlas_kicker: 'ГЕОГРАФИЧЕСКИЙ АТЛАС', atlas_title: 'По регионам и расстоянию',
      atlas_all: 'Вся Анатолия', atlas_aegean: 'Эгейский регион', atlas_lycia: 'Ликия и Памфилия', atlas_tas: 'Таш-Тепелер', atlas_time: 'Путешествие во времени', atlas_gifts: 'Наследие Анатолии',
      mag_kicker: 'ПУТЕВОДИТЕЛЬ НЕДЕЛИ', mag_btn: 'Читать путеводитель', mag_title: 'Магнесия на Меандре',
      mag_desc: 'Откройте архитектурный гений Гермогена, святилище Артемиды Левкофриены и один из крупнейших мраморных стадионов античности.',
      mag_v1: '400 до н. э.', mag_s1: 'Новое основание', mag_v2: '~30 000', mag_s2: 'Мест на стадионе', mag_s3: 'От Эфеса',
      sea_kicker: 'ПО СЕЗОНАМ', sea_title: 'Когда путешествовать по Анатолии',
      sea_1_k: 'ВЕСНА · АПР–МАЙ', sea_1_t: 'Цветущая долина Меандра', sea_1_d: 'Полевые цветы покрывают Магнесию, Приену и Афродисиас в мягком утреннем свете.',
      sea_2_k: 'ЛЕТО · ИЮН–АВГ', sea_2_t: 'Святилища нагорий', sea_2_d: 'Спасайтесь от прибрежной жары на высокогорьях Сагалассоса и Ани или в прохладных долинах вокруг Сумелы.',
      sea_3_k: 'ОСЕНЬ · СЕН–НОЯ', sea_3_t: 'Таш-Тепелер и Ликия', sea_3_d: 'Мягкая погода для Гёбекли-Тепе, горы Немрут и тихих прогулок по ликийскому побережью.',
      sea_4_k: 'ЗИМА · ДЕК–МАР', sea_4_t: 'Тишина среди мрамора', sea_4_d: 'Эфес, Пергам и Сиде в ясном зимнем свете — без толп.',
      mp_kicker: 'ПЛАНИРУЙТЕ БИЛЕТЫ', mp_title: 'Выгоден ли Museum Pass для вашего маршрута?', mp_desc: 'Отметьте места, которые хотите посетить: калькулятор сравнит отдельные билеты со всеми вариантами Museum Pass и покажет самый выгодный план.', mp_btn: 'Открыть калькулятор', rt_kicker: 'СПЛАНИРУЙТЕ ПОЕЗДКУ', rt_title: 'Маршрут по дням', rt_desc: 'Выберите регион, точку старта и число дней — планировщик расставит места по дням на карте.', rt_btn: 'Открыть планировщик', hw_kicker: "КАК ЭТО РАБОТАЕТ", hw_title: "Четыре инструмента для поездки — каждый за полминуты", hw_desc: "Короткие ролики показывают, чем помогает каждый инструмент в пути: билеты, маршрут, прогулка по памятнику и чтение без сети.", hw_t1: "Музейная карта", hw_t2: "Планировщик маршрута", hw_t3: "Прогулка и геолокация", hw_t4: "Сохранить офлайн", hw_d1: "Отметьте места: отдельные билеты, региональные карты и Museum Pass рядом, с вашей экономией.", hw_d2: "Выберите регион, старт, дни и темп — места выстроятся по дням на карте прямо в браузере.", hw_d3: "На месте остановки идут по порядку на карте, а геолокация подскажет, у какого памятника вы стоите.", hw_d4: "Сохраните страницу с фотографиями и откройте её без связи, даже в режиме полёта.", hw_o1: "Открыть калькулятор", hw_o2: "Открыть планировщик", hw_o3: "Прогулка по Эфесу", hw_o4: "Сохранённые страницы", hw_sound: "Звук", hw_note: "",
      ed_1: 'На основе источников', ed_1_d: 'Каждый путеводитель опирается на отчёты о раскопках, научные публикации и официальные источники, перечисленные в конце страницы.',
      ed_2: 'Без рекламы', ed_2_d: 'Никаких баннеров и спонсорских материалов — в центре внимания сами памятники.',
      ed_3: 'Актуальная информация', ed_3_d: 'Часы работы и цены сверяются с официальными источниками министерства; если они расходятся, мы так и пишем.',
      news_quote: '«Дважды в месяц: один древний город, одна архитектурная деталь, одна вечная история».', news_soon: 'Рассылка скоро появится.',
      footer_tagline: 'Независимые путеводители по цивилизациям Анатолии',
      footer_desc: 'Anatolia Guides — независимый путеводитель для культурных путешественников, одинаково подробно описывающий 128 археологических памятников Турции.', footer_about: 'Каждый путеводитель написан со ссылками на источники. То, что мы пишем о памятниках, не продаётся: никакая оплата не меняет наши тексты и рейтинги.', footer_contact: 'Контакты', footer_privacy: 'Конфиденциальность',
      footer_copy: '© 2026 Anatolia Guides · Независимое культурное издание', footer_count: '128 археологических памятников · 7 регионов Анатолии',
      saved_title: 'Заметки и избранное', saved_sub: 'Ваш личный список для чтения и поездок', credits: 'Авторы фотографий',
      search_hero: 'Поиск по 128 памятникам: Эфес, Магнесия, Гёбекли-Тепе, Сагалассос…', search_idx: 'Фильтр по названию, городу, эпохе или региону…',
      sites: 'памятников', read: 'Открыть путеводитель →', soon: 'Путеводитель готовится', soon_short: 'Скоро',
      no_saved: 'В избранном пока пусто. Нажмите ☆ у любого памятника, чтобы добавить его.', unesco: 'ЮНЕСКО',
      filter: { quiet: 'Тихие и безлюдные', coastal: 'Где камень встречает море', theatres: 'Монументальные театры', neolithic: 'Заря человечества', unesco: 'Всемирное наследие ЮНЕСКО' },
      ready_note: n => `Опубликовано ${n} из 128 путеводителей — новые появляются каждую неделю.`,
    },
    ja: {
      nav_films: '映像', nav_timeline: '年表', nav_atlas: '地図', nav_index: '128遺跡一覧', nav_guides: 'ガイド',
      gd_kicker: 'ガイドネットワーク · モバイルアプリ', gd_title: 'ガイドネットワークを準備中です',
      gd_desc: 'まもなくAnatolia Guidesを通じて、公認の現地ガイドに直接連絡できるようになります。現在、最初の公認ガイドを募集しています。アナトリアでガイドをされている方は、ぜひご応募ください。モバイルアプリも近日公開予定です。地図・伝説・ゆかりの人物・周辺の遺跡とともに、128の遺跡をいつでも持ち歩けます。',
      gd_btn_guide: 'ガイドとして応募', gd_btn_app: 'アプリは近日公開',
      gd_1_t: '応募する', gd_1_d: '資格、担当地域、言語、経験を短いフォームでお送りください。',
      gd_2_t: '承認を受ける', gd_2_d: '応募内容を確認し、プロフィールを公開します。',
      gd_3_t: '旅行者と出会う', gd_3_d: '旅行者が遺跡ページであなたを見つけ、直接連絡します。', gd_fee: '応募と掲載は無料です。旅行者とガイドが直接やり取りし、当サイトは支払いを仲介しません。',
      hero_kicker: '1万2千年 · 128の遺跡 · 7つの地方',
      hero_title_1: 'アナトリア文明を巡る', hero_title_2: '独立系フィールドガイド',
      hero_sub: '古代遺跡を軸に旅を組み立てる旅人のために。エフェソスからキビラまで、128の遺跡すべてを同じ丁寧さで調べ、出典とともに紹介しています。広告もスポンサーもありません。',
      ap_kicker: '私たちのアプローチ',
      ap_1_t: 'どの遺跡も同じ深さで', ap_1_d: '有名な遺跡も知られざる遺跡も、歴史・建造物・伝説・人物・訪問情報・出典まで。',
      ap_2_t: '旅の計画のために', ap_2_d: 'ルートプランナー、ミュージアムパス計算機、地図がひとつの場所で連携しています。',
      ap_3_t: '独立・出典つき', ap_3_d: '広告やスポンサー記事はなく、すべての情報に出典を示しています。',
      hero_btn: '探索する', atm_kicker: '雰囲気から探す', atm_title: 'どんなアナトリアを歩きたいですか？',
      reset_all: '128の遺跡をすべて見る →', atm_1: '静かで人の少ない遺跡', atm_2: '海と石が出会う場所',
      atm_3: '壮大な古代劇場', atm_4: '人類の夜明け', atm_5: 'ユネスコ世界遺産',
      atm_ex_1: 'プリエネ、サガラッソス、アリカンダ、ラブランダ', atm_ex_2: 'クニドス、アッソス、パタラ、ファセリス',
      atm_ex_3: 'アスペンドス、ミレトス、テルメッソス、キビラ', atm_ex_4: 'ギョベクリ・テペ、カラハン・テペ、チャタルヒュユク',
      atm_ex_5: 'エフェソス、アフロディシアス、ハットゥシャ、アニ',
      tl_kicker: '1万2千年の連続性', tl_title: '文明の年表',
      tl_d1: '紀元前9600 – 5500年', tl_l1: '新石器時代とタシュ・テペレル', tl_d2: '紀元前1650 – 1180年', tl_l2: 'ヒッタイト帝国',
      tl_d3: '紀元前1200 – 546年', tl_l3: 'フリュギアとリュディア', tl_d4: '紀元前1000 – 334年', tl_l4: 'イオニア、カリア、リュキア',
      tl_d5: '紀元前334 – 133年', tl_l5: 'ヘレニズム諸王国', tl_d6: '紀元前133年 – 紀元後395年', tl_l6: 'ローマ属州アシア',
      tl_d8: '紀元後1071 – 1308年', tl_l8: 'セルジューク朝と君侯国',
      tl_d9: '紀元後1299 – 1922年', tl_l9: 'オスマン帝国',
      tl_d7: '紀元後395 – 1453年', tl_l7: 'ビザンツと中世',
      films_kicker: '映像クロニクル · ショートフィルム', films_title: '古代世界のショートフィルム',
      films_sub: 'ホメロスの叙事詩、忘れられた聖域、建築の傑作をよみがえらせる1分間の映像エッセイ。',
      film_label_1: '01 · 1分03秒', film_1_place: 'アナトリア · 10遺跡', film_label_2: '次回作 · 02', film_label_3: '次回作 · 03',
      film_troy_title: 'アナトリア：1万2千年の物語',
      film_troy_desc: 'ギョベクリ・テペからアニまで。10の遺跡を巡る、アナトリア文明の旅。',
      film_2_title: 'アフロディシアス：女神と彫刻家たちの町', film_2_desc: '大理石の石切り場、名高い彫刻家の工房、スタジアム、テトラピロン。アフロディシアスの1分間。',
      film_label_efes: '02 · 1分00秒', film_efes_place: 'エフェソス · セルチュク', film_label_next: '次回作 · 07', film_ai_note: '✦ これらの映像はAIで生成したものです。細部は実際の遺跡と異なる場合があります。', film_label_kap: "03 · 1分00秒", film_kap_place: "カッパドキア · ネヴシェヒル", film_kap_title: "カッパドキア：岩に秘められた物語", film_kap_desc: "火山灰から妖精の煙突、岩窟教会、地下都市、そして夜明けの気球まで。カッパドキアの1分間。", film_label_ist: "04 · 1分00秒", film_ist_place: "イスタンブール · 歴史地区", film_ist_title: "イスタンブール：二つの大陸が出会う場所", film_ist_desc: "アヤソフィア、ヒッポドローム、地下宮殿、トプカプ宮殿、スレイマニエ。歴史地区を1分で。", film_label_side: '05 · 1分00秒', film_side_place: 'シデ · アンタルヤ', film_side_title: 'シデ：海辺のザクロの町', film_side_desc: 'アポロン神殿、大劇場、記念泉、城壁。パンフィリア海岸の1分間。実際の写真から動画化しました。', film_side_credit: '元写真：Saffron Blaze (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0), Nick Irvine-Fortescue (CC BY 2.0), Buzancar (CC BY-SA 4.0), Mickapr (CC BY-SA 4.0), Maksym Kozlenko (CC BY-SA 4.0) — Wikimedia Commons', film_label_noel: '06 · 1分00秒', film_noel_place: 'パタラ · ミュラ（デムレ）', film_noel_title: '聖ニコラオス：サンタクロースの物語はアナトリアで始まった', film_noel_desc: 'パタラに生まれ、ミュラの司教となった寛大な聖人が、サンタクロースになるまで。新年に贈るリュキア海岸の1分間。', film_noel_credit: 'ミュラと教会の場面は写真から動画化：Ingo Mehling (CC BY-SA 3.0), Dosseman (CC BY-SA 4.0) — Wikimedia Commons',
      film_efes_title: 'エフェソス：消えることのない光',
      film_efes_desc: 'アルテミス神殿に残る最後の柱から、夕日に染まるケルスス図書館まで。イオニアの大都市を巡る1分間。',
      film_3_title: 'タシュ・テペレル：農耕以前', film_3_desc: '上部メソポタミアの最初の光に照らされたギョベクリ・テペとカラハン・テペ。',
      idx_kicker: '完全版一覧', idx_title: '128の考古遺跡',
      tab_visual: 'ビジュアル選集（24）', tab_full: '全遺跡一覧（128）', all_regions: '全7地方',
      atlas_kicker: '地図で探す', atlas_title: '地方と距離から探す',
      atlas_all: 'アナトリア全域', atlas_aegean: 'エーゲ海地方', atlas_lycia: 'リュキアとパンフィリア', atlas_tas: 'タシュ・テペレル', atlas_time: '時の旅', atlas_gifts: 'アナトリアの遺産',
      mag_kicker: '今週のガイド', mag_btn: 'ガイドを読む', mag_title: 'メアンドロス河畔のマグネシア',
      mag_desc: '建築家ヘルモゲネスの才能、アルテミス・レウコフリュエネの聖域、そして古代最大級の大理石スタジアムを訪ねましょう。',
      mag_v1: '紀元前400年', mag_s1: '再建', mag_v2: '約3万', mag_s2: 'スタジアムの収容人数', mag_s3: 'エフェソスから',
      sea_kicker: '季節のおすすめ', sea_title: 'アナトリアを歩くベストシーズン',
      sea_1_k: '春 · 4〜5月', sea_1_t: '花咲くメアンドロス渓谷', sea_1_d: 'やわらかな朝の光の中、マグネシア、プリエネ、アフロディシアスが野の花に覆われます。',
      sea_2_k: '夏 · 6〜8月', sea_2_t: '高原の聖域', sea_2_d: '海岸の暑さを避けて、サガラッソスやアニの高原、スメラ周辺の涼しい谷へ。',
      sea_3_k: '秋 · 9〜11月', sea_3_t: 'タシュ・テペレルとリュキア', sea_3_d: 'ギョベクリ・テペ、ネムルト山、静かなリュキア海岸の散策に最適な穏やかな気候。',
      sea_4_k: '冬 · 12〜3月', sea_4_t: '大理石の中の静けさ', sea_4_d: '澄んだ冬の光の中、混雑のないエフェソス、ペルガモン、シデを歩けます。',
      mp_kicker: 'チケットを計画', mp_title: 'あなたのルートにミュージアムパスはお得？', mp_desc: '訪れる場所を選ぶと、個別チケットとすべてのミュージアムパスを比較し、最安のプランを表示します。', mp_btn: '計算ツールを開く', rt_kicker: '旅を計画', rt_title: '1日ごとのルートを計画', rt_desc: '地域・出発地・日数を選ぶと、遺跡を地図上で1日ごとに並べます。', rt_btn: 'プランナーを開く', hw_kicker: "使い方", hw_title: "旅を計画する4つのツール、それぞれ30秒で", hw_desc: "短い動画で各ツールの役立ち方を紹介します：チケット、ルート、遺跡での散策、オフライン閲覧。", hw_t1: "ミュージアムカード", hw_t2: "ルートプランナー", hw_t3: "散策プランと現在地", hw_t4: "オフライン保存", hw_d1: "訪れる場所を選ぶと、個別チケット・地域パス・ミュージアムパスを並べて節約額を表示します。", hw_d2: "地域・出発地・日数・ペースを選ぶと、遺跡を地図上で1日ごとに並べます。ブラウザ上で動作します。", hw_d3: "遺跡では立ち寄り先が地図に順番に表示され、現在地からどの建造物の前にいるかが分かります。", hw_d4: "写真ごとページを保存すれば、電波のない場所や機内モードでも開けます。", hw_o1: "計算ツールを開く", hw_o2: "プランナーを開く", hw_o3: "エフェソスの散策", hw_o4: "保存したページ", hw_sound: "音声", hw_note: "",
      ed_1: '資料に基づく', ed_1_d: 'すべてのガイドは発掘報告書、学術文献、公的資料に基づいており、各ページの最後に一覧を掲載しています。',
      ed_2: '広告なし', ed_2_d: 'バナー広告もスポンサー掲載もありません。主役は遺跡そのものです。',
      ed_3: '最新の訪問情報', ed_3_d: '開館時間と入場料は文化観光省の公式情報で確認しています。情報が食い違う場合は、その旨を明記します。',
      news_quote: '「月に2回：ひとつの古代都市、ひとつの建築の細部、ひとつの物語。」', news_soon: 'ニュースレターは近日開始予定です。',
      footer_tagline: 'アナトリア文明を巡る独立系フィールドガイド',
      footer_desc: 'Anatolia Guidesは、文化を求める旅人のために、トルコ各地の128の考古遺跡を同じ深さで紹介する独立系ガイドです。', footer_about: 'すべてのガイドは出典を示して書かれています。遺跡についての記述はお金で左右されません。どんな支払いも内容や順位を変えることはありません。', footer_contact: 'お問い合わせ', footer_privacy: 'プライバシー',
      footer_copy: '© 2026 Anatolia Guides · 独立系文化メディア', footer_count: '128の考古遺跡 · アナトリアの7地方',
      saved_title: 'フィールドノートと保存済み', saved_sub: 'あなただけの読書・探訪リスト', credits: '写真クレジット',
      search_hero: '128の遺跡を検索：エフェソス、マグネシア、ギョベクリ・テペ…', search_idx: '遺跡名、都市、時代、地方で絞り込み…',
      sites: '遺跡', read: 'ガイドを開く →', soon: 'ガイド準備中', soon_short: '近日公開',
      no_saved: '保存した遺跡はまだありません。☆を押して追加してください。', unesco: 'ユネスコ',
      filter: { quiet: '静かで人の少ない遺跡', coastal: '海と石が出会う場所', theatres: '壮大な古代劇場', neolithic: '人類の夜明け', unesco: 'ユネスコ世界遺産' },
      ready_note: n => `128のガイドのうち${n}件を公開中。毎週追加しています。`,
    },
  };
  const ERA_LABEL = {
    en: { Neolithic: 'Neolithic & Taş Tepeler', Hittite: 'Hittite Empire', Phrygian: 'Phrygian & Lydian', Ionian: 'Ionian, Carian & Lycian', Hellenistic: 'Hellenistic Kingdoms', Roman: 'Roman Asia', Byzantine: 'Byzantine & Medieval', Seljuk: 'Seljuks & Beyliks', Ottoman: 'Ottoman Empire' },
    tr: { Neolithic: 'Neolitik & Taş Tepeler', Hittite: 'Hitit İmparatorluğu', Phrygian: 'Frig & Lidya', Ionian: 'İyonya, Karya & Likya', Hellenistic: 'Helenistik Krallıklar', Roman: 'Roma Asya’sı', Byzantine: 'Bizans & Orta Çağ', Seljuk: 'Selçuklu & Beylikler', Ottoman: 'Osmanlı İmparatorluğu' },
    de: { Neolithic: 'Neolithikum & Taş Tepeler', Hittite: 'Hethiterreich', Phrygian: 'Phryger & Lyder', Ionian: 'Ionien, Karien & Lykien', Hellenistic: 'Hellenistische Königreiche', Roman: 'Römische Provinz Asia', Byzantine: 'Byzanz & Mittelalter', Seljuk: 'Seldschuken & Beyliks', Ottoman: 'Osmanisches Reich' },
    ru: { Neolithic: 'Неолит и Таш-Тепелер', Hittite: 'Хеттская держава', Phrygian: 'Фригия и Лидия', Ionian: 'Иония, Кария и Ликия', Hellenistic: 'Эллинистические царства', Roman: 'Римская Азия', Byzantine: 'Византия и Средневековье', Seljuk: 'Сельджуки и бейлики', Ottoman: 'Османская империя' },
    ja: { Neolithic: '新石器時代とタシュ・テペレル', Hittite: 'ヒッタイト帝国', Phrygian: 'フリュギアとリュディア', Ionian: 'イオニア、カリア、リュキア', Hellenistic: 'ヘレニズム諸王国', Roman: 'ローマ属州アシア', Byzantine: 'ビザンツと中世', Seljuk: 'セルジューク朝と君侯国', Ottoman: 'オスマン帝国' },
  };
  const t = k => i18n[currentLang][k];
  const yerelAlan = (s, f) => (s[f + '_' + currentLang] != null ? s[f + '_' + currentLang] : (currentLang === 'tr' ? s[f + '_tr'] : s[f + '_en']));
  const siteUrl = s => { if (!s.ready) return null; if (currentLang === 'tr') return `/${s.slug}/`; return (s.langs || []).includes(currentLang) ? `/${currentLang}/${s.slug}/` : `/en/${s.slug}/`; };
  const nameOf = s => yerelAlan(s, 'name') || s.name_en;
  const regionOf = s => currentLang === 'tr' ? s.region_tr : (currentLang === 'en' ? s.region : (s['region_' + currentLang] || s.region));
  const photo = (slug, w) => { const s = SITES.find(x => x.slug === slug); return s && s.image ? s.image.replace(/([?&](?:width|w_)=?)\d+/, (m, a) => a + w).replace(/w_\d+/, 'w_' + w) : ''; };
  const norm = v => String(v || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');

  function setLanguage(lang) {
    currentLang = lang; store.set('ag_lang', lang);
    document.documentElement.lang = lang;
    if (lang === 'ja' && !document.getElementById('font-ja')) {
      const l = document.createElement('link'); l.id = 'font-ja'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&family=Noto+Serif+JP:wght@400;500;600&display=swap';
      document.head.appendChild(l);
      const st = document.createElement('style');
      st.textContent = 'html[lang=ja] body{font-family:"Noto Sans JP","Plus Jakarta Sans",sans-serif}html[lang=ja] .font-serif-display,html[lang=ja] .font-serif{font-family:"Noto Serif JP",serif;letter-spacing:.02em}html[lang=ja] .italic{font-style:normal}';
      document.head.appendChild(st);
    }
    const on = 'px-2.5 py-1 rounded-full bg-olive text-travertine transition', off = 'px-2.5 py-1 rounded-full transition';
    LANGS.forEach(l => { const b = document.getElementById('btn-lang-' + l); if (b) b.className = lang === l ? on : off; });
    const ls = document.getElementById('lang-select'); if (ls) ls.value = lang;
    document.querySelectorAll('#region-filter option').forEach(o => { if (o.value === 'all') return; const s = SITES.find(x => x.region === o.value); if (s) o.textContent = lang === 'en' ? o.value : regionOf(s); });
    document.querySelectorAll('[data-i18n]').forEach(el => { const v = t(el.getAttribute('data-i18n')); if (typeof v === 'string') el.textContent = v; });
    window.agT = t; window.agLang = lang; document.dispatchEvent(new CustomEvent('ag-lang', { detail: lang }));
    document.getElementById('hero-search').placeholder = t('search_hero');
    document.getElementById('index-search').placeholder = t('search_idx');
    renderFeatured();
    const note = document.getElementById('ready-note'); if (note) note.textContent = t('ready_note')(READY);
    renderSites(); renderSaved(); renderMapMarkers();
    setFilmLang();
  }

  // Kısa film: dile göre seslendirme (TR/EN); tıklayınca oynar
  const FILMS = {
    anadolu: { file: 'anadolu', poster: '/assets/film/anadolu-poster.jpg', label: 'film_label_1', place: 'film_1_place', title: 'film_troy_title', desc: 'film_troy_desc' },
    efes: { file: 'efes', poster: '/assets/film/efes-poster.jpg', label: 'film_label_efes', place: 'film_efes_place', title: 'film_efes_title', desc: 'film_efes_desc' },
    kapadokya: { file: 'kapadokya', poster: '/assets/film/kapadokya-poster.jpg', label: 'film_label_kap', place: 'film_kap_place', title: 'film_kap_title', desc: 'film_kap_desc' },
    istanbul: { file: 'istanbul', poster: '/assets/film/istanbul-poster.jpg', label: 'film_label_ist', place: 'film_ist_place', title: 'film_ist_title', desc: 'film_ist_desc' },
    side: { file: 'side', poster: '/assets/film/side-poster.jpg', label: 'film_label_side', place: 'film_side_place', title: 'film_side_title', desc: 'film_side_desc', credit: 'film_side_credit' },
    noel: { file: 'noel', poster: '/assets/film/noel-poster.jpg', label: 'film_label_noel', place: 'film_noel_place', title: 'film_noel_title', desc: 'film_noel_desc', credit: 'film_noel_credit' },
  };
  const FILM_LANGS = ['tr', 'en', 'de', 'ru', 'ja']; // seslendirmesi olan diller; diğerlerinde EN oynar
  let activeFilm = 'anadolu';
  function setFilmLang() {
    const v = document.getElementById('film-1-video'); if (!v) return;
    const src = '/assets/film/' + FILMS[activeFilm].file + '-' + (FILM_LANGS.includes(currentLang) ? currentLang : 'en') + '.mp4';
    if (v.getAttribute('src') !== src) { const playing = !v.paused; v.setAttribute('src', src); if (playing) v.play(); }
  }
  // Yan sütun: oynatıcıda olmayan bütün filmler kart olarak (tıklayınca ana oynatıcıya geçer)
  function renderFilmAlts() {
    const box = document.getElementById('film-alts'); if (!box) return;
    box.innerHTML = Object.keys(FILMS).filter(k => k !== activeFilm).map(k => { const f = FILMS[k]; return `
          <button type="button" data-film="${k}" class="film-alt w-full text-left p-3 rounded-xl bg-travertine/5 border border-travertine/10 hover:border-travertine/40 transition flex gap-4 items-center group/alt">
            <span class="relative shrink-0 w-28 aspect-video rounded-lg overflow-hidden bg-black">
              <img src="${f.poster}" alt="" class="w-full h-full object-cover" loading="lazy">
              <span class="absolute inset-0 flex items-center justify-center"><span class="w-8 h-8 rounded-full bg-travertine/90 text-olive flex items-center justify-center group-hover/alt:scale-110 transition"><svg viewBox="0 0 24 24" class="w-4 h-4 ml-0.5" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></span>
            </span>
            <span class="min-w-0">
              <span class="block text-[10px] tracking-[0.2em] uppercase text-sand/60" data-i18n="${f.label}">${esc(t(f.label))}</span>
              <span class="block font-serif-display text-xl mt-1 leading-snug" data-i18n="${f.title}">${esc(t(f.title))}</span>
            </span>
          </button>`; }).join('');
  }
  function showFilm(key) {
    activeFilm = key; const f = FILMS[key];
    const set = (id, k) => { const el = document.getElementById(id); if (el) { el.setAttribute('data-i18n', k); el.textContent = t(k); } };
    set('film-main-label', f.label); set('film-main-place', f.place); set('film-main-title', f.title); set('film-main-desc', f.desc);
    const cr = document.getElementById('film-main-credit'); if (cr) { if (f.credit) { cr.setAttribute('data-i18n', f.credit); cr.textContent = t(f.credit); cr.classList.remove('hidden'); } else { cr.removeAttribute('data-i18n'); cr.textContent = ''; cr.classList.add('hidden'); } }
    renderFilmAlts();
    const v = document.getElementById('film-1-video'); v.pause(); v.poster = f.poster; v.removeAttribute('src'); setFilmLang();
  }
  (function () {
    const v = document.getElementById('film-1-video'), b = document.getElementById('film-1-play'); if (!v || !b) return;
    b.addEventListener('click', () => { b.classList.add('hidden'); v.controls = true; v.play(); });
    v.addEventListener('ended', () => { v.controls = false; v.load(); b.classList.remove('hidden'); });
    renderFilmAlts();
    const box = document.getElementById('film-alts');
    if (box) box.addEventListener('click', e => {
      const btn = e.target.closest('[data-film]'); if (!btn) return;
      showFilm(btn.getAttribute('data-film'));
      b.classList.add('hidden'); v.controls = true; v.play();
      document.getElementById('film-1').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  })();

  // Haftanın rehberi: fotoğrafı bol, hazır rehberler arasından her hafta (pazartesi) sıradaki
  const FEAT_POOL = SITES.filter(s => s.ready && s.photos >= 5 && s.stats_tr);
  const weekNo = Math.floor((Date.now() / 86400000 + 3) / 7); // 1 Ocak 1970 perşembe; +3 ile hafta pazartesi başlar
  const FEAT = FEAT_POOL.length ? FEAT_POOL[weekNo % FEAT_POOL.length] : SITES.find(s => s.slug === 'magnesia');
  function renderFeatured() {
    if (!FEAT) return;
    const tr = currentLang === 'tr';
    document.getElementById('feat-title').textContent = nameOf(FEAT);
    document.getElementById('feat-desc').textContent = yerelAlan(FEAT, 'intro') || yerelAlan(FEAT, 'summary') || FEAT.intro_en;
    document.getElementById('feat-stats').innerHTML = (yerelAlan(FEAT, 'stats') || FEAT.stats_en || []).map(x =>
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
  (function () {
    const tr = document.getElementById('tl-track'); if (!tr) return;
    const prev = document.getElementById('tl-prev'), next = document.getElementById('tl-next'), fade = document.getElementById('tl-fade');
    const step = () => Math.max(220, tr.clientWidth * 0.8);
    const upd = () => {
      const max = tr.scrollWidth - tr.clientWidth - 2;
      prev.disabled = tr.scrollLeft <= 2; next.disabled = tr.scrollLeft >= max;
      const none = max <= 0; prev.parentElement.style.display = none ? 'none' : '';
      if (fade) fade.style.opacity = tr.scrollLeft >= max ? '0' : '1';
    };
    prev.addEventListener('click', () => tr.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => tr.scrollBy({ left: step(), behavior: 'smooth' }));
    tr.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
    // fareyle sürükleyerek kaydırma (masaüstü)
    let down = false, sx = 0, sl = 0, moved = false;
    tr.addEventListener('mousedown', e => { down = true; moved = false; sx = e.pageX; sl = tr.scrollLeft; tr.style.scrollBehavior = 'auto'; });
    window.addEventListener('mouseup', () => { down = false; tr.style.scrollBehavior = ''; });
    tr.addEventListener('mousemove', e => { if (!down) return; const dx = e.pageX - sx; if (Math.abs(dx) > 5) moved = true; tr.scrollLeft = sl - dx; });
    tr.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    upd(); setTimeout(upd, 500);
  })();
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
      if (q && !norm([s.name_en, s.name_tr, s.name_de, s.name_ru, s.name_ja, s.city, s.era_en, s.era_tr, yerelAlan(s, 'era'), s.region, s.region_tr, regionOf(s), s.keywords || ''].join(' ')).includes(q)) return false;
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
            <span class="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-olive/80 text-travertine text-[10px] tracking-wider uppercase">${esc(regionOf(s))}${s.unesco ? ' · UNESCO' : ''}</span>
          </div>
          <div class="p-6 flex-1 flex flex-col">
            <div class="text-[10px] tracking-[0.18em] uppercase text-bronze mb-1">${esc(yerelAlan(s, 'era') || s.era_en)}</div>
            <a href="${url}" class="font-serif-display text-2xl text-olive group-hover:text-terracotta transition">${esc(name)}</a>
            <p class="text-xs text-stone leading-relaxed mt-2 mb-5 flex-1">${esc(yerelAlan(s, 'summary') || s.summary_en)}</p>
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
        const meta = `${esc(regionOf(s))} · ${esc(s.city)}`;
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
    window.agAtlas = () => ({ map, markersLayer });
    renderMapMarkers();
  }
  function renderMapMarkers() {
    if (!markersLayer) return;
    markersLayer.clearLayers();
    SITES.forEach(s => {
      if (s.lat == null) return;
      const url = siteUrl(s);
      const link = url ? `<a href="${url}" style="color:#87652C;font-size:11px;font-weight:600">${t('read')}</a>` : `<span style="font-size:11px;color:#888">${t('soon')}</span>`;
      L.circleMarker([s.lat, s.lng], { radius: s.ready ? 6 : 4, fillColor: s.ready ? '#A8803F' : '#9A9384', color: '#FAF8F4', weight: 1.5, fillOpacity: s.ready ? 0.95 : 0.6 })
        .bindPopup(`<strong>${esc(nameOf(s))}</strong><br/><span style="font-size:11px;color:#666">${esc(s.city)}</span><br/>${link}`)
        .addTo(markersLayer);
    });
  }
  function focusRegion(lat, lng, zoom) { if (window.agZaman) window.agZaman.kapat(); if (map) map.setView([lat, lng], zoom, { animate: true }); }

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
