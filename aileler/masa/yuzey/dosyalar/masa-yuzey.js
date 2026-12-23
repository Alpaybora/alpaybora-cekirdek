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
    cayir: { cerceve: 'bahce', fx: ['golge', 'cinar'] },
    gecemasa: { cerceve: 'sedef', fx: ['yildiz', 'kayan'] },
    m_kapadokya: { cerceve: 'sedef', fx: ['sis', 'balon'] },
    m_bogaz: { cerceve: 'sedef', fx: ['yakamoz', 'vapur'] },
    m_kar: { cerceve: 'buz', fx: ['ocak', 'kar'] },
    m_lale: { cerceve: 'altin', fx: ['suzme', 'lale'] },
    m_ege: { cerceve: 'deniz', fx: ['koy', 'marti'] },
    m_kervan: { cerceve: 'sedef', fx: ['han', 'kum'] }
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
  // Hareketli küçük çizimler; kamera tam tepeden baktığı için hepsi üstten görünüştür.
  const SVG = (en, boy, ic) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + en + ' ' + boy + '">' + ic + '</svg>') + '") center/contain no-repeat';
  const CINAR = (a, b) => SVG(40, 44, '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><path d="M20 1l4 9 5-3-1 8 11-3-5 8 5 4-9 3 2 6-9-3-3 4-3-4-9 3 2-6-9-3 5-4-5-8 11 3-1-8 5 3z" fill="url(#g)" stroke="#6b4a12" stroke-width=".7"/><path d="M20 5v38M20 32L6 16M20 32l14-16M20 33L9 31M20 33l11-2" stroke="#6b4a12" stroke-width="1" fill="none" opacity=".7"/>');
  const BALON = (a, b) => SVG(40, 56, '<defs><radialGradient id="g" cx=".36" cy=".28" r=".85"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a0f2a" stop-opacity=".5"/></radialGradient><clipPath id="c"><path d="M20 1c11 0 18 8 18 18 0 9-8 15-12 23H14C10 34 2 28 2 19 2 9 9 1 20 1z"/></clipPath></defs><g clip-path="url(#c)"><path fill="' + a + '" d="M0 0h40v44H0z"/><path fill="' + b + '" d="M20 0C11 6 9 28 15 44h10C31 28 29 6 20 0zM4 2C-2 14 2 32 12 44H0V0zM36 2c6 12 2 30-8 42h12V0z"/><path fill="url(#g)" d="M0 0h40v44H0z"/></g><path d="M15 43l2 6M25 43l-2 6" stroke="#4a2c18" stroke-width=".8"/><rect x="16" y="48" width="8" height="6" rx="1.4" fill="#7a4a24"/><path d="M16 50h8" stroke="#c08a4e"/>');
  const VAPUR = SVG(120, 46, '<path d="M4 30h108l-7 10H12z" fill="#16202c"/><path d="M4 30h108l-2 3H5z" fill="#c23b2e"/><path d="M12 21h90l6 9H9z" fill="#f4f1e8"/><path d="M22 13h66l5 8H19z" fill="#e6e1d3"/><path d="M30 10h50v3H30z" fill="#8a6a45"/><path d="M50 1h9v10h-9z" fill="#e9b32c"/><path d="M50 1h9v3h-9z" fill="#1b1b1b"/><path d="M84 6h8v7h-8z" fill="#f4f1e8"/><g fill="#ffd77a"><path d="M17 23.500h5v3.500h-5zM26 23.500h5v3.500h-5zM35 23.500h5v3.500h-5zM44 23.500h5v3.500h-5zM53 23.500h5v3.500h-5zM62 23.500h5v3.500h-5zM71 23.500h5v3.500h-5zM80 23.500h5v3.500h-5zM89 23.500h5v3.500h-5z"/><path d="M26 15.500h5v3h-5zM35 15.500h5v3h-5zM44 15.500h5v3h-5zM53 15.500h5v3h-5zM62 15.500h5v3h-5zM71 15.500h5v3h-5zM85 8h5v2.500h-5z"/></g>');
  const MARTI = SVG(64, 30, '<path d="M32 12C26 3 15 1 2 9c11-2 20 1 27 9l3 9 3-9c7-8 16-11 27-9C49 1 38 3 32 12z" fill="#fdfdfb"/><path d="M2 9c5-3 9-4.500 13-5l-3 3.500C8 7.500 5 8 2 9zM62 9c-5-3-9-4.500-13-5l3 3.500c4 0 7 .5 10 1.500z" fill="#4b5661"/><path d="M29 17l3 10 3-10z" fill="#dfe5ea"/><circle cx="32" cy="10.500" r="3" fill="#fff"/><path d="M31 7.800h2L32 4.500z" fill="#f0a02c"/>');
  // Ege görselindeki deniz alanı. Gömülüdür, çünkü maske görseli dosyadan açılan sayfada (file://) dışarıdan yüklenemez.
  const EGE_SU = 'url("data:image/webp;base64,UklGRn4FAABXRUJQVlA4WAoAAAAQAAAAswAA7wAAQUxQSN0EAAARV6AgbQMWTsVfRAS0+d5K0NX2z01j/QW+gAGHWgJvKBGOJWkdShvH0oBjiY0Px2USoV4LaS5gpfnfJnE0v5NPEdH/CSDz33jhABrASgqXHUmFSrTOrhUoEhnnAxURNYAdKRmiKozOa57CJKpZcjsK0kTHx0UNhauESzRx2SPGFeESrZ5CRZniBywi18NFlQiX+MRFP3GJX3/G7AjXsUIlKj4Dsmv5XK4+YkSloN/vB4xJ8fx/LpxabTNrzVWIEYinMBzc7tXy2dmED0A0Y2ZmGfb3UzNR2zy7GfBUuZc1L5OZwWkFPOPwfN0iogwRiYpvgqjc7GWtSU5H8cxysJe33NPNXK45YgPE8Yjl7Y/lMaejeF7Z3euEg34/YBPKI2bm8CLvVGsdxQsMFS9cm3jnibL7HISKk62tHE8yUpf9wbAeFSzHZ1SVjkIlPhSjsiPGFQPzcVEjwCWaChYVYlxlXM4Ho3I7CpPIFD8UQxL1m55iPCLj5JoBm78I0Tp77gcMSGQKkWSM8x2fVWOGJBxfbvuQxMmzkqttSEcBs1w6UojemFluNRnRT2bmQQDpdQznHG1gb7jEJ65CjKukcNkRLnoEVohwiZ+46A2X+MRVjlGJ4geDclo9BUo8KgY7gxsxKKfqMSi3EyhQBU8x4AlHimFdMa4jhavBsMQnLjvCJXxc1FC47AiX+IXLjmCJpkJltwIG5TwpBlXsxAza9hSjbiiG7TFu9afMB/YG7BNYDCwEdjLCJSoeLCLXCxUqKtY6ChWRG+GycYl6jEo0A0ZlRwyrpP5euGJcbVyuj6pW8xSqMOR/40pc4T6slx9ZWDsWoZKrhGvpz9gwjeslhevB+vMl+/uw7tezBGq4TuMBoMGONaE6QjO42UrRRPEOZrCVsWhyzYciu1sWTQ8VEnmet2hGhnqfpZkDKLs0e/05APJtDuE0FSoi28fxfS56BHakYBwCu7TmavOgH2B4mMsdyf1cfQThkOa0PX5Jk6iMEOzOU4r5wCKiNoJv89jP3RUioisEa/OQk7PG3owb3P62MtfkQmRady+bsxbUYMN/X7do4a+GDb9atPi2YQcWaSwro+QK6bR/GXVhaRGfBsm7FdLqRgbdLZPWisfmvqyQ1sqIDT6wtLgeGyxXSaf9wSa/pLRcKaMuLR3inY0+JJ12ZNaulkJslFzVUlImyfOUFjsy6SJLet8MkqukuRybM0zrEu/myCVdVI7NWdMmnozhb9rIjYz5ro8elSm7CSj4ptyn9NFxbIjcToBoxmbwvaWP7CdlxkESyPaNeFmhRDaUCTtWMmzfgJc0JfQ4Tt4uJVW8J06uJobKo4TJu1RyRFMlR/b7/fNlSrD9nggZht2bvXwul6VEuyN9YfesVstnLEr+caBruJfPkKGiHmjaschc0VRa5CqZbHu4qNxTGvgimzFJFD2lQd6erVvmELmteHHM8j5lEtlPSgMP00aR01Ea5JJZ5LTixfE3w8h+Uov7fcUwslvBwvgubRiJ+kgtSu5YhpGodIIF8cu6aUROvTdLGIaD214wxpeWcSSKnpokuz9qtc1srhmPDdPmERWve8zD25uzvEXj4m1MLiGgTNEb7GUzGZraHuM1CETuZoqmi+oHlNntkRrc9sJuGpD4GGxni7W8BYjcTYv+hxgAVlA4IHoAAADQDACdASq0APAAP83m8XO/uDOsoCgD8DmJaW7hdrEbQAnsA99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+sAA/v8xiAAAAAAAAA==")';
  const CSS = '.myz{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:inherit}.myz *{position:absolute;display:block;pointer-events:none}'
    + '.myn{position:absolute;inset:calc(var(--k)*.17);pointer-events:none;background:var(--zem) top/cover no-repeat}'
    // yatay ekranda üst ve alt kenarın süsü birlikte kalsın: üst yarı görselin üstünden, alt yarı altından; ortada birbirine karışır
    + '.myn::after{content:"";position:absolute;inset:0;background:var(--zem) bottom/cover no-repeat;-webkit-mask-image:linear-gradient(transparent 38%,#000 62%);mask-image:linear-gradient(transparent 38%,#000 62%)}'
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
    // ağaç altı: kıpırdayan yaprak gölgesi (fx_golge.webp döşenir) ve dönerek düşen çınar yaprağı
    + '.myz .golge{inset:-120px;background:url("' + YOL + 'fx_golge.webp") 0 0/360px;opacity:.38;animation:myzGol 13s ease-in-out infinite alternate}.myz .golge.b{background-size:520px;opacity:.26;animation-duration:19s;animation-direction:alternate-reverse}'
    + '@keyframes myzGol{0%{transform:translate(-50px,-22px) rotate(-1.5deg)}40%{transform:translate(10px,14px) rotate(1deg)}65%{transform:translate(-8px,28px) rotate(0)}100%{transform:translate(52px,34px) rotate(2deg)}}'
    + '.myz .cinar{width:30px;height:33px;margin-left:-15px;filter:drop-shadow(0 6px 4px rgba(0,0,0,.4));animation:myzCin 5.5s ease-in-out infinite alternate}'
    + '@keyframes myzCin{from{transform:translateX(-46px) rotate(-70deg) rotateX(20deg)}to{transform:translateX(46px) rotate(110deg) rotateX(50deg)}}'
    // gece göğü: göz kırpan yıldızlar ve arada bir kayan yıldız
    + '.myz .yildiz{border-radius:50%;background:radial-gradient(circle,#fff 0 18%,rgba(190,215,255,.65) 34%,transparent 70%);animation:myzYil 3s ease-in-out infinite alternate}@keyframes myzYil{from{opacity:.08;transform:scale(.6)}to{opacity:1;transform:scale(1.15)}}'
    + '.myz .kayan{width:110px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,rgba(190,215,255,.55) 60%,#fff);filter:drop-shadow(0 0 4px rgba(200,225,255,.9));opacity:0;animation:myzKay 11s ease-in infinite}'
    + '@keyframes myzKay{0%{opacity:0;transform:rotate(28deg) translateX(-40px)}2%{opacity:1}9%{opacity:0;transform:rotate(28deg) translateX(300px)}100%{opacity:0;transform:rotate(28deg) translateX(300px)}}'
    // şafak vadisi: süzülen sis ve yükselen balonlar
    + '.myz .sis{left:-60%;width:130%;height:34%;background:radial-gradient(closest-side,rgba(255,236,232,.5),rgba(255,226,226,.2) 55%,transparent);animation:myzSis 34s linear infinite}@keyframes myzSis{from{transform:translateX(-45%)}to{transform:translateX(130%)}}'
    + '.myz .balon{width:var(--b);height:calc(var(--b)*1.4);margin-left:calc(var(--b)/-2);filter:drop-shadow(5px 12px 5px rgba(70,30,50,.35));animation:myzBal 7s ease-in-out infinite alternate}@keyframes myzBal{from{transform:translateX(-12px) rotate(-2.5deg)}to{transform:translateX(12px) rotate(2.5deg)}}'
    // gece denizi: suda titreşen ışıklar ve geçen şehir hatları vapuru
    + '.myz .yakamoz{height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,var(--r),transparent);animation:myzYak 2.6s ease-in-out infinite alternate}@keyframes myzYak{0%{opacity:.05;transform:scaleX(.3)}60%{opacity:.35;transform:scaleX(.7)}100%{opacity:.95;transform:scaleX(1.1) translateX(5px)}}'
    + '.myz .sefer{left:0;top:38%;width:100%;height:0;animation:myzSef 46s linear infinite}@keyframes myzSef{0%{transform:translateX(-32%)}78%,100%{transform:translateX(104%)}}'
    + '.myz .vapur{width:92px;height:35px;filter:drop-shadow(0 5px 3px rgba(0,8,20,.55)) drop-shadow(0 0 7px rgba(255,205,110,.4));animation:myzVap 3.4s ease-in-out infinite alternate}@keyframes myzVap{from{transform:translateY(-1px) rotate(-.8deg)}to{transform:translateY(2px) rotate(.8deg)}}'
    + '.myz .iz{left:-74px;top:26px;width:104px;height:9px;border-radius:50%;background:linear-gradient(90deg,transparent,rgba(215,235,255,.6));filter:blur(1.5px)}'
    // zemin görselinin üst yarısına çakılı katman: içindeki yüzde değerleri görselin kendi yüzdeleridir
    + '.myz .yer{inset:calc(var(--k)*.17);container-type:size;--uyum-kap:1}.myz .resim{top:0;left:50%;width:max(calc(100 * var(--cqw, 1vw)),calc(75 * var(--cqh, 1vh)));aspect-ratio:3/4;transform:translateX(-50%)}'
    // kış: kulübenin penceresinde titreyen ocak ışığı, bacadan duman, yağan kar
    + '.myz .ocak{width:26%;aspect-ratio:1.5;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(255,176,70,.75),rgba(255,140,50,.25) 45%,transparent);mix-blend-mode:screen;animation:myzOca 2.9s ease-in-out infinite}@keyframes myzOca{0%,100%{opacity:.5}17%{opacity:.95}29%{opacity:.62}48%{opacity:1}63%{opacity:.7}82%{opacity:.9}}'
    + '.myz .duman{width:7%;aspect-ratio:1;margin:-3.5%;border-radius:50%;background:radial-gradient(closest-side,rgba(245,247,252,.95),rgba(230,236,248,.55) 55%,transparent);opacity:0;animation:myzDum 7s linear infinite}@keyframes myzDum{0%{opacity:0;transform:scale(.5)}14%{opacity:.85}100%{opacity:0;transform:translate(150%,-190%) scale(3.4)}}'
    + '.myz .kar{border-radius:50%;background:radial-gradient(circle,#fff 30%,rgba(255,255,255,.75) 55%,transparent 72%);animation:myzKar 4s ease-in-out infinite alternate}@keyframes myzKar{from{transform:translateX(-18px)}to{transform:translateX(18px)}}'
    // lale bahçesi: rüzgârla savrulan renkli lale yaprakları
    + '.myz .lale{width:20px;height:17px;margin-left:-9px;border-radius:70% 6% 80% 45%;background:linear-gradient(135deg,var(--a),var(--c) 55%,var(--d));box-shadow:0 5px 5px rgba(0,0,0,.38),inset 1px 1px 2px rgba(255,255,255,.45);animation:myzLal 4.6s ease-in-out infinite alternate}@keyframes myzLal{from{transform:translateX(-38px) rotate(-60deg) rotateX(10deg)}to{transform:translateX(38px) rotate(150deg) rotateX(35deg)}}'
    // koy: ışık ağı ve kıyıya vuran köpük yalnız suda görünür (EGE_SU maskesi); .ust ve .alt zeminin iki yarısını izler
    + '.myz .ust{-webkit-mask-image:linear-gradient(#000 38%,transparent 62%);mask-image:linear-gradient(#000 38%,transparent 62%)}.myz .alt{-webkit-mask-image:linear-gradient(transparent 38%,#000 62%);mask-image:linear-gradient(transparent 38%,#000 62%)}.myz .alt>.resim{top:auto;bottom:0}'
    + '.myz .deniz{inset:0;overflow:hidden;-webkit-mask:' + EGE_SU + ' 0 0/100% 100%;mask:' + EGE_SU + ' 0 0/100% 100%}.myz .deniz .su{mix-blend-mode:normal;opacity:.3}.myz .deniz .su.b{opacity:.17}'
    + '.myz .kopuk{inset:0;background:url("' + YOL + 'fx_ege_kopuk.webp") 0 0/100% 100%;opacity:0;animation:myzKop 7s ease-out infinite}@keyframes myzKop{0%{opacity:0;transform:scale(.93)}35%{opacity:.8}70%{opacity:.9;transform:scale(1.012)}100%{opacity:0;transform:scale(1)}}'
    // üstten görünen martılar: kanat çırpar, gölgesi suya düşer
    + '.myz .ucus{left:0;top:var(--y);width:100%;height:0;animation:myzUcu linear infinite}@keyframes myzUcu{0%{transform:translate(-14%,60px)}62%,100%{transform:translate(112%,-150px)}}'
    + '.myz .marti{width:var(--b);height:calc(var(--b)*.47);filter:drop-shadow(-7px 20px 2px rgba(0,45,60,.32));transform:rotate(68deg)}.myz .marti b{inset:0;animation:myzMar .9s ease-in-out infinite alternate}@keyframes myzMar{from{transform:scaleX(1)}to{transform:scaleX(.72)}}'
    // çöl: kumun üstünde sürünen ince kum, ara sıra güçlenen rüzgâr
    + '.myz .kum{inset:-30%;transform:rotate(-9deg)}.myz .kum b{inset:0;background:url("' + YOL + 'fx_kum.webp") 0 0/460px 230px;animation:myzKum 9s linear infinite,myzRuz 13s ease-in-out infinite}.myz .kum b+b{background-size:300px 150px;animation-duration:4.6s,8.300s;animation-delay:0s,-5s}@keyframes myzKum{to{background-position:460px 0}}@keyframes myzRuz{0%,100%{opacity:.2}45%{opacity:.7}60%{opacity:.4}75%{opacity:.75}}.myz .kum b+b{animation-name:myzKum2,myzRuz}@keyframes myzKum2{to{background-position:300px 0}}'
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
  const yol = (ic, sin, i, sure) => '<i class="yol' + sin + '" style="left:' + s1(4 + 92 * dag(i, 0.7549)) + '%;animation-duration:' + s1(sure) + 's;animation-delay:-' + s1(sure * dag(i, 0.5698)) + 's">' + ic + '</i>';
  const CINARLAR = [CINAR('#f2c94a', '#d9822b'), CINAR('#cfd04a', '#7f9a2c'), CINAR('#e79a3a', '#a9461f')];
  const BALONLAR = [BALON('#d8433a', '#f6c65b'), BALON('#2f7fb5', '#f3efe2'), BALON('#7b3f9c', '#f0a14a'), BALON('#1f9a86', '#f7dc7a')];
  const LALE = ['--a:#ff8a72;--c:#dc1f22;--d:#8e0d14', '--a:#fff0a0;--c:#f6c921;--d:#c48a0a', '--a:#c98be0;--c:#7d2a9c;--d:#451158', '--a:#ffc2d6;--c:#e8638f;--d:#a83260'];
  const FX = {
    kum: () => '<i class="kum"><b></b><b></b></i>',
    han: () => '<i class="yer"><b class="resim">' + [[26, 17.5, 22], [18, 7.5, 24], [11, 17, 10], [36, 13, 9]].map((k, i) => '<b class="ocak" style="left:' + k[0] + '%;top:' + k[1] + '%;width:' + k[2] + '%;animation-delay:-' + i * .9 + 's"></b>').join('') + '</b></i>',
    koy: () => ['ust', 'alt'].map(y => '<i class="yer ' + y + '"><b class="resim"><b class="deniz"><b class="su"></b><b class="su b"></b><b class="kopuk"></b><b class="kopuk" style="animation-delay:-3.5s"></b></b></b></i>').join(''),
    marti: () => [[42, 0, 44, 21], [58, 7, 34, 24], [78, 15, 38, 27]].map((k, i) => '<i class="ucus" style="--y:' + k[0] + '%;animation-duration:' + k[3] + 's;animation-delay:-' + (k[1] + 4) + 's"><b class="marti" style="--b:' + k[2] + 'px"><b style="background:' + MARTI.replace(/"/g, '&quot;') + ';animation-delay:-' + i * .4 + 's"></b></b></i>').join(''),
    lale: () => coklu(13, i => yol('<b class="lale" style="' + LALE[i % 4] + ';animation-delay:-' + s1(9 * dag(i, 0.47)) + 's"></b>', '', i, 11 + 8 * dag(i, 0.29))),
    ocak: () => '<i class="yer"><b class="resim"><b class="ocak" style="left:56%;top:20%"></b><b class="ocak" style="left:67%;top:18.2%;width:13%;animation-delay:-1.3s"></b>' + coklu(5, i => '<b class="duman" style="left:66.6%;top:9.6%;animation-delay:-' + s1(i * 1.4) + 's"></b>') + '</b></i>',
    kar: () => coklu(38, i => { const b = 3 + 5.5 * dag(i, 0.37); return yol('<b class="kar" style="width:' + s1(b) + 'px;height:' + s1(b) + 'px;opacity:' + s1(.55 + .45 * dag(i, 0.53)) + ';animation-delay:-' + s1(8 * dag(i, 0.47)) + 's"></b>', '', i, 19 - 1.4 * b + 4 * dag(i, 0.29)); }),
    yakamoz: () => coklu(30, i => '<i class="yakamoz" style="left:' + s1(5 + 84 * dag(i, 0.618)) + '%;top:' + s1(24 + 48 * dag(i, 0.271)) + '%;width:' + s1(9 + 20 * dag(i, 0.37)) + 'px;--r:' + (i % 3 ? 'rgba(190,220,255,.8)' : 'rgba(255,205,115,.95)') + ';animation-duration:' + s1(1.3 + 2.2 * dag(i, 0.45)) + 's;animation-delay:-' + s1(6 * dag(i, 0.73)) + 's"></i>'),
    vapur: () => '<i class="sefer" style="animation-delay:-14s"><b class="iz"></b><b class="vapur" style="background:' + VAPUR.replace(/"/g, '&quot;') + '"></b></i>',
    sis: () => [[2, 0], [36, -13], [66, -23]].map(k => '<i class="sis" style="top:' + k[0] + '%;animation-delay:' + k[1] + 's"></i>').join(''),
    balon: () => [[17, 0, 46], [80, .3, 38], [52, .55, 30], [33, .75, 34], [68, .88, 26]].map((k, i) => '<i class="yol yuk" style="left:' + k[0] + '%;animation-duration:' + (30 + i * 4) + 's;animation-delay:-' + s1((30 + i * 4) * k[1] + 6) + 's"><b class="balon" style="--b:' + k[2] + 'px;background:' + BALONLAR[i % 4].replace(/"/g, '&quot;') + ';animation-delay:-' + i * 2 + 's"></b></i>').join(''),
    yildiz: () => coklu(34, i => { const b = 3 + 5 * dag(i, 0.37); return '<i class="yildiz" style="left:' + s1(5 + 90 * dag(i, 0.618)) + '%;top:' + s1(4 + 92 * dag(i, 0.271)) + '%;width:' + s1(b) + 'px;height:' + s1(b) + 'px;animation-duration:' + s1(1.4 + 2.6 * dag(i, 0.45)) + 's;animation-delay:-' + s1(6 * dag(i, 0.73)) + 's"></i>'; }),
    kayan: () => [[4, 12, 0], [34, 6, 4.1], [10, 46, 7.6]].map(k => '<i class="kayan" style="left:' + k[0] + '%;top:' + k[1] + '%;animation-delay:' + (k[2] - 10.6).toFixed(1) + 's"></i>').join(''),
    golge: () => '<i class="golge"></i><i class="golge b"></i>',
    cinar: () => coklu(5, i => yol('<b class="cinar" style="background:' + CINARLAR[i % 3].replace(/"/g, '&quot;') + ';animation-delay:-' + s1(9 * dag(i, 0.47)) + 's"></b>', '', i, 14 + 9 * dag(i, 0.29))),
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
      n.style.setProperty('--k', CERCEVE[m.cerceve].boy); n.style.setProperty('--zem', 'url("' + YOL + 'masa_' + g + '.webp")');
    }
    if (c && !canli !== !c.querySelector('b')) { if (canli) c.appendChild(document.createElement('b')); else c.querySelector('b').remove(); }
    if (n && !n.parentNode) el.insertBefore(n, el.firstChild);
    const fx = koyu() && m.fxKoyu || m.fx;
    if (!canli || !fx.length) { if (k) k.remove(); return true; }
    if (!k) { k = document.createElement('div'); k.className = 'myz'; if (m.cerceve) k.style.setProperty('--k', CERCEVE[m.cerceve].boy); k.setAttribute('aria-hidden', 'true'); k.innerHTML = fx.map(f => FX[f]()).join(''); el.insertBefore(k, n ? n.nextSibling : el.firstChild); }
    return true;
  }
  if (mq && mq.addEventListener) mq.addEventListener('change', () => son.forEach((v, el) => uygula(el, v[0], v[1])));
  const onizle = id => { const m = kendi(id), g = m && gorsel(id, m); return g ? 'url("' + YOL + 'masa_' + g + '_k.webp") center/cover no-repeat' : ''; };
  window.MasaYuzey = { MASA, uygula, onizle, var: id => !!kendi(id) };
})();
