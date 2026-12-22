'use strict';
// ALPGAMMON'un çevrimiçi özel zarı (22 Aralık 2026): seçim denetlenir, maç iki setle kurulur, atışı sunucu çeker ve yüzler atanın setinden gelir.
const test = require('node:test'), assert = require('node:assert');
const { Ag } = require('../ag'), { Depo } = require('../depo'), { oyun } = require('../oyunlar');
const A = oyun('alpgammon'), R = A.R, Z1 = [[6, 6], [1, 2], [3, 4]], Z2 = [[2, 2], [6, 5], [4, 3]], VARS = R.zarSeti(null, 24);
function ortam() {
  const ag = new Ag({ ayar: { oyunlar: { alpgammon: { paket: 'x' }, hapis: { paket: 'y' } }, ayrilmisAdlar: [], adIzinleri: {} }, depo: new Depo(''), simdi: () => 1.8e12, zamanla: () => 1, iptal() {}, rnd: () => 0.9 });
  const gir = (n, g = 'alpgammon') => { const b = { gelen: [], gonder: m => b.gelen.push(m), kapat() {}, pid: '', oyun: '' }; b.p = n + '0000000-0000-4000-8000-000000000000'; ag.ileti(b, { t: 'hello', v: 1, game: g, pid: b.p, name: 'O' + n }); return b; };
  const son = (b, t) => b.gelen.filter(m => m.t === t).pop();
  return { ag, gir, son };
}
test('seçilen zarlar koltuğa göre maça girer; rövanşta da sahibiyle gider', () => {
  const { ag, gir, son } = ortam(), a = gir('a'), b = gir('b');
  ag.ileti(a, { t: 'secim', v: Z1 }); ag.ileti(b, { t: 'secim', v: Z2 }); ag.ileti(a, { t: 'queue' }); ag.ileti(b, { t: 'queue' });
  const kon = () => { const M = ag.mac.maclar.get(a.p), s = M.pid.indexOf(a.p); assert.deepStrictEqual(M.G.zs[s], Z1); assert.deepStrictEqual(M.G.zs[1 - s], Z2); assert.strictEqual(M.G.butce, 24); assert.deepStrictEqual(son(b, 'start').game.G.zs, M.G.zs); return s; };
  const s0 = kon(); ag.ileti(a, { t: 'secim', v: Z1 }); ag.mac.bitir(ag.mac.maclar.get(a.p), 0, 'hedef'); ag.ileti(a, { t: 'rematch' }); ag.ileti(b, { t: 'rematch' }); assert.strictEqual(kon(), 1 - s0);
});
test('geçersiz seçim reddedilir, varsayılan zar geçer; seçim göndermeyen de oynar', () => {
  for (const v of [[[6, 6], [6, 5], [6, 4]], [[6, 5], [1, 2], [3, 4]], [[1, 1], [2, 2], [3, 4]], [[1, 1], [2, 3], [3, 2]], [[0, 0], [1, 2], [3, 4]], [[7, 7], [1, 2], [1, 3]], [[1.5, 1.5], [1, 2], [3, 4]], [[1, 1], [1, 2]], 'x', null, { length: 3 }, [['1', '1'], [1, 2], [3, 4]]]) {
    const { ag, gir, son } = ortam(), a = gir('a'), b = gir('b'); ag.ileti(a, { t: 'secim', v: Z1 }); ag.ileti(a, { t: 'secim', v }); assert.strictEqual(son(a, 'error').code, 'secim', JSON.stringify(v));
    ag.ileti(a, { t: 'queue' }); ag.ileti(b, { t: 'queue' }); assert.deepStrictEqual(ag.mac.maclar.get(a.p).G.zs, [VARS, VARS]);
  }
});
test('seçimi olmayan oyunda ileti etkisizdir', () => { const { ag, gir, son } = ortam(), a = gir('a', 'hapis'); ag.ileti(a, { t: 'secim', v: Z1 }); assert.strictEqual(son(a, 'error'), undefined); assert.strictEqual(ag.mac.secimler.size, 0); });
test('atışlar atanın setinden gelir; yarısı boş, üç seçim eşit sıklıkta; kilitte standart zar', () => {
  const say = {}; let n = 0;
  for (let k = 0; k < 6000; k++) {
    const G = A.yeni(R, [Z1, Z2]); G.seed = (k * 2654435761) >>> 0; const z = A.zarla(G, new (require('../mac').Mac)({ ag: {} }).zarCek(G)), S = G.zs[G.roller], i = S.findIndex(x => x[0] === z[0] && x[1] === z[1]);
    assert.ok(i >= 0 || (z[0] === 0 && z[1] === 0)); say[i] = (say[i] || 0) + 1; n++;
  }
  assert.ok(Math.abs(say[-1] / n - 0.5) < 0.03, 'boş ' + say[-1] / n); for (const i of [0, 1, 2]) assert.ok(Math.abs(say[i] / n - 1 / 6) < 0.025, i + ': ' + say[i] / n);
  const G = A.yeni(R, [Z1, Z2]); G.kuru = R.KURU; assert.deepStrictEqual(A.zarla(G, [5, 2, 1]), [5, 2]);
});
