#!/usr/bin/env node
// Yayın araçları sınaması (çekirdek 18): reklam-kur.js kimlikleri doğru yazar, yanlışları reddeder, geri alır;
// yayin-denetle.js mağaza ayarındaki örnek oyunu temiz bulur, bozuk ayarı yakalar.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const KAYNAK = path.join(__dirname, '../../cekirdek/yayin/dosyalar');
let hata = 0; const ok = (k, ad) => { console.log((k ? 'tamam  ' : 'HATA   ') + ad); if (!k) hata++; };

function ornek() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'zy-yayin-'));
  const yaz = (p, s) => { fs.mkdirSync(path.dirname(path.join(d, p)), { recursive: true }); fs.writeFileSync(path.join(d, p), s); };
  yaz('oyun/config.js', `window.GAMECFG = {
  id: 'ornek', DEV_TOOLS: false, DENEME_ALIM: false, TUM_ESYA: false,
  YASAL: { gizlilik: 'https://ornek.com/gizlilik', kosullar: '' }, SERVER: '', MAC: false,
  STORE: {
    test: false,
    products: {
      tam: 'com.alpaybora.ornek.tam',
      inci60: 'com.alpaybora.ornek.inci60'
    },
    ads: null   // açıklama
  }
};`);
  yaz('capacitor.config.json', JSON.stringify({ appId: 'com.alpaybora.ornek', android: { webContentsDebuggingEnabled: false } }));
  yaz('package.json', JSON.stringify({ version: '1.0.0' }));
  yaz('android/app/build.gradle', 'applicationId "com.alpaybora.ornek"\nversionCode 1\nversionName "1.0.0"\n');
  yaz('android/variables.gradle', 'ext {\n    targetSdkVersion = 36\n}\n');
  yaz('android/app/src/main/AndroidManifest.xml', '<uses-permission android:name="android.permission.RECORD_AUDIO" /><uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" /><meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-3940256099942544~3347511713"/>');
  yaz('ios/App/App/Info.plist', '<key>GADApplicationIdentifier</key>\n\t<string>ca-app-pub-3940256099942544~1458002511</string>\n<key>SKAdNetworkItems</key><key>NSUserTrackingUsageDescription</key><key>NSMicrophoneUsageDescription</key>');
  yaz('ios/App/App/PrivacyInfo.xcprivacy', '<plist/>');
  yaz('ios/App/App.xcodeproj/project.pbxproj', 'PRODUCT_BUNDLE_IDENTIFIER = com.alpaybora.ornek;\nMARKETING_VERSION = 1.0;\nIPHONEOS_DEPLOYMENT_TARGET = 15.0;\n');
  yaz('oyun/index.html', '<title>Örnek</title>');
  yaz('oyun/game/game.js', '// oyun');
  yaz('oyun/game/giris-ornek.js', "const k = 'Geliştirici Alpaybora';");
  yaz('oyun/game/ses/acilis.mp3', 'x');
  ['icon-1024.png', 'icon-512.png', 'icon-180.png'].forEach(f => yaz('oyun/' + f, 'x'));
  yaz('TELIF.md', 'Alpay Bora Altıntaş');
  yaz('docs/yayin.md', '#'); yaz('docs/urunler.csv', 'id');
  yaz('docs/MAGAZA.md', ['- **Ad (≤30):** `Örnek`', '- **Alt başlık (≤30):** `Kısa`', '- **Kısa açıklama (≤80):** `Kısa`',
    '- **Tanıtım metni (≤170):** `Kısa`', '- **Anahtar sözcükler (≤100):** `a,b`', '- **Name (≤30):** `Sample`', '- **Subtitle (≤30):** `Short`',
    '- **Keywords (≤100):** `a,b`', 'Reklam kuşağı var. Gizlilik: https://ornek.com/gizlilik'].join('\n'));
  fs.mkdirSync(path.join(d, 'tools'));
  ['yayin-denetle.js', 'reklam-kur.js'].forEach(f => fs.copyFileSync(path.join(KAYNAK, f), path.join(d, 'tools', f)));
  return d;
}
const kos = (d, arac, ...a) => spawnSync(process.execPath, [path.join(d, 'tools', arac), ...a], { encoding: 'utf8' });
const P = '8301625235583389';
const GECERLI = ['--ios-uygulama', `ca-app-pub-${P}~1111111111`, '--android-uygulama', `ca-app-pub-${P}~2222222222`,
  '--ios-kusak', `ca-app-pub-${P}/3333333333`, '--android-kusak', `ca-app-pub-${P}/4444444444`,
  '--ios-odullu', `ca-app-pub-${P}/5555555555`, '--android-odullu', `ca-app-pub-${P}/6666666666`];

