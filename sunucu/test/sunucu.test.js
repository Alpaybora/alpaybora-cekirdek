'use strict';
// Uçtan uca: gerçek HTTP ve WebSocket üzerinden doğrulama, yönetim ve sohbet.
const test = require('node:test'), assert = require('node:assert');
const WebSocket = require('ws');
const { kur } = require('../sunucu');
const { Depo } = require('../depo');

const AYAR = { veri: '', oyunlar: { hapis: { paket: 'com.alpaybora.hapis', appleNo: 1 } }, yonetici: 'gizli-anahtar', ayrilmisAdlar: [], adIzinleri: {}, dogrulamasizKabul: false };
const sub = { transactionId: '9', originalTransactionId: '5', productId: 'kulup', bundleId: 'com.alpaybora.hapis', type: 'Auto-Renewable Subscription', expiresDate: Date.now() + 864e6 };
const apple = { fisten: () => '9', islemler: async () => [sub], abonelikler: async () => [{ durum: 1, islem: sub }] };

test('uçtan uca', async () => {
  const S = kur({ ayar: AYAR, depo: new Depo(''), apple, google: null, gunluk: { warn() {} } });
  await new Promise(r => S.sunucu.listen(0, r));
  const kok = 'http://127.0.0.1:' + S.sunucu.address().port;
  try {
    assert.strictEqual((await (await fetch(kok + '/saglik')).json()).ok, true);
    const ws = (pid, kod, ark) => new Promise(ok => {
      const w = new WebSocket(kok.replace('http', 'ws') + '/ag'), gelen = [];
      w.on('message', d => { const m = JSON.parse(d); gelen.push(m); if (m.t === 'welcome') { w.send(JSON.stringify({ t: 'social', code: kod, friends: [ark] })); setTimeout(() => ok({ w, gelen }), 50); } });
      w.on('open', () => w.send(JSON.stringify({ t: 'hello', v: 1, game: 'hapis', pid })));
    });
    const P1 = '11111111-2222-4333-8444-555555555555', P2 = '21111111-2222-4333-8444-555555555555';
    for (const pid of [P1, P2]) {
      const r = await fetch(kok + '/dogrula?oyun=hapis', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: 'com.alpaybora.hapis', transaction: { type: 'ios-appstore', id: '9', appStoreReceipt: 'x' }, additionalData: { applicationUsername: pid } }) });
      const j = await r.json(); assert.strictEqual(j.ok, true); assert.strictEqual(j.data.collection[0].isExpired, false);
    }
    // Aynı abonelik ikinci kimliğe geçti; birinciyi ayrı bir abonelikle üye yapalım
    S.depo.v.haklar[P1] = { anahtar: 'a:x', bitis: Date.now() + 864e5 };
    const a = await ws(P1, 'AAAAAAAA', 'BBBBBBBB'), b = await ws(P2, 'BBBBBBBB', 'AAAAAAAA');
    a.w.send(JSON.stringify({ t: 'chat', to: 'BBBBBBBB', x: 'merhaba' }));
    await new Promise(r => setTimeout(r, 100));
    assert.deepStrictEqual(b.gelen.filter(m => m.t === 'chat'), [{ t: 'chat', from: 'AAAAAAAA', x: 'merhaba' }]);
    b.w.send(JSON.stringify({ t: 'report', who: 'AAAAAAAA' }));
    await new Promise(r => setTimeout(r, 100));
    assert.strictEqual((await fetch(kok + '/yonetim/sikayetler')).status, 401);
    const L = await (await fetch(kok + '/yonetim/sikayetler', { headers: { authorization: 'Bearer gizli-anahtar' } })).json();
    assert.strictEqual(L.sikayetler.length, 1); assert.deepStrictEqual(L.sikayetler[0].kanit.map(k => k.x), ['merhaba']);
    const k = await fetch(kok + '/yonetim/karar', { method: 'POST', headers: { authorization: 'Bearer gizli-anahtar' }, body: JSON.stringify({ id: L.sikayetler[0].id, karar: 'kapat' }) });
    assert.strictEqual(k.status, 200);
    a.w.close(); b.w.close();
  } finally { S.wss.close(); await new Promise(r => S.sunucu.close(r)); }
});
