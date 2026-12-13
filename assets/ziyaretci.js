// "Ziyaretçilerden": ören yeri sayfalarında onaylı ziyaretçi fotoğrafları, beğeni ve fotoğraf gönderme.
// Veri: Supabase kullanici_fotograflar (yalnız onaylılar görünür; gönderiler yönetici onayına düşer).
// Gerekli SQL: supabase/ziyaretci_fotolari.sql (beğeni ve yeni alanlar). Çalıştırılmamışsa bölüm beğenisiz çalışır.
(function () {
  const sec = document.getElementById('visitors');
  if (!sec) return;
  const UI = JSON.parse(document.getElementById('zf-ui').textContent);
  const SITE = sec.dataset.site;
  const SB = 'https://vdtfjxyktzbuyyvwbufl.supabase.co';
  const KEY = 'sb_publishable_i-I5FvMSIONTUDuiROoCqA_ilt-aBpG';
  const H = { apikey: KEY, Authorization: `Bearer ${KEY}` };
  const CLOUD_UP = 'https://api.cloudinary.com/v1_1/dsnmabr1p/image/upload';
  const PRESET = 'anadolu_kullanici';
  const grid = document.getElementById('zf-grid');
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cld = (url, w) => String(url).replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${w}/`);
  let likes = new Set();
  try { likes = new Set(JSON.parse(localStorage.getItem('ag_begeni') || '[]')); } catch (e) {}
  const saveLikes = () => { try { localStorage.setItem('ag_begeni', JSON.stringify([...likes])); } catch (e) {} };
  let fotos = [], hasLikes = true;
  const monthOf = d => { try { return new Date(d).toLocaleDateString(UI.locale, { month: 'long', year: 'numeric' }); } catch (e) { return ''; } };

  async function load() {
    const base = `${SB}/rest/v1/kullanici_fotograflar?oren_yeri_id=eq.${encodeURIComponent(SITE)}&onaylandi=eq.true`;
    let r = await fetch(`${base}&select=id,kullanici_adi,sehir,aciklama,foto_url,begeni,one_cikan,olusturma_tarihi&order=one_cikan.desc,begeni.desc,olusturma_tarihi.desc&limit=24`, { headers: H }).catch(() => null);
    if (!r || !r.ok) { // SQL henüz çalıştırılmadıysa: yeni sütunlar yok
      hasLikes = false;
      r = await fetch(`${base}&select=id,kullanici_adi,foto_url,olusturma_tarihi&order=olusturma_tarihi.desc&limit=24`, { headers: H }).catch(() => null);
    }
    fotos = r && r.ok ? await r.json() : [];
    render();
  }

  function render() {
    if (!fotos.length) { grid.innerHTML = `<p class="col-span-full text-sm text-slateink italic">${esc(UI.zfEmpty)}</p>`; return; }
    grid.innerHTML = fotos.map((f, i) => `
      <figure class="group relative rounded-2xl overflow-hidden bg-stone-100 ${f.one_cikan && i === 0 ? 'col-span-2 row-span-2' : ''}">
        <button type="button" class="block w-full aspect-square" data-open="${i}" aria-label="${esc(UI.zfOpen)}">
          <img src="${esc(cld(f.foto_url, f.one_cikan && i === 0 ? 900 : 480))}" alt="${esc(f.aciklama || f.kullanici_adi)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500">
        </button>
        <figcaption class="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 to-transparent text-white flex items-end justify-between gap-2 pointer-events-none">
          <span class="min-w-0"><span class="block text-xs font-semibold truncate">${f.one_cikan ? '★ ' : ''}${esc(f.kullanici_adi)}${f.sehir ? ` · ${esc(f.sehir)}` : ''}</span>
          <span class="block text-[11px] text-white/70">${esc(monthOf(f.olusturma_tarihi))}</span></span>
          ${hasLikes ? `<button type="button" data-like="${i}" class="pointer-events-auto shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${likes.has(String(f.id)) ? 'bg-terracotta text-white' : 'bg-white/15 hover:bg-white/30'}" aria-pressed="${likes.has(String(f.id))}" aria-label="${esc(UI.zfLike)}">♥ <span>${f.begeni || 0}</span></button>` : ''}
        </figcaption>
      </figure>`).join('');
  }

  grid.addEventListener('click', async e => {
    const lb = e.target.closest('[data-like]');
    if (lb) {
      const f = fotos[+lb.dataset.like], id = String(f.id), on = likes.has(id);
      lb.disabled = true;
      const r = await fetch(`${SB}/rest/v1/rpc/foto_begen`, { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: f.id, p_yon: on ? -1 : 1 }) }).catch(() => null);
      if (r && r.ok) { const n = await r.json(); f.begeni = typeof n === 'number' ? n : (f.begeni || 0) + (on ? -1 : 1); on ? likes.delete(id) : likes.add(id); saveLikes(); }
      render(); return;
    }
    const ob = e.target.closest('[data-open]');
    if (ob) openBox(+ob.dataset.open);
  });

  // Büyük görüntü
  const box = document.getElementById('zf-box'), boxImg = document.getElementById('zf-box-img'), boxCap = document.getElementById('zf-box-cap');
  let cur = 0;
  function openBox(i) {
    cur = (i + fotos.length) % fotos.length; const f = fotos[cur];
    boxImg.src = cld(f.foto_url, 1600); boxImg.alt = f.aciklama || f.kullanici_adi;
    boxCap.innerHTML = `${f.aciklama ? `<span class="italic">“${esc(f.aciklama)}”</span> — ` : ''}${esc(UI.zfBy)} ${esc(f.kullanici_adi)}${f.sehir ? `, ${esc(f.sehir)}` : ''} · ${esc(monthOf(f.olusturma_tarihi))}`;
    box.classList.remove('hidden'); box.classList.add('flex');
  }
  const closeBox = () => { box.classList.add('hidden'); box.classList.remove('flex'); boxImg.src = ''; };
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-close]')) closeBox(); });
  document.getElementById('zf-prev').addEventListener('click', e => { e.stopPropagation(); openBox(cur - 1); });
  document.getElementById('zf-next').addEventListener('click', e => { e.stopPropagation(); openBox(cur + 1); });
  document.addEventListener('keydown', e => {
    if (box.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeBox(); else if (e.key === 'ArrowLeft') openBox(cur - 1); else if (e.key === 'ArrowRight') openBox(cur + 1);
  });

  // Gönderme formu
  const form = document.getElementById('zf-form'), openBtn = document.getElementById('zf-share'), msg = document.getElementById('zf-msg');
  if (form && openBtn) { // yükleme kapalıyken (derle.py ZF_ACIK = False) form yok, yalnız galeri çalışır
  const fileIn = document.getElementById('zf-file'), prev = document.getElementById('zf-preview');
  openBtn.addEventListener('click', () => { form.classList.toggle('hidden'); if (!form.classList.contains('hidden')) document.getElementById('zf-name').focus(); });
  let blob = null;
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files[0]; blob = null; prev.classList.add('hidden'); msg.textContent = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) { msg.textContent = UI.zfErrType; return; }
    if (f.size > 25 * 1024 * 1024) { msg.textContent = UI.zfErrSize; return; }
    try { blob = await shrink(f, 2400); } catch (e) { blob = f; }
    prev.src = URL.createObjectURL(blob); prev.classList.remove('hidden');
  });
  async function shrink(file, max) {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(), 'image/jpeg', 0.86));
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); msg.className = 'text-sm mt-3 text-red-700';
    const name = document.getElementById('zf-name').value.trim(), city = document.getElementById('zf-city').value.trim(), cap = document.getElementById('zf-cap').value.trim();
    if (name.length < 2) { msg.textContent = UI.zfErrName; return; }
    if (!blob) { msg.textContent = UI.zfErrFile; return; }
    if (!document.getElementById('zf-consent').checked) { msg.textContent = UI.zfErrConsent; return; }
    const btn = document.getElementById('zf-send'); btn.disabled = true; btn.textContent = UI.zfSending; msg.textContent = '';
    try {
      const fd = new FormData(); fd.append('file', blob, 'foto.jpg'); fd.append('upload_preset', PRESET); fd.append('folder', 'kullanici_fotolar');
      const up = await fetch(CLOUD_UP, { method: 'POST', body: fd }).then(r => r.json());
      if (!up.secure_url) throw new Error('upload');
      const row = { oren_yeri_id: String(SITE), kullanici_adi: name.slice(0, 60), foto_url: up.secure_url, izin_onay: true, onaylandi: false };
      if (city) row.sehir = city.slice(0, 60);
      if (cap) row.aciklama = cap.slice(0, 160);
      let r = await fetch(`${SB}/rest/v1/kullanici_fotograflar`, { method: 'POST', headers: { ...H, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
      if (!r.ok) throw new Error('db');
      form.reset(); blob = null; prev.classList.add('hidden');
      msg.className = 'text-sm mt-3 text-emerald-700'; msg.textContent = UI.zfThanks;
    } catch (err) { msg.textContent = UI.zfErrSend; }
    btn.disabled = false; btn.textContent = UI.zfSend;
  });
  }

  // Bölüm görünür olunca yükle
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '400px' });
    io.observe(sec);
  } else load();
})();
