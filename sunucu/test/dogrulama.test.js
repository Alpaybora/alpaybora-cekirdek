'use strict';
const test = require('node:test'), assert = require('node:assert');
const { yeniDogrulama, uyeMi, katmanBul } = require('../dogrulama');
const { Depo } = require('../depo');
const { GeciciHata } = require('../magaza');

const AYAR = { oyunlar: { hapis: { paket: 'com.alpaybora.hapis', appleNo: 1 } }, dogrulamasizKabul: false };
const SESSIZ = { warn() {} };
const SIMDI = 1_800_000_000_000, GUN = 864e5;
const PID = '11111111-2222-4333-8444-555555555555', PID2 = '99999999-2222-4333-8444-555555555555';

function appleSahte(islemler, abonelik) {
  return { fisten: () => '2000', islemler: async () => islemler, abonelikler: async () => abonelik || [] };
}
const kur = (o) => { const depo = new Depo(''); return { depo, dogrula: yeniDogrulama(Object.assign({ ayar: AYAR, depo, simdi: () => SIMDI, gunluk: SESSIZ }, o)) }; };
const ios = (id, ek) => ({ id: 'com.alpaybora.hapis', type: 'application', transaction: Object.assign({ type: 'ios-appstore', id: id, appStoreReceipt: 'MIIx' }, ek), additionalData: { applicationUsername: PID } });

test('App Store: sarf ürün doğrulanır, eklenti biçiminde döner', async () => {
  const { dogrula, depo } = kur({ apple: appleSahte([{ transactionId: '2000', originalTransactionId: '2000', productId: 'com.alpaybora.hapis.inci60', bundleId: 'com.alpaybora.hapis', type: 'Consumable', purchaseDate: SIMDI }]) });
  const r = await dogrula('hapis', ios('2000'));
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.govde.ok, true);
  assert.strictEqual(r.govde.data.id, 'com.alpaybora.hapis');
  assert.strictEqual(r.govde.data.latest_receipt, true);
  assert.deepStrictEqual(r.govde.data.collection.map(c => c.id), ['com.alpaybora.hapis.inci60']);
  assert.strictEqual(depo.v.islemler['a:2000'].pid, PID);
});
test('App Store: iade edilmiş ve başka uygulamanın işlemi listeye girmez', async () => {
  const { dogrula } = kur({ apple: appleSahte([
    { transactionId: '1', productId: 'a', bundleId: 'com.alpaybora.hapis', type: 'Non-Consumable', revocationDate: SIMDI },
    { transactionId: '2', productId: 'b', bundleId: 'com.baska.uygulama', type: 'Non-Consumable' },
    { transactionId: '3', productId: 'c', bundleId: 'com.alpaybora.hapis', type: 'Non-Consumable' }]) });
  const r = await dogrula('hapis', ios('3'));
  assert.deepStrictEqual(r.govde.data.collection.map(c => c.id), ['c']);
});
test('App Store: süren abonelik oyuncuya Kulüp hakkı yazar; başka kimlik doğrularsa hak ona geçer', async () => {
  const sub = { transactionId: '9', originalTransactionId: '5', productId: 'kulup', bundleId: 'com.alpaybora.hapis', type: 'Auto-Renewable Subscription', expiresDate: SIMDI + 10 * GUN };
  const { dogrula, depo } = kur({ apple: appleSahte([sub], [{ durum: 1, islem: sub }]) });
  const r = await dogrula('hapis', ios('9'));
  const c = r.govde.data.collection[0];
  assert.strictEqual(c.isExpired, false); assert.strictEqual(c.expiryDate, SIMDI + 10 * GUN);
  assert.ok(uyeMi(depo, PID, SIMDI));
  const b = ios('9'); b.additionalData.applicationUsername = PID2;
  await dogrula('hapis', b);
  assert.ok(uyeMi(depo, PID2, SIMDI)); assert.ok(!uyeMi(depo, PID, SIMDI));
});
test('App Store: biten abonelik hakkı kapatır', async () => {
  const sub = { transactionId: '9', originalTransactionId: '5', productId: 'kulup', bundleId: 'com.alpaybora.hapis', type: 'Auto-Renewable Subscription', expiresDate: SIMDI - GUN };
  const { dogrula, depo } = kur({ apple: appleSahte([sub], [{ durum: 2, islem: sub }]) });
  const r = await dogrula('hapis', ios('9'));
  assert.strictEqual(r.govde.data.collection[0].isExpired, true);
  assert.ok(!uyeMi(depo, PID, SIMDI));
});
test('App Store: makbuzda alım yoksa boş liste; işlem bulunamazsa geçersiz', async () => {
  let { dogrula } = kur({ apple: { fisten: () => null } });
  let r = await dogrula('hapis', ios('com.alpaybora.hapis'));
  assert.deepStrictEqual(r.govde.data.collection, []);
  ({ dogrula } = kur({ apple: appleSahte(null) }));
  r = await dogrula('hapis', ios('42'));
  assert.strictEqual(r.govde.ok, false); assert.strictEqual(r.govde.code, 6778001);
});
test('mağazaya ulaşılamazsa geçici hata (eklenti yeniden dener, alım kapanmaz)', async () => {
  const { dogrula } = kur({ apple: { fisten: () => '1', islemler: async () => { throw new GeciciHata('x'); } } });
  const r = await dogrula('hapis', ios('1'));
  assert.strictEqual(r.status, 502); assert.strictEqual(r.govde.code, 6778002);
});
test('anahtar yoksa doğrulamadan kabul edilmez', async () => {
  const { dogrula } = kur({ apple: null });
  const r = await dogrula('hapis', ios('1'));
  assert.strictEqual(r.govde.ok, false); assert.strictEqual(r.govde.code, 6778002);
});
test('bilinmeyen oyun ve mağaza reddedilir', async () => {
  const { dogrula } = kur({ apple: appleSahte([]) });
  assert.strictEqual((await dogrula('yok', ios('1'))).govde.ok, false);
  assert.strictEqual((await dogrula('hapis', { id: 'x', transaction: { type: 'windows-store-transaction' } })).govde.ok, false);
});

