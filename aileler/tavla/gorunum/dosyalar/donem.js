'use strict';
// DÖNEM VİTRİNİ MOTORU · game/donem.js'teki dönemleri çarşıya koyar ve süresi bitince satıştan kaldırır.
// Yükleme yeri: game/vitrin.js ile game/donem.js'ten SONRA, game/game.js'ten ÖNCE (kur.py index.html'e kendisi yazar).
// Oyun koduna dokunmaz: öğeleri vitrin kataloğuna (window.GBV) ekler; game.js onları kendi tahta, pul, zar, avatar ve
// masa zemini listelerine alır (zemin için game.js'te `Object.assign(ZEM, GV.ZEM || {})` satırı gerekir, 17 Aralık 2026). Çarşının "Öne çıkan" sekmesinin başına dönem rafını koyar (GAME.shopCat / shopTop sarılır).
//
// Kurallar:
//  - Açık dönem (bas <= bugün <= bit): öğeler satılır, adın başında ⏳, açıklamada bitiş tarihi (gerçek tarih; sahte geri sayım yok).
//  - Biten ya da başlamamış dönem: öğe çarşıya girmez. Ama oyuncu öğeye sahipse ya da kullanıyorsa öğe yine yüklenir,
//    "satıştan kalktı, sende kalır" notuyla. Satın alınmış hiçbir şey kaybolmaz.
//  - Saat tek yönlüdür (Kit.now): saati geri alıp biten dönemi yeniden açmak işe yaramaz.
//  - taslak dönem yalnız DEV_TOOLS açık yapıda görünür.
//  - mevcut: { av: [...], pul: [...], zar: [...], zem: [...], tahta: [...] } — çarşıda zaten olan öğeleri döneme bağlar (kimlik değişmez).
//    Açıkken dönem rafında ve ⏳ ile; bitince tek tek satıştan kalkar (pk: yalnız pakette), sahibinde ve satılan paketlerde kalır.
//    Bunun için oyun GAME.aks'i (AKS kataloğu) verir.
(function () {
  const LISTE = window.GB_DONEM || [], GV = window.GBV;
  if (!GV || typeof Kit === 'undefined') return;
  const LANG = (typeof I18N !== 'undefined' && I18N.lang) || 'tr';
  const yaz = o => typeof o === 'string' ? o : (o && (o[LANG] || o.en || o.tr)) || '';
  const t = (s, ...a) => (typeof tx === 'function' ? tx(s, ...a) : s.replace(/\{(\d+)\}/g, (m, i) => a[i]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const DEV = !!(Kit.cfg && Kit.cfg.DEV_TOOLS);
  const bugun = () => Kit.dayStr(new Date(Kit.now()));
  const TUR = { tahta: 'SETS', pul: 'PUL', zar: 'ZAR', av: 'AV', zem: 'ZEM' };
  GV.ZEM = GV.ZEM || {};
  // Masa zemini (tahtanın arkası): görsel gelmeden kodla çizilen yedek; görsel gelince img onun üstüne serilir, yüklenemezse yedek görünür.
  const zemBg = o => (o.img ? 'url(' + o.img + ') center/cover no-repeat,' : '') + (o.bg ? o.bg + ',' : '') + 'radial-gradient(120% 90% at 50% 38%,' + o.a + ' 0%,' + o.b + ' 80%)';
  const kimlik = (d, k) => 'dn_' + d.id + '_' + k;

  // Oyuncunun sahip oldukları ve kullandıkları: kayıt yalnız okunur, hiçbir şey yazılmaz.
  const sahip = new Set();
  try {
    const p = Kit.store.get('ilerleme', null) || Kit.store.get('ilerleme-y', null) || {};
    (p.sets || []).forEach(id => sahip.add('tahta:' + id));
    if (p.set) sahip.add('tahta:' + p.set);
    const ak = (p.rec && p.rec.aks) || {};
    ['pul', 'zar', 'av', 'zem'].forEach(k => { if (!ak[k]) return; (ak[k].own || []).forEach(id => sahip.add(k + ':' + id)); if (ak[k].on) sahip.add(k + ':' + ak[k].on); });
  } catch (err) {}

  const durum = d => {
    if (d.taslak && !DEV) return 'kapali';
    if (d.taslak && DEV) return 'acik';                     // geliştirmede taslak önizlenir
    const g = bugun();
    return g < d.bas ? 'once' : g > d.bit ? 'bitti' : 'acik';
  };
  const tarih = s => { try { return new Date(s + 'T12:00:00').toLocaleDateString(LANG, { day: 'numeric', month: 'long' }); } catch (err) { return s; } };

  const yuklenen = [];   // { d, tur, id, satista }
  LISTE.forEach(d => {
    if (!d || !d.id) return;
    const dr = durum(d);
    Object.keys(TUR).forEach(tur => {
      const grup = d[tur] || {};
      Object.keys(grup).forEach(k => {
        const o = grup[k], id = kimlik(d, k), var_ = sahip.has(tur + ':' + id), satista = dr === 'acik';
        if (!satista && !var_) return;                       // satışta değil ve oyuncuda yok: hiç yüklenmez
        const not = satista ? t('Dönem tasarımı: {0} tarihine kadar çarşıda.', tarih(d.bit)) : t('Dönem tasarımı: satıştan kalktı, sende kalır.');
        const ad = (satista ? '⏳ ' : '') + yaz(o.ad || d.ad), acik = yaz(o.aciklama || d.aciklama);
        let it;
        if (tur === 'tahta') {
          it = { name: ad, desc: (acik ? acik + ' ' : '') + not, price: o.fiyat || 50, tier: 'dunya', pat: o.pat, patc: o.patc, swatch: '--frame',
            vars: GV.vars({ frame: o.frame, field: o.field, a: o.a, b: o.b, tbl: o.tbl || [o.frame, '#000000'], acc: o.acc || o.a, tx: o.tx, pf: o.pf, pc: o.pc }) };
        } else if (tur === 'av') {
          it = { name: ad, price: o.fiyat || 15, bg: o.bg, d: o.d };
        } else if (tur === 'zem') {
          it = { name: ad, desc: (acik ? acik + ' ' : '') + not, price: o.fiyat || 80, tier: 'donem', a: o.a, b: o.b, bg: zemBg(o) };
          if (o.fx) it.fx = o.fx;
        } else {
          it = { name: ad, price: o.fiyat || 30, c: o.c };
          if (acik || not) it.desc = (acik ? acik + ' ' : '') + not;
        }
        it.donem = d.id; it.satista = satista;
        GV[TUR[tur]][id] = it;
        yuklenen.push({ d, tur, id, satista });
      });
    });
  });

  // ---------- Çarşı rafı ----------
  const E = () => Kit.eco;
  const aksSahip = (tur, id) => { const p = E() && E().p; if (!p) return false; if (p.full) return true; const a = p.rec && p.rec.aks && p.rec.aks[tur]; return !!(a && a.own && a.own.indexOf(id) >= 0); };
  const aksKullan = (tur, id) => { const p = E() && E().p, a = p && p.rec && p.rec.aks && p.rec.aks[tur]; return !!(a && a.on === id); };
  const oge = (tur, id) => { const G = window.GAME; return tur === 'tahta' ? ((G && G.sets && G.sets[id]) || GV.SETS[id]) : ((G && G.aks && G.aks[tur] && G.aks[tur][id]) || GV[TUR[tur]][id]); };
  const onizle = (tur, id) => {
    const it = oge(tur, id);
    if (tur === 'zem') return '<i class="dn-prev"><em class="dn-zem" style="background:' + (it.img ? 'url(' + it.img + ') center/cover' : it.bg) + '"></em></i>';
    if (tur !== 'tahta' && it.img) return '<i class="dn-prev"><em style="background:' + (it.bg || '#1a1a22') + ' center/cover url(' + (Array.isArray(it.img) ? it.img[0] : it.img) + ')"></em></i>';
    if (tur === 'tahta') return window.GAME && GAME.setPreview ? GAME.setPreview(id) : '<i class="sw" style="background:' + it.vars['--frame'] + '"></i>';
    if (tur === 'pul') return '<i class="dn-prev">' + it.c.map(c => '<b style="background:' + c[0] + ';border-color:' + c[2] + '"></b>').join('') + '</i>';
    if (tur === 'zar') return '<i class="dn-prev"><u style="background:' + it.c[0] + ';border-color:' + it.c[1] + '"><s style="background:' + it.c[2] + '"></s><s style="background:' + it.c[2] + '"></s></u></i>';
    return '<i class="dn-prev"><em style="background:' + it.bg + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + it.d + '</svg></em></i>';
  };
  const dugme = (tur, id) => {
    const it = oge(tur, id), fiyat = '<span class="cost"><i class="inci"></i> ' + (E().ip ? E().ip(it.price) : it.price) + '</span>';
    if (tur === 'tahta') {
      const own = E().owns(id), on = E().p.set === id;
      return on ? '<button class="btn sm" type="button" disabled>' + t('Kullanılıyor') + '</button>'
        : '<button class="btn sm" data-act="set" data-val="' + id + '" type="button">' + (own ? t('Kullan') : t('Al') + fiyat) + '</button>';
    }
    const own = aksSahip(tur, id), on = aksKullan(tur, id);
    return on ? '<button class="btn sm" type="button" disabled>' + t('Kullanılıyor') + '</button>'
      : '<button class="btn sm" data-act="aks" data-val="' + tur + ':' + id + '" type="button">' + (own ? t('Kullan') : t('Al') + fiyat) + '</button>';
  };
  function raf() {
    if (!E() || !E().p) return '';
    const acik = LISTE.filter(d => d && durum(d) === 'acik');
    return acik.map(d => {
      const ogeler = yuklenen.filter(x => x.d === d && x.satista);
      if (!ogeler.length) return '';
      return '<div class="fld dn-raf"><span>⏳ ' + esc(yaz(d.ad)) + ' · ' + esc(t('{0} tarihine kadar', tarih(d.bit))) + (d.taslak ? ' · ' + esc(t('taslak')) : '') + '</span>'
        + (d.aciklama ? '<p class="note">' + esc(yaz(d.aciklama)) + '</p>' : '')
        + '<div class="shop">' + ogeler.map(x => '<div class="it">' + onizle(x.tur, x.id) + '<div class="tx"><b>' + esc(oge(x.tur, x.id).name) + '</b></div>' + dugme(x.tur, x.id) + '</div>').join('') + '</div></div>';
    }).join('');
  }

  function bagla() {
    const G = window.GAME;
    if (!G || G.__donem) return;
    G.__donem = true;
    // Çarşıda zaten olan öğeleri döneme bağla (mevcut).
    LISTE.forEach(d => {
      if (!d || !d.id || !d.mevcut) return;
      const dr = durum(d);
      if (dr === 'kapali' || dr === 'once') return;          // taslak ya da başlamamış: öğeler bugünkü gibi kalır
      Object.keys(d.mevcut).forEach(tur => (d.mevcut[tur] || []).forEach(id => {
        const it = oge(tur, id);
        if (!it || it.donem) return;
        it.donem = d.id;
        if (dr === 'acik') {
          if (it.name.indexOf('⏳') !== 0) it.name = '⏳ ' + it.name;
          it.desc = (it.desc ? it.desc + ' ' : '') + t('Dönem tasarımı: {0} tarihine kadar çarşıda.', tarih(d.bit));
          it.satista = true; yuklenen.push({ d, tur, id, satista: true, mevcut: true });
        } else {                                                 // bitti
          it.satista = false;
          if (!sahip.has(tur + ':' + id)) { it.pk = 'donem'; it.tier = 'donem'; }   // tek tek satılmaz, öneri havuzlarına girmez; paketler ve sahipler etkilenmez
          else it.desc = (it.desc ? it.desc + ' ' : '') + t('Dönem tasarımı: satıştan kalktı, sende kalır.');
        }
      }));
    });
    // Açık dönemin tahtaları çarşıda lig temasından (ve VIP salonundan) hemen sonra durur.
    const S = G.sets, yeni = new Set(yuklenen.filter(x => x.tur === 'tahta' && x.satista).map(x => x.id));
    if (S && yeni.size) {
      const kopya = Object.assign({}, S), keys = Object.keys(S), geri = keys.filter(k => !yeni.has(k)), cap = geri.indexOf('vip') >= 0 ? 'vip' : geri[0];
      keys.forEach(k => { delete S[k]; });
      geri.forEach(k => { S[k] = kopya[k]; if (k === cap) yeni.forEach(x => { if (kopya[x]) S[x] = kopya[x]; }); });
    }
    // Dönem rafı: kategorili çarşıda "Öne çıkan"ın başında, tek sayfalı çarşıda vitrinin başında.
    if (typeof G.shopCat === 'function') { const o = G.shopCat; G.shopCat = cat => (!cat || cat === 'one' ? raf() : '') + o(cat); }
    if (typeof G.shopTop === 'function') { const o = G.shopTop; G.shopTop = () => raf() + o(); } else G.shopTop = raf;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bagla); else setTimeout(bagla, 0);

  const st = document.createElement('style');
  st.textContent = '.dn-raf>span{color:var(--ui-acc,#f0cf6a)}'
    + '.dn-prev{display:inline-flex;gap:3px;align-items:center;justify-content:center;min-width:44px;height:34px;flex:none}'
    + '.dn-prev b{width:18px;height:18px;border-radius:50%;border:2px solid;box-shadow:0 1px 2px rgba(0,0,0,.4)}'
    + '.dn-prev u{position:relative;display:block;width:24px;height:24px;border-radius:5px;border:2px solid}'
    + '.dn-prev s{position:absolute;width:5px;height:5px;border-radius:50%}.dn-prev s:first-child{left:4px;top:4px}.dn-prev s+s{right:4px;bottom:4px}'
    + '.dn-prev em{display:block;width:32px;height:32px;border-radius:50%;overflow:hidden}.dn-prev svg{width:100%;height:100%}'
    + '.dn-prev em.dn-zem{width:44px;border-radius:6px}'
    // Kar yağışı: dönem zeminlerinin canlı katmanı (fx: ['kar']); iki kat, farklı hız. "Hareketi azalt" açıkken oyun katmanı hiç çizmez.
    + '.zfx.kar,.zfx.kar::after{inset:0;background-image:radial-gradient(2px 2px at 10% 12%,rgba(255,255,255,.85),transparent 70%),radial-gradient(1.5px 1.5px at 32% 40%,rgba(255,255,255,.7),transparent 70%),radial-gradient(2.5px 2.5px at 58% 22%,rgba(255,255,255,.8),transparent 70%),radial-gradient(1.5px 1.5px at 76% 64%,rgba(255,255,255,.65),transparent 70%),radial-gradient(2px 2px at 90% 88%,rgba(255,255,255,.75),transparent 70%);background-size:220px 220px;animation:dnKar 18s linear infinite}'
    + '.zfx.kar::after{content:"";position:absolute;background-size:150px 150px;opacity:.55;animation:dnKar2 27s linear infinite}'
    + '@keyframes dnKar{to{background-position:0 220px}}@keyframes dnKar2{to{background-position:0 150px}}';
  (document.head || document.documentElement).appendChild(st);

  Kit.donem = { liste: () => yuklenen.map(x => ({ donem: x.d.id, tur: x.tur, id: x.id, satista: x.satista })), durum: id => { const d = LISTE.find(x => x.id === id); return d ? durum(d) : null; }, raf };
})();
