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
function calistir({ veri, kayit = {}, dev = false, simdi = BUGUN, zemMevcut = {} }) {
  const stil = [], kuyruk = [];
  const ZEM = Object.assign({ ceviz: { name: 'Ceviz masa', price: 0, a: '#5a3a24', b: '#1e120a', bg: 'x' } }, zemMevcut);
  const eco = { p: Object.assign({ inci: 0, sets: [], set: 'lig', rec: { aks: {} } }, kayit), owns: id => false, ip: n => n };
  const ctx = {
    window: {}, console, Date, setTimeout: f => kuyruk.push(f), I18N: { lang: 'tr' },
    document: { readyState: 'complete', head: { appendChild: e => stil.push(e.textContent) }, createElement: () => ({}) },
    Kit: { cfg: { DEV_TOOLS: dev }, now: () => simdi.getTime(), dayStr: d => d.toISOString().slice(0, 10), store: { get: () => kayit }, eco }
  };
  ctx.window = ctx; vm.createContext(ctx);
  ctx.GBV = ctx.window.GBV = { SETS: {}, PUL: {}, ZAR: {}, AV: {}, vars: o => ({ '--frame': o.frame }) };
  if (typeof veri === 'string') vm.runInContext(veri, ctx); else ctx.window.GB_DONEM = veri;
  vm.runInContext(MOTOR, ctx);
  Object.assign(ZEM, ctx.GBV.ZEM || {});                 // oyunun game.js'indeki satır
  ctx.window.GAME = ctx.GAME = { sets: {}, aks: { zem: ZEM, pul: {}, zar: {}, av: {} }, shopCat: c => '<' + c + '>' };
  kuyruk.forEach(f => f());                              // game.js yüklendikten sonra: bagla (mevcut, raf sarma)
  return { ctx, ZEM, stil };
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

// 4. Oyunlarda game.js satırı: zemin kataloğu GBV.ZEM'i alıyor mu (kurulu oyun klasörü verilirse).
const oyun = process.argv[2];
if (oyun) {
  const g = fs.readFileSync(path.join(oyun, 'oyun/game/game.js'), 'utf8');
  bak(/Object\.assign\(ZEM, GV\.ZEM \|\| \{\}\)/.test(g), path.basename(oyun) + ': game.js zemin kataloğunu dönemden alıyor');
}

if (kotu) { console.log(kotu + ' hata'); process.exit(1); }
console.log('donem-test: hepsi tamam');
