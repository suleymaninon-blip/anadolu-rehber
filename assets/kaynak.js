// Kayıt kaynağı: siteden ve uygulamadan Supabase'e eklenen kayıtlara `kaynak` ('web' | 'uygulama') ekler,
// böylece yönetim panelinde hangi kanaldan geldiği görünür. <script src="/assets/kaynak.js" data-kaynak="uygulama">
// supabase/panel_roller.sql henüz çalıştırılmadıysa (sütun/izin yok) kayıt kaynaksız yeniden gönderilir; hiçbir form bozulmaz.
(function () {
  const el = document.currentScript;
  const KAYNAK = (el && el.dataset.kaynak) || 'web';
  const TABLOLAR = ['kullanici_fotograflar', 'yorumlar', 'rehberler', 'rezervasyonlar', 'rehber_yorumlar'];
  const desen = new RegExp('\\.supabase\\.co/rest/v1/(' + TABLOLAR.join('|') + ')(\\?|$)');
  const asil = window.fetch.bind(window);
  window.agKaynak = KAYNAK;
  window.fetch = async function (girdi, ayar) {
    try {
      const url = typeof girdi === 'string' ? girdi : (girdi && girdi.url) || '';
      const yontem = ((ayar && ayar.method) || 'GET').toUpperCase();
      if (yontem !== 'POST' || !desen.test(url) || !ayar || typeof ayar.body !== 'string') return asil(girdi, ayar);
      const veri = JSON.parse(ayar.body);
      const ekle = o => (o && typeof o === 'object' && !Array.isArray(o) && !('kaynak' in o) ? { ...o, kaynak: KAYNAK } : o);
      const yeni = Array.isArray(veri) ? veri.map(ekle) : ekle(veri);
      const yanit = await asil(girdi, { ...ayar, body: JSON.stringify(yeni) });
      if (yanit.ok || yanit.status >= 500) return yanit;
      return asil(girdi, ayar); // kaynak sütunu/izni yoksa özgün haliyle bir kez daha
    } catch (e) {
      return asil(girdi, ayar);
    }
  };
})();
