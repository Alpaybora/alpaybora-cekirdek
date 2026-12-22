'use strict';
// Masa oyunları · masa yüzeyi: tahtanın ve taşların altındaki görsel, üstünde oyunun çizdiği hareket.
// Çekirdek modülü masa-yuzey (aileler/masa/yuzey, çekirdek 78). Oyunun içinde elle düzenlenmez: kur.js kurar.
// Oyuna özgü hiçbir şeye bağlı değildir. Görseller bu dosyanın yanındaki img/masa/ klasöründedir; kendi CSS'ini kendisi ekler.
//   MasaYuzey.uygula(el, id, canli)  yüzeyi el'in zeminine koyar, hareket katmanını el'in ilk çocuğu yapar. Tanımadığı id'de temizler ve false döner.
//   MasaYuzey.onizle(id)             mağaza karesi için CSS background değeri (küçük görsel); yoksa ''.
//   MasaYuzey.var(id)                bu masanın yüzey görseli var mı.
// Katman dokunuşu yakalamaz. canli false ise ya da telefonda "hareketi azalt" açıksa yalnız görsel kalır.
(function () {
  const YOL = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '') + 'img/masa/';
  // gorsel: açık temadaki görsel adı (yazılmazsa id, '' ise görseli henüz yok: zemini ve hareketi oyun çizer, buradan yalnız çerçeve gelir); koyuda, fxKoyu: koyu temadaki görsel adı ve hareketi (yoksa açık temadaki).
  // cerceve: CERCEVE'deki süslü kenar; taşların altında, hareketin üstünde durur. Köşeleri bozulmaz, kenarları desenini tekrar ederek uzar.
  const MASA = {
    cini: { gorsel: 'cini_acik', koyuda: 'cini_koyu', cerceve: 'cini', fx: ['sir', 'isilti'], fxKoyu: ['cicek', 'sir', 'isilti'] },
    zumrut: { cerceve: 'altin', fx: ['suzme', 'toz', 'isilti'] },
    bordo: { cerceve: 'altin', fx: ['mum', 'suzme', 'isilti'] },
    erguvan: { cerceve: 'altin', fx: ['suzme', 'yaprak', 'isilti'] },
    gol: { cerceve: 'deniz', fx: ['su', 'halka'] },
    cayir: { gorsel: '', cerceve: 'bahce', fx: [] },
    gecemasa: { gorsel: '', cerceve: 'sedef', fx: [] },
    m_kapadokya: { gorsel: '', cerceve: 'sedef', fx: [] },
    m_bogaz: { gorsel: '', cerceve: 'sedef', fx: [] },
    m_kar: { gorsel: '', cerceve: 'buz', fx: [] },
    m_lale: { gorsel: '', cerceve: 'bahce', fx: [] },
    m_ege: { gorsel: '', cerceve: 'deniz', fx: [] },
    m_kervan: { gorsel: '', cerceve: 'sedef', fx: [] }
  };
  // kose: görseldeki köşe karesinin kenarı (px); boy: ekrandaki köşe boyu.
  const CERCEVE = {
    altin: { kose: 476, boy: 'clamp(72px,26vmin,176px)' },
    cini: { kose: 284, boy: 'clamp(54px,19vmin,132px)' },
    sedef: { kose: 314, boy: 'clamp(50px,16vmin,112px)' },
    bahce: { kose: 362, boy: 'clamp(80px,29vmin,190px)' },
    deniz: { kose: 278, boy: 'clamp(52px,16.5vmin,116px)' },
    buz: { kose: 354, boy: 'clamp(68px,24vmin,160px)' }
  };
  const CSS = '.myz{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:inherit}.myz *{position:absolute;display:block;pointer-events:none}'
    + '.myn{position:absolute;inset:calc(var(--k)*.17);pointer-events:none}'
    // çerçeve
    + '.myc{position:absolute;inset:0;pointer-events:none;border-radius:inherit;overflow:hidden}.myc>i{position:absolute;inset:0;display:block;border:0 solid transparent;border-image:var(--src) var(--dil) fill/var(--k) round;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}'
    // çerçevenin üstünde gezen ışık: aynı dokuz parça maske olur
    + '.myc>b{position:absolute;inset:0;display:block;overflow:hidden;-webkit-mask-box-image:var(--src) var(--dil) fill/var(--k) round}.myc>b::before{content:"";position:absolute;inset:-20% -60%;background:linear-gradient(112deg,transparent 42%,rgba(255,246,205,.12) 46%,rgba(255,248,215,.5) 50%,rgba(255,246,205,.12) 54%,transparent 58%);animation:myzSuz 7s ease-in-out infinite}'
    + '@supports not (-webkit-mask-box-image:none){.myc>b{display:none}}'
    // kumaşın üstünden geçen geniş ışık
    + '.myz .suzme{inset:-20% -60%;background:linear-gradient(112deg,transparent 40%,rgba(255,244,214,.05) 45%,rgba(255,244,214,.2) 50%,rgba(255,244,214,.05) 55%,transparent 60%);animation:myzSuz 11s ease-in-out infinite}'
    + '@keyframes myzSuz{0%{transform:translateX(-45%)}70%,100%{transform:translateX(45%)}}'
    // çini sırının üstünden geçen keskin parlama
    + '.myz .sir{inset:-20% -60%;background:linear-gradient(112deg,transparent 43%,rgba(255,255,255,.18) 46%,rgba(255,255,255,.8) 48.5%,rgba(255,255,255,.3) 50%,transparent 51%,transparent 52.5%,rgba(255,255,255,.5) 53.5%,transparent 55%);animation:myzSuz 8s ease-in-out infinite}'
    + '.myz .sir.koyu{opacity:.22}'
    // desenin üstünde sırayla yanan turkuaz ışık: karışım, yalnız açık renkli çizgileri parlatır
    + '.myz .cicek{width:56%;aspect-ratio:1;margin:-28%;border-radius:50%;opacity:0;mix-blend-mode:color-dodge;background:radial-gradient(closest-side,rgba(70,225,235,.62),rgba(40,150,200,.22) 55%,transparent);animation:myzCic 12s ease-in-out infinite}'
    + '@keyframes myzCic{0%,34%,100%{opacity:0;transform:scale(.7)}17%{opacity:1;transform:scale(1.05)}}'
    // suyun dibinde oynayan ışık ağı (fx_su.webp döşenir) ve yüzeyde yayılan halkalar
    + '.myz .su{inset:-170px;background:url("' + YOL + 'fx_su.webp") 0 0/300px;mix-blend-mode:soft-light;opacity:.62;animation:myzSu 17s linear infinite}.myz .su.b{background-size:420px;opacity:.5;animation:myzSu2 26s linear infinite}'
    + '@keyframes myzSu{0%,100%{transform:translate(0,0)}50%{transform:translate(110px,-80px)}}@keyframes myzSu2{0%,100%{transform:translate(60px,0)}50%{transform:translate(-90px,110px)}}'
    + '.myz .halka{width:120px;height:120px;margin:-60px;border-radius:50%;border:2px solid rgba(235,255,255,.6);box-shadow:0 0 6px rgba(235,255,255,.35),inset 0 0 10px rgba(235,255,255,.3);opacity:0;animation:myzHal 9s ease-out infinite}'
    + '@keyframes myzHal{0%{opacity:0;transform:scale(.04)}6%{opacity:.8}45%,100%{opacity:0;transform:scale(1)}}'
    // iki köşede titreşen mum
    + '.myz .mum{width:90%;height:70%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,176,84,.42),rgba(255,140,60,.14) 55%,transparent);animation:myzMum 3.7s ease-in-out infinite}'
    + '.myz .mum.a{left:-35%;top:-25%}.myz .mum.b{right:-35%;bottom:-25%;animation-duration:4.9s;animation-delay:-2s}'
    + '@keyframes myzMum{0%,100%{opacity:.62;transform:scale(1)}18%{opacity:.9}31%{opacity:.7;transform:scale(1.04)}52%{opacity:1;transform:scale(1.07)}66%{opacity:.74}81%{opacity:.94;transform:scale(1.02)}}'
    // dört uçlu altın parıltı
    + '.myz .isilti{width:22px;height:22px;margin:-11px;opacity:0;background:radial-gradient(circle,#fff6d8 0 7%,rgba(255,214,120,.55) 14%,transparent 42%),linear-gradient(90deg,transparent,rgba(255,226,150,.95) 50%,transparent) center/100% 1.5px no-repeat,linear-gradient(transparent,rgba(255,226,150,.95) 50%,transparent) center/1.5px 100% no-repeat;animation:myzIsi 5s ease-in-out infinite}'
    + '@keyframes myzIsi{0%,62%,100%{opacity:0;transform:scale(.2) rotate(0)}80%{opacity:1;transform:scale(1) rotate(40deg)}}'
    // boydan boya giden taşıyıcı: toz yükselir, yaprak düşer
    + '.myz .yol{top:0;height:100%;width:0;animation:myzIn linear infinite}.myz .yol.yuk{animation-name:myzYuk}'
    + '@keyframes myzIn{from{transform:translateY(-6%)}to{transform:translateY(106%)}}@keyframes myzYuk{from{transform:translateY(104%)}to{transform:translateY(-6%)}}'
    + '.myz .toz{width:4px;height:4px;border-radius:50%;background:radial-gradient(circle,#fff0c0,rgba(255,205,105,.75) 45%,transparent 72%);animation:myzToz 4s ease-in-out infinite alternate}'
    + '@keyframes myzToz{from{transform:translateX(-14px);opacity:.25}to{transform:translateX(14px);opacity:1}}'
    + '.myz .yaprak{width:13px;height:9px;border-radius:90% 10% 80% 20%;background:linear-gradient(135deg,#ffc3e6,#e277bb 55%,#a93c86);box-shadow:0 3px 4px rgba(0,0,0,.35);animation:myzYap 4.5s ease-in-out infinite alternate}'
    + '@keyframes myzYap{from{transform:translateX(-24px) rotate(-50deg) rotateX(15deg)}to{transform:translateX(24px) rotate(130deg) rotateX(60deg)}}'
    + '@media (prefers-reduced-motion:reduce){.myz,.myc>b{display:none}}';
  // Yerler sabit bir dağılımdan gelir: her açılışta aynı, düzgün yayılmış, rastgele görünür.
  const dag = (i, k) => (i * k + 0.13) % 1, s1 = n => n.toFixed(1);
  const coklu = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const yol = (ic, sin, i, sure) => '<i class="yol' + sin + '" style="left:' + s1(4 + 92 * dag(i, 0.618)) + '%;animation-duration:' + s1(sure) + 's;animation-delay:-' + s1(sure * dag(i, 0.382)) + 's">' + ic + '</i>';
  const FX = {
    su: () => '<i class="su"></i><i class="su b"></i>',
    halka: () => [[24, 30], [71, 62], [44, 82], [80, 22]].map((k, i) => [0, .45].map(g => '<i class="halka" style="left:' + k[0] + '%;top:' + k[1] + '%;animation-delay:' + (i * 2.2 + g - 9).toFixed(2) + 's"></i>').join('')).join(''),
    cicek: () => [[8, 20], [92, 34], [14, 84], [86, 92], [50, 4], [4, 52]].map((k, i) => '<i class="cicek" style="left:' + k[0] + '%;top:' + k[1] + '%;animation-delay:' + (i * 2 - 12) + 's"></i>').join(''),
    sir: () => '<i class="sir' + (koyu() ? ' koyu' : '') + '"></i>',
    suzme: () => '<i class="suzme"></i>',
    mum: () => '<i class="mum a"></i><i class="mum b"></i>',
    isilti: () => coklu(9, i => '<i class="isilti" style="left:' + s1(6 + 88 * dag(i, 0.618)) + '%;top:' + s1(5 + 90 * dag(i, 0.271)) + '%;animation-duration:' + s1(4.6 + 3 * dag(i, 0.45)) + 's;animation-delay:-' + s1(7 * dag(i, 0.73)) + 's"></i>'),
    toz: () => coklu(16, i => yol('<b class="toz" style="animation-delay:-' + s1(8 * dag(i, 0.47)) + 's"></b>', ' yuk', i, 15 + 12 * dag(i, 0.29))),
    yaprak: () => coklu(10, i => yol('<b class="yaprak" style="animation-delay:-' + s1(9 * dag(i, 0.47)) + 's"></b>', '', i, 11 + 8 * dag(i, 0.29)))
  };
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const koyu = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : !!(mq && mq.matches); };
  const gorsel = (id, m) => koyu() && m.koyuda != null ? m.koyuda : m.gorsel != null ? m.gorsel : id;
  const kendi = id => Object.prototype.hasOwnProperty.call(MASA, id) ? MASA[id] : null;
  const katman = (el, ad) => Array.from(el.children).find(c => c.classList.contains(ad)) || null;
  function css() {
    if (document.getElementById('myzCss')) return;
    const s = document.createElement('style'); s.id = 'myzCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  const son = new Map();   // tema değişince yeniden çizmek için: kutu → [id, canli]
  function uygula(el, id, canli) {
    const m = kendi(id); let k = katman(el, 'myz'), c = katman(el, 'myc'), n = katman(el, 'myn');
    if (!m) { son.delete(el); if (el.dataset.myz) { el.style.removeProperty('background'); delete el.dataset.myz; } if (k) k.remove(); if (c) c.remove(); if (n) n.remove(); return false; }
    css(); son.set(el, [id, canli]);
    const g = gorsel(id, m), anahtar = id + '|' + g + '|' + koyu();
    if (el.dataset.myz !== anahtar) {
      if (g) el.style.background = 'url("' + YOL + 'masa_' + g + '.webp") center/cover no-repeat'; else el.style.removeProperty('background');
      el.dataset.myz = anahtar; if (k) { k.remove(); k = null; } if (c) { c.remove(); c = null; } if (n) { n.remove(); n = null; }
    }
    if (m.cerceve && !c) {
      c = document.createElement('div'); c.className = 'myc'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<i></i>';
      c.style.setProperty('--src', 'url("' + YOL + 'cerceve_' + m.cerceve + '.webp")'); c.style.setProperty('--dil', CERCEVE[m.cerceve].kose); c.style.setProperty('--k', CERCEVE[m.cerceve].boy); el.insertBefore(c, el.firstChild);
    }
    if (g && m.cerceve && !n) {   // zemin çerçevenin içine sığar: kenar süsü çerçevenin altında kaybolmaz
      n = document.createElement('div'); n.className = 'myn'; n.setAttribute('aria-hidden', 'true');
      n.style.setProperty('--k', CERCEVE[m.cerceve].boy); n.style.background = el.style.background;
    }
    if (c && !canli !== !c.querySelector('b')) { if (canli) c.appendChild(document.createElement('b')); else c.querySelector('b').remove(); }
    if (n && !n.parentNode) el.insertBefore(n, el.firstChild);
    const fx = koyu() && m.fxKoyu || m.fx;
    if (!canli || !fx.length) { if (k) k.remove(); return true; }
    if (!k) { k = document.createElement('div'); k.className = 'myz'; k.setAttribute('aria-hidden', 'true'); k.innerHTML = fx.map(f => FX[f]()).join(''); el.insertBefore(k, n ? n.nextSibling : el.firstChild); }
    return true;
  }
  if (mq && mq.addEventListener) mq.addEventListener('change', () => son.forEach((v, el) => uygula(el, v[0], v[1])));
  const onizle = id => { const m = kendi(id), g = m && gorsel(id, m); return g ? 'url("' + YOL + 'masa_' + g + '_k.webp") center/cover no-repeat' : ''; };
  window.MasaYuzey = { MASA, uygula, onizle, var: id => !!kendi(id) };
})();
