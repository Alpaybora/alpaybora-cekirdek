'use strict';
// Mağazalara giden istekler. Apple: App Store Server API (Apple'ın resmi kütüphanesi, imza zinciri Apple kök sertifikasına kadar denetlenir).
// Google: Google Play Developer API (hizmet hesabıyla). İkisi de dogrulama.js'e aynı biçimde veri verir; sınamalarda yerlerine sahtesi konur.
const crypto = require('crypto');

class GeciciHata extends Error { constructor(m) { super(m); this.gecici = true; } }   // mağazaya ulaşılamadı: eklenti sonra yeniden dener

function appleKaynak(ayar) {
  const L = require('@apple/app-store-server-library');
  const A = ayar.apple, ist = {}, dog = {};
  const oyun = id => { const o = ayar.oyunlar[id]; if (!o) throw new Error('bilinmeyen oyun'); return o; };
  const istemci = (id, ortam) => (ist[id + ortam] = ist[id + ortam] || new L.AppStoreServerAPIClient(A.p8, A.keyId, A.issuer, oyun(id).paket, ortam));
  const dogrulayici = (id, ortam) => {
    if (dog[id + ortam]) return dog[id + ortam];
    const o = oyun(id), uretim = ortam === L.Environment.PRODUCTION;
    if (uretim && !o.appleNo) throw new Error('APPLE_UYGULAMA_NO içinde ' + id + ' yok (App Store Connect > Uygulama bilgileri > Apple ID)');
    return (dog[id + ortam] = new L.SignedDataVerifier(A.kokler, A.cevrimiciDenetim, ortam, o.paket, uretim ? o.appleNo : undefined));
  };
  // Önce üretim ortamına sorulur; işlem orada yoksa (404) deneme ortamına (TestFlight ve sandbox alımları).
  async function cagir(id, fn) {
    for (const ortam of [L.Environment.PRODUCTION, L.Environment.SANDBOX]) {
      try { return { ortam, r: await fn(istemci(id, ortam)) }; }
      catch (e) {
        if (e instanceof L.APIException) {
          if (e.httpStatusCode === 404 && ortam === L.Environment.PRODUCTION) continue;
          if (e.httpStatusCode === 404) return null;
          if (e.httpStatusCode === 429 || e.httpStatusCode >= 500) throw new GeciciHata('Apple ' + e.httpStatusCode);
          throw new Error('Apple ' + e.httpStatusCode + ' ' + (e.apiError || ''));
        }
        throw new GeciciHata('Apple: ' + e.message);   // ağ hatası
      }
    }
    return null;
  }
  const coz = (id, ortam, jws) => dogrulayici(id, ortam).verifyAndDecodeTransaction(jws);
  return {
    fisten: fis => new L.ReceiptUtility().extractTransactionIdFromAppReceipt(fis),
    // Verilen işlem ve oyuncunun bu uygulamadaki işlem geçmişi (en çok 5 sayfa)
    async islemler(id, txId) {
      const out = [], c = await cagir(id, x => x.getTransactionInfo(txId));
      if (!c) return null;
      if (c.r.signedTransactionInfo) out.push(await coz(id, c.ortam, c.r.signedTransactionInfo));
      let rev = null;
      for (let i = 0; i < 5; i++) {
        const h = await istemci(id, c.ortam).getTransactionHistory(txId, rev, {}, L.GetTransactionHistoryVersion.V2).catch(() => null);
        if (!h) break;
        for (const j of h.signedTransactions || []) out.push(await coz(id, c.ortam, j));
        if (!h.hasMore) break; rev = h.revision;
      }
      return out;
    },
    // Bütün abonelik gruplarındaki son işlemler ve durumları (1 sürüyor, 2 bitti, 3 ödeme yeniden deneniyor, 4 ek süre, 5 iade)
    async abonelikler(id, txId) {
      const c = await cagir(id, x => x.getAllSubscriptionStatuses(txId)), out = [];
      if (!c) return out;
      for (const g of c.r.data || []) for (const t of g.lastTransactions || []) if (t.signedTransactionInfo) out.push({ durum: t.status, islem: await coz(id, c.ortam, t.signedTransactionInfo) });
      return out;
    },
  };
}

function googleKaynak(ayar, getir = fetch) {
  const H = ayar.google.hesap, KOK = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/';
  let jeton = null, bitis = 0;
  const b64 = x => Buffer.from(x).toString('base64url');
  async function erisim() {
    if (jeton && Date.now() < bitis - 60000) return jeton;
    const t = Math.floor(Date.now() / 1000), aud = H.token_uri || 'https://oauth2.googleapis.com/token';
    const govde = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: H.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud, iat: t, exp: t + 3600 }));
    const imza = crypto.createSign('RSA-SHA256').update(govde).sign(H.private_key).toString('base64url');
    let r;
    try { r = await getir(aud, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: govde + '.' + imza }) }); }
    catch (e) { throw new GeciciHata('Google jeton: ' + e.message); }
    if (!r.ok) throw new GeciciHata('Google jeton ' + r.status);
    const j = await r.json(); jeton = j.access_token; bitis = Date.now() + (j.expires_in || 3600) * 1000;
    return jeton;
  }
  async function al(yol) {
    let r;
    try { r = await getir(KOK + yol, { headers: { authorization: 'Bearer ' + await erisim() } }); }
    catch (e) { if (e.gecici) throw e; throw new GeciciHata('Google: ' + e.message); }
    if (r.status === 400 || r.status === 404 || r.status === 410) return null;   // jeton geçersiz ya da çok eski
    if (!r.ok) throw new GeciciHata('Google ' + r.status);   // 401/403: hizmet hesabının Play Console izni eksik (KURULUM.md)
    return r.json();
  }
  const e = encodeURIComponent;
  return {
    urun: (paket, urun, token) => al(e(paket) + '/purchases/products/' + e(urun) + '/tokens/' + e(token)),
    abonelik: (paket, token) => al(e(paket) + '/purchases/subscriptionsv2/tokens/' + e(token)),
  };
}
module.exports = { appleKaynak, googleKaynak, GeciciHata };
