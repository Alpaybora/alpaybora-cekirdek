#!/usr/bin/env node
// ALPAYBORA ÇEKİRDEK · eski cihaz uyum denetimi (13 Aralık 2026).
// Taban: iOS 15.5 (WKWebView = o iOS'un Safari motoru; iOS 15'i alan her cihaz 15.8'e güncellenebilir) ve Android 7 + WebView (Chrome) 105.
// Gerekçe ve karar: disiplin/UYUM.md. Yedek ekleyen araç: araclar/uyum-duzelt.js (eklediği yedekler /*uyum*/ ile işaretlidir).
// Oyunun web dosyalarında (js, css, html) bu tabanda olmayan özellikleri arar. Dolgusu kit/uyum.js'te olanlar "dolgulu" sayılır.
//
//   node araclar/uyum-denetle.js <oyun klasörü> [...]     rapor; tabanı kıran kullanım varsa çıkış 1
//   node araclar/uyum-denetle.js <oyun> --hepsi            dolgulu ve korumalı kullanımları da listele
//   Toplu: node araclar/toplu.js komut "node ../alpaybora-cekirdek/araclar/uyum-denetle.js ."
//
// Bir satır bilerek korunuyorsa (ör. `if (window.requestIdleCallback)`), satıra `// uyum: korumalı` yazılır; denetim onu kırıcı saymaz.
'use strict';
const fs = require('fs'), path = require('path');
const IOS = 15.5, ANDROID = 105;   // Android: capacitor.config.json android.minWebViewVersion ile aynı tutulur
const { parcala } = require('./uyum-duzelt.js');

