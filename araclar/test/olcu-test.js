#!/usr/bin/env node
// Tahta ölçüleri tek kaynakta (çekirdek 61): GBV.OLCU tabloları ve GBV.olcuUygula. Kenar değeri mutlak yazılır, hane boyu fark kadar değişir, iki kez uygulamak sonucu değiştirmez.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
let hata = 0; const ok = (k, ad) => { console.log((k ? 'tamam  ' : 'HATA   ') + ad); if (!k) hata++; };
const src = fs.readFileSync(path.join(__dirname, '../../aileler/tavla/varlik/dosyalar/game/vitrin.js'), 'utf8');
const m = src.match(/G\.OLCU = \{[\s\S]*?\n  G\.olcuUygula = [\s\S]*?\} \};\n/);
ok(!!m, 'vitrin.js içinde GBV.OLCU ve GBV.olcuUygula var');
const G = {}; vm.runInNewContext(m ? m[0] : '', { G });
const O = G.OLCU || { ust: {}, alt: {} };
ok(O.kenarUst < 0 && O.kenarAlt < O.kenarUst && O.yigin > 0.8 && O.yigin <= 1, 'kenar payları: pul kenardan taşar, altta daha çok; yığın aralığı çapın altında');
ok(Object.keys(O.ust).length >= 61 && Object.keys(O.alt).length >= 18, 'tablolar dolu (üst ' + Object.keys(O.ust).length + ', alt ' + Object.keys(O.alt).length + ')');
ok(Object.keys(O.ust).concat(Object.keys(O.alt)).every(id => /^([a-z0-9]+3|dn_[a-z0-9]+_[a-z0-9]+)$/.test(id)), 'kimlikler görselli tahta kimliği (…3) ya da görselli dönem tahtası (dn_<dönem>_<anahtar>, çekirdek 67)');
ok(Object.values(O.ust).every(v => v > 30 && v < 130) && Object.values(O.alt).every(v => v > 950 && v < 1140), 'değerler görsel ölçüsünün (1457 × 1079) kenar aralığında');
const ilk = { top: 70, bot: 1000, ph: 370, cx: [1, 2] }, S = { lale3: { geo: ilk }, gulbahce3: { geo: Object.assign({}, ilk) }, yok3: {}, bordo: { geo: Object.assign({}, ilk) } };
G.olcuUygula(S);
const g = S.lale3.geo, b = S.gulbahce3.geo;
ok(g.top === O.ust.lale3 && g.ph === 370 + 70 - O.ust.lale3 && g.bot === 1000, 'üst kenar: değer yazılır, hane boyu fark kadar değişir, alt yerinde');
ok(b.bot === O.alt.gulbahce3 && b.top === O.ust.gulbahce3 && b.ph === 370 + (O.alt.gulbahce3 - 1000) + (70 - O.ust.gulbahce3), 'alt ve üst birlikte: hane boyu iki farkın toplamı kadar değişir');
ok(ilk.top === 70 && ilk.ph === 370, 'ortak ölçü nesnesi (CGEO) yerinde değişmez, tahta kendi kopyasını alır');
ok(S.bordo.geo.top === 70 && !S.yok3.geo, 'tabloda olmayan ya da ölçüsüz tahtaya dokunulmaz');
ok(Object.keys(O.hane || {}).length === 4 && Object.values(O.hane).every(c => c.length === 12 && c.every((v, i) => !i || v > c[i - 1])), 'hane ortaları: dört tahta, on iki hane, soldan sağa artar');
ok(g.cx.length === 12 && g.cx[0] === O.hane.lale3[0] && g.mid === (g.cx[5] + g.cx[6]) / 2 && ilk.cx.length === 2, 'hane ortaları yazılır, orta çubuk iki yarının ortasıdır, ortak ölçü nesnesi değişmez');
const once = JSON.stringify(S); G.olcuUygula(S);
ok(JSON.stringify(S) === once, 'iki kez uygulamak sonucu değiştirmez');
console.log(hata ? hata + ' HATA' : 'Tahta ölçüsü sınaması temiz.');
process.exit(hata ? 1 : 0);
