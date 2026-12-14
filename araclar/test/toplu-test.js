// toplu.js sınaması: seçim (aile, oyun, hariç), prototiplerin atlanması, ad noktalarına yazma (geçici sahte oyunda).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const T = require('../toplu.js');
let kotu = 0; const bak = (k, m) => { console.log((k ? 'tamam  ' : 'HATA   ') + m); if (!k) kotu++; };
const o = (a) => T.argumanlar(a.split(' ').filter(Boolean));

const tavla = T.sec(o('liste --aile tavla')), masa = T.sec(o('liste --aile masa'));
bak(tavla.length > 0 && tavla.every(g => g.aile === 'tavla'), 'seçim: --aile tavla yalnız tavla oyunları (' + tavla.length + ')');
bak(masa.length > 0 && masa.every(g => g.aile === 'masa'), 'seçim: --aile masa yalnız masa oyunları (' + masa.length + ')');
bak(T.sec(o('liste --oyun gulbaha,hapis')).map(g => g.id).join() === 'gulbaha,hapis', 'seçim: --oyun');
bak(!T.sec(o('liste --aile tavla --haric gulbaha')).some(g => g.id === 'gulbaha'), 'seçim: --haric');
let hata = ''; try { T.sec(o('liste --aile masa --oyun gulbaha')); } catch (e) { hata = e.message; }
bak(/Kayıtta/.test(hata), 'seçim: başka ailedeki oyun istenince hata');
const hepsi = T.sec(o('liste'));
bak(hepsi.every(g => g.ad && g.aile && g.kurulum && g.klasor && g.depo && g.durum), 'kayıt: her oyunda ad, aile, kurulum, durum, klasor, depo');
bak(['gulbaha', 'tintema'].every(id => /^yayında/.test(hepsi.find(g => g.id === id).durum)), 'kayıt: yayındaki oyunlar (Gulbaha, Tintema) yayında yazılı');
bak(new Set(hepsi.map(g => g.id)).size === hepsi.length && new Set(hepsi.map(g => g.klasor)).size === hepsi.length, 'kayıt: kimlik ve klasör tekil');

// Sahte oyun: ad noktaları
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'toplu-'));
const yaz = (p, s) => { fs.mkdirSync(path.dirname(path.join(d, p)), { recursive: true }); fs.writeFileSync(path.join(d, p), s); };
yaz('oyun.json', '{ "oyun": "deneme", "ad": "Eski", "aile": "tavla", "yollar": { "kit": "oyun/kit", "oyun": "oyun/game", "web": "oyun", "araclar": "tools" } }');
yaz('oyun/index.html', '<html><head><title>Eski</title></head></html>');
yaz('oyun/icon.svg', '<svg><title>Eski</title></svg>');
yaz('oyun/game/game.js', "  window.GAME = {\n    name: 'ESKI',\n    ek: { ad: 'Eski', seviye: 4 },\n  };\n  // kurallar: Eski'de pullar…\n");
yaz('android/app/src/main/res/values/strings.xml', '<resources>\n    <string name="app_name">Eski</string>\n    <string name="title_activity_main">Eski</string>\n</resources>');
yaz('capacitor.config.json', '{\n  "appId": "com.alpaybora.deneme",\n  "appName": "Eski",\n  "webDir": "www"\n}');
yaz('ios/App/App/Info.plist', '<dict>\n\t<key>CFBundleDisplayName</key>\n\t<string>Eski</string>\n</dict>');
const g = { id: 'deneme', ad: 'Yeni & Ad', aile: 'tavla' };
const f = T.adYaz(d, g, true);
bak(/değişecek/.test(f.not) && fs.readFileSync(path.join(d, 'oyun/index.html'), 'utf8').includes('Eski'), 'ad --fark: dosyalara yazmaz');
T.adYaz(d, g, false);
const oku = p => fs.readFileSync(path.join(d, p), 'utf8');
bak(oku('oyun/index.html').includes('<title>Yeni &amp; Ad</title>'), 'ad: index.html başlığı (XML kaçışlı)');
bak(oku('oyun/icon.svg').includes('<title>Yeni &amp; Ad</title>'), 'ad: icon.svg');
bak(/app_name">Yeni &amp; Ad</.test(oku('android/app/src/main/res/values/strings.xml')) && /title_activity_main">Yeni &amp; Ad</.test(oku('android/app/src/main/res/values/strings.xml')), 'ad: Android strings.xml');
bak(JSON.parse(oku('capacitor.config.json')).appName === 'Yeni & Ad', 'ad: capacitor.config.json');
bak(oku('ios/App/App/Info.plist').includes('<string>Yeni &amp; Ad</string>'), 'ad: iOS Info.plist');
bak(oku('oyun/game/game.js').includes("name: 'YENİ & AD'") && oku('oyun/game/game.js').includes("ek: { ad: 'Yeni & Ad'"), 'ad: GAME.name (Türkçe büyük harf) ve ek.ad');
bak(oku('oyun/game/game.js').includes("kurallar: Eski'de"), 'ad: kural metnindeki oyun türü adına dokunmaz');
bak(JSON.parse(oku('oyun.json')).ad === 'Yeni & Ad', 'ad: oyun.json');
bak(/zaten/.test(T.adYaz(d, g, false).not), 'ad: ikinci çalıştırmada değişiklik yok');
bak(T.adYaz(d, Object.assign({}, g, { oyunAdi: 'Özel' }), false) && oku('oyun/game/game.js').includes("name: 'Özel'"), 'ad: oyunAdi verilirse GAME.name onu alır');
yaz('package.json', '{ "scripts": { "test": "node t.js" } }');
bak(T.sinamaKomutu(d) === 'npm test --silent', 'sınama komutu: package.json test betiği');
fs.rmSync(d, { recursive: true, force: true });

console.log(kotu ? kotu + ' sınama düştü' : 'Toplu işlem sınaması temiz.');
process.exit(kotu ? 1 : 0);
