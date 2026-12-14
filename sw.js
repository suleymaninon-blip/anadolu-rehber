// Anatolia Guides — çevrimdışı kullanım (service worker).
// Önbellekler:
//   ag-kayit-v1  : kullanıcının "Çevrimdışı kaydet" dediği yer sayfaları ve fotoğrafları (assets/cevrimdisi.js doldurur)
//   ag-sayfa-v1  : son gezilen sayfaların HTML'i (en fazla 40), fotoğrafsız
//   ag-statik-v1 : CSS/JS, yazı tipleri, Leaflet
// Sayfalar ve sitenin kendi dosyaları ÖNCE AĞDAN gelir (güncellemeler hemen görünür); ağ yoksa önbellekten.
const KAYIT = 'ag-kayit-v1', SAYFA = 'ag-sayfa-v1', STATIK = 'ag-statik-v1';
const TEMEL = ['/kayitli/', '/assets/kilit.js', '/assets/cevrimdisi.js', '/yerler/site.css', '/assets/ikon-192.png', '/manifest.webmanifest'];
const ATLA = /^\/(admin-panel\.html|uygulama\.html)/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(STATIK).then(c => Promise.all(TEMEL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  const keep = [KAYIT, SAYFA, STATIK];
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ag-') && !keep.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const anahtar = url => { const u = new URL(url); return u.origin + u.pathname; };
const zamanAsimi = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('zaman')), ms); p.then(r => { clearTimeout(t); ok(r); }, er => { clearTimeout(t); no(er); }); });

async function sayfa(req) {
  const key = anahtar(req.url);
  const agdan = fetch(req).then(async r => {
    if (r.ok && !r.redirected) {
      const kayit = await caches.open(KAYIT);
      if (await kayit.match(key)) kayit.put(key, r.clone());
      const c = await caches.open(SAYFA);
      await c.put(key, r.clone());
      c.keys().then(ks => { if (ks.length > 40) ks.slice(0, ks.length - 40).forEach(k => c.delete(k)); });
    }
    return r;
  });
  agdan.catch(() => {});
  try {
    // Ören yerinde zayıf sinyal: 7 sn içinde yanıt gelmezse kayıtlı kopyayı göster
    return await zamanAsimi(agdan, 7000);
  } catch (e) {
    const eski = await caches.match(key);
    if (eski) return eski;
    try { return await agdan; } catch (e2) {}
    return (await caches.match(location.origin + '/kayitli/')) || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}

async function agOnce(req) {
  try {
    const r = await fetch(req);
    if (r.ok) { const c = await caches.open(STATIK); c.put(anahtar(req.url), r.clone()); }
    return r;
  } catch (e) {
    const eski = await caches.match(anahtar(req.url));
    if (eski) return eski;
    throw e;
  }
}

async function onbellekOnce(req, sakla) {
  const eski = await caches.match(req, { ignoreVary: true });
  if (eski) return eski;
  const r = await fetch(req);
  if (sakla && (r.ok || r.type === 'opaque')) { const c = await caches.open(STATIK); c.put(req, r.clone()); }
  return r;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (ATLA.test(u.pathname) || u.pathname.startsWith('/assets/film/') || u.pathname.startsWith('/assets/muzik/') || u.pathname.startsWith('/assets/sesli-rehber/') || u.pathname === '/sw.js') return;
    if (req.mode === 'navigate') return e.respondWith(sayfa(req));
    // Yazı tipleri ve Leaflet artık sitenin kendi dosyaları (13 Aralık 2026); değişmedikleri için önce önbellekten
    if (/^\/assets\/(fonts|leaflet)\//.test(u.pathname)) return e.respondWith(onbellekOnce(req, true));
    if (/\.(css|js|json|webmanifest|png|jpg|svg|webp)$/.test(u.pathname)) return e.respondWith(agOnce(req));
    return;
  }
  if (/^(fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com)$/.test(u.hostname)) return e.respondWith(onbellekOnce(req, true));
  // Fotoğraflar: yalnızca kaydedilmiş sayfalarınkiler önbellekte; yoksa normal ağ isteği
  if (req.destination === 'image') return e.respondWith(caches.match(req, { ignoreVary: true }).then(r => r || fetch(req)));
});
