'use strict';
// YENİLİK MOTORU (modül: masa-yenilik, çekirdek 65, 20 Aralık 2026). Bu dosya ortak depodan gelir (github.com/Alpaybora/alpaybora-cekirdek); oyunun içinde düzenlenmez.
// Kullanıcı (19-20 Aralık 2026): oyun sürekli yenilik getirmeli ve zorlaşarak ilerlemeli; "kurallara tamamen bağlı olmak zorunda değiliz".
// Her masa oyununa iki sürekli içerik kaynağı verir; oyun yalnız kendi kural değiştiricilerini (ayar) ve maç verisini yazar:
//   1. Günün meydan okuması: her gün herkese aynı gelen tahta + kural değiştirici + hedef (tarih tohumlu). Günde bir ödül, üst üste günlerde seri.
//   2. Haftanın kuralı: oyunun değiştirici listesinden her pazartesi sıradaki gelir; liste bitince yeni sezon başlar (Sezon N). Haftada 3 galibiyet ödüllü.
// Kullanım (game.js, MasaEk.bagla'dan sonra):
//   Yenilik.kur(window.GAME, {
//     haftalik: [{ id, ad, desc, ayar }],                          // haftanın kuralları (ayar: oyunun create'ine giden değiştiriciler)
//     meydan: (rnd, gun) => ({ ad?, alt?, ayar, hedef }),           // günün meydan okuması; rnd tarih tohumlu (herkeste aynı)
//     yarat: ayar => G,                                            // ayarla bilgisayara karşı yeni oyun (mode: 'ai')
//     veri: G => ({ fark, al, hamle, kayip, ...oyuna özel sayılar }) // hedef denetimi için maç sonu sayıları (koltuk 0 = oyuncu)
//   });
// Hedef: { tur, n, metin? }. tur: kazan | fark (≥ n farkla) | al (≥ n taş/karo al) | hamle (≤ n hamlede) | kayip (≤ n taş kaybı) | başka bir anahtar (veri[tur] ≥ n).
// Her hedef önce kazanmayı ister. Kayıt: E.p.rec.yen = { md: son tamamlanan gün, seri, hw: hafta no, hn: o haftaki ödüllü galibiyet, top: toplam }.
// Çekirdek kancası (kit/shell.js): G.puz oyunları G.puzAd / G.puzAlt adlarıyla gösterilir; meydan ve hafta maçları bu yoldan (ücretsiz, ilerlemesiz) oynanır.
if (typeof addLang === 'function') addLang('en', {
  'Günün meydan okuması': 'Daily challenge', 'Haftanın kuralı': 'Rule of the week', 'Oyna': 'Play', 'Bugün tamam': 'Done today',
  'Seri: {0} gün': 'Streak: {0} days', 'Bu hafta ödül: {0} / {1}': 'This week\'s rewards: {0} / {1}', 'Sezon {0}': 'Season {0}',
  'Yeni kural {0} gün sonra': 'New rule in {0} days', 'Yeni kural yarın': 'New rule tomorrow', 'Hedef': 'Goal', 'Ödül': 'Reward', 'Seri': 'Streak',
  'Kazan.': 'Win.', 'En az {0} farkla kazan.': 'Win by at least {0}.', 'Kazan ve en az {0} taş al.': 'Win and take at least {0} pieces.',
  'En çok {0} hamlede kazan.': 'Win in at most {0} moves.', 'En çok {0} taş kaybederek kazan.': 'Win losing at most {0} pieces.',
  'Kazan ve {0} değerine ulaş: {1}.': 'Win and reach {0}: {1}.', 'Başardın ✓': 'Achieved ✓', 'Olmadı ✗': 'Not this time ✗',
  'Bugünün ödülünü zaten aldın; yarın yeni meydan okuma gelir.': 'You already claimed today\'s reward; a new challenge comes tomorrow.',
  'Bu haftanın ödüllerini aldın; pazartesi yeni kural gelir.': 'You claimed this week\'s rewards; a new rule arrives on Monday.',
  '7 günlük seri bonusu!': '7-day streak bonus!', 'Her gün yeni tahta ve hedef; herkes aynısını oynar.': 'A new board and goal every day; everyone plays the same one.'
});
(function (root) {
  const Y = {};
  // ---------- Saf yardımcılar (Node'da sınanır: araclar/test/yenilik-test.js) ----------
  Y.tohum = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  Y.rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  Y.gunNo = d => { const p = String(d).split('-').map(Number); return Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5); };
  Y.haftaNo = d => Math.floor((Y.gunNo(d) + 3) / 7);   // 1 Ocak 1970 perşembe; hafta pazartesi başlar
  Y.haftaGunu = d => (Y.gunNo(d) + 3) % 7;               // 0 pazartesi … 6 pazar
  Y.BASLA = '2026-12-21';   // Sezon 1'in ilk pazartesisi: listenin ilk kuralı bu hafta gelir
  Y.hafta = (liste, d) => { if (!liste || !liste.length) return null; const w = Y.haftaNo(d) - Y.haftaNo(Y.BASLA), L = liste.length, i = ((w % L) + L) % L;
    return { kural: liste[i], sira: i, sezon: Math.max(1, Math.floor(w / L) + 1), kalan: 7 - Y.haftaGunu(d) }; };
  Y.meydanUret = (uret, id, d) => uret(Y.rng(Y.tohum(id + '/' + d)), d);
  Y.hedefOk = (h, v) => {
    if (!v || !v.kazandi) return false; if (!h || !h.tur || h.tur === 'kazan') return true;
    if (h.tur === 'hamle' || h.tur === 'kayip') return (v[h.tur] | 0) <= h.n;
    return (v[h.tur] || 0) >= h.n;
  };
  const tx_ = typeof tx === 'function' ? tx : (s, ...a) => s.replace(/\{(\d)\}/g, (m, i) => a[i]);
  Y.hedefMetin = h => {
    if (!h) return tx_('Kazan.'); if (h.metin) return h.metin;
    switch (h.tur) {
      case 'fark': return tx_('En az {0} farkla kazan.', h.n);
      case 'al': return tx_('Kazan ve en az {0} taş al.', h.n);
      case 'hamle': return tx_('En çok {0} hamlede kazan.', h.n);
      case 'kayip': return tx_('En çok {0} taş kaybederek kazan.', h.n);
      case 'kazan': case undefined: return tx_('Kazan.');
      default: return tx_('Kazan ve {0} değerine ulaş: {1}.', h.tur, h.n);
    }
  };
  // Ödül: meydan günde bir (akçe seriyle artar, 7'nin katlarında +3 inci); hafta: haftada 3 galibiyet, her biri 1 inci + 30 akçe.
  Y.ODUL = { meydan: { inci: 1, akce: 40, seriAkce: 20, seriTavan: 7, seri7inci: 3 }, hafta: { n: 3, inci: 1, akce: 30 } };
  // Kayda sonucu yazar ve ödülü döndürür (kayıt nesnesi r = rec.yen). Saf: tarih dışarıdan gelir.
  Y.isle = (r, tur, ok, d) => {
    const O = Y.ODUL, out = { inci: 0, akce: 0 };
    if (!ok) return out;
    r.top = (r.top | 0) + 1;
    if (tur === 'meydan') {
      if (r.md === d) { out.zaten = true; return out; }
      r.seri = r.md && Y.gunNo(d) - Y.gunNo(r.md) === 1 ? (r.seri | 0) + 1 : 1; r.md = d;
      out.inci = O.meydan.inci + (r.seri % 7 === 0 ? O.meydan.seri7inci : 0); out.akce = O.meydan.akce + O.meydan.seriAkce * (Math.min(r.seri, O.meydan.seriTavan) - 1);
      out.seri = r.seri; out.bonus = r.seri % 7 === 0; return out;
    }
    const w = Y.haftaNo(d); if (r.hw !== w) { r.hw = w; r.hn = 0; }
    if (r.hn >= O.hafta.n) { out.zaten = true; return out; }
    r.hn++; out.inci = O.hafta.inci; out.akce = O.hafta.akce; out.hn = r.hn; return out;
  };
  // Seri dün kırıldıysa göstergede sıfır görünür.
  Y.seriSimdi = (r, d) => (r && r.md && Y.gunNo(d) - Y.gunNo(r.md) <= 1 ? r.seri | 0 : 0);

  // ---------- Tarayıcı: kabuğa bağlama ----------
  Y.kur = function (GAME, o) {
    const K = typeof Kit !== 'undefined' ? Kit : root.Kit, E = K.eco, esc = K.esc;
    let S = null, bekleyen = null;
    const id = o.id || (root.GAMECFG && root.GAMECFG.id) || GAME.name || 'oyun';
    const rec = () => { E.p.rec = E.p.rec || {}; return (E.p.rec.yen = E.p.rec.yen || {}); };
    const gun = () => K.today();
    const olc = (ad, d) => { if (K.olc) try { K.olc(ad, d || {}); } catch (e) {} };
    const meydan = () => Object.assign({ ad: tx('Günün meydan okuması') }, Y.meydanUret(o.meydan, id, gun()));
    const hafta = () => Y.hafta(o.haftalik, gun());
    Y.bugun = { meydan, hafta };   // sınama ve oyunun kendi ekranları için
    function yap(b) {
      const G = o.yarat(b.ayar || {});
      G.puz = 1; G.puzAd = b.ad; G.puzAlt = b.alt || Y.hedefMetin(b.hedef);
      G.yen = { tur: b.tur, gun: gun(), hedef: b.hedef || { tur: 'kazan' }, ad: b.ad };
      return G;
    }
    const p0 = GAME.puzzle;
    GAME.puzzle = function () {
      if (bekleyen) { const b = bekleyen; bekleyen = null; return yap(b); }
      return p0 ? p0.apply(this, arguments) : yap(Object.assign({ tur: 'meydan' }, meydan()));
    };
    if (GAME.yetenek) GAME.yetenek.yenilik = true;
    K.on('yen-oyna', b => {
      if (!S) return;
      if (b.dataset.val === 'hafta') { const h = hafta(); if (!h) return; bekleyen = { tur: 'hafta', ad: tx('Haftanın kuralı') + ': ' + h.kural.ad, alt: h.kural.desc, ayar: h.kural.ayar, hedef: h.kural.hedef }; }
      else bekleyen = Object.assign({ tur: 'meydan' }, meydan());
      olc('yenilik_basla', { tur: bekleyen.tur });
      S.opts.puz = true; S.startGame();
    });
    // Yeni oyun penceresinin üstü: iki satır (oyunun kendi satırlarının önünde).
    const top0 = GAME.newTop;
    GAME.newTop = function () {
      const r = rec(), d = gun(), m = meydan(), h = hafta(), seri = Y.seriSimdi(r, d), w = Y.haftaNo(d), hn = r.hw === w ? r.hn | 0 : 0;
      let x = '<div class="shop gun yen"><div class="it"><div class="tx"><b>' + tx('Günün meydan okuması') + (r.md === d ? ' · ' + tx('Bugün tamam') + ' ✓' : '') + '</b><small>'
        + esc(Y.hedefMetin(m.hedef)) + (m.alt ? ' ' + esc(m.alt) : '') + (seri ? ' · ' + tx('Seri: {0} gün', seri) : '') + '</small></div><button class="btn sm' + (r.md === d ? '' : ' pri') + '" data-act="yen-oyna" data-val="meydan" type="button">' + tx('Oyna') + '</button></div>';
      if (h) x += '<div class="it"><div class="tx"><b>' + tx('Haftanın kuralı') + ': ' + esc(h.kural.ad) + '</b><small>' + esc(h.kural.desc) + ' · ' + tx('Bu hafta ödül: {0} / {1}', hn, Y.ODUL.hafta.n)
        + ' · ' + tx('Sezon {0}', Math.max(1, h.sezon)) + ' · ' + (h.kalan <= 1 ? tx('Yeni kural yarın') : tx('Yeni kural {0} gün sonra', h.kalan)) + '</small></div><button class="btn sm" data-act="yen-oyna" data-val="hafta" type="button">' + tx('Oyna') + '</button></div>';
      return x + '</div>' + (top0 ? top0.apply(this, arguments) : '');
    };
    const set0 = GAME.settle;
    GAME.settle = function (G, res) {
      const r0 = set0 ? set0.apply(this, arguments) : undefined;
      if (G.yen && !G.yen.bitti) {
        G.yen.bitti = 1;
        const v = Object.assign({}, o.veri ? o.veri(G) : {}, { kazandi: res.winner === 0 }), ok = Y.hedefOk(G.yen.hedef, v), odul = Y.isle(rec(), G.yen.tur, ok, G.yen.gun);
        if (odul.inci) E.earn('inci', odul.inci); if (odul.akce) E.earn('akce', odul.akce);
        E.save(); G.yen.ok = ok; G.yen.odul = odul;
        if (ok && K.ek && K.ek.olay) K.ek.olay('yenilik', 1);
        olc('yenilik_bitti', { tur: G.yen.tur, ok: ok ? 1 : 0, seri: odul.seri || 0 });
      }
      return r0;
    };
    const res0 = GAME.result;
    GAME.result = function (G) {
      const r = res0.apply(this, arguments);
      if (G.yen && G.yen.bitti) {
        const u = G.yen.odul || {};
        r.rows = (r.rows || []).concat([[tx('Hedef'), esc(Y.hedefMetin(G.yen.hedef)) + ' ' + (G.yen.ok ? tx('Başardın ✓') : tx('Olmadı ✗'))]]);
        if (u.inci || u.akce) r.rows.push([tx('Ödül'), (u.akce ? '+' + K.fmt(u.akce) + ' <i class="akce"></i> ' : '') + (u.inci ? '+' + u.inci + ' <i class="inci"></i>' : '') + (u.bonus ? ' · ' + tx('7 günlük seri bonusu!') : '')]);
        else if (u.zaten) r.rows.push([tx('Ödül'), G.yen.tur === 'meydan' ? tx('Bugünün ödülünü zaten aldın; yarın yeni meydan okuma gelir.') : tx('Bu haftanın ödüllerini aldın; pazartesi yeni kural gelir.')]);
        if (u.seri) r.rows.push([tx('Seri'), tx('Seri: {0} gün', u.seri)]);
      }
      return r;
    };
    const mount0 = GAME.mount;
    GAME.mount = function (shell) { S = shell; return mount0.apply(this, arguments); };
    return Y;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Y; else root.Yenilik = Y;
})(typeof window !== 'undefined' ? window : globalThis);