const d = ornek();
let r = kos(d, 'yayin-denetle.js');
ok(r.status === 1 && /"Reklamsız oyun" ürünü listede/.test(r.stdout) && /BEKLİYOR/.test(r.stdout), 'denetim: reklamsız ürünü yokken hata, reklam kimliği beklemede');

r = kos(d, 'reklam-kur.js', ...GECERLI.map(x => x.replace(P, '3940256099942544')));
ok(r.status === 1 && /deneme kimliği/.test(r.stderr), 'reklam-kur: Google deneme kimlikleri reddedilir');
r = kos(d, 'reklam-kur.js', ...GECERLI.map(x => x.replace(P, '1234567890123456')));
ok(r.status === 1 && /Alpaybora AdMob hesabına/.test(r.stderr), 'reklam-kur: başka AdMob hesabının kimlikleri reddedilir');
r = kos(d, 'reklam-kur.js', ...GECERLI.slice(0, 2));
ok(r.status === 1 && /Eksik/.test(r.stderr), 'reklam-kur: eksik birim reddedilir');
const yanlis = GECERLI.slice(); yanlis[3] = `ca-app-pub-${P}~1111111111`;
r = kos(d, 'reklam-kur.js', ...yanlis);
ok(r.status === 1 && /iki ayrı uygulama/.test(r.stderr), 'reklam-kur: iOS ve Android aynı uygulama kimliği reddedilir');

r = kos(d, 'reklam-kur.js', ...GECERLI);
const cfg = fs.readFileSync(path.join(d, 'oyun/config.js'), 'utf8');
const w = {}; new Function('window', cfg)(w);
ok(r.status === 0 && w.GAMECFG.STORE.ads.ios.banner === `ca-app-pub-${P}/3333333333` && w.GAMECFG.STORE.ads.android.rewarded === `ca-app-pub-${P}/6666666666`, 'reklam-kur: birimler config.js\'e yazılır ve dosya çalışır');
ok(w.GAMECFG.STORE.products.reklamsiz === 'com.alpaybora.ornek.reklamsiz', 'reklam-kur: "Reklamsız oyun" ürünü eklenir');
ok(fs.readFileSync(path.join(d, 'ios/App/App/Info.plist'), 'utf8').includes(`ca-app-pub-${P}~1111111111`), 'reklam-kur: Info.plist uygulama kimliği');
ok(fs.readFileSync(path.join(d, 'android/app/src/main/AndroidManifest.xml'), 'utf8').includes(`ca-app-pub-${P}~2222222222`), 'reklam-kur: AndroidManifest uygulama kimliği');
r = kos(d, 'yayin-denetle.js');
ok(r.status === 0 && !/BEKLİYOR/.test(r.stdout), 'denetim: reklam açık örnek oyun temiz' + (r.status ? '\n' + r.stdout : ''));

