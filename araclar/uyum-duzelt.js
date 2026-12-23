#!/usr/bin/env node
// ALPAYBORA ÇEKİRDEK · eski cihaz uyum düzeltici (13 Aralık 2026). Taban ve gerekçe: disiplin/UYUM.md; denetim: araclar/uyum-denetle.js.
//
//   node araclar/uyum-duzelt.js <klasör> [--fark]        web dosyalarına yedekleri ekler (tekrar çalıştırmak bir şey değiştirmez)
//   node araclar/uyum-duzelt.js <klasör> --kilitli       oyunun cekirdek.kilit.json'daki ortak dosyalarına da dokun (yalnız çekirdek kaynağında)
//   node araclar/uyum-duzelt.js <kaynak> --benzet <hedef> kaynağı hedefe kopyalar, iOS 15'in anlamadığı bildirimleri SİLER (yalnız yedekler kalır)
//                                                       ve import map'i kaldırır: eski cihazın göreceği hâli yeni tarayıcıda sınamak için.
//
// CSS: her bildirim için, yeni özellik içeriyorsa önüne eski motorun anlayacağı yedek bildirim eklenir:
//   cqw/cqh/cqi/cqb/cqmin/cqmax  → calc(N * var(--cqw, 1vw)) ... (değerleri kit/uyum.js yazar)
//   dvh/svh/lvh                  → vh
//   overflow: clip               → overflow: hidden
//   color-mix(in X, A p%, B)     → p ≥ 50 ise A, değilse B; saydama karışım %60 altındaysa transparent (hafif ton eski cihazda görünmez)
//   backdrop-filter              → -webkit-backdrop-filter (Safari 18 öncesi önek ister)
//   yukarıdakiler var() ile aynı değerde ise yedek satır işlemez: cq yalnız değişkenle yazılır, dvh ve color-mix @supports'a taşınır
//   container-type               → aynı kurala --uyum-kap işareti (kit/uyum.js kapsayıcıyı bulur)
// JS: from 'three' / import('three') → three.module'ün göreli yolu (import map'siz çalışır; iOS 15-16.3).
// HTML: <head>'in ilk betiği kit/uyum.js olur.
// Yerli (oyun deposunda): capacitor.config.json android.minWebViewVersion + server.errorPath, iOS IPHONEOS_DEPLOYMENT_TARGET (yerli.json).
'use strict';
const fs = require('fs'), path = require('path');
const ISARET = '/*uyum*/';   // eklenen yedeğin önüne konur; ikinci çalıştırmada tanınır

// ---- CSS bildirimlerini parantez ve tırnak dışında ayır
function parcala(css) {   // [{t:'ayrac'|'bildirim'|'yorum', s}]
  const out = []; let i = 0, bas = 0, der = 0, tirnak = null;
  const it = (t, s) => { if (s) out.push({ t, s }); };
  while (i < css.length) {
    const c = css[i];
    if (tirnak) { if (c === '\\') { i += 2; continue; } if (c === tirnak) tirnak = null; i++; continue; }
    if (c === '"' || c === "'") { tirnak = c; i++; continue; }
    if (c === '/' && css[i + 1] === '*') { it('bildirim', css.slice(bas, i)); const s = css.indexOf('*/', i + 2); const son = s < 0 ? css.length : s + 2; it('yorum', css.slice(i, son)); i = bas = son; continue; }
    if (c === '(') der++; else if (c === ')') der = Math.max(0, der - 1);
    else if (der === 0 && (c === ';' || c === '{' || c === '}')) { it('bildirim', css.slice(bas, i)); it('ayrac', c); bas = i + 1; }
    i++;
  }
  it('bildirim', css.slice(bas)); return out;
}
const ozellik = d => { const m = /^\s*([-a-zA-Z]+)\s*:/.exec(d); return m ? m[1].toLowerCase() : null; };
const CQ = /(-?(?:\d+\.?\d*|\.\d+))cq(min|max|w|h|i|b)\b/g;
const VH = /(-?(?:\d+\.?\d*|\.\d+))[dsl]v(h|w|min|max)\b/g;
const VARS = { w: 'vw', h: 'vh', i: 'vw', b: 'vh', min: 'vmin', max: 'vmax' };

