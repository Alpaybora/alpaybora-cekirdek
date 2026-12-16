'use strict';
const test = require('node:test'), assert = require('node:assert');
const { turnKaynak, SURE } = require('../turn');
const { Ag } = require('../ag');
const { Depo } = require('../depo');
const { ayarYukle } = require('../ayar');

const ICE = [{ urls: ['stun:stun.cloudflare.com:3478'] }, { urls: ['turn:turn.cloudflare.com:3478?transport=udp'], username: 'u', credential: 'c' }];
const sahteGetir = (cevap = { iceServers: ICE }, ok = true) => {
  const f = async (adres, s) => { f.istekler.push({ adres, s }); return { ok, status: ok ? 201 : 500, json: async () => cevap }; };
  f.istekler = []; return f;
};

test('turn: ayar yoksa kaynak yok', () => { assert.strictEqual(turnKaynak({ turn: null }), null); });
test('turn: Cloudflare API biçimi, oyuncu kimliği gönderilmez, önbellek', async () => {
  let saat = 1_800_000_000_000; const getir = sahteGetir();
  const ver = turnKaynak({ turn: { anahtar: 'KEY1', belirtec: 'TOK' } }, { getir, simdi: () => saat });
  const v = await ver('pid-a');
  assert.deepStrictEqual(v.ice, ICE); assert.strictEqual(v.ttl, SURE);
  const i = getir.istekler[0];
  assert.strictEqual(i.adres, 'https://rtc.live.cloudflare.com/v1/turn/keys/KEY1/credentials/generate-ice-servers');
  assert.strictEqual(i.s.method, 'POST'); assert.strictEqual(i.s.headers.authorization, 'Bearer TOK');
  assert.deepStrictEqual(JSON.parse(i.s.body), { ttl: SURE });
  await ver('pid-a'); assert.strictEqual(getir.istekler.length, 1);
  saat += (SURE * 1000) - 60_000; await ver('pid-a'); assert.strictEqual(getir.istekler.length, 2);
});
test('turn: hatalı yanıt fırlatır', async () => {
  const ver = turnKaynak({ turn: { anahtar: 'K', belirtec: 'T' } }, { getir: sahteGetir({}, false) });
  await assert.rejects(ver('p'));
});

function ortam(turn) {
  const depo = new Depo(''), ag = new Ag({ ayar: { oyunlar: { hapis: { paket: 'com.alpaybora.hapis' } }, ayrilmisAdlar: [], adIzinleri: {} }, depo, turn });
  const b = { gelen: [], gonder: m => b.gelen.push(m), kapat() {} };
  const pid = 'a0000000-0000-4000-8000-000000000000';
  ag.ileti(b, { t: 'hello', v: 1, game: 'hapis', pid });
  return { depo, ag, b, pid };
}
const bekle = () => new Promise(r => setImmediate(r));
test('ice: üye olmayana kimlik verilmez', async () => {
  let cagri = 0; const { ag, b } = ortam(async () => { cagri++; return { ice: ICE, ttl: SURE }; });
  ag.ileti(b, { t: 'ice' }); await bekle();
  assert.deepStrictEqual(b.gelen.at(-1), { t: 'ice', ice: null }); assert.strictEqual(cagri, 0);
});
test('ice: Kulüp üyesine kısa ömürlü kimlik verilir', async () => {
  const { ag, b, depo, pid } = ortam(async () => ({ ice: ICE, ttl: SURE }));
  depo.v.haklar[pid] = { anahtar: 'x', bitis: Date.now() + 864e5 };
  ag.ileti(b, { t: 'ice' }); await bekle();
  assert.deepStrictEqual(b.gelen.at(-1), { t: 'ice', ice: ICE, ttl: SURE });
});
test('ice: TURN yanıt vermezse ice null', async () => {
  const { ag, b, depo, pid } = ortam(async () => { throw new Error('x'); });
  depo.v.haklar[pid] = { anahtar: 'x', bitis: Date.now() + 864e5 };
  ag.ileti(b, { t: 'ice' }); await bekle();
  assert.deepStrictEqual(b.gelen.at(-1), { t: 'ice', ice: null });
});
test('ayar: gizliler dosya yerine içerik olarak verilebilir', () => {
  const env = {
    APPLE_ISSUER_ID: 'i', APPLE_KEY_ID: 'k', APPLE_KEY_P8: '-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----',
    APPLE_ROOT_CA: Buffer.from('sertifika').toString('base64'),
    GOOGLE_HIZMET_HESABI: '{"client_email":"a@b","private_key":"-----BEGIN PRIVATE KEY-----\\nX\\n-----END PRIVATE KEY-----\\n"}',
    CLOUDFLARE_TURN_KEY_ID: 'K', CLOUDFLARE_TURN_API_TOKEN: 'T',
  };
  const a = ayarYukle(env);
  assert.strictEqual(a.apple.p8, '-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----');
  assert.strictEqual(a.apple.kokler[0].toString(), 'sertifika');
  assert.strictEqual(a.google.hesap.client_email, 'a@b');
  assert.ok(a.google.hesap.private_key.includes('\nX\n'));
  assert.deepStrictEqual(a.turn, { anahtar: 'K', belirtec: 'T' });
});
