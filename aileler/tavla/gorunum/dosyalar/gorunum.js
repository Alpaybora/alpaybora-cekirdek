// Ortak görünüm katmanı (tavlalar, 29 Kasım 2026). Oyunun game.js'inden SONRA yüklenir; bütün tavlalarda aynıdır.
// Dik telefonda üst şerit (oyun adı, Kurallar, Profil, Yeni oyun, Hediye, Mağaza) iki puan kutusunun arasına taşınır; tahtaya yer açılır
// (kullanıcı, 28 Kasım 2026: "menü barları ve oyun ismini ortadaki boşluğa yerleştir"). Yan sütunlu yatay düzende eski yerine döner.
// Görünüm kuralları kit/gorunum.css'te (.scores.ust ...).
(function () {
  'use strict';
  const MQ = window.matchMedia ? matchMedia('not all and (min-aspect-ratio: 4/3) and (min-width: 540px)') : null;   // kit.css'teki yan sütun eşiği
  function ustKur() {
    const sc = document.querySelector('.scores'), top = document.querySelector('.top'), app = document.querySelector('.app');
    if (!sc || !top || !app) return;
    if (!top.querySelector('.kir')) { const k = document.createElement('i'); k.className = 'kir'; k.setAttribute('aria-hidden', 'true'); top.appendChild(k); }
    const c1 = document.getElementById('mid') || document.getElementById('chip1') || null;
    const dar = !!(MQ && MQ.matches);
    if (dar && top.parentNode !== sc) { sc.insertBefore(top, c1); sc.classList.add('ust'); }
    else if (!dar && top.parentNode === sc) { app.insertBefore(top, sc); sc.classList.remove('ust'); }
    if (window.Kit && Kit.fitTop) Kit.fitTop();
  }
  if (MQ) { if (MQ.addEventListener) MQ.addEventListener('change', ustKur); else if (MQ.addListener) MQ.addListener(ustKur); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ustKur); else ustKur();
  setTimeout(ustKur, 300);   // oyun üst şeridi kurduktan sonra bir kez daha
  if (window.Kit) Kit.gorunum = { ustKur };
})();
