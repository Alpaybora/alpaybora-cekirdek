// Sürüm bilgisi sınaması (tarayıcısız, vm ile; 19 Aralık 2026).
// Kullanıcı: "yayındaki oyunlara yeni güncelleme geldiğinde kullanıcıya güncelleme bilgisini uygulama içinde hemen vermeliyiz."
// kit/ek.js'teki "Sürüm bilgisi" bölümünü sahte Kit, Capacitor ve depolama ile çalıştırır.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const EK = fs.readFileSync(path.join(__dirname, '..', '..', 'cekirdek', 'kit', 'dosyalar', 'ek.js'), 'utf8');
const bas = EK.indexOf('  // ---------- Sürüm bilgisi'), son = EK.indexOf('  // ---------- Arkadaşını maça davet et', bas);
const KOD = EK.slice(bas, son);
let kotu = 0; const bak = (k, m) => { console.log((k ? 'tamam  ' : 'HATA   ') + m); if (!k) kotu++; };
bak(bas > 0 && son > bas, 'bölüm bulundu');
const bekle = () => new Promise(r => setTimeout(r, 5));

// o: { plat, depo, oyunSayisi, notlar, uzak(url) -> veri | hata, cfg, dil, pencere, sahne, ders }
function kur(o = {}) {
  const depo = Object.assign({}, o.depo), eylem = {}, zaman = [], istek = [], acilan = [], notlar = [], pencereler = [];
  const Kit = {
    cfg: Object.assign({ id: 'ornek' }, o.cfg), dlg: { kind: o.pencere || null, back: null }, cineOn: false,
    on: (ad, f) => { eylem[ad] = f; }, olc: () => {},
    openDlg: (html, kind, opts) => { pencereler.push(html); Kit.dlg.kind = kind; Kit.dlg.back = (opts && opts.back) || null; },
    shell: { G: o.ders ? { ders: 0 } : null, showNew: () => { Kit.shell.cizildi = (Kit.shell.cizildi || 0) + 1; ogeler.srSatir = X.surum.html() ? {} : null; } }
  };
  const ogeler = { gbSplash: o.sahne ? {} : null, srSatir: null }, X = {};
  const Plugins = {
    App: { getInfo: async () => ({ version: o.surum || '1.0.7', id: 'com.alpaybora.ornek' }) },
    CapacitorHttp: { get: async ({ url }) => { istek.push(url); const v = o.uzak ? o.uzak(url) : null; if (v instanceof Error) throw v; return { status: v ? 200 : 404, data: v }; } },
    AppLauncher: { openUrl: async ({ url }) => { acilan.push(url); } }
  };
  const plat = o.plat || 'ios';
  const window = { Capacitor: plat === 'web' ? null : { isNativePlatform: () => true, getPlatform: () => plat, Plugins }, GAME: { name: 'Örnek', surumNotu: o.notlar }, open: u => acilan.push(u) };
  const cx = {
    Kit, X, E: { p: { games: o.oyunSayisi || 0 } }, window, GAME: window.GAME, esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    tx: (s, ...a) => s.replace(/\{(\d)\}/g, (m, i) => a[i]), el: id => ogeler[id] || null,
    notGoster: (x, ikon, tik, ms) => notlar.push({ x, tik, ms }),
    localStorage: { getItem: k => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); } },
    document: { documentElement: { lang: o.dil || 'tr' }, hidden: false, addEventListener: () => {} }, navigator: { language: o.bolge || 'tr-TR' },
    setInterval: f => { zaman.push(f); return zaman.length; }, fetch: async () => { throw new Error('fetch kullanılmamalı'); }, Date, Promise, JSON, Math, String, Array, Object, parseInt, encodeURIComponent, Error
  };
  vm.runInNewContext(KOD, cx);
  return { Kit, X, depo, eylem, istek, acilan, notlar, pencereler, ogeler, tik: () => zaman[0](), basla: async () => { if (plat !== 'web') X.surum.basla(await Plugins.App.getInfo()); await bekle(); } };
}
const itunes = (v, not) => url => (/itunes\.apple\.com\/lookup\?bundleId=com\.alpaybora\.ornek&country=tr/.test(url) ? JSON.stringify({ resultCount: 1, results: [{ version: v, releaseNotes: not, trackViewUrl: 'https://apps.apple.com/tr/app/ornek/id123', trackId: 123 }] }) : null);
const NOT = () => ({ '1.0.6': ['Altı'], '1.0.7': ['Bildirimler tahtanın dışında.', 'Açılış müziği.'], '1.0.8': ['Gelecek'] });