// color-mix(in uzay, A p%, B) → yedek renk ya da null
function karisimYedek(deger) {
  let degisti = false, olmaz = false;
  const yeni = deger.replace(/color-mix\(\s*in\s+[a-z-]+\s*,((?:[^()]|\([^()]*(?:\([^()]*\))*[^()]*\))*)\)/g, (tam, ic) => {
    const p = []; let der = 0, bas = 0; for (let i = 0; i < ic.length; i++) { const c = ic[i]; if (c === '(') der++; else if (c === ')') der--; else if (c === ',' && der === 0) { p.push(ic.slice(bas, i)); bas = i + 1; } } p.push(ic.slice(bas));
    if (p.length !== 2) { olmaz = true; return tam; }
    const yuzde = s => { const m = /\s(\d+(?:\.\d+)?)%\s*$/.exec(' ' + s.trim()); return m ? +m[1] : null; }, renk = s => s.trim().replace(/\s+\d+(?:\.\d+)?%\s*$/, '');
    let pa = yuzde(p[0]), pb = yuzde(p[1]); if (pa == null && pb == null) pa = 50; if (pa == null) pa = 100 - pb;
    const A = renk(p[0]), B = renk(p[1]); degisti = true;
    if (/^transparent$/i.test(B)) return pa >= 60 ? A : 'transparent';   // hafif saydam tonun yedeği yoktur; çok parçalı değerin (gölge) öteki parçaları korunur
    if (/^transparent$/i.test(A)) return pa <= 40 ? B : 'transparent';
    return pa >= 50 ? A : B;
  });
  return degisti && !olmaz ? yeni : null;
}

// var() içeren (ya da kendisi değişken olan) bildirim: eski motor yeni birimi ayrıştırırken ATLAMAZ, hesaplarken bütün bildirimi geçersiz sayar;
// önündeki yedek işe yaramaz (23 Aralık 2026'da gerçek Chromium 103'te bulundu: tavlada tahta 0 genişlikte kalıyordu). Bu yüzden:
//   cq birimi          → yalnız calc(N * var(--cqw, 1vw)) yazılır; yeni motorda kit/uyum.js :root'a --cqw:1cqw koyar, sonuç aynıdır
//   dvh, color-mix     → kuralda yedek kalır; asıl bildirim kuralın hemen ardına @supports ile taşınır
const cqVar = d => d.replace(CQ, (m, sayi, b) => 'calc(' + sayi + ' * var(--cq' + b + ', 1' + VARS[b] + '))');
const vhYedek = d => d.replace(VH, (m, sayi, b) => sayi + 'v' + b);
const var_mi = (re, d) => { re.lastIndex = 0; const r = re.test(d); re.lastIndex = 0; return r; };

