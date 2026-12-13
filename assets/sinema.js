/* Sinema Modu — bir efsaneyi tam ekranda, müzikle, sahne sahne gösterir (uygulamadaki sinema modunun site sürümü).
   Motor: window.agSinema.ac(baslik, paragraflar[], donusOdagi) — ana sayfa (assets/efsane-ana.js) bunu kullanır.
   Yer sayfalarında: #legend bölümü varsa efsanenin altına düğme ekler, metni sayfadan okur (5 dilde kendiliğinden).
   Müzik sitenin kendi dosyası: /assets/muzik/sinema.mp3 (KVKK: dış sunucudan çalınmaz). */
(function () {
  if (window.agSinema) return;
  var YAZILAR = {
    tr: ['Sinema Modu', 'Kapat', 'Sonraki sahne için dokunun'],
    en: ['Cinema Mode', 'Close', 'Tap for the next scene'],
    de: ['Kinomodus', 'Schließen', 'Für die nächste Szene tippen'],
    ru: ['Режим кино', 'Закрыть', 'Нажмите, чтобы перейти дальше'],
    ja: ['シネマモード', '閉じる', 'タップで次の場面へ']
  };
  function dilAl() { return (document.documentElement.lang || 'tr').slice(0, 2); }
  function yazi() { return YAZILAR[dilAl()] || YAZILAR.en; }

  var css = document.createElement('style');
  css.textContent =
    '.sin-btn{display:inline-flex;align-items:center;gap:8px;margin-top:14px;padding:11px 20px;border-radius:999px;border:none;background:#2B2722;color:#C9A96A;font-weight:600;font-size:14px;cursor:pointer;transition:transform .2s}' +
    '.sin-btn:hover{transform:translateY(-1px)}.sin-btn svg{width:15px;height:15px;fill:currentColor}' +
    '.sin-ekran{position:fixed;inset:0;background:#0A0806;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px;opacity:0;pointer-events:none;transition:opacity .8s}' +
    '.sin-ekran.aktif{opacity:1;pointer-events:all}' +
    '.sin-dokunma{position:absolute;inset:0;z-index:1;cursor:pointer}' +
    '.sin-baslik{font-family:Cinzel,Georgia,serif;font-size:14px;color:#C9A96A;letter-spacing:4px;text-transform:uppercase;text-align:center;opacity:0;transform:translateY(10px);transition:opacity .8s,transform .8s;max-width:620px}' +
    '.sin-ayrac{width:60px;height:1px;background:linear-gradient(to right,transparent,#C9A96A,transparent);margin:22px auto;opacity:0;transition:opacity 1s}' +
    '.sin-cumle{font-family:"Cormorant Garamond","Noto Serif JP",Georgia,serif;font-style:italic;font-size:clamp(21px,2.6vw,30px);color:#F5E6D0;line-height:1.7;text-align:center;max-width:680px;opacity:0;transform:translateY(16px);transition:opacity 1s,transform 1s}' +
    'html[lang=ja] .sin-cumle{font-style:normal}' +
    '.sin-baslik.g,.sin-cumle.g{opacity:1;transform:none}.sin-ayrac.g{opacity:1}' +
    '.sin-ilerleme{position:absolute;bottom:52px;left:50%;transform:translateX(-50%);display:flex;gap:6px;z-index:2}' +
    '.sin-nokta{width:5px;height:5px;border-radius:50%;background:#C9A96A;opacity:.3;transition:opacity .3s}.sin-nokta.a{opacity:1}' +
    '.sin-ipucu{position:absolute;bottom:22px;left:0;right:0;text-align:center;font-size:12px;color:rgba(245,230,208,.4);z-index:2}' +
    '.sin-kapat{position:absolute;top:22px;right:22px;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#F5E6D0;font-size:18px;cursor:pointer;z-index:3}' +
    '@media (prefers-reduced-motion:reduce){.sin-ekran,.sin-baslik,.sin-cumle,.sin-ayrac{transition:none}}';
  document.head.appendChild(css);

  var ekran = document.createElement('div');
  ekran.className = 'sin-ekran';
  ekran.setAttribute('role', 'dialog');
  ekran.setAttribute('aria-modal', 'true');
  ekran.innerHTML = '<div class="sin-dokunma"></div><button type="button" class="sin-kapat">✕</button>' +
    '<div class="sin-baslik"></div><div class="sin-ayrac"></div><div class="sin-cumle" aria-live="polite"></div>' +
    '<div class="sin-ilerleme"></div><div class="sin-ipucu"></div>';
  var eklendi = false;
  var eBaslik = ekran.querySelector('.sin-baslik'), eAyrac = ekran.querySelector('.sin-ayrac'),
      eCumle = ekran.querySelector('.sin-cumle'), eIler = ekran.querySelector('.sin-ilerleme'),
      eKapat = ekran.querySelector('.sin-kapat'), eIpucu = ekran.querySelector('.sin-ipucu');

  var sahneler = [], baslik = '', sira = 0, zaman = null, muzik = null, sesAcma = null, donus = null;

  // Cümlelere böl: . ! ? ancak ardından boşluk ya da metin sonu gelirse (anatoliaguides.com, 1.5 gibi yerler bölünmez); 。！？ her zaman.
  function cumleler(t) {
    var out = [], bas = 0, kapanis = '"\'”»」』)';
    for (var i = 0; i < t.length; i++) {
      var ch = t[i];
      if ('。！？'.indexOf(ch) >= 0 || '.!?'.indexOf(ch) >= 0) {
        var j = i + 1;
        while (j < t.length && ('.!?。！？'.indexOf(t[j]) >= 0 || kapanis.indexOf(t[j]) >= 0)) j++;
        if ('。！？'.indexOf(ch) >= 0 || j >= t.length || /\s/.test(t[j])) {
          out.push(t.slice(bas, j)); bas = j; i = j - 1;
        }
      }
    }
    if (t.slice(bas).trim()) out.push(t.slice(bas));
    return out.map(function (x) { return x.trim(); }).filter(Boolean);
  }

  function sahneleriKur(paragraflar) {
    var dil = dilAl(), sonuc = [];
    var sinir = dil === 'ja' ? 90 : 230;
    paragraflar.forEach(function (t) {
      t = String(t || '').trim();
      if (!t) return;
      var c = cumleler(t);
      // En fazla iki cümle; ikisi birlikte çok uzunsa tek cümle (telefonda ekrana sığsın)
      for (var i = 0; i < c.length; ) {
        var g = c[i].trim(), ikinci = c[i + 1] ? c[i + 1].trim() : '';
        if (ikinci && (g + ' ' + ikinci).length <= sinir) { g += ' ' + ikinci; i += 2; } else { i += 1; }
        g = g.replace(/\s+/g, ' ').trim();
        if (g) sonuc.push(g);
      }
    });
    return sonuc;
  }

  function goster(i) {
    if (i >= sahneler.length) { kapat(); return; }
    sira = i;
    eCumle.classList.remove('g');
    setTimeout(function () {
      if (i === 0) {
        eBaslik.textContent = baslik;
        setTimeout(function () { eBaslik.classList.add('g'); }, 100);
        setTimeout(function () { eAyrac.classList.add('g'); }, 400);
      }
      eCumle.textContent = sahneler[i];
      setTimeout(function () { eCumle.classList.add('g'); }, i === 0 ? 700 : 200);
      Array.prototype.forEach.call(eIler.children, function (n, k) { n.classList.toggle('a', k === i); });
      clearTimeout(zaman);
      // Uzun cümlelere biraz daha süre
      zaman = setTimeout(function () { goster(i + 1); }, Math.max(6000, Math.min(11000, sahneler[i].length * 55)));
    }, 400);
  }

  function ac(b, paragraflar, donusOdagi) {
    sahneler = sahneleriKur(paragraflar || []);
    if (!sahneler.length) return;
    if (!eklendi) { document.body.appendChild(ekran); eklendi = true; }
    var y = yazi();
    ekran.setAttribute('aria-label', y[0]);
    eKapat.setAttribute('aria-label', y[1]);
    eIpucu.textContent = y[2];
    baslik = String(b || '').trim();
    donus = donusOdagi || null;
    clearTimeout(zaman);
    eBaslik.classList.remove('g'); eAyrac.classList.remove('g'); eCumle.classList.remove('g');
    eIler.innerHTML = sahneler.map(function () { return '<div class="sin-nokta"></div>'; }).join('');
    if (!muzik) { muzik = new Audio('/assets/muzik/sinema.mp3'); muzik.loop = true; muzik.preload = 'none'; }
    muzik.volume = 0;
    try { muzik.currentTime = 0; } catch (e) {}
    var p = muzik.play(); if (p && p.catch) p.catch(function () {});
    clearInterval(sesAcma);
    var v = 0;
    sesAcma = setInterval(function () { v = Math.min(v + 0.03, 0.4); muzik.volume = v; if (v >= 0.4) clearInterval(sesAcma); }, 100);
    ekran.classList.add('aktif');
    document.documentElement.style.overflow = 'hidden';
    eKapat.focus();
    setTimeout(function () { goster(0); }, 300);
  }

  function kapat() {
    clearTimeout(zaman);
    clearInterval(sesAcma);
    ekran.classList.remove('aktif');
    document.documentElement.style.overflow = '';
    eBaslik.classList.remove('g'); eAyrac.classList.remove('g'); eCumle.classList.remove('g');
    if (muzik && !muzik.paused) {
      var v = muzik.volume;
      var kis = setInterval(function () { v = Math.max(v - 0.04, 0); muzik.volume = v; if (v <= 0) { muzik.pause(); clearInterval(kis); } }, 80);
    }
    if (donus && donus.focus) donus.focus();
  }

  function sonraki() { clearTimeout(zaman); eCumle.classList.remove('g'); setTimeout(function () { goster(sira + 1); }, 300); }

  eKapat.addEventListener('click', kapat);
  ekran.querySelector('.sin-dokunma').addEventListener('click', sonraki);
  document.addEventListener('keydown', function (e) {
    if (!ekran.classList.contains('aktif')) return;
    if (e.key === 'Escape') kapat();
    else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { if (e.target !== eKapat) { e.preventDefault(); sonraki(); } }
  });

  window.agSinema = { ac: ac, kapat: kapat, yazi: yazi };

  // Yer sayfası: efsanenin altına düğme
  var bolum = document.getElementById('legend');
  if (!bolum) return;
  var baslikEl = bolum.querySelector('h2');
  var parEls = bolum.querySelectorAll('.m-devam > p');
  if (!baslikEl || !parEls.length) return;
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sin-btn';
  btn.innerHTML = '<svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20"/></svg><span></span>';
  btn.lastChild.textContent = yazi()[0];
  var kutu = bolum.querySelector('.m-devam');
  kutu.parentNode.insertBefore(btn, kutu.nextSibling);
  btn.addEventListener('click', function () {
    ac(baslikEl.textContent, Array.prototype.map.call(parEls, function (p) { return p.textContent; }), btn);
  });
})();
