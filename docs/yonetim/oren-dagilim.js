// Ören ajanlarının yer dağılımı ve kayıtlı bilgileri. YERLER değişince depo kökünden çalıştır:
//   node docs/yonetim/oren-dagilim.js /tmp/oren.js
// ve çıkan "var OREN=..." satırını anadolu-yonetim.html içindeki aynı satırın yerine koy, sonra sayfayı yeniden yayınla.
const fs=require('fs');const s=fs.readFileSync('uygulama.html','utf8');
const i=s.indexOf('const YERLER');const st=s.indexOf('[',i);let d=0,j=st;for(;j<s.length;j++){if(s[j]=='[')d++;else if(s[j]==']'){d--;if(!d)break}}
const Y=eval(s.slice(st,j+1));const by={};Y.forEach(y=>by[String(y.id)]=y);
const G=[
 ['o1','Marmara & Troas','Marmara, Troas ve Bergama çevresi',[17,18,110,19,20,108,16,109,9,3,107,102]],
 ['o2','İzmir Kıyıları','İzmir kıyısı: İyonya ve Aiolis kentleri, Efes',[105,106,99,100,98,101,14,15,96,97,95,1]],
 ['o3','Lidya & Menderes','Manisa, Kütahya, Denizli ve Büyük Menderes vadisi',[7,103,104,10,4,11,72,73,74,2,75,76]],
 ['o4','Karya','Aydın-Muğla kıyısı: Karya kentleri',[5,6,8,79,77,78,80,12,81,13,82]],
 ['o5','Likya','Muğla-Antalya: Likya kentleri',[69,83,84,85,23,22,27,29,70,31]],
 ['o6','Pamfilya & Pisidya','Antalya, Burdur, Isparta ve Konya',[25,26,21,24,30,28,86,87,88,89,34,41]],
 ['o7','Kilikya & Kapadokya','Mersin, Adana, Osmaniye ve Kapadokya',[32,118,90,91,71,92,93,33,120,36,37,45]],
 ['o8','Orta Anadolu & Batı Karadeniz','Ankara, Çorum, Eskişehir ve Batı Karadeniz',[38,44,94,35,39,64,65,67,68,111,112,113]],
 ['o9','Güneydoğu','Şanlıurfa, Adıyaman, Gaziantep, Diyarbakır, Mardin',[46,42,48,47,53,54,116,117,49,50,51,52]],
 ['o10','Doğu Anadolu & Doğu Karadeniz','Kars, Van, Ağrı, Bitlis, Kayseri, Sivas, Trabzon, Amasya, Tokat',[55,56,57,58,59,60,61,43,40,62,63,66,114]]
];
const all=G.flatMap(g=>g[3]).map(String);const set=new Set(all);
if(all.length!==118||set.size!==118||Y.some(y=>!set.has(String(y.id))))throw new Error('dağılım hatalı '+all.length+' '+set.size);
const yil=v=>v<0?'MÖ '+(-v):'MS '+v;
const line=y=>[y.id+'. '+y.isim+' ('+y.sehir+')',yil(y.baslangic)+'–'+yil(y.bitis),'dönem '+y.donem,y.unesco?'UNESCO':'',
 'ücret: '+(y.ucret===0?'ücretsiz':y.ucret==null?'yok':y.ucret+' TL'),'saat: '+(y.saatler||'yok'),'medeniyetler: '+(y.medeniyetler||[]).join(', '),
 'fotoğraf: '+(y.foto?'var':'yok (emoji)'),y.audioGuideSlug?'sesli rehber var':'','açıklama: '+y.aciklama].filter(Boolean).join(' · ');
const out=G.map(g=>({id:g[0],name:g[1],area:g[2],sites:g[3].map(String),data:g[3].map(n=>line(by[String(n)])).join('\n')}));
console.log(out.map(o=>o.id+' '+o.name+' '+o.sites.length).join('\n'));
fs.writeFileSync(process.argv[2],'var OREN='+JSON.stringify(out)+';\n');