// Güncelleme bilgisi: ilk sürümden sonraki sürüm notsuz gönderilemez (18 Aralık 2026)
{
  const yaz = (p, x) => fs.writeFileSync(path.join(d, p), x), oku = p => fs.readFileSync(path.join(d, p), 'utf8');
  const pkg0 = oku('package.json'), gr0 = oku('android/app/build.gradle'), pbx0 = oku('ios/App/App.xcodeproj/project.pbxproj'), oyun0 = oku('oyun/game/game.js');
  yaz('package.json', JSON.stringify({ version: '1.0.1' })); yaz('android/app/build.gradle', gr0.replace('1.0.0', '1.0.1')); yaz('ios/App/App.xcodeproj/project.pbxproj', pbx0.replace('= 1.0;', '= 1.0.1;'));
  r = kos(d, 'yayin-denetle.js');
  ok(r.status === 1 && /SORUN[^\n]*sürüm notu yazılı|HATA[^\n]*sürüm notu yazılı|✗[^\n]*sürüm notu yazılı|sürüm notu yazılı/.test(r.stdout), 'denetim: 1.0.1 sürüm notu yokken durur');
  yaz('oyun/game/game.js', oyun0 + "\nconst GAME = { surumNotu: () => ({ '1.0.0': [tx('Eski')] }) };");
  r = kos(d, 'yayin-denetle.js'); ok(r.status === 1, 'denetim: başka sürümün notu yetmez');
  yaz('oyun/game/game.js', oyun0 + "\nconst GAME = { surumNotu: () => ({ '1.0.1': [tx('Yeni sürüm çıkınca oyun haber verir.')] }) };");
  r = kos(d, 'yayin-denetle.js'); ok(r.status === 0, 'denetim: 1.0.1 sürüm notuyla temiz' + (r.status ? '\n' + r.stdout : ''));
  yaz('package.json', pkg0); yaz('android/app/build.gradle', gr0); yaz('ios/App/App.xcodeproj/project.pbxproj', pbx0); yaz('oyun/game/game.js', oyun0);
}

r = kos(d, 'reklam-kur.js', ...GECERLI);
const cfg2 = fs.readFileSync(path.join(d, 'oyun/config.js'), 'utf8');
ok(r.status === 0 && (cfg2.match(/reklamsiz:/g) || []).length === 1, 'reklam-kur: ikinci kez çalışınca ürün çiftlenmez');

r = kos(d, 'reklam-kur.js', '--kaldir');
const w2 = {}; new Function('window', fs.readFileSync(path.join(d, 'oyun/config.js'), 'utf8'))(w2);
ok(r.status === 0 && w2.GAMECFG.STORE.ads === null && fs.readFileSync(path.join(d, 'ios/App/App/Info.plist'), 'utf8').includes('3940256099942544'), 'reklam-kur --kaldir: reklam kapanır, deneme kimliği geri gelir');
r = kos(d, 'yayin-denetle.js');
ok(r.status === 0 && /BEKLİYOR/.test(r.stdout), 'denetim: reklam kapalıyken kod temiz, kimlik beklemede');

fs.writeFileSync(path.join(d, 'oyun/config.js'), fs.readFileSync(path.join(d, 'oyun/config.js'), 'utf8').replace('DENEME_ALIM: false', 'DENEME_ALIM: true'));
r = kos(d, 'yayin-denetle.js');
ok(r.status === 1 && /HATA\s+DENEME_ALIM/.test(r.stdout), 'denetim: DENEME_ALIM açıksa hata');
fs.writeFileSync(path.join(d, 'docs/MAGAZA.md'), '- **Ad (≤30):** `' + 'x'.repeat(31) + '`\n[gizlilik sayfasının adresi]');
r = kos(d, 'yayin-denetle.js');
ok(/uzunluk sınırında · 31 \/ 30/.test(r.stdout) && /HATA\s+gizlilik adresi yer tutucusu/.test(r.stdout), 'denetim: uzun mağaza alanı ve yer tutucu yakalanır');

