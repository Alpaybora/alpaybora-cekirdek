// Dönem vitrini motoru sınaması (tarayıcısız, vm ile): masa zemini (zem) desteği ve Yılbaşı dönemi (17 Aralık 2026).
// Tarayıcılı tam sınama araclar/donem-sinama.py'dedir; bu dosya motorun veri ve kural katmanını her npm test'te denetler.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const KOK = path.join(__dirname, '..', '..');
const MOTOR = fs.readFileSync(path.join(KOK, 'aileler/tavla/gorunum/dosyalar/donem.js'), 'utf8');
const VERI = fs.readFileSync(path.join(KOK, 'aileler/tavla/varlik/dosyalar/game/donem.js'), 'utf8');
let kotu = 0; const bak = (k, m) => { console.log((k ? 'tamam  ' : 'HATA   ') + m); if (!k) kotu++; };

const gun = (d, n) => { const x = new Date(d.getTime() + n * 864e5); return x.toISOString().slice(0, 10); };
const BUGUN = new Date('2026-12-20T12:00:00Z');

// Motoru, verilen veri ve kayıtla bir sanal sayfada çalıştırır; game.js'in ZEM birleştirmesini ve bagla()'yı da yapar.
function calistir({ veri, kayit = {}, dev = false, takma = false, simdi = BUGUN, zemMevcut = {} }) {
  const stil = [], kuyruk = [];
  const ZEM = Object.assign({ ceviz: { name: 'Ceviz masa', price: 0, a: '#5a3a24', b: '#1e120a', bg: 'x' } }, zemMevcut);
  const soz = [], eco = { p: Object.assign({ inci: 0, sets: [], set: 'lig', rec: { aks: {} } }, kayit), owns: id => false, ip: n => n, kayitN: 0, save: () => { eco.kayitN++; } };
  const ctx = {
    window: {}, console, Date, setTimeout: f => kuyruk.push(f), I18N: { lang: 'tr' },
    document: { readyState: 'complete', head: { appendChild: e => stil.push(e.textContent) }, createElement: () => ({}) },
    Kit: { cfg: { DEV_TOOLS: dev, HEDIYE_TAKMA: takma }, toast: m => soz.push(m), now: () => simdi.getTime(), dayStr: d => d.toISOString().slice(0, 10), store: { get: () => kayit }, eco }
  };
  ctx.window = ctx; vm.createContext(ctx);
  ctx.GBV = ctx.window.GBV = { SETS: {}, PUL: {}, ZAR: {}, AV: {}, vars: o => ({ '--frame': o.frame }) };
  if (typeof veri === 'string') vm.runInContext(veri, ctx); else ctx.window.GB_DONEM = veri;
  vm.runInContext(MOTOR, ctx);
  Object.assign(ZEM, ctx.GBV.ZEM || {});                 // oyunun game.js'indeki satır
  ctx.window.GAME = ctx.GAME = { sets: {}, aks: { zem: ZEM, pul: {}, zar: {}, av: {} }, shopCat: c => '<' + c + '>' };
  for (let i = 0; i < kuyruk.length && i < 40; i++) kuyruk[i]();   // game.js yüklendikten sonra: bagla (mevcut, raf sarma), hediye ve bildirimi (sonradan kuyruğa girenler de)
  return { ctx, ZEM, stil, eco, soz };
}

