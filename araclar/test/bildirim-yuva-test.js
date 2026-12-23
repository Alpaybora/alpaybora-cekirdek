// Bildirimlerin tahtanın dışında durması sınaması (tarayıcısız, vm ile; 17 Aralık 2026).
// Kullanıcı: "tüm oyunlarda uyarılar ve bildirimlerin yazıları oyun alanı dışında bir yerde yazsın. oynamayı engelliyor."
// ui.js'teki "Bildirim" bölümünü (Kit.yuva, Kit.toast, Kit.toastKapat) ve tavla görünüm katmanındaki #gbPass aktarımını sahte DOM ile çalıştırır.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const KOK = path.join(__dirname, '..', '..');
const oku = p => fs.readFileSync(path.join(KOK, p), 'utf8');
const UI = oku('cekirdek/kit/dosyalar/ui.js');
const bas = UI.indexOf('  // ---------- Bildirim'), son = UI.indexOf('  // ---------- Geçiş sahnesi', bas);
const KOD = UI.slice(bas, son);
let kotu = 0; const bak = (k, m) => { console.log((k ? 'tamam  ' : 'HATA   ') + m); if (!k) kotu++; };
const kes = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;

// Sahte bildirim öğesi: yüksekliği genişliğe ve yazı uzunluğuna göre (satır 20 px, harf 7.5 px, iç boşluk 32 px yatay, 20 px dikey).
function yazi(uzunluk) {
  const sinif = new Set(), style = {};
  const px = v => parseFloat(v) || 0;
  const e = {
    hidden: false, isConnected: true, style, textContent: 'x'.repeat(uzunluk), innerHTML: '',
    classList: { add: c => sinif.add(c), remove: c => sinif.delete(c), contains: c => sinif.has(c) },
    get offsetWidth() { const mw = style.maxWidth && style.maxWidth !== 'none' ? px(style.maxWidth) : 1e9; return style.width ? px(style.width) : Math.min(mw, this.textContent.length * 7.5 + 32); },
    get offsetHeight() { const ic = Math.max(20, this.offsetWidth - 32), satir = Math.ceil(this.textContent.length * 7.5 / ic); return satir * 20 + 20; },
    rect() { const l = px(style.left), t = px(style.top), w = this.offsetWidth, h = style.maxHeight ? Math.min(this.offsetHeight, px(style.maxHeight)) : this.offsetHeight; return { left: l, top: t, right: l + w, bottom: t + h }; }
  };
  return e;
}
const R = (l, t, w, h) => ({ left: l, top: t, right: l + w, bottom: t + h, width: w, height: h });

function sayfa({ vw, vh, stage, srow, pencere = false, sahne = false, uzunluk = 30, padUst = 10, padAlt = 12 }) {
  const toast = yazi(uzunluk), dinle = {}, zaman = [];
  const ogeler = { '#stage': stage ? { getBoundingClientRect: () => stage } : null, '.srow': srow ? { getBoundingClientRect: () => srow } : null, '.app': { pad: 1 } };
  const ctx = {
    console, window: { innerWidth: vw, innerHeight: vh },
    getComputedStyle: o => (o && o.pad ? { paddingTop: padUst + 'px', paddingBottom: padAlt + 'px' } : {}),
    addEventListener: (o, f) => (dinle[o] = f), setTimeout: (f, ms) => { zaman.push([f, ms]); return zaman.length; }, clearTimeout: () => {},
    $: s => ogeler[s] || null, ov: { hidden: !pencere }, toastEl: toast,
    Kit: { cineOn: sahne }
  };
  vm.createContext(ctx); vm.runInContext(KOD, ctx);
  return { ctx, toast, zaman, dinle };
}

// 1. Dik telefon: tahta ortada, durum satırı altında.
const DIK = { vw: 390, vh: 844, stage: R(16, 130, 358, 430), srow: R(16, 610, 358, 40) };
let s = sayfa(DIK); s.ctx.Kit.toast('Bu maçın ağzı: Paşa.');
let r = s.toast.rect();
bak(s.toast.classList.contains('yuvada'), 'oyun sırasında bildirim yuvaya alınır');
bak(!kes(r, DIK.stage), 'dik telefonda bildirim tahtaya değmez');
bak(r.top === 610 && r.left === 16, 'dik telefonda bildirim durum satırının yerinde çıkar');

