// "Nasıl kullanılır" bölümü: dört araç, her birine kısa bir film (assets/film/nasil/). Metinler anasayfa.js i18n'inden (hw_*).
(function () {
  const sec = document.getElementById('nasil');
  if (!sec) return;
  const CLIPS = ['01-muze-karti', '02-rota-planlayici', '03-gezi-konum', '04-cevrimdisi'];
  const LINKS = ['/muzekart/', '/rota/', '/efes/#walk', '/kayitli/'];
  const video = document.getElementById('hw-video');
  const tabs = Array.from(sec.querySelectorAll('.hw-tab'));
  const soundBtn = document.getElementById('hw-sound'), soundIcon = document.getElementById('hw-sound-icon');
  const t = (k) => (window.agT ? window.agT(k) : '') || '';
  let active = 0, visible = false;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function texts() {
    const n = active + 1;
    document.getElementById('hw-num').textContent = '0' + n;
    document.getElementById('hw-name').textContent = t('hw_t' + n);
    document.getElementById('hw-text').textContent = t('hw_d' + n);
    document.getElementById('hw-link-text').textContent = t('hw_o' + n);
    const lang = window.agLang || 'en';
    const link = document.getElementById('hw-link');
    link.href = LINKS[active] === '/efes/#walk' && lang !== 'tr' ? '/' + lang + '/efes/#walk' : LINKS[active];
    document.getElementById('hw-note').textContent = t('hw_note');
  }
  function show(i, play) {
    active = i;
    tabs.forEach((b, j) => {
      const on = j === i;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.classList.toggle('bg-olive', on); b.classList.toggle('text-travertine', on); b.classList.toggle('border-olive', on);
      b.classList.toggle('text-olive', !on);
    });
    const lang = ['tr', 'en', 'de', 'ru', 'ja'].includes(window.agLang) ? window.agLang : 'en';
    const base = '/assets/film/nasil/' + CLIPS[i] + '-' + lang;
    if (!video.src.endsWith(base + '.mp4')) { video.poster = base + '.jpg'; video.src = base + '.mp4'; }
    texts();
    if (play && visible && !reduce) video.play().catch(() => {});
  }
  tabs.forEach((b, i) => b.addEventListener('click', () => show(i, true)));
  // after one pass, move on to the next tool
  video.loop = false;
  video.addEventListener('ended', () => show((active + 1) % CLIPS.length, true));
  soundBtn.addEventListener('click', () => {
    video.muted = !video.muted;
    soundIcon.textContent = video.muted ? '🔇' : '🔊';
    if (video.paused) video.play().catch(() => {});
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => {
      visible = e.isIntersecting;
      if (visible && !reduce) video.play().catch(() => {}); else video.pause();
    }), { threshold: 0.35 }).observe(video);
  }
  document.addEventListener('ag-lang', () => { const was = !video.paused; show(active, was); });
  video.preload = 'none';
  show(0, false);
})();
