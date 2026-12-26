'use strict';
// Masa oyunları · canlı zeminler: masanın arkasındaki manzaranın görseli ve oyunun çizdiği hareket.
// Çekirdek modülü zemin-canli (aileler/masa/zemin-canli, çekirdek 93). Oyunun içinde elle düzenlenmez: kur.js kurar.
// Katmanlar: .zcs (ekran) > .zcr (görselin kutusu, ekranı kaplar; içindeki yüzdeler görselin yüzdeleridir) + .zcp (ekrana yayılan kar, yaprak) + .zcg (yazılar okunsun diye gölge).
// Geniş ekranda görselin ortası değil üstü görünür, çünkü manzara üsttedir. Yalnız transform ve opacity oynatılır.
(function () {
  const YOL = new URL('img/zemin/', (document.currentScript && document.currentScript.src) || document.baseURI).href;
  const ORAN = { kapadokya: 941 / 2038, bogaz: 941 / 2038, kar: 852 / 1846, lale: 898 / 1752, ege: 852 / 1846 };
  const SVG = (w, h, ic) => "url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '">' + ic + '</svg>').replace(/'/g, '%27') + "') center/contain no-repeat";
  const VAPUR = SVG(120, 46, '<path d="M4 30h108l-7 10H12z" fill="#0f1826"/><path d="M4 30h108l-2 3H5z" fill="#a5352b"/><path d="M12 21h90l6 9H9z" fill="#c9cfda"/><path d="M22 13h66l5 8H19z" fill="#aeb6c6"/><path d="M50 1h9v12h-9z" fill="#c99a2a"/><path d="M50 1h9v3h-9z" fill="#111"/><g fill="#ffd77a"><path d="M15 23h84v3.500H15z" opacity=".55"/><path d="M17 23h5v4h-5zM28 23h5v4h-5zM39 23h5v4h-5zM50 23h5v4h-5zM61 23h5v4h-5zM72 23h5v4h-5zM83 23h5v4h-5zM26 15h5v3h-5zM38 15h5v3h-5zM62 15h5v3h-5zM74 15h5v3h-5z"/></g>');
  const YELKEN = SVG(60, 64, '<path d="M30 4v46" stroke="#4a2d2a" stroke-width="2"/><path d="M32 6c12 12 18 26 19 38H32z" fill="#fff0dc"/><path d="M28 12C20 24 13 34 9 44h19z" fill="#f3cfae"/><path d="M6 49h48c-3 7-8 10-14 10H20c-7 0-11-4-14-10z" fill="#4b2a30"/>');
  const MARTI = SVG(60, 24, '<path d="M30 14C25 5 14 2 2 7c11-1 19 3 26 12l2 3 2-3C39 10 47 6 58 7 46 2 35 5 30 14z" fill="#3a2233"/>');
  const KANAT = SVG(20, 28, '<path d="M20 14C16 3 8 0 3 2c-5 3-2 12 6 13-6 1-7 8-3 11 5 2 11-3 14-10z" fill="#ffb52e"/><path d="M20 14C16 6 10 3 6 4c-3 2 0 8 7 10z" fill="#fff0b0"/><path d="M3 2C-1 4 0 9 3 12" stroke="#5c2a08" stroke-width="2" fill="none"/>');
  const tk = s => s.replace(/"/g, '&quot;');
  const CSS = '.zcs{position:absolute;inset:0;overflow:hidden;container-type:size;--uyum-kap:1}.zcs i,.zcs b{position:absolute;display:block}'
    // görselin kutusu: background-size:cover ile aynı hesap, üstten %8 konumunda
    + '.zcr{left:50%;top:8%;aspect-ratio:var(--o);width:max(calc(100 * var(--cqw, 1vw)),calc(calc(100 * var(--cqh, 1vh))*var(--o)));transform:translate(-50%,-8%)}.zcr>.zci{inset:0;background:center/100% 100% no-repeat}'
    + '.zcp{inset:0}.zcg{inset:0;background:linear-gradient(rgba(8,6,10,.24),rgba(8,6,10,.12) 20%,rgba(8,6,10,.06) 55%,rgba(8,6,10,.34))}'
    // titreyen ateş ışığı: fener, ocak
    + '.zcs .ates{aspect-ratio:1;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(255,190,90,.8),rgba(255,140,50,.28) 42%,transparent);mix-blend-mode:screen;animation:zcAtes 2.9s ease-in-out infinite}@keyframes zcAtes{0%,100%{opacity:.45}17%{opacity:.95}29%{opacity:.6}48%{opacity:1}63%{opacity:.65}82%{opacity:.9}}'
    // nefes alan ışık: ay halesi, güneş
    + '.zcs .hale{aspect-ratio:1;translate:-50% -50%;border-radius:50%;animation:zcHale 6s ease-in-out infinite alternate}@keyframes zcHale{from{opacity:.35;transform:scale(.88)}to{opacity:1;transform:scale(1.12)}}'
    // balonlar: yerinde salınan ve dağların ardından yükselen
    + '.zcs .balon{aspect-ratio:172/218;background:url("' + YOL + 'fx_balon.webp") center/contain no-repeat;animation:zcSal 9s ease-in-out infinite alternate}@keyframes zcSal{from{transform:translate(-14%,9%) rotate(-1.5deg)}to{transform:translate(16%,-10%) rotate(1.5deg)}}'
    + '.zcs .yuksel{inset:0;animation:zcYuk linear infinite}@keyframes zcYuk{0%{transform:translate(0,1.500%);opacity:0}7%{opacity:1}100%{transform:translate(var(--s),-15%);opacity:1}}'
    + '.zcs .sis{height:4.500%;width:90%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,214,226,.5),transparent);animation:zcSis 19s ease-in-out infinite alternate}@keyframes zcSis{from{transform:translateX(-18%);opacity:.35}to{transform:translateX(26%);opacity:.95}}'
    // su: ışığın altında yanıp sönen kırık çizgiler
    + '.zcs .cizgi{height:.13%;min-height:1px;border-radius:50%;translate:-50% 0;background:linear-gradient(90deg,transparent,var(--r),transparent);animation:zcCiz ease-in-out infinite}@keyframes zcCiz{0%,100%{opacity:0;transform:translateX(-14%) scaleX(.35)}50%{opacity:1;transform:translateX(12%) scaleX(1)}}'
    + '.zcs .nokta{width:5px;height:5px;margin:-2.5px;border-radius:50%;background:radial-gradient(closest-side,#fff,var(--r) 45%,transparent);animation:zcNok ease-in-out infinite alternate}@keyframes zcNok{from{opacity:.05;transform:scale(.6)}to{opacity:1;transform:scale(1.35)}}'
    + '.zcs .sefer{inset:0;animation:zcSef 64s linear infinite}@keyframes zcSef{from{transform:translateX(-18%)}to{transform:translateX(112%)}}.zcs .vapur{left:0;width:11%;aspect-ratio:120/46;filter:drop-shadow(0 0 5px rgba(255,205,110,.55))}.zcs .viz{width:9%;height:1.300%;background:linear-gradient(rgba(255,205,120,.55),transparent);filter:blur(1.500px);animation:zcNok 1.700s ease-in-out infinite alternate}'
    + '.zcs .yelken{width:5.500%;aspect-ratio:60/64;animation:zcYel 80s linear infinite}@keyframes zcYel{0%{transform:translateX(0) rotate(-2deg);opacity:0}6%{opacity:1}25%{transform:translateX(150%) rotate(2deg)}50%{transform:translateX(300%) rotate(-2deg)}75%{transform:translateX(450%) rotate(2deg)}94%{opacity:1}100%{transform:translateX(600%) rotate(-2deg);opacity:0}}'
    // gökte geçen martı
    + '.zcs .ucus{inset:0;animation:zcUcu linear infinite}@keyframes zcUcu{0%{transform:translate(-12%,1.500%)}35%{transform:translate(38%,-.6%)}70%,100%{transform:translate(110%,1.200%)}}.zcs .marti{left:0;aspect-ratio:60/24;animation:zcMar .85s ease-in-out infinite alternate}@keyframes zcMar{from{transform:scaleY(1.15)}to{transform:scaleY(.35) translateY(30%)}}'
    // bacadan duman
    + '.zcs .duman{width:3.400%;aspect-ratio:1;margin:-1.700%;border-radius:50%;background:radial-gradient(closest-side,rgba(225,232,250,.6),transparent);opacity:0;animation:zcDum 8s linear infinite}@keyframes zcDum{0%{opacity:0;transform:scale(.4)}15%{opacity:.85}100%{opacity:0;transform:translate(130%,-260%) scale(3)}}'
    // lale bahçesi: yaprakların arasından süzülen ışık, kelebek
    + '.zcs .huzme{left:-20%;width:150%;top:-4%;height:62%;transform-origin:50% 0;background:repeating-linear-gradient(100deg,transparent 0 7%,rgba(255,240,180,.17) 10% 13%,transparent 17% 25%);-webkit-mask-image:linear-gradient(#000 35%,transparent);mask-image:linear-gradient(#000 35%,transparent);mix-blend-mode:screen;animation:zcHuz 11s ease-in-out infinite alternate}@keyframes zcHuz{from{transform:skewX(-5deg) translateX(-3%);opacity:.45}to{transform:skewX(5deg) translateX(4%);opacity:1}}'
    + '.zcs .kon{animation:zcKon ease-in-out infinite alternate}@keyframes zcKon{0%{transform:translate(0,0)}22%{transform:translate(calc(9 * var(--cqw, 1vw)),calc(-5 * var(--cqh, 1vh)))}48%{transform:translate(calc(2 * var(--cqw, 1vw)),calc(-10 * var(--cqh, 1vh)))}74%{transform:translate(calc(12 * var(--cqw, 1vw)),calc(-3 * var(--cqh, 1vh)))}100%{transform:translate(calc(-4 * var(--cqw, 1vw)),calc(3 * var(--cqh, 1vh)))}}.zcs .kel{width:34px;height:24px;rotate:-18deg}.zcs .kel::after{content:"";position:absolute;left:16px;top:5px;width:2px;height:15px;border-radius:2px;background:#3a1c0a}.zcs .kel b{top:0;width:17px;height:24px;transform-origin:100% 50%;animation:zcKan .34s ease-in-out infinite alternate}.zcs .kel b+b{left:17px;transform-origin:0 50%;animation-name:zcKan2}@keyframes zcKan{from{transform:scaleX(1)}to{transform:scaleX(.42)}}@keyframes zcKan2{from{transform:scaleX(-1) translateX(-100%)}to{transform:scaleX(-.42) translateX(-100%)}}'
    // düşenler: kar ve taç yaprağı
    + '.zcs .dus{top:-4%;animation:zcDus linear infinite}@keyframes zcDus{to{transform:translate(var(--s),calc(108 * var(--cqh, 1vh)))}}.zcs .kar{border-radius:50%;background:radial-gradient(closest-side,#fff 35%,rgba(255,255,255,.55) 60%,transparent);animation:zcKar 4s ease-in-out infinite alternate}@keyframes zcKar{from{transform:translateX(-12px)}to{transform:translateX(12px)}}'
    + '.zcs .yap{width:13px;height:10px;border-radius:85% 15% 75% 25%;background:linear-gradient(135deg,var(--a),var(--c) 60%,var(--d));animation:zcYap 4.300s ease-in-out infinite alternate}@keyframes zcYap{from{transform:translateX(-22px) rotate(-50deg)}to{transform:translateX(24px) rotate(150deg) rotateX(55deg)}}'
    + '@media (prefers-reduced-motion:reduce){.zcs *{animation:none!important}}';

  const dag = (i, k) => (i * k + 0.13) % 1, s1 = n => n.toFixed(1), coklu = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const kon = (x, y, ek) => 'left:' + x + '%;top:' + y + '%;' + (ek || '');
  // ışığın sudaki yolu: x ortası, yarı genişlik, üst ve alt sınır; aşağı indikçe çizgi uzar
  const yakamoz = (n, x, g, y0, y1, renk) => coklu(n, i => { const t = dag(i, 0.618); return '<b class="cizgi" style="--r:' + renk + ';' + kon(s1(x + g * (dag(i, 0.7549) * 2 - 1)), (y0 + (y1 - y0) * t).toFixed(2)) + 'width:' + s1(2.5 + 5 * t + 3 * dag(i, 0.31)) + '%;animation-duration:' + s1(1.8 + 2.4 * dag(i, 0.43)) + 's;animation-delay:-' + s1(4 * dag(i, 0.29)) + 's"></b>'; });
  const dusen = (n, sure, ic) => coklu(n, i => { const s = sure * (0.75 + 0.6 * dag(i, 0.37)); return '<i class="dus" style="left:' + s1(102 * dag(i, 0.7549) - 2) + '%;--s:' + s1(14 * dag(i, 0.41) - 5) + 'cqw;animation-duration:' + s1(s) + 's;animation-delay:-' + s1(s * dag(i, 0.5698)) + 's">' + ic(i) + '</i>'; });
  const yaprak = r => i => '<b class="yap" style="' + r[i % r.length] + ';animation-delay:-' + s1(8 * dag(i, 0.47)) + 's"></b>';
  const martilar = L => L.map((k, i) => '<b class="ucus" style="animation-duration:' + k[2] + 's;animation-delay:-' + k[3] + 's"><b class="marti" style="top:' + k[0] + '%;width:' + k[1] + '%;background:' + tk(MARTI) + ';animation-delay:-' + i * .3 + 's"></b></b>').join('');

  // Her sahne: r = görselin kutusuna bağlı hareket, p = ekrana yayılan hareket
  const SAHNE = {
    kapadokya: {
      r: () => [[56, 9, 3.4, 95, 12, 40, 3], [40, 9.4, 2.4, 120, 70, 150, -4], [79, 9.2, 2.8, 105, 48, 250, 1]].map(k => '<b class="yuksel" style="--s:' + k[6] + '%;animation-duration:' + k[3] + 's;animation-delay:-' + k[4] + 's"><b class="balon" style="' + kon(k[0], k[1], 'width:' + k[2] + '%;filter:hue-rotate(' + k[5] + 'deg)') + '"></b></b>').join('')
        + '<b class="balon" style="' + kon(13.7, 3.5, 'width:8.700%') + '"></b><b class="balon" style="' + kon(64.3, 8.5, 'width:3.400%;animation-duration:7s;filter:hue-rotate(170deg)') + '"></b><b class="balon" style="' + kon(27.6, 9, 'width:2.700%;animation-duration:11s;filter:hue-rotate(60deg)') + '"></b>'
        + '<b class="sis" style="' + kon(-10, 10.4, 'width:80%') + '"></b><b class="sis" style="' + kon(4, 13.4, 'width:65%;animation-duration:25s;animation-delay:-9s') + '"></b>'
        + '<b class="ates" style="' + kon(93.4, 16, 'width:34%') + '"></b><b class="ates" style="' + kon(93.4, 16.4, 'width:12%;animation-delay:-1.300s') + '"></b><b class="ates" style="' + kon(91, 19.5, 'width:46%;animation-delay:-.6s;opacity:.4') + '"></b>'
    },
    bogaz: {
      r: () => coklu(16, i => '<b class="nokta" style="--r:rgba(200,220,255,.5);' + kon(s1(98 * dag(i, 0.7549)), s1(1 + 11 * dag(i, 0.5698)), 'scale:.6;animation-duration:' + s1(1.6 + 2.6 * dag(i, 0.3)) + 's') + '"></b>')
        + '<b class="hale" style="' + kon(88.4, 6, 'width:36%;background:radial-gradient(closest-side,rgba(190,215,255,.5),rgba(150,190,255,.14) 45%,transparent)') + '"></b>'
        + coklu(22, i => '<b class="nokta" style="--r:rgba(255,190,90,.75);' + kon(s1(i % 3 ? 36 + 50 * dag(i, 0.618) : 1 + 26 * dag(i, 0.618)), s1((i % 3 ? 17.6 : 18) + 1.1 * dag(i, 0.41)), 'animation-duration:' + s1(1.2 + 2.8 * dag(i, 0.27)) + 's') + '"></b>')
        // köprü: ışıklar soldan sağa sırayla parlar
        + [12.81, 13.4, 13.94, 14.72, 14.97, 15.41, 15.75, 16.05, 16.29, 16.34, 16.34, 16.39, 16.44, 16.44, 16.39, 16.14, 15.75, 15.26, 14.67].map((y, i) => '<b class="nokta" style="--r:rgba(130,190,255,.9);' + kon(s1(30.29 + 3.188 * i), y, 'animation-duration:1.500s;animation-delay:' + s1(i * .15 - 6) + 's') + '"></b>').join('')
        + yakamoz(30, 88.6, 4.5, 19.8, 42, 'rgba(225,236,255,.95)') + yakamoz(8, 28.4, 2, 19.8, 25, 'rgba(130,185,255,.6)') + yakamoz(8, 17.3, 3, 20.4, 26, 'rgba(235,235,245,.5)') + yakamoz(12, 7, 6, 20.6, 27, 'rgba(255,190,90,.6)') + yakamoz(6, 97, 2, 19.8, 26, 'rgba(255,190,90,.5)') + yakamoz(22, 50, 48, 21, 68, 'rgba(120,170,235,.32)')
        + '<b class="sefer" style="animation-delay:-22s"><b class="vapur" style="top:19.300%;background:' + tk(VAPUR) + '"></b><b class="viz" style="' + kon(1, 21.1) + '"></b></b>'
    },
    kar: {
      r: () => '<b class="ates" style="' + kon(67.5, 17.6, 'width:26%') + '"></b><b class="ates" style="' + kon(68, 18.9, 'width:15%;animation-delay:-1.100s') + '"></b>'
        + coklu(6, i => '<b class="duman" style="' + kon(70.4, 14.2, 'animation-delay:-' + s1(i * 1.33) + 's') + '"></b>'),
      p: () => dusen(26, 17, i => { const b = s1(2.5 + 2.5 * dag(i, 0.61)); return '<b class="kar" style="width:' + b + 'px;height:' + b + 'px;opacity:.7;animation-delay:-' + s1(8 * dag(i, 0.47)) + 's"></b>'; })
        + dusen(18, 9.5, i => { const b = s1(5 + 5 * dag(i, 0.61)); return '<b class="kar" style="width:' + b + 'px;height:' + b + 'px;animation-delay:-' + s1(8 * dag(i, 0.47)) + 's"></b>'; })
    },
    lale: {
      r: () => '<b class="huzme"></b><b class="huzme" style="animation-duration:17s;animation-delay:-8s;left:-34%"></b>',
      p: () => dusen(12, 15, yaprak(['--a:#ffd3ee;--c:#e07cc4;--d:#a84a92', '--a:#ffe6f4;--c:#f0a3d6;--d:#c062a4', '--a:#ff9a80;--c:#dc2f28;--d:#8e0d14']))
        + [[6, 32, 19, 0], [78, 38, 23, 190], [30, 24, 27, 300]].map((k, i) => '<i class="kon" style="' + kon(k[0], k[1], 'animation-duration:' + k[2] + 's;animation-delay:-' + i * 7 + 's') + '"><b class="kel" style="filter:hue-rotate(' + k[3] + 'deg) drop-shadow(0 5px 3px rgba(0,0,0,.35))"><b style="background:' + tk(KANAT) + '"></b><b style="background:' + tk(KANAT) + '"></b></b></i>').join('')
    },
    ege: {
      r: () => '<b class="hale" style="' + kon(82, 13.1, 'width:62%;background:radial-gradient(closest-side,rgba(255,225,140,.75),rgba(255,150,60,.25) 35%,transparent);mix-blend-mode:screen') + '"></b>'
        + '<b class="yelken" style="' + kon(54, 13.9, 'background:' + tk(YELKEN) + ';animation-delay:-24s') + '"></b>'
        + yakamoz(30, 82, 6.5, 15.7, 22, 'rgba(255,226,150,.95)') + yakamoz(12, 73, 20, 16.2, 21.5, 'rgba(255,196,150,.5)')
        + martilar([[5.2, 5, 31, 6], [8.3, 3.4, 38, 19], [3.2, 2.8, 45, 2]]),
      p: () => dusen(8, 16, yaprak(['--a:#ff7ac0;--c:#cf1f78;--d:#7d0c49', '--a:#ff9ccf;--c:#e0448f;--d:#96195a']))
    }
  };

  function cssKur() {
    if (document.getElementById('zeminCanliCss')) return;
    const s = document.createElement('style'); s.id = 'zeminCanliCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  window.ZeminCanli = {
    SAHNE,
    var: id => Object.prototype.hasOwnProperty.call(SAHNE, id),
    gorsel: id => YOL + 'zemin_' + id + '.webp',
    // Sahnenin tamamı. canli yanlışsa yalnız görsel ve gölge kalır.
    html: function (id, canli) {
      if (!this.var(id)) return ''; cssKur(); const s = SAHNE[id];
      return '<div class="zcs" style="--o:' + ORAN[id].toFixed(4) + '"><i class="zcr"><b class="zci" style="background-image:url(&quot;' + this.gorsel(id) + '&quot;)"></b>' + (canli && s.r ? s.r() : '') + '</i>' + (canli && s.p ? '<i class="zcp">' + s.p() + '</i>' : '') + '<i class="zcg"></i></div>';
    },
    onizle: function (id) { return this.var(id) ? "url('" + this.gorsel(id) + "') center 6%/cover no-repeat" : ''; }
  };
})();
