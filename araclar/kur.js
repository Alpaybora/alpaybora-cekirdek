#!/usr/bin/env node
// ALPAYBORA ÇEKİRDEK · tek kurulum betiği (6 Aralık 2026). Eski iki betiğin yerini alır: masalar/kur.js ve tavlalar/kur.py.
//
//   node araclar/kur.js <oyun klasörü>             kur (yalnız fark eden dosyalar yazılır)
//   node araclar/kur.js <oyun klasörü> --fark      ne değişeceğini göster, hiçbir şey yazma
//   node araclar/kur.js <oyun klasörü> --denetle   ortak dosyalar oyunda elle değişmiş mi, ortak depo ilerlemiş mi (sorun varsa çıkış 1)
//   node araclar/kur.js <oyun klasörü> --al <yol>  oyunda düzenlenmiş ortak dosyayı ortak depoya geri al (yol: oyundaki hedef yolu)
//   node araclar/kur.js --hepsi <üst klasör>       oyunlar.json'daki, üst klasörde bulunan bütün oyunlara uygula (öteki bayraklarla; --aile tavla|masa ile yalnız bir aile)
//   Toplu iş (indir, kur + sına + gönder, yama, ad): araclar/toplu.js
//   --yalniz-logo: kurulu tavlalarda yalnız logo, görünüm ve model gösterici. Genel sürüm ve diğer kilit kayıtları korunur.
//   --yalniz-ag: kurulu oyunlarda yalnız Oyun Ağı modülü (kardeş oyunlar kataloğu ve yanındaki betikler). Genel sürüm ve diğer kilit kayıtları korunur.
//     Kullanıcı (21 Aralık 2026): yayına giren oyun bütün oyunların kardeş oyunlarına hemen eklensin; genel güncelleme beklenmez.
//   Bayraklar: --zorla (oyunda farklı ya da elle değişmiş dosyanın üstüne yaz), --komutsuz (kurulum sonrası komutları çalıştırma)
//
// Oyunun ayarı (ilk bulunan okunur):
//   oyun.json         { "oyun": "<id>", "aile": "tavla"|"masa", "yollar": { "kit", "oyun", "web", "araclar" }, "moduller": { "<ad>": true | { "beklet": { "<dosya>": "neden" } } } }
//   masalar.json      masa oyunlarının eski ayarı (aynı biçim)
//   tavla-ortak.json  tavla oyunlarının eski ayarı: { "oyun", "ek": [koleksiyon], "haric": [yol] }; modüller ve yollar buradan türetilir
// Kilit: cekirdek.kilit.json (eski adı masalar.kilit.json okunur, ilk kurulumda yeni ada taşınır). Kilitteki dosya oyunda elle düzenlenmez.
// Modüller: depodaki her modul.json bir modüldür (ad alanı); dosyalar yanındaki dosyalar/ klasöründedir. "/" ile biten kaynak bir klasördür.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const KOK = path.join(__dirname, '..');
const oku = p => fs.readFileSync(p), ozet = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
const json = p => JSON.parse(fs.readFileSync(p, 'utf8')), var_ = p => fs.existsSync(p);
const SURUM = fs.readFileSync(path.join(KOK, 'SURUM'), 'utf8').trim();
const gonderim = () => { try { return cp.execSync('git rev-parse --short HEAD', { cwd: KOK, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return ''; } };
const TAVLA_DIL_SONRA = 'python3 {depo}/araclar/tavla_sonra.py {kok}';   // dil paketi (diller.js), ?v=N, 512 dosya sayımı

// ---- modüller ----
let KAYIT = null;
function moduller() {
  if (KAYIT) return KAYIT; KAYIT = {};
  const gez = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    if (f.name.startsWith('.') || f.name === 'node_modules' || f.name === 'dosyalar') continue;
    const p = path.join(d, f.name);
    if (f.isDirectory()) gez(p);
    else if (f.name === 'modul.json') { const m = json(p); m.ad = m.ad || path.basename(d); m.klasor = path.join(d, 'dosyalar');
      if (KAYIT[m.ad]) throw new Error('İki modül aynı adı taşıyor: ' + m.ad); KAYIT[m.ad] = m; }
  } };
  ['cekirdek', 'aileler', 'varliklar'].forEach(k => { if (var_(path.join(KOK, k))) gez(path.join(KOK, k)); });
  return KAYIT;
}
function modul(ad) { const m = moduller()[ad]; if (!m) throw new Error('Böyle bir modül yok: ' + ad + ' (var olanlar: ' + Object.keys(moduller()).join(', ') + ')'); return m; }
// Klasör kaynağı ("game/") altındaki bütün dosyalar, kaynak ve hedefe göre açılır.
function ac(m, d, A) {
  if (d.oyunlar && !d.oyunlar.includes(A.oyun)) return [];   // görseli yalnız kullanan oyun taşır
  // Bir katalogda her oyunun ayrı kaynağı, kurulumda ise sabit bir hedefi vardır.
  if (d.katalog) {
    const p = path.resolve(m.klasor, d.katalog), kayit = json(p)[d.grup];
    if (!Object.prototype.hasOwnProperty.call(kayit, A.oyun)) return [];
    const kaynak = path.resolve(path.dirname(p), kayit[A.oyun][d.alan]);
    return [{ kaynak: path.relative(m.klasor, kaynak), hedef: d.hedef, koru: null }];
  }
  if (!d.kaynak.endsWith('/')) return [{ kaynak: d.kaynak, hedef: d.hedef, koru: null }];
  const out = [], kok = path.join(m.klasor, d.kaynak), koru = d.koru || {};
  const gez = (k, r) => { for (const f of fs.readdirSync(k, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) {
    if (f.name.startsWith('.')) continue; const rr = r + f.name;
    if (f.isDirectory()) gez(path.join(k, f.name), rr + '/');
    else out.push({ kaynak: d.kaynak + rr, hedef: d.hedef + rr, koru: koru[d.kaynak + rr] || null });
  } };
  gez(kok, ''); return out;
}

// ---- oyunun ayarı ----
function ayar(oyunKok) {
  for (const ad of ['oyun.json', 'masalar.json']) { const f = path.join(oyunKok, ad); if (var_(f)) { const A = json(f); A._dosya = ad; A.aile = A.aile || (ad === 'masalar.json' ? 'masa' : A.aile); return A; } }
  const tf = path.join(oyunKok, 'tavla-ortak.json');
  if (var_(tf)) {   // tavla oyunlarının eski ayarı: kur.py'nin kurduğu her şey modül olarak
    const T = json(tf), beklet = {}; (T.haric || []).forEach(h => { beklet[h.replace(/^kit\//, '')] = 'tavla-ortak.json haric (' + (T.not || '') + ')'; });
    const M = { cekirdek: Object.keys(beklet).length ? { beklet } : true, diller: true, ag: true, tavla: true, 'tavla-varlik': true };
    (T.ek || []).forEach(e => { M[e] = true; });
    return { _dosya: 'tavla-ortak.json', oyun: T.oyun, aile: 'tavla', yollar: { kit: 'oyun/kit', oyun: 'oyun/game', web: 'oyun', araclar: 'tools' }, moduller: M, sonra: [TAVLA_DIL_SONRA] };
  }
  throw new Error(oyunKok + ' içinde oyun.json, masalar.json ya da tavla-ortak.json yok');
}
// Hedef yolundaki {kit}, {oyun}, {web}, {araclar}, {kok}, {id}, {depo} yer tutucuları.
function coz(s, A) { return s.replace(/\{(\w+)\}/g, (m, k) => { if (k === 'id') return A.oyun; if (k === 'kok') return '.'; if (k === 'depo') return KOK; const v = (A.yollar || {})[k]; if (v == null) throw new Error(A._dosya + ' içinde "yollar.' + k + '" yok'); return v; }); }
const kilitYolu = oyunKok => { const y = path.join(oyunKok, 'cekirdek.kilit.json'), e = path.join(oyunKok, 'masalar.kilit.json'); return { y, e, okunan: var_(y) ? y : var_(e) ? e : null }; };
// koru: verilen satırlar (1'den sayılır) oyundaki dosyadan alınır (tavla: vitrin.js'in 2. satırı oyunun adıdır).
function koruUygula(yeni, tam, koru) {
  if (!koru || !var_(tam)) return yeni;
  const a = oku(tam).toString('utf8').split('\n'), b = yeni.toString('utf8').split('\n');
  koru.forEach(n => { if (a.length >= n && b.length >= n) b[n - 1] = a[n - 1]; }); return Buffer.from(b.join('\n'), 'utf8');
}

// Bir oyunun kurulum planı: her ortak dosya için kaynak, hedef ve durum.
function plan(oyunKok) {
  const A = ayar(oyunKok), KY = kilitYolu(oyunKok), K = KY.okunan ? json(KY.okunan) : { dosyalar: {} }, is = [], komut = [];
  const akis = '.github/workflows/ios-ipa.yml', wf = path.join(oyunKok, akis);
  const ios = require('./ios-akis');
  if (var_(wf)) {
    const src = oku(wf).toString(), yeni = Buffer.from(ios.update(src));
    A.moduller = {...A.moduller, 'ios-sdk':true};
    // İş akışı oyunundur. Yalnız tanınan denetim adımlarını her kurulumda yeniden hesapla.
    is.push({modul:'ios-sdk', hedef:akis, tam:wf, yeni, parca:true, durum:src===yeni.toString()?'ayni':'guncelle'});
  }
  for (const ad of Object.keys(A.moduller || {})) {
    const a = A.moduller[ad]; if (!a) continue; const m = modul(ad), bek = (a && a.beklet) || {};
    if (m.yalniz && m.yalniz !== A.oyun) throw new Error(ad + ' yalnız ' + m.yalniz + ' oyununa kurulur');   // oyuna özel görseller paylaşılmaz
    for (const d0 of m.dosyalar) for (const d of ac(m, d0, A)) {
      const hedef = coz(d.hedef, A).replace(/\\/g, '/'), kay = path.join(m.klasor, d.kaynak), tam = path.join(oyunKok, hedef), ad2 = path.basename(hedef);
      const paket = A.moduller.babur && ad === 'tavla-varlik' && d.kaynak === 'game/glb/s3.json';
      const yeni = paket ? require('./pul-paket')(oku(kay)) : ad === "ios-sdk" ? Buffer.from(ios.script(oku(kay).toString())) : koruUygula(oku(kay), tam, d.koru), oy = ozet(yeni), simdi = var_(tam) ? ozet(oku(tam)) : null, kilit = (K.dosyalar[hedef] || {}).ozet || null;
      const nb = bek[ad2] || bek[hedef] || bek[path.relative(coz('{kit}', A), hedef).replace(/\\/g, '/')];
      let durum;
      if (nb) durum = 'bekliyor';
      else if (simdi === oy) durum = 'ayni';
      else if (simdi === null) durum = 'yeni';
      else if (kilit && simdi === kilit) durum = 'guncelle';   // oyundaki dosya son kurulumdaki gibi: ortak depo ilerlemiş
      else if (kilit) durum = 'elle';                          // son kurulumdan sonra oyunun içinde düzenlenmiş
      else durum = 'farkli';                                   // hiç kurulmamış ve oyundaki sürüm ortaktan farklı
      is.push({ modul: ad, hedef, tam, kay, yeni, oy, simdi, kilit, durum, neden: nb || '' });
    }
    (m.sonra || []).forEach(k => komut.push(coz(k, A)));
  }
  (A.sonra || []).forEach(k => komut.push(coz(k, A)));
  require('./esya')(oyunKok,A,K,is,ozet);
  return { A, K, KY, is, komut };
}

function kur(oyunKok, o) {
  const P = plan(oyunKok);
  if (o.yalnizLogo) {
    if (!P.KY.okunan || !P.A.moduller.tavla) throw Error('Önce tam tavla kurulumu gerekli');
    const kit = coz('{kit}', P.A).replace(/\\/g, '/');
    const hedefler = ['gorunum.css','gorunum.js','3b/goster.js','tavla-logo.png','tavla-logo.glb'].map(f => kit + '/' + f);
    P.is = P.is.filter(i => hedefler.includes(i.hedef));
    if (P.is.length !== hedefler.length || P.is.some(i => i.durum === 'bekliyor')) throw Error('Eksik ya da bekleyen logo dosyası');
    P.komut = [];
  }
  if (o.yalnizAg) {
    if (!P.KY.okunan || !P.A.moduller.ag) throw Error('Önce Oyun Ağı modülüyle tam kurulum gerekli');
    P.is = P.is.filter(i => i.modul === 'ag' && !i.sil);
    P.komut = P.komut.filter(k => /ag_yerel\.py/.test(k));
  }
  const say = {}, engel = P.is.filter(i => (i.durum === 'elle' || i.durum === 'farkli') && !o.zorla);
  P.is.forEach(i => { say[i.durum] = (say[i.durum] || 0) + 1; });
  const yaz = (b, t) => console.log('  ' + b.padEnd(10) + t);
  console.log('ÇEKİRDEK ' + SURUM + ' → ' + P.A.oyun + ' (' + P.A.aile + ', ayar: ' + P.A._dosya + ')');
  const goster = P.is.filter(i => i.durum !== 'ayni');
  goster.slice(0, 60).forEach(i => yaz({ kaldir:'KALDIR', yeni: 'YENİ', guncelle: 'GÜNCEL', elle: 'ELLE', farkli: 'FARKLI', bekliyor: 'BEKLİYOR' }[i.durum], i.hedef + (i.neden ? ' · ' + i.neden : '')));
  if (goster.length > 60) console.log('  … ' + (goster.length - 60) + ' dosya daha');
  console.log('  özet: ' + ['ayni', 'kaldir', 'yeni', 'guncelle', 'bekliyor', 'elle', 'farkli'].filter(k => say[k]).map(k => say[k] + ' ' + ({ ayni: 'aynı', guncelle: 'güncellenecek', elle: 'oyunda elle değişmiş', farkli: 'oyunda farklı (hiç kurulmamış)', bekliyor: 'bekliyor' }[k] || k)).join(', '));
  if (o.fark) return engel.length ? 1 : 0;
  if (engel.length) {
    console.log('\nKURULMADI. Yukarıdaki ELLE ve FARKLI dosyalar oyunda ortak sürümden farklı. Seçenekler:\n  - Oyundaki değişiklik doğruysa ortak depoya al:  node araclar/kur.js ' + oyunKok + ' --al <yol>\n  - Henüz birleştirilemiyorsa oyunun ayarında "beklet" listesine nedeniyle yaz\n  - Ortak sürüm geçerliyse üstüne yaz:  --zorla');
    return 1;
  }
  const kismi = o.yalnizLogo || o.yalnizAg, dosyalar = kismi ? {...P.K.dosyalar} : {}, bekleyen = kismi ? {...P.K.bekleyen} : {}; let yazilan = 0;
  for (const i of P.is) {
    if (i.durum === 'bekliyor') { bekleyen[i.hedef] = i.neden === true ? '' : i.neden; continue; }
    if (i.sil) { fs.unlinkSync(i.tam); yazilan++; continue; }
    if (i.durum !== 'ayni') { fs.mkdirSync(path.dirname(i.tam), { recursive: true }); fs.writeFileSync(i.tam, i.yeni); yazilan++; }
    if (kismi) delete bekleyen[i.hedef];
    if (!i.parca) dosyalar[i.hedef] = { modul: i.modul, ozet: i.oy };
  }
  const g = gonderim(), kilit = kismi ? {...P.K, dosyalar, bekleyen} : { not: 'Bu dosyayı araclar/kur.js yazar. Aşağıdaki dosyalar ortak depodan gelir (github.com/Alpaybora/alpaybora-cekirdek); oyunun içinde elle düzenlenmez.', surum: SURUM, dosyalar, bekleyen };
  if(P.K.premium) kilit.premium=P.K.premium;
  if (g && !kismi) kilit.gonderim = g;
  if (o.yalnizAg) kilit.ag = SURUM;   // Oyun Ağı'nın hangi çekirdek sürümünden geldiği
  if (o.yalnizAg && yazilan) {   // tarayıcı önbelleği eski kataloğu tutmasın
    let web = '.'; try { web = coz('{web}', P.A); } catch (e) {}   // masa oyunlarında sayfa kökte
    const index = path.join(oyunKok, web, 'index.html');
    if (var_(index)) {
      const once = oku(index).toString();
      const sonra = once.replace(/(alpaybora-network\.js\?v=)(\d+)/g, (_, bas, n) => bas + (+n + 1));
      if (sonra !== once) fs.writeFileSync(index, sonra);
    }
  }
  if (o.yalnizLogo && yazilan) {
    const index = path.join(oyunKok, coz('{web}', P.A), 'index.html');
    if (var_(index)) {
      const once = oku(index).toString();
      const sonra = once.replace(/(gorunum\.(?:css|js)\?v=)(\d+)/g, (_, bas, n) => bas + (+n + 1));
      if (sonra !== once) fs.writeFileSync(index, sonra);
    }
  }
  const eski = P.KY.okunan ? fs.readFileSync(P.KY.okunan, 'utf8') : '', sirali = JSON.stringify(kilit, null, 1) + '\n';
  const govde = s => { try { const j = JSON.parse(s); delete j.gonderim; delete j.surum; delete j.not; return JSON.stringify(j); } catch (e) { return ''; } };
  if (govde(eski) !== govde(sirali) || P.KY.okunan !== P.KY.y) fs.writeFileSync(P.KY.y, sirali);
  if (var_(P.KY.e)) fs.unlinkSync(P.KY.e);   // eski ad
  // Kurulum sonrası komutlar (Oyun Ağı yerel ayarı, tavla dil paketi ve önbellek sürümü). KUR_YAZILAN: bu kurulumda yazılan dosya sayısı.
  if (!o.komutsuz) for (const k of P.komut) { console.log('  $ ' + k); try { cp.execSync(k, { cwd: oyunKok, stdio: 'inherit', env: Object.assign({}, process.env, { KUR_YAZILAN: String(yazilan) }) }); } catch (e) { console.log('  komut başarısız: ' + k); return 1; } }
  console.log('  kuruldu: ' + yazilan + ' dosya yazıldı, ' + Object.keys(dosyalar).length + ' ortak dosya kilitte' + (Object.keys(bekleyen).length ? ', bekleyen ' + Object.keys(bekleyen).length : ''));
  return 0;
}

function denetle(oyunKok) {
  const P = plan(oyunKok); let kotu = 0;
  console.log('ÇEKİRDEK ' + SURUM + ' denetim → ' + P.A.oyun);
  if (!P.KY.okunan) { console.log('  kilit dosyası yok: önce kurulum yapılmalı'); }
  for (const i of P.is) {
    if (i.durum === 'bekliyor') continue;
    if (i.durum === 'elle') { kotu++; console.log('  ELLE     ' + i.hedef + ' · oyunun içinde düzenlenmiş; değişiklik ortak depoda yapılmalı (--al ile geri alınabilir)'); }
    else if (i.durum === 'guncelle') { kotu++; console.log('  ESKİ     ' + i.hedef + ' · ortak depo ilerlemiş; kurulum yeniden yapılmalı'); }
    else if (i.durum !== 'ayni') { kotu++; console.log('  ' + (i.durum === 'farkli' ? 'FARKLI   ' : 'EKSİK    ') + i.hedef); }
  }
  const b = P.is.filter(i => i.durum === 'bekliyor'); if (b.length) console.log('  bekleyen ' + b.length + ' dosya (birleştirilmedi): ' + b.map(i => path.basename(i.hedef)).join(', '));
  console.log(kotu ? '  SORUN: ' + kotu + ' dosya' : '  temiz: ' + P.is.filter(i => i.durum === 'ayni').length + ' ortak dosya yerinde');
  return kotu || !P.KY.okunan ? 1 : 0;
}

// Oyunda düzenlenmiş bir ortak dosyayı ortak depoya geri alır. Sonra: SURUM artar, DEGISIKLIKLER.md yazılır, bütün oyunlara kurulur.
function al(oyunKok, yol) {
  const P = plan(oyunKok), h = yol.replace(/\\/g, '/'), i = P.is.find(x => x.hedef === h || path.basename(x.hedef) === h);
  if (!i) { console.log('Bu yol hiçbir modülün dosyası değil: ' + yol); return 1; }
  if (!var_(i.tam)) { console.log('Oyunda böyle bir dosya yok: ' + i.hedef); return 1; }
  if (!i.kay || i.modul === "ios-sdk") throw Error("Üretilen dosya geri alınamaz");
  fs.copyFileSync(i.tam, i.kay); console.log('alındı: ' + i.hedef + ' → ' + path.relative(KOK, i.kay).replace(/\\/g, '/'));
  console.log('Şimdi: SURUM dosyasını artır, DEGISIKLIKLER.md içine yaz, sonra  node araclar/kur.js --hepsi <üst klasör>');
  return 0;
}

function main() {
  const a = process.argv.slice(2), o = { yalnizLogo: a.includes('--yalniz-logo'), yalnizAg: a.includes('--yalniz-ag'), fark: a.includes('--fark'), zorla: a.includes('--zorla'), komutsuz: a.includes('--komutsuz') || a.includes('--fark') };
  const deger = b => { const i = a.indexOf(b); return i >= 0 ? a[i + 1] : null; }, hepsi = deger('--hepsi'), alYol = deger('--al');
  const bank=deger('--premium');
  if(a.includes('--premium')&&(!bank||bank.startsWith('--')))throw Error('Model dizini gerekli');
  const yer = a.filter((x, i) => !x.startsWith('--') && a[i - 1] !== '--premium' && a[i - 1] !== '--al' && a[i - 1] !== '--hepsi' && a[i - 1] !== '--aile');
  const bir = kok => bank ? require('./premium-kur')(kok,plan(kok),path.resolve(bank),o.fark||a.includes('--denetle')) : (a.includes('--denetle') ? denetle(kok) : alYol ? al(kok, alYol) : kur(kok, o));
  if (hepsi) {
    const R = json(path.join(KOK, 'oyunlar.json')), aile = deger('--aile'); let kod = 0, n = 0;
    for (const g of R.oyunlar) {
      if (aile && g.aile !== aile) continue;
      if (g.kurulum === 'prototip') { console.log('atlandı: ' + g.id + ' (prototip)'); continue; }
      const kok = path.join(hepsi, g.klasor);
      if (!['oyun.json', 'masalar.json', 'tavla-ortak.json'].some(f => var_(path.join(kok, f)))) { console.log('atlandı: ' + g.id + ' (' + kok + ' içinde oyun ayarı yok)'); continue; }
      n++; try { kod = Math.max(kod, bir(kok)); } catch (e) { console.log('HATA ' + g.id + ': ' + e.message); kod = 1; } console.log('');
    }
    console.log(n + ' oyun işlendi' + (kod ? ', sorun var' : '')); process.exit(kod);
  }
  if (!yer.length) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 11).map(s => s.replace(/^\/\/ ?/, '')).join('\n')); process.exit(2); }
  try { process.exit(bir(path.resolve(yer[0]))); } catch (e) { console.log('HATA: ' + e.message); process.exit(1); }
}
if (require.main === module) main(); else module.exports = { plan, kur, denetle, al, moduller, ayar };
