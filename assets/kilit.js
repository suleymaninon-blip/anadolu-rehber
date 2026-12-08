/* Ön izleme kilidi: site hazır olana kadar yalnızca şifreyi bilen görsün.
   Not: Statik sitede bu gerçek bir güvenlik değildir, meraklı ziyaretçiyi durdurur. */
(function () {
  var H = '4a5380d673f3e0c1023c9de9dd80f9581d1b6d36891c28063134c5f7c77311c7', S = 'ag2026onizleme', K = 'ag_onizleme';
  try { if (localStorage.getItem(K) === H) return; } catch (e) {}
  var d = document.documentElement;
  d.classList.add('kilitli');
  var st = document.createElement('style');
  st.textContent = 'html.kilitli body{visibility:hidden!important;overflow:hidden!important}' +
    '#kilit{visibility:visible;position:fixed;inset:0;z-index:2147483647;background:#1A1A18;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;color:#FAFAF8}' +
    '#kilit form{width:min(90vw,340px);text-align:center}#kilit h1{font-size:22px;letter-spacing:.08em;margin:0 0 6px}' +
    '#kilit p{opacity:.7;font-size:14px;margin:0 0 18px}#kilit input{width:100%;box-sizing:border-box;padding:12px;border-radius:8px;border:1px solid #555;background:#2a2a27;color:#fff;font-size:16px}' +
    '#kilit button{margin-top:10px;width:100%;padding:12px;border:0;border-radius:8px;background:#B85C2A;color:#fff;font-size:16px;cursor:pointer}#kilit .hata{color:#f2a07a;min-height:20px;margin-top:8px;font-size:14px}';
  document.head.appendChild(st);
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function kur() {
    var k = document.createElement('div');
    k.id = 'kilit';
    k.innerHTML = '<form><h1>ANATOLIA GUIDES</h1><p>Site hazırlanıyor · Coming soon</p>' +
      '<input type="password" placeholder="Şifre / Password" autocomplete="current-password" autofocus>' +
      '<button type="submit">Gir / Enter</button><div class="hata"></div></form>';
    document.body.appendChild(k);
    var f = k.querySelector('form'), i = k.querySelector('input'), h = k.querySelector('.hata');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(S + i.value.trim())).then(function (b) {
        if (hex(b) === H) {
          try { localStorage.setItem(K, H); } catch (e2) {}
          k.remove(); d.classList.remove('kilitli');
        } else { h.textContent = 'Şifre yanlış · Wrong password'; i.select(); }
      });
    });
  }
  if (document.body) kur(); else document.addEventListener('DOMContentLoaded', kur);
})();
