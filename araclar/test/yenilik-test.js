#!/usr/bin/env node
// Yenilik motoru (masa-yenilik, çekirdek 65): saf yardımcılar. Tarih tohumu, hafta dönüşü, hedef denetimi, ödül ve seri.
'use strict';
const path = require('path'), assert = require('assert');
const Y = require(path.join(__dirname, '../../aileler/masa/yenilik/dosyalar/masa-yenilik.js'));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// Tohum: aynı gün aynı sayı, başka gün başka.
ok(Y.tohum('temas/2026-12-20') === Y.tohum('temas/2026-12-20'), 'tohum sabit');
ok(Y.tohum('temas/2026-12-20') !== Y.tohum('temas/2026-12-21'), 'tohum günle değişir');
const a = Y.rng(5), b = Y.rng(5); ok(a() === b() && a() === b(), 'rng tekrarlanır');
const r = Y.rng(9); let lo = 1, hi = 0; for (let i = 0; i < 1000; i++) { const x = r(); lo = Math.min(lo, x); hi = Math.max(hi, x); } ok(lo >= 0 && hi < 1 && hi - lo > 0.9, 'rng 0–1');
// Hafta: pazartesi başlar.
ok(Y.haftaGunu('2026-12-21') === 0, '21 Aralık 2026 pazartesi'); ok(Y.haftaGunu('2026-12-20') === 6, '20 Aralık pazar');
ok(Y.haftaNo('2026-12-21') === Y.haftaNo('2026-12-27') && Y.haftaNo('2026-12-28') === Y.haftaNo('2026-12-21') + 1, 'hafta sınırı');
const L = ['a', 'b', 'c'].map(id => ({ id }));
const h1 = Y.hafta(L, '2026-12-21'), h2 = Y.hafta(L, '2026-12-28'), h4 = Y.hafta(L, '2027-01-11');
ok(h1.sira === 0 && h1.sezon === 1 && h4.sezon === 2, 'Sezon 1 ilk kuralla başlar, liste bitince Sezon 2'); ok(h2.sira === (h1.sira + 1) % 3, 'her hafta sıradaki kural');
ok(h4.kural.id === h1.kural.id, 'liste dönünce aynı kural'); ok(Y.hafta(L, '2026-12-21').kalan === 7 && Y.hafta(L, '2026-12-27').kalan === 1, 'kalan gün');
ok(Y.hafta([], '2026-12-21') === null, 'boş liste');
// Meydan üreticisi: tarih tohumlu.
const U = (rnd, d) => ({ n: Math.floor(rnd() * 1e6), d });
ok(Y.meydanUret(U, 'x', '2026-12-20').n === Y.meydanUret(U, 'x', '2026-12-20').n, 'meydan herkese aynı');
ok(Y.meydanUret(U, 'x', '2026-12-20').n !== Y.meydanUret(U, 'y', '2026-12-20').n, 'oyuna göre farklı');
// Hedef.
ok(!Y.hedefOk({ tur: 'kazan' }, { kazandi: false }), 'kaybeden geçemez');
ok(Y.hedefOk({ tur: 'fark', n: 5 }, { kazandi: true, fark: 5 }) && !Y.hedefOk({ tur: 'fark', n: 5 }, { kazandi: true, fark: 4 }), 'fark');
ok(Y.hedefOk({ tur: 'hamle', n: 10 }, { kazandi: true, hamle: 10 }) && !Y.hedefOk({ tur: 'hamle', n: 10 }, { kazandi: true, hamle: 11 }), 'hamle ≤');
ok(Y.hedefOk({ tur: 'kiskac', n: 2 }, { kazandi: true, kiskac: 2 }), 'oyuna özel anahtar');
ok(/5/.test(Y.hedefMetin({ tur: 'fark', n: 5 })) && Y.hedefMetin({ metin: 'X' }) === 'X', 'hedef metni');
// Ödül ve seri.
const k = {};
let o = Y.isle(k, 'meydan', true, '2026-12-20'); ok(o.seri === 1 && o.inci === 1 && o.akce === 40, 'ilk gün');
o = Y.isle(k, 'meydan', true, '2026-12-20'); ok(o.zaten && !o.inci, 'günde bir ödül');
o = Y.isle(k, 'meydan', true, '2026-12-21'); ok(o.seri === 2 && o.akce === 60, 'seri artar');
o = Y.isle(k, 'meydan', true, '2026-12-23'); ok(o.seri === 1, 'gün atlanınca seri sıfırlanır');
for (let d = 24; d <= 29; d++) o = Y.isle(k, 'meydan', true, '2026-12-' + d); ok(o.seri === 7 && o.bonus && o.inci === 4, '7 günlük bonus');
ok(Y.seriSimdi(k, '2026-12-30') === 7 && Y.seriSimdi(k, '2026-12-31') === 0, 'gösterilen seri');
o = Y.isle(k, 'meydan', false, '2026-12-30'); ok(!o.inci && k.md === '2026-12-29', 'başarısız gün kayda geçmez');
const w = {}; for (let i = 0; i < 3; i++) o = Y.isle(w, 'hafta', true, '2026-12-22'); ok(o.hn === 3, 'haftada üç');
o = Y.isle(w, 'hafta', true, '2026-12-23'); ok(o.zaten, 'dördüncüsü ödülsüz'); o = Y.isle(w, 'hafta', true, '2026-12-28'); ok(o.hn === 1, 'yeni hafta');
console.log('yenilik-test: ' + n + ' sınama geçti');
