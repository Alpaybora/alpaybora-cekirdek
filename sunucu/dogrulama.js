'use strict';
// Satın alma doğrulayıcısı: cordova-plugin-purchase'ın (13.x) doğrulayıcı biçimi. Uygulama her alımda ve açılışta makbuzu
// POST /dogrula?oyun=<id> adresine yollar; cevap { ok, data: { id, latest_receipt, transaction, collection } } olur.
// Ürün ancak burada doğrulanınca uygulamada verilir (kit/native.js). Kulüp aboneliği oyuncu kimliğine (applicationUsername) yazılır;
// sohbet ve sesli görüşme izni bu kayda bakar. Bir abonelik aynı anda tek oyuncu kimliğinde geçerlidir (son doğrulayan).
const KOD_GECERSIZ = 6778001, KOD_ULASILAMADI = 6778002;
const HAK_SAKLAMA = 50000;   // tutulan en çok işlem kaydı

const kimlikMi = x => typeof x === 'string' && /^[\w-]{8,64}$/.test(x);
const hata = (status, code, message) => ({ status, govde: { ok: false, code, status, message } });

function uyeMi(depo, pid, simdi = Date.now()) { const h = depo.v.haklar[pid]; return !!h && h.bitis > simdi; }

function yeniDogrulama({ ayar, depo, apple, google, simdi = () => Date.now(), gunluk = console }) {
  function hakYaz(pid, anahtar, bitis) {
    const V = depo.v;
    const eski = V.aboneSahibi[anahtar];
    if (eski && eski !== pid && V.haklar[eski] && V.haklar[eski].anahtar === anahtar) delete V.haklar[eski];   // abonelik başka kimliğe geçti
    if (!pid) { if (eski && V.haklar[eski] && V.haklar[eski].anahtar === anahtar) V.haklar[eski].bitis = bitis; depo.kaydet(); return; }
    V.aboneSahibi[anahtar] = pid;
    const h = V.haklar[pid];
    if (!h || h.anahtar === anahtar || h.bitis < bitis) V.haklar[pid] = { anahtar, bitis, t: simdi() };
    depo.kaydet();
  }
  function islemYaz(anahtar, kayit) {
    const I = depo.v.islemler;
    if (!I[anahtar]) {
      I[anahtar] = kayit;
      const k = Object.keys(I); if (k.length > HAK_SAKLAMA) for (const x of k.slice(0, k.length - HAK_SAKLAMA)) delete I[x];
      depo.kaydet();
    }
  }
  const tamam = (id, tr, collection) => ({ status: 200, govde: { ok: true, data: { id, latest_receipt: true, transaction: tr, collection } } });

  async function appleDogrula(oyunId, id, tr, pid) {
    let txId = /^\d+$/.test(String(tr.id || '')) ? String(tr.id) : null;
    if (!txId && tr.appStoreReceipt) { try { txId = apple.fisten(tr.appStoreReceipt); } catch (e) { return hata(400, KOD_GECERSIZ, 'makbuz okunamadı'); } }
    if (!txId) return tamam(id, tr, []);   // makbuz geçerli ama alım yok
    const L = await apple.islemler(oyunId, txId);
    if (!L) return hata(400, KOD_GECERSIZ, 'işlem bulunamadı');
    const now = simdi(), gor = new Set(), col = [];
    let abonelikVar = false;
    for (const t of L) {
      if (!t || gor.has(t.transactionId)) continue; gor.add(t.transactionId);
      if (t.bundleId && t.bundleId !== ayar.oyunlar[oyunId].paket) continue;
      if (t.type === 'Auto-Renewable Subscription') { abonelikVar = true; continue; }
      if (t.revocationDate) continue;   // iade edilmiş
      col.push({ id: t.productId, transactionId: String(t.transactionId), purchaseDate: t.purchaseDate });
      islemYaz('a:' + t.transactionId, { pid: pid || '', urun: t.productId, oyun: oyunId, t: now });
    }
    if (abonelikVar) {
      for (const s of await apple.abonelikler(oyunId, txId)) {
        const t = s.islem, surer = s.durum === 1 || s.durum === 4;
        const bitis = s.durum === 4 ? Math.max(t.expiresDate || 0, now + 864e5) : (t.expiresDate || 0);   // ek süredeyken bir gün daha açık
        col.push({ id: t.productId, transactionId: String(t.transactionId), purchaseDate: t.purchaseDate, expiryDate: bitis, isExpired: !surer || bitis <= now, isBillingRetryPeriod: s.durum === 3 });
        hakYaz(pid, 'a:' + t.originalTransactionId, surer ? bitis : 0);
      }
    }
    return tamam(id, tr, col);
  }

  async function googleDogrula(oyunId, id, tr, pid, urunler) {
    let fis = {}; try { fis = JSON.parse(tr.receipt || '{}'); } catch (e) { return hata(400, KOD_GECERSIZ, 'makbuz okunamadı'); }
    const token = tr.purchaseToken || fis.purchaseToken, paket = fis.packageName || ayar.oyunlar[oyunId].paket;
    const ids = fis.productIds || (fis.productId ? [fis.productId] : []);
    if (!token || !ids.length) return hata(400, KOD_GECERSIZ, 'makbuz eksik');
    if (paket !== ayar.oyunlar[oyunId].paket) return hata(400, KOD_GECERSIZ, 'başka uygulamanın makbuzu');
    const now = simdi(), abonelik = 'autoRenewing' in fis || (urunler || []).some(p => p && ids.indexOf(p.id) >= 0 && /subscription/i.test(p.type || ''));
    if (abonelik) {
      const r = await google.abonelik(paket, token);
      if (!r) return hata(400, KOD_GECERSIZ, 'abonelik bulunamadı');
      const durum = r.subscriptionState || '', acik = ['SUBSCRIPTION_STATE_ACTIVE', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 'SUBSCRIPTION_STATE_CANCELED'].indexOf(durum) >= 0;
      const col = (r.lineItems || []).map(li => { const b = Date.parse(li.expiryTime) || 0; return { id: li.productId, transactionId: r.latestOrderId || fis.orderId, purchaseDate: Date.parse(r.startTime) || undefined, expiryDate: b, isExpired: !acik || b <= now, isBillingRetryPeriod: durum === 'SUBSCRIPTION_STATE_ON_HOLD' }; });
      const enGec = col.reduce((m, c) => Math.max(m, c.isExpired ? 0 : c.expiryDate), 0);
      hakYaz(pid, 'g:' + token, enGec);
      return tamam(id, tr, col);
    }
    const col = [];
    for (const u of ids) {
      const r = await google.urun(paket, u, token);
      if (!r) return hata(400, KOD_GECERSIZ, 'alım bulunamadı');
      if (r.purchaseState === 1) return hata(400, KOD_GECERSIZ, 'alım iptal edilmiş');
      if (r.purchaseState === 2) continue;   // ödeme bekliyor: henüz verilmez
      const tid = r.orderId || fis.orderId || token;
      col.push({ id: u, transactionId: tid, purchaseDate: Number(r.purchaseTimeMillis) || undefined });
      islemYaz('g:' + tid, { pid: pid || '', urun: u, oyun: oyunId, t: now });
    }
    return tamam(id, tr, col);
  }

  return async function dogrula(oyunId, govde) {
    if (!ayar.oyunlar[oyunId]) return hata(400, KOD_GECERSIZ, 'bilinmeyen oyun');
    if (!govde || typeof govde !== 'object') return hata(400, KOD_GECERSIZ, 'boş istek');
    const id = typeof govde.id === 'string' ? govde.id : '', tr = govde.transaction || {};
    const ad = govde.additionalData && govde.additionalData.applicationUsername, pid = kimlikMi(ad) ? ad : '';
    const ios = tr.type === 'ios-appstore', android = tr.type === 'android-playstore';
    if (!ios && !android) return hata(400, KOD_GECERSIZ, 'desteklenmeyen mağaza');
    if ((ios && !apple) || (android && !google)) {
      // Mağaza anahtarı girilmemiş. Yayında bu olmamalı: alım doğrulanana kadar bekler (eklenti sonra yeniden dener).
      if (ayar.dogrulamasizKabul) { gunluk.warn('[dogrula] ' + tr.type + ' anahtarı yok, doğrulamadan kabul edildi'); return tamam(id, tr, []); }
      return hata(503, KOD_ULASILAMADI, 'mağaza anahtarı tanımlı değil');
    }
    try { return ios ? await appleDogrula(oyunId, id, tr, pid) : await googleDogrula(oyunId, id, tr, pid, govde.products); }
    catch (e) {
      gunluk.warn('[dogrula] ' + oyunId + ' ' + tr.type + ': ' + e.message);
      return e.gecici ? hata(502, KOD_ULASILAMADI, 'mağazaya ulaşılamadı') : hata(400, KOD_GECERSIZ, 'doğrulanamadı');
    }
  };
}
module.exports = { yeniDogrulama, uyeMi, kimlikMi };