// 2. Yan tutulan telefon: tahta solda, durum satırı sağ sütunda.
const YAN = { vw: 844, vh: 390, stage: R(16, 6, 520, 378), srow: R(552, 190, 276, 40), padUst: 2, padAlt: 2 };
s = sayfa(YAN); s.ctx.Kit.toast('Rakip rövanş istiyor.'); r = s.toast.rect();
bak(!kes(r, YAN.stage) && r.left >= 552, 'yatık ekranda bildirim yan sütunda, tahtanın dışında');

// 3. Çok uzun yazı, küçük telefon: hiçbir yere sığmasa da tahtaya değmez.
const KUCUK = { vw: 320, vh: 568, stage: R(10, 90, 300, 360), srow: R(10, 470, 300, 34), uzunluk: 400 };
s = sayfa(KUCUK); s.ctx.Kit.toast('uzun'); s.toast.textContent = 'x'.repeat(400); s.ctx.Kit.yuva(s.toast); r = s.toast.rect();
bak(!kes(r, KUCUK.stage), 'sığmayan uzun yazı en geniş boşlukta kırpılır, tahtaya değmez');
bak(r.bottom <= 568, 'uzun yazı ekranın dışına taşmaz');

// 4. Pencere ya da geçiş sahnesi açıkken (tahta oynanmıyor) eski yer: ekranın üstü.
s = sayfa(Object.assign({}, DIK, { pencere: true })); s.ctx.Kit.toast('Kopyalandı.');
bak(!s.toast.classList.contains('yuvada') && !s.toast.style.top, 'pencere açıkken bildirim eski yerinde (üstte)');
s = sayfa(Object.assign({}, DIK, { sahne: true })); s.ctx.Kit.toast('x');
bak(!s.toast.classList.contains('yuvada'), 'geçiş sahnesinde bildirim eski yerinde');
s = sayfa({ vw: 390, vh: 844, stage: null, srow: null }); s.ctx.Kit.toast('x');
bak(!s.toast.classList.contains('yuvada'), 'tahta yokken bildirim eski yerinde');

// 5. Rastgele 3000 ekran: hangi boyda olursa olsun bildirim tahtaya değmez.
let deg = 0;
for (let i = 0; i < 3000; i++) {
  const vw = 280 + Math.random() * 1700, vh = 300 + Math.random() * 900, yatik = vw / vh >= 4 / 3 && vw >= 540;
  let stage, srow;
  if (yatik) { const sw = vw * (0.55 + Math.random() * 0.2); stage = R(12, 4, sw, vh - 8); srow = R(sw + 24, vh * (0.2 + Math.random() * 0.4), vw - sw - 36, 30 + Math.random() * 20); }
  else { const ust = 60 + Math.random() * 120, sh = Math.max(60, vh - ust - 140 - Math.random() * 120); stage = R(10, ust, vw - 20, sh); srow = R(10, ust + sh + 8 + Math.random() * 30, vw - 20, 30 + Math.random() * 14); }
  s = sayfa({ vw, vh, stage, srow, uzunluk: 5 + Math.floor(Math.random() * 220) }); s.ctx.Kit.toast('x'.repeat(5 + Math.floor(Math.random() * 220)));
  if (kes(s.toast.rect(), stage)) deg++;
}
bak(deg === 0, '3000 rastgele ekran boyunda bildirim tahtaya hiç değmez' + (deg ? ' (değen: ' + deg + ')' : ''));

// 6. Yeniden boyutlanınca (telefon çevrilince) bildirim yeniden yerleşir.
s = sayfa(DIK); s.ctx.Kit.toast('Sıra sende.');
Object.assign(s.ctx.window, { innerWidth: 844, innerHeight: 390 }); Object.assign(DIK.stage, R(16, 6, 520, 378)); Object.assign(DIK.srow, R(552, 190, 276, 40));
s.dinle.resize(); r = s.toast.rect();
bak(!kes(r, DIK.stage) && r.left >= 552, 'ekran çevrilince bildirim yeni düzende yine tahtanın dışında');

