// ALPAYBORA ÇEKİRDEK · Tahta yüzeyi (26 Aralık 2026): renkle çizilen tahtanın üstüne gerçek malzeme fotoğrafı (taş, ağaç, su, gök) koyar.
//
// Oyunun yapacakları:
//   index.html: game.js'ten sonra, kit/shell.js'ten önce bu betik.
//   SETS satırı: yuzey: 'gece'   ya da   yuzey: { ad: 'cayir', ton: '#0c1c08', koyu: .35 }   (ton rengi, koyu kadar kuvvetle görselin üstüne sürülür)
//   GAME.yuzey: { hedef: ['.plate'], lig: G => LTHEME[ligOf(G)] }
//     hedef: görselle dolacak SVG parçaları (tahtada ve kurallardaki küçük tahtada aynı seçici).
//     acik: { hedef: ['.field'], ton: '--field', koyu: .72 }   (isteğe bağlı) aynı görselin setin açık rengiyle örtülmüş hâli: koyu taşın durduğu açık alan
//           örtünün kuvveti sete göre değişecekse SETS satırında yuzey: { ad, acik: .6 }
//     lig: 'lig' setinde o an geçerli renkler; hangi setin renkleriyse onun yüzeyi görünür.
//   game.css: hücreler görseli örtüyorsa html[data-yuzey] .hücre { fill-opacity: … }
//
// Görsel tahtanın bütününe bir kez yayılır, döşenmez: ek yeri ve tekrar görünmez. Görseller bu dosyanın yanındaki img/yuzey/ klasöründedir.
'use strict';
window.TahtaYuzey = (function () {
  const YOL = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '') + 'img/yuzey/';
  const GAME = window.GAME, Y = GAME && GAME.yuzey, SETS = (GAME && GAME.sets) || {}, BOY = 900;
  const coz = id => { const y = SETS[id] && SETS[id].yuzey; return !y ? null : typeof y === 'string' ? { ad: y } : y; };
  const adres = y => YOL + y.ad + '.webp';

  const renkOf = id => { const st = SETS[id] || {}, v = st.vars || {}; return v[st.swatch || Object.keys(v)[0]] || 'var(--accent)'; };

  // Görselin seti: seçili set, lig temasında o ligin renklerini veren set.
  function setId(G) {
    const s = Kit.eco.p.set;
    if (coz(s) || !Y.lig || s !== 'lig') return s;
    const t = Y.lig(G), v = t && (t.v || t);
    return Object.keys(SETS).find(id => id !== 'lig' && SETS[id].vars === v) || s;
  }

  // Desenler gövdedeki tek gizli SVG'de durur (display:none olursa bazı tarayıcılar deseni çizmez).
  const kurulu = {};
  let defs = null, stil = null;
  function kur(id) {
    if (kurulu[id]) return; kurulu[id] = true;
    const y = coz(id);
    if (!defs) {
      const kutu = document.createElement('div');
      kutu.setAttribute('aria-hidden', 'true'); kutu.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      kutu.innerHTML = '<svg width="0" height="0"><defs></defs></svg>'; document.body.appendChild(kutu); defs = kutu.querySelector('defs');
      stil = document.createElement('style'); document.head.appendChild(stil);
    }
    desen('ty-' + id, y, Y.hedef, id);
    const a = Y.acik, renk = a && (SETS[id].vars || {})[a.ton];
    if (renk) desen('ty-' + id + '-a', { ad: y.ad, ton: renk, koyu: y.acik == null ? a.koyu : y.acik }, a.hedef, id);
  }
  function desen(ad, y, hedef, id) {
    defs.insertAdjacentHTML('beforeend', '<pattern id="' + ad + '" width="1" height="1" viewBox="0 0 ' + BOY + ' ' + BOY + '" preserveAspectRatio="xMidYMid slice">'
      + '<rect width="' + BOY + '" height="' + BOY + '" fill="' + renkOf(id) + '"/>'   // görsel inene ya da inmezse setin düz rengi
      + '<image href="' + adres(y) + '" width="' + BOY + '" height="' + BOY + '"/>'
      + (y.koyu ? '<rect width="' + BOY + '" height="' + BOY + '" fill="' + (y.ton || '#000') + '" fill-opacity="' + y.koyu + '"/>' : '') + '</pattern>');
    stil.textContent += hedef.map(h => 'html[data-yuzey="' + id + '"] ' + h).join(',') + '{fill:url(#' + ad + ')}\n';
  }

  function uygula(G) {
    const id = setId(G), k = document.documentElement;
    if (!coz(id)) { if (k.dataset.yuzey) delete k.dataset.yuzey; return; }
    kur(id); if (k.dataset.yuzey !== id) k.dataset.yuzey = id;
  }

  // Mağaza karesi: yüzeyi olan sette görselin kendisi, olmayanda setin rengi.
  function onizle(id) {
    const y = coz(id);
    if (!y) return renkOf(id);
    const t = y.koyu ? 'linear-gradient(' + saydam(y.ton || '#000000', y.koyu) + ',' + saydam(y.ton || '#000000', y.koyu) + '),' : '';
    return t + 'url(\'' + adres(y) + '\') center/cover';
  }
  const saydam = (r, a) => 'rgba(' + [1, 3, 5].map(i => parseInt(r.slice(i, i + 2), 16)).join(',') + ',' + a + ')';

  if (Y) {
    const ciz = GAME.render;
    GAME.render = function (G) { uygula(G); return ciz.apply(this, arguments); };
    if (!GAME.setPreview) GAME.setPreview = id => '<i class="sw" style="background:' + onizle(id) + '"></i>';
  }
  return { uygula, onizle, setId };
})();
