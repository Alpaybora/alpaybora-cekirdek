// Tavla pul yerleşiminin sınaması (41, 16 Aralık 2026): dizme kuralı (boşluk, açıklık, binme, karşı diziye taşma) ve katalogdaki tahta ölçüleri.
// Kullanım: node araclar/test/yerlesim-test.js
'use strict';
const fs = require('fs'), path = require('path'), K = path.join(__dirname, '..', '..');
const Y = require(path.join(K, 'aileler', 'tavla', 'gorunum', 'dosyalar', 'yerlesim.js'));
let kotu = 0; const bak = (ok, ad, ek) => { if (!ok) kotu++; console.log((ok ? 'tamam  ' : 'SORUN  ') + ad + (ek ? ' · ' + ek : '')); };
const W = 754, H = 558, D = 52, dolgu = 0.88, gorunen = D * dolgu, e = 0.01;
const kat = JSON.parse(fs.readFileSync(path.join(K, 'varliklar', 'tavla', 'katalog.json'), 'utf8')).sets;
const tahta = Object.keys(kat).filter(id => kat[id].geo);
const VD = path.join(K, 'aileler', 'tavla', 'varlik', 'dosyalar');

// 1. Dizme kuralı: her görselli tahtada, bir sütunda üstte n, altta m pul (0..15) iken
const say = { bosluk: [], taban: [], acik: [], tasma: [], cakisma: [], sikisma: [] };
for (const id of tahta) {
  const G = Y.geoOf(kat[id].geo, W, H, { img: kat[id].img }), sayac = {};
  const L = Y.kur({ D, dolgu, geo: () => G, sayi: g => sayac[g] || 0 });
  for (let n = 1; n <= 15; n++) for (let m = 0; m <= 15 - (n > 7 ? 0 : 0); m++) {
    if (n + m > 30) continue;
    sayac[0] = n; sayac[23] = m;   // ekran hanesi 0: sağ üst sütunun üstü; 23: aynı sütunun altı
    const ust = [], alt = [];
    for (let i = 0; i < n; i++) ust.push(L.slot(0, i, n));
    for (let i = 0; i < m; i++) alt.push(L.slot(23, i, m));
    const tabanBos = (ust[0][1] - gorunen / 2) - G.top;
    if (Math.abs(tabanBos) > e) say.taban.push(id + ' n' + n + ' ' + tabanBos.toFixed(2));
    if (Math.abs(ust[0][0] - G.cx[11]) > e) say.acik.push(id);
    for (let i = 1; i < n; i++) { const ad = ust[i][1] - ust[i - 1][1]; if (ad > gorunen + e) say.bosluk.push(id + ' n' + n + ' m' + m + ' ' + (ad - gorunen).toFixed(2)); }
    const ustUc = ust[n - 1][1] + gorunen / 2, altUc = m ? alt[m - 1][1] - gorunen / 2 : G.bot - G.ph;
    // karşı hanenin üçgeni ya da dizisi örtülmez (ikisinin toplamı sütuna sığıyorsa)
    if (L.dogal(n) + Math.max(L.dogal(m), G.ph) <= G.bot - G.top - 6 && ustUc > altUc + e) say.cakisma.push(id + ' n' + n + ' m' + m + ' ' + (ustUc - altUc).toFixed(1));
    if (ustUc > G.bot + e) say.tasma.push(id + ' n' + n);
    // yer varken sıkışma yok: dizi doğal boyuna sığıyorsa adım görünen çapa eşittir
    if (n > 1 && L.dogal(n) + Math.max(L.dogal(m), G.ph) <= G.bot - G.top - 6 && Math.abs(L.adim(n, m) - gorunen) > e) say.sikisma.push(id + ' n' + n + ' m' + m);
  }
}
bak(!say.taban.length, 'ilk pulun görünen kenarı tabana değer (' + tahta.length + ' tahta)', say.taban.slice(0, 3).join('; '));
bak(!say.acik.length, 'pul hanenin ortasında', say.acik.slice(0, 3).join('; '));
bak(!say.bosluk.length, 'pulların arası açık değil', say.bosluk.slice(0, 3).join('; '));
bak(!say.sikisma.length, 'yer varken dizi sıkışmaz (pullar birbirine değerek dizilir)', say.sikisma.slice(0, 3).join('; '));
bak(!say.cakisma.length, 'sığdığında karşı hanenin üçgeni ve dizisi örtülmez', say.cakisma.slice(0, 3).join('; '));
bak(!say.tasma.length, 'dizi tahtanın öbür kenarını geçmez', say.tasma.slice(0, 3).join('; '));