// 7. Kit.toastKapat yalnız kendi yazısını kapatır.
s = sayfa(Object.assign({}, YAN)); s.ctx.Kit.toast('A'); s.ctx.Kit.toastKapat('B');
bak(!s.toast.hidden, 'başka yazı için kapatma isteği görünen bildirimi kapatmaz');
s.ctx.Kit.toastKapat('A'); bak(s.toast.hidden, 'kendi yazısı kapatılır');

// 8. CSS ve bağlantılar.
const KIT = oku('cekirdek/kit/dosyalar/kit.css'), EKC = oku('cekirdek/kit/dosyalar/ek.css'), EKJ = oku('cekirdek/kit/dosyalar/ek.js');
bak(/\.yuvada\{[^}]*position:fixed!important[^}]*pointer-events:none!important/.test(KIT), 'yuvadaki bildirim dokunuşları alttaki düğmelere bırakır');
bak(/function notGoster[\s\S]{0,700}Kit\.yuva\(e\)/.test(EKJ) && /\.anliknot\.yuvada/.test(EKC), 'anlık notlar da tahtanın dışına yerleşir');
bak(/Kit\.openDlg = function[\s\S]{0,300}Kit\.yuva\(toastEl\)/.test(UI), 'pencere açılınca görünen bildirim pencerenin altında kalmaz');

// 9. Tavla görünüm katmanı: tahtadaki geçici uyarı (#gbPass) ve "Sıra sende" hapı tahtada gösterilmez; uzun durum yazısı aşağı açılır.
const GCSS = oku('aileler/tavla/gorunum/dosyalar/gorunum.css'), GJS = oku('aileler/tavla/gorunum/dosyalar/gorunum.js');
bak(/#gbPass,\.passban,#gbTurn\{display:none!important\}/.test(GCSS), 'tavlada tahta üstü uyarı ve sıra hapı gizli');
bak(/\.srow\.uzun \.status\{position:absolute;inset:auto 0 0 0;/.test(GCSS) && /@media \(max-width:360px\)\{ \.srow\.uzun \.status\{/.test(GCSS), 'sığmayan durum yazısı tahta ile satır arasındaki şeride açılır; düğmeleri örtmez, tahtaya değmez (17 tavlada ölçüldü, çekirdek 98)');
{
  const a = GJS.indexOf('  function uyariKur()'), b = GJS.indexOf('  if (window.Kit) Kit.gorunum', a);
  const pass = { hidden: true, textContent: '' }, gozcu = [], gelen = [], kapanan = [];
  const ctx = {
    window: {}, document: { getElementById: id => (id === 'stage' ? stg : id === 'gbPass' ? pass : null), readyState: 'complete' },
    MutationObserver: class { constructor(f) { gozcu.push(f); } observe() {} }
  };
  const stg = {}; ctx.window.MutationObserver = ctx.MutationObserver; ctx.window.Kit = ctx.Kit = { toast: (x, ms) => gelen.push([x, ms]), toastKapat: x => kapanan.push(x) };
  vm.createContext(ctx); vm.runInContext(GJS.slice(a, b), ctx);
  const tetik = () => gozcu.forEach(f => f([]));
  pass.textContent = 'Kalan hamleleri rakip oynayacak.'; pass.hidden = false; tetik(); tetik();
  bak(gelen.length === 1 && gelen[0][0] === 'Kalan hamleleri rakip oynayacak.' && gelen[0][1] === 7000, 'tavlada tahta üstü uyarı bir kez ortak bildirime (tahta dışına) aktarılır');
  pass.hidden = true; tetik();
  bak(kapanan[0] === 'Kalan hamleleri rakip oynayacak.', 'oyun uyarıyı kapatınca bildirim de kapanır');
  pass.hidden = false; tetik();
  bak(gelen.length === 2, 'aynı uyarı yeniden çıkınca yine gösterilir');
}

console.log(kotu ? '\n' + kotu + ' HATA' : '\nBildirim yuvası sınaması temiz.');
process.exit(kotu ? 1 : 0);