// Yayından önce verilmiş adlar (çekirdek 20): App Store paket kimliği ve açılış dosyası ayar dosyasından
const pbxYol = path.join(d, 'ios/App/App.xcodeproj/project.pbxproj');
fs.writeFileSync(pbxYol, fs.readFileSync(pbxYol, 'utf8').replace('com.alpaybora.ornek;', 'com.eski.ornek;'));
fs.renameSync(path.join(d, 'oyun/game/giris-ornek.js'), path.join(d, 'oyun/game/giris-eski.js'));
r = kos(d, 'yayin-denetle.js');
ok(/HATA\s+iOS paket kimliği/.test(r.stdout) && /HATA\s+oyuna özel açılış sahnesi/.test(r.stdout), 'denetim: ayar yokken başka iOS kimliği ve açılış adı hata');
fs.writeFileSync(path.join(d, 'tavla-ortak.json'), JSON.stringify({ oyun: 'ornek', yayin: { iosKimlik: 'com.eski.ornek', giris: 'eski' } }));
r = kos(d, 'yayin-denetle.js');
ok(/tamam\s+iOS paket kimliği · com\.eski\.ornek/.test(r.stdout) && /tamam\s+oyuna özel açılış sahnesi · oyun\/game\/giris-eski\.js/.test(r.stdout), 'denetim: ayar dosyasındaki yayin alanı kabul edilir');
const manYol = path.join(d, 'android/app/src/main/AndroidManifest.xml');
fs.writeFileSync(manYol, fs.readFileSync(manYol, 'utf8').replace(/<uses-permission[^>]*RECORD_AUDIO[^>]*\/>/, ''));
r = kos(d, 'yayin-denetle.js');
ok(r.status === 1 && /HATA\s+Android mikrofon izni/.test(r.stdout), 'denetim: mikrofon izni yoksa hata');

fs.rmSync(d, { recursive: true, force: true });

// Masa oyunu düzeni (çekirdek 40): web kökte (yollar.web "."), mağaza sürümü ayrı derleme klasöründe (yayin.derleme)
const m = ornek();
fs.renameSync(path.join(m, 'oyun'), path.join(m, 'www'));
fs.writeFileSync(path.join(m, 'masalar.json'), JSON.stringify({ oyun: 'ornek', yollar: { kit: 'kit', oyun: 'game', web: '.', araclar: 'tools' }, yayin: { derleme: 'www', derlemeKomutu: 'npm run www -- --yayin' } }));
r = kos(m, 'yayin-denetle.js');
ok(/Ayarlar \(www\/config\.js\)/.test(r.stdout) && /tamam\s+oyuna özel açılış sahnesi · www\/game\/giris-ornek\.js/.test(r.stdout), 'masa: denetim derleme klasörünü (www) okur');
fs.renameSync(path.join(m, 'www'), path.join(m, 'web'));
r = kos(m, 'yayin-denetle.js');
ok(r.status === 1 && /www\/config\.js yok · önce mağaza derlemesini hazırla \(npm run www -- --yayin\)/.test(r.stdout), 'masa: derleme klasörü yoksa ne yapılacağını söyler');
fs.renameSync(path.join(m, 'web', 'config.js'), path.join(m, 'config.js'));
r = kos(m, 'reklam-kur.js', ...GECERLI);
const wm = {}; new Function('window', fs.readFileSync(path.join(m, 'config.js'), 'utf8'))(wm);
ok(r.status === 0 && wm.GAMECFG.STORE.ads.ios.banner === `ca-app-pub-${P}/3333333333`, 'masa: reklam-kur kökteki config.js\'e yazar (yollar.web ".")');
fs.rmSync(m, { recursive: true, force: true });