// [ad, desen, dosya türü, gereken Safari (iOS) sürümü, gereken Chrome sürümü, dolgu var mı, not]
const KURALLAR = [
  // JavaScript
  ['Array/String .at()', /\.at\((?:-?\d|[a-zA-Z_$])/, 'js', 15.4, 92, true],
  ['structuredClone', /\bstructuredClone\s*\(/, 'js', 15.4, 98, true],
  ['Object.hasOwn', /\bObject\.hasOwn\s*\(/, 'js', 15.4, 93, true],
  ['findLast / findLastIndex', /\.findLast(?:Index)?\s*\(/, 'js', 15.4, 97, true],
  ['toSorted / toReversed / toSpliced', /\.to(?:Sorted|Reversed|Spliced)\s*\(/, 'js', 16.0, 110, true],
  ['crypto.randomUUID', /\bcrypto\.randomUUID\s*\(/, 'js', 15.4, 92, true],
  ['Object.groupBy / Map.groupBy', /\b(?:Object|Map)\.groupBy\s*\(/, 'js', 17.4, 117, true],
  ['Promise.withResolvers', /\bPromise\.withResolvers\s*\(/, 'js', 17.4, 119, true],
  ['Array.fromAsync', /\bArray\.fromAsync\s*\(/, 'js', 16.4, 121, false],
  ['AbortSignal.timeout', /\bAbortSignal\.timeout\s*\(/, 'js', 16.0, 103, true],
  ['requestIdleCallback', /\brequestIdleCallback\s*\(/, 'js', 99, 47, true, 'Safari hiçbir sürümde desteklemez'],
  ['OffscreenCanvas', /\bnew\s+OffscreenCanvas\b/, 'js', 16.4, 69, false],
  ['sınıfta static blok', /\bstatic\s*\{/, 'js', 16.4, 94, false],
  ['mantıksal atama (??= ||= &&=)', /(?:\?\?|\|\||&&)=/, 'js', 14.0, 85, false],
  ['replaceAll', /\.replaceAll\s*\(/, 'js', 13.1, 85, true],
  ['Promise.any', /\bPromise\.any\s*\(/, 'js', 14.0, 85, false],
  ['navigator.wakeLock', /\bnavigator\.wakeLock\b/, 'js', 16.4, 84, false],
  ['showModal / <dialog>', /\.showModal\s*\(/, 'js', 15.4, 37, false],
  ['showPopover / togglePopover', /\.(?:show|toggle|hide)Popover\s*\(/, 'js', 17.0, 114, false],
  ['replaceChildren', /\.replaceChildren\s*\(/, 'js', 14.0, 86, true],
  ['Intl.Segmenter', /\bIntl\.Segmenter\b/, 'js', 14.1, 87, false],
  ['Array.prototype.flatMap', /\.flatMap\s*\(/, 'js', 12.0, 69, false],
  ['isekmeli (?.) ve ??', /\?\.[a-zA-Z_$[(]|[^?]\?\?[^=]/, 'js', 13.1, 80, false],
  // CSS
  ['kapsayıcı birimi (cqw, cqh, cqmin, cqmax)', /(?<![\w-])-?(?:\d+\.?\d*|\.\d+)cq(?:min|max|w|h|i|b)\b/, 'css', 16.0, 105, false, 'tahta ölçüsü buna bağlı; yedek: calc(N * var(--cqw)) + kit/uyum.js'],
  [':has()', /:has\(/, 'css', 15.4, 105, false, 'desteklemeyen tarayıcı bütün kuralı atar'],
  ['dvh / svh / lvh', /\d(?:d|s|l)v[hw]\b/, 'css', 15.4, 108, false, 'öncesine vh ile yedek satır yazılmalı'],
  ['color-mix()', /color-mix\(/, 'css', 16.2, 111, false],
  ['oklch() / oklab()', /okl(?:ch|ab)\(/, 'css', 15.4, 111, false],
  ['@container / container-type', /@container|container-type\s*:/, 'css', 16.0, 105, false],
  ['@layer', /@layer\b/, 'css', 15.4, 99, false, 'desteklemeyen tarayıcı katmandaki bütün kuralları atar'],
  ['@property', /@property\b/, 'css', 16.4, 85, false],
  ['CSS iç içe kural (&)', /^\s*&[\s:.\[#>+~]/m, 'css', 16.5, 112, false],
  ['overflow: clip', /(?<![\w-])overflow(?:-[xy])?\s*:\s*clip\b/, 'css', 16.0, 90, false],
  ['accent-color', /accent-color\s*:/, 'css', 15.4, 93, false],
  ['backdrop-filter (önek)', /(?<!-webkit-)backdrop-filter\s*:/, 'css', 18.0, 76, false, 'Safari 18 öncesi -webkit-backdrop-filter ister'],
  ['inset', /(?:^|[\s;{])inset\s*:/, 'css', 14.1, 87, false],
  ['flex gap', /(?:^|[\s;{])gap\s*:/, 'css', 14.1, 84, false],
  ['aspect-ratio', /aspect-ratio\s*:/, 'css', 15.0, 88, false],
  // HTML
  ['import map', /<script[^>]+type=["']importmap["']/, 'html', 16.4, 89, false, 'iOS 15-16.3\'te modüller yüklenmez; dolgu (es-module-shims) ya da göreli yol gerekir'],
  ['inert özniteliği', /\sinert[\s>=]/, 'html', 15.5, 102, false],
  ['<dialog>', /<dialog[\s>]/, 'html', 15.4, 37, false],
  ['loading="lazy" (img)', /<img[^>]+loading=["']lazy/, 'html', 15.4, 77, false, 'desteklemeyen tarayıcı yok sayar, zararsız'],
];
const ZARARSIZ = new Set(['loading="lazy" (img)']);

function dosyalar(kok) {
  const out = [], atla = new Set(['node_modules', '.git', 'android', 'ios', 'tests', 'tools', 'prototip', 'magaza-gorselleri', 'docs', 'vendor']);
  const gez = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    if (atla.has(f.name) || f.name.startsWith('.')) continue; const p = path.join(d, f.name);
    if (f.isDirectory()) gez(p); else if (/\.(js|mjs|css|html)$/.test(f.name) && !/\.min\.|three(\.module)?\.js$|^three\b|lang[\\/]|diller\.js$/.test(p.slice(kok.length))) out.push(p);
  } };
  for (const w of ['oyun', 'www', 'game', 'kit', '.']) { const p = path.join(kok, w); if (fs.existsSync(p) && fs.statSync(p).isDirectory() && w !== '.') { gez(p); return out; } }
  gez(kok); return out;
}
const tur = f => f.endsWith('.css') ? 'css' : f.endsWith('.html') ? 'html' : 'js';

function denetle(kok, hepsi) {
  const bulgu = [], kural = (ad, ios, chrome, dolgu, not) => ({ ad, ios, chrome, dolgu, not });
  const ekle = (f, i, k, durum) => bulgu.push({ dosya: path.relative(kok, f), satir: i, ad: k[0], ios: k[3], chrome: k[4], durum, not: k[6] || '' });
  const disarida = k => !(k[3] <= IOS && k[4] <= ANDROID);
  let bareThree = false; const importmapYerleri = [];
  for (const f of dosyalar(kok)) {
    const metin = fs.readFileSync(f, 'utf8'), t = tur(f);
    if (t === 'js' && /(\bfrom\s*|\bimport\s*\(\s*)(['"])three\2/.test(metin)) bareThree = true;
    const cssler = t === 'css' ? [[metin, 0]] : t === 'html' ? [...metin.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => [m[1], m.index]) : [];
    for (const [css, ofs] of cssler) {   // bildirim düzeyinde: yedeği (/*uyum*/) olan "yedekli", olmayan "KIRAR"
      const P = parcala(css); let konum = 0, sonYorum = false, kuralBas = 0; const yigin = [];
      P.forEach((x, j) => {
        const satir = metin.slice(0, ofs + konum).split('\n').length; konum += x.s.length;
        if (x.t === 'yorum') { sonYorum = x.s === '/*uyum*/'; return; }
        if (x.t === 'ayrac') { if (x.s === '{') yigin.push(P[j - 1] && P[j - 1].t === 'bildirim' ? P[j - 1].s.trim() : ''); else if (x.s === '}') yigin.pop(); if (x.s !== ';') { kuralBas = j + 1; sonYorum = false; } return; }
        const d = x.s; if (!d.trim() || /^\s*@supports/.test(d)) return;
        const desteksor = yigin.some(y => /^@supports/.test(y)), degiskenli = /var\(/.test(d) || /^\s*--/.test(d);   // var() ile yazılan yeni özelliğin önündeki yedek İŞLEMEZ
        const yedekli = sonYorum ? false : (() => { for (let k = j - 1; k >= kuralBas; k--) { if (P[k].t === 'bildirim' && P[k].s.trim()) return P[k - 1] && P[k - 1].t === 'yorum' && P[k - 1].s === '/*uyum*/'; } return false; })();
        const kural_ic = () => { const L = []; for (let k = kuralBas; k < P.length && !(P[k].t === 'ayrac' && P[k].s === '}'); k++) if (P[k].t === 'bildirim') L.push(P[k].s); return L.join(';'); };
        sonYorum = false;
        for (const k of KURALLAR) {
          if (k[2] !== 'css' || !k[1].test(d) || !disarida(k)) continue;
          let durum = 'KIRAR';
          if (ZARARSIZ.has(k[0])) durum = 'zararsız';
          else if (desteksor) durum = 'yedekli';
          else if (yedekli && !degiskenli) durum = 'yedekli';
          else if (k[0].startsWith('backdrop') && /-webkit-backdrop-filter/.test(kural_ic())) durum = 'yedekli';
          else if (k[0].startsWith('@container') && /--uyum-kap/.test(kural_ic())) durum = 'yedekli';
          else if (/uyum:\s*korumal/.test(d)) durum = 'korumalı';
          ekle(f, satir, k, durum);
        }
      });
    }
    if (t === 'css') continue;
    metin.split('\n').forEach((s, i) => {
      if (s.length > 4000) return;
      const yorumsuz = s.replace(/^\s*\/\/.*$/, '').replace(/\s\/\/\s.*$/, '');
      for (const k of KURALLAR) {
        if (k[2] === 'css' || !disarida(k)) continue;
        if (k[2] === 'js' && t !== 'js' && !(t === 'html' && /<script/.test(s))) continue;
        if (k[2] === 'html' && t !== 'html') continue;
        if (!k[1].test(yorumsuz)) continue;
        if (k[0] === 'import map') { importmapYerleri.push([f, i + 1, k]); continue; }
        ekle(f, i + 1, k, ZARARSIZ.has(k[0]) ? 'zararsız' : k[5] ? 'dolgulu' : /uyum:\s*korumal/.test(s) ? 'korumalı' : 'KIRAR');
      }
    });
  }
  // import map yalnız 'three' gibi çıplak bir ad varken gereklidir; bütün yollar göreliyse zararsızdır
  importmapYerleri.forEach(([f, i, k]) => ekle(f, i, k, bareThree ? 'KIRAR' : 'zararsız'));
  const kiran = bulgu.filter(b => b.durum === 'KIRAR');
  console.log('UYUM ' + path.basename(path.resolve(kok)) + ' · taban iOS ' + IOS.toFixed(1) + ', Android WebView ' + ANDROID);
  const goster = hepsi ? bulgu : kiran;
  const grup = {}; goster.forEach(b => { (grup[b.ad] = grup[b.ad] || []).push(b); });
  for (const [ad, L] of Object.entries(grup)) {
    const b = L[0]; console.log('  ' + (b.durum === 'KIRAR' ? '✗ ' : '· ') + ad + ' (iOS ' + b.ios + ', Chrome ' + b.chrome + ') · ' + b.durum + ' · ' + L.length + ' yer' + (b.not ? ' · ' + b.not : ''));
    L.slice(0, 4).forEach(x => console.log('      ' + x.dosya + ':' + x.satir));
    if (L.length > 4) console.log('      … ' + (L.length - 4) + ' yer daha');
  }
  const dolgulu = bulgu.filter(b => b.durum === 'dolgulu').length;
  console.log('  özet: ' + kiran.length + ' kırıcı, ' + bulgu.filter(b => b.durum === 'yedekli').length + ' yedekli, ' + dolgulu + ' dolgulu, ' + bulgu.filter(b => b.durum === 'korumalı').length + ' korumalı');
  return { kiran, bulgu };
}

if (require.main === module) {
  const a = process.argv.slice(2), hepsi = a.includes('--hepsi'), yer = a.filter(x => !x.startsWith('--'));
  if (!yer.length) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 10).map(s => s.replace(/^\/\/ ?/, '')).join('\n')); process.exit(2); }
  let kod = 0; for (const k of yer) { if (denetle(path.resolve(k), hepsi).kiran.length) kod = 1; console.log(''); }
  process.exit(kod);
}
module.exports = { denetle, KURALLAR, IOS, ANDROID };
