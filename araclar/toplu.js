#!/usr/bin/env node
// ALPAYBORA ÇEKİRDEK · toplu işlem (13 Aralık 2026). Bir güncellemeyi ya da hata düzeltmesini bir ailenin (tavla, masa) ya da
// bütün oyunların depolarına tek komutla uygular, her oyunu sınar ve sonucu tablo olarak raporlar.
//
//   node araclar/toplu.js liste                       kayıttaki oyunlar: aile, durum, kurulum türü, yerelde var mı, kurulu çekirdek sürümü
//   node araclar/toplu.js indir                       eksik depoları kök klasöre indirir, olanları günceller (git pull --ff-only)
//   node araclar/toplu.js denetle                     ortak dosyalar elle değişmiş mi, çekirdek ilerlemiş mi + oyunun sınaması (hiçbir şey yazmaz)
//   node araclar/toplu.js kur [--gonder]              çekirdeği kurar (kur.js), oyunu sınar; --gonder: sınaması geçen oyunu gönderir
//   node araclar/toplu.js yama <dosya.patch> [--gonder]  oyun tarafındaki ortak bir düzeltmeyi (git diff çıktısı) her oyuna uygular, sınar
//   node araclar/toplu.js ad [--gonder]               oyunlar.json'daki "ad"ı (mağaza/uygulama adı) oyunun bütün ad noktalarına yazar
//   node araclar/toplu.js komut "<kabuk komutu>" [--gonder]   her oyunun kökünde aynı komutu çalıştırır (ör. "npm run yayin")
//
// Seçim (birlikte kullanılabilir): --aile tavla|masa   --oyun id1,id2   --haric id1,id2   (hiçbiri yoksa bütün oyunlar)
// Öteki bayraklar: --kok <klasör> (depoların yan yana durduğu yer, varsayılan çekirdek deposunun bir üstü), --fark (yazma, yalnız göster),
//   --zorla (kur.js'e geçer), --ileti "<metin>" (gönderim iletisi; [skip ci] kendiliğinden eklenir), --yayindakiler (yayındaki oyunlara da dokun).
//
// Kurallar: kirli (gönderilmemiş değişikliği olan) depoya dokunulmaz. Sınaması düşen oyun gönderilmez. Prototip oyunlar (kurulum: "prototip")
// kur/denetle/yama/ad işlerinden atlanır. Yayındaki oyunlar (durumu "yayında" ile başlayan) yalnız --yayindakiler verilirse değiştirilir;
// kayıtta durumu yazılmamış oyuna hiç yazılmaz (yayında olup olmadığı bilinmez).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const KOK = path.join(__dirname, '..');
const json = p => JSON.parse(fs.readFileSync(p, 'utf8')), var_ = p => fs.existsSync(p);
const SURUM = fs.readFileSync(path.join(KOK, 'SURUM'), 'utf8').trim();

// ---- komut satırı ----
function argumanlar(a) {
  const deger = b => { const i = a.indexOf(b); return i >= 0 ? a[i + 1] : null; };
  const liste = b => (deger(b) || '').split(',').map(s => s.trim()).filter(Boolean);
  const bayrakDeger = ['--aile', '--oyun', '--haric', '--kok', '--ileti'];
  const yer = a.filter((x, i) => !x.startsWith('--') && !bayrakDeger.includes(a[i - 1]));
  return {
    komut: yer[0], arg: yer[1], aile: deger('--aile'), oyun: liste('--oyun'), haric: liste('--haric'),
    kok: path.resolve(deger('--kok') || path.join(KOK, '..')), ileti: deger('--ileti'),
    gonder: a.includes('--gonder'), fark: a.includes('--fark'), zorla: a.includes('--zorla'), yayindakiler: a.includes('--yayindakiler'),
  };
}

// ---- kayıt ----
function kayit() { return json(path.join(KOK, 'oyunlar.json')).oyunlar; }
function sec(o) {
  let L = kayit();
  if (o.aile) L = L.filter(g => g.aile === o.aile);
  if (o.oyun.length) { const bilinmeyen = o.oyun.filter(id => !L.some(g => g.id === id)); if (bilinmeyen.length) throw new Error('Kayıtta (ya da bu ailede) yok: ' + bilinmeyen.join(', ')); L = L.filter(g => o.oyun.includes(g.id)); }
  if (o.haric.length) L = L.filter(g => !o.haric.includes(g.id));
  return L;
}
const yayinda = g => /^yayında/.test(g.durum || '');
const prototip = g => g.kurulum === 'prototip';
const yerel = (o, g) => path.join(o.kok, g.klasor);
const ayarVar = d => ['oyun.json', 'masalar.json', 'tavla-ortak.json'].some(f => var_(path.join(d, f)));

