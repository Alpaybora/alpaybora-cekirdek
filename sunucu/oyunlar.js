'use strict';
// Çevrimiçi maçı sunucunun hakem olarak yürüttüğü oyunlar (15 Aralık 2026; kullanıcı: "multiplayer da konuşma ve mesajlaşma olsun", "ok .yap").
// Her oyunun kural dosyası istemcidekiyle aynıdır (kurallar/<oyun>.js = <oyun deposu>/oyun/game/logic.js; sınama denetler).
// Uyarlayıcı, kural dosyasının o oyuna özel yanlarını sunucuya anlatır:
//   yeni(R)      çevrimiçi maçın başlangıç durumu (hangi lig kuralları, kaç puan)
//   sure         bir adım için süre (sn); dolunca sunucu oyuncunun yerine kurala uygun rastgele adımlar oynar (mac.js sureBitti)
//   ara(G)       maç içinde iki oyun arası mı (sunucu kısa bir beklemeden sonra ilerlet(G) adımını kendisi uygular)
//   (zar)        zarı sunucu çeker ve Rules.cheat ile kurala verir (mac.js uygula); aynı sayılar istemciye m.z ile gider, tohum gönderilmez
//   bitti(G)     maç bittiyse { winner, score }
// Yeni bir oyun eklemek: buraya kaydını yaz, `node araclar/kural-esitle.js` ile kural dosyasını kopyala, istemcide netMove'u istemciUygula gibi yaz,
// `npm test` (test/oyunlar.test.js her oyunda bütün maçı oynatır).
const yol = require('path');

// Tavla ailesinin ortak uyarlayıcısı. Bütün kural dosyaları aynı arayüzü taşır: create, seat, legal, play, moves; adımlar f: -1 zar, -2 turu bitir,
// -3 sıradaki oyun (aileye göre ayrıca -4/-5/-6 küp, -7/-8 Trictrac'ta kal/kalk); Rules.cheat bir sonraki atışı belirler.
// Çevrimiçi maç Orta lig kurallarıyla oynanır (zarı oyuncu atar, işaret yok); jokerler yalnız yapay zekâya karşı açıktır, çevrimiçinde yoktur.
// hedef: maçın puanı; verilmezse oyunun Orta ligdeki ilk seviyesinin hedefi, en çok 5.
const hedefBul = (R, n) => n || Math.min(5, ((R.STAGES || []).find(s => s && s.lig === 2) || {}).target || 5);
const tavla = (id, o) => Object.assign({
  kural: () => require(yol.join(__dirname, 'kurallar', id + '.js')),
  yeni: R => R.create({ mode: 'online', stage: { target: hedefBul(R, o && o.hedef), lig: 2 } }),
  sure: 45,
  ara: G => !!G.between && !G.done,
  ilerlet: () => ({ f: -3, t: 0 }),
  bitti: G => (G.done ? { winner: G.winner, score: [G.players[0].score, G.players[1].score] } : null)
}, o);

// İstemcinin sunucudan gelen adımı kural düzeyinde işleyişi (oyunların game.js'indeki GAME.netMove bunun aynısını yapar; sınamalar bunu kullanır):
// zar m.z ile gelir (tohum istemcide gizlidir), yeni oyunun açılış zarı ve başlayan oyuncu m.z ve m.r ile.
function istemciUygula(R, G, m) {
  if (m.z && m.f !== -3) R.cheat = m.z.slice();
  const info = R.play(G, { f: m.f, t: m.t }); R.cheat = null;
  if (m.f === -3 && m.r != null) { if (m.z) G.open = m.z.slice(); G.roller = m.r; G.turn = m.r; }
  return info;
}

const OYUNLAR = {
  gulbaha: tavla('gulbaha', { hedef: 5 }),   // Orta lig kuralları, 5 puanlık maç (15 Aralık 2026)
  // 19 Aralık 2026 (kullanıcı: "diğerleri de hazır edilsin"): öteki on dört tavla oyunu
  hapis: tavla('hapis'), terstavla: tavla('terstavla'), limuzin: tavla('limuzin'), brade: tavla('brade'), trictrac: tavla('trictrac'), jacquet: tavla('jacquet'),
  tabula: tavla('tabula'), kovalama: tavla('kovalama'), ikibir: tavla('ikibir'), rustavlasi: tavla('rustavlasi'), hypergammon: tavla('hypergammon'),
  nackgammon: tavla('nackgammon'), hollanda: tavla('hollanda'), uzunnardi: tavla('uzunnardi')
};
const TAKMA = { gulbahar: 'gulbaha' };   // cihazdaki kimlik (config.js id) -> kayıt kimliği (oyunlar.json "kayit")
const yuklu = {};
function oyun(id) {
  id = TAKMA[id] || id;
  const o = OYUNLAR[id]; if (!o) return null;
  if (!yuklu[id]) { const R = o.kural(); yuklu[id] = Object.assign({ id, R }, o); }
  return yuklu[id];
}
module.exports = { oyun, OYUN_IDLERI: Object.keys(OYUNLAR), istemciUygula };
