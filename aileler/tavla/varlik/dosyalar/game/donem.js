'use strict';
// DÖNEM VİTRİNİ · güncel olaylara yönelik, belli tarihler arasında satılan tahta, pul, zar ve avatarlar.
// Bu dosya yalnız veridir; işleyen motor kit/donem.js. Kurallar (tavlalar/disiplin/DONEM.md):
//   1. Kimlik kalıcıdır: bir dönem ya da öğe kimliği yayına çıktıktan sonra değiştirilmez, silinmez, başka şeye verilmez.
//   2. Bitiş tarihinden sonra öğe satıştan kalkar ama silinmez: alan oyuncu kullanmaya devam eder.
//      Bu yüzden biten dönem bu listeden ÇIKARILMAZ; satırı yerinde kalır (arşiv). Yeniden açmak için yeni tarih aralığı eklenir.
//   3. Telifli ad, logo, karakter, yazı tipi ya da tanınır oyun/film/marka öğesi kullanılmaz (App Store 5.2.1).
//   4. Tarihler oyuncunun yerel günüdür, iki uç dahil: bas <= bugün <= bit.
//   5. taslak: true olan dönem yalnız geliştirme yapısında (config DEV_TOOLS) görünür; mağaza sürümünde görünmez.
//
// Öğe biçimleri (game/vitrin.js ile aynı):
//   tahta: { frame, field, a, b, tbl: [masa1, masa2], acc, tx: [ahşap, keçe, kadife, sedef], pat, patc: [...], pf, pc, fiyat }
//          pat: vitrin.js'teki desenlerden biri (lale, ekose, oyma, nouveau, talavera, damar ...) ya da yok.
//   pul:   { c: [[ana, açık, koyu, yazı, doku], [ana, açık, koyu, yazı, doku]], fiyat }   (iki takım: sen ve rakip)
//   zar:   { c: [yüz, kenar, nokta, gölge], fiyat }
//   av:    { bg, d: '<svg içeriği, viewBox 0 0 24 24>', fiyat }
//   Görselli tahta, pul, zar (20 Aralık 2026): tahta { img, kucuk, frame, field, a, b, ... } (yerleşim ailenin ortak ölçüsü GBV.CGEO; başka ise geo),
//          pul { img: [açık, koyu], c }, zar { img: 'game/img/zar/<ad>_', c }. c: görsel inmezse ve küçük önizlemede kullanılan renkler.
//   hediye: { gun, oge: { tahta, pul, zar, zem: <öğe anahtarı> }, mesaj: { tr, en }, bitti: { tr, en } } — dönem açıkken her oyuncuya bir kez verilen süreli takım.
//   zem:   { a, b, bg?, img?, fx?, fiyat }   masa zemini, tahtanın arkası (17 Aralık 2026). a/b: yedek degradenin iki rengi (aynı zamanda
//          masa rengi), bg: yedeğin üstüne ek CSS katmanı, img: 'game/img/zemin/<öğe kimliği>.webp' (görsel gelince otomatik görünür,
//          yoksa yedek görünür), fx: canlı katmanlar (oyunun parilti, mum, toz, duman, yildiz, su; motorun kar). Oyunun game.js'inde
//          ZEM'den sonra `Object.assign(ZEM, GV.ZEM || {})` satırı olmalı.
//   Ad ve açıklama dil dil verilir: { tr, en }; olmayan dil İngilizceye, o da yoksa Türkçeye düşer.
//   Fiyatlar inci cinsindendir.
//   mevcut: { av: ['x_...'], pul: ['ap_...'], zar: [...], zem: [...], tahta: [...] } — çarşıda zaten satılan öğeleri bu döneme bağlar.
//     Dönem açıkken dönem rafında ⏳ ile öne çıkar; bitince tek tek satıştan kalkar, alanlarda ve onları içeren paketlerde kalır.
//
// Yeni tasarım örneği (taslak olarak eklenir, onaydan sonra taslak satırı silinir):
//   { id: 'ornek1', taslak: true, ad: { tr: '...', en: '...' }, aciklama: { tr: '...', en: '...' }, bas: 'YYYY-AA-GG', bit: 'YYYY-AA-GG',
//     tahta: { gece: { ad: { tr: 'Neon gece' }, frame: '#160a24', field: '#1d0f33', a: '#ff2e88', b: '#22e4ff', tbl: ['#120720', '#05020a'], acc: '#ffd23f', fiyat: 60 } },
//     pul:   { neon: { ad: { tr: 'Neon pullar' }, c: [['#ff2e88', '#ff9cc6', '#7a0c3d', '#ffffff', null], ['#22e4ff', '#a6f4ff', '#086a7a', '#06121a', null]], fiyat: 40 } },
//     zar:   { neon: { ad: { tr: 'Neon zar' }, c: ['#1d0f33', '#ff2e88', '#22e4ff', '#05020a'], fiyat: 25 } },
//     av:    { palmiye: { ad: { tr: 'Palmiye' }, bg: '#ff2e88', d: '<svg içeriği>', fiyat: 15 } } }
window.GB_DONEM = [
  {
    // 1. dönem (29 Kasım 2026): güncel bir açık dünya oyununun çıkışına denk gelen neon/siber tema.
    // Esinlenilen oyunun adı, logosu ve karakterleri kullanılmaz; görseller özgün (siber kız, gülen robot).
    id: 'neon2026',
    ad: { tr: 'Neon gece', en: 'Neon night' },
    aciklama: { tr: 'Gece şehrinin neon kahramanları. Kısa süreliğine tek tek satışta.', en: 'Neon heroes of the night city. Sold one by one for a short time.' },
    bas: '2026-11-29', bit: '2026-12-31',
    mevcut: {
      av: ['x_neon_hacker', 'x_gelecek_android'],
      pul: ['ap_neon_hacker', 'ap_gelecek_android']
    }
  },
  {
    // 2. dönem (17 Aralık 2026, kullanıcı onayıyla yayında): Yılbaşı. İki masa zemini (tahtanın arkası); görseller ChatGPT'den gelince
    // game/img/zemin/dn_yilbasi2026_<anahtar>.webp olarak eklenir (araclar/donem-zemin.py), o zamana kadar kodla çizilen yedek görünür.
    id: 'yilbasi2026',
    ad: { tr: 'Yılbaşı', en: 'New Year' },
    aciklama: { tr: 'Yeni yıla karlı bir masada gir. Kısa süreliğine çarşıda.', en: 'Welcome the new year at a snowy table. In the bazaar for a short time.' },
    bas: '2026-12-18', bit: '2027-01-07',
    // Açılış hediyesi (kullanıcı, 19 Aralık 2026: "tüm tavlaların açılış hediye tavla takımı yılbaşı olsun"; 7 günlük hediye paketi):
    // dönem açıkken oyunu açan her oyuncuya takım 7 günlüğüne verilir ve takılır; süre bitince önceki seçimi geri gelir (kit/donem.js, "Dönem hediyesi").
    hediye: {
      gun: 7, oge: { tahta: 'takim', pul: 'takim', zar: 'takim', zem: 'yilbasi' },
      mesaj: { tr: 'Yılbaşı hediyen: Yılbaşı takımı 7 gün senin. Tahta, pullar, zarlar ve masa takıldı; Çarşı\'dan değiştirebilirsin.', en: 'Your New Year gift: the New Year set is yours for 7 days. Board, checkers, dice and table are on; change them in the Bazaar.' },
      mesajTakma: { tr: 'Yılbaşı hediyen: Yılbaşı takımı 7 gün senin. Denemek için Çarşı\'ya bak.', en: 'Your New Year gift: the New Year set is yours for 7 days. Try it from the Bazaar.' },
      bitti: { tr: 'Yılbaşı takımının hediye süresi doldu; önceki takımın geri geldi.', en: 'Your New Year set gift has ended; your previous set is back.' }
    },
    // Yılbaşı takımı (ChatGPT, 19 Aralık 2026; istem: varliklar/tavla/istemler/Yilbasi_Takimi_ve_Ayna_Pullari_Toplu_Istem.md). Görseller araclar/yilbasi-hazirla.py ile hazırlandı.
    tahta: {
      takim: {
        ad: { tr: 'Yılbaşı tahtası', en: 'New Year board' },
        aciklama: { tr: 'Koyu ceviz çerçevede çam dalları, kozalaklar ve ışık zinciri; buzlu sedef ve çam yeşili haneler, gece mavisi kadife. Gerçek görselli 3B tahta.', en: 'Pine sprigs, cones and string lights on a dark walnut frame; frosted pearl and pine green points on midnight blue velvet. A real rendered 3D board.' },
        img: 'game/img/tahta/yilbasi.webp', kucuk: 'game/img/tahta/yilbasi_k.webp',
        frame: '#3a2416', field: '#0b1030', a: '#f1efe9', b: '#0f4a2c', tbl: ['#16204a', '#05070f'], acc: '#e6c36a', fiyat: 250
      }
    },
    pul: {
      takim: {
        ad: { tr: 'Yılbaşı pulları', en: 'New Year checkers' },
        aciklama: { tr: 'Buzlu sedef ve şarap kırmızısı lake; ikisinde de altın bilezik ve kabartma altın kar tanesi.', en: 'Frosted pearl and wine red lacquer, both with a gold rim and a raised gold snowflake.' },
        img: ['game/img/pul/yilbasi_light.webp', 'game/img/pul/yilbasi_dark.webp'],
        c: [['#f2efe8', '#ffffff', '#b9b2a2', '#8a6410', null], ['#8a1024', '#c8324a', '#3d0610', '#f3d27a', null]], fiyat: 200
      }
    },
    zar: {
      takim: {
        ad: { tr: 'Yılbaşı zarı', en: 'New Year dice' },
        aciklama: { tr: 'Buzlu sedef zar, altın halkalı kırmızı mine noktalar.', en: 'Frosted pearl dice with red enamel pips ringed in gold.' },
        img: 'game/img/zar/yilbasi_', c: ['#f6f3ee', '#e2ddd2', '#c01624', '#9a958a'], fiyat: 150
      }
    },
    zem: {
      yilbasi: {
        ad: { tr: 'Yılbaşı gecesi', en: "New Year's Eve" },
        aciklama: { tr: 'Kırmızı kadife masa; kenarlarda çam dalları, hediyeler, mumlar ve süsler, yavaşça yağan kar.', en: 'Red velvet table with pine sprigs, gifts, candles and ornaments at the edges, gently falling snow.' },
        a: '#7a1418', b: '#2a0608',
        bg: 'radial-gradient(3px 3px at 6% 10%,rgba(255,214,120,.9),transparent 70%),radial-gradient(3px 3px at 94% 8%,rgba(255,214,120,.85),transparent 70%),radial-gradient(3px 3px at 4% 90%,rgba(255,120,110,.8),transparent 70%),radial-gradient(3px 3px at 96% 92%,rgba(140,220,255,.8),transparent 70%),radial-gradient(45% 30% at 50% 0%,rgba(255,206,120,.16),transparent 70%)',
        img: 'game/img/zemin/dn_yilbasi2026_yilbasi.webp',
        fx: ['kar', 'parilti'], fiyat: 80
      },
      dagevi: {
        ad: { tr: 'Karlı dağ evi', en: 'Snowy mountain lodge' },
        aciklama: { tr: 'Çam tahtası masa, buzlu pencere kenarı, şömine ışığı ve dışarıda süren kar.', en: 'Pine plank table, frosted window edge, fireplace glow and snow falling outside.' },
        a: '#6a4528', b: '#180d06',
        bg: 'linear-gradient(180deg,rgba(235,245,255,.22) 0%,transparent 12%),radial-gradient(40% 30% at 92% 92%,rgba(255,150,60,.22),transparent 70%),repeating-linear-gradient(90deg,rgba(0,0,0,.14) 0 2px,transparent 2px 64px)',
        // img: 'game/img/zemin/dn_yilbasi2026_dagevi.webp',   // görseli gelmedi (20 Aralık 2026): satır kapalıyken kodla çizilen yedek görünür, bulunamayan dosya istenmez. Görsel gelince açılır.
        fx: ['kar', 'mum'], fiyat: 80
      }
    }
  }
];
