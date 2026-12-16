'use strict';
// Sunucu ayarları: hepsi ortam değişkeninden okunur (gizli anahtarlar depoya girmez). Ayrıntı: KURULUM.md.
const fs = require('fs'), path = require('path');

const liste = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);
const esle = s => Object.fromEntries(liste(s).map(x => { const i = x.indexOf(':'); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }).filter(x => x[0] && x[1]));
// Gizli değerler dosya yolu ya da doğrudan içerik olabilir: hazır barındırmalar (Render, Railway, Fly) gizlileri çoğu zaman
// ortam değişkeni olarak tutar. "-----BEGIN" ile başlayan anahtar ve "{" ile başlayan JSON içerik sayılır; anahtardaki "\\n" satır sonuna döner.
const icerikMi = s => /^\s*(-----BEGIN|\{)/.test(s);
const oku = f => (!f ? '' : !icerikMi(f) ? fs.readFileSync(f, 'utf8') : /^\s*-----BEGIN/.test(f) ? String(f).replace(/\\n/g, '\n') : String(f));
// Kök sertifika: dosya yolu ya da base64 (DER .cer dosyasının base64'ü, ör. base64 -w0 AppleRootCA-G3.cer).
const sertifika = x => (fs.existsSync(x) ? fs.readFileSync(x) : Buffer.from(x, 'base64'));

function ayarYukle(env = process.env) {
  // Oyunlar: çekirdeğin oyunlar.json kaydı. Paket kimliği varsayılan com.alpaybora.<id>; farklıysa PAKETLER=oyun:paket,...
  const kayit = path.resolve(env.OYUNLAR || path.join(__dirname, '..', 'oyunlar.json'));
  const L = JSON.parse(fs.readFileSync(kayit, 'utf8')).oyunlar || [], ids = L.map(o => o.id);
  // Oyunun cihazdaki kimliği (config.js id) kayıttakinden farklıysa (Gulbaha: 'gulbahar') "kayit" alanında yazar; sunucu ikisini de tanır.
  const takma = {}; for (const o of L) if (o.kayit && o.kayit !== o.id) takma[o.kayit] = o.id;
  const paket = esle(env.PAKETLER), appleNo = esle(env.APPLE_UYGULAMA_NO);
  const oyunlar = {};
  for (const id of ids) oyunlar[id] = { paket: paket[id] || 'com.alpaybora.' + id, appleNo: appleNo[id] ? Number(appleNo[id]) : 0 };
  for (const [k, id] of Object.entries(takma)) oyunlar[k] = oyunlar[id];
  const apple = env.APPLE_ISSUER_ID && env.APPLE_KEY_ID && env.APPLE_KEY_P8 && env.APPLE_ROOT_CA ? {
    issuer: env.APPLE_ISSUER_ID, keyId: env.APPLE_KEY_ID, p8: oku(env.APPLE_KEY_P8),
    kokler: liste(env.APPLE_ROOT_CA).map(sertifika),
    cevrimiciDenetim: env.APPLE_CEVRIMICI_DENETIM !== '0',
  } : null;
  const google = env.GOOGLE_HIZMET_HESABI ? { hesap: JSON.parse(oku(env.GOOGLE_HIZMET_HESABI)) } : null;
  // Sesli görüşme için kısa ömürlü TURN kimliği (turn.js, Cloudflare Realtime TURN). Yoksa oyunun config.js RTC.ice listesi kullanılır.
  const turn = env.CLOUDFLARE_TURN_KEY_ID && env.CLOUDFLARE_TURN_API_TOKEN ? { anahtar: env.CLOUDFLARE_TURN_KEY_ID, belirtec: env.CLOUDFLARE_TURN_API_TOKEN } : null;
  return {
    port: Number(env.PORT || 8080),
    veri: path.resolve(env.VERI_DIZINI || path.join(__dirname, 'veri')),
    oyunlar, apple, google, turn,
    yonetici: env.YONETICI_ANAHTARI || '',
    // Ayrılmış oyuncu adları (KARARLAR.md, 6 ve 15 Aralık 2026; ad içinde geçmesi yeter, adlar.js): yalnız izin verilen oyuncu kimliklerine açılır.
    ayrilmisAdlar: liste(env.AYRILMIS_ADLAR || 'Alpaybora,Neslihan,Boransemi,Süleyman,Kağan,Gökhan,Leyle'),
    adIzinleri: esle(env.AD_IZINLERI),   // ad:oyuncu-kimligi,...
    // Anahtarı girilmemiş mağazanın makbuzu doğrulanmadan kabul edilsin mi (yalnız deneme kurulumu için). Yayında 0 kalır.
    dogrulamasizKabul: env.DOGRULAMASIZ_KABUL === '1',
  };
}
module.exports = { ayarYukle, liste, esle };