// ---- kabuk ----
function calis(komut, cwd, sessiz) {
  const r = cp.spawnSync(komut, { cwd, shell: true, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const cikti = (r.stdout || '') + (r.stderr || '');
  if (!sessiz && r.status !== 0) process.stdout.write(cikti.split('\n').slice(-25).map(s => '    | ' + s).join('\n') + '\n');
  return { kod: r.status, cikti };
}
const git = (d, a) => calis('git ' + a, d, true);
const kirli = d => git(d, 'status --porcelain').cikti.trim().length > 0;

// Oyunun sınama komutu: oyunlar.json "sinama" > oyun.json "sinama" > package.json scripts.test > bilinen sınama dosyaları.
function sinamaKomutu(d, g) {
  if (g && g.sinama) return g.sinama;
  try { const A = json(path.join(d, 'oyun.json')); if (A.sinama) return A.sinama; } catch (e) { /* yok */ }
  try { const P = json(path.join(d, 'package.json')); if (P.scripts && P.scripts.test) return 'npm test --silent'; } catch (e) { /* yok */ }
  for (const f of ['oyun/tools/test.js', 'tools/test.js', 'test.js']) if (var_(path.join(d, f))) return 'node ' + f;
  return null;
}
function sina(d, g) {
  const k = sinamaKomutu(d, g); if (!k) return { ok: true, not: 'sınama yok' };
  const r = calis(k, d); return { ok: r.kod === 0, not: r.kod === 0 ? 'sınama geçti' : 'SINAMA DÜŞTÜ (' + k + ')' };
}
function gonder(d, ileti) {
  if (!kirli(d)) return 'değişiklik yok';
  if (git(d, 'add -A').kod !== 0) return 'git add başarısız';
  const m = ileti.includes('[skip ci]') ? ileti : ileti + ' [skip ci]';
  if (calis('git commit -q -m ' + JSON.stringify(m), d, true).kod !== 0) return 'git commit başarısız';
  const p = calis('git -c push.negotiate=true push -q', d, true);
  return p.kod === 0 ? 'gönderildi (' + git(d, 'rev-parse --short HEAD').cikti.trim() + ')' : 'GÖNDERİLEMEDİ: ' + p.cikti.trim().split('\n').pop();
}
function kuruluSurum(d) {
  for (const f of ['cekirdek.kilit.json', 'masalar.kilit.json']) { const p = path.join(d, f); if (var_(p)) { try { const K = json(p); return String(K.surum || K.cekirdek || '?'); } catch (e) { return '?'; } } }
  return '-';
}

// ---- ad (mağaza/uygulama adı) tek kaynaktan bütün ad noktalarına ----
// Kaynak: oyunlar.json "ad". İsteğe bağlı "oyunAdi": oyunun içindeki büyük başlık (GAME.name); verilmezse ad'ın büyük harfli hâli.
// Oyunun kuralları anlatılırken geçen oyun türü adları (ör. "Trictrac'ta pullar…") dokunulmaz: yalnız ürünün adı değişir.
function adNoktalari(d, g) {
  const A = (() => { for (const f of ['oyun.json', 'tavla-ortak.json', 'masalar.json']) { const p = path.join(d, f); if (var_(p)) return json(p); } return {}; })();
  const web = (A.yollar && A.yollar.web) || (var_(path.join(d, 'oyun')) ? 'oyun' : var_(path.join(d, 'www')) ? 'www' : '.');
  const oyun = (A.yollar && A.yollar.oyun) || path.join(web, 'game');
  const ust = g.oyunAdi || g.ad.toLocaleUpperCase('tr');   // Türkçe büyük harf: Viking → VİKİNG (en kuralı İ'yi I yapardı)
  const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return [
    { dosya: path.join(web, 'index.html'), re: /<title>[^<]*<\/title>/, yeni: '<title>' + xml(g.ad) + '</title>' },
    { dosya: path.join(web, 'icon.svg'), re: /<title>[^<]*<\/title>/, yeni: '<title>' + xml(g.ad) + '</title>' },
    { dosya: 'android/app/src/main/res/values/strings.xml', re: /(<string name="app_name">)[^<]*(<\/string>)/, yeni: '$1' + xml(g.ad) + '$2' },
    { dosya: 'android/app/src/main/res/values/strings.xml', re: /(<string name="title_activity_main">)[^<]*(<\/string>)/, yeni: '$1' + xml(g.ad) + '$2' },
    { dosya: 'capacitor.config.json', re: /("appName"\s*:\s*)"[^"]*"/, yeni: '$1' + JSON.stringify(g.ad) },
    { dosya: 'ios/App/App/Info.plist', re: /(<key>CFBundleDisplayName<\/key>\s*<string>)[^<]*(<\/string>)/, yeni: '$1' + xml(g.ad) + '$2' },
    { dosya: path.join(oyun, 'game.js'), re: /(window\.GAME\s*=\s*\{\s*name:\s*)'[^']*'/, yeni: "$1'" + ust.replace(/'/g, "\\'") + "'" },
    { dosya: path.join(oyun, 'game.js'), re: /(\bek:\s*\{\s*ad:\s*)'[^']*'/, yeni: "$1'" + g.ad.replace(/'/g, "\\'") + "'" },
    { dosya: 'oyun.json', re: /("ad"\s*:\s*)"[^"]*"/, yeni: '$1' + JSON.stringify(g.ad) },
  ];
}
function adYaz(d, g, fark) {
  if (!g.ad) return { ok: false, not: 'oyunlar.json\'da "ad" yok' };
  const degisen = [];
  for (const n of adNoktalari(d, g)) {
    const p = path.join(d, n.dosya); if (!var_(p)) continue;
    const eski = fs.readFileSync(p, 'utf8'); if (!n.re.test(eski)) continue;
    const yeni = eski.replace(n.re, n.yeni); if (yeni === eski) continue;
    degisen.push(n.dosya); if (!fark) fs.writeFileSync(p, yeni);
  }
  return { ok: true, not: degisen.length ? (fark ? 'değişecek: ' : 'yazıldı: ') + [...new Set(degisen)].join(', ') : 'ad zaten "' + g.ad + '"' };
}

// ---- işler ----
const KUR = 'node ' + JSON.stringify(path.join(KOK, 'araclar', 'kur.js'));
const ISLER = {
  liste(o, g, d) {
    const v = var_(d);
    return { ok: true, not: [g.aile, g.kurulum || 'cekirdek', g.durum || '', v ? 'yerelde · çekirdek ' + kuruluSurum(d) : 'yerelde yok'].join(' · ') };
  },
  indir(o, g, d) {
    if (var_(path.join(d, '.git')) && git(d, 'rev-parse -q --verify HEAD').kod !== 0) return { ok: true, not: 'depo boş (henüz gönderim yok)' };
    if (var_(path.join(d, '.git'))) { const r = git(d, 'pull -q --ff-only'); return { ok: r.kod === 0, not: r.kod === 0 ? 'güncel (' + git(d, 'rev-parse --short HEAD').cikti.trim() + ')' : 'çekilemedi: ' + r.cikti.trim().split('\n').pop() }; }
    if (var_(d)) return { ok: false, not: d + ' var ama git deposu değil' };
    const url = 'https://' + g.depo.replace(/^https?:\/\//, '').replace(/\.git$/, '');
    const r = calis('git clone -q --depth 1 ' + url + ' ' + JSON.stringify(d), o.kok, true);
    return { ok: r.kod === 0, not: r.kod === 0 ? 'indirildi' : 'indirilemedi: ' + r.cikti.trim().split('\n').pop() };
  },
  denetle(o, g, d) {
    const r = calis(KUR + ' ' + JSON.stringify(d) + ' --denetle', KOK, true);
    const say = k => (r.cikti.match(new RegExp('^\\s+' + k + '\\s', 'gm')) || []).length;
    const elle = say('ELLE') + say('FARKLI'), eski = say('ESKİ');
    const durum = r.kod === 0 ? 'ortak dosyalar güncel' : elle ? 'ELLE DEĞİŞMİŞ ORTAK DOSYA: ' + elle + (eski ? ', geride: ' + eski : '') + ' (kur.js --denetle)'
      : eski ? 'çekirdeğin gerisinde: ' + eski + ' dosya (toplu.js kur ile güncellenir)' : 'kur.js --denetle sorun bildirdi';
    const s = sina(d, g); return { ok: r.kod === 0 && s.ok, not: durum + ' · ' + s.not };
  },
  kur(o, g, d) {
    const r = calis(KUR + ' ' + JSON.stringify(d) + (o.fark ? ' --fark' : '') + (o.zorla ? ' --zorla' : ''), KOK, true);
    const ozet = ((r.cikti.match(/^\s*özet:\s*([^\n]*)/m) || [])[1] || '').trim();
    if (r.kod !== 0) { process.stdout.write(r.cikti.split('\n').slice(-15).map(s => '    | ' + s).join('\n') + '\n'); return { ok: false, not: 'KURULMADI' }; }
    if (o.fark) return { ok: true, not: 'fark: ' + (ozet || 'bak yukarı') };
    const s = sina(d, g); return { ok: s.ok, not: (ozet || 'kuruldu') + ' · ' + s.not };
  },
  yama(o, g, d) {
    if (!o.arg) throw new Error('yama dosyası verilmedi: toplu.js yama <dosya.patch>');
    const p = path.resolve(o.arg); if (!var_(p)) throw new Error('yama dosyası yok: ' + p);
    const dene = calis('git apply --check --3way ' + JSON.stringify(p), d, true);
    if (dene.kod !== 0) return { ok: false, not: 'YAMA TUTMADI: ' + dene.cikti.trim().split('\n').slice(-1)[0] };
    if (o.fark) return { ok: true, not: 'yama tutar' };
    const r = calis('git apply --3way ' + JSON.stringify(p), d, true); if (r.kod !== 0) return { ok: false, not: 'yama uygulanamadı' };
    const s = sina(d, g); return { ok: s.ok, not: 'yama uygulandı · ' + s.not };
  },
  ad(o, g, d) { return adYaz(d, g, o.fark); },
  komut(o, g, d) {
    if (!o.arg) throw new Error('komut verilmedi: toplu.js komut "<kabuk komutu>"');
    if (o.fark) return { ok: true, not: 'çalışacak: ' + o.arg };
    const r = calis(o.arg, d); return { ok: r.kod === 0, not: r.kod === 0 ? 'tamam' : 'HATA (çıkış ' + r.kod + ')' };
  },
};
const YAZAN = new Set(['kur', 'yama', 'ad', 'komut']);

function main() {
  const o = argumanlar(process.argv.slice(2));
  if (!o.komut || !ISLER[o.komut]) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 18).map(s => s.replace(/^\/\/ ?/, '')).join('\n')); process.exit(2); }
  const L = sec(o), sonuc = [];
  console.log('Çekirdek ' + SURUM + ' · ' + o.komut + ' · ' + L.length + ' oyun' + (o.aile ? ' (aile: ' + o.aile + ')' : '') + ' · kök ' + o.kok + (o.fark ? ' · yalnız fark' : '') + '\n');
  for (const g of L) {
    const d = yerel(o, g); let r;
    try {
      if (o.komut !== 'liste' && o.komut !== 'indir') {
        if (!var_(d)) r = { ok: false, not: 'yerelde yok (önce: toplu.js indir)', atla: true };
        else if (prototip(g) && o.komut !== 'komut') r = { ok: true, not: 'prototip, atlandı', atla: true };
        else if (!ayarVar(d) && o.komut !== 'komut') r = { ok: false, not: 'oyun ayarı yok (oyun.json / masalar.json / tavla-ortak.json)', atla: true };
        else if (YAZAN.has(o.komut) && !o.fark && !g.durum) r = { ok: false, not: 'kayıtta durum yok; yayında olup olmadığı bilinmediği için dokunulmadı (oyunlar.json "durum")', atla: true };
        else if (YAZAN.has(o.komut) && !o.fark && yayinda(g) && !o.yayindakiler) r = { ok: true, not: 'yayında, atlandı (--yayindakiler ile dahil edilir)', atla: true };
        else if (YAZAN.has(o.komut) && !o.fark && kirli(d)) r = { ok: false, not: 'depoda gönderilmemiş değişiklik var, dokunulmadı', atla: true };
      }
      if (!r) { console.log('▸ ' + g.id); r = ISLER[o.komut](o, g, d); }
      if (!r.atla && o.gonder && YAZAN.has(o.komut) && !o.fark) {
        if (r.ok) r.not += ' · ' + gonder(d, o.ileti || (o.komut === 'kur' ? 'Çekirdek ' + SURUM + ' kuruldu' : o.komut === 'ad' ? 'Uygulama adı: ' + g.ad : 'Toplu ' + o.komut));
        else r.not += ' · gönderilmedi';
      }
    } catch (e) { r = { ok: false, not: 'HATA: ' + e.message }; }
    sonuc.push([g.id, r]);
  }
  const gen = Math.max(...sonuc.map(s => s[0].length), 4);
  console.log('\n' + 'oyun'.padEnd(gen) + '  sonuç');
  for (const [id, r] of sonuc) console.log(id.padEnd(gen) + '  ' + (r.ok ? '✓ ' : '✗ ') + r.not);
  const kotu = sonuc.filter(s => !s[1].ok).length;
  console.log('\n' + (sonuc.length - kotu) + ' tamam, ' + kotu + ' sorunlu');
  process.exit(kotu ? 1 : 0);
}
if (require.main === module) main(); else module.exports = { argumanlar, sec, adNoktalari, adYaz, sinamaKomutu };