// 512 dosya sınırı yalnız web önizlemesinindir (karar 19 Aralık 2026): aşım bilgi verir, hata ya da bekleyen saymaz
const b = ornek();
const once = kos(b, 'yayin-denetle.js');
ok(/tamam\s+yayın dosya sayısı 512 sınırında/.test(once.stdout), '512: sınırın altında "tamam" yazar');
fs.mkdirSync(path.join(b, 'oyun/game/img/cok'), { recursive: true });
for (let i = 0; i < 520; i++) fs.writeFileSync(path.join(b, 'oyun/game/img/cok', i + '.webp'), 'x');
const sonra = kos(b, 'yayin-denetle.js');
ok(/bilgi\s+yayın dosya sayısı 512 üstünde: web önizlemesi yok/.test(sonra.stdout), '512: aşılınca bilgi verir');
ok(sonra.status === once.status && !/HATA\s+yayın dosya/.test(sonra.stdout) && (sonra.stdout.match(/BEKLİYOR/g) || []).length === (once.stdout.match(/BEKLİYOR/g) || []).length, '512: aşım hata ya da bekleyen saymaz');
fs.rmSync(b, { recursive: true, force: true });

// Çekirdek 61 · masa oyunları: derleme akışında yazılan kimlikler (YAYIN_CI=1) sahibin işidir, kod hatası değil
const c = ornek();
const wc = fs.readFileSync(path.join(c, 'oyun/config.js'), 'utf8').replace('test: false', 'test: true').replace('ads: null', "ads: { ios: { banner: 'ca-app-pub-3940256099942544/2934735716', rewarded: 'ca-app-pub-3940256099942544/1712485313' }, android: { banner: 'ca-app-pub-3940256099942544/6300978111', rewarded: 'ca-app-pub-3940256099942544/5224354917' } }")
  .replace("inci60: 'com.alpaybora.ornek.inci60'", "inci60: 'com.alpaybora.ornek.inci60', reklamsiz: 'com.alpaybora.ornek.reklamsiz'").replace('TUM_ESYA: false,', '').replace('MAC: false', 'RTC: {}');
fs.writeFileSync(path.join(c, 'oyun/config.js'), wc);
r = kos(c, 'yayin-denetle.js');
ok(r.status === 1 && /HATA\s+STORE\.test kapalı/.test(r.stdout) && /HATA\s+reklam birimleri gerçek/.test(r.stdout), 'masa: CI kipi dışında deneme reklamı hatadır');
fs.mkdirSync(path.join(c, 'assets'));
['icon-only', 'icon-foreground', 'icon-background', 'splash', 'splash-dark'].forEach(f => fs.writeFileSync(path.join(c, 'assets', f + '.png'), 'x'));
r = spawnSync(process.execPath, [path.join(c, 'tools/yayin-denetle.js')], { encoding: 'utf8', env: Object.assign({}, process.env, { YAYIN_CI: '1' }) });
ok(r.status === 0 && /BEKLİYOR STORE\.test açık/.test(r.stdout) && /BEKLİYOR reklam birimleri gerçek/.test(r.stdout) && /BEKLİYOR AdMob uygulama kimlikleri gerçek/.test(r.stdout), 'masa: CI kipinde deneme reklamı ve AdMob kimliği beklemede');
ok(/tamam\s+TUM_ESYA kapalı/.test(r.stdout) && /tamam\s+çevrimiçi maç yalnız sunucu varken açık/.test(r.stdout), 'masa: TUM_ESYA ve MAC anahtarı hiç yazılmamışsa kapalı sayılır');
fs.rmSync(path.join(c, 'assets/icon-only.png'));
r = spawnSync(process.execPath, [path.join(c, 'tools/yayin-denetle.js')], { encoding: 'utf8', env: Object.assign({}, process.env, { YAYIN_CI: '1' }) });
ok(r.status === 1 && /HATA\s+simge kaynağı assets\/icon-only\.png/.test(r.stdout), 'masa: simge kaynakları assets/ içinde aranır');
fs.rmSync(c, { recursive: true, force: true });