const play = (fis, ek) => ({ id: 'com.alpaybora.hapis.inci60', type: 'consumable', transaction: { type: 'android-playstore', purchaseToken: 'tok', receipt: JSON.stringify(fis), signature: 's' }, additionalData: { applicationUsername: PID }, products: ek || [] });
test('Google Play: alınmış ürün geçer, bekleyen verilmez, iptal reddedilir', async () => {
  const fis = { orderId: 'GPA.1', packageName: 'com.alpaybora.hapis', productId: 'com.alpaybora.hapis.inci60', purchaseToken: 'tok' };
  let durum = 0;
  const { dogrula, depo } = kur({ google: { urun: async () => ({ purchaseState: durum, orderId: 'GPA.1', purchaseTimeMillis: String(SIMDI) }) } });
  let r = await dogrula('hapis', play(fis));
  assert.deepStrictEqual(r.govde.data.collection.map(c => c.transactionId), ['GPA.1']);
  assert.strictEqual(depo.v.islemler['g:GPA.1'].pid, PID);
  durum = 2; r = await dogrula('hapis', play(fis)); assert.deepStrictEqual(r.govde.data.collection, []);
  durum = 1; r = await dogrula('hapis', play(fis)); assert.strictEqual(r.govde.ok, false);
});
test('Google Play: başka paketin makbuzu reddedilir', async () => {
  const { dogrula } = kur({ google: { urun: async () => ({ purchaseState: 0 }) } });
  const r = await dogrula('hapis', play({ packageName: 'com.baska', productId: 'x', purchaseToken: 'tok' }));
  assert.strictEqual(r.govde.ok, false);
});
test('Google Play: abonelik süresi ve Kulüp hakkı', async () => {
  const fis = { orderId: 'GPA.2', packageName: 'com.alpaybora.hapis', productId: 'kulup', purchaseToken: 'tok', autoRenewing: true };
  const { dogrula, depo } = kur({ google: { abonelik: async () => ({ subscriptionState: 'SUBSCRIPTION_STATE_ACTIVE', latestOrderId: 'GPA.2..0', startTime: '2026-12-01T00:00:00Z', lineItems: [{ productId: 'kulup', expiryTime: new Date(SIMDI + 5 * GUN).toISOString() }] }) } });
  const r = await dogrula('hapis', play(fis));
  assert.strictEqual(r.govde.data.collection[0].isExpired, false);
  assert.ok(uyeMi(depo, PID, SIMDI));
});

test('Maç sohbeti kademesi Kulüpten ayrı tutulur; ürün kimliği önekli gelse de tanınır', async () => {
  const kulup = { transactionId: '9', originalTransactionId: '5', productId: 'com.alpaybora.hapis.kulup', bundleId: 'com.alpaybora.hapis', type: 'Auto-Renewable Subscription', expiresDate: SIMDI + 10 * GUN };
  const soh = { transactionId: '19', originalTransactionId: '15', productId: 'com.alpaybora.hapis.sohbet_gumus', bundleId: 'com.alpaybora.hapis', type: 'Auto-Renewable Subscription', expiresDate: SIMDI + 20 * GUN };
  const { dogrula, depo } = kur({ apple: appleSahte([kulup, soh], [{ durum: 1, islem: kulup }, { durum: 1, islem: soh }]) });
  await dogrula('hapis', ios('9'));
  assert.ok(uyeMi(depo, PID, SIMDI));
  assert.strictEqual(katmanBul(depo, PID, SIMDI), 2);
  assert.strictEqual(katmanBul(depo, PID, SIMDI + 21 * GUN), 0);
});
