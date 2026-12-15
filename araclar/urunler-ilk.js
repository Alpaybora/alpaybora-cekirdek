#!/usr/bin/env node
// İlk yayın için ince ürün listesi (16 Aralık 2026; kullanıcı: "ticari tarafta hazır mı?" → "yap").
// Her tavla oyununda yaklaşık 115 satın alma ürünü var; 15 oyunda iki mağaza için 3.000'i aşan ürünü elle açmak yerine ilk sürümde
// yalnız aşağıdaki 13 ürün açılır. Öteki ürünler (tahtalar, avatarlar, taşlar, salonlar...) sonraki güncellemelerde eklenir.
// Kod değişmez: oyun, mağazada açılmamış ürünü satıştan kaldırır ve düğmesini gizler (kit/native.js, "Satıştaki ürünler", App Store 2.1).
//
// Kullanım: node araclar/urunler-ilk.js <oyun klasörü> [...]     ya da     node araclar/urunler-ilk.js --hepsi <üst klasör>
// Her oyunun docs/urunler.csv dosyasından docs/urunler-ilk.csv yazar (aynı sütunlar). Listede olup oyunda olmayan ürün varsa hata verir.
'use strict';
const fs = require('fs'), path = require('path');

const ILK = [
  'tam', 'reklamsiz', 'baslangic',            // tek seferlik: tam sürüm, reklamsız, başlangıç paketi
  'kulup', 'kulup6', 'kulup12',               // Kulüp aboneliği (tek abonelik grubu)
  'sezon', 'kumbara',                         // tüketilen: sezon bileti, kumbara
  'inci60', 'inci250',                        // inci paketleri
  'koleksiyon', 'karma10', 'karma20'          // görünüm paketleri: tek tek görünümler sonraki güncellemede
];
// Sunucu kurulunca eklenecekler (yalnız çevrimiçi maç açık oyunlarda): maç sohbeti kademeleri.
const SUNUCU_ILE = ['sohbet_bronz', 'sohbet_gumus', 'sohbet_altin'];

function satirlar(metin) {   // basit CSV: çift tırnaklı alanlar ve içlerindeki virgül
  const out = []; let row = [], f = '', q = false;
  for (let i = 0; i < metin.length; i++) {
    const c = metin[i];
    if (q) { if (c === '"' && metin[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n') { row.push(f); out.push(row); row = []; f = ''; } else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); out.push(row); }
  return out;
}
const yaz = r => r.map(x => /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x).join(',');

function oyun(dir) {
  const kaynak = path.join(dir, 'docs', 'urunler.csv');
  if (!fs.existsSync(kaynak)) return null;
  const [bas, ...R] = satirlar(fs.readFileSync(kaynak, 'utf8')).filter(r => r.length > 1);
  const ids = R.map(r => r[1]), eksik = ILK.filter(x => ids.indexOf(x) < 0);
  if (eksik.length) throw new Error(path.basename(dir) + ': listede olup oyunda olmayan ürün: ' + eksik.join(', '));
  const sec = ILK.map(x => R.find(r => r[1] === x));
  const sonra = R.filter(r => SUNUCU_ILE.indexOf(r[1]) >= 0);
  fs.writeFileSync(path.join(dir, 'docs', 'urunler-ilk.csv'), [bas, ...sec].map(yaz).join('\n') + '\n');
  return { oyun: path.basename(dir), ilk: sec.length, toplam: R.length, sonra: sonra.length };
}

const a = process.argv.slice(2);
let dirs = a;
if (a[0] === '--hepsi') { const ust = path.resolve(a[1] || '..'); dirs = fs.readdirSync(ust).map(d => path.join(ust, d)).filter(d => fs.existsSync(path.join(d, 'docs', 'urunler.csv'))); }
if (!dirs.length) { console.error('Kullanım: node araclar/urunler-ilk.js <oyun klasörü> | --hepsi <üst klasör>'); process.exit(1); }
let hata = 0;
for (const d of dirs) {
  try { const s = oyun(path.resolve(d)); if (s) console.log('  ' + s.oyun.padEnd(18) + s.ilk + ' / ' + s.toplam + ' ürün · docs/urunler-ilk.csv' + (s.sonra ? ' · sunucu kurulunca +' + s.sonra + ' (maç sohbeti)' : '')); }
  catch (e) { hata++; console.error('  HATA ' + e.message); }
}
process.exit(hata ? 1 : 0);