// Çekirdek 61 · magaza-belge.js: TANITIM.md tablosundan docs/MAGAZA.md; elle yazılmışa dokunmaz, sınırı aşanı yazmaz, çıktı denetimden geçer
{
  const g = ornek(), MB = path.join(__dirname, '..', 'magaza-belge.js'), gc = path.join(g, 'oyun/config.js');
  fs.writeFileSync(gc, fs.readFileSync(gc, 'utf8').replace("inci60: 'com.alpaybora.ornek.inci60'", "inci60: 'com.alpaybora.ornek.inci60', reklamsiz: 'com.alpaybora.ornek.reklamsiz'"));
  const uzun = 'Uzun açıklama.\n\nİkinci paragraf.';
  const tanitim = (ad) => ['# Örnek', '## 2. Mağaza metinleri', '| Alan | TR | EN |', '|---|---|---|',
    `| Ad (≤30) | ${ad} | Sample: Test |`, '| Alt başlık, App Store (≤30) | Kısa | Short |', '| Tanıtım metni, App Store (≤170) | Tanıtım | Promo |',
    '| Kısa açıklama, Google Play (≤80) | Kısa açıklama | Short description |', '| Anahtar sözcükler, App Store (≤100) | a,b | a,b |', '',
    '### Uzun açıklama · TR', '', uzun, '', '### Uzun açıklama · EN', '', 'Long.', '', '### Yenilikler', '', '- TR: İlk sürüm.', '- EN: First release.', '', '## 3. Ekran'].join('\n');
  fs.writeFileSync(path.join(g, 'TANITIM.md'), tanitim('Örnek: Deneme'));
  const elle = fs.readFileSync(path.join(g, 'docs/MAGAZA.md'), 'utf8');
  const mb = (...a) => spawnSync(process.execPath, [MB, g, ...a], { encoding: 'utf8' });
  ok(mb().status !== 0 && fs.readFileSync(path.join(g, 'docs/MAGAZA.md'), 'utf8') === elle, 'magaza-belge: elle yazılmış MAGAZA.md --zorla olmadan korunur');
  const r = mb('--zorla'), M = fs.readFileSync(path.join(g, 'docs/MAGAZA.md'), 'utf8');
  ok(r.status === 0 && M.includes('`Örnek: Deneme`') && M.includes('`Sample: Test`') && M.includes(uzun) && M.includes('https://ornek.com/gizlilik'), 'magaza-belge: tablo biçimi okunur, gizlilik adresi config.js\'ten');
  const yd = kos(g, 'yayin-denetle.js'); if (yd.status) console.log(yd.stdout.split('\n').filter(x => /HATA/.test(x)).join('\n'));
  ok(yd.status === 0, 'magaza-belge: üretilen belge yayın denetiminden geçer');
  ok(mb().status === 0, 'magaza-belge: kendi ürettiği belgeyi yeniden yazar');
  fs.writeFileSync(path.join(g, 'TANITIM.md'), tanitim('Örnek: Otuz harften uzun bir uygulama adı'));
  const r2 = mb();
  ok(r2.status !== 0 && /ad 4\d \/ 30/.test(r2.stdout) && fs.readFileSync(path.join(g, 'docs/MAGAZA.md'), 'utf8') === M, 'magaza-belge: sınırı aşan ad yazılmaz');
  fs.rmSync(g, { recursive: true, force: true });
}

