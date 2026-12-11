// Ana sayfanın yer verisini (kökteki sites-data.js) uygulamadaki uygulamadaki yerlerden ve hazır sayfalardan üretir.
// Kullanım: node yerler/anasayfa.js   (derle.py her derlemede bunu da çalıştırır)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'uygulama.html'), 'utf8');

function block(name) {
  const i = app.indexOf('const ' + name + ' =');
  if (i < 0) return null;
  let j = app.indexOf('=', i) + 1;
  while (/\s/.test(app[j])) j++;
  const open = app[j], close = open === '[' ? ']' : '}';
  let d = 0, k = j, q = null;
  for (; k < app.length; k++) {
    const c = app[k];
    if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === open) d++; else if (c === close) { d--; if (d === 0) break; }
  }
  return vm.runInNewContext('(' + app.slice(j, k + 1) + ')');
}

const YERLER = block('YERLER'), GALERI = block('GALERI_MAP'), KOORD = block('KOORDINATLAR');
const ISIM_EN = block('ISIMLER_EN') || {}, ACK_EN = block('ACIKLAMALAR_EN') || {}, MED_EN = block('MEDENIYETLER_EN') || {};
const ISIM = { de: block('ISIMLER_DE') || {}, ru: block('ISIMLER_RU') || {} };
const ACK = { de: block('ACIKLAMALAR_DE') || {}, ru: block('ACIKLAMALAR_RU') || {} };
const MED = { de: block('MEDENIYETLER_DE') || {}, ru: block('MEDENIYETLER_RU') || {} };
const XL = ['de', 'ru', 'ja'];
const trans = (slug, l) => { const f = path.join(__dirname, 'ceviri', l, slug + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).content : null; };
const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'yerler.json'), 'utf8'));
const slugOf = Object.fromEntries(list.map(x => [x.id, x.slug]));

const REGION = { ege: ['Aegean', 'Ege'], akdeniz: ['Mediterranean', 'Akdeniz'], ic: ['Central Anatolia', 'İç Anadolu'],
  guneydogu: ['Southeastern Anatolia', 'Güneydoğu'], dogu: ['Eastern Anatolia', 'Doğu Anadolu'], marmara: ['Marmara', 'Marmara'],
  karadeniz: ['Black Sea', 'Karadeniz'] };
const REGION_X = {
  de: { ege: 'Ägäis', akdeniz: 'Mittelmeer', ic: 'Zentralanatolien', guneydogu: 'Südostanatolien', dogu: 'Ostanatolien', marmara: 'Marmara', karadeniz: 'Schwarzmeer' },
  ru: { ege: 'Эгейский регион', akdeniz: 'Средиземноморье', ic: 'Центральная Анатолия', guneydogu: 'Юго-Восточная Анатолия', dogu: 'Восточная Анатолия', marmara: 'Мраморноморский регион', karadeniz: 'Черноморский регион' },
  ja: { ege: 'エーゲ海地方', akdeniz: '地中海地方', ic: '中央アナトリア', guneydogu: '南東アナトリア', dogu: '東アナトリア', marmara: 'マルマラ地方', karadeniz: '黒海地方' },
};
const ERA_TAGS = {
  Neolithic: ['Neolitik', 'Neolitik Öncesi', 'Kalkolitik'],
  Hittite: ['Hitit', 'Tunç Çağı', 'Asur', 'Sümer'],
  Phrygian: ['Frig', 'Lidya', 'Urartu'],
  Ionian: ['İyon', 'Karya', 'Likya', 'Aiol', 'Dor', 'Yunan', 'Pisidya', 'Pers'],
  Hellenistic: ['Helenistik', 'Kommagene', 'Makedon', 'Bitinya', 'Pontus'],
  Roman: ['Roma'],
  Byzantine: ['Bizans', 'Ermeni', 'Hristiyan', 'Trabzon İmparatorluğu'],
  Seljuk: ['Selçuklu', 'Artuklu', 'Ahlatşahlar', 'İslam'],
  Ottoman: ['Osmanlı'],
};
const COASTAL = new Set(['knidos', 'assos', 'patara', 'phaselis', 'side', 'olympos', 'anemurium', 'kelenderis', 'elaiussa-sebaste',
  'soli-pompeiopolis', 'aigeai', 'myra-demre', 'iassos', 'notion', 'klazomenai', 'erythrai', 'phokaia', 'teos', 'kyme', 'myrina',
  'alexandreia-troas', 'kyzikos', 'amastris', 'sinop-kalesi', 'amisos', 'trabzon-ayasofyasi', 'istanbul-tarihi-yarimadasi', 'kaunos',
  'akdamar-kilisesi', 'van-kalesi', 'ahlat-selcuklu-mezarligi']);
const FAMOUS = ['efes', 'kapadokya', 'hierapolis-pamukkale', 'istanbul-tarihi-yarimadasi', 'gobeklitepe', 'truva', 'nemrut-dagi',
  'magnesia', 'bergama', 'afrodisyas', 'aspendos', 'side', 'sumela-manastiri', 'mevlana-muzesi', 'hattusa', 'ani-harabeleri',
  'perge', 'didim', 'priene', 'milet', 'sagalassos', 'xanthos', 'catalhoyuk', 'derinkuyu-yeralti-sehri', 'patara', 'termessos',
  'ishak-pasa-sarayi', 'karahantepe', 'assos', 'myra-demre', 'zeugma-mozaik-muzesi', 'harran'];
const CLD = (k, w) => `https://res.cloudinary.com/dsnmabr1p/image/upload/f_auto,q_auto,w_${w}/${k}`;
const commons = (file, w) => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file.replace(/ /g, '_')) + '?width=' + w;
const firstSentence = t => { if (!t) return ''; const m = String(t).match(/^.*?[.!?](\s|$)/); return (m ? m[0] : String(t)).trim(); };

