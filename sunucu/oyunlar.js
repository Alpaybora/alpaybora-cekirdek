'use strict';
// Çevrimiçi maçı sunucunun hakem olarak yürüttüğü oyunlar (15 Aralık 2026; kullanıcı: "multiplayer da konuşma ve mesajlaşma olsun", "ok .yap").
// Her oyunun kural dosyası istemcidekiyle aynıdır (kurallar/<oyun>.js = <oyun deposu>/oyun/game/logic.js; sınama denetler).
// Uyarlayıcı, kural dosyasının o oyuna özel yanlarını sunucuya anlatır:
//   yeni(R)      çevrimiçi maçın başlangıç durumu (hangi lig kuralları, kaç puan)
//   sure         bir adım için süre (sn); dolunca sureDoldu(G) adımı oyuncunun yerine oynanır
//   ara(G)       maç içinde iki oyun arası mı (sunucu kısa bir beklemeden sonra ilerlet(G) adımını kendisi uygular)
//   zar(G)       son atılan zarın sayıları (istemci aynı sayıları uygular; tohum istemciye gönderilmez)
//   bitti(G)     maç bittiyse { winner, score }
// Yeni bir oyun eklemek: kural dosyasını kurallar/'a kopyala, buraya uyarlayıcısını yaz, istemcide netMove'da m.z'yi uygula.
const yol = require('path');

const OYUNLAR = {
  gulbaha: {
    kural: () => require(yol.join(__dirname, 'kurallar', 'gulbaha.js')),
    yeni: R => R.create({ mode: 'online', stage: { target: 5, lig: 2 } }),   // Orta lig kuralları, 5 puanlık maç
    sure: 45,
    ara: G => !!G.between && !G.done,
    ilerlet: () => ({ f: -3, t: 0 }),
    sureDoldu: G => (G.dice ? { f: -2, t: 0 } : { f: -1, t: 0 }),
    zar: G => (G.dice ? (G.dice.kind === 'd' ? [G.dice.start, G.dice.start] : [G.dice.a, G.dice.b]) : null),
    bitti: G => (G.done ? { winner: G.winner, score: [G.players[0].score, G.players[1].score] } : null)
  }
};
const TAKMA = { gulbahar: 'gulbaha' };   // cihazdaki kimlik (config.js id) -> kayıt kimliği (oyunlar.json "kayit")
const yuklu = {};
function oyun(id) {
  id = TAKMA[id] || id;
  const o = OYUNLAR[id]; if (!o) return null;
  if (!yuklu[id]) { const R = o.kural(); yuklu[id] = Object.assign({ id, R }, o); }
  return yuklu[id];
}
module.exports = { oyun, OYUN_IDLERI: Object.keys(OYUNLAR) };
