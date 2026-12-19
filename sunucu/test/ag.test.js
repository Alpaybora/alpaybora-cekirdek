'use strict';
const test = require('node:test'), assert = require('node:assert');
const { Ag } = require('../ag');
const { Depo } = require('../depo');

const GUN = 864e5;
const AYAR = { oyunlar: { hapis: { paket: 'com.alpaybora.hapis' }, brade: { paket: 'com.alpaybora.brade' }, adugo: { paket: 'com.alpaybora.adugo' } }, ayrilmisAdlar: ['Alpaybora'], adIzinleri: {} };
function ortam() {
  let saat = 1_800_000_000_000;
  const depo = new Depo(''), ag = new Ag({ ayar: AYAR, depo, simdi: () => saat });
  const oyuncu = (n, kod, oyun) => {
    const b = { gelen: [], gonder: m => b.gelen.push(m), kapat() {}, pid: '', oyun: '' };
    const pid = n + '0000000-0000-4000-8000-000000000000';
    ag.ileti(b, { t: 'hello', v: 1, game: oyun || 'hapis', pid });
    b.token = b.gelen.find(m => m.t === 'welcome').token;
    b.kod = kod; b.pidim = pid;
    return b;
  };
  const uye = b => { depo.v.haklar[b.pidim] = { anahtar: 'a:' + b.kod, bitis: saat + 30 * GUN }; };
  const son = b => b.gelen[b.gelen.length - 1];
  return { depo, ag, oyuncu, uye, son, ileri: ms => { saat += ms; } };
}
const arkadas = (ag, a, b) => { ag.ileti(a, { t: 'social', code: a.kod, friends: [b.kod], blocked: [] }); ag.ileti(b, { t: 'social', code: b.kod, friends: [a.kod], blocked: [] }); };

