// Uygulamadaki verilerden her ören yeri için tohum (seed) dosyası çıkarır
const fs=require('fs'), vm=require('vm');
const s=fs.readFileSync(__dirname + '/../uygulama.html','utf8');
function block(name){ const i=s.indexOf('const '+name+' ='); if(i<0) return null; let j=s.indexOf('=',i)+1; while(/\s/.test(s[j]))j++;
  const open=s[j], close=open==='['?']':'}'; let d=0, k=j, q=null;
  for(;k<s.length;k++){ const c=s[k];
    if(q){ if(c==='\\'){k++;continue;} if(c===q) q=null; continue; }
    if(c==='"'||c==="'"||c==='`'){q=c;continue;}
    if(c===open)d++; else if(c===close){d--; if(d===0)break;} }
  return vm.runInNewContext('('+s.slice(j,k+1)+')'); }
const Y=block('YERLER'), G=block('GALERI_MAP'), K=block('KOORDINATLAR'), E=block('EFSANELER'), U=block('UNLULER'), UD=block('UNLULER_DETAY');
console.log(Y.length, Object.keys(G).length, Object.keys(K).length, Object.keys(E).length, Object.keys(U||{}).length, !!UD);
const slug=t=>t.replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().normalize('NFC').replace(/\u0307/g,'').replace(/\(.*?\)/g,'').replace(/[ıİ]/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c').replace(/â/g,'a').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const list=[];
for(const y of Y){ const sl=slug(y.isim); list.push({id:y.id,slug:sl,isim:y.isim,sehir:y.sehir,bolge:y.bolge});
  const extra={}; for(const k of Object.keys(y)) if(/^aciklama[A-Z]/.test(k)) extra[k]=y[k];
  fs.writeFileSync(`${__dirname}/tohum/${sl}.json`, JSON.stringify({...y, galeri:(G[y.id]||[]).map(k=>`https://res.cloudinary.com/dsnmabr1p/image/upload/f_auto,q_auto,w_1600/${k}`), koordinat:K[y.id]||null, efsane:E[y.id]||null, unluler:U?U[y.id]||[]:[]},null,1)); }
fs.writeFileSync(__dirname + '/yerler.json', JSON.stringify(list,null,1));
const dup=list.map(l=>l.slug).filter((s,i,a)=>a.indexOf(s)!==i); console.log('dup slugs',dup);
