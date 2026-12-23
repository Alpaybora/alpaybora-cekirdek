// Eski cihaz uyumu sınaması: uyum-duzelt.js dönüşümleri, ikinci çalıştırmada değişiklik olmaması, uyum-denetle.js kararları,
// yerli ayarlar (capacitor minWebViewVersion + errorPath, iOS dağıtım hedefi) ve uyum.js dolgularının sözdizimi.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm');
const U = require('../uyum-duzelt.js'), D = require('../uyum-denetle.js');
let kotu = 0; const bak = (k, m) => { console.log((k ? 'tamam  ' : 'HATA   ') + m); if (!k) kotu++; };

// 1. CSS dönüşümleri
const c1 = U.cssDuzelt('.a{width:min(100cqw,40cqh);height:100dvh;overflow:clip;text-overflow:clip}').css;
bak(/\/\*uyum\*\/width:min\(calc\(100 \* var\(--cqw, 1vw\)\),calc\(40 \* var\(--cqh, 1vh\)\)\);width:min\(100cqw,40cqh\)/.test(c1), 'css: cq birimine var(--cqX) yedeği, asıl bildirim yerinde');
bak(/\/\*uyum\*\/height:100vh;height:100dvh/.test(c1), 'css: dvh → vh yedeği');
bak(/\/\*uyum\*\/overflow:hidden;overflow:clip/.test(c1), 'css: overflow clip → hidden yedeği');
bak(!/\/\*uyum\*\/text-overflow/.test(c1), 'css: text-overflow:clip dokunulmaz');
bak(U.cssDuzelt(c1).n === 0, 'css: ikinci çalıştırma değişiklik yapmaz');
bak(U.karisimYedek('color-mix(in srgb, #fff 70%, #000)') === '#fff', 'color-mix: %70 → ilk renk');
bak(U.karisimYedek('color-mix(in srgb, #fff 30%, #000)') === '#000', 'color-mix: %30 → ikinci renk');
bak(U.karisimYedek('color-mix(in srgb, red 20%, transparent)') === 'transparent', 'color-mix: saydama hafif karışım → transparent');
const c2 = U.cssDuzelt('.b{backdrop-filter:blur(4px)}.c{container-type:size}').css;
bak(/-webkit-backdrop-filter:blur\(4px\)/.test(c2), 'css: backdrop-filter için -webkit- öneki');
bak(/container-type:size;--uyum-kap:1/.test(c2), 'css: container-type yanına --uyum-kap işareti');
bak(U.cssDuzelt(c2).n === 0, 'css: önek ve işaret ikinci kez eklenmez');