// 1. Gerçek veri: taslak Yılbaşı mağaza yapısında görünmez, geliştirmede görünür.
let r = calistir({ veri: VERI });
const taslak = r.ctx.window.GB_DONEM.find(d => d.id === 'yilbasi2026').taslak, yuklu = Object.keys(r.ZEM).some(k => k.indexOf('dn_yilbasi2026') === 0);
bak(taslak ? !yuklu : yuklu, 'gerçek veri, mağaza yapısı: Yılbaşı ' + (taslak ? 'taslak, görünmüyor' : 'onaylı, 20 Aralık\'ta satışta'));
r = calistir({ veri: VERI, dev: true });
const Y = r.ZEM.dn_yilbasi2026_yilbasi, D = r.ZEM.dn_yilbasi2026_dagevi;
bak(Y && D, 'gerçek veri, geliştirme: iki Yılbaşı zemini ZEM kataloğunda');
bak(Y && /^⏳ Yılbaşı gecesi/.test(Y.name) && /tarihine kadar çarşıda/.test(Y.desc), 'açık dönem: ad ⏳ ile, açıklamada bitiş tarihi');
bak(Y && Y.price === 80 && Y.tier === 'donem' && Y.a && Y.b, 'zemin: fiyat 80 inci, dönem sırası (paketlere ve öneri havuzlarına girmez), masa renkleri');
bak(Y && /^url\(game\/img\/zemin\/dn_yilbasi2026_yilbasi\.webp\) center\/cover no-repeat,/.test(Y.bg) && /radial-gradient\(120% 90%/.test(Y.bg), 'zemin: görsel katmanı üstte, kodla çizilen yedek altta');
bak(D && D.fx.join() === 'kar,mum' && Y.fx.join() === 'kar,parilti', 'zemin: canlı katmanlar (kar + parıltı / mum)');
bak(r.stil.join('').indexOf('.zfx.kar') >= 0 && /@keyframes dnKar\{/.test(r.stil.join('')), 'kar katmanının CSS\'i motorla geliyor');
bak(r.ctx.Kit.donem.liste().filter(x => x.tur === 'zem').length === 2, 'Kit.donem.liste(): iki zem öğesi');

// 2. Sınama verisi: açık, biten (sahip / değil), başlamamış.
const sv = (bas, bit, ek) => [Object.assign({ id: 'snm', ad: { tr: 'Sınama' }, bas, bit, zem: { z1: { ad: { tr: 'Sınama zemini' }, a: '#111', b: '#000', fx: ['kar'], fiyat: 70 } } }, ek || {})];
r = calistir({ veri: sv(gun(BUGUN, -1), gun(BUGUN, 5)) });
bak(r.ZEM.dn_snm_z1 && r.ZEM.dn_snm_z1.price === 70 && !/url\(/.test(r.ZEM.dn_snm_z1.bg), 'açık dönem, görselsiz: yalnız yedek degrade');
r.ctx.Kit.eco.p.rec.aks.zem = { own: ['ceviz'], on: 'ceviz' };
const raf = r.ctx.GAME.shopCat('one');
bak(/dn-raf/.test(raf) && raf.indexOf('data-val="zem:dn_snm_z1"') >= 0 && /class="dn-zem"/.test(raf) && /<one>$/.test(raf), 'Öne çıkan: dönem rafı, zemin önizlemesi ve Al düğmesi (aks zem:…)');
bak(r.ctx.GAME.shopCat('zemin') === '<zemin>', 'öteki sekmelerde dönem rafı yok');

r = calistir({ veri: sv(gun(BUGUN, -20), gun(BUGUN, -1)) });
bak(!r.ZEM.dn_snm_z1, 'bitti, sahip değil: zemin yüklenmedi');
r = calistir({ veri: sv(gun(BUGUN, -20), gun(BUGUN, -1)), kayit: { rec: { aks: { zem: { own: ['ceviz', 'dn_snm_z1'], on: 'dn_snm_z1' } } } } });
bak(r.ZEM.dn_snm_z1 && !/^⏳/.test(r.ZEM.dn_snm_z1.name) && /sende kalır/.test(r.ZEM.dn_snm_z1.desc), 'bitti, sahip: zemin yüklü, "sende kalır", ⏳ yok');
bak(r.ctx.Kit.donem.liste().every(x => !x.satista), 'bitti: hiçbir öğe satışta değil');
r = calistir({ veri: sv(gun(BUGUN, 2), gun(BUGUN, 9)) });
bak(!r.ZEM.dn_snm_z1, 'başlamamış: yüklenmedi');
r = calistir({ veri: sv(gun(BUGUN, -1), gun(BUGUN, 5), { taslak: true }) });
bak(!r.ZEM.dn_snm_z1, 'taslak, mağaza yapısı: yüklenmedi');

// 3. mevcut.zem: çarşıdaki zemini döneme bağlar.
const mv = (bas, bit) => [{ id: 'mv', ad: { tr: 'M' }, bas, bit, mevcut: { zem: ['kar1'] } }];
const kar1 = () => ({ kar1: { name: 'Kar', price: 80, a: '#fff', b: '#000', bg: 'y' } });
r = calistir({ veri: mv(gun(BUGUN, -1), gun(BUGUN, 3)), zemMevcut: kar1() });
bak(/^⏳ Kar/.test(r.ZEM.kar1.name) && r.ctx.Kit.donem.liste().some(x => x.id === 'kar1' && x.satista), 'mevcut.zem açık: ⏳ ile dönem rafında');
r = calistir({ veri: mv(gun(BUGUN, -9), gun(BUGUN, -1)), zemMevcut: kar1() });
bak(r.ZEM.kar1.pk === 'donem' && r.ZEM.kar1.satista === false, 'mevcut.zem bitti, sahip değil: tek tek satıştan kalktı (pk)');
r = calistir({ veri: mv(gun(BUGUN, -9), gun(BUGUN, -1)), zemMevcut: kar1(), kayit: { rec: { aks: { zem: { own: ['kar1'], on: 'kar1' } } } } });
bak(!r.ZEM.kar1.pk && /sende kalır/.test(r.ZEM.kar1.desc), 'mevcut.zem bitti, sahip: elinde, "sende kalır"');

// 5. Görselli dönem takımı ve dönem hediyesi (20 Aralık 2026): süreli verilir, takılır; süre bitince geri alınır, önceki seçim döner.
const hv = (bas, bit) => [{ id: 'h', ad: { tr: 'H' }, bas, bit, hediye: { gun: 7, oge: { tahta: 't', pul: 'p', zar: 'z', zem: 'm' }, mesaj: { tr: 'verildi' }, bitti: { tr: 'bitti' } },
  tahta: { t: { ad: { tr: 'T' }, img: 'game/img/tahta/x.webp', kucuk: 'game/img/tahta/x_k.webp', frame: '#000', field: '#111', a: '#fff', b: '#222' } },
  pul: { p: { ad: { tr: 'P' }, img: ['a.webp', 'b.webp'], c: [[], []] } }, zar: { z: { ad: { tr: 'Z' }, img: 'game/img/zar/x_', c: [] } }, zem: { m: { ad: { tr: 'M' }, a: '#111', b: '#222' } } }];
const hk = () => ({ sets: ['lig'], set: 'lig', rec: { okul: 1, aks: { pul: { own: ['p0'], on: 'p0' }, zar: { own: ['z0'], on: 'z0' }, zem: { own: ['ceviz'], on: 'ceviz' } } } });
r = calistir({ veri: hv(gun(BUGUN, -2), gun(BUGUN, 18)), kayit: hk() });
let P = r.eco.p, A = P.rec.aks;
bak(r.ctx.GBV.SETS.dn_h_t.img === 'game/img/tahta/x.webp' && r.ctx.GBV.SETS.dn_h_t.tier === 'foto' && r.ctx.GBV.SETS.dn_h_t.thumb === 'game/img/tahta/x_k.webp' && r.ctx.GBV.SETS.dn_h_t.price === 250, 'görselli dönem tahtası: img, küçük görsel, foto katmanı, 250 inci');
bak(Array.isArray(r.ctx.GBV.PUL.dn_h_p.img) && r.ctx.GBV.ZAR.dn_h_z.img === 'game/img/zar/x_', 'görselli dönem pulu ve zarı: img alanı');
bak(P.set === 'dn_h_t' && A.pul.on === 'dn_h_p' && A.zar.on === 'dn_h_z' && A.zem.on === 'dn_h_m', 'hediye: tahta, pul, zar, zemin takıldı');
bak(P.sets.indexOf('dn_h_t') >= 0 && A.pul.own.indexOf('dn_h_p') >= 0 && A.zem.own.indexOf('dn_h_m') >= 0, 'hediye: öğeler oyuncunun elinde');
bak(P.rec.dnH.h.once.tahta === 'lig' && P.rec.dnH.h.once.pul === 'p0' && Object.keys(P.rec.dnH.h.ver).length === 4, 'hediye: önceki seçim ve verilenler kayıtta');
bak(r.soz.length === 1 && r.soz[0] === 'verildi' && P.rec.dnH.h.gor === 1, 'hediye: bildirim bir kez verildi ve görüldü diye işaretlendi');
r = calistir({ veri: hv(gun(BUGUN, -2), gun(BUGUN, 18)), kayit: P, simdi: new Date(BUGUN.getTime() + 3 * 864e5) }); P = r.eco.p; A = P.rec.aks;
bak(P.set === 'dn_h_t' && A.pul.on === 'dn_h_p' && !r.soz.length && !r.eco.kayitN, '3. gün: takım duruyor, yeniden verilmedi, bildirim yok');
{ const y = hk(); let q = calistir({ veri: hv(gun(BUGUN, -2), gun(BUGUN, 18)), kayit: y }); delete q.eco.p.rec.dnH.h.gor;   // bildirim görülmeden oyun kapandı
  q = calistir({ veri: hv(gun(BUGUN, -2), gun(BUGUN, 18)), kayit: q.eco.p, simdi: new Date(BUGUN.getTime() + 864e5) });
  bak(q.soz.length === 1 && q.soz[0] === 'verildi', 'bildirim görülmediyse sonraki açılışta yeniden gösterilir'); }
{ const v = hv(gun(BUGUN, -2), gun(BUGUN, 18)); let q = calistir({ veri: v, kayit: hk(), takma: true }), p = q.eco.p;
  bak(p.set === 'lig' && p.rec.aks.zem.on === 'ceviz' && p.sets.indexOf('dn_h_t') >= 0 && p.rec.aks.zem.own.indexOf('dn_h_m') >= 0, 'HEDIYE_TAKMA: hediye verilir, oyunun kendi sahnesi takılı kalır');
  q = calistir({ veri: v, kayit: hk() }); q = calistir({ veri: v, kayit: q.eco.p, takma: true }); p = q.eco.p;
  bak(p.set === 'lig' && p.rec.aks.zem.on === 'ceviz' && p.rec.aks.zem.own.indexOf('dn_h_m') >= 0, 'HEDIYE_TAKMA: önce takılmış hediye çıkarılır, oyuncuda kalır');
  p.rec.aks.zem.on = 'dn_h_m'; q = calistir({ veri: v, kayit: p, takma: true });
  bak(q.eco.p.rec.aks.zem.on === 'dn_h_m', 'HEDIYE_TAKMA: oyuncunun sonradan taktığı hediye çıkarılmaz');
  q = calistir({ veri: v, kayit: q.eco.p, takma: true, simdi: new Date(BUGUN.getTime() + 8 * 864e5) });
  bak(q.eco.p.rec.aks.zem.on === 'ceviz' && q.eco.p.sets.indexOf('dn_h_t') < 0, 'HEDIYE_TAKMA: süre bitince hediye geri alınır, önceki sahne döner'); }
P.set = 'lig';   // oyuncu tahtayı kendi değiştirdi
r = calistir({ veri: hv(gun(BUGUN, -2), gun(BUGUN, 18)), kayit: P, simdi: new Date(BUGUN.getTime() + 7 * 864e5 + 1000) }); P = r.eco.p; A = P.rec.aks;
bak(P.sets.indexOf('dn_h_t') < 0 && A.pul.own.indexOf('dn_h_p') < 0 && A.zar.own.indexOf('dn_h_z') < 0 && A.zem.own.indexOf('dn_h_m') < 0, '7 gün doldu: hediye öğeleri geri alındı');
bak(P.set === 'lig' && A.pul.on === 'p0' && A.zar.on === 'z0' && A.zem.on === 'ceviz' && P.rec.dnH.h.son === 1 && r.soz[0] === 'bitti', '7 gün doldu: önceki seçim geri geldi, bildirim verildi');
r = calistir({ veri: hv(gun(BUGUN, -2), gun(BUGUN, 18)), kayit: P, simdi: new Date(BUGUN.getTime() + 9 * 864e5) }); P = r.eco.p;
bak(P.sets.indexOf('dn_h_t') < 0 && !r.soz.length, 'süre bittikten sonra: yeniden verilmez');
const hk2 = hk(); hk2.sets.push('dn_h_t');   // tahtayı önceden satın almış oyuncu
r = calistir({ veri: hv(gun(BUGUN, -2), gun(BUGUN, 18)), kayit: hk2 }); P = r.eco.p;
r = calistir({ veri: hv(gun(BUGUN, -2), gun(BUGUN, 18)), kayit: P, simdi: new Date(BUGUN.getTime() + 8 * 864e5) }); P = r.eco.p;
bak(P.sets.indexOf('dn_h_t') >= 0 && P.set === 'dn_h_t' && P.rec.aks.pul.own.indexOf('dn_h_p') < 0, 'satın alınmış tahta süre bitince de oyuncuda ve takılı kalır; hediye pul geri alınır');
r = calistir({ veri: hv(gun(BUGUN, 1), gun(BUGUN, 18)), kayit: hk() });
bak(r.eco.p.set === 'lig' && !(r.eco.p.rec.dnH && r.eco.p.rec.dnH.h), 'başlamamış dönem: hediye verilmez');
{ const y = hk(); delete y.rec.okul; const q = calistir({ veri: hv(gun(BUGUN, -2), gun(BUGUN, 18)), kayit: y });
  bak(q.eco.p.set === 'dn_h_t' && !q.soz.length && !q.eco.p.rec.dnH.h.gor, 'eğitimi bitirmemiş oyuncu: takım takılır, bildirim eğitim bitene kadar bekler'); }
r = calistir({ veri: hv(gun(BUGUN, -9), gun(BUGUN, -1)), kayit: hk() });
bak(r.eco.p.set === 'lig' && !(r.eco.p.rec.dnH && r.eco.p.rec.dnH.h), 'bitmiş dönem: hediye verilmez');
r = calistir({ veri: VERI, kayit: hk() }); P = r.eco.p;
bak(P.set === 'dn_yilbasi2026_takim' && P.rec.aks.pul.on === 'dn_yilbasi2026_takim' && P.rec.aks.zar.on === 'dn_yilbasi2026_takim' && P.rec.aks.zem.on === 'dn_yilbasi2026_yilbasi', 'gerçek veri: Yılbaşı takımı (tahta, pul, zar, Yılbaşı gecesi zemini) hediye olarak takıldı');
['game/img/tahta/yilbasi.webp', 'game/img/tahta/yilbasi_k.webp', 'game/img/pul/yilbasi_light.webp', 'game/img/pul/yilbasi_dark.webp', 'game/img/zemin/dn_yilbasi2026_yilbasi.webp'].concat([1, 2, 3, 4, 5, 6].map(n => 'game/img/zar/yilbasi_' + n + '.webp'))
  .forEach(f => bak(fs.existsSync(path.join(KOK, 'aileler/tavla/varlik/dosyalar', f)), 'görsel yerinde: ' + f));

// 4. Oyunlarda game.js satırı: zemin kataloğu GBV.ZEM'i alıyor mu (kurulu oyun klasörü verilirse).
const oyun = process.argv[2];
if (oyun) {
  const g = fs.readFileSync(path.join(oyun, 'oyun/game/game.js'), 'utf8');
  bak(/Object\.assign\(ZEM, GV\.ZEM \|\| \{\}\)/.test(g), path.basename(oyun) + ': game.js zemin kataloğunu dönemden alıyor');
}

if (kotu) { console.log(kotu + ' hata'); process.exit(1); }
console.log('donem-test: hepsi tamam');