test('kimlik: anahtarı bilmeyen aynı kimliği kullanamaz', () => {
  const { ag, oyuncu } = ortam(); const a = oyuncu('a', 'AAAAAAAA');
  const sahte = { gelen: [], gonder: m => sahte.gelen.push(m) };
  ag.ileti(sahte, { t: 'hello', v: 1, game: 'hapis', pid: a.pidim, token: 'yanlis' });
  assert.deepStrictEqual(sahte.gelen, [{ t: 'error', code: 'auth' }]);
  ag.ileti(sahte, { t: 'hello', v: 1, game: 'hapis', pid: a.pidim, token: a.token });
  assert.strictEqual(sahte.gelen[1].t, 'welcome');
});
test('çevrimiçi maç kapalı (maç kaydı olmayan oyun: Adugo)', () => {
  const { ag, oyuncu, son } = ortam(); const a = oyuncu('a', 'AAAAAAAA', 'adugo');
  ag.ileti(a, { t: 'queue' }); assert.deepStrictEqual(son(a), { t: 'error', code: 'kapali' });
});
test('sohbet: karşılıklı arkadaş ve iki üye arasında süzülerek geçer; from sunucu yazar', () => {
  const { ag, oyuncu, uye, son } = ortam(); const a = oyuncu('a', 'AAAAAAAA'), b = oyuncu('b', 'BBBBBBBB');
  arkadas(ag, a, b); uye(a); uye(b);
  ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', from: 'CCCCCCCC', x: 'selam salak' });
  assert.deepStrictEqual(son(b), { t: 'chat', from: 'AAAAAAAA', x: 'selam *****' });
});
test('sohbet: üye olmayan, tek taraflı arkadaş, engellenen ve üye olmayan alıcı geçemez', () => {
  const { ag, oyuncu, uye, son } = ortam(); const a = oyuncu('a', 'AAAAAAAA'), b = oyuncu('b', 'BBBBBBBB');
  arkadas(ag, a, b);
  ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', x: 'selam' }); assert.strictEqual(son(a).code, 'uye');
  uye(a); ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', x: 'selam' }); assert.strictEqual(son(a).code, 'aliciuye');
  uye(b);
  ag.ileti(b, { t: 'social', code: 'BBBBBBBB', friends: [], blocked: [] });
  ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', x: 'selam' }); assert.strictEqual(son(a).code, 'engel');
  ag.ileti(b, { t: 'social', code: 'BBBBBBBB', friends: ['AAAAAAAA'], blocked: ['AAAAAAAA'] });
  ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', x: 'selam' }); assert.strictEqual(son(a).code, 'engel');
  assert.ok(!b.gelen.some(m => m.t === 'chat'));
});
test('sohbet: bağlantı ve numara geçmez; hız sınırı', () => {
  const { ag, oyuncu, uye, son } = ortam(); const a = oyuncu('a', 'AAAAAAAA'), b = oyuncu('b', 'BBBBBBBB');
  arkadas(ag, a, b); uye(a); uye(b);
  ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', x: 'numaram 0532 111 22 33' }); assert.strictEqual(son(a).code, 'icerik');
  for (let i = 0; i < 8; i++) ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', x: 'm' + i });
  ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', x: 'fazla' }); assert.strictEqual(son(a).code, 'hiz');
});
test('sohbet: alıcı çevrimdışıysa bekler, bağlanınca gelir; 7 günden eskisi gelmez', () => {
  const { ag, oyuncu, uye, ileri } = ortam(); const a = oyuncu('a', 'AAAAAAAA'), b = oyuncu('b', 'BBBBBBBB');
  arkadas(ag, a, b); uye(a); uye(b);
  ag.koptu(b);
  ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', x: 'eski' }); ileri(8 * 864e5); uye(a); uye(b);
  ag.ileti(a, { t: 'chat', to: 'BBBBBBBB', x: 'yeni' });
  const b2 = { gelen: [], gonder: m => b2.gelen.push(m) };
  ag.ileti(b2, { t: 'hello', v: 1, game: 'brade', pid: b.pidim, token: b.token });
  ag.ileti(b2, { t: 'social', code: 'BBBBBBBB', friends: ['AAAAAAAA'] });
  assert.deepStrictEqual(b2.gelen.filter(m => m.t === 'chat').map(m => m.x), ['yeni']);
});
test('arkadaş kodu başkasındaysa kod hatası', () => {
  const { ag, oyuncu, son } = ortam(); const a = oyuncu('a', 'AAAAAAAA'), b = oyuncu('b', 'BBBBBBBB');
  ag.ileti(a, { t: 'social', code: 'AAAAAAAA' }); ag.ileti(b, { t: 'social', code: 'AAAAAAAA' });
  assert.deepStrictEqual(son(b), { t: 'error', code: 'kod' });
});
test('sesli görüşme: çevrimdışı arkadaşa "off", çevrimiçine aktarılır', () => {
  const { ag, oyuncu, uye, son } = ortam(); const a = oyuncu('a', 'AAAAAAAA'), b = oyuncu('b', 'BBBBBBBB');
  arkadas(ag, a, b); uye(a); uye(b);
  ag.ileti(a, { t: 'rtc', to: 'BBBBBBBB', k: 'ring' }); assert.deepStrictEqual(son(b), { t: 'rtc', from: 'AAAAAAAA', k: 'ring', d: undefined });
  ag.koptu(b); ag.ileti(a, { t: 'rtc', to: 'BBBBBBBB', k: 'ring' }); assert.deepStrictEqual(son(a), { t: 'rtc', from: 'BBBBBBBB', k: 'off' });
});
test('şikayet: kanıtı sunucu ekler, üç ayrı şikayette sohbet kapanır, yönetici açar', () => {
  const { ag, oyuncu, uye, son, depo } = ortam();
  const k = oyuncu('k', 'KKKKKKKK'), s = ['a', 'b', 'c'].map((n, i) => oyuncu(n, 'ABCDEFG' + 'HJK'[i]));
  ag.ileti(k, { t: 'social', code: k.kod, friends: s.map(x => x.kod) }); uye(k);
  for (const x of s) { ag.ileti(x, { t: 'social', code: x.kod, friends: [k.kod] }); uye(x); }
  ag.ileti(k, { t: 'chat', to: s[0].kod, x: 'kötü söz' });
  ag.ileti(s[0], { t: 'report', who: k.kod, last: ['istemci'] });
  assert.deepStrictEqual(depo.v.sikayetler[0].kanit.map(m => m.x), ['kötü söz']);
  ag.ileti(s[0], { t: 'report', who: k.kod }); assert.strictEqual(depo.v.sikayetler.length, 1);   // günde bir
  ag.ileti(s[1], { t: 'report', who: k.kod }); ag.ileti(s[2], { t: 'report', who: k.kod });
  ag.ileti(k, { t: 'chat', to: s[0].kod, x: 'selam' }); assert.strictEqual(son(k).code, 'susturuldu');
  assert.ok(ag.karar(depo.v.sikayetler[0].id, 'ac'));
  ag.ileti(k, { t: 'chat', to: s[0].kod, x: 'selam' }); assert.strictEqual(son(s[0]).x, 'selam');
  ag.karar(depo.v.sikayetler[1].id, 'yasak');
  ag.ileti(k, { t: 'chat', to: s[0].kod, x: 'selam' }); assert.strictEqual(son(k).code, 'yasak');
});
test('ad: uygunsuz ve ayrılmış ad reddedilir', () => {
  const { ag, oyuncu, son, depo } = ortam(); const a = oyuncu('a', 'AAAAAAAA');
  ag.ileti(a, { t: 'name', name: 'salak' }); assert.strictEqual(son(a).code, 'ad');
  ag.ileti(a, { t: 'name', name: 'alpaybora' }); assert.strictEqual(son(a).code, 'ad');
  ag.ileti(a, { t: 'name', name: 'Deniz' }); assert.strictEqual(depo.v.oyuncular[a.pidim].ad, 'Deniz');
});
test('kayıt silme her şeyi siler', () => {
  const { ag, oyuncu, uye, son, depo } = ortam(); const a = oyuncu('a', 'AAAAAAAA');
  ag.ileti(a, { t: 'social', code: 'AAAAAAAA' }); uye(a); depo.v.aboneSahibi['a:AAAAAAAA'] = a.pidim;
  ag.ileti(a, { t: 'forget' });
  assert.deepStrictEqual(son(a), { t: 'forgotten' });
  assert.ok(!depo.v.oyuncular[a.pidim] && !depo.v.kodlar.AAAAAAAA && !depo.v.haklar[a.pidim] && !depo.v.aboneSahibi['a:AAAAAAAA']);
});