function cssDuzelt(css) {
  const P = parcala(css), out = []; let n = 0;
  const kuralIci = (j) => { const L = []; for (let k = j; k < P.length && !(P[k].t === 'ayrac' && P[k].s === '}'); k++) if (P[k].t === 'bildirim') L.push(P[k].s); for (let k = j - 1; k >= 0 && !(P[k].t === 'ayrac' && (P[k].s === '{' || P[k].s === '}')); k--) if (P[k].t === 'bildirim') L.push(P[k].s); return L; };
  const yigin = []; let on = '', sonra = [];
  for (let j = 0; j < P.length; j++) {
    const x = P[j];
    if (x.t === 'ayrac') {
      out.push(x);
      if (x.s === '{') { yigin.push(on.trim()); sonra = []; }
      else if (x.s === '}') { const sec = yigin.pop();
        if (sonra.length && sec && !sec.startsWith('@')) { const kos = [...new Set(sonra.map(b => b[1]))].filter(Boolean).join(' and '); out.push({ t: 'yorum', s: ISARET }, { t: 'bildirim', s: '@supports ' + kos + '{' + sec + '{' + sonra.map(b => b[0]).join(';') + '}}' }); }
        sonra = []; }
      on = ''; continue;
    }
    if (x.t !== 'bildirim') { out.push(x); continue; }
    on += x.s;
    const d = x.s, oz = ozellik(d);
    if (!oz || (P[j + 1] && P[j + 1].s === '{') || yigin.some(y => /^@supports/.test(y))) { out.push(x); continue; }
    const deger = d.slice(d.indexOf(':') + 1), cq = var_mi(CQ, d), vh = var_mi(VH, d), mix = /color-mix\(/.test(d);
    if ((cq || vh || mix) && (/var\(/.test(deger) || oz.startsWith('--'))) {
      // öndeki işaretli eski yedeği çıkar
      let k = out.length - 1; while (k >= 0 && out[k].t === 'bildirim' && !out[k].s.trim()) k--;
      if (k >= 2 && out[k].s === ';' && out[k - 1].t === 'bildirim' && out[k - 2].t === 'yorum' && out[k - 2].s === ISARET && ozellik(out[k - 1].s) === oz) out.splice(k - 2);
      const asil = cqVar(d); let yedek = vhYedek(asil), olur = true;
      if (mix) { const r = karisimYedek(yedek); if (r) yedek = r; else olur = false; }
      if (!olur) { out.push(x); continue; }
      const bosluk = (/^\s*/.exec(d) || [''])[0], kare = yigin.some(y => /^@(-webkit-)?keyframes/.test(y));
      out.push({ t: 'bildirim', s: bosluk }, { t: 'yorum', s: ISARET }, { t: 'bildirim', s: yedek.trim() }); n++;
      if ((vh || mix) && !kare) {   // kısa yazımın (background, border) ardından gelen ayrıntı bildirimleri de taşınır, yoksa sıfırlanırlardı
        sonra.push([asil.trim(), [mix && '(color:color-mix(in srgb,red,red))', vh && '(height:1dvh)'].filter(Boolean).join(' and ')]);
        for (let k2 = j + 1; k2 < P.length && !(P[k2].t === 'ayrac' && P[k2].s === '}'); k2++) if (P[k2].t === 'bildirim' && (ozellik(P[k2].s) || '').startsWith(oz + '-') && !/color-mix\(/.test(P[k2].s) && !var_mi(VH, P[k2].s) && P[k2 - 1] && P[k2 - 1].s !== ISARET) sonra.push([cqVar(P[k2].s).trim(), '']);
      }
      continue;
    }
    // önceki yedek bizim eklediğimizse (işaretli) yeniden ekleme
    const ekle = (yedek) => {
      let k = out.length - 1; while (k >= 0 && out[k].t === 'bildirim' && !out[k].s.trim()) k--;
      if (k >= 1 && out[k].t === 'ayrac' && out[k].s === ';' && out[k - 1].t === 'bildirim' && out[k - 2] && out[k - 2].t === 'yorum' && out[k - 2].s === ISARET) return;   // zaten var
      const bosluk = (/^\s*/.exec(d) || [''])[0];
      out.push({ t: 'bildirim', s: bosluk }, { t: 'yorum', s: ISARET }, { t: 'bildirim', s: yedek.trim() }, { t: 'ayrac', s: ';' }); n++;
    };
    let yedek = null;
    if (cq) yedek = cqVar(d);
    if (vh) yedek = vhYedek(yedek || d);
    if (mix) { const r = karisimYedek(yedek || d); yedek = r; }
    if (oz === 'overflow' || oz === 'overflow-x' || oz === 'overflow-y') { if (/:\s*clip\b/.test(d)) yedek = d.replace(/:\s*clip\b/, ':hidden'); }
    if (yedek && yedek.trim() !== d.trim()) ekle(yedek);
    out.push(x);
    if (oz === 'backdrop-filter') {
      const L = kuralIci(j); if (!L.some(s => ozellik(s) === '-webkit-backdrop-filter')) { out.push({ t: 'ayrac', s: ';' }, { t: 'bildirim', s: '-webkit-' + d.trim() }); n++; }
    }
    if (oz === 'container-type') {
      const L = kuralIci(j); if (!L.some(s => ozellik(s) === '--uyum-kap')) { out.push({ t: 'ayrac', s: ';' }, { t: 'bildirim', s: '--uyum-kap:1' }); n++; }
    }
  }
  return { css: out.map(o => o.s).join(''), n };
}

function jsDuzelt(js, dosya, threeYol) {
  if (!threeYol) return { js, n: 0 };
  let rel = path.relative(path.dirname(dosya), threeYol).replace(/\\/g, '/'); if (!rel.startsWith('.')) rel = './' + rel;
  let n = 0;
  const yeni = js.replace(/(\bfrom\s*|\bimport\s*\(\s*)(['"])three\2/g, (m, a, q) => { n++; return a + q + rel + q; });
  return { js: yeni, n };
}

function htmlDuzelt(html, dosya) {
  if (/kit\/uyum\.js/.test(html) || !/<head[^>]*>/i.test(html)) return { html, n: 0 };
  const kit = ['kit', 'www/kit'].find(k => fs.existsSync(path.join(path.dirname(dosya), k, 'uyum.js')));
  if (!kit) return { html, n: 0 };
  const etiket = '<script src="' + kit + '/uyum.js"></script><!-- eski cihaz uyumu: ilk betik (çekirdek araclar/uyum-duzelt.js) -->';
  // ilk <script ya da <link rel=stylesheet'ten önce (charset ve viewport meta'larından sonra)
  const m = /<(script|link)\b/i.exec(html.slice(html.search(/<head[^>]*>/i)));
  const yer = m ? html.search(/<head[^>]*>/i) + m.index : html.search(/<\/head>/i);
  return { html: html.slice(0, yer) + etiket + '\n' + html.slice(yer), n: 1 };
}

// ---- klasör gezintisi
function webDosyalari(kok) {
  const out = [], atla = new Set(['node_modules', '.git', 'android', 'ios', 'magaza-gorselleri', 'docs', 'prototip', 'vendor', 'tools', 'araclar', 'test']);
  const gez = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    if (atla.has(f.name) || f.name.startsWith('.')) continue; const p = path.join(d, f.name);
    if (f.isDirectory()) gez(p); else if (/\.(css|js|mjs|html)$/.test(f.name) && !/three(\.module)?(\.min)?\.js$/.test(f.name) && !/\.min\.js$/.test(f.name)) out.push(p);
  } };
  gez(kok); return out;
}
function threeBul(kok) {
  const ara = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.name === 'node_modules' || f.name === '.git' || f.name === 'android' || f.name === 'ios') continue; const p = path.join(d, f.name);
    if (f.isDirectory()) { const r = ara(p); if (r) return r; } else if (/^three\.module(\.min)?\.js$/.test(f.name)) return p; } return null; };
  return ara(kok);
}
function kilitliler(kok) {
  for (const f of ['cekirdek.kilit.json', 'masalar.kilit.json']) { const p = path.join(kok, f); if (fs.existsSync(p)) return new Set(Object.keys(JSON.parse(fs.readFileSync(p, 'utf8')).dosyalar || {}).map(x => path.join(kok, x))); }
  return new Set();
}

function duzelt(kok, o = {}) {
  kok = path.resolve(kok); const kilit = o.kilitli ? new Set() : kilitliler(kok), three = threeBul(kok), rapor = [];
  for (const f of webDosyalari(kok)) {
    if (kilit.has(f)) continue;
    const eski = fs.readFileSync(f, 'utf8'); let yeni = eski, n = 0;
    if (f.endsWith('.css')) ({ css: yeni, n } = cssDuzelt(eski));
    else if (/\.m?js$/.test(f)) ({ js: yeni, n } = jsDuzelt(eski, f, three));
    else if (f.endsWith('.html')) { let h = eski, k = 0; ({ html: h, n: k } = htmlDuzelt(h, f)); // satır içi <style> blokları
      h = h.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, ic, z) => { const r = cssDuzelt(ic); k += r.n; return a + r.css + z; }); yeni = h; n = k; }
    if (n && yeni !== eski) { rapor.push([path.relative(kok, f), n]); if (!o.fark) fs.writeFileSync(f, yeni); }
  }
  if (!o.kilitli) rapor.push(...yerliDuzelt(kok, o.fark));
  return rapor;
}

