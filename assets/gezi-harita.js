/* Anatolia Guides — gezi planı haritası ve canlı konum.
   Yer sayfasındaki #walk-map'e (şablonda, yalnızca içerikte `walkGeo` varsa) durakları ve rotayı çizer.
   "Konumumu göster": telefonun GPS'i (internetsiz de çalışır) ile konumu gösterir, en yakın durağı ve
   sıradakini yazar, listedeki durağı vurgular. Harita karoları yüklenemezse (çevrimdışı) rota yine koyu zeminde çizilir. */
(function () {
  'use strict';
  function baslat() {
    var el = document.getElementById('walk-map');
    if (!el || !window.L) return;
    var geo = JSON.parse(el.dataset.geo), names = JSON.parse(el.dataset.names), T = JSON.parse(el.dataset.t);
    var stops = geo.stops, start = geo.start;
    var YAKIN = 40, UZAK = 2000; // metre

    var map = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
    var yol = (start ? [start] : []).concat(stops);
    L.polyline(yol, { color: '#C49A4E', weight: 4, opacity: 0.9, dashArray: '8 8' }).addTo(map);
    if (start) {
      L.marker(start, { icon: L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15],
        html: '<div style="width:30px;height:30px;border-radius:8px;background:#15181C;border:2px solid #C49A4E;color:#C49A4E;font:700 11px Inter,sans-serif;display:flex;align-items:center;justify-content:center">▶</div>' }) })
        .addTo(map).bindPopup(T.entry);
    }
    var isaretler = stops.map(function (p, i) {
      var m = L.marker(p, { icon: ikon(i, false) }).addTo(map).bindPopup((i + 1) + '. ' + names[i]);
      m.on('click', function () { var li = document.querySelector('.walk-stop[data-i="' + i + '"]'); if (li) li.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
      return m;
    });
    map.fitBounds(L.latLngBounds(yol), { padding: [24, 24] });

    function ikon(i, aktif) {
      return L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15],
        html: '<div style="width:30px;height:30px;border-radius:50%;background:' + (aktif ? '#C49A4E' : '#15181C') + ';border:2px solid #C49A4E;color:' + (aktif ? '#15181C' : '#C49A4E') + ';font:700 13px Inter,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.4)">' + (i + 1) + '</div>' });
    }
    function mesafe(a, b) {
      var R = 6371000, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
      var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
      return 2 * R * Math.asin(Math.sqrt(x));
    }
    var durum = document.getElementById('walk-status'), btn = document.getElementById('walk-locate');
    var izle = null, ben = null, halka = null, aktif = -1, ilk = true;

    function vurgula(i) {
      if (i === aktif) return;
      if (aktif >= 0) isaretler[aktif].setIcon(ikon(aktif, false));
      document.querySelectorAll('.walk-stop').forEach(function (li) {
        var on = +li.dataset.i === i;
        li.style.background = on ? 'rgba(196,154,78,.10)' : '';
        li.style.borderRadius = on ? '16px' : '';
        var n = li.querySelector('.walk-num');
        if (n) { n.style.background = on ? '#C49A4E' : ''; n.style.color = on ? '#15181C' : ''; }
      });
      if (i >= 0) isaretler[i].setIcon(ikon(i, true));
      aktif = i;
    }
    function konum(pos) {
      var p = [pos.coords.latitude, pos.coords.longitude], acc = pos.coords.accuracy || 0;
      if (!ben) {
        ben = L.circleMarker(p, { radius: 8, color: '#fff', weight: 3, fillColor: '#2F7DF6', fillOpacity: 1 }).addTo(map);
        halka = L.circle(p, { radius: acc, color: '#2F7DF6', weight: 1, fillOpacity: 0.12 }).addTo(map);
      } else { ben.setLatLng(p); halka.setLatLng(p).setRadius(acc); }
      var d = stops.map(function (s) { return mesafe(p, s); });
      var i = d.indexOf(Math.min.apply(null, d));
      if (d[i] > UZAK) {
        vurgula(-1);
        durum.textContent = T.far.replace('{d}', (d[i] / 1000).toFixed(d[i] > 10000 ? 0 : 1));
        return;
      }
      if (ilk) { map.fitBounds(L.latLngBounds(yol.concat([p])), { padding: [24, 24] }); ilk = false; }
      vurgula(i);
      var esik = Math.max(YAKIN, Math.min(acc, 60));
      var metin;
      if (d[i] <= esik) {
        metin = T.here.replace('{x}', (i + 1) + '. ' + names[i]);
        metin += ' — ' + (i + 1 < stops.length ? T.next.replace('{x}', (i + 2) + '. ' + names[i + 1]).replace('{d}', Math.round(d[i + 1])) : T.done);
      } else {
        metin = T.near.replace('{x}', (i + 1) + '. ' + names[i]).replace('{d}', Math.round(d[i]));
      }
      durum.textContent = metin;
    }
    function hata(e) {
      durum.textContent = e && e.code === 1 ? T.denied : T.nogps;
      dur();
    }
    function dur() {
      if (izle !== null) navigator.geolocation.clearWatch(izle);
      izle = null; btn.textContent = T.locate;
    }
    btn.addEventListener('click', function () {
      if (izle !== null) { dur(); durum.textContent = ''; vurgula(-1); if (ben) { map.removeLayer(ben); map.removeLayer(halka); ben = halka = null; } ilk = true; return; }
      if (!('geolocation' in navigator)) { durum.textContent = T.nogps; return; }
      durum.textContent = T.wait; btn.textContent = T.stop;
      izle = navigator.geolocation.watchPosition(konum, hata, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
