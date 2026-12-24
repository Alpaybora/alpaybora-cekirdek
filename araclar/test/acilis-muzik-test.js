// Açılış müziği oynatıcısı sınaması (tarayıcısız, vm ile; 17 Aralık 2026).
// core.js'teki "Açılış müziği" bölümünü sahte DOM, fetch ve Web Audio ile çalıştırır.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const KOK = path.join(__dirname, '..', '..');
const CORE = fs.readFileSync(path.join(KOK, 'cekirdek/kit/dosyalar/core.js'), 'utf8');
const bas = CORE.indexOf('// ---------- Açılış müziği'), son = CORE.indexOf('// ----------', bas + 10);
const KOD = CORE.slice(bas, son);
let kotu = 0; const bak = (k, m) => { console.log((k ? 'tamam  ' : 'HATA   ') + m); if (!k) kotu++; };

// gecikme: yükleme sürerken geçen ms (60 kare/sn sahne); donma: 3B sahne kurulurken ekranın donduğu ms; kilitli: tarayıcı dokunuş bekliyor
function sayfa({ ses = true, sakin = false, dosya = true, gecikme = 0, donma = 0, kilitli = false } = {}) {
  const gozcular = [], olay = {}, kayit = { fetch: [], basla: [], kazanc: [], dur: 0 };
  let saat = 1000, kareler = []; const dinler = {};
  const kare = ms => { saat += ms; const L = kareler; kareler = []; L.forEach(f => f(saat)); };
  class MO { constructor(f) { this.f = f; this.h = []; gozcular.push(this); } observe(h, o) { this.h.push([h, o]); } disconnect() { this.h = []; } }
  const tetikle = (hedef, kayitlar) => gozcular.slice().forEach(g => { if (g.h.some(([h, o]) => h === hedef || (o.subtree && hedef !== null))) g.f(kayitlar); });
  const sinif = () => { const s = new Set(); return { add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c) }; };
  const govde = { nodeType: 1, id: '' };
  const oge = id => ({ nodeType: 1, id, isConnected: true, parentNode: govde, classList: sinif(), style: {}, cocuk: [], appendChild(c) { this.cocuk.push(c); c.remove = () => { this.cocuk = this.cocuk.filter(x => x !== c); }; } });
  const a = {
    currentTime: 0, destination: {}, state: kilitli ? 'suspended' : 'running', durum: null,
    addEventListener: (t, f) => (a.durum = f), removeEventListener: () => (a.durum = null), resume: () => { a.state = 'running'; if (a.durum) a.durum(); return Promise.resolve(); },
    createGain: () => { const g = { gain: { value: 1, setValueAtTime: v => (g.gain.value = v), linearRampToValueAtTime: v => { kayit.kazanc.push(v); g.gain.value = v; }, cancelScheduledValues() {} }, connect() {}, disconnect() {} }; return g; },
    createBufferSource: () => ({ connect() {}, start: (t, o) => kayit.basla.push(o), stop: () => kayit.dur++ }),
    decodeAudioData: (b, ok) => ok({ duration: 8.1 })
  };
  const sozler = [];
  const ctx = {
    console, Date: { now: () => saat }, performance: { now: () => saat }, requestAnimationFrame: f => kareler.push(f), tx: s => s,
    window: { addEventListener: (t, f) => (dinler[t] = f), removeEventListener: (t, f) => { if (dinler[t] === f) delete dinler[t]; } }, setTimeout: (f, ms) => { if (ms < 20000) f(); }, KIT_YOL: 'file:///oyun/kit/',
    MutationObserver: MO,
    fetch: u => { kayit.fetch.push(u); if (donma) kare(donma); for (let i = 0; i < gecikme / 10; i++) kare(10); return Promise.resolve(dosya ? { ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) } : { ok: false, status: 404 }); },
    document: { createElement: () => oge(''), documentElement: {}, hidden: false, addEventListener: (o, f) => (olay[o] = f) },
    Kit: { settings: { sound: ses }, calm: () => sakin, audio: () => (ses ? a : null) }
  };
  vm.createContext(ctx); vm.runInContext(KOD, ctx);
  const ekle = id => { const e = oge(id); tetikle(ctx.document.documentElement, [{ addedNodes: [e] }]); return e; };
  const sinifEkle = (e, c) => { e.classList.add(c); tetikle(e, [{ addedNodes: [] }]); };
  const dokun = t => { let yutuldu = false; if (dinler[t]) dinler[t]({ type: t, isTrusted: true, stopPropagation: () => (yutuldu = true) }); return yutuldu; };
  return { ekle, sinifEkle, dokun, kare, kayit, ctx, bekle: () => new Promise(r => setImmediate(r)) };
}