// Çekirdek 61 · native_ayar.py: imza ön eki ayardan, mikrofon izni, PrivacyInfo Xcode kaynaklarında, iOS 15.5; ikinci çalıştırma aynı sonucu verir
const py = spawnSync('python3', ['--version']);
if (py.status === 0) {
  const n = fs.mkdtempSync(path.join(os.tmpdir(), 'zy-native-'));
  const yz = (p, s) => { fs.mkdirSync(path.dirname(path.join(n, p)), { recursive: true }); fs.writeFileSync(path.join(n, p), s); };
  yz('package.json', JSON.stringify({ version: '1.2.0' }));
  yz('masalar.json', JSON.stringify({ oyun: 'ornek', yayin: { imza: 'ORN' } }));
  yz('android/app/src/main/AndroidManifest.xml', '<manifest><application></application>\n    <uses-permission android:name="android.permission.INTERNET" />\n</manifest>');
  yz('android/app/build.gradle', 'android {\n    defaultConfig {\n        versionCode 1\n        versionName "1.0"\n    }\n    buildTypes {\n        release {\n            minifyEnabled false\n        }\n    }\n}\n');
  yz('ios/App/App/Info.plist', '<plist>\n<dict>\n</dict>\n</plist>');
  yz('ios/App/App.xcodeproj/project.pbxproj', ['/* Begin PBXBuildFile section */', '/* End PBXBuildFile section */', '/* Begin PBXFileReference section */', '/* End PBXFileReference section */',
    '\t\t\t\t504EC3131FED79650016851F /* Info.plist */,', '\t\t504EC3021FED79650016851F /* Resources */ = {', '\t\t\tisa = PBXResourcesBuildPhase;', '\t\t\tfiles = (', '\t\t\t);',
    'IPHONEOS_DEPLOYMENT_TARGET = 15.0;', 'MARKETING_VERSION = 1.0;', 'CURRENT_PROJECT_VERSION = 1;'].join('\n'));
  fs.mkdirSync(path.join(n, 'tools')); fs.copyFileSync(path.join(KAYNAK, 'native_ayar.py'), path.join(n, 'tools/native_ayar.py'));
  const na = a => spawnSync('python3', [path.join(n, 'tools/native_ayar.py'), a], { encoding: 'utf8', env: Object.assign({}, process.env, { YAPI: '7' }) });
  ok(na('android').status === 0 && na('ios').status === 0, 'native_ayar: Android ve iOS ayarı çalışır');
  const oku1 = p => fs.readFileSync(path.join(n, p), 'utf8');
  const man = oku1('android/app/src/main/AndroidManifest.xml'), gr = oku1('android/app/build.gradle'), pl = oku1('ios/App/App/Info.plist'), pb = oku1('ios/App/App.xcodeproj/project.pbxproj');
  ok(/RECORD_AUDIO/.test(man) && /MODIFY_AUDIO_SETTINGS/.test(man) && /NSMicrophoneUsageDescription/.test(pl), 'native_ayar: mikrofon izni ve açıklaması');
  ok(/System\.getenv\("ORN_KEYSTORE"\)/.test(gr) && /versionCode 7/.test(gr) && /versionName "1\.2\.0"/.test(gr), 'native_ayar: imza ön eki ayardan, sürüm package.json\'dan');
  ok(fs.existsSync(path.join(n, 'ios/App/App/PrivacyInfo.xcprivacy')) && (pb.match(/PrivacyInfo\.xcprivacy in Resources/g) || []).length === 2 && /IPHONEOS_DEPLOYMENT_TARGET = 15\.5;/.test(pb), 'native_ayar: PrivacyInfo kaynaklarda, iOS en düşük 15.5');
  na('android'); na('ios');
  ok(oku1('android/app/src/main/AndroidManifest.xml') === man && oku1('ios/App/App.xcodeproj/project.pbxproj') === pb && oku1('ios/App/App/Info.plist') === pl, 'native_ayar: ikinci çalıştırma bir şey eklemez');
  fs.writeFileSync(path.join(n, 'masalar.json'), JSON.stringify({ oyun: 'ornek' }));
  ok(spawnSync('python3', [path.join(n, 'tools/native_ayar.py'), 'android'], { encoding: 'utf8', env: Object.assign({}, process.env, { IMZA_ONEK: '' }) }).status !== 0, 'native_ayar: imza ön eki yoksa durur');
  fs.rmSync(n, { recursive: true, force: true });
} else console.log('atlandı native_ayar (python3 yok)');
console.log(hata ? hata + ' HATA' : 'Yayın araçları sınaması temiz.');
process.exit(hata ? 1 : 0);
