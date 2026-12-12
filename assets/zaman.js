// Zaman Yolculuğu: ana sayfa atlasında medeniyetlerin doğuşu, göçleri ve etkileşimleri.
// Veri assets/zaman-veri.js (window.AG_ZAMAN). Harita anasayfa.js'ten window.agAtlas() ile alınır.
// Çizim Leaflet haritasının üstündeki bir <canvas>'ta; her karede enlem/boylam piksele çevrildiği için kaydırma/yakınlaştırma bozulmaz.
(function () {
  // İki veri seti aynı motoru paylaşır: 'zaman' (medeniyetler, zaman-veri.js) ve 'miras' (buluşlar ve eserler, miras-veri.js)
  const KUMELER = { zaman: window.AG_ZAMAN, miras: window.AG_MIRAS };
  if (!KUMELER.zaman && !KUMELER.miras) return;
  let aktif = 'zaman', D = KUMELER.zaman || KUMELER.miras, E = D.olaylar, N = E.length;
  const SURE0 = { nokta: 4.6, goc: 6.6, etki: 5.6, son: 4.6 }; // saniye (1× hızda)
  const sure = tip => (D.sure && D.sure[tip]) || SURE0[tip];
  const dil = () => { const l = window.agLang || (document.documentElement.lang || 'tr').slice(0, 2); return D.ui[l] ? l : 'en'; };
  const U = () => D.ui[dil()];
  const metin = ev => ev[dil()] || ev.en;
  const renk = k => D.renk[k] || '#fff';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const yilYaz = y => { const u = U(), s = (y < 0 ? u.bc : u.ad).replace('{y}', String(Math.abs(Math.round(y)))); return (y < 0 ? u.approx : '') + s; };
  const yerUrl = slug => { if (!slug) return null; const s = (window.ANATOLIA_SITES_DATA || []).find(x => x.slug === slug); if (!s || !s.ready) return null; const l = dil(); return (l === 'tr' ? '' : '/' + l) + '/' + slug + '/'; };

  const yenidenCiz = () => ciz();
  let eskiSnap = 1;
  let acik = false, oynuyor = false, pos = 0, hiz = 1, sonZaman = 0, raf = 0, harita = null, katmanlar = null;
  let tuval, ctx, kart, cubuk, kaydirici, oynatBtn, hizBtn, yilEl, lejant, sonIdx = -1;

  // ───────── DOM ─────────
  function kur() {
    const mapEl = document.getElementById('atlas-map');
    const sarici = mapEl.parentElement;
    const kutu = document.createElement('div');
    kutu.style.position = 'relative';
    mapEl.before(kutu); kutu.appendChild(mapEl);

    const kat = document.createElement('div');
    kat.id = 'zaman-katman';
    kat.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:500;display:none;border-radius:1rem;overflow:hidden';
    kat.innerHTML = `<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>
      <div id="zaman-yil"></div>`;
    kutu.appendChild(kat);
    const stil = document.createElement('style');
    stil.textContent = `#zaman-yil{position:absolute;right:16px;top:12px;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(24px,4vw,44px);color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.7);letter-spacing:.02em}
      #zaman-kart{display:none;margin-top:12px;background:#15160f;color:#F3EFE6;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:14px 16px}
      #zaman-lejant{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:11px;color:#6B6860;width:100%}
      @media (max-width:767px){#zaman-yil{left:14px;right:auto;top:10px}}
      @media (min-width:768px){#zaman-kart{position:absolute;left:14px;bottom:14px;margin:0;z-index:600;max-width:360px;background:rgba(16,17,15,.8);backdrop-filter:blur(6px)}}`;
    document.head.appendChild(stil);
    const kartEl = document.createElement('div'); kartEl.id = 'zaman-kart'; kutu.appendChild(kartEl);
    tuval = kat.querySelector('canvas'); ctx = tuval.getContext('2d');
    kart = kartEl; yilEl = kat.querySelector('#zaman-yil');

    cubuk = document.createElement('div');
    cubuk.id = 'zaman-cubuk';
    cubuk.className = 'hidden mt-3 flex flex-wrap items-center gap-2 text-xs';
    cubuk.innerHTML = `
      <button type="button" data-z="bas" class="px-3 py-1.5 rounded-full bg-travertine border border-olive/15 hover:border-terracotta">⟲ <span data-zt="restart"></span></button>
      <button type="button" data-z="geri" class="w-8 h-8 rounded-full bg-travertine border border-olive/15 hover:border-terracotta" aria-label="">‹</button>
      <button type="button" data-z="oynat" class="px-4 py-1.5 rounded-full bg-olive text-travertine min-w-[96px]"></button>
      <button type="button" data-z="ileri" class="w-8 h-8 rounded-full bg-travertine border border-olive/15 hover:border-terracotta" aria-label="">›</button>
      <input type="range" min="0" max="${N}" step="0.01" value="0" class="flex-1 min-w-[140px] accent-[#87652C]" aria-label="">
      <button type="button" data-z="hiz" class="px-3 py-1.5 rounded-full bg-travertine border border-olive/15 hover:border-terracotta"></button>
      <button type="button" data-z="cik" class="px-3 py-1.5 rounded-full bg-travertine border border-olive/15 hover:border-terracotta" data-zt="exit"></button>
      <div id="zaman-lejant"></div>
      <span class="w-full text-[11px] text-stone" data-zt="note"></span>`;
    kutu.after(cubuk);
    lejant = cubuk.querySelector('#zaman-lejant'); kaydirici = cubuk.querySelector('input'); oynatBtn = cubuk.querySelector('[data-z="oynat"]'); hizBtn = cubuk.querySelector('[data-z="hiz"]');

    cubuk.addEventListener('click', e => {
      const b = e.target.closest('[data-z]'); if (!b) return;
      const z = b.dataset.z;
      if (z === 'oynat') { if (pos >= N - 0.001) pos = 0; oynuyor = !oynuyor; dongu(); }
      else if (z === 'bas') { pos = 0; oynuyor = true; dongu(); }
      else if (z === 'geri') { pos = Math.max(0, Math.ceil(pos) - 1 - (pos % 1 < 0.15 ? 1 : 0)); oynuyor = false; }
      else if (z === 'ileri') { pos = Math.min(N - 0.0001, Math.floor(pos) + 1); oynuyor = false; }
      else if (z === 'hiz') hiz = hiz === 1 ? 2 : hiz === 2 ? 0.5 : 1;
      else if (z === 'cik') kapat();
      yaziGuncelle(true); ciz();
    });
    kaydirici.addEventListener('input', () => { pos = Math.min(N - 0.0001, +kaydirici.value); oynuyor = false; yaziGuncelle(); ciz(); });
    window.addEventListener('resize', () => acik && ciz());
    document.addEventListener('ag-lang', () => acik && yaziGuncelle(true));
  }

  // ───────── AÇ / KAPAT ─────────
  function ac(ad) {
    const a = window.agAtlas && window.agAtlas();
    if (!a || !a.map) return;
    ad = KUMELER[ad] ? ad : (KUMELER.zaman ? 'zaman' : 'miras');
    aktif = ad; D = KUMELER[ad]; E = D.olaylar; N = E.length;
    if (!tuval) kur();
    kaydirici.max = N; kaydirici.value = 0;
    harita = a.map; katmanlar = a.markersLayer;
    const zatenAcik = acik; acik = true;
    document.getElementById('atlas-map').classList.add('zaman-acik');
    harita.invalidateSize({ animate: false });
    document.getElementById('zaman-katman').style.display = 'block'; kart.style.display = 'block';
    cubuk.classList.remove('hidden');
    if (katmanlar && harita.hasLayer(katmanlar)) harita.removeLayer(katmanlar);
    harita.closePopup();
    if (!zatenAcik) { eskiSnap = harita.options.zoomSnap; harita.options.zoomSnap = 0.25; if (harita.zoomControl) harita.zoomControl.remove(); }
    const dar = harita.getSize().x < 640;
    harita.fitBounds(dar ? [[35.2, 24.5], [42.4, 45.5]] : [[32.4, 21.5], [43.2, 46.5]], { animate: true, padding: [6, 6] });
    if (!zatenAcik) harita.on('move zoom', yenidenCiz);
    document.querySelectorAll('[data-atlas-btn]').forEach(b => b.classList.toggle('!border-terracotta', b.dataset.atlasBtn === aktif));
    pos = 0; sonIdx = -1; oynuyor = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    yaziGuncelle(true); dongu(); ciz();
  }
  function kapat() {
    if (!acik) return;
    acik = false; oynuyor = false; cancelAnimationFrame(raf);
    document.getElementById('atlas-map').classList.remove('zaman-acik');
    harita.invalidateSize({ animate: false });
    document.getElementById('zaman-katman').style.display = 'none'; kart.style.display = 'none';
    cubuk.classList.add('hidden');
    if (katmanlar && !harita.hasLayer(katmanlar)) harita.addLayer(katmanlar);
    harita.off('move zoom', yenidenCiz);
    harita.options.zoomSnap = eskiSnap;
    if (harita.zoomControl) harita.zoomControl.addTo(harita);
    document.querySelectorAll('[data-atlas-btn]').forEach(b => b.classList.remove('!border-terracotta'));
  }

  // ───────── ZAMAN DÖNGÜSÜ ─────────
  function dongu() {
    cancelAnimationFrame(raf); sonZaman = performance.now();
    const adim = now => {
      if (!acik) return;
      const dt = Math.max(0, Math.min(0.1, (now - sonZaman) / 1000)); sonZaman = now;
      if (oynuyor) {
        const i = Math.min(N - 1, Math.floor(pos));
        pos += dt * hiz / sure(E[i].tip);
        if (pos >= N) { pos = N - 0.0001; oynuyor = false; yaziGuncelle(true); }
        kaydirici.value = pos;
        yaziGuncelle();
      }
      ciz(now / 1000);
      raf = requestAnimationFrame(adim);
    };
    raf = requestAnimationFrame(adim);
  }

  // ───────── YAZILAR ─────────
  function yaziGuncelle(zorla) {
    const u = U(), i = Math.min(N - 1, Math.floor(pos)), f = pos - i, ev = E[i];
    oynatBtn.textContent = oynuyor ? '❚❚ ' + u.pause : '▶ ' + u.play;
    hizBtn.textContent = `${u.speed} ${hiz === 0.5 ? '½' : hiz}×`;
    cubuk.querySelectorAll('[data-zt]').forEach(el => { el.textContent = u[el.dataset.zt]; });
    cubuk.querySelector('[data-z="geri"]').setAttribute('aria-label', u.prev);
    cubuk.querySelector('[data-z="ileri"]').setAttribute('aria-label', u.next);
    kaydirici.setAttribute('aria-label', metin(ev)[0]);
    // Yıl sayacı: olayın ilk dörtte birinde önceki olayın yılından bu olaya doğru akar
    const onceki = i > 0 ? E[i - 1].y : ev.y - 2000;
    const hedef = ev.yazi ? ev.yazi[0] : ev.y;
    const k = Math.min(1, f / 0.25), e2 = 1 - Math.pow(1 - k, 3);
    let y = onceki + (hedef - onceki) * e2;
    if (y > -1 && y < 1) y = 1;
    yilEl.textContent = k >= 1 && ev.yazi ? `${yilYaz(ev.yazi[0])} – ${yilYaz(ev.yazi[1])}` : yilYaz(y);
    if (i !== sonIdx || zorla) {
      sonIdx = i;
      const [baslik, yazi] = metin(ev), url = yerUrl(ev.slug);
      kart.innerHTML = `<div style="font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:${renk(ev.renk)};margin-bottom:4px">${esc(u.legend[ev.renk])} · ${i + 1}/${N}</div>
        <div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:24px;line-height:1.1;margin-bottom:6px">${esc(baslik)}</div>
        <div style="font-size:13px;line-height:1.5;color:rgba(243,239,230,.88)">${esc(yazi)}</div>
        ${ev.tartisma ? `<div style="font-size:11.5px;line-height:1.45;color:rgba(243,239,230,.6);font-style:italic;margin-top:6px">${esc(u.debated)}</div>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px">
        ${url ? `<a href="${url}" style="font-size:12px;font-weight:600;color:${renk(ev.renk)}">${ev.anaAd ? esc(ev.anaAd[dil()] || ev.anaAd.en) + ' →' : esc(u.read)}</a>` : ''}
        ${(ev.ekler || []).map(ek => { const u2 = yerUrl(ek.slug); return u2 ? `<a href="${u2}" style="font-size:12px;font-weight:600;color:${renk(ev.renk)}">${esc(ek.ad[dil()] || ek.ad.en)} →</a>` : ''; }).join('')}</div>
        ${ev.kaynak ? `<div style="font-size:11px;margin-top:8px;color:rgba(243,239,230,.55)">${esc(u.src)}: <a href="${esc(ev.kaynak[1])}" target="_blank" rel="noopener" style="color:rgba(243,239,230,.75);text-decoration:underline">${esc(ev.kaynak[0])}</a></div>` : ''}`;
      const gorulen = [...new Set(E.slice(0, i + 1).map(x => x.renk))];
      lejant.innerHTML = gorulen.map(r => `<span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${renk(r)};box-shadow:0 0 6px ${renk(r)};margin-right:5px;vertical-align:middle"></span>${esc(u.legend[r])}</span>`).join('');
    }
  }

  // ───────── ÇİZİM YARDIMCILARI ─────────
  const P = ll => harita.latLngToContainerPoint(ll);
  function parlak(x, y, r, c, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, hexA(c, a)); g.addColorStop(0.35, hexA(c, a * 0.45)); g.addColorStop(1, hexA(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`; }
  function nokta(x, y, c, a, r = 3.2) {
    parlak(x, y, r * 5, c, 0.55 * a);
    ctx.fillStyle = hexA('#ffffff', 0.9 * a); ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hexA(c, a); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.globalCompositeOperation = 'lighter'; ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  }
  // Catmull-Rom ile yumuşak yol; örneklenmiş noktalar + kümülatif uzunluk
  function egri(lls) {
    const p = lls.map(P), out = [];
    if (p.length === 2) { const a = p[0], b = p[1], dx = b.x - a.x, dy = b.y - a.y, c = { x: (a.x + b.x) / 2 - dy * 0.18, y: (a.y + b.y) / 2 + dx * 0.18 }; for (let t = 0; t <= 1.0001; t += 0.025) out.push({ x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y }); }
    else for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
      for (let t = 0; t < 1; t += 0.05) {
        const t2 = t * t, t3 = t2 * t;
        out.push({ x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
                   y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3) });
      }
      if (i === p.length - 2) out.push(p2);
    }
    let L = 0; out[0].l = 0;
    for (let i = 1; i < out.length; i++) { L += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y); out[i].l = L; }
    out.L = L; return out;
  }
  function yolCiz(e, oran, c, a, kalin) {
    const son = e.L * oran; ctx.beginPath(); ctx.moveTo(e[0].x, e[0].y);
    let bas = e[0];
    for (let i = 1; i < e.length; i++) {
      if (e[i].l >= son) { const k = (son - e[i - 1].l) / ((e[i].l - e[i - 1].l) || 1); bas = { x: e[i - 1].x + (e[i].x - e[i - 1].x) * k, y: e[i - 1].y + (e[i].y - e[i - 1].y) * k }; ctx.lineTo(bas.x, bas.y); break; }
      ctx.lineTo(e[i].x, e[i].y); bas = e[i];
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = hexA(c, a * 0.25); ctx.lineWidth = kalin * 4; ctx.stroke();
    ctx.strokeStyle = hexA(c, a); ctx.lineWidth = kalin; ctx.stroke();
    return bas;
  }
  function noktaAt(e, oran) { const s = e.L * oran; for (let i = 1; i < e.length; i++) if (e[i].l >= s) { const k = (s - e[i - 1].l) / ((e[i].l - e[i - 1].l) || 1); return { x: e[i - 1].x + (e[i].x - e[i - 1].x) * k, y: e[i - 1].y + (e[i].y - e[i - 1].y) * k }; } return e[e.length - 1]; }
  function etiket(x, y, s, c, a) {
    if (a <= 0.02) return;
    ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = `rgba(0,0,0,${0.7 * a})`;
    ctx.strokeText(s, x + 10, y - 10); ctx.fillStyle = hexA(c, a); ctx.fillText(s, x + 10, y - 10);
  }
  function akis(from, to, c, a, t, f) {
    const e = egri([from, to]);
    ctx.setLineDash([3, 6]); yolCiz(e, Math.min(1, f / 0.4), c, a * 0.6, 1.2); ctx.setLineDash([]);
    if (f > 0 && f < 1) for (let k = 0; k < 7; k++) { const q = ((t * 0.35 + k / 7) % 1); const p = noktaAt(e, q); if (q < Math.min(1, f / 0.4)) parlak(p.x, p.y, 9, c, a * 0.9); }
    return e;
  }

  // ───────── KARE ─────────
  function ciz(t = performance.now() / 1000) {
    if (!acik || !ctx) return;
    const w = tuval.clientWidth, h = tuval.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (tuval.width !== Math.round(w * dpr) || tuval.height !== Math.round(h * dpr)) { tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const cur = Math.min(N - 1, Math.floor(pos)), fr = pos - cur;
    // Sönen ışıklar: hangi olay ne kadar karardı
    const karar = {};
    E.forEach((ev, k) => { if (ev.tip === 'son' && k <= cur) (ev.son || []).forEach(j => { karar[j] = Math.max(karar[j] || 0, k < cur ? 1 : Math.min(1, fr / 0.6)); }); });
    for (let j = 0; j <= cur; j++) {
      const ev = E[j], c = renk(ev.renk), simdi = j === cur, f = simdi ? fr : 1;
      const yas = cur - j, a0 = simdi ? 1 : Math.max(0.32, 1 - yas * 0.07);
      const sonuk = karar[j] || 0, cc = sonuk > 0.5 ? '#8a8a8a' : c, a = a0 * (1 - sonuk * 0.55);
      const etiketA = simdi ? Math.min(1, f / 0.3) : (yas === 1 ? a * 0.7 * Math.max(0, 1 - fr * 1.5) : 0);
      const ad = metin(ev)[0];
      if (ev.tip === 'nokta') {
        const p = P(ev.at), g = Math.min(1, f / 0.35);
        if (simdi && f < 0.6) { ctx.strokeStyle = hexA(c, 0.7 * (1 - f / 0.6)); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 6 + f * 70, 0, Math.PI * 2); ctx.stroke(); }
        if (simdi) parlak(p.x, p.y, 40 * g * (1 + 0.08 * Math.sin(t * 3)), c, 0.5 * g);
        nokta(p.x, p.y, cc, a * g, simdi ? 4.2 : 3.2);
        (ev.etkiler || []).forEach(to => { const ff = simdi ? Math.max(0, (f - 0.3) / 0.7) : 1; if (ff > 0) { akis(ev.at, to, c, a * (simdi ? 1 : 0.45), t, simdi ? ff : 1); if (!simdi || ff > 0.4) { const q = P(to); nokta(q.x, q.y, c, a * 0.8, 2.4); } } });
        (ev.ekler || []).forEach((ek, ei) => {
          const gg = simdi ? Math.max(0, Math.min(1, (f - 0.15 - ei * 0.1) / 0.35)) : 1; if (gg <= 0) return;
          const q = P(ek.at);
          if (simdi && gg < 1) { ctx.strokeStyle = hexA(c, 0.6 * (1 - gg)); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, 6 + gg * 50, 0, Math.PI * 2); ctx.stroke(); }
          if (simdi) parlak(q.x, q.y, 34 * gg, c, 0.45 * gg);
          nokta(q.x, q.y, cc, a * gg, simdi ? 4 : 3);
          etiket(q.x, q.y + 22, ek.ad[dil()] || ek.ad.en, '#ffffff', etiketA * gg);
        });
        etiket(p.x, p.y, ev.anaAd ? (ev.anaAd[dil()] || ev.anaAd.en) : ad, '#ffffff', etiketA);
      } else if (ev.tip === 'goc') {
        const m = Math.min(1, f / 0.68);
        ev.yollar.forEach((yol, yi) => {
          const e = egri(yol);
          const bas = P(yol[0]); nokta(bas.x, bas.y, cc, a * 0.5, 2);
          const uc = yolCiz(e, m, cc, a * (simdi ? 0.95 : 0.4), simdi ? 2.4 : 1.6);
          if (simdi && m < 1) { parlak(uc.x, uc.y, 22, c, 0.9); nokta(uc.x, uc.y, c, 1, 3.5); }
          if (m >= 1) { const s = e[e.length - 1]; if (simdi) parlak(s.x, s.y, 34 * (1 + 0.08 * Math.sin(t * 3)), c, 0.45 * Math.min(1, (f - 0.68) / 0.15)); nokta(s.x, s.y, cc, a, simdi ? 4 : 3.2); if (yi === 0) etiket(s.x, s.y, ad, '#ffffff', etiketA); }
          else if (yi === 0 && simdi) etiket(uc.x, uc.y, ad, '#ffffff', etiketA);
        });
      } else if (ev.tip === 'etki') {
        akis(ev.from, ev.to, c, a * (simdi ? 1 : 0.45), t, simdi ? f : 1);
        if (ev.ikinci) akis(ev.ikinci.from, ev.to, renk(ev.ikinci.renk), a * (simdi ? 1 : 0.45), t + 0.5, simdi ? f : 1);
        const q = P(ev.to), p0 = P(ev.from);
        nokta(p0.x, p0.y, c, a * 0.6, 2.4);
        if (ev.ikinci) { const p1 = P(ev.ikinci.from); nokta(p1.x, p1.y, renk(ev.ikinci.renk), a * 0.6, 2.4); }
        if (!simdi || f > 0.4) { if (simdi) parlak(q.x, q.y, 30, c, 0.4); nokta(q.x, q.y, cc, a, simdi ? 4 : 3.2); }
        etiket(q.x, q.y, ad, '#ffffff', etiketA);
      } else if (ev.tip === 'son') {
        const p = P(ev.at);
        if (simdi) { ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - f)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 10 + f * 90, 0, Math.PI * 2); ctx.stroke(); }
        etiket(p.x, p.y + 18, ad, '#cfcfcf', etiketA);
      }
    }
  }

  window.agZaman = { ac, kapat, get acik() { return acik; }, get aktif() { return aktif; } };
})();
