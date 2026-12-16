'use strict';
// Sesli görüşme için kısa ömürlü TURN kimliği (çekirdek 43). Ses iki cihaz arasında doğrudan akar; farklı ağlardaki iki cihaz
// (ör. mobil veri ve ev Wi-Fi'si) çoğu zaman ancak bir TURN aktarıcısıyla bağlanır. Hazır barındırmalar UDP vermediği için TURN
// bu sunucuda çalışmaz; Cloudflare Realtime TURN kullanılır ve kalıcı parola uygulamaya gömülmez: sunucu her oyuncuya birkaç
// saatlik kimlik üretir (KURULUM.md 9). Ayarlar: CLOUDFLARE_TURN_KEY_ID, CLOUDFLARE_TURN_API_TOKEN. Cloudflare'e oyuncu kimliği
// gönderilmez. Yalnız sesli görüşme hakkı olan oyuncu (Kulüp üyesi ya da maç sohbeti kademesi) kimlik alır (ag.js).
const SURE = 6 * 3600;          // saniye
const YENILE = 30 * 60 * 1000;  // önbellekteki kimliğin bitmesine bu kadar kala yenisi üretilir

function turnKaynak(ayar, { getir = globalThis.fetch, simdi = () => Date.now() } = {}) {
  if (!ayar.turn) return null;
  const adres = 'https://rtc.live.cloudflare.com/v1/turn/keys/' + encodeURIComponent(ayar.turn.anahtar) + '/credentials/generate-ice-servers';
  const onbellek = new Map();   // pid -> { ice, ttl, bitis }
  return async function iceVer(pid) {
    const o = onbellek.get(pid), now = simdi();
    if (o && o.bitis - now > YENILE) return { ice: o.ice, ttl: Math.round((o.bitis - now) / 1000) };
    const r = await getir(adres, {
      method: 'POST',
      headers: { authorization: 'Bearer ' + ayar.turn.belirtec, 'content-type': 'application/json' },
      body: JSON.stringify({ ttl: SURE }),
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) throw new Error('turn ' + r.status);
    const j = await r.json();
    if (!j || !Array.isArray(j.iceServers) || !j.iceServers.length) throw new Error('turn biçim');
    onbellek.set(pid, { ice: j.iceServers, bitis: now + SURE * 1000 });
    if (onbellek.size > 5000) for (const [k, x] of onbellek) if (x.bitis <= now) onbellek.delete(k);
    return { ice: j.iceServers, ttl: SURE };
  };
}
module.exports = { turnKaynak, SURE };
