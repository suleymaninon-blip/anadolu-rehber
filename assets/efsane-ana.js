/* Ana sayfa: "Efsaneler · Sinema Modu" bölümü.
   Öne çıkan efsaneler kart olarak gösterilir; tıklanınca assets/sinema.js motoruyla (window.agSinema) tam ekran oynar.
   Metinler /assets/efsaneler/<dil>.json'dan gelir (derle.py efsane_listesi() üretir; yer sayfalarının legend bölümü). */
(function () {
  var bolum = document.getElementById('efsaneler');
  if (!bolum) return;
  var SECILI = ['truva', 'efes', 'gordion', 'midas-sehri', 'patara', 'olympos'];
  var YAZI = {
    tr: ['EFSANELER · SİNEMA MODU', 'Anadolu’nun Efsaneleri', 'Bir efsane seçin; ekran kararsın, müzik başlasın, hikâye sahne sahne anlatılsın.', 'Rastgele bir efsane', 'Rehberi oku', 'İzle'],
    en: ['LEGENDS · CINEMA MODE', 'Legends of Anatolia', 'Pick a legend: the screen dims, the music begins and the story unfolds scene by scene.', 'A random legend', 'Read the guide', 'Watch'],
    de: ['LEGENDEN · KINOMODUS', 'Legenden Anatoliens', 'Wählen Sie eine Legende: Der Bildschirm wird dunkel, die Musik beginnt, und die Geschichte entfaltet sich Szene für Szene.', 'Eine zufällige Legende', 'Reiseführer lesen', 'Ansehen'],
    ru: ['ЛЕГЕНДЫ · РЕЖИМ КИНО', 'Легенды Анатолии', 'Выберите легенду: экран погаснет, зазвучит музыка, и история развернётся сцена за сценой.', 'Случайная легенда', 'Читать путеводитель', 'Смотреть'],
    ja: ['伝説 · シネマモード', 'アナトリアの伝説', '伝説を選ぶと画面が暗くなり、音楽とともに物語が場面ごとに語られます。', 'ランダムな伝説', 'ガイドを読む', '見る']
  };
  var veri = {}, yukleniyor = {};

  function dil() { return window.agLang || document.documentElement.lang || 'tr'; }
  function yazi() { return YAZI[dil()] || YAZI.en; }
  function yerler() { return window.ANATOLIA_SITES_DATA || []; }
  function yer(slug) { return yerler().find(function (s) { return s.slug === slug; }); }
  function ad(s) { var l = dil(); return s['name_' + l] || s.name_en || s.name_tr; }
  function adres(s) {
    var l = dil();
    if (l === 'tr') return '/' + s.slug + '/';
    return '/' + ((s.langs || []).indexOf(l) >= 0 ? l : 'en') + '/' + s.slug + '/';
  }
  function kac(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function yukle(l) {
    if (veri[l]) return Promise.resolve(veri[l]);
    if (!yukleniyor[l]) {
      yukleniyor[l] = fetch('/assets/efsaneler/' + l + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { veri[l] = j; return j; })
        .catch(function (e) { delete yukleniyor[l]; throw e; });
    }
    return yukleniyor[l];
  }

  function oynat(slug, dugme) {
    var l = dil();
    yukle(l).then(function (j) {
      var e = j[slug];
      if (!e || !window.agSinema) return;
      window.agSinema.ac(e[0], String(e[1]).split(/\n\s*\n/), dugme);
    }).catch(function () {});
  }

  var css = document.createElement('style');
  css.textContent =
    '#efsaneler .ef-izgara{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}' +
    '@media (max-width:900px){#efsaneler .ef-izgara{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '@media (max-width:639px){#efsaneler .ef-izgara{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin:0 -20px;padding:0 20px 6px;scroll-padding:0 20px;scrollbar-width:none}#efsaneler .ef-izgara::-webkit-scrollbar{display:none}#efsaneler .ef-kart{flex:0 0 78%;scroll-snap-align:start}}' +
    '#efsaneler .ef-kart{position:relative;display:block;width:100%;aspect-ratio:4/3;border-radius:16px;overflow:hidden;background:#2B2722;border:none;padding:0;cursor:pointer;text-align:left;color:#F3EEE4}' +
    '#efsaneler .ef-kart img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s;opacity:.85}' +
    '#efsaneler .ef-kart:hover img{transform:scale(1.05)}' +
    '#efsaneler .ef-kart::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(20,16,12,.92),rgba(20,16,12,.25) 55%,rgba(20,16,12,.1))}' +
    '#efsaneler .ef-ic{position:absolute;left:0;right:0;bottom:0;padding:18px 18px 16px;z-index:1}' +
    '#efsaneler .ef-yer{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#C9A96A}' +
    '#efsaneler .ef-baslik{font-family:"Cormorant Garamond","Noto Serif JP",Georgia,serif;font-size:24px;line-height:1.15;margin-top:4px}' +
    '#efsaneler .ef-oynat{position:absolute;top:14px;right:14px;z-index:1;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(243,238,228,.92);color:#2B2722;font-size:12px;font-weight:600}' +
    '#efsaneler .ef-oynat svg{width:11px;height:11px;fill:currentColor}' +
    '#efsaneler .ef-alt{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:24px}' +
    '#efsaneler .ef-rastgele{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;border:none;background:#2B2722;color:#C9A96A;font-weight:600;font-size:14px;cursor:pointer}' +
    '#efsaneler .ef-rastgele svg{width:15px;height:15px;fill:currentColor}' +
    '#efsaneler .ef-link{font-size:12px;color:#87652C;text-decoration:underline;text-underline-offset:3px}';
  document.head.appendChild(css);

  bolum.innerHTML =
    '<div class="max-w-7xl mx-auto px-5 sm:px-8">' +
    '<div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">' +
    '<div><p class="text-[11px] tracking-[0.22em] uppercase text-bronze mb-2 ef-y0"></p>' +
    '<h2 class="font-serif-display text-4xl sm:text-5xl text-olive ef-y1"></h2></div>' +
    '<p class="text-sm text-stone max-w-md font-light ef-y2"></p></div>' +
    '<div class="ef-izgara"></div>' +
    '<div class="ef-alt"><button type="button" class="ef-rastgele"><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20"/></svg><span class="ef-y3"></span></button>' +
    '<span class="ef-link-kutu"></span></div></div>';

  var izgara = bolum.querySelector('.ef-izgara');
  var sonRastgele = null;

  function ciz() {
    var y = yazi(), l = dil();
    bolum.querySelector('.ef-y0').textContent = y[0];
    bolum.querySelector('.ef-y1').textContent = y[1];
    bolum.querySelector('.ef-y2').textContent = y[2];
    bolum.querySelector('.ef-y3').textContent = y[3];
    var j = veri[l] || {};
    izgara.innerHTML = SECILI.map(function (slug) {
      var s = yer(slug); if (!s) return '';
      var baslik = j[slug] ? j[slug][0] : '';
      return '<button type="button" class="ef-kart" data-slug="' + slug + '">' +
        (s.image ? '<img src="' + kac(s.image) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : '') +
        '<span class="ef-oynat"><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20"/></svg>' + kac(y[5]) + '</span>' +
        '<span class="ef-ic"><span class="ef-yer">' + kac(ad(s)) + '</span><span class="ef-baslik" style="display:block">' + kac(baslik || ad(s)) + '</span></span>' +
        '</button>';
    }).join('');
    linkGuncelle();
  }

  function linkGuncelle() {
    var kutu = bolum.querySelector('.ef-link-kutu');
    var s = sonRastgele && yer(sonRastgele);
    var j = veri[dil()] || {};
    if (!s || !j[sonRastgele]) { kutu.innerHTML = ''; return; }
    kutu.innerHTML = '<a class="ef-link" href="' + adres(s) + '#legend">' + kac(j[sonRastgele][0]) + ' · ' + kac(ad(s)) + ' — ' + kac(yazi()[4]) + ' →</a>';
  }

  izgara.addEventListener('click', function (e) {
    var k = e.target.closest('.ef-kart');
    if (k) oynat(k.getAttribute('data-slug'), k);
  });
  bolum.querySelector('.ef-rastgele').addEventListener('click', function (e) {
    var btn = e.currentTarget, l = dil();
    yukle(l).then(function (j) {
      var hazir = Object.keys(j).filter(function (s) { return yer(s); });
      if (!hazir.length) return;
      var s; do { s = hazir[Math.floor(Math.random() * hazir.length)]; } while (hazir.length > 1 && s === sonRastgele);
      sonRastgele = s;
      linkGuncelle();
      oynat(s, btn);
    }).catch(function () {});
  });

  function dilDegisti() {
    ciz();
    var l = dil();
    yukle(l).then(function () { if (dil() === l) ciz(); }).catch(function () {});
  }
  document.addEventListener('ag-lang', dilDegisti);

  // Veri yalnız bölüm ekrana yaklaşınca indirilir
  ciz();
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (g) {
      if (g.some(function (x) { return x.isIntersecting; })) { io.disconnect(); dilDegisti(); }
    }, { rootMargin: '400px' });
    io.observe(bolum);
  } else dilDegisti();
})();