// 2. Toplama yeri: 15 pul toplama yerinin içinde
const tep = [];
for (const id of tahta) {
  const G = Y.geoOf(kat[id].geo, W, H, { img: kat[id].img }), L = Y.kur({ D, dolgu, geo: () => G, sayi: () => 0 });
  for (const alt of [true, false]) { const tr = alt ? G.tb : G.tt; for (let i = 0; i < 15; i++) { const p = L.tepsi(alt, i, 15); if (p[1] < tr[0] - e || p[1] > tr[1] + e || Math.abs(p[0] - (G.tx + G.tw / 2)) > e) { tep.push(id); break; } } }
}
bak(!tep.length, '15 toplanan pul toplama yerinin içinde', tep.slice(0, 3).join(', '));

// 3. Katalog ölçüsü tutarlı ve görseli modülde
const ol = [], gor = [];
for (const id of tahta) {
  const g = kat[id].geo, sorun = [];
  if (!(g.cx.every((c, i) => !i || c > g.cx[i - 1]))) sorun.push('cx sıralı değil');
  if (!(g.mid > g.cx[5] && g.mid < g.cx[6])) sorun.push('orta çubuk iki yarının arasında değil');
  if (!(g.top > 0 && g.bot < g.h && g.top < g.bot)) sorun.push('taban çizgileri görselin dışında');
  if (!(g.ph > 0 && g.ph * 2 <= g.bot - g.top + 1)) sorun.push('hane boyu sütunun yarısını geçiyor');
  if (!(g.tray[0] > g.cx[11] && g.tray[1] <= g.w)) sorun.push('toplama yeri tahtanın dışında');
  if (sorun.length) ol.push(id + ': ' + sorun.join(', '));
  // imza tahtaları (34-37) yalnız kendi oyununa girer (512 dosya sınırı): görseli varlık modülünde ya da tahta-tasarim/13/oyun'da
  if (kat[id].img && !fs.existsSync(path.join(VD, kat[id].img)) && !fs.existsSync(path.join(K, 'varliklar', 'tavla', 'tahta-tasarim', '13', 'oyun', path.basename(kat[id].img)))) gor.push(kat[id].img);
}
bak(!ol.length, 'katalogdaki her tahta ölçüsü tutarlı', ol.slice(0, 3).join('; '));
bak(!gor.length, 'katalogdaki her tahta görseli çekirdekte (varlık modülü ya da imza tahtaları)', gor.join(', '));

// 4. Görselden ölçülüp düzeltilen tahtalar (16 Aralık 2026): yeni ChatGPT tahtalarının alt tabanı 1000 (1022 değil), Kuşatma'nın hane ortası kaydırıldı.
const yeni = ['gulbahce3', 'kusatma3', 'ayna3', 'arkakabin3', 'saga3', 'salon3', 'kafile3', 'porfir3', 'firtina3', 'mevzi3', 'masal3', 'guverte3', 'delft3', 'ayaz3', 'fener3'];
bak(yeni.every(id => kat[id] && kat[id].geo.bot === 1000), 'yeni tahtalarda alt taban görseldeki yerde (1000)');
bak(['lale3', 'bizans3', 'viking3', 'masai3'].every(id => kat[id].geo.cx[6] !== 786), 'Lale, Bizans, Viking, Masai hane ortaları görselden düzeltilmiş');

// 5. Oyuna giden ölçü (yerlesim.js içindeki OLCU bloğu) katalogla aynı
const TO = require(path.join(K, 'araclar', 'tahta-olcu.js'));
bak(fs.readFileSync(TO.CIKTI, 'utf8') === TO.uret(), 'yerlesim.js OLCU bloğu katalogla aynı (değilse: node araclar/tahta-olcu.js)');
bak(Y.olcu('gulbahce3') && Y.olcu('gulbahce3').bot === 1000 && Y.olcu('yok') === null, 'Kit.tavlaYerlesim.olcu katalog ölçüsünü verir');

console.log(kotu ? '\n' + kotu + ' sorun' : '\nyerleşim sınaması temiz');
process.exit(kotu ? 1 : 0);
