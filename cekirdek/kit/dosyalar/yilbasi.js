// Yeni yıl kutlaması (23 Aralık 2026; kullanıcı: "Tüm oyunlara açılışında animasyondan sonra mutlu yıllar mesajı yayınla. Küçük bir güzel görselle
// kısa bir süre kalsın, kapat."). Kendi başına çalışır (Kit gerekmez): kit kullanan oyunlarda core.js yükler, ötekilerde "yilbasi" modülü ve sayfadaki betik.
// Her yıl 18 Aralık - 7 Ocak arasında, cihazın tarihine göre; açılış sahnesi kapanınca 3,2 saniye görünür, kendiliğinden kapanır, dokununca hemen gider.
// Çelengin ortasında oyunun kendi simgesi durur (sayfadaki <link rel="icon">). Yıl hesaplanır; metin burada TR ve EN'dir.
(function () {
  'use strict';
  if (window.ALPAYBORA_YILBASI) return;
  var SIMGE = window.YB_SIMGE || (document.currentScript && document.currentScript.getAttribute('data-simge')) || '';   // simge bağlantısı olmayan sayfada
  var SURE = 3200, BEKLE = 6000, SON = 45000;
  // Dönemdeyse kutlanan yıl, değilse 0
  function yil(d) { var a = d.getMonth(), g = d.getDate(); return a === 11 && g >= 18 ? d.getFullYear() + 1 : a === 0 && g <= 7 ? d.getFullYear() : 0; }
  // Açılış sahnesi: çekirdekli oyunlarda id'si "Splash" ile biten öğe, Tintema'da .cine.acilis, Zincirleme Makine ailesinde #giris
  function acilis() {
    var L = document.querySelectorAll('[id$="Splash"],.cine.acilis,#giris'), i, e;
    for (i = 0; i < L.length; i++) { e = L[i]; if (!e.hidden && !/(^|\s)out(\s|$)/.test(e.className) && e.style.opacity !== '0') return e; }
    return null;
  }
  function dil() { try { if (typeof I18N !== 'undefined' && I18N.lang) return I18N.lang; } catch (err) {} return document.documentElement.lang || navigator.language || 'tr'; }
  function celenk(simge) {   // çam çelengi: iğneler, süs topları, ışıklar ve kurdele kodla çizilir
    var s = '', i, k, a, r, x, y, T = Math.PI * 2, yesil = ['#1f6b43', '#2c8a56', '#17553a', '#3ba36a'], top = ['#d4263a', '#f2c14e', '#e9eef7', '#d4263a', '#f2c14e', '#2f6fd0'];
    for (k = 0; k < 3; k++) for (i = 0; i < 64; i++) {
      a = T * i / 64 + k * 0.05; r = 66 + k * 7; x = 100 + Math.cos(a) * r; y = 100 + Math.sin(a) * r;
      var b = a + (i % 2 ? 0.75 : -0.75) + (k - 1) * 0.35, u = 13 + (i * 7 + k * 5) % 6;
      s += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (Math.cos(b) * u).toFixed(1) + ' ' + (Math.sin(b) * u).toFixed(1) + '" stroke="' + yesil[(i + k) % 4] + '" stroke-width="4.6" stroke-linecap="round"/>';
    }
    for (i = 0; i < 12; i++) {
      a = T * (i + 0.5) / 12 - Math.PI / 2; x = 100 + Math.cos(a) * 76; y = 100 + Math.sin(a) * 76;
      if (i === 5 || i === 6) continue;   // kurdelenin yeri
      if (i % 2) s += '<circle class="yb-i" style="animation-delay:' + (i * 0.17).toFixed(2) + 's" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.4" fill="#ffe9a8"/>';
      else s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="8.4" fill="' + top[i / 2] + '"/><circle cx="' + (x - 2.6).toFixed(1) + '" cy="' + (y - 2.8).toFixed(1) + '" r="2.4" fill="#fff" opacity=".7"/>';
    }
    s += '<path d="M100 174c-9-15-33-17-35-5s22 14 35 5zM100 174c9-15 33-17 35-5s-22 14-35 5z" fill="#d4263a"/><path d="M98 174l-13 22 9-2 7-18zM102 174l13 22-9-2-7-18z" fill="#a81a2c"/><circle cx="100" cy="173" r="6.4" fill="#f0485a"/>';
    return '<div class="yb-c"><svg viewBox="0 0 200 200" fill="none" aria-hidden="true">' + s + '</svg>' + (simge ? '<img alt="" src="' + simge.replace(/"/g, '&quot;') + '">' : '') + '</div>';
  }
  var CSS = '#ybKutla{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .35s ease;'
    + 'background:#0a1430;background:radial-gradient(circle at 50% 42%,#263a78,#070c20 72%);overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '#ybKutla.ac{opacity:1}#ybKutla *{box-sizing:border-box}'
    + '#ybKutla .yb-k{position:relative;width:300px;max-width:86%;text-align:center;color:#fff;font-family:Figtree,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transform:scale(.92);transition:transform .6s cubic-bezier(.2,1.3,.4,1)}'
    + '#ybKutla.ac .yb-k{transform:none}#ybKutla .yb-c{position:relative;width:190px;height:190px;margin:0 auto 10px}#ybKutla .yb-c svg{position:absolute;top:0;left:0;width:100%;height:100%;overflow:visible}'
    + '#ybKutla .yb-c img{position:absolute;top:50%;left:50%;width:82px;height:82px;margin:-41px 0 0 -41px;border-radius:19px;object-fit:cover;box-shadow:0 4px 16px rgba(0,0,0,.45)}'
    + '#ybKutla b{display:block;font-size:34px;line-height:1.15;font-weight:800;color:#ffd76a;text-shadow:0 2px 12px rgba(0,0,0,.5)}#ybKutla p{margin:8px 0 0;font-size:16px;line-height:1.4;color:#eef2ff}'
    + '#ybKutla small{display:block;margin-top:12px;font-size:13px;color:#c3cdec}'
    + '#ybKutla i{position:absolute;top:-12px;border-radius:50%;background:#fff;animation:ybKar linear infinite}#ybKutla .yb-i{animation:ybIsik 1.1s ease-in-out infinite alternate}'
    + '@keyframes ybKar{to{transform:translate3d(18px,105vh,0)}}@keyframes ybIsik{from{opacity:.35}to{opacity:1}}'
    + '@media (max-height:360px){#ybKutla .yb-k{width:440px;padding-left:170px;text-align:left;min-height:150px}#ybKutla .yb-c{position:absolute;left:0;top:0;width:150px;height:150px}#ybKutla .yb-c img{width:64px;height:64px;margin:-32px 0 0 -32px}#ybKutla b{font-size:28px}}'
    + '@media (prefers-reduced-motion:reduce){#ybKutla,#ybKutla .yb-k{transition:none}#ybKutla i{display:none}#ybKutla .yb-i{animation:none}}';
  function goster(y) {
    if (document.getElementById('ybKutla') || !document.body) return;
    var tr = /^tr/i.test(dil()), st = document.createElement('style'), d = document.createElement('div'), l = document.querySelector('link[rel="icon"]'), kar = '', i, bitti = false;
    st.textContent = CSS; document.head.appendChild(st);
    for (i = 0; i < 26; i++) { var b = 3 + i * 5 % 5; kar += '<i style="left:' + (i * 37 + 9) % 100 + '%;width:' + b + 'px;height:' + b + 'px;opacity:' + (0.45 + i % 4 * 0.15).toFixed(2) + ';animation-duration:' + (4 + i * 3 % 5) + 's;animation-delay:-' + (i * 1.7 % 6).toFixed(1) + 's"></i>'; }
    d.id = 'ybKutla'; d.setAttribute('role', 'status');
    d.innerHTML = kar + '<div class="yb-k">' + celenk(SIMGE || (l ? l.href : '')) + '<b>' + (tr ? 'Mutlu Yıllar!' : 'Happy New Year!') + '</b><p>' + (tr ? y + ' sana sağlık, neşe ve bol oyun getirsin.' : 'May ' + y + ' bring you health, joy and plenty of play.') + '</p><small>Alpaybora</small></div>';
    function kapat() { if (bitti) return; bitti = true; d.className = ''; setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); if (st.parentNode) st.parentNode.removeChild(st); }, 380); }
    var im = d.querySelector('img'); if (im) im.onerror = function () { im.style.display = 'none'; };
    d.addEventListener('click', kapat); document.body.appendChild(d); void d.offsetWidth; d.className = 'ac'; setTimeout(kapat, SURE);
  }
  window.ALPAYBORA_YILBASI = { yil: yil, goster: goster };
  var y = yil(new Date()); if (!y) return;
  var t0 = Date.now(), gordum = false;
  var bak = setInterval(function () {   // sahne görüldüyse kapanışı, hiç gelmediyse altı saniye beklenir
    var g = Date.now() - t0, e = acilis(); if (e) gordum = true;
    if (e && g < SON) return;
    if (!gordum && g < BEKLE) return;
    clearInterval(bak); if (!e) goster(y);
  }, 120);
})();
