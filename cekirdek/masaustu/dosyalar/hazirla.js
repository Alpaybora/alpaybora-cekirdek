#!/usr/bin/env node
// Masaüstü paketini hazırlar (Mac ve Windows). Ortak dosya: alpaybora-cekirdek/cekirdek/masaustu; oyunda elle değiştirilmez.
//   node masaustu/hazirla.js            → masaustu/web (oyunun web dosyaları), src-tauri/tauri.conf.json, msix/AppxManifest.xml
//   node masaustu/hazirla.js --denetle  → yalnız ayarları denetler (eksikse 1 ile çıkar)
//   node masaustu/hazirla.js --simge    → simge kaynağının yolu (masaustu.simge, yoksa <web>/icon-1024.png)
// Oyunun ayarı: oyun.json, masalar.json ya da tavla-ortak.json içindeki "masaustu" bölümü; sürüm package.json'dan.
//   "masaustu": { "ad": "Gulbaha", "kimlik": "com.gulbaha.gulbaha", "kategori": "BoardGame", "pencere": [1280, 800],
//                 "windows": { "kimlik": "<Partner Center Package/Identity/Name>", "yayinci": "CN=<Publisher>", "yayinciAd": "Alpaybora" } }
// "kimlik" mobil paket kimliğiyle aynı olmalıdır: Mac, iPhone/iPad ile aynı App Store kaydına eklenir ve ürünler ortak olur.
// Windows kimlik ve yayıncı Partner Center'da ad ayrılınca verilir ("Ürün kimliği" sayfası). Boşken Windows mağaza paketi üretilmez.
'use strict';
const fs = require('fs'), path = require('path');
const BURA = __dirname, KOK = path.resolve(BURA, '..');
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const denetle = process.argv.includes('--denetle');
const simge = process.argv.includes('--simge');   // yalnız simge kaynağının yolunu yazar (iş akışı: tauri icon)

function ayar() {
  for (const ad of ['oyun.json', 'masalar.json', 'tavla-ortak.json']) {
    const f = path.join(KOK, ad); if (!fs.existsSync(f)) continue;
    const A = json(f), web = (A.yollar && A.yollar.web) || (ad === 'tavla-ortak.json' ? 'oyun' : '.');
    return { dosya: ad, oyun: A.oyun || A.id, web, M: A.masaustu || null };
  }
  throw new Error('oyun.json, masalar.json ya da tavla-ortak.json bulunamadı');
}
const A = ayar(), M = A.M || {}, W = M.windows || {};
const pkg = fs.existsSync(path.join(KOK, 'package.json')) ? json(path.join(KOK, 'package.json')) : {};
const surum = String(M.surum || pkg.version || '1.0.0');
const eksik = [];
if (!A.M) eksik.push(A.dosya + ' içinde "masaustu" bölümü');
if (!M.ad) eksik.push('masaustu.ad');
if (!/^[a-z0-9]+(\.[a-z0-9-]+)+$/i.test(M.kimlik || '')) eksik.push('masaustu.kimlik (ör. com.alpaybora.oyun; mobil paket kimliğiyle aynı)');
if (!/^\d+\.\d+\.\d+$/.test(surum)) eksik.push('sürüm (package.json "version", x.y.z)');
const windowsHazir = !!(W.kimlik && /^CN=/.test(W.yayinci || ''));
if (eksik.length) { console.error('MASAÜSTÜ: eksik → ' + eksik.join('; ')); process.exit(1); }
if (simge) { console.log(path.relative(process.cwd(), path.resolve(KOK, M.simge || path.join(A.web, 'icon-1024.png')))); process.exit(0); }
if (denetle) {
  console.log('MASAÜSTÜ ' + M.ad + ' ' + surum + ' · ' + M.kimlik + ' · Windows mağaza kimliği: ' + (windowsHazir ? W.kimlik : 'yok (Partner Center bekleniyor)'));
  process.exit(0);
}