// ---- yerli ayarlar (yerli.json ölçütü): Android en düşük WebView + eski WebView sayfası, iOS en düşük sürüm
function yerliDuzelt(kok, fark) {
  const Y = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'yerli.json'), 'utf8')), r = [];
  const cc = path.join(kok, 'capacitor.config.json');
  if (fs.existsSync(cc) && Y.android.enAzWebView) {
    const C = JSON.parse(fs.readFileSync(cc, 'utf8')); let d = false;
    C.android = C.android || {}; if (!(C.android.minWebViewVersion >= Y.android.enAzWebView)) { C.android.minWebViewVersion = Y.android.enAzWebView; d = true; }
    C.server = C.server || {}; if (!C.server.errorPath) { C.server.errorPath = 'kit/eski-webview.html'; d = true; }
    if (d) { r.push(['capacitor.config.json', 1]); if (!fark) fs.writeFileSync(cc, JSON.stringify(C, null, 2) + '\n'); }
  }
  const pb = path.join(kok, 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');
  if (fs.existsSync(pb)) {
    const eski = fs.readFileSync(pb, 'utf8'), hedef = Y.ios.enAzSurum, kucuk = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); return (x[0] - y[0]) || ((x[1] || 0) - (y[1] || 0)); };
    const yeni = eski.replace(/IPHONEOS_DEPLOYMENT_TARGET = ([0-9.]+);/g, (m, v) => kucuk(v, hedef) < 0 ? 'IPHONEOS_DEPLOYMENT_TARGET = ' + hedef + ';' : m);
    if (yeni !== eski) { r.push(['ios/App/App.xcodeproj/project.pbxproj', 1]); if (!fark) fs.writeFileSync(pb, yeni); }
  }
  return r;
}

