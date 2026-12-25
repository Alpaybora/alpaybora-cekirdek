// Hafif görünüm sınaması (tarayıcısız, vm ile; 26 Aralık 2026): core.js'teki "Hafif görünüm" bölümü sahte cihazlarda çalıştırılır.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const CORE = fs.readFileSync(path.join(__dirname, '..', '..', 'cekirdek/kit/dosyalar/core.js'), 'utf8');
const bas = CORE.indexOf('// ---------- Hafif görünüm'), KOD = CORE.slice(bas, CORE.indexOf('// ----------', bas + 10));
let kotu = 0; const bak = (k, m) => { console.log((k ? 'tamam  ' : 'HATA   ') + m); if (!k) kotu++; };
function cihaz({ ua = 'Mozilla/5.0 (Linux; Android 14)', bellek = 8, ayar = {}, kayit = {} } = {}) {
  let saat = 0, kareler = [], olay = 0, sinif = new Set(), kural = null;
  const ctx = {
    console, navigator: { userAgent: ua, deviceMemory: bellek }, performance: { now: () => saat }, tx: s => s, Event: class {}, setInterval() {}, clearInterval() {},
    setTimeout: (f, ms) => { if (ms === 0) f(); }, requestAnimationFrame: f => kareler.push(f), cancelAnimationFrame: () => { kareler = []; kareler.push = () => 0; },
    window: { addEventListener() {}, dispatchEvent: () => olay++, matchMedia: null },
    document: { hidden: false, readyState: 'complete', documentElement: { classList: { add: c => sinif.add(c) } }, head: { appendChild() {} }, createElement: () => ({}), getElementById: () => null, querySelector: () => null, addEventListener() {},
      get styleSheets() { return kural ? [{ cssRules: kural }] : []; } },
    Kit: { cfg: {}, settings: Object.assign({}, ayar), store: { get: (k, d) => (k in kayit ? kayit[k] : d), set: (k, v) => (kayit[k] = v), del: k => delete kayit[k] }, saveSettings() {}, seg: (a, b, c, d) => d }
  };
  ctx.kur = k => (kural = k); vm.createContext(ctx); vm.runInContext(KOD, ctx);
  return { G: ctx.Kit.goruntu, kayit, sinif, olay: () => olay, ctx, oyna: (ms, n) => { for (let i = 0; i < n; i++) { saat += ms; const L = kareler.splice(0); L.forEach(f => f(saat)); } } };
}
let c = cihaz(); bak(!c.G.hafif() && !c.sinif.has('hafif'), 'yeni telefon yüksek görünümde başlar');
c.oyna(16.7, 5000); bak(!c.G.hafif(), 'akıcı oyunda (60 kare) hafife geçmez');
c = cihaz(); c.oyna(33.4, 3000); bak(!c.G.hafif(), 'pil tasarrufunda (30 kare) hafife geçmez');
c = cihaz(); c.oyna(80, 60); bak(!c.G.hafif(), 'tek yavaş pencerede geçmez'); c.oyna(16.7, 400); c.oyna(80, 60); bak(!c.G.hafif(), 'araya akıcı pencere girince sayaç sıfırlanır');
c = cihaz(); c.oyna(80, 120); bak(c.G.hafif() && c.kayit.agir === 1 && c.olay() === 1 && c.sinif.has('hafif'), 'iki yavaş pencere üst üste: hafife geçer, kaydedilir, oyuna haber verilir');
c = cihaz({ kayit: { agir: 1 } }); bak(c.G.hafif() && c.G.acilisBekler, 'sonraki açılışta baştan hafif');
bak(c.G.sec('oto') && !c.G.hafif() && !('agir' in c.kayit), 'Otomatik yeniden seçilince cihaz yeniden ölçülür');
bak(cihaz({ bellek: 2 }).G.hafif(), '2 GB bellekli telefon baştan hafif'); bak(!cihaz({ bellek: 4 }).G.hafif(), '4 GB bellekli telefon ölçülür');
bak(cihaz({ ua: 'Mozilla/5.0 (Linux; Android 7.0; SM-G920F)' }).G.hafif(), 'Android 7 baştan hafif'); bak(!cihaz({ ua: 'Mozilla/5.0 (Linux; Android 10; K)' }).G.hafif(), 'Android 10 ölçülür');
bak(cihaz({ ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_5 like Mac OS X)', bellek: 0 }).G.hafif(), 'iOS 13 baştan hafif'); bak(!cihaz({ ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X)', bellek: undefined }).G.hafif(), 'iOS 17 ölçülür');
c = cihaz({ bellek: 1, ayar: { goruntu: 'yuksek' } }); bak(!c.G.hafif(), 'oyuncu Yüksek seçtiyse eski telefonda da yüksek'); c.oyna(80, 200); bak(!c.G.hafif(), 'Yüksek seçiliyken kendiliğinden geçmez');
bak(cihaz({ ayar: { goruntu: 'hafif' } }).G.hafif(), 'oyuncu Hafif seçtiyse yeni telefonda da hafif');
bak(c.G.yavasAcilis([16, 5000, 16]) && !c.G.yavasAcilis([16, 1500, 900, 16]) && !c.G.yavasAcilis([]), 'açılış ölçüsü: 4,5 sn üstü donma yavaş sayılır');
// süzgeçler
c = cihaz({ ayar: { goruntu: 'hafif' } });
const kural = (f, b) => ({ cssText: 'x', style: { filter: f, setProperty(k, v) { this[k] = v; }, getPropertyPriority: () => '', getPropertyValue: k => (k === 'backdrop-filter' ? b : ''), removeProperty(k) { b = ''; this.silindi = k; } } });
const k1 = kural('drop-shadow(0 2px 3px rgba(0,0,0,.4)) grayscale(1)', ''), k2 = kural('blur(4px)', 'blur(8px)'), k3 = kural('brightness(1.2)', '');
vm.runInContext('0', c.ctx); c.ctx.kur([k1, k2, k3]); vm.runInContext(KOD, c.ctx);
bak(k1.style.filter === 'grayscale(1)' && k2.style.filter === 'none' && k2.style.silindi === 'backdrop-filter' && k3.style.filter === 'brightness(1.2)', 'gölge ve bulanıklık kalkar, renk süzgeçleri kalır');
console.log(kotu ? 'hafif-test: ' + kotu + ' HATA' : 'hafif-test: hepsi tamam'); process.exit(kotu ? 1 : 0);
