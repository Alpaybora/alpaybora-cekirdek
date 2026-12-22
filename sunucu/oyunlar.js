'use strict';
// Çevrimiçi maçı sunucunun hakem olarak yürüttüğü oyunlar (15 Aralık 2026; kullanıcı: "multiplayer da konuşma ve mesajlaşma olsun", "ok .yap").
// Her oyunun kural dosyası istemcidekiyle aynıdır (kurallar/<oyun>.js = <oyun deposu>/oyun/game/logic.js; sınama denetler).
// Uyarlayıcı, kural dosyasının o oyuna özel yanlarını sunucuya anlatır:
//   yeni(R)      çevrimiçi maçın başlangıç durumu (hangi lig kuralları, kaç puan)
//   sure         bir adım için süre (sn); dolunca sunucu oyuncunun yerine kurala uygun rastgele adımlar oynar (mac.js sureBitti)
//   ara(G)       maç içinde iki oyun arası mı (sunucu kısa bir beklemeden sonra ilerlet(G) adımını kendisi uygular)
//   (zar)        zarı sunucu çeker ve Rules.cheat ile kurala verir (mac.js uygula); aynı sayılar istemciye m.z ile gider, tohum gönderilmez
//   bitti(G)     maç bittiyse { winner, score }
//   secim(v)     (isteğe bağlı) oyuncunun maç öncesi seçimi ({ t: 'secim', v }); geçerliyse saklanacak değeri, değilse null döner. yeni(R, [s0, s1]) koltuk sırasıyla alır
//   zarla(G, z)  (isteğe bağlı) sunucunun çektiği düz sayılardan (1-6) o oyunun zar yüzleri (ALPGAMMON: özel zar, 0 = boş yüz)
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
// 21 Aralık 2026 (kullanıcı: "multipalyer online, arkadaşla oyna ... yap"): Bezik, ilk kart oyunu. Gizli bilgi: rakibin eli ve deste
// sırası sunucuda kalır (gorunum), zar yoktur (oyna). Adım { f, t }: f 0 kart oyna (t kart no 0–63), f 1 açma (t sıra), f 2 açma yapma.
// Çevrimiçi maç Orta lig kurallarıyla (700 puan). Kural dosyası oyunun game/logic.js'idir (oyunlar.json "kural").
OYUNLAR.bezik = {
  kural: () => require(yol.join(__dirname, 'kurallar', 'bezik.js')),
  yeni: R => R.create({ mode: 'online', stage: R.STAGES.find(s => s && s.lig === 2) }),
  sure: 40,
  ara: () => false,
  ilerlet: () => null,
  legal: function (G, x) { const R = this.R, m = R.cevir(G, x); return !!m && R.isLegal(G, m); },
  oyna: function (G, x) { const R = this.R, m = R.cevir(G, x); return m && R.isLegal(G, m) ? R.play(G, m) : null; },
  hamleler: function (G) { const R = this.R; return R.moves(G).map(m => R.kodla(G, m)); },
  gorunum: function (G, i) { return this.R.gorunum(G, i); },
  bitti: function (G) { if (!G.done) return null; const r = this.R.result(G); return { winner: r.winner, score: [G.players[0].score, G.players[1].score] }; },
  gizli: true
};
// 22 Aralık 2026: ALPGAMMON, özel zar. Oyuncu zarını maçtan önce kurar ve { t: 'secim', v: [[çift, çift], [a, b], [c, d]] } ile gönderir; sunucu kural
// dosyasıyla denetler (zarGecerli, Kalfalık bütçesi 24) ve maçı iki setle kurar. Seçim göndermeyen ya da geçersiz gönderen varsayılan zarla oynar.
// Atışı yine sunucu çeker; yüzleri kuralın kendi zarYuz işlevi verir (boş yüz 0). Yeni seçim süren maçı değil, sonraki maçı ve rövanşı etkiler.
OYUNLAR.alpgammon = tavla('alpgammon', {
  yeni: (R, s) => R.create({ mode: 'online', stage: { target: hedefBul(R), lig: 2 }, zar: s || [] }),
  secim: function (v) {
    const R = this.R, sayi = x => Number.isInteger(x);
    if (!Array.isArray(v) || v.length !== 3 || !v.every(x => Array.isArray(x) && x.length === 2 && x.every(sayi)) || !R.zarGecerli(v, R.LIGS[2].butce)) return null;
    return v.map(x => x.slice());
  },
  zarla: function (G, z) { return this.R.zarYuz(G, z[0], z[1]); }
});
const TAKMA = { gulbahar: 'gulbaha' };   // cihazdaki kimlik (config.js id) -> kayıt kimliği (oyunlar.json "kayit")
const yuklu = {};
function oyun(id) {
  id = TAKMA[id] || id;
  const o = OYUNLAR[id]; if (!o) return null;
  if (!yuklu[id]) { const R = o.kural(); yuklu[id] = Object.assign({ id, R }, o); }
  return yuklu[id];
}
// TAVLA_IDLERI: zarlı, açık bilgili oyunlar (ortak sınamalar bunlarda koşar); gizli bilgili oyunların kendi sınaması vardır (test/bezik.test.js).
module.exports = { oyun, OYUN_IDLERI: Object.keys(OYUNLAR), TAVLA_IDLERI: Object.keys(OYUNLAR).filter(id => !OYUNLAR[id].gizli), istemciUygula };
