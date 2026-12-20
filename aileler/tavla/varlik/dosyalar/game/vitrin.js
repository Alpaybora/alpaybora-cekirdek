'use strict';
// GULBAHA · vitrin: çarşıda satılan görünümlerin kataloğu.
//   Dünya salonları: her dilin kültüründen bir tahta (desen kodla çizilir).
//   Lüks salonlar: Saray, Gece bahçesi, Mermer ve altın. Doku, desen, 2.5 boyut malzeme ve canlı efektlerin hepsini kullanır.
//   Pullar, zarlar, avatarlar ve bayraklar.
// game.js bu kataloğu okur; burada yalnız veri ve çizim yardımcıları vardır.
(function () {
  const G = window.GBV = {};
  // ---------- Renk yardımcıları ----------
  const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const hi = c => mix(c, '#ffffff', 0.35), lo = c => mix(c, '#000000', 0.55);
  // Tahta değişkenleri: çerçeve, zemin, iki kapı rengi, masa, vurgu, dokular, desen.
  function vars(o) {
    const v = {
      '--frame': o.frame, '--frame-hi': hi(o.frame), '--frame-lo': lo(o.frame), '--field': o.field, '--recess': mix(o.field, '#000000', 0.3),
      '--pt-a': o.a, '--pt-a-lo': mix(o.a, '#000000', 0.45), '--pt-a-hi': hi(o.a), '--pt-b': o.b, '--pt-b-lo': mix(o.b, '#000000', 0.4), '--pt-b-hi': mix(o.b, '#ffffff', 0.5),
      '--tbl-a': o.tbl[0], '--tbl-b': o.tbl[1], '--ui-acc': o.acc,
      '--tx-wood': String(o.tx ? o.tx[0] : 0.35), '--tx-felt': String(o.tx ? o.tx[1] : 0.45), '--tx-velvet': String(o.tx ? o.tx[2] : 0.15), '--tx-pearl': String(o.tx ? o.tx[3] : 0),
      '--pat-f': String(o.pf || 0), '--pat-c': String(o.pc || 0)
    };
    return v;
  }

  // ---------- Desenler: her biri bir SVG desen karosu (id, renkler) ----------
  const star = (cx, cy, r, n, k) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI / n * i - Math.PI / 2, rr = i % 2 ? r * (k || 0.45) : r; p += (cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2) + ' '; } return '<polygon points="' + p + '"/>'; };
  const petals = (cx, cy, r, n, w, f) => { let s = ''; for (let i = 0; i < n; i++) s += '<ellipse cx="' + cx + '" cy="' + (cy - r) + '" rx="' + w + '" ry="' + r + '" fill="' + f + '" transform="rotate(' + (360 / n * i) + ' ' + cx + ' ' + cy + ')"/>'; return s; };
  const P = {
    // İznik lalesi ve karanfil yaprağı
    lale: (id, c) => '<pattern id="' + id + '" width="40" height="44" patternUnits="userSpaceOnUse"><path d="M20 7c4 4 7 9 5 14-1 3-3 4-5 4s-4-1-5-4c-2-5 1-10 5-14z" fill="' + c[1] + '"/><path d="M20 10c1.6 3 2 7 0 12-2-5-1.6-9 0-12z" fill="' + c[0] + '" opacity=".55"/><path d="M20 25v13" stroke="' + c[2] + '" stroke-width="1.6"/><path d="M20 33c-6-1-9-5-9-8 4 1 8 3 9 8zM20 31c6-1 9-5 9-8-4 1-8 3-9 8z" fill="' + c[2] + '"/><circle cx="0" cy="0" r="2" fill="' + c[0] + '"/><circle cx="40" cy="44" r="2" fill="' + c[0] + '"/></pattern>',
    // İngiliz ekosesi
    ekose: (id, c) => '<pattern id="' + id + '" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="' + c[0] + '" opacity=".5"/><rect y="12" width="36" height="8" fill="' + c[2] + '" opacity=".35"/><rect x="12" width="8" height="36" fill="' + c[2] + '" opacity=".35"/><rect y="27" width="36" height="1.4" fill="' + c[1] + '"/><rect x="27" width="1.4" height="36" fill="' + c[1] + '"/></pattern>',
    // Kara Orman oyma gülü
    oyma: (id, c) => '<pattern id="' + id + '" width="30" height="30" patternUnits="userSpaceOnUse"><g fill="none" stroke="' + c[0] + '" stroke-width="1.1"><circle cx="15" cy="15" r="9"/>' + [0, 60, 120].map(a => '<path d="M15 6a9 9 0 0 1 0 18a9 9 0 0 1 0-18" transform="rotate(' + a + ' 15 15)"/>').join('') + '</g><circle cx="15" cy="15" r="1.6" fill="' + c[0] + '"/></pattern>',
    // Art Nouveau kamçı kıvrımı
    nouveau: (id, c) => '<pattern id="' + id + '" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 38C10 6 28 50 48 14" fill="none" stroke="' + c[0] + '" stroke-width="1.5"/><path d="M24 2c3 4 3 8 0 11-3-3-3-7 0-11z" fill="' + c[1] + '"/><circle cx="40" cy="36" r="2" fill="' + c[0] + '"/></pattern>',
    // Talavera çinisi
    talavera: (id, c) => '<pattern id="' + id + '" width="32" height="32" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="30" height="30" fill="' + c[0] + '" opacity=".8"/>' + petals(16, 16, 7, 4, 3.6, c[1]) + '<circle cx="16" cy="16" r="3" fill="' + c[2] + '"/>' + [[1, 1], [31, 1], [1, 31], [31, 31]].map(q => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4" fill="' + c[2] + '"/>').join('') + '</pattern>',
    // Venedik mermeri: damarlar
    damar: (id, c) => '<pattern id="' + id + '" width="120" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><g fill="none" stroke="' + c[0] + '" stroke-linecap="round"><path d="M-5 30C20 22 34 44 60 34S100 18 125 28" stroke-width="1.2"/><path d="M-5 70C18 64 40 80 66 70S104 56 125 64" stroke-width=".7"/><path d="M40 0C46 20 36 40 52 60" stroke-width=".5" stroke="' + c[1] + '"/></g></pattern>',
    // Portekiz azulejosu
    azulejo: (id, c) => '<pattern id="' + id + '" width="32" height="32" patternUnits="userSpaceOnUse"><g fill="none" stroke="' + c[0] + '" stroke-width="2"><path d="M0 16a16 16 0 0 0 16-16M32 16a16 16 0 0 1-16 16M16 0a16 16 0 0 0 16 16M16 32a16 16 0 0 1-16-16"/></g><circle cx="16" cy="16" r="4.5" fill="' + c[0] + '"/>' + star(16, 16, 9, 4, 0.3).replace('<polygon', '<polygon fill="' + c[0] + '" opacity=".55"') + '</pattern>',
    // Delft çinisi
    delft: (id, c) => '<pattern id="' + id + '" width="36" height="36" patternUnits="userSpaceOnUse"><rect x=".5" y=".5" width="35" height="35" fill="none" stroke="' + c[0] + '" stroke-opacity=".35"/><circle cx="18" cy="18" r="8" fill="none" stroke="' + c[0] + '" stroke-width="1.6"/><path d="M18 11v14M11 18h14" stroke="' + c[0] + '" stroke-width="1.6"/>' + [[3, 3], [33, 3], [3, 33], [33, 33]].map(q => '<path d="M' + q[0] + ' ' + q[1] + 'm-3 0h6m-3-3v6" stroke="' + c[0] + '" stroke-width="1.4"/>').join('') + '</pattern>',
    // Leh kâğıt oyma rozeti
    rozet: (id, c) => '<pattern id="' + id + '" width="40" height="40" patternUnits="userSpaceOnUse">' + petals(20, 20, 10, 8, 3.2, c[0]) + petals(20, 20, 6, 8, 2.4, c[2]) + '<circle cx="20" cy="20" r="3.6" fill="' + c[1] + '"/><circle cx="20" cy="20" r="1.4" fill="' + c[3] + '"/></pattern>',
    // Rus hohloması: kırmızı yemiş, altın yaprak
    hohloma: (id, c) => '<pattern id="' + id + '" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M4 40C10 24 24 20 40 6" fill="none" stroke="' + c[1] + '" stroke-width="1.4"/><path d="M14 28c-6-1-9-5-8-9 5 1 8 4 8 9zM26 18c-2-6 0-10 4-11 1 5-1 9-4 11z" fill="' + c[1] + '"/><circle cx="30" cy="26" r="3.4" fill="' + c[0] + '"/><circle cx="35" cy="22" r="2.6" fill="' + c[0] + '"/><circle cx="10" cy="12" r="2.4" fill="' + c[0] + '"/></pattern>',
    // Japon kiraz çiçeği ve altın toz
    sakura: (id, c) => '<pattern id="' + id + '" width="48" height="48" patternUnits="userSpaceOnUse">' + petals(14, 14, 5, 5, 3.2, c[0]) + '<circle cx="14" cy="14" r="1.6" fill="' + c[1] + '"/>' + petals(36, 34, 3.6, 5, 2.4, c[0]) + '<g fill="' + c[1] + '"><circle cx="30" cy="10" r=".9"/><circle cx="6" cy="38" r=".7"/><circle cx="44" cy="20" r=".6"/></g></pattern>',
    // Kore sedef bulutu
    bulut: (id, c) => '<pattern id="' + id + '" width="40" height="32" patternUnits="userSpaceOnUse"><path d="M6 20c0-5 6-7 9-4 1-5 9-6 11-1 4-2 8 1 7 5H6z" fill="' + c[0] + '"/><path d="M14 18c2-3 5-3 6 0M23 17c2-2 4-1 5 1" fill="none" stroke="#000" stroke-opacity=".25" stroke-width=".8"/></pattern>',
    // Çin meander deseni
    meander: (id, c) => '<pattern id="' + id + '" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M2 22V2h20v16H6V6h12v8h-8v-4" fill="none" stroke="' + c[0] + '" stroke-width="1.6" stroke-linecap="square"/></pattern>',
    // Sekiz kollu yıldız örgüsü
    yildiz8: (id, c) => '<pattern id="' + id + '" width="40" height="40" patternUnits="userSpaceOnUse"><g fill="none" stroke="' + c[0] + '" stroke-width="1.2"><rect x="11" y="11" width="18" height="18"/><rect x="11" y="11" width="18" height="18" transform="rotate(45 20 20)"/><path d="M0 20h7M33 20h7M20 0v7M20 33v7"/></g><circle cx="20" cy="20" r="3" fill="' + c[1] + '"/></pattern>',
    // Zeytin dalı
    zeytin: (id, c) => '<pattern id="' + id + '" width="44" height="36" patternUnits="userSpaceOnUse"><path d="M4 30C14 24 26 20 40 8" fill="none" stroke="' + c[1] + '" stroke-width="1.2"/>' + [[12, 25, -35], [20, 21, 20], [27, 17, -40], [33, 13, 25]].map(q => '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="4.6" ry="1.6" fill="' + c[0] + '" transform="rotate(' + q[2] + ' ' + q[0] + ' ' + q[1] + ')"/>').join('') + '<circle cx="36" cy="18" r="2" fill="' + c[1] + '"/></pattern>',
    // Mermer kakma çiçek (pietra dura)
    kakma: (id, c) => '<pattern id="' + id + '" width="44" height="44" patternUnits="userSpaceOnUse">' + petals(22, 22, 7, 6, 3, c[0]) + '<circle cx="22" cy="22" r="2.6" fill="' + c[3] + '"/><path d="M22 30c-2 6-8 8-12 8M22 30c2 6 8 8 12 8" fill="none" stroke="' + c[1] + '" stroke-width="1.4"/><ellipse cx="10" cy="36" rx="3.5" ry="1.4" fill="' + c[1] + '"/><ellipse cx="34" cy="36" rx="3.5" ry="1.4" fill="' + c[1] + '"/><circle cx="4" cy="6" r="1.6" fill="' + c[2] + '"/></pattern>',
    // Endonezya batiği: kawung
    kawung: (id, c) => '<pattern id="' + id + '" width="32" height="32" patternUnits="userSpaceOnUse">' + [0, 90, 180, 270].map(a => '<ellipse cx="16" cy="7.5" rx="5" ry="7" fill="' + c[0] + '" transform="rotate(' + a + ' 16 16)"/>').join('') + '<circle cx="16" cy="16" r="2" fill="' + c[1] + '"/>' + [0, 90, 180, 270].map(a => '<circle cx="16" cy="6" r="1.3" fill="' + c[1] + '" transform="rotate(' + a + ' 16 16)"/>').join('') + '</pattern>',
    // Lüks: rumi altın kıvrım (Saray çerçevesi)
    rumi: (id, c) => '<pattern id="' + id + '" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M2 26C2 12 12 4 26 4M26 4c-4 4-4 9 0 12M2 26c4-4 9-4 12 0" fill="none" stroke="' + c[0] + '" stroke-width="1.4"/><circle cx="14" cy="14" r="1.8" fill="' + c[0] + '"/><circle cx="26" cy="26" r="1.2" fill="' + c[1] + '"/></pattern>',
    // Lüks: sarmaşık (Gece bahçesi çerçevesi)
    sarmasik: (id, c) => '<pattern id="' + id + '" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 20C10 10 20 30 40 20" fill="none" stroke="' + c[0] + '" stroke-width="1.6"/><path d="M10 15c-3-4-1-8 3-8 1 4-1 7-3 8zM28 24c3 4 1 8-3 8-1-4 1-7 3-8z" fill="' + c[0] + '"/>' + petals(20, 20, 2.6, 5, 1.8, c[1]) + '</pattern>',
    // Lüks: gül gölgeleri (Gece bahçesi zemini)
    gulgolge: (id, c) => '<pattern id="' + id + '" width="80" height="80" patternUnits="userSpaceOnUse"><g fill="' + c[0] + '"><circle cx="20" cy="22" r="7"/><circle cx="60" cy="62" r="5"/></g><g fill="none" stroke="' + c[0] + '" stroke-width="1"><path d="M20 15c4 2 5 7 0 9-5-2-4-7 0-9zM60 57c3 2 4 5 0 7-4-2-3-5 0-7z"/><path d="M20 29c0 10 6 16 14 18M60 67c-2 6-8 9-14 10"/></g></pattern>'
  };
  G.pattern = (key, id, c) => (P[key] ? P[key](id, c) : '');
  G.vars = vars;

  // ---------- Tahta görünümleri ----------
  // tier: 'dunya' (kültür salonları), 'luks' (lüks salonlar). lang: o kültürün dili; çarşıda o dili konuşana önce gösterilir.
  const D = (name, desc, lang, o) => ({ name: name, desc: desc, price: o.price || 50, tier: 'dunya', lang: lang, pat: o.pat, patc: o.patc, vars: vars(o), swatch: '--frame' });
  const tx_ = window.tx;
  G.SETS = {
    cini: D(tx_('İznik çinisi'), tx_('Kobalt çerçevede lale ve karanfil, mercan kırmızısı kapılar.'), 'tr', { frame: '#1e3b78', field: '#16294f', a: '#c8423a', b: '#f3efe6', tbl: ['#1d2c4f', '#0a1022'], acc: '#f08a80', pat: 'lale', patc: ['#f3efe6', '#c8423a', '#2f8c6e'], pf: 0.6, pc: 0.16 }),
    kutuphane: D(tx_('Kütüphane'), tx_('Maun çerçeve, kan kırmızısı deri, ekose ve pirinç.'), 'en', { frame: '#5a2318', field: '#5b1f22', a: '#b8923f', b: '#efe4cc', tbl: ['#3a2418', '#120a06'], acc: '#d9b25e', tx: [0.55, 0.2, 0.3, 0], pat: 'ekose', patc: ['#1f4a3a', '#c9a24a', '#000000'], pf: 0, pc: 0.26 }),
    karaorman: D(tx_('Kara Orman'), tx_('Oyma gürgen çerçeve, yosun yeşili keçe.'), 'de', { frame: '#3b2a1c', field: '#2e4a2c', a: '#8c5a2b', b: '#e9dfc6', tbl: ['#2a2a1c', '#0c0d08'], acc: '#cfd77a', tx: [0.6, 0.5, 0.1, 0], pat: 'oyma', patc: ['#e9d6ae'], pf: 0.42, pc: 0 }),
    nouveau: D(tx_('Art Nouveau'), tx_('Patlıcan moru çerçeve, adaçayı keçe, kamçı kıvrımları.'), 'fr', { frame: '#3a2b3f', field: '#2f4f45', a: '#c9a66b', b: '#efe6dc', tbl: ['#2f2436', '#0e0a12'], acc: '#e2c58e', pat: 'nouveau', patc: ['#d8b77a', '#9fbfa8'], pf: 0.55, pc: 0.14 }),
    talavera: D(tx_('Talavera'), tx_('Pişmiş toprak çerçeve, kobalt ve sarı çiniler.'), 'es', { frame: '#8a3b1e', field: '#183a6b', a: '#e9b736', b: '#f7f1e4', tbl: ['#4a2414', '#140904'], acc: '#f1c24e', pat: 'talavera', patc: ['#f7f1e4', '#1d4fa0', '#e9b736'], pf: 0.62, pc: 0.1 }),
    venedik: D(tx_('Venedik mermeri'), tx_('Bordo çerçeve, damarlı yeşil mermer zemin.'), 'it', { frame: '#4a1a24', field: '#2f4a46', a: '#b99254', b: '#f2ece0', tbl: ['#3a1a20', '#10070a'], acc: '#e6b8a0', tx: [0.3, 0.15, 0.2, 0], pat: 'damar', patc: ['#f2efe8', '#b9b2a2'], pf: 0.15, pc: 0.4 }),
    azulejo: D(tx_('Azulejo'), tx_('Mavi beyaz çini çerçeve, okyanus mavisi zemin.'), 'pt', { frame: '#e9e4d8', field: '#173a63', a: '#2a62b8', b: '#f4f0e6', tbl: ['#22344f', '#0a111c'], acc: '#7fb2f0', tx: [0.1, 0.4, 0.15, 0], pat: 'azulejo', patc: ['#1d4fa0'], pf: 0.8, pc: 0.08 }),
    delft: D(tx_('Delft mavisi'), tx_('Beyaz porselen çerçevede Delft çinileri.'), 'nl', { frame: '#f2efe6', field: '#1d3e7a', a: '#3b6fc4', b: '#f5f2ea', tbl: ['#1f2f4a', '#0a0f19'], acc: '#8db3ff', tx: [0.08, 0.4, 0.15, 0], pat: 'delft', patc: ['#2a55a8'], pf: 0.8, pc: 0.08 }),
    wycinanki: D(tx_('Wycinanki'), tx_('Siyah çerçevede renkli kâğıt oyma rozetleri.'), 'pl', { frame: '#1d1d22', field: '#26452f', a: '#d23a3a', b: '#f3e9d2', tbl: ['#2a1f22', '#0b0809'], acc: '#f2c230', pat: 'rozet', patc: ['#d23a3a', '#f2c230', '#2e8a4a', '#3a6fd0'], pf: 0.85, pc: 0 }),
    hohloma: D(tx_('Hohloma'), tx_('Siyah lake, kırmızı yemişler ve altın yapraklar.'), 'ru', { frame: '#141110', field: '#1f1512', a: '#c4221b', b: '#e2b13c', tbl: ['#2a1210', '#0b0504'], acc: '#e2b13c', tx: [0.15, 0.35, 0.25, 0], pat: 'hohloma', patc: ['#c4221b', '#e2b13c'], pf: 0.9, pc: 0.12 }),
    sakura: D(tx_('Sakura lakesi'), tx_('Siyah lake çerçeve, çivit zemin, kiraz çiçekleri.'), 'ja', { frame: '#151012', field: '#1e2a4a', a: '#e7a1b5', b: '#f4ecd9', tbl: ['#241a24', '#0b080b'], acc: '#f3b7c6', tx: [0.12, 0.35, 0.2, 0], pat: 'sakura', patc: ['#f3b7c6', '#e8c065'], pf: 0.7, pc: 0.22 }),
    najeon: D(tx_('Najeon'), tx_('Siyah lake üstünde sedef bulutlar.'), 'ko', { frame: '#0f0f12', field: '#1d3b3a', a: '#8fc6c0', b: '#f2ece0', tbl: ['#1a2224', '#070a0b'], acc: '#a6dbd3', tx: [0.1, 0.4, 0.15, 0.25], pat: 'bulut', patc: ['url(#gbIri)'], pf: 0.85, pc: 0 }),
    yesim: D(tx_('Yeşim ve lake'), tx_('Kırmızı lake çerçeve, yeşim zemin, altın meander.'), 'zh', { frame: '#8a1a14', field: '#2d5a46', a: '#d9b04a', b: '#efe7d2', tbl: ['#3a1410', '#120504'], acc: '#e8c35a', tx: [0.12, 0.35, 0.25, 0], pat: 'meander', patc: ['#e0b54c'], pf: 0.7, pc: 0.1 }),
    arabesk: D(tx_('Arabesk'), tx_('Ceviz çerçevede sekiz kollu yıldız örgüsü, firuze zemin.'), 'ar', { frame: '#3a2a1a', field: '#1b4a4f', a: '#c9a35a', b: '#f1e8d6', tbl: ['#2c2418', '#0d0a06'], acc: '#e5c27a', pat: 'yildiz8', patc: ['#d9b56a', '#f1e8d6'], pf: 0.65, pc: 0.14 }),
    akdeniz: D(tx_('Akdeniz taşı'), tx_('Kireçtaşı çerçeve, zeytin yeşili zemin, zeytin dalları.'), 'he', { frame: '#c9b48c', field: '#4a5a34', a: '#8a9a5a', b: '#f2ead8', tbl: ['#3a3424', '#11100a'], acc: '#d9c88e', tx: [0.15, 0.45, 0.15, 0], pat: 'zeytin', patc: ['#5f6e3a', '#3a4424'], pf: 0.5, pc: 0.12 }),
    pietra: D(tx_('Mermer kakma'), tx_('Beyaz mermere kakılmış lal, zümrüt ve lacivert taş çiçekler.'), 'hi', { frame: '#ece7dc', field: '#1f3c3a', a: '#2e6fa8', b: '#f3eee4', tbl: ['#2c2a26', '#0d0c0a'], acc: '#e6c070', tx: [0.05, 0.4, 0.15, 0], pat: 'kakma', patc: ['#c4423a', '#2e8a5a', '#2e5fa8', '#e0b04a'], pf: 0.9, pc: 0 }),
    batik: D(tx_('Batik'), tx_('Soga kahvesi çerçevede kawung deseni, çivit zemin.'), 'id', { frame: '#4a2c18', field: '#26324a', a: '#b8742c', b: '#efe2c8', tbl: ['#2e2014', '#0d0905'], acc: '#e1b56a', pat: 'kawung', patc: ['#e8d2a6', '#6a3a18'], pf: 0.6, pc: 0.15 })
  };
  // Lüks salonlar: kendi dokusu, deseni, kapı malzemesi ve canlı efektiyle gelir.
  const L = (name, desc, scene, o) => Object.assign(D(name, desc, null, o), { tier: 'luks', price: o.price || 150, scene: scene, mat: o.mat });
  Object.assign(G.SETS, {
    saray: L(tx_('✦ Saray salonu'), tx_('Abanoz çerçevede altın rumi, kobalt zeminde altın laleler, altın ve sedef kapılar, mum ışığı.'), 'saray', { frame: '#16110c', field: '#14306a', a: '#d9ae4a', b: '#f4ede0', tbl: ['#3a2410', '#0d0703'], acc: '#f0c860', tx: [0.3, 0.35, 0.35, 0], pat: 'rumi', patc: ['#e3b64e', '#fff1c4'], pf: 0.9, pc: 0, mat: ['metal', 'sedef'] }),
    bahce: L(tx_('✦ Gece bahçesi'), tx_('Ay ışığında gül bahçesi: sarmaşıklı çerçeve, süzülen yapraklar, ateş böcekleri; kapı kurulunca gül açar.'), 'bahce', { frame: '#1c2a22', field: '#141c33', a: '#e58ea2', b: '#dfe6f2', tbl: ['#1a2236', '#05070d'], acc: '#f2a6b8', tx: [0.25, 0.4, 0.45, 0], pat: 'sarmasik', patc: ['#4f8a5a', '#e58ea2'], pf: 0.85, pc: 0, mat: ['sedef', 'metal'] }),
    mermer: L(tx_('✦ Mermer ve altın'), tx_('Beyaz Carrara çerçeve, siyah mermer zemin, altın kapılar; pul konunca altın halka yayılır.'), 'mermer', { frame: '#e9e6df', field: '#24262b', a: '#d4ac4c', b: '#ece8e0', tbl: ['#2a2a2c', '#0a0a0b'], acc: '#e8c66a', tx: [0, 0.1, 0.2, 0], pat: null, pf: 0, pc: 0, mat: ['metal', 'mermer'] })
  });

  // ---------- Pullar: [yüz, kenar, yan, yazı, malzeme] × iki oyuncu ----------
  G.PUL = {
    yakut: { name: tx_('İnci ve yakut'), price: 40, c: [['#f5ede4', '#c9b6a0', '#cbb9a6', '#2c2118', 'sedef'], ['#9b1230', '#e88aa0', '#4d0716', '#ffe3ea', 'sedef']] },
    kehribar: { name: tx_('Kehribar ve abanoz'), price: 40, c: [['#e8a33a', '#b06d14', '#8a520c', '#3a2004', null], ['#2a1a10', '#8a5a30', '#120a05', '#f0d9b0', 'ahsap']] },
    lake: { name: tx_('Kırmızı ve siyah lake'), price: 40, c: [['#c8321e', '#f08a6a', '#6a140a', '#fff0e8', null], ['#121214', '#8a7444', '#000000', '#e8c060', 'metal']] },
    cini: { name: tx_('Çini ve lacivert'), price: 50, c: [['#f6f3ec', '#2f5fb0', '#c9c2b0', '#1d3f80', 'mermer'], ['#1d3f80', '#f6f3ec', '#0e2550', '#f6f3ec', null]] },
    yesim: { name: tx_('Yeşim'), price: 50, c: [['#cfe8d6', '#7aa88a', '#8ab89a', '#1e4030', 'mermer'], ['#2e6a4c', '#a8d8b8', '#123a28', '#eaf6ee', 'zumrut']] },
    oniks: { name: tx_('Gümüş ve oniks'), price: 50, c: [['#e3e6ea', '#9aa2ae', '#7d8591', '#1a1e26', 'metal'], ['#15161a', '#6a6f7a', '#050506', '#e8eaee', 'mermer']] },
    bakir: { name: tx_('Bakır ve tunç'), price: 60, c: [['#c8743a', '#f0b48a', '#7a3a14', '#2a1206', 'metal'], ['#5a4a2a', '#b8a26a', '#2a2210', '#f3e6c4', 'metal']] },
    bayrak: { name: tx_('Bayraklı pullar'), price: 40, tier: 'bayrak', flag: true, c: [['#f4efe6', '#d9cdb2', '#bfa984', '#2c2118', null], ['#6d1a36', '#d9929f', '#35081a', '#f6d9de', null]] },
    saray: { name: tx_('✦ Saray: fildişi ve abanoz'), price: 150, tier: 'luks', c: [['#f6efe0', '#e0b54c', '#c9b48a', '#4a3508', 'sedef'], ['#16110c', '#e0b54c', '#000000', '#f0c860', 'metal']] },
    gulkuvars: { name: tx_('✦ Gül kuvars ve lal'), price: 120, tier: 'luks', c: [['#f6c9d3', '#ffffff', '#d295a4', '#5a1a2a', 'sedef'], ['#5e0f26', '#ff9fb2', '#2a0410', '#ffe0e8', 'zumrut']] },
    kristal: { name: tx_('✦ Kristal ve obsidyen'), price: 150, tier: 'luks', c: [['#e6f2fb', '#ffffff', '#a9c6dc', '#163050', 'sedef'], ['#16141c', '#9aa0c0', '#000000', '#dfe4ff', 'mermer']] }
  };
  // ---------- Zarlar: [parlak, yüz, nokta, yan] ----------
  G.ZAR = {
    kemik: { name: tx_('Kemik zar'), price: 15, c: ['#f2ead8', '#d9cdb2', '#2a2216', '#a89a78'] },
    yakut: { name: tx_('Yakut zar'), price: 30, c: ['#d2304a', '#8e1029', '#ffffff', '#4d0716'] },
    cini: { name: tx_('Çini zar'), price: 40, c: ['#ffffff', '#eef2f8', '#1d4fa0', '#9fb0cc'] },
    lake: { name: tx_('Lake zar'), price: 50, c: ['#2a2a2e', '#0a0a0c', '#e8c060', '#000000'] },
    bakir: { name: tx_('Bakır zar'), price: 50, c: ['#e09a5a', '#b8642a', '#2a1206', '#6a2c0a'] },
    sedef: { name: tx_('Sedef zar'), price: 60, c: ['#fff6ff', '#dfeee9', '#4a2a3a', '#b8a8b8'] },
    yildizli: { name: tx_('✦ Yıldızlı gece zarı'), price: 100, tier: 'luks', c: ['#2c3a7a', '#121a44', '#f4d06a', '#060b24'] },
    varak: { name: tx_('✦ Altın varak zar'), price: 120, tier: 'luks', c: ['#ffe9a8', '#d9a83a', '#7a0f1f', '#8a6410'] },
    kristal: { name: tx_('✦ Kristal zar'), price: 120, tier: 'luks', cls: 'kristal', c: ['rgba(240,248,255,.95)', 'rgba(160,200,235,.62)', '#0b2a4a', 'rgba(90,130,170,.8)'] }
  };
  // ---------- Avatarlar (24 × 24) ----------
  const W = '#fff';
  G.AV = {
    nar: { name: tx_('Nar'), price: 15, bg: '#8e1631', d: '<circle cx="12" cy="13.5" r="6.5" fill="' + W + '"/><path d="M10 6.5l1-2 1 1.4 1-1.4 1 2z" fill="' + W + '"/><g fill="#8e1631"><circle cx="10" cy="12.5" r="1"/><circle cx="13" cy="12" r="1"/><circle cx="11.5" cy="15" r="1"/><circle cx="14.5" cy="15" r="1"/></g>' },
    kus: { name: tx_('Kuş'), price: 15, bg: '#2a62b8', d: '<path d="M4 14c3-1 5-4 6-7 1 3 3 5 6 5l4-2-2 4c-2 4-7 6-12 4z" fill="' + W + '"/><circle cx="15" cy="11" r=".9" fill="#2a62b8"/>' },
    gunes: { name: tx_('Güneş'), price: 15, bg: '#e09a2a', d: '<circle cx="12" cy="12" r="4.5" fill="' + W + '"/><g stroke="' + W + '" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/></g>' },
    kalp: { name: tx_('Kalp'), price: 15, bg: '#c4223a', d: '<path d="M12 19.5s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.3c0 4.8-7 9.2-7 9.2z" fill="' + W + '"/>' },
    cay: { name: tx_('Çay'), price: 20, bg: '#7a2a14', d: '<path d="M8.5 6h7l-1 11a2.5 2.5 0 0 1-5 0z" fill="' + W + '" fill-opacity=".9"/><path d="M9.2 10h5.6l-.6 6.6a1.6 1.6 0 0 1-3.2 0z" fill="#c45a2a"/><path d="M6 19.5h12" stroke="' + W + '" stroke-width="1.6" stroke-linecap="round"/>' },
    yaprak: { name: tx_('Çınar yaprağı'), price: 20, bg: '#2e7a4a', d: '<path d="M12 3l2 4 4-1-1 4 4 2-4 2 1 4-4-1-2 4-2-4-4 1 1-4-4-2 4-2-1-4 4 1z" fill="' + W + '"/><path d="M12 9v12" stroke="#2e7a4a" stroke-width="1.2"/>' },
    kedi: { name: tx_('Kedi'), price: 25, bg: '#4a3a5a', d: '<path d="M6 8l2-4 3 3h2l3-3 2 4v6a6 6 0 0 1-12 0z" fill="' + W + '"/><g fill="#4a3a5a"><circle cx="10" cy="12" r="1"/><circle cx="14" cy="12" r="1"/><path d="M11 15h2l-1 1z"/></g>' },
    sakura: { name: tx_('Kiraz çiçeği'), price: 25, bg: '#c95a7a', d: petals(12, 12, 4.6, 5, 3, W) + '<circle cx="12" cy="12" r="1.8" fill="#f2c230"/>' },
    lotus: { name: tx_('Nilüfer'), price: 25, bg: '#5a3a8a', d: '<path d="M12 6c2 3 2 7 0 11-2-4-2-8 0-11zM12 17c-4-1-7-4-7-8 3 0 6 3 7 8zM12 17c4-1 7-4 7-8-3 0-6 3-7 8z" fill="' + W + '"/><path d="M5 18.5h14" stroke="' + W + '" stroke-width="1.4" stroke-linecap="round"/>' },
    kule: { name: tx_('Kule'), price: 30, bg: '#3a4a5a', d: '<path d="M7 20h10l-1-3V9h1V5h-2v2h-2V5h-2v2H9V5H7v4h1v8z" fill="' + W + '"/>' },
    sultan: { name: tx_('✦ Sultan'), price: 80, tier: 'luks', bg: '#14306a', d: '<path d="M4.5 16l-1-8 4.6 3.4L12 5l3.9 6.4L20.5 8l-1 8z" fill="#f0c860"/><circle cx="12" cy="13" r="1.8" fill="#c4223a"/><circle cx="8" cy="14" r="1.1" fill="#2e8a5a"/><circle cx="16" cy="14" r="1.1" fill="#2e8a5a"/><path d="M5 18.5h14" stroke="#f0c860" stroke-width="1.8" stroke-linecap="round"/>' },
    tavus: { name: tx_('✦ Tavus'), price: 80, tier: 'luks', bg: '#0e3a33', d: [0, 1, 2, 3, 4, 5, 6].map(i => { const a = (-75 + i * 25) * Math.PI / 180, x = 12 + 8 * Math.sin(a), y = 16 - 8 * Math.cos(a); return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2" fill="#2a8acf"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r=".9" fill="#f0c860"/>'; }).join('') + '<path d="M12 9c1.5 2 1.5 6 0 10-1.5-4-1.5-8 0-10z" fill="#3ab0a0"/>' }
  };

  // ---------- Bayraklar (sade çizim; armalar yalınlaştırıldı) ----------
  const st5 = (cx, cy, r, f) => star(cx, cy, r, 5, 0.382).replace('<polygon', '<polygon fill="' + f + '"');
  const tri3 = (a, b, c, v) => (v ? '<rect width="3" height="2" fill="' + a + '"/><rect x="1" width="1" height="2" fill="' + b + '"/><rect x="2" width="1" height="2" fill="' + c + '"/>' : '<rect width="3" height="2" fill="' + a + '"/><rect y=".667" width="3" height=".667" fill="' + b + '"/><rect y="1.333" width="3" height=".667" fill="' + c + '"/>');
  const F = (name, vb, s) => ({ name: name, vb: vb, s: s });
  G.FLAGS = {
    tr: F(tx_('Türkiye'), '0 0 30 20', '<rect width="30" height="20" fill="#e30a17"/><circle cx="10.6" cy="10" r="5" fill="#fff"/><circle cx="11.85" cy="10" r="4" fill="#e30a17"/>' + st5(16.2, 10, 2.4, '#fff').replace('points="', 'transform="rotate(-18 16.2 10)" points="')),
    az: F(tx_('Azerbaycan'), '0 0 30 20', '<rect width="30" height="20" fill="#00b5e2"/><rect y="6.67" width="30" height="6.67" fill="#ef3340"/><rect y="13.33" width="30" height="6.67" fill="#509e2f"/><circle cx="14" cy="10" r="2.6" fill="#fff"/><circle cx="14.7" cy="10" r="2.1" fill="#ef3340"/>' + star(17.4, 10, 1.3, 8, 0.5).replace('<polygon', '<polygon fill="#fff"')),
    us: F(tx_('ABD'), '0 0 38 20', Array.from({ length: 13 }, (x, i) => '<rect y="' + (i * 20 / 13).toFixed(3) + '" width="38" height="' + (20 / 13).toFixed(3) + '" fill="' + (i % 2 ? '#fff' : '#b22234') + '"/>').join('') + '<rect width="15.2" height="10.77" fill="#3c3b6e"/><g fill="#fff">' + Array.from({ length: 20 }, (x, i) => '<circle cx="' + (1.6 + (i % 5) * 3 + (Math.floor(i / 5) % 2) * 1.5).toFixed(1) + '" cy="' + (1.4 + Math.floor(i / 5) * 2.6).toFixed(1) + '" r=".5"/>').join('') + '</g>'),
    gb: F(tx_('Birleşik Krallık'), '0 0 60 30', '<rect width="60" height="30" fill="#012169"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0L0 30" stroke="#c8102e" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/>'),
    de: F(tx_('Almanya'), '0 0 5 3', '<rect width="5" height="3" fill="#000"/><rect y="1" width="5" height="1" fill="#dd0000"/><rect y="2" width="5" height="1" fill="#ffce00"/>'),
    fr: F(tx_('Fransa'), '0 0 3 2', tri3('#002395', '#fff', '#ed2939', true)),
    es: F(tx_('İspanya'), '0 0 3 2', '<rect width="3" height="2" fill="#aa151b"/><rect y=".5" width="3" height="1" fill="#f1bf00"/>'),
    it: F(tx_('İtalya'), '0 0 3 2', tri3('#009246', '#fff', '#ce2b37', true)),
    pt: F(tx_('Portekiz'), '0 0 30 20', '<rect width="30" height="20" fill="#da291c"/><rect width="12" height="20" fill="#046a38"/><circle cx="12" cy="10" r="4" fill="#ffe900"/><circle cx="12" cy="10" r="2.2" fill="#da291c"/><rect x="11" y="8.6" width="2" height="2.8" fill="#fff"/>'),
    br: F(tx_('Brezilya'), '0 0 30 21', '<rect width="30" height="21" fill="#009c3b"/><path d="M15 2.5L27.5 10.5 15 18.5 2.5 10.5z" fill="#ffdf00"/><circle cx="15" cy="10.5" r="4.6" fill="#002776"/><path d="M10.6 9.6c3-.8 6.4-.4 8.8 1.2" stroke="#fff" stroke-width=".7" fill="none"/>'),
    nl: F(tx_('Hollanda'), '0 0 3 2', tri3('#ae1c28', '#fff', '#21468b')),
    be: F(tx_('Belçika'), '0 0 3 2', tri3('#000', '#fdda24', '#ef3340', true)),
    at: F(tx_('Avusturya'), '0 0 3 2', tri3('#ed2939', '#fff', '#ed2939')),
    ch: F(tx_('İsviçre'), '0 0 20 20', '<rect width="20" height="20" fill="#d52b1e"/><path d="M8 4h4v4h4v4h-4v4H8v-4H4V8h4z" fill="#fff"/>'),
    se: F(tx_('İsveç'), '0 0 16 10', '<rect width="16" height="10" fill="#006aa7"/><path d="M5 0v10M0 5h16" stroke="#fecc00" stroke-width="2"/>'),
    gr: F(tx_('Yunanistan'), '0 0 27 18', Array.from({ length: 9 }, (x, i) => '<rect y="' + (i * 2) + '" width="27" height="2" fill="' + (i % 2 ? '#fff' : '#0d5eaf') + '"/>').join('') + '<rect width="10" height="10" fill="#0d5eaf"/><path d="M5 0v10M0 5h10" stroke="#fff" stroke-width="2"/>'),
    pl: F(tx_('Polonya'), '0 0 8 5', '<rect width="8" height="5" fill="#dc143c"/><rect width="8" height="2.5" fill="#fff"/>'),
    ua: F(tx_('Ukrayna'), '0 0 3 2', '<rect width="3" height="2" fill="#ffd700"/><rect width="3" height="1" fill="#0057b7"/>'),
    ru: F(tx_('Rusya'), '0 0 3 2', tri3('#fff', '#0039a6', '#d52b1e')),
    jp: F(tx_('Japonya'), '0 0 30 20', '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>'),
    kr: F(tx_('Güney Kore'), '0 0 30 20', '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5" fill="#0047a0"/><path d="M10 10a5 5 0 0 1 10 0a2.5 2.5 0 0 1-5 0a2.5 2.5 0 0 0-5 0z" fill="#cd2e3a"/><g stroke="#000" stroke-width=".8">' + [[5.5, 4.5, -33.7], [24.5, 4.5, 33.7], [5.5, 15.5, 33.7], [24.5, 15.5, -33.7]].map(q => '<path d="M' + (q[0] - 2) + ' ' + (q[1] - 1.2) + 'h4M' + (q[0] - 2) + ' ' + q[1] + 'h4M' + (q[0] - 2) + ' ' + (q[1] + 1.2) + 'h4" transform="rotate(' + q[2] + ' ' + q[0] + ' ' + q[1] + ')"/>').join('') + '</g>'),
    cn: F(tx_('Çin'), '0 0 30 20', '<rect width="30" height="20" fill="#de2910"/>' + st5(5, 5, 3, '#ffde00') + [[10, 2], [12, 4], [12, 7], [10, 9]].map(q => st5(q[0], q[1], 1, '#ffde00')).join('')),
    in: F(tx_('Hindistan'), '0 0 30 20', '<rect width="30" height="20" fill="#ff9933"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#138808"/><circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".5"/><g stroke="#000080" stroke-width=".25">' + Array.from({ length: 12 }, (x, i) => '<path d="M15 10l' + (2.6 * Math.cos(i * Math.PI / 6)).toFixed(2) + ' ' + (2.6 * Math.sin(i * Math.PI / 6)).toFixed(2) + '"/>').join('') + '</g>'),
    id: F(tx_('Endonezya'), '0 0 3 2', '<rect width="3" height="2" fill="#fff"/><rect width="3" height="1" fill="#ce1126"/>'),
    ae: F(tx_('Birleşik Arap Emirlikleri'), '0 0 12 6', '<rect width="12" height="6" fill="#000"/><rect width="12" height="4" fill="#fff"/><rect width="12" height="2" fill="#00732f"/><rect width="3" height="6" fill="#ff0000"/>'),
    il: F(tx_('İsrail'), '0 0 22 16', '<rect width="22" height="16" fill="#fff"/><rect y="1.5" width="22" height="2.5" fill="#0038b8"/><rect y="12" width="22" height="2.5" fill="#0038b8"/><g fill="none" stroke="#0038b8" stroke-width=".7"><path d="M11 5.2l2.6 4.5h-5.2z"/><path d="M11 10.8l-2.6-4.5h5.2z"/></g>'),
    ie: F(tx_('İrlanda'), '0 0 3 2', tri3('#169b62', '#fff', '#ff883e', true))
  };
  const LANG_FLAG = { tr: 'tr', en: 'us', de: 'de', fr: 'fr', es: 'es', it: 'it', pt: 'pt', nl: 'nl', pl: 'pl', ru: 'ru', ja: 'jp', ko: 'kr', zh: 'cn', ar: 'ae', he: 'il', hi: 'in', id: 'id' };
  G.langFlag = l => LANG_FLAG[l] || 'tr';
  // Bayrak çizimi: verilen kutuya, ortası kesilerek sığdırılır.
  G.flagSVG = (k, x, y, w, h) => { const f = G.FLAGS[k] || G.FLAGS.tr; return '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="' + f.vb + '" preserveAspectRatio="xMidYMid slice">' + f.s + '</svg>'; };
  G.flagPrev = k => '<i class="prev flagprev"><svg viewBox="0 0 30 20" aria-hidden="true">' + G.flagSVG(k, 0, 0, 30, 20) + '</svg></i>';
  // Tahta ölçüleri: tek kaynak (çekirdek 61; kullanıcı, 19 Aralık 2026: "pullar tahtanın altına ve üstüne temas etmiyor" ve "hepsi aynı kaynaktan alıyor.
  // kaynağı değiştirip güncellemek sorunu çözer"). Görselli tahtalar bütün tavla oyunlarında aynı dosyalardır; çerçevenin iç kenarı görsele göre değişir.
  // ust: üst kenar (geo.top), alt: çerçevesi hane tabanından aşağıda olan tahtalarda alt kenar (geo.bot); görsel birimiyle. Hanenin ucu yerinde kalır, hane boyu (ph) fark kadar değişir.
  // kenarUst / kenarAlt: ilk pulun kutusu kenardan bu kadar taşar (pulun görünen yüzü kutusunun üstten yüzde 3,5, alttan yüzde 11 içindedir); yigin: yığında aralık en çok çapın bu oranıdır.
  // Yöntem ve araçlar: araclar/tahta-olcum/OKU.md. Ortak ölçüye (CGEO) birebir çizilen imza tahtaları tabloda yer almaz; ölçülüp doğrulandı.
  G.OLCU = { kenarUst: -1.8, kenarAlt: -6, yigin: 0.9,
    ust: {"dn_yilbasi2026_takim": 63, "gulbahce3": 61, "iznik3": 72, "misir3": 58, "roma3": 62, "yunan3": 65, "pers3": 65, "selcuklu3": 68, "lale3": 50, "bizans3": 49, "viking3": 65, "sovalye3": 66, "samuray3": 50, "hanedan3": 54, "maya3": 65, "endulus3": 67, "sarikirmizi3": 73, "lacivertsari3": 89, "siyahbeyaz3": 76, "bordomavi3": 76, "fas3": 59, "babur3": 74, "kente3": 72, "masai3": 63, "kristal3": 70, "celik3": 73, "oyma3": 73, "polinezya3": 51, "arktik3": 52, "inka3": 58, "najeon3": 83, "venedik3": 73, "kilim3": 70, "col3": 85, "bahce3": 87, "mercan3": 88, "orman3": 89, "gunbatimi3": 85, "kar3": 89, "kiraz3": 84, "rock3": 85, "arcade3": 78, "noir3": 93, "vahsibati3": 62, "korsan3": 119, "steampunk3": 97, "ejderha3": 75, "buyucu3": 84, "gotik3": 111, "kahraman3": 95, "kahvehane3": 87, "sinema3": 94, "galaktik3": 76, "siber3": 93, "hologram3": 85, "mars3": 97, "robot3": 86, "kuantum3": 102, "biyolum3": 100, "krom3": 81, "artdeco3": 88, "siyahaltin3": 83},
    alt: {"dn_yilbasi2026_takim": 1006, "gulbahce3": 1020, "lacivertsari3": 1103, "oyma3": 1114, "roma3": 1004, "pers3": 1002, "endulus3": 998, "sarikirmizi3": 1111, "siyahbeyaz3": 1088, "bordomavi3": 1088, "celik3": 1109, "polinezya3": 1125, "col3": 1083, "korsan3": 1029, "buyucu3": 1068, "artdeco3": 1071, "kahvehane3": 1031, "mars3": 1066, "robot3": 1046},
    // hane: hane ortaları ortak ölçüye oturmayan dört tahta (kullanıcı, 23 Kasım 2026, Bizans görüntüsüyle: "pullar tavla zemininde yerinde değil"); on iki oyunda vardı, tek kaynağa alındı.
    hane: {"lale3": [101.5, 204, 304.5, 407.5, 508.5, 611, 772, 873, 975, 1077, 1178, 1280], "bizans3": [105, 204, 305, 407, 509, 610, 774, 874.5, 975, 1076.5, 1178.5, 1281], "viking3": [113, 212, 310.5, 409.5, 508.5, 608, 783, 882, 979.5, 1078.5, 1177.5, 1275], "masai3": [118.5, 213.5, 310.5, 407, 503, 600, 786.5, 884, 980, 1078, 1175.5, 1273]} };
  // Ailenin ortak tahta yerleşimi (1457 x 1079 birim; ChatGPT'nin aynı yerleşimle çizdiği bütün tahtalar). Oyunların game.js'indeki CGEO ile aynıdır; dönem motoru görselli dönem tahtalarında bunu kullanır.
  G.CGEO = { w: 1457, h: 1079, cx: [112, 211, 311, 410, 510, 610, 786, 885, 984, 1083, 1183, 1282], pw: 99, top: 70, bot: 1000, ph: 370, tray: [1338, 1402], tt: [96, 492], tb: [562, 968], os: 14, mid: 697 };
  G.olcuUygula = S => { const O = G.OLCU;
    for (const id in O.alt) { const st = S[id]; if (!st || !st.geo) continue; const g = st.geo = Object.assign({}, st.geo); g.ph += O.alt[id] - g.bot; g.bot = O.alt[id]; }
    for (const id in O.ust) { const st = S[id]; if (!st || !st.geo) continue; const g = st.geo = Object.assign({}, st.geo); g.ph += g.top - O.ust[id]; g.top = O.ust[id]; }
    for (const id in O.hane) { const st = S[id]; if (!st || !st.geo) continue; const g = st.geo = Object.assign({}, st.geo); g.cx = O.hane[id].slice(); g.mid = (g.cx[5] + g.cx[6]) / 2; } };
})();