(async () => {
  // 1) ilk kurulum: not yok, sürüm kaydedilir
  let t = kur({ notlar: NOT }); await t.basla(); t.tik();
  bak(JSON.parse(t.depo['ornek-surum']).v === '1.0.7' && !t.notlar.length && t.X.surum.html() === '', 'ilk kurulumda sürüm notu çıkmaz');

  // 2) 1.0.5 -> 1.0.7: aradaki notlar, yeniden eskiye; bir kez
  t = kur({ notlar: NOT, depo: { 'ornek-surum': JSON.stringify({ v: '1.0.5', gor: '1.0.5' }) } }); await t.basla();
  bak(/Bu sürümde yeni/.test(t.X.surum.html()), 'güncellemeden sonra "Yeni oyun" satırı');
  t.tik(); bak(t.notlar.length === 1 && /güncellendi/.test(t.notlar[0].x) && t.notlar[0].ms >= 8000, 'güncellemeden sonra tahta dışı anlık not');
  t.tik(); bak(t.notlar.length === 1, 'anlık not oturumda bir kez');
  t.notlar[0].tik();
  bak(t.pencereler.length === 1 && /1\.0\.7/.test(t.pencereler[0]) && t.pencereler[0].indexOf('Bildirimler') < t.pencereler[0].indexOf('Altı') && !/Gelecek/.test(t.pencereler[0]), 'pencerede 1.0.6 ve 1.0.7 notları (yeni önce), ileri sürüm yok');
  bak(t.X.surum.html() === '' && JSON.parse(t.depo['ornek-surum']).gor === '1.0.7', 'not görülünce kapanır');
  const t2 = kur({ notlar: NOT, depo: t.depo }); await t2.basla(); t2.tik();
  bak(!t2.notlar.length && t2.X.surum.html() === '', 'sonraki açılışta yinelenmez');

  // 3) özellikten önceki sürümden gelen oyuncu (kayıt yok, oynamış): not görür
  t = kur({ notlar: NOT, oyunSayisi: 12 }); await t.basla(); t.tik();
  bak(t.notlar.length === 1, 'eski oyuncu ilk güncellemede notu görür');

  // 4) not yazılmamışsa hiçbir şey uydurulmaz
  t = kur({ notlar: () => ({}), depo: { 'ornek-surum': JSON.stringify({ v: '1.0.5', gor: '1.0.5' }) } }); await t.basla(); t.tik();
  bak(!t.notlar.length && t.X.surum.html() === '', 'notu olmayan sürümde bir şey gösterilmez');

  // 5) iOS: mağazada yeni sürüm
  t = kur({ notlar: NOT, depo: { 'ornek-surum': JSON.stringify({ v: '1.0.7', gor: '1.0.7' }) }, uzak: itunes('1.0.8', '• Yeni tahta\n- Hata düzeltmeleri <b>') }); await t.basla();
  bak(t.istek.length === 1 && /Yeni sürüm hazır: 1\.0\.8/.test(t.X.surum.html()), 'App Store sorgusu yeni sürümü bulur');
  t.tik(); bak(t.notlar.length === 1 && /1\.0\.8/.test(t.notlar[0].x), 'yeni sürüm anlık notla hemen bildirilir');
  t.eylem['surum-ac']();
  bak(/1\.0\.8 mağazada\. Sende 1\.0\.7 var/.test(t.pencereler[0]) && /<li>Yeni tahta<\/li><li>Hata düzeltmeleri &lt;b&gt;<\/li>/.test(t.pencereler[0]) && /surum-git/.test(t.pencereler[0]), 'ayrıntı penceresi: sürümler, mağaza notu (güvenli), Güncelle');
  t.eylem['surum-git'](); await bekle();
  bak(t.acilan[0] === 'https://apps.apple.com/tr/app/ornek/id123', 'Güncelle mağaza sayfasını açar');

  // 6) uygun an: açılış sahnesinde, başka pencerede ve eğitimde çıkmaz; "Yeni oyun" açıksa satır yeniden çizilir
  t = kur({ uzak: itunes('1.0.8', ''), depo: { 'ornek-surum': '{"v":"1.0.7","gor":"1.0.7"}' }, sahne: true }); await t.basla(); t.tik();
  bak(!t.notlar.length, 'açılış sahnesinde çıkmaz'); t.ogeler.gbSplash = null; t.tik(); bak(t.notlar.length === 1, 'sahne bitince çıkar');
  t = kur({ uzak: itunes('1.0.8', ''), depo: { 'ornek-surum': '{"v":"1.0.7","gor":"1.0.7"}' }, pencere: 'carsi' }); await t.basla(); t.tik();
  bak(!t.notlar.length && !t.Kit.shell.cizildi, 'başka pencere açıkken beklenir');
  t = kur({ uzak: itunes('1.0.8', ''), depo: { 'ornek-surum': '{"v":"1.0.7","gor":"1.0.7"}' }, pencere: 'yeni' }); await t.basla(); t.tik();
  bak(!t.notlar.length && t.Kit.shell.cizildi === 1 && t.ogeler.srSatir, '"Yeni oyun" açıksa satır oraya eklenir');
  t = kur({ uzak: itunes('1.0.8', ''), depo: { 'ornek-surum': '{"v":"1.0.7","gor":"1.0.7"}' }, ders: true }); await t.basla(); t.tik();
  bak(!t.notlar.length, 'eğitimde çıkmaz');

  // 7) aynı ya da eski sürüm, bağlantı hatası: sessiz
  t = kur({ uzak: itunes('1.0.7', 'x'), depo: { 'ornek-surum': '{"v":"1.0.7","gor":"1.0.7"}' } }); await t.basla(); t.tik();
  bak(!t.notlar.length && t.X.surum.html() === '', 'mağazadaki sürüm aynıysa haber yok');
  t = kur({ uzak: itunes('1.0.10', ''), surum: '1.0.9', depo: { 'ornek-surum': '{"v":"1.0.9","gor":"1.0.9"}' } }); await t.basla();
  bak(/1\.0\.10/.test(t.X.surum.html()), 'sürüm sayıyla kıyaslanır (1.0.10 > 1.0.9)');
  t = kur({ uzak: () => new Error('ağ yok'), depo: { 'ornek-surum': '{"v":"1.0.7","gor":"1.0.7"}' } }); await t.basla(); t.tik();
  bak(!t.notlar.length && t.X.surum.html() === '', 'bağlantı yokken sessiz kalır');

  // 8) Android: adres yoksa sorgu yok; SURUM_ADRES varsa dilin notu, https olmayan mağaza adresi alınmaz
  t = kur({ plat: 'android', depo: { 'ornek-surum': '{"v":"1.0.7","gor":"1.0.7"}' } }); await t.basla();
  bak(!t.istek.length, 'Android: adres girilmemişse sorgu yapılmaz');
  const json = { surum: '1.1.0', not: { tr: ['Türkçe not'], en: ['English note'] }, adres: 'javascript:alert(1)' };
  t = kur({ plat: 'android', dil: 'en', cfg: { SURUM_ADRES: 'https://ornek.com/surum.json' }, uzak: u => (/^https:\/\/ornek\.com\/surum\.json\?t=/.test(u) ? json : null), depo: { 'ornek-surum': '{"v":"1.0.7","gor":"1.0.7"}' } }); await t.basla();
  t.eylem['surum-ac'](); t.eylem['surum-git'](); await bekle();
  bak(/English note/.test(t.pencereler[0]) && !/Türkçe not/.test(t.pencereler[0]), 'SURUM_ADRES: not oyuncunun dilinde');
  bak(t.acilan[0] === 'https://play.google.com/store/apps/details?id=com.alpaybora.ornek', 'güvensiz adres alınmaz, Play sayfası açılır');
  t = kur({ plat: 'android', cfg: { SURUM_ADRES: 'http://ornek.com/surum.json' }, uzak: () => json, depo: { 'ornek-surum': '{"v":"1.0.7","gor":"1.0.7"}' } }); await t.basla();
  bak(!t.istek.length, 'https olmayan SURUM_ADRES kullanılmaz');

  // 9) tarayıcı: hiçbir şey
  t = kur({ plat: 'web', notlar: NOT }); await t.basla(); t.tik();
  bak(!t.notlar.length && !t.istek.length && t.X.surum.html() === '', 'tarayıcıda çalışmaz');

  console.log(kotu ? kotu + ' sorun var.' : 'Sürüm bilgisi sınaması temiz.'); process.exit(kotu ? 1 : 0);
})();