// 1. Web dosyaları: mobil paketteki gibi (www.js) araçlar, sınamalar, dil kaynakları ve yerli projeler dışarıda.
const KAYNAK = path.resolve(KOK, A.web), HEDEF = path.join(BURA, 'web');
const ATLA = new Set(['tools', 'tests', 'node_modules', 'android', 'ios', 'masaustu', 'www', 'docs', 'prototip', 'magaza-gorselleri', 'kaynak']);
const ATLA_YOL = new Set([path.join(KAYNAK, 'kit', 'lang'), path.join(KAYNAK, 'game', 'lang')]);
fs.rmSync(HEDEF, { recursive: true, force: true });
let n = 0;
(function kopya(a, b) {
  fs.mkdirSync(b, { recursive: true });
  for (const f of fs.readdirSync(a)) {
    if (ATLA.has(f) || f.startsWith('.')) continue;
    const s = path.join(a, f), d = path.join(b, f); if (ATLA_YOL.has(s)) continue;
    if (fs.statSync(s).isDirectory()) { kopya(s, d); continue; }
    if (a === KAYNAK && /\.(md|py|sh)$/i.test(f)) continue;   // kök klasördeki belge ve betikler pakete girmez
    fs.copyFileSync(s, d); n++;
  }
})(KAYNAK, HEDEF);
if (!fs.existsSync(path.join(HEDEF, 'index.html'))) { console.error('MASAÜSTÜ: ' + A.web + '/index.html yok'); process.exit(1); }

// 2. Tauri ayarı
const [gen, yuk] = M.pencere || [1280, 800];
const conf = {
  $schema: 'https://schema.tauri.app/config/2',
  productName: M.ad,
  mainBinaryName: A.oyun || 'oyun',
  version: surum,
  identifier: M.kimlik,
  build: { frontendDist: '../web' },
  app: {
    withGlobalTauri: true,
    windows: [{ label: 'main', title: M.ad, width: gen, height: yuk, minWidth: 360, minHeight: 560, resizable: true, center: true }],
    security: { csp: null }
  },
  bundle: {
    active: true,
    targets: 'all',
    publisher: 'Alpaybora',
    copyright: '© Alpay Bora Altıntaş',
    category: M.kategori || 'BoardGame',
    shortDescription: M.ad,
    icon: ['icons/32x32.png', 'icons/128x128.png', 'icons/128x128@2x.png', 'icons/icon.icns', 'icons/icon.ico'],
    macOS: { minimumSystemVersion: '13.0', entitlements: './Entitlements.plist' },
    windows: { webviewInstallMode: { type: 'downloadBootstrapper' }, nsis: { installMode: 'currentUser', languages: ['Turkish', 'English'] } }
  }
};
fs.writeFileSync(path.join(BURA, 'src-tauri', 'tauri.conf.json'), JSON.stringify(conf, null, 2) + '\n');

// 3. Windows MSIX bildirimi (Microsoft Store). Tam güven (runFullTrust): Microsoft Store ödeme penceresi kum havuzlu (AppContainer)
// paketlerde "Invalid window" hatası verir; tam güvende çalışır.
const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const msix = `<?xml version="1.0" encoding="utf-8"?>
<!-- masaustu/hazirla.js üretir; elle değiştirme. Kimlik ve yayıncı Partner Center'dan (${A.dosya} → masaustu.windows). -->
<Package xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
  xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
  xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
  IgnorableNamespaces="uap rescap">
  <Identity Name="${xml(W.kimlik || 'BEKLIYOR.' + (A.oyun || 'oyun'))}" Publisher="${xml(W.yayinci || 'CN=BEKLIYOR')}" Version="${surum}.0" ProcessorArchitecture="x64" />
  <Properties>
    <DisplayName>${xml(M.ad)}</DisplayName>
    <PublisherDisplayName>${xml(W.yayinciAd || 'Alpaybora')}</PublisherDisplayName>
    <Logo>Assets\\StoreLogo.png</Logo>
  </Properties>
  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.17763.0" MaxVersionTested="10.0.26100.0" />
  </Dependencies>
  <Resources>
    <Resource Language="tr-tr" />
    <Resource Language="en-us" />
  </Resources>
  <Applications>
    <Application Id="App" Executable="${xml(A.oyun || 'oyun')}.exe" EntryPoint="Windows.FullTrustApplication">
      <uap:VisualElements DisplayName="${xml(M.ad)}" Description="${xml(M.ad)}" BackgroundColor="transparent"
        Square150x150Logo="Assets\\Square150x150Logo.png" Square44x44Logo="Assets\\Square44x44Logo.png" />
    </Application>
  </Applications>
  <Capabilities>
    <Capability Name="internetClient" />
    <rescap:Capability Name="runFullTrust" />
    <DeviceCapability Name="microphone" />
  </Capabilities>
</Package>
`;
fs.mkdirSync(path.join(BURA, 'msix'), { recursive: true });
fs.writeFileSync(path.join(BURA, 'msix', 'AppxManifest.xml'), msix);
console.log('MASAÜSTÜ ' + M.ad + ' ' + surum + ': ' + n + ' web dosyası, tauri.conf.json, AppxManifest.xml' + (windowsHazir ? '' : ' (Windows kimliği bekleniyor: mağaza paketi üretilmez)'));