// var() ile yazılan yeni özellik: önündeki yedek eski motorda işlemez (bildirim hesaplanırken geçersiz olur)
const c3 = U.cssDuzelt('@media (min-width:1px){.gb,.x{width:min(100cqw,calc(100cqh - var(--m)));--gw:10cqw;background:color-mix(in srgb,var(--a) 70%,#000);background-size:cover;max-height:calc(100dvh - var(--b));color:red}}').css;
bak(!/\dcq/.test(c3) && /width:min\(calc\(100 \* var\(--cqw, 1vw\)\)/.test(c3) && /--gw:calc\(10 \* var\(--cqw, 1vw\)\)/.test(c3), 'css: var() ile cq birimi yalnız değişkenle yazılır');
bak(/\/\*uyum\*\/background:var\(--a\);background-size:cover;\/\*uyum\*\/max-height:calc\(100vh - var\(--b\)\);color:red\}\/\*uyum\*\/@supports [^{]*color-mix[^{]*\{\.gb,\.x\{background:color-mix\(in srgb,var\(--a\) 70%,#000\);background-size:cover;max-height:calc\(100dvh - var\(--b\)\)\}\}\}/.test(c3), 'css: var() ile color-mix ve dvh @supports kuralına taşınır, ayrıntı bildirimi sıfırlanmaz');
bak(U.cssDuzelt(c3).n === 0 && U.cssDuzelt(c3).css === c3, 'css: taşınmış kural ikinci çalıştırmada değişmez');
bak(U.cssDuzelt('.g{/*uyum*/width:calc(1 * var(--cqw, 1vw) + var(--q));width:calc(1cqw + var(--q))}').css === '.g{/*uyum*/width:calc(calc(1 * var(--cqw, 1vw)) + var(--q))}', 'css: işlemeyen eski yedek çifti onarılır');

// 2. JS ve HTML
const j = U.jsDuzelt("import * as THREE from 'three';\nconst m = await import('three');", '/o/kit/3b/goster.js', '/o/kit/three.module.min.js');
bak(j.n === 2 && /from '\.\.\/three\.module\.min\.js'/.test(j.js) && /import\('\.\.\/three\.module\.min\.js'\)/.test(j.js), "js: 'three' göreli yola çevrilir (import map gerekmez)");

// 3. Sahte oyunda uçtan uca: düzelt → denetle → benzet
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'uyum-'));
const yaz = (p, s) => { fs.mkdirSync(path.dirname(path.join(d, p)), { recursive: true }); fs.writeFileSync(path.join(d, p), s); };
yaz('oyun/index.html', '<html><head><meta charset="utf-8"><script type="importmap">{"imports":{"three":"./kit/three.module.min.js"}}</script><link rel="stylesheet" href="game/game.css"></head><body></body></html>');
yaz('oyun/kit/uyum.js', '');
yaz('oyun/kit/three.module.min.js', 'export const X=1;');
yaz('oyun/game/game.css', '#stage{container-type:size}.gb{width:min(100cqw,180cqh);background:color-mix(in srgb,#123 80%,#fff)}');
yaz('oyun/game/sahne.js', "import * as THREE from 'three';");
yaz('capacitor.config.json', JSON.stringify({ appId: 'com.alpaybora.deneme', webDir: 'oyun' }));
yaz('ios/App/App.xcodeproj/project.pbxproj', 'IPHONEOS_DEPLOYMENT_TARGET = 15.0;\nIPHONEOS_DEPLOYMENT_TARGET = 15.0;');
const sus = console.log; console.log = () => {};
const once = D.denetle(d).kiran.length;
U.duzelt(d);
const sonra = D.denetle(d).kiran.length;
console.log = sus;
bak(once > 0 && sonra === 0, 'denetle: düzeltmeden önce kırıcı var (' + once + '), sonra yok');
bak(/<script src="kit\/uyum\.js"><\/script>[^\n]*\n<script type="importmap"/.test(fs.readFileSync(path.join(d, 'oyun/index.html'), 'utf8')), 'html: uyum.js ilk betik olarak girer');
const cap = JSON.parse(fs.readFileSync(path.join(d, 'capacitor.config.json'), 'utf8'));
bak(cap.android && cap.android.minWebViewVersion >= 105 && cap.server && cap.server.errorPath === 'kit/eski-webview.html', 'yerli: Android minWebViewVersion ve eski WebView sayfası');
bak(!/= 15\.0;/.test(fs.readFileSync(path.join(d, 'ios/App/App.xcodeproj/project.pbxproj'), 'utf8')), 'yerli: iOS dağıtım hedefi yükseltildi');
console.log = () => {}; const ikinci = U.duzelt(d); console.log = sus;
bak(!ikinci || (ikinci.n || 0) === 0 || (Array.isArray(ikinci) && ikinci.length === 0), 'düzelt: ikinci çalıştırma değişiklik yapmaz');
const b = path.join(d, 'benzet'); console.log = () => {}; U.benzet(path.join(d, 'oyun'), b); console.log = sus;
const bcss = fs.readFileSync(path.join(b, 'game/game.css'), 'utf8'), bhtml = fs.readFileSync(path.join(b, 'index.html'), 'utf8');
bak(!/cqw|cqh|color-mix/.test(bcss.replace(/var\(--cq\w+/g, '')) && !/type="importmap"/.test(bhtml), 'benzet: yeni özellikler ve import map silinir (iOS 15 benzetimi)');
fs.rmSync(d, { recursive: true, force: true });

// 4. uyum.js: sözdizimi ve dolgular (sahte pencerede)
const kod = fs.readFileSync(path.join(__dirname, '../../cekirdek/kit/dosyalar/uyum.js'), 'utf8');
try {
  const pencere = { document: { readyState: 'complete', addEventListener() {}, querySelectorAll: () => [], styleSheets: [], head: { appendChild() {} }, createElement: () => ({}) }, location: { search: '' }, CSS: { supports: () => true }, addEventListener() {}, setTimeout, clearTimeout };
  pencere.window = pencere; pencere.self = pencere;
  const ctx = vm.createContext(pencere); vm.runInContext(kod, ctx);
  bak(ctx.UYUM && ctx.UYUM.kapsayici === false, 'uyum.js: yeni tarayıcıda kapsayıcı yedeği kapalı kalır');
  bak(vm.runInContext('[1,2,3].at(-1) === 3 && [1,2,3].findLast(x => x < 3) === 2', ctx), 'uyum.js: dizi dolguları çalışır');
} catch (e) { bak(false, 'uyum.js: sahte pencerede çalışmadı: ' + e.message); }

console.log(kotu ? kotu + ' HATA' : 'uyum sınaması temiz');
process.exit(kotu ? 1 : 0);
