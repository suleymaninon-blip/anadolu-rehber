/* Anatolia Guides — çevrimdışı kaydetme.
   Her sayfada: service worker'ı (/sw.js) kaydeder.
   Ören yeri sayfasında (#offline-btn varsa): sayfayı, CSS/JS'i ve sayfadaki bütün fotoğrafları
   'ag-kayit-v1' önbelleğine koyar; kayıt listesi localStorage 'ag_kayitli' içinde ( /kayitli/ sayfası okur ).
   Ana sayfada: kayıtlı yer varsa sol altta "Kayıtlı yerlerim" düğmesi gösterir. */
(function () {
  'use strict';
  var KAYIT = 'ag-kayit-v1';
  var desteklenir = 'serviceWorker' in navigator && 'caches' in window;
  if (desteklenir) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }

  var L = {
    tr: { partial: '{n} dosya kaydedilemedi; tekrar kaydetmeyi deneyebilirsin.', save: 'Çevrimdışı kaydet', saving: 'Kaydediliyor… %{p}', saved: '✓ Telefonuna kaydedildi', remove: 'Kaydı sil', list: 'Kayıtlı yerlerim', fail: 'Kaydedilemedi. Bağlantını kontrol edip tekrar dene.', hint: 'Ören yerinde internet olmasa da bu sayfa fotoğraflarıyla açılır. Harita için bağlantı gerekir.', mine: 'Kayıtlı yerlerim' },
    en: { partial: '{n} files could not be saved; you can try saving again.', save: 'Save offline', saving: 'Saving… {p}%', saved: '✓ Saved to this device', remove: 'Remove', list: 'My saved sites', fail: 'Could not save. Check your connection and try again.', hint: 'This page and its photos now open even with no signal at the site. The map needs a connection.', mine: 'My saved sites' },
    de: { partial: '{n} Dateien konnten nicht gespeichert werden; versuchen Sie es erneut.', save: 'Offline speichern', saving: 'Wird gespeichert… {p} %', saved: '✓ Auf diesem Gerät gespeichert', remove: 'Entfernen', list: 'Meine gespeicherten Orte', fail: 'Speichern fehlgeschlagen. Bitte Verbindung prüfen und erneut versuchen.', hint: 'Diese Seite öffnet sich jetzt samt Fotos auch ohne Netz vor Ort. Die Karte braucht eine Verbindung.', mine: 'Gespeicherte Orte' },
    ru: { partial: 'Не удалось сохранить файлов: {n}. Попробуйте ещё раз.', save: 'Сохранить офлайн', saving: 'Сохранение… {p}%', saved: '✓ Сохранено на устройстве', remove: 'Удалить', list: 'Мои сохранённые места', fail: 'Не удалось сохранить. Проверьте соединение и попробуйте ещё раз.', hint: 'Теперь страница с фотографиями откроется даже без связи на месте. Для карты нужен интернет.', mine: 'Сохранённые места' },
    ja: { partial: '{n}個のファイルを保存できませんでした。もう一度お試しください。', save: 'オフライン保存', saving: '保存中… {p}%', saved: '✓ この端末に保存済み', remove: '削除', list: '保存した遺跡', fail: '保存できませんでした。接続を確認して再度お試しください。', hint: '遺跡で電波がなくても、このページと写真を表示できます。地図には接続が必要です。', mine: '保存した遺跡' }
  };
  var lang = (document.documentElement.lang || 'tr').slice(0, 2);
  if (!L[lang]) {
    try { var g = JSON.parse(localStorage.getItem('ag_lang')); if (L[g]) lang = g; else lang = 'en'; } catch (e) { lang = 'en'; }
  }
  var T = L[lang];

  function liste() { try { return JSON.parse(localStorage.getItem('ag_kayitli')) || []; } catch (e) { return []; } }
  function yaz(l) { try { localStorage.setItem('ag_kayitli', JSON.stringify(l)); } catch (e) {} }
  var yol = location.pathname;

  function onbellegeAl(cache, url) {
    var ayni = new URL(url, location.href).origin === location.origin;
    return fetch(url, ayni ? {} : { mode: 'no-cors' }).then(function (r) {
      if (ayni && !r.ok) throw new Error(r.status);
      return cache.put(ayni ? new URL(url, location.href).origin + new URL(url, location.href).pathname : url, r);
    });
  }

  function kaydet(btn, durum) {
    var urls = [location.href.split('#')[0].split('?')[0], '/kayitli/', '/yerler/site.css', '/assets/kilit.js', '/assets/cevrimdisi.js'];
    document.querySelectorAll('link[rel=stylesheet][href]').forEach(function (l) { urls.push(l.href); });
    document.querySelectorAll('script[src]').forEach(function (s) { urls.push(s.src); });
    document.querySelectorAll('img[src]').forEach(function (i) { var s = i.getAttribute('src'); if (s && s.indexOf('data:') !== 0) urls.push(i.src); });
    urls = urls.filter(function (u, i) { return urls.indexOf(u) === i; });
    var bitti = 0, hata = 0;
    btn.disabled = true;
    btn.textContent = T.saving.replace('{p}', 0);
    return caches.open(KAYIT).then(function (cache) {
      var sira = urls.slice();
      function isci() {
        var u = sira.shift(); if (!u) return Promise.resolve();
        return onbellegeAl(cache, u).catch(function () { hata++; }).then(function () {
          bitti++; btn.textContent = T.saving.replace('{p}', Math.round(bitti / urls.length * 100)); return isci();
        });
      }
      return Promise.all([isci(), isci(), isci(), isci()]).then(function () {
        // Sayfanın kendisi önbelleğe girmediyse kayıt başarısızdır
        return cache.match(urls[0]).then(function (m) { if (!m) throw new Error('sayfa'); });
      });
    }).then(function () {
      var l = liste().filter(function (x) { return x.path !== yol; });
      var h1 = document.querySelector('h1');
      var hero = document.querySelector('#hero img');
      l.unshift({ path: yol, name: (h1 ? h1.textContent.trim() : document.title), lang: lang, img: hero ? hero.src : '', t: Date.now(), n: urls.length - hata });
      yaz(l);
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      goster(btn, durum, true);
      if (hata) { var e = document.createElement('div'); e.textContent = T.partial.replace('{n}', hata); e.style.marginTop = '6px'; durum.appendChild(e); }
    }).catch(function () {
      btn.disabled = false; btn.textContent = T.save; durum.hidden = false; durum.textContent = T.fail;
    });
  }

  function sil(btn, durum) {
    caches.open(KAYIT).then(function (c) { return c.delete(location.href.split('#')[0].split('?')[0]); }).then(function () {
      yaz(liste().filter(function (x) { return x.path !== yol; }));
      goster(btn, durum, false);
    });
  }

  function goster(btn, durum, kayitli) {
    btn.disabled = false;
    btn.textContent = kayitli ? T.saved : T.save;
    btn.setAttribute('aria-pressed', kayitli ? 'true' : 'false');
    durum.hidden = !kayitli;
    if (kayitli) {
      durum.innerHTML = '';
      durum.appendChild(document.createTextNode(T.hint + ' '));
      var a = document.createElement('a'); a.href = '/kayitli/'; a.textContent = T.list; a.style.textDecoration = 'underline'; durum.appendChild(a);
      durum.appendChild(document.createTextNode(' · '));
      var s = document.createElement('button'); s.type = 'button'; s.textContent = T.remove; s.style.textDecoration = 'underline';
      s.addEventListener('click', function () { sil(btn, durum); }); durum.appendChild(s);
    }
  }

  function baslat() {
    var btn = document.getElementById('offline-btn');
    if (btn) {
      if (!desteklenir) return;
      var durum = document.getElementById('offline-durum');
      btn.hidden = false;
      var kayitli = liste().some(function (x) { return x.path === yol; });
      goster(btn, durum, kayitli);
      if (kayitli) caches.open(KAYIT).then(function (c) { return c.match(location.href.split('#')[0].split('?')[0]); }).then(function (m) { if (!m) { yaz(liste().filter(function (x) { return x.path !== yol; })); goster(btn, durum, false); } });
      btn.addEventListener('click', function () { kaydet(btn, durum); });
      return;
    }
    // Ana sayfa: kayıtlı yer varsa küçük bir kısayol
    if (yol === '/' && liste().length) {
      var a = document.createElement('a');
      a.href = '/kayitli/';
      a.textContent = '⬇ ' + T.mine + ' (' + liste().length + ')';
      a.setAttribute('style', 'position:fixed;left:16px;bottom:16px;z-index:60;background:#1C1E1B;color:#FAF8F4;padding:10px 16px;border-radius:24px;font:600 13px/1.2 "Plus Jakarta Sans",system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.2)');
      document.body.appendChild(a);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