(async () => {
  let s = sayfa(); s.ekle('gbSplash'); await s.bekle();
  bak(s.kayit.fetch[0] === 'file:///oyun/game/ses/acilis.mp3', 'açılış sahnesi gelince oyunun game/ses/acilis.mp3 dosyası yüklenir');
  bak(s.kayit.basla.length === 1 && s.kayit.basla[0] === 0, 'müzik baştan başlar');
  bak(s.kayit.kazanc[0] === 0.5, 'müzik 0,5 düzeyinde (girisSesi efektlerinin altında)');

  s = sayfa(); const e = s.ekle('bzgSplash'); await s.bekle(); s.sinifEkle(e, 'out');
  bak(s.kayit.kazanc[s.kayit.kazanc.length - 1] === 0 && s.kayit.dur === 1, 'sahne kapanınca (.out) kısılıp durur');

  s = sayfa(); const e2 = s.ekle('prwSplash'); await s.bekle(); s.ctx.Kit.acilisMuzigi.sus(0.3);
  bak(s.kayit.dur === 1, 'elle susturma çalışır');

  s = sayfa({ ses: false }); s.ekle('gbSplash'); await s.bekle();
  bak(s.kayit.fetch.length === 0 && s.kayit.basla.length === 0, 'ses kapalıysa hiç yüklenmez, çalmaz');

  s = sayfa({ sakin: true }); s.ekle('gbSplash'); await s.bekle();
  bak(s.kayit.basla.length === 0, '"hareketi azalt" açıkken çalmaz');

  s = sayfa({ dosya: false }); s.ekle('gbSplash'); await s.bekle();
  bak(s.kayit.basla.length === 0, 'müziği olmayan oyunda sessizce geçer (404)');

  s = sayfa({ gecikme: 1500 }); s.ekle('gbSplash'); await s.bekle();
  bak(Math.abs(s.kayit.basla[0] - 1.5) < 0.01, 'geç yüklenirse sahneyle eş gitsin diye aradan başlar');

  s = sayfa({ donma: 9000 }); s.ekle('gbSplash'); await s.bekle();
  bak(s.kayit.basla.length === 1 && s.kayit.basla[0] <= 0.11, 'sahne kurulurken ekran 9 saniye donsa da müzik baştan çalar');

  s = sayfa({ kilitli: true }); const k = s.ekle('gbSplash'); await s.bekle();
  bak(s.kayit.basla.length === 0 && k.cocuk.length === 1 && k.cocuk[0].textContent === 'Ses için dokun', 'tarayıcı sesi kilitlediyse "Ses için dokun" yazar');
  const y1 = s.dokun('pointerdown'); s.dokun('pointerup'); await s.bekle();
  bak(y1 && s.kayit.basla.length === 1 && k.cocuk.length === 0, 'ilk dokunuş sahneyi kapatmaz, müziği başlatır, yazı gider');
  bak(!s.dokun('pointerdown'), 'ikinci dokunuş sahneye ulaşır (geçer)');

  s = sayfa({ kilitli: true }); const k2 = s.ekle('gbSplash'); await s.bekle(); s.sinifEkle(k2, 'out');
  bak(k2.cocuk.length === 0 && !s.dokun('pointerdown'), 'dokunulmadan kapanan sahneden sonra dokunuşlar yutulmaz');

  s = sayfa(); s.ekle('gbPanel'); await s.bekle();
  bak(s.kayit.fetch.length === 0, 'başka öğeler müziği tetiklemez');

  s = sayfa(); const e3 = s.ekle('gbSplash'); s.sinifEkle(e3, 'sabit'); await s.bekle();
  bak(s.kayit.basla.length === 0, 'durağan açılışta (.sabit) çalmaz');

  console.log(kotu ? '\n' + kotu + ' HATA' : '\nAçılış müziği: hepsi tamam');
  process.exit(kotu ? 1 : 0);
})();
