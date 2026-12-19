#!/usr/bin/env node
// Masa oyunlarının mağaza ürün listesi (çekirdek 61). Tavla oyunlarında her oyunun kendi tools/urunler.js'i vardır; masa oyunlarında
// ürünler config.js STORE_YAYIN.products'tadır ve çoğu çekirdekten gelir, bu yüzden liste buradan üretilir.
// Kullanım: node araclar/urunler-masa.js <oyun klasörü> [...]     ya da     node araclar/urunler-masa.js --hepsi <üst klasör>
// Yazdıkları: docs/urunler.csv (oyunda satışta olan bütün ürünler) ve docs/urunler-ilk.csv (ilk yayında açılacaklar, urunler-ilk.js ile aynı ölçü).
// Bir ürün config.js'te olup oyunun kodunda (kit/, game/) hiç geçmiyorsa satılacak karşılığı yoktur: listeye girmez, uyarı yazılır
// (ör. masa oyunlarında "koleksiyon": tavladan kalma kimlik). Adı tabloda olmayan ürün hata verir: tabloya eklenmeli.
// Sütunlar tavla listesiyle aynıdır. Fiyatlar oyunda görünen örnek fiyatlardır (TRY); mağazada sahip belirler.
'use strict';
const fs = require('fs'), path = require('path');
const GRUP = 'Üçü aynı abonelik grubunda: 1 ay, 6 ay, 12 ay';
const TUR = { T: 'Tek seferlik (tüketilmeyen)', A: 'Otomatik yenilenen abonelik', C: 'Tüketilen' };
// kimlik | tür | Türkçe | İngilizce | örnek fiyat | not
const TABLO = `tam|T|Tam sürüm|Full version|199.99
reklamsiz|T|Reklamsız oyun|Ad-free game|49.99|Reklam kimliği girilene kadar oyunda görünmez; reklam çalışmadan konsolda incelemeye gönderilmez
baslangic|T|Başlangıç paketi|Starter pack|14.99
kulup|A|Kulüp üyeliği · 1 ay|Club membership · 1 month|49.99|${GRUP}
kulup6|A|Kulüp üyeliği · 6 ay|Club membership · 6 months|249.99|${GRUP}
kulup12|A|Kulüp üyeliği · 12 ay|Club membership · 12 months|449.99|${GRUP}
sezon|C|Sezon bileti|Season ticket|39.99
kumbara|C|Kumbara|Piggy bank|24.99
inci60|C|İnci kesesi (60)|Pearl pouch (60)|29.99
inci250|C|İnci sandığı (250)|Pearl chest (250)|79.99
tas_seramik|T|Seramik taşlar|Ceramic pieces|49.99
koleksiyon|T|Koleksiyon paketi|Collection pack|99.99
piyon_hayvan|T|Otantik hayvanlar paketi|Authentic animals pack|79.99
piyon_sembol|T|3B semboller paketi|3D symbols pack|49.99
piyon_hepsi|T|Bütün piyonlar|All pawns|109.99
masa|T|Usta işi görünüm|Master craft look|34.99
saray|T|Zirve takımı|Summit set|59.99
kiraathane|T|Kamp takımı|Camp set|29.99
ses_tas|T|Taş sesleri|Piece sounds|14.99
tas_dogal|T|Doğal taşlar|Natural stones|19.99
tas_degerli|T|Değerli taşlar|Precious stones|29.99
tas_luks|T|Lüks taşlar|Luxury pieces|49.99
tas_hepsi|T|Bütün taşlar|All pieces|89.99`;
const ILK = ['tam', 'reklamsiz', 'baslangic', 'kulup', 'kulup6', 'kulup12', 'sezon', 'kumbara', 'inci60', 'inci250', 'koleksiyon'];
const T = Object.fromEntries(TABLO.split('\n').map(l => { const [id, t, tr, en, f, not] = l.split('|'); return [id, { t, tr, en, f, not: not || '' }]; }));
const csv = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
const BASLIK = 'Ürün kimliği (mağaza),Oyun içi kimlik,Tür,Türkçe ad,İngilizce ad,Örnek fiyat (TRY),Not';

function kodMetni(kok) {   // oyunun kendi kodu: kit/ ve game/ altındaki .js (çekirdek dahil; config.js hariç)
  let s = '';
  const gez = d => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'lang') gez(p); } else if (e.name.endsWith('.js')) s += fs.readFileSync(p, 'utf8'); } };
  gez(path.join(kok, 'kit')); gez(path.join(kok, 'game')); return s;
}

function oyun(kok) {
  const window = {}; new Function('window', fs.readFileSync(path.join(kok, 'config.js'), 'utf8'))(window);
  const C = window.GAMECFG, S = C.STORE_YAYIN || C.STORE; if (!S || !S.products) throw new Error(kok + ': config.js STORE_YAYIN.products yok');
  const kod = kodMetni(kok), satir = [], ilk = [], atlanan = [];
  for (const [id, magaza] of Object.entries(S.products)) {
    if (!new RegExp("['\"]" + id + "['\"]").test(kod)) { atlanan.push(id); continue; }
    const u = T[id]; if (!u) throw new Error(kok + ': "' + id + '" ürününün adı tabloda yok (araclar/urunler-masa.js TABLO)');
    const r = [magaza, id, TUR[u.t], u.tr, u.en, u.f, u.not].map(csv).join(',');
    satir.push(r); if (ILK.includes(id)) ilk.push(r);
  }
  fs.mkdirSync(path.join(kok, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(kok, 'docs/urunler.csv'), [BASLIK, ...satir].join('\n') + '\n');
  fs.writeFileSync(path.join(kok, 'docs/urunler-ilk.csv'), [BASLIK, ...ilk].join('\n') + '\n');
  console.log(path.basename(kok) + ': ' + satir.length + ' ürün, ilk yayında ' + ilk.length + (atlanan.length ? ' · oyunda karşılığı olmadığı için listeye girmedi: ' + atlanan.join(', ') : ''));
  return atlanan;
}

const argv = process.argv.slice(2);
let yerler = argv.filter(a => !a.startsWith('--'));
if (argv.includes('--hepsi')) {
  const ust = path.resolve(yerler[0] || '..'), K = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'oyunlar.json'), 'utf8'));
  yerler = K.oyunlar.filter(o => o.aile === 'masa' && o.kurulum === 'cekirdek').map(o => path.join(ust, o.klasor)).filter(fs.existsSync);
}
if (!yerler.length) { console.log('Kullanım: node araclar/urunler-masa.js <oyun klasörü> [...] | --hepsi <üst klasör>'); process.exit(1); }
let hata = 0;
for (const y of yerler) { try { oyun(path.resolve(y)); } catch (e) { hata++; console.log('HATA ' + e.message); } }
process.exit(hata ? 1 : 0);
