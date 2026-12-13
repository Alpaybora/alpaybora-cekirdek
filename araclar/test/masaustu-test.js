// Masaüstü sürümü sınaması (çekirdek 23): modülün dosyaları, hazirla.js (Tauri ayarı, MSIX bildirimi, denetim),
// kit/native.js masaüstü ödeme köprüsü (sahte Tauri ve sahte mağaza ile: satın alma, teslim, tekrar verilmeme,
// Windows'ta tüketilen ürünün bildirilmesi, mağazaya ulaşılamayınca satışın kapanması, reklamsız ürünün satılmaması).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm'), cp = require('child_process');
const KOK = path.join(__dirname, '../..');
let kotu = 0; const bak = (k, m) => { console.log((k ? 'tamam  ' : 'HATA   ') + m); if (!k) kotu++; };

// 1. Modül dosyaları
const M = JSON.parse(fs.readFileSync(path.join(KOK, 'cekirdek/masaustu/modul.json'), 'utf8'));
bak(M.dosyalar.every(d => fs.existsSync(path.join(KOK, 'cekirdek/masaustu/dosyalar', d.kaynak))), 'modül: bütün kaynak dosyalar var (' + M.dosyalar.length + ')');
bak(M.dosyalar.every(d => !/^\{kok\}|^\.\//.test(d.hedef)), 'modül: hedefler oyun köküne göre yazılı');
const cargo = fs.readFileSync(path.join(KOK, 'cekirdek/masaustu/dosyalar/src-tauri/Cargo.toml'), 'utf8'), kilit = fs.readFileSync(path.join(KOK, 'cekirdek/masaustu/dosyalar/src-tauri/Cargo.lock'), 'utf8');
const iap = (/tauri-plugin-iap = (?:"=([\w.-]+)"|\{[^}]*rev = "([0-9a-f]{40})")/.exec(cargo) || []);
bak(!!(iap[1] || iap[2]) && kilit.includes(iap[1] ? 'name = "tauri-plugin-iap"\nversion = "' + iap[1] + '"' : 'tauri-plugin-iap?rev=' + iap[2]), 'Cargo: ödeme eklentisi sabit (sürüm ya da commit) ve kilitte aynı (' + (iap[1] || iap[2].slice(0, 7)) + ')');
const winSurum = (kilit.match(/\nname = "windows"\nversion = "([\d.]+)"/g) || []).length;
bak(winSurum <= 1, 'Cargo: tek windows kütüphanesi sürümü (Tauri ile ödeme eklentisi uyuşur)');

// 2. hazirla.js (sahte oyunda)
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'masaustu-'));
const yaz = (p, s) => { fs.mkdirSync(path.dirname(path.join(d, p)), { recursive: true }); fs.writeFileSync(path.join(d, p), s); };
const hz = path.join(d, 'masaustu/hazirla.js');
yaz('masaustu/hazirla.js', fs.readFileSync(path.join(KOK, 'cekirdek/masaustu/dosyalar/hazirla.js')));
fs.mkdirSync(path.join(d, 'masaustu/src-tauri'), { recursive: true });
yaz('oyun/index.html', '<html></html>'); yaz('oyun/kit/lang/tr.js', ''); yaz('oyun/tools/x.js', ''); yaz('oyun/game/game.js', '');
yaz('package.json', '{"version":"2.3.4"}');
const calis = a => cp.spawnSync(process.execPath, [hz].concat(a || []), { cwd: d, encoding: 'utf8' });
yaz('tavla-ortak.json', '{"oyun":"deneme"}');
bak(calis(['--denetle']).status === 1, 'hazirla: "masaustu" bölümü yoksa denetim düşer');
yaz('tavla-ortak.json', JSON.stringify({ oyun: 'deneme', masaustu: { ad: 'Deneme', kimlik: 'com.alpaybora.deneme', windows: { kimlik: '', yayinci: '' } } }));
const r = calis([]);
bak(r.status === 0, 'hazirla: çalıştı' + (r.status ? ' · ' + r.stderr : ''));
const conf = JSON.parse(fs.readFileSync(path.join(d, 'masaustu/src-tauri/tauri.conf.json'), 'utf8'));
bak(conf.identifier === 'com.alpaybora.deneme' && conf.version === '2.3.4' && conf.mainBinaryName === 'deneme' && conf.productName === 'Deneme', 'tauri.conf: kimlik, sürüm, ad');
bak(conf.app.withGlobalTauri === true && conf.build.frontendDist === '../web', 'tauri.conf: köprü açık, web klasörü');
bak(conf.bundle.macOS.minimumSystemVersion === '13.0' && /Entitlements/.test(conf.bundle.macOS.entitlements), 'tauri.conf: Mac en az 13.0 (StoreKit 2), yetkiler');
bak(fs.existsSync(path.join(d, 'masaustu/web/index.html')) && !fs.existsSync(path.join(d, 'masaustu/web/tools')) && !fs.existsSync(path.join(d, 'masaustu/web/kit/lang')), 'web: araçlar ve dil kaynakları pakete girmez');
const man0 = fs.readFileSync(path.join(d, 'masaustu/msix/AppxManifest.xml'), 'utf8');
bak(/Name="BEKLIYOR/.test(man0) && /runFullTrust/.test(man0) && /Version="2\.3\.4\.0"/.test(man0), 'MSIX: kimlik yokken BEKLIYOR (mağaza paketi üretilmez), tam güven, sürüm x.y.z.0');
yaz('tavla-ortak.json', JSON.stringify({ oyun: 'deneme', masaustu: { ad: 'Deneme', kimlik: 'com.alpaybora.deneme', windows: { kimlik: 'Alpaybora.Deneme', yayinci: 'CN=ABC-123' } } }));
calis([]);
const man1 = fs.readFileSync(path.join(d, 'masaustu/msix/AppxManifest.xml'), 'utf8');
bak(/Name="Alpaybora\.Deneme" Publisher="CN=ABC-123"/.test(man1) && /Executable="deneme\.exe"/.test(man1), 'MSIX: Partner Center kimliği ve çalıştırılabilir dosya');
bak(calis(['--simge']).stdout.trim() === path.join('oyun', 'icon-1024.png'), 'hazirla --simge: simge kaynağı');
fs.rmSync(d, { recursive: true, force: true });

// 3. native.js masaüstü köprüsü (sahte Tauri, sahte mağaza)
const kod = fs.readFileSync(path.join(KOK, 'cekirdek/kit/dosyalar/native.js'), 'utf8');
async function kopru(ua, magaza) {
  const cagri = [], dinleyici = {};
  const urunler = [
    { id: 'tam', permanent: true }, { id: 'inci60', inci: 60 }, { id: 'reklamsiz', noAds: true }, { id: 'kulup', sub: true }, { id: 'eslemesiz' }
  ];
  const verilen = [];
  const Kit = { eco: { cfg: { products: urunler }, p: {}, save() {}, grant(p) { verilen.push(p.id); }, revoke() {} }, toast() {}, shell: { render() {} } };
  const T = { core: {
    invoke(c, a) { cagri.push([c, a]); return magaza(c, a); },
    addPluginListener(p, e, f) { dinleyici[e] = f; return Promise.resolve({}); }
  } };
  const pencere = {
    __TAURI__: T, Kit, tx: s => s, navigator: { userAgent: ua }, GAMECFG: { STORE: { products: { tam: 'x.tam', inci60: 'x.inci60', reklamsiz: 'x.reklamsiz', kulup: 'x.kulup' } } },
    document: { readyState: 'complete', documentElement: { classList: { add() {} } }, addEventListener() {} },
    addEventListener() {}, setTimeout, console, Promise, Object, String, JSON, Date
  };
  pencere.window = pencere; pencere.open = null;
  vm.createContext(pencere); vm.runInContext(kod, pencere);
  await new Promise(r => setTimeout(r, 30));
  return { B: pencere.KIT_BILLING, urunler, verilen, cagri, dinleyici, pencere };
}
const satin = (pu) => (c, a) => {
  if (c === 'plugin:iap|get_products') return Promise.resolve({ products: a.payload.productIds.map(id => ({ productId: id, formattedPrice: '₺9,99' })) });
  if (c === 'plugin:iap|purchase') return Promise.resolve(Object.assign({ productId: a.payload.productId, purchaseState: 0 }, pu(a.payload.productId)));
  if (c === 'plugin:iap|get_product_status') return Promise.resolve({ isOwned: false });
  if (c === 'plugin:iap|restore_purchases') return Promise.resolve({ purchases: a.payload.productType === 'inapp' ? [{ productId: 'x.tam', purchaseState: 0 }] : [] });
  return Promise.resolve({});
};
(async () => {
  let n = 0;
  const mac = await kopru('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', satin(id => ({ orderId: 'tx' + (++n), purchaseToken: 'tok' + n })));
  bak(mac.pencere.KIT_MASAUSTU === 'mac' && mac.B && mac.B.hazir === true && mac.B.magaza === 'App Store', 'köprü (Mac): hazır, mağaza App Store');
  const P = id => mac.urunler.find(p => p.id === id);
  bak(P('tam').satista === true && P('tam').price === '₺9,99' && P('reklamsiz').satista === false, 'köprü: mağaza fiyatı gelir; reklamsız ürün masaüstünde satılmaz');
  bak(P('eslemesiz').satista !== true, 'köprü: mağaza kimliği olmayan ürün satılmaz');
  bak(await mac.B.purchase(P('tam')) === true, 'köprü: satın alma onaylanır');
  bak(mac.verilen.length === 0, 'köprü: satın alma penceresinden gelen ürünü economy.js verir (köprü ikinci kez vermez)');
  mac.dinleyici.purchaseUpdated({ productId: 'x.tam', purchaseState: 0, orderId: 'tx1', purchaseToken: 'tok1' });
  bak(mac.verilen.length === 0, 'köprü: aynı işlem olay olarak yeniden gelince verilmez');
  mac.dinleyici.purchaseUpdated({ productId: 'x.inci60', purchaseState: 0, orderId: 'tx99', purchaseToken: 'tok99' });
  bak(mac.verilen.join() === 'inci60', 'köprü: sonradan onaylanan alım (Ask to Buy) bir kez verilir');
  bak(!mac.cagri.some(c => c[0] === 'plugin:iap|consume_purchase'), 'köprü (Mac): tüketim bildirimi yok (StoreKit işlemi kapatır)');
  bak((await mac.B.restore()).join() === 'tam', 'köprü: geri yükleme mağazadaki kalıcı ürünü döndürür');

  const win = await kopru('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', satin(id => ({ purchaseToken: 'w' + (++n) })));
  bak(win.pencere.KIT_MASAUSTU === 'windows' && win.B.magaza === 'Microsoft Store', 'köprü (Windows): mağaza Microsoft Store');
  bak(await win.B.purchase(win.urunler.find(p => p.id === 'inci60')) === true, 'köprü (Windows): tüketilen ürün satın alınır');
  await new Promise(r => setTimeout(r, 10));
  bak(win.cagri.some(c => c[0] === 'plugin:iap|consume_purchase'), 'köprü (Windows): tüketilen ürün teslimden sonra bildirilir (yeniden alınabilir)');

  const yok = await kopru('Mozilla/5.0 (Macintosh)', () => Promise.reject('StoreKit yok'));
  bak(yok.B.hazir === true && yok.urunler.every(p => p.satista === false), 'köprü: mağazaya ulaşılamazsa bütün ürünler satıştan kalkar');
  bak(await yok.B.purchase(yok.urunler[0]) === false && yok.verilen.length === 0, 'köprü: mağaza yokken hiçbir şey verilmez');

  console.log(kotu ? kotu + ' HATA' : 'masaüstü sınaması temiz');
  process.exit(kotu ? 1 : 0);
})().catch(e => { console.log('HATA   ' + e.stack); process.exit(1); });