const credits = [];
const out = YERLER.map(y => {
  const slug = slugOf[y.id];
  const file = path.join(__dirname, 'icerik', slug + '.json');
  const ready = fs.existsSync(file);
  const c = ready ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  const tags = new Set();
  for (const [tag, list] of Object.entries(ERA_TAGS)) if ((y.medeniyetler || []).some(m => list.includes(m))) tags.add(tag);
  if (y.donem === '1') tags.add('Neolithic');
  if (y.donem === '2') tags.add('Hittite');
  if (y.donem === '6') tags.add('Seljuk');
  if (y.donem === '7') tags.add('Ottoman');
  const unesco = !!(c && c.unesco !== undefined ? c.unesco : y.unesco);
  const atm = [];
  if (unesco) atm.push('unesco');
  if (tags.has('Neolithic')) atm.push('neolithic');
  if (COASTAL.has(slug)) atm.push('coastal');
  const text = (y.aciklama || '') + ' ' + (c ? JSON.stringify(c.tr.monuments) : '');
  if (/tiyatro/i.test(text)) atm.push('theatres');
  if (!unesco && !FAMOUS.includes(slug)) atm.push('quiet');
  let image = null, credit = null;
  if (c && c.photos && c.photos.hero) {
    image = commons(c.photos.hero.file, 800);
    credit = { name: c.tr.name, author: c.photos.hero.author, license: c.photos.hero.license, licenseUrl: c.photos.hero.licenseUrl,
      page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(c.photos.hero.file.replace(/ /g, '_')) };
    credits.push(credit);
  } else if ((GALERI[y.id] || []).length) image = CLD(GALERI[y.id][0], 800);
  else if (y.foto) image = y.foto;
  const coord = KOORD[y.id] || null;
  const medEn = (y.medeniyetler || []).map(m => MED_EN[m] || m);
  return {
    id: Number(y.id), slug, ready,
    name_tr: c ? c.tr.name : y.isim,
    name_en: c ? c.en.name : (ISIM_EN[y.id] || y.isim),
    city: y.sehir,
    region: REGION[y.bolge][0], region_tr: REGION[y.bolge][1],
    era_en: medEn.join(' · '), era_tr: (y.medeniyetler || []).join(' · '),
    eraTags: [...tags], atmosphere: atm, unesco,
    lat: coord ? coord[0] : null, lng: coord ? coord[1] : null,
    image,
    summary_tr: c ? c.tr.seoDescription : firstSentence(y.aciklama),
    summary_en: c ? c.en.seoDescription : firstSentence(ACK_EN[y.id] || ''),
    intro_tr: c ? c.tr.heroIntro : null, intro_en: c ? c.en.heroIntro : null,
    stats_tr: c ? c.tr.stats.slice(0, 3) : null, stats_en: c ? c.en.stats.slice(0, 3) : null,
    ...Object.fromEntries(XL.flatMap(l => {
      const t = c ? trans(slug, l) : null;
      return [
        ['name_' + l, t ? t.name : (ISIM[l] && ISIM[l][y.id]) || (c ? c.en.name : (ISIM_EN[y.id] || y.isim))],
        ['region_' + l, REGION_X[l][y.bolge]],
        ['era_' + l, MED[l] ? (y.medeniyetler || []).map(m => MED[l][m] || MED_EN[m] || m).join(' · ') : medEn.join(' · ')],
        ['summary_' + l, t ? t.seoDescription : (ACK[l] && ACK[l][y.id] ? firstSentence(ACK[l][y.id]) : null)],
        ['intro_' + l, t ? t.heroIntro : null],
        ['stats_' + l, t ? t.stats.slice(0, 3) : null],
      ];
    })),
    // arama için: içerikteki ek anahtar kelimeler + 5 dilde yapı başlıkları (ör. "Serapis", "Celsus")
    keywords: c ? [...new Set([...(c.keywords || []), ...['tr', 'en'].flatMap(l => ((c[l].monuments || {}).items || []).map(m => m.title)),
      ...XL.flatMap(l => { const t = trans(slug, l); return t ? ((t.monuments || {}).items || []).map(m => m.title) : []; })])].join(' · ') : '',
    langs: c ? ['tr', 'en', ...XL.filter(l => fs.existsSync(path.join(__dirname, 'ceviri', l, slug + '.json')))] : [],
    photos: c && c.photos ? 1 + (c.photos.gallery || []).length + Object.keys(c.photos.monuments || {}).length : 0,
    rank: FAMOUS.includes(slug) ? FAMOUS.indexOf(slug) : 999,
  };
});
// Görsel seçki: hazır sayfalardan en bilinen 24 yer
const featured = out.filter(s => s.ready).sort((a, b) => a.rank - b.rank).slice(0, 24).map(s => s.slug);
out.forEach(s => { s.featured = featured.includes(s.slug); delete s.rank; });

const header = '// Anatolia Guides — ören yerleri. BU DOSYA OTOMATİK ÜRETİLİR (node yerler/anasayfa.js); elle düzenlemeyin.\n' +
  '// Kaynak: uygulama.html (YERLER, KOORDINATLAR, GALERI_MAP, ISIMLER_EN, ACIKLAMALAR_EN) ve yerler/icerik/*.json\n';
fs.writeFileSync(path.join(ROOT, 'sites-data.js'), header + 'window.ANATOLIA_SITES_DATA = ' + JSON.stringify(out, null, 1) +
  ';\nwindow.ANATOLIA_PHOTO_CREDITS = ' + JSON.stringify(credits) + ';\n');
console.log('sites-data.js:', out.length, 'yer,', out.filter(s => s.ready).length, 'hazır sayfa');
