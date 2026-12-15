'use strict';
// MASA EKLENTİSİ (modül: masa-ek, çekirdek 39). Bu dosya ortak depodan gelir (github.com/Alpaybora/alpaybora-cekirdek); oyunun içinde düzenlenmez.
// Eski kit üstünde kurulmuş masa oyunlarının ortak özellikleri tek yerden alması için (Ming Mang, Pretwa, Yoté, Surakarta):
//   window.GAME = MasaEk.bagla({ ...oyunun GAME nesnesi... }, {
//     dersler: [{ ad, metin, gorev?, sonuc, yanlis?, kur: () => G, ok?: G => bool, bilgi?: true }],   // eğitim (oyunun ilk ekranı)
//     gorevler: [{ id, ad, n, akce | inci }],                                                       // oyuna özel günlük görevler (Kit.ek)
//     tasStd: { name, desc }                                                                        // varsayılan taş takımının adı
//   });
// Oyunun yapacakları: insan hamlesi bitince S.moved()'dan önce `if (MasaEk.hamle(G)) return;` (eğitimde hamleyi denetler),
// taş çiziminde önce MasaEk.tas(taraf, yarıçap, sınıf) dener: seramik takım seçiliyse SVG verir, değilse null (taraf 1 koyu: alttaki oyuncu, 2 açık).
// Eklenenler: eğitim motoru, seramik taş rafı, Kulüp üyeliği, görevler, sezon, kumbara ve başlangıç paketi (Kit.ek), mağaza sekmeleri,
// Koleksiyonum, hediye denemesi listesi, Yeni oyun penceresinde görevler ve eğitim, puan kutusunda seviye (MasaDuzen), sözleşme v2 alanları.
// Bu dosyanın İngilizce metinleri (öteki diller en sona; oyunun kendi sözlüğü sonra yüklenir ve gerekirse üstüne yazar).
if (typeof addLang === 'function') addLang('en', {
  'Taşlar': 'Pieces', 'Eğitim {0} / {1}': 'Tutorial {0} / {1}', 'Eğitimi geç': 'Skip tutorial', 'Anladım': 'Got it', 'Doğru!': 'Correct!',
  'Alıştırmaya başla': 'Start practice', 'Sonraki': 'Next', 'Tekrar dene.': 'Try again.', 'Her gün üç görev; ödülleri açılır.': 'Three tasks every day; their rewards unlock.',
  'Eğitim': 'Tutorial', 'Kuralları adım adım, elinle oynayarak öğren.': 'Learn the rules step by step, by playing them yourself.', 'Oyunun kendi taşları.': 'The game\'s own pieces.',
  'Klasik': 'Classic', 'Seramik': 'Ceramic', 'El sırlı seramik taşlar, metal halkalı.': 'Hand-glazed ceramic pieces with metal rims.', '✦ Seramik taşlar': '✦ Ceramic pieces',
  'Altı takım el sırlı seramik taş. Tek seferlik.': 'Six sets of hand-glazed ceramic pieces. One-time purchase.', 'Tahtayı incele.': 'Look at the board.',
  'İznik fildişi ve safir': 'Iznik ivory and sapphire', 'Buz porseleni ve obsidyen': 'Ice porcelain and obsidian', 'Opal bahçe ve deniz camgöbeği': 'Opal garden and sea cyan',
  'Gün batımı kehribarı ve erguvan': 'Sunset amber and purple', 'Mercan ve yeşim': 'Coral and jade', 'Toprak ve gece mavisi': 'Earth and night blue'
});
(function () {
  const E = Kit.eco, esc = Kit.esc, X = window.MasaEk = {};
  let S = null, GM = null, D = [];
  const rec = () => (E.p.rec = E.p.rec || {});
  const olc = (ad, d) => { if (Kit.olc) try { Kit.olc(ad, d || {}); } catch (e) {} };

  // ---------- Seramik taşlar (seramik modülünün görselleri): açık taş ve koyu taş ----------
  const SR = [['iznik_fildisi', 'safir_lacivert', 'İznik fildişi ve safir'], ['buz_porselen', 'obsidyen_bakir', 'Buz porseleni ve obsidyen'], ['opal_bahce', 'deniz_camgobegi', 'Opal bahçe ve deniz camgöbeği'],
    ['gunbatimi_kehribar', 'erguvan_sedef', 'Gün batımı kehribarı ve erguvan'], ['mercan_seramik', 'yesim_sir', 'Mercan ve yeşim'], ['toprak_karisimi', 'gece_mercani', 'Toprak ve gece mavisi']];
  const TAS = {};
  const tasRec = () => { const r = rec(); r.tas = r.tas || { own: ['std'], on: 'std' }; if (!TAS[r.tas.on]) r.tas.on = 'std'; return r.tas; };
  const tasOwns = id => E.p.full || tasRec().own.indexOf(id) >= 0;
  const tasOn = () => TAS[tasRec().on] || TAS.std;
  const tasPrev = id => { const t = TAS[id]; return t.img ? '<span class="tprev"><img alt="" src="' + t.img[1] + '"><img alt="" src="' + t.img[0] + '"></span>' : '<span class="tprev"><i class="sw" style="background:linear-gradient(135deg,#2a2622 50%,#efe6d4 50%)"></i></span>'; };
  X.tasGorsel = p => { if (!E.p) return null; const t = tasOn(); return t && t.img ? t.img[p === 1 ? 1 : 0] : null; };   // kayıt yüklenmeden (açılıştaki küçük resimler) oyunun kendi taşı
  // Seramik takım seçiliyse taşın SVG'si (gölge + görsel), değilse null: oyun kendi taşını çizer. r: taşın yarıçapı, cls: oyunun taş sınıfları.
  X.tas = (p, r, cls) => { const src = X.tasGorsel(p); if (!src) return null; const d = (r * 2.3).toFixed(1), h = (r * 1.15).toFixed(1);
    return '<g class="pc mek-tas ' + (cls || '') + '"><ellipse cx="0" cy="' + (r * 0.22).toFixed(1) + '" rx="' + (r * 1.02).toFixed(1) + '" ry="' + (r * 0.9).toFixed(1) + '" fill="rgba(0,0,0,.32)"/><image href="' + src + '" x="-' + h + '" y="-' + h + '" width="' + d + '" height="' + d + '"/></g>'; };
  const useBtn = (on, act, val, price, own) => on ? '<button class="btn sm" type="button" disabled>' + tx('Kullanılıyor') + '</button>'
    : own ? '<button class="btn sm pri" data-act="' + act + '" data-val="' + val + '" type="button">' + tx('Kullan') + '</button>'
      : '<button class="btn sm" data-act="' + act + '" data-val="' + val + '" type="button">' + tx('Al') + ' <span class="cost"><i class="inci"></i> ' + E.ip(price) + '</span></button>';
  function tasRaf(own) {
    const T = tasRec(), ids = Object.keys(TAS).filter(id => !own || tasOwns(id));
    return '<div class="fld"><span>' + tx('Taşlar') + ' <small class="cnt">' + ids.filter(tasOwns).length + ' / ' + Object.keys(TAS).length + '</small></span><div class="shop grid">'
      + ids.map(id => '<div class="it">' + tasPrev(id) + '<div class="tx"><b>' + esc(TAS[id].name) + '</b><small>' + esc(TAS[id].desc) + '</small></div>' + useBtn(T.on === id, 'mek-tas', id, TAS[id].price, tasOwns(id)) + '</div>').join('') + '</div></div>';
  }
  const refresh = () => { const k = Kit.dlg && Kit.dlg.kind; if (S && S.G) S.render(); if (k === 'sahip' && S.showOwned) S.showOwned(); else if (k === 'carsi') S.showShop(); };
  Kit.on('mek-tas', b => {
    const id = b.dataset.val, T = tasRec(), t = TAS[id]; if (!t) return;
    if (!tasOwns(id)) { if (!S.pay(t.price)) return; T.own.push(id); olc('urun_al', { tur: 'tas', id, inci: t.price }); Kit.sfx('bonus'); }
    T.on = id; E.save(); Kit.sfx('take'); refresh();
  });

  // ---------- Eğitim (kullanıcı kuralı: her oyun eğitimle başlar) ----------
  function dersAc(i) {
    const d = D[i]; if (!d) { dersSon(); return; }
    Kit.gen++; Kit.closeDlg();
    const G = d.kur(); G.ders = i; G.dersOk = false; G.mode = 'ai'; G.k = 0; G.fee = 0; G.prize = 0; G.hist = G.hist || [];
    G.players.forEach(p => { p.name = tx(p.name); });
    S.G = G; if (GM._reset) GM._reset(G, S); S.say(''); S.render();
    rec().ders = i; E.save(); olc('ders_basla', { ders: i + 1 });
    Kit.openDlg('<p class="tstep">' + tx('Eğitim {0} / {1}', i + 1, D.length) + '</p><h2 id="dlgT">' + esc(d.ad) + '</h2><p>' + d.metin + '</p><div class="foot"><button class="btn" data-act="mek-ders-bitti" type="button">' + tx('Eğitimi geç') + '</button>'
      + (d.bilgi ? '<button class="btn pri" data-act="mek-ders-oku" type="button" data-focus>' + tx('Anladım') + '</button>' : '<button class="btn pri" data-act="kapat" type="button" data-focus>' + tx('Başla') + '</button>') + '</div>', 'ders');
  }
  function dersTamam(G) {
    const i = G.ders, last = i >= D.length - 1; if (S.G !== G) return;
    rec().ders = i + 1; E.save(); Kit.sfx('good'); olc('ders_bitti', { ders: i + 1 });
    Kit.openDlg('<p class="tstep">' + tx('Eğitim {0} / {1}', i + 1, D.length) + '</p><h2 id="dlgT">' + (D[i].bilgi ? esc(D[i].ad) : tx('Doğru!')) + '</h2><p>' + D[i].sonuc + '</p><div class="foot">'
      + (last ? '<button class="btn pri" data-act="mek-ders-bitti" type="button" data-focus>' + tx('Alıştırmaya başla') + '</button>'
        : '<button class="btn" data-act="mek-ders-bitti" type="button">' + tx('Eğitimi geç') + '</button><button class="btn pri" data-act="mek-ders" data-val="' + (i + 1) + '" type="button" data-focus>' + tx('Sonraki') + '</button>') + '</div>', 'ders', { sticky: true });
  }
  function dersSon() {
    olc(rec().ders >= D.length ? 'egitim_tamam' : 'egitim_gecildi', { ders: rec().ders | 0 }); rec().okul = 1; E.save();
    Kit.closeDlg(); S.opts.train = true; S.startGame();
  }
  // Oyun, insan hamlesi bitince çağırır. Eğitimdeyse hamleyi denetler ve true döndürür (oyun S.moved() çağırmaz; rakip oynamaz).
  X.hamle = function (G) {
    if (!G || G.ders == null) return false;
    const L = D[G.ders];
    if (!L.ok || L.ok(G)) { G.dersOk = true; S.say(''); S.render(); Kit.later(() => { if (S.G === G) dersTamam(G); }, 700); return true; }
    Kit.sfx('bad'); const why = L.yanlis || tx('Tekrar dene.'); G.dersOk = true; S.say('', why); S.render();
    const i = G.ders; Kit.later(() => { if (S.G === G) { dersAc(i); Kit.closeDlg(); S.say('', why); } }, 1300);
    return true;
  };
  X.dersMi = G => !!G && G.ders != null;
  Kit.on('mek-ders', b => dersAc(+b.dataset.val));
  Kit.on('mek-ders-oku', () => { if (S.G && S.G.ders != null) { S.G.dersOk = true; dersTamam(S.G); } });
  Kit.on('mek-ders-bitti', dersSon);

  function newTop() {
    return '<div class="shop gun"><div class="it"><div class="tx"><b>' + tx('Günlük görevler') + '</b><small>' + tx('Her gün üç görev; ödülleri açılır.') + '</small></div><button class="btn sm" data-act="ek-gorev" type="button">' + tx('Aç') + '</button></div>'
      + '<div class="it"><div class="tx"><b>' + tx('Eğitim') + '</b><small>' + tx('Kuralları adım adım, elinle oynayarak öğren.') + '</small></div><button class="btn sm" data-act="mek-ders" data-val="0" type="button">' + tx('Başla') + '</button></div></div>';
  }

  // ---------- Bağla: oyunun GAME nesnesini ortak özelliklerle sarar ----------
  X.bagla = function (G0, o) {
    o = o || {}; GM = G0; D = o.dersler || [];
    TAS.std = Object.assign({ name: tx('Klasik'), desc: tx('Oyunun kendi taşları.'), price: 0 }, o.tasStd || {});
    SR.forEach((s, i) => { TAS['sr0' + (i + 1)] = { name: tx('Seramik') + ' · ' + tx(s[2]), desc: tx('El sırlı seramik taşlar, metal halkalı.'), price: 60, img: ['game/img/seramik/' + s[0] + '.webp', 'game/img/seramik/' + s[1] + '.webp'] }; });
    const SERA = Object.keys(TAS).filter(id => TAS[id].img);
    const TASP = [{ id: 'tas_seramik', name: tx('✦ Seramik taşlar'), desc: tx('Altı takım el sırlı seramik taş. Tek seferlik.'), price: '₺49,99', give: { tas: SERA }, owned: () => SERA.every(tasOwns) }];
    const CORE = E.cfg.products;
    const g = G0, orig = {};
    ['mount', 'settle', 'render', 'status', 'actions', 'act', 'aiTurn', 'reset', 'timeout', 'back'].forEach(k => { orig[k] = g[k]; });
    g._reset = orig.reset;
    Object.assign(g, {
      api: 2, aile: 'masa', noDice: true,
      yetenek: Object.assign({ zar: false, pul: false, tas: true, istaka: false, cevrimici: !!g.netMove, takim: false, bulmaca: !!g.puzzle, saat: true }, g.yetenek || {}),
      eco: Object.assign({}, g.eco || {}, { products: CORE.slice(0, 2).concat(Kit.ek ? Kit.ek.urunler() : [], TASP, CORE.slice(2)) }),
      ek: Object.assign({ ad: g.name, seviye: 4, gorevler: o.gorevler || [] }, g.ek || {}),
      shopCats: [['one', 'Öne çıkan'], ['tahta', 'Tahtalar'], ['tas', 'Taşlar'], ['inci', 'İnci ve üyelik']],
      shopCat: cat => cat === 'one' ? tasRaf() : cat === 'tas' ? tasRaf() : cat === 'inci' ? (S.bedavaInci ? S.bedavaInci() : '') + (Kit.ek ? Kit.ek.raf() : '') : '',
      sahip: () => {
        const ids = Object.keys(E.sets).filter(id => E.owns(id));
        return '<div class="fld"><span>' + tx('Tahtalar') + ' <small class="cnt">' + ids.length + ' / ' + Object.keys(E.sets).length + '</small></span><div class="shop">'
          + ids.map(id => '<div class="it">' + (g.setPreview ? g.setPreview(id) : '<i class="sw" style="background:' + ((E.sets[id].vars || {})[E.sets[id].swatch || Object.keys(E.sets[id].vars || { a: 0 })[0]] || 'var(--accent)') + '"></i>') + '<div class="tx"><b>' + esc(E.sets[id].name) + '</b></div>'
            + (E.p.set === id ? '<button class="btn sm" type="button" disabled>' + tx('Kullanılıyor') + '</button>' : '<button class="btn sm pri" data-act="set" data-val="' + id + '" type="button">' + tx('Kullan') + '</button>') + '</div>').join('') + '</div></div>' + tasRaf(true);
      },
      hediyeler: () => { const L = []; Object.keys(E.sets).forEach(id => { if (E.sets[id].price > 0) L.push({ k: 'set', id, g: tx('Tahtalar'), name: E.sets[id].name, price: E.sets[id].price }); });
        Object.keys(TAS).forEach(id => { if (TAS[id].price > 0) L.push({ k: 'pul', id, g: tx('Taşlar'), name: TAS[id].name, price: TAS[id].price, prev: tasPrev(id) }); }); return L; },
      hediyeSahip: (k, id) => (k === 'set' ? E.owns(id) : tasOwns(id)),
      hediyeVer: (k, id) => { if (k === 'set') { if (E.p.sets.indexOf(id) < 0) E.p.sets.push(id); } else { const T = tasRec(); if (T.own.indexOf(id) < 0) T.own.push(id); } E.save(); },
      profileExtra: () => (Kit.ek ? Kit.ek.profil() : ''),
      newTop: g.newTop || newTop,
      lessons: () => { if (D.length && !rec().okul) dersAc(Math.min(D.length - 1, rec().ders || 0)); },
      mount(shell) {
        S = shell; tasRec();
        const r = orig.mount.apply(this, arguments);
        const grant0 = E.grant; E.grant = function (p) { grant0.apply(this, arguments); if (p && p.give && p.give.tas) { const T = tasRec(); p.give.tas.forEach(id => { if (T.own.indexOf(id) < 0) T.own.push(id); }); E.save(); if (S.G) S.render(); } };
        if (Kit.ek) Kit.ek.baglan();
        return r;
      },
      reset(G) { if (G && G.ders != null && S && S.G !== G) G.ders = null; return orig.reset ? orig.reset.apply(this, arguments) : undefined; },
      settle(G, res) { const r = orig.settle ? orig.settle.apply(this, arguments) : undefined; if (G.k && G.mode === 'ai' && Kit.ek) Kit.ek.mac(res.winner === 0); return r; },
      render(G) { if (window.MasaDuzen) MasaDuzen.seviye(G); return orig.render.apply(this, arguments); },
      status(G) { if (G.ders != null) return G.dersOk ? '' : (D[G.ders].gorev || tx('Tahtayı incele.')); return orig.status.apply(this, arguments); },
      actions(G, sh) {
        if (G.ders != null) return [{ id: 'mek-ders-gec', label: tx('Eğitimi geç') }];
        const a = orig.actions ? orig.actions.apply(this, arguments) : [];
        if (D.length && G.mode === 'ai' && (!G.k || G.k === 1)) a.push({ id: 'mek-egitim', label: tx('Eğitim'), icon: 'learn' });
        return a;
      },
      act(id, G) { if (id === 'mek-ders-gec') { dersSon(); return; } if (id === 'mek-egitim') { dersAc(0); return; } return orig.act.apply(this, arguments); },
      aiTurn(G, done) { if (G.ders != null) { done({}); return; } return orig.aiTurn.apply(this, arguments); },
      timeout(G) { if (G.ders != null) return ''; return orig.timeout ? orig.timeout.apply(this, arguments) : ''; }
    });
    return g;
  };
})();