// ---- benzetim: iOS 15'in anlamadığı bildirimleri sil (yedekler kalır), import map'i kaldır, uyum.js'i zorla
function benzet(kaynak, hedef) {
  fs.cpSync(kaynak, hedef, { recursive: true, filter: s => !/node_modules|\/\.git(\/|$)|\/android(\/|$)|\/ios(\/|$)/.test(s) });
  const YENI = [/(?<![\w-])-?(?:\d+\.?\d*|\.\d+)cq(?:min|max|w|h|i|b)\b/, /(?<![\w-])-?(?:\d+\.?\d*|\.\d+)[dsl]v(?:h|w|min|max)\b/, /color-mix\(/, /^\s*overflow(?:-[xy])?\s*:\s*clip\b/];
  let silinen = 0;
  for (const f of webDosyalari(hedef)) {
    if (f.endsWith('.css') || f.endsWith('.html')) {
      const sil = css => parcala(css).map((x, j, P) => x.t === 'bildirim' && !(P[j + 1] && P[j + 1].s === '{') && ozellik(x.s) && YENI.some(r => r.test(x.s)) ? (silinen++, '') : x.s).join('');
      let s = fs.readFileSync(f, 'utf8');
      if (f.endsWith('.css')) s = sil(s);
      else s = s.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, ic, z) => a + sil(ic) + z).replace(/<script type="importmap">[\s\S]*?<\/script>/i, '<!-- importmap kaldırıldı (benzetim) -->');
      fs.writeFileSync(f, s);
    }
  }
  return silinen;
}

if (require.main === module) {
  const a = process.argv.slice(2), deger = b => { const i = a.indexOf(b); return i >= 0 ? a[i + 1] : null; };
  const yer = a.filter((x, i) => !x.startsWith('--') && a[i - 1] !== '--benzet');
  if (!yer.length) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 18).map(s => s.replace(/^\/\/ ?/, '')).join('\n')); process.exit(2); }
  if (deger('--benzet')) { const n = benzet(path.resolve(yer[0]), path.resolve(deger('--benzet'))); console.log('benzetim: ' + deger('--benzet') + ' · ' + n + ' yeni bildirim silindi, import map kaldırıldı'); process.exit(0); }
  for (const k of yer) {
    const r = duzelt(k, { fark: a.includes('--fark'), kilitli: a.includes('--kilitli') });
    console.log('UYUM DÜZELT ' + path.basename(path.resolve(k)) + (a.includes('--fark') ? ' (fark)' : '') + ': ' + (r.length ? r.length + ' dosya, ' + r.reduce((t, x) => t + x[1], 0) + ' yedek' : 'değişiklik yok'));
    r.forEach(([f, n]) => console.log('  ' + f + ' · ' + n));
  }
}
module.exports = { yerliDuzelt, cssDuzelt, jsDuzelt, htmlDuzelt, duzelt, benzet, karisimYedek, parcala };
