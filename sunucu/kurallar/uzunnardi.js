'use strict';
// KAF YOLU (UZUN NARDİ) · kurallar. Arayüzden bağımsızdır: tarayıcıda, benzetimde (tools/sim.js) ve ileride sunucuda aynı dosya çalışır.
// 14 Aralık 2026'da Viking Tavlası'nın (Bräde) kural dosyasından türetildi: aynı yönde dönen iki yol ve çapraz evler ondan, kurallar
// 16 Kasım 2026 Kaf Yolu prototipinden (prototip/index.html, CORE bölümü). Bütün denge sayıları dosyanın başında durur. Kurallar ve kararlar: docs/kafyolu.md.
//
// Oyun (Uzun Nardi; geleneksel, kamu malı):
//  · Her oyuncunun 15 pulu yolunun ilk hanesinde (baş) başlar. İKİ OYUNCU DA AYNI YÖNDE döner; başlar tahtanın çapraz köşelerindedir.
//  · Kırma yoktur. Tek pul haneyi tutar: rakip o haneye konamaz, üstünden geçebilir.
//  · Baştan turda yalnız bir pul alınır. Oyuncunun ilk atışı 3-3, 4-4 ya da 6-6 ise iki pul alınabilir.
//  · Oynanabilen her zar oynanır; yalnız biri oynanabiliyorsa büyük olan. Çift dört hamledir.
//  · Altılı duvar: art arda altı hane tutup rakibi tümden kapatmak yasaktır; böyle bir duvarın önünde en az bir rakip pul bulunmalıdır.
//  · Toplama: bütün pullar son çeyrekteyken; zar tam gelirse o hanedeki pul, büyük gelirse yalnız en gerideki pul toplanır.
//  · 15 pulu ilk toplayan oyunu alır: 1 puan; rakip hiç pul toplayamadıysa mars, 2 puan.
//  · Açılış: iki taraf birer zar atar, BÜYÜK atan başlar ve iki zarı yeniden atar. Sonraki oyunlarda önceki oyunu kazanan başlar.
//  · Prototipteki Kut, pınar ve tılsımlar (Yel, Kanat, Mühür) bu sürümde yoktur (docs/kafyolu.md, "Sonraki sürüm").
//
// Konumlar: her oyuncunun yolu kendi gözünden 0'dan 23'e sayılır; 0 baş, 18-23 son çeyrek (toplama bölgesi). İki yol aynı yöne döner:
// bir oyuncunun p hanesi, rakibin (p + 12) % 24 hanesidir (X). G.pts[P][p]: P'nin kendi yolundaki p hanesinde duran pul sayısı.
// Bir hamle tek adımdır ({ f, t }): f = 0..23 pulu f'den t'ye götürür (t = 24: toplama); f = -1 zar atar;
// f = -2 turu kapatır; f = -3 maç içinde sıradaki oyunu başlatır. G.bar sözleşme için durur, hep boştur.
// G.hh: bu tur baştan alınan pul sayısı; G.ha: bu tur baştan alınabilecek pul sayısı; G.ilk[P]: P bu oyunda henüz zar atmadı.
// Zar tohumludur (G.seed, G.rolls). UYARI: tohum istemcide durduğu sürece çevrimiçi maçta gelecek zarlar hesaplanabilir; gerçek yayında zarı sunucu atmalıdır.
(function (root) {
  const HOME = 18, ALL = 15, OFF = 24, BAR = 25, HEAD = 0, START = [[0, 15]], CIFT_BAS = [3, 4, 6];   // [hane, pul sayısı]
  const X = t => (t + 12) % 24;   // aynı hanenin rakibin yolundaki sırası (kendisinin tersidir)
  // Ligler. Ek kural kl alanındadır; ligler ayrıca yardımla, süreyle, maç uzunluğuyla ve rakibin gücüyle ayrılır.
  // auto: zar kendiliğinden atılır. marks: oynanabilen pullar işaretlenir. tell: "Sıra sende" bildirimi. pips: kalan yol yazar.
  // aids: kırma olmadığı için bu oyunda boş kalır (sözleşme için durur).
  // ghosts: seçilen pulun gidebileceği haneler gösterilir. hint: ipucu bedeli (inci).
  // kl: lige özgü ek kural (23 Aralık 2026; kullanıcı: "yap"): her üst lig bir öncekinin kuralını korur, üstüne tek kural ekler. yeni: oyuncuya anlatımı.
  //   Alıştırma, dersler ve aynı telefonda iki kişilik oyun temel kurallarla oynanır; çevrimiçi maç Orta lig kurallarıyladır.
  const LIGS = [null,
    { name: 'Ova', cap: 0, desc: '2 puanlık maç. Zar kendiliğinden atılır, oynanabilen pullar işaretlenir. Kalan yol tahtanın altında yazar. Süre yok.', auto: true, marks: true, tell: true, aids: true, ghosts: true, vurkac: false, cube: false, pips: true, odds: false, hint: 0 },
    { name: 'Çöl', cap: 0, desc: '3 puanlık maç. Zarı sen atarsın, işaret yok; kalan yol yazar. Süre başlar, rakip daha az hata yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: true, vurkac: false, cube: false, pips: true, odds: false, hint: 1, kl: { id: 2, tek: 1 }, yeni: 'Yeni kural, tek çıkış: ilk atışın 3-3, 4-4 ya da 6-6 olsa da baştan yalnız bir pul alırsın.' },
    { name: 'Bulut', cap: 0, desc: '5 puanlık maç. Kalan yol yazmaz, süre kısalır, ipucu pahalanır, rakip daha az hata yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: true, vurkac: false, cube: false, pips: false, odds: false, hint: 2, kl: { id: 3, tek: 1, duvar: 5 }, yeni: 'Yeni kural, beşli duvar: önünde rakip pulu yokken art arda beş hane tutamazsın. Tek çıkış sürer.' },
    { name: 'Kaf', cap: 0, desc: '7 puanlık maç. Seçtiğin pulun gidebileceği haneler gösterilmez, süre daha da kısalır; rakip en az hatayı yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: false, vurkac: false, cube: false, pips: false, odds: false, hint: 3, kl: { id: 4, tek: 1, duvar: 5, esik: 1 }, yeni: 'Yeni kural, eşik: başta pulun varken hiçbir pulun son çeyreğe giremez. Önceki kurallar sürer.' }];
  // Seviyeler. fee: giriş ücreti (akçe). ai: rakibin görünen güç sınıfı. sure: bir turu oynamak için süre (sn), 0 ise süre yok.
  // slip: rakibin "dalgın" oynadığı turların oranı (dalgın turda değerlendirmeye WILD kadar rastgelelik eklenir). Gizli zar ayarı yoktur.
  // derin: verilmişse rakip dalgın olmadığı turlarda en iyi "derin" adayı bir tur ileriye bakarak seçer (planTurn2); yalnız son iki seviyede.
  // Maç hedefleri: 2, 3, 5, 7 puan (Uzun Nardi'de oyun uzun sürer; ölçüm docs/kafyolu.md).
  // Ölçüm: node tools/sim.js <maç> <seviye> (vekil oyuncunun maç kazanma oranı; hedef 1. seviyede %80+, 12. seviyede %30-35). Sonuçlar docs/brade.md.
  const STAGES = [null,
    { name: 'Pınar', lig: 1, target: 2, look: 2, fee: 10, ai: 'kolay', sure: 0, slip: 0.9, force: 0.1 }, { name: 'Çınar', lig: 1, target: 2, look: 2, fee: 25, ai: 'kolay', sure: 0, slip: 0.7, force: 0.18 }, { name: 'Kervan Yolu', lig: 1, target: 2, look: 2, fee: 50, ai: 'normal', sure: 0, slip: 0.55, force: 0.22 },
    { name: 'Serap', lig: 2, target: 3, look: 2, fee: 100, ai: 'normal', sure: 60, slip: 0.45, force: 0.25 }, { name: 'Kum Fırtınası', lig: 2, target: 3, look: 2, fee: 200, ai: 'normal', sure: 50, slip: 0.36, force: 0.25 }, { name: 'Vaha', lig: 2, target: 3, look: 2, fee: 400, ai: 'zor', sure: 40, slip: 0.28, force: 0.28 },
    { name: 'Simurg Tüyü', lig: 3, target: 5, look: 2, fee: 800, ai: 'zor', sure: 40, slip: 0.2, force: 0.33 }, { name: 'Peri Bacası', lig: 3, target: 5, look: 2, fee: 1500, ai: 'zor', sure: 35, slip: 0.14, force: 0.35 }, { name: 'Bulut Köprüsü', lig: 3, target: 5, look: 2, fee: 3000, ai: 'zor', sure: 30, slip: 0.08, force: 0.38 },
    { name: 'Zümrüt Kapı', lig: 4, target: 7, look: 2, fee: 6000, ai: 'zor', sure: 30, slip: 0.04, force: 0.38 }, { name: 'Ejder İni', lig: 4, target: 7, look: 2, fee: 12000, ai: 'zor', sure: 25, slip: 0.05, force: 0.4, derin: 2 }, { name: 'Kaf Dağı', lig: 4, target: 7, look: 2, fee: 25000, ai: 'zor', sure: 20, slip: 0.02, force: 0.45, derin: 2 }];
  const TRAIN = { ai: 'kolay', look: 2, slip: 0.9, force: 0.1 };   // alıştırma rakibi
  // Bitiş türleri: taban puan ve keşişle puan. Sıra, maç eşitliğinde üstünlük sırasıdır (yüksek olan önce).
  const TURLER = { mars: [2, 2], topla: [1, 1] };
  // Değerlendirme ağırlıkları (evaluate; prototipin evalState'i): OFF toplanan pul, PIP kalan yol, HELD tutulan hane, STACK üçten çok pulun
  // birikmesi, HEADW başta bekleyen pul, BLK rakibin önündeki kesintisiz engel, MOB rakibin ve kendi hareket alanı.
  const NOISE = 0.4;
  const W = { OFF: 40, PIP: 0.15, HELD: 1.1, STACK: 0.7, HEADW: 1.6, BLK0: 0.4, BLK1: 0.5, MOBO: 1, MOBS: 0.45 };
  // Ters Tavla ve Limuzin'den kalan eklentiler (kum saati, jokerler, katlama küpü) bu oyunda yoktur; adlar arayüz sözleşmesi için durur.
  const UNLOCK = { re: 99, pas: 99, max5: 99, kum: 99, kor: 99 };
  const JOKERS = { re: -7, pas: -8, kum: -9 }, KUM_ADD = 10, MAX_STACK = 15;
  const Rules = { cheat: null, WILD: 60, W: W, CAP: 0, CAPX: 0 };   // cheat (sınama için): [a, b] bir sonraki atışı belirler. WILD: dalgın turda eklenen rastgelelik

  // ---------- Zar ----------
  function rnd32(x) { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function nextDie(G) { return 1 + Math.floor(rnd32(G.seed + (G.rolls++) * 7919) * 6); }

  // ---------- Kurulum ----------
  // Maç içindeki her oyunun başında pullar dizilir. İlk oyunda (starter verilmez) iki taraf birer zar atar, BÜYÜK atan başlar;
  // sonraki oyunlarda önceki oyunu kazanan (starter) başlar. Başlayan oyuncu iki zarı her durumda kendisi atar.
  function setup(G, starter) {
    G.pts = [new Array(24).fill(0), new Array(24).fill(0)]; G.bar = [0, 0]; G.off = [0, 0];
    for (const P of [0, 1]) for (const s of START) G.pts[P][s[0]] = s[1];
    G.dice = null; G.lastDice = null; G.between = null; G.plan = null; G.th = 0; G.lk = 0; G.tn = 0; G.a6 = [0, 0]; G.game++; G.hh = 0; G.ha = 1; G.ilk = [true, true];
    G.cap = 0; G.jk = [{ re: 0, pas: 0, kum: 0 }, { re: 0, pas: 0, kum: 0 }];
    G.cube = { v: 1, own: -1, offer: null };
    if (starter == null) { let x, y; do { x = nextDie(G); y = nextDie(G); } while (x === y); G.open = [x, y]; G.roller = x > y ? 0 : 1; }
    else { G.open = null; G.roller = starter; }
    G.turn = G.roller;
  }
  // o: { mode: 'ai' | 'local', k: seviye (0 = alıştırma), stage: seviye kaydı ya da null, rnd: rastgele sayı üreteci }
  function create(o) {
    const st = o.stage, L = LIGS[st ? st.lig : 1], A = st || TRAIN, ai = o.mode === 'ai', rnd = o.rnd || Math.random;
    const G = { seed: Math.floor(rnd() * 4294967296) >>> 0, rolls: 0, game: 0, ply: 0, last: null, mv: [0, 0], mars: [0, 0], kapili: [0, 0], headOut: 0, kum: [0, 0], jok: [0, 0], alti: [0, 0], kirma: [0, 0], cifte: [0, 0], cift: [0, 0], katla: [0, 0], birak: [0, 0], kup4: [0, 0], won: [0, 0],
      jan: [0, 0], guzel: [0, 0], kesis: [0, 0], zorla: [0, 0], done: false, winner: null,
      target: st ? st.target : 1, look: 2, rule: { auto: L.auto, marks: L.marks, tell: L.tell, manual: false, pass: 0, head: 0, aids: L.aids, ghosts: L.ghosts, vurkac: false, cube: false, pips: L.pips, odds: false,
        kl: st && L.kl ? L.kl : null, max5: false, kor: false, jok: { re: false, pas: false, kum: false } }, slip: A.slip, force: A.force, mc: null, derin: A.derin || 0,
      players: [{ name: ai ? 'Sen' : '1. Oyuncu', type: 'human', score: 0 }, { name: ai ? 'Ejder' : '2. Oyuncu', type: ai ? 'ai' : 'human', score: 0 }] };
    G.vk = false; G.max5 = false; G.cap0 = 0;
    G.kl = G.rule.kl;
    setup(G, null);
    return G;
  }
  const isArr = (a, n) => Array.isArray(a) && a.length === n;
  const valid = G => !!G && Array.isArray(G.pts) && isArr(G.pts[0], 24) && isArr(G.pts[1], 24) && isArr(G.bar, 2) && isArr(G.off, 2) && !!G.rule
    && (G.turn === 0 || G.turn === 1) && (G.roller === 0 || G.roller === 1) && typeof G.seed === 'number' && typeof G.tn === 'number'
    && (!G.dice || (Array.isArray(G.dice.rem) && !!G.dice.kind && typeof G.dice.goal === 'number')) && (!G.lastDice || Array.isArray(G.lastDice))
    && !!G.cube && typeof G.cube.v === 'number' && Array.isArray(G.jk) && Array.isArray(G.jan) && Array.isArray(G.ilk);
  const seat = G => G.turn;
  const over = G => !!G.done;

  // ---------- Konum yardımcıları ----------
  // En gerideki pulun hanesi: ortada pul varsa -1, tahtada pul kalmadıysa 24.
  function lowest(h, P) { if (h.bar[P]) return -1; const a = h.pts[P]; for (let p = 0; p < 24; p++) if (a[p]) return p; return 24; }
  // P'nin ilk çeyreğinde kendi pulunun durduğu hane sayısı (girişini yalnız kendi pulları tıkar).
  function occ1(h, P) { let n = 0; const a = h.pts[P]; for (let p = 0; p < 6; p++) if (a[p]) n++; return n; }
  // Bräde'den kalan adlar (arayüz sözleşmesi): bu oyunda kırma, giriş ve Jan yoktur.
  function girilir() { return 6; }
  const duvar = () => null, pattern = () => null, janli = () => false;
  // Altılı duvar yasağı: P'nin art arda altı ya da daha çok tuttuğu hanenin önünde (rakibin yolunda ileride) hiç rakip pulu yoksa duvar yasaktır.
  // Rakibin yoluyla bakılır: q, rakibin hanesi; P'nin pulu X(q)'da durur. Rakip pul toplamışsa duvarın önünde sayılır.
  function duvarYasak(h, P) {
    const O = 1 - P, mine = h.pts[P], th = h.pts[O], en = h.kl && h.kl.duvar || 6; let run = 0;
    for (let q = 0; q < 24; q++) {
      if (mine[X(q)] > 0) {
        run++;
        if (run >= en && (q === 23 || !(mine[X(q + 1)] > 0))) {
          let ileri = h.off[O] > 0; for (let k = q + 1; k < 24 && !ileri; k++) if (th[k]) ileri = true;
          if (!ileri) return true;
        }
      } else run = 0;
    }
    return false;
  }
  // P bu konumda oyunu kazanmış mı.
  const won = (h, P) => h.off[P] === ALL;
  // Kazanış türü ve puanı. forced: Jan'ı doğuran hamle kapı zorladıysa.
  function winOf(h, P) {
    if (!won(h, P)) return null;
    const g = h.off[1 - P] ? 'topla' : 'mars';
    return { tur: g, base: TURLER[g][0], kesis: false };
  }
  const gameWinner = G => (won(G, 0) ? 0 : won(G, 1) ? 1 : -1);

  // ---------- Hamle üretimi ----------
  // Tek zarla yapılabilecek hamleler. Rakibin pulu olan haneye konulmaz; baştan turda h.ha kadar pul alınır; altılı duvar yasaktır.
  // red: toplamada göz kaybı. hit, n, force sözleşme için durur (hep boş).
  function movesFor(h, P, d) {
    const out = [], me = h.pts[P], op = h.pts[1 - P];
    const low = lowest(h, P), canOff = low >= HOME, basOk = (h.hh | 0) < (h.ha == null ? 1 : h.ha);
    for (let p = 0; p < 24; p++) {
      if (!me[p] || (p === 0 && !basOk)) continue;
      const t = p + d;
      if (t <= 23) {
        if (op[X(t)] || (h.kl && h.kl.esik && me[0] && p < HOME && t >= HOME)) continue;
        if (!me[t]) { me[p]--; me[t]++; const bad = duvarYasak(h, P); me[p]++; me[t]--; if (bad) continue; }
        out.push({ from: p, to: t, die: d, hit: false, n: 0, force: false, red: 0 });
      } else if (canOff && (t === 24 || p === low)) out.push({ from: p, to: OFF, die: d, hit: false, n: 0, force: false, red: t - 24 });
    }
    return out;
  }
  const locked = () => false;
  // Kopya: yalnız hamle denemek için gereken alanlar
  function lite(G) {
    const D = G.dice, d = D ? Object.assign({}, D, { rem: D.rem.slice() }) : null;
    return { pts: [G.pts[0].slice(), G.pts[1].slice()], bar: G.bar.slice(), off: G.off.slice(), turn: G.turn, roller: G.roller, dice: d, cube: { v: 1, own: -1, offer: null }, rule: G.rule, lk: 0, vk: false, tn: G.tn, cap: 0, max5: false, kl: G.kl || null, hh: G.hh | 0, ha: G.ha == null ? 1 : G.ha, ilk: (G.ilk || [false, false]).slice() };
  }
  const bare = h => ({ pts: [h.pts[0].slice(), h.pts[1].slice()], bar: h.bar.slice(), off: h.off.slice(), tn: h.tn | 0, kl: h.kl || null, hh: h.hh | 0, ha: h.ha == null ? 1 : h.ha });
  // Pulu yerinden alıp yerine koyar; baştan alınan pulu sayar. Kırma yoktur: 0 döndürür. Zar hesabına dokunmaz.
  function moveOn(h, P, m) {
    h.pts[P][m.from]--; if (m.from === 0) h.hh = (h.hh | 0) + 1;
    if (m.to === OFF) h.off[P]++; else h.pts[P][m.to]++;
    return 0;
  }
  const after = (h, P, m) => { const k = bare(h); moveOn(k, P, m); return k; };
  // Beşli dizi (art arda beş tutulan hane): başarım için (adı sözleşmeden kalma).
  function sixPrime(h, P) { let run = 0; const a = h.pts[P]; for (let p = 1; p < 24; p++) { run = a[p] ? run + 1 : 0; if (run === 5) return true; } return false; }
  const capLeft = () => Infinity;
  const posKey = h => h.pts[0].join('.') + '|' + h.pts[1].join('.') + '|' + h.off + '|' + (h.hh | 0) + (h.ha == null ? 1 : h.ha) + (h.kl ? 'k' + h.kl.id : '');
  const less = (rem, i) => rem.slice(0, i).concat(rem.slice(i + 1));
  // Bir hamlenin tur puanı: önce oynanan zar sayısı, sonra büyük zar öne geçer.
  const BIR = 10000, skor = m => BIR + 100 * m.die;   // Uzun Nardi'de göz kaybı kuralı yok
  // Kalan zarlarla, oyunu bitirmeden oynanabilecek en iyi turun puanı. -1: bu konumdan çıkan her yol oyunu bitiriyor.
  const memo = new Map(), memoW = new Map();
  function best(h, P, rem) {
    if (!rem.length) return 0;
    const key = P + rem.join('') + '|' + posKey(h), c = memo.get(key); if (c !== undefined) return c;
    let b = -1, any = false; const tried = {};
    for (let i = 0; i < rem.length; i++) {
      const d = rem[i]; if (tried[d]) continue; tried[d] = 1;
      const rest = less(rem, i);
      for (const m of movesFor(h, P, d)) {
        any = true;
        const k = after(h, P, m); if (won(k, P)) continue;
        const r = best(k, P, rest); if (r >= 0 && skor(m) + r > b) b = skor(m) + r;
      }
    }
    if (!any) b = 0;
    if (memo.size > 30000) memo.clear();
    memo.set(key, b); return b;
  }
  // Kalan zarlarla oyunu bitiren bir yol var mı.
  function canWin(h, P, rem) {
    if (!rem.length) return false;
    const key = P + rem.join('') + '|' + posKey(h), c = memoW.get(key); if (c !== undefined) return c;
    let ok = false; const tried = {};
    for (let i = 0; i < rem.length && !ok; i++) {
      const d = rem[i]; if (tried[d]) continue; tried[d] = 1;
      const rest = less(rem, i);
      for (const m of movesFor(h, P, d)) { const k = after(h, P, m); if (won(k, P) || canWin(k, P, rest)) { ok = true; break; } }
    }
    if (memoW.size > 30000) memoW.clear();
    memoW.set(key, ok); return ok;
  }
  const diceDone = G => G.dice.rem.length === 0;
  // Kurala uygun ilk hamleler. Oyunu bitiren ya da bitiren bir yola giren hamle her zaman oynanır (son hamlede tek zar yeter).
  // Öteki hamleler turun en iyi puanına (goal) götürmelidir. goal verilmezse bu konumun en iyisi alınır; tur içinde G.dice.goal izlenir:
  // böylece bitiren yola girip sonra bitirmeyen oyuncu, baştan oynanamayacak bir turu oynayamaz.
  function legalFirst(h, P, rem, goal) {
    const out = [], tried = {}; if (!rem.length) return out;
    if (goal == null) goal = best(h, P, rem);
    for (let i = 0; i < rem.length; i++) {
      const d = rem[i]; if (tried[d]) continue; tried[d] = 1;
      const rest = less(rem, i);
      for (const m of movesFor(h, P, d)) {
        const k = after(h, P, m);
        if (won(k, P) || canWin(k, P, rest)) { out.push(m); continue; }
        const r = best(k, P, rest); if (r >= 0 && skor(m) + r === goal) out.push(m);
      }
    }
    return out;
  }
  // Tek pulla art arda oynanan zarlar: from hanesindeki pulun, kalan zarların birden çoğunu üst üste oynayarak varabildiği haneler.
  // Dönen: { hedef hane: [{ f, t }, ...] }. Aynı haneye birden çok yol varsa arada kırma yapmayan, sonra kısa olan seçilir.
  function combo(G, from) {
    const out = {}; if (G.done || G.between || !G.dice || diceDone(G)) return out;
    const P = G.turn, hit = {};
    const go = (h, rem, goal, cur, path, hits) => {
      if (path.length > 1) { const o = out[cur]; if (!o || hits < hit[cur] || (hits === hit[cur] && path.length < o.length)) { out[cur] = path; hit[cur] = hits; } }
      if (!rem.length || cur === OFF || won(h, P)) return;
      const seen = {};
      for (const m of legalFirst(h, P, rem, goal)) {
        if (m.from !== cur || seen[m.to]) continue; seen[m.to] = 1;
        go(after(h, P, m), less(rem, rem.indexOf(m.die)), goal - skor(m), m.to, path.concat([{ f: m.from, t: m.to }]), hits + (m.hit ? 1 : 0));
      }
    };
    go(bare(G), G.dice.rem, G.dice.goal, from, [], 0);
    options(G).forEach(m => { if (m.from === from) delete out[m.to]; });
    return out;
  }
  // Oynanamayan pulun ya da hanenin nedeni; arayüz oyuncuya söyler. from: pulun hanesi, to: gidilmek istenen hane (yalnız pula dokunulduysa null).
  // Dönen: null (hamle oynanabilir) ya da { c: kod, ... }:
  //   'yok' orada pulu yok · 'yon' geriye gidilmez · 'uzak' zarlar oraya götürmez (n: adım) · 'ara' toplamı tutuyor ama ara hane uygun değil
  //   'kapi' rakibin pulu var · 'bas' baştan bu tur pul alındı · 'duvar' duvar yasağı · 'esik' başta pul varken son çeyreğe girilmez · 'ev' toplamak için hepsi son çeyrekte olmalı
  //   'geri' zar büyük, yalnız en gerideki pul toplanır · 'kucuk' zar bu pulu toplamaya yetmez
  //   'zorunlu' hamle tek başına olur ama öteki zarı oynanamaz bırakır · 'buyuk' yalnız biri oynanabiliyor, büyük zar oynanmalı
  function why(G, from, to) {
    const D = G.dice; if (!D || !D.rem.length || G.between || G.done) return null;
    const P = G.turn, h = bare(G), me = h.pts[P], op = h.pts[1 - P], rem = D.rem.filter((d, i, a) => a.indexOf(d) === i), ok = options(G);
    if (from === BAR || !me[from]) return { c: 'yok' };
    if (to == null ? ok.some(m => m.from === from) : (ok.some(m => m.from === from && m.to === to) || !!combo(G, from)[to])) return null;
    const base = from, low = lowest(h, P);
    if (from === 0 && (h.hh | 0) >= h.ha) return { c: 'bas' };
    let ds = rem;
    if (to != null && to !== OFF) {
      const n = to - base; if (n <= 0) return { c: 'yon' };
      if (rem.indexOf(n) < 0) { const sums = {}; for (let i = 0; i < D.rem.length; i++) { let t = D.rem[i]; for (let j = i + 1; j < D.rem.length; j++) { t += D.rem[j]; sums[t] = 1; } } return { c: sums[n] ? 'ara' : 'uzak', n: n }; }
      ds = [n];
    } else if (to === OFF) { if (low < HOME) return { c: 'ev' }; return { c: rem.some(d => base + d > 24) ? 'geri' : 'kucuk', n: 24 - base }; }
    const list = [];
    for (const d of ds) {
      const t = base + d; let c = null;
      if (movesFor(h, P, d).some(m => m.from === from && (to == null || m.to === to))) c = null;
      else if (t <= 23) c = op[X(t)] ? 'kapi' : h.kl && h.kl.esik && me[0] && from < HOME && t >= HOME ? 'esik' : 'duvar';
      else c = low < HOME ? 'ev' : t > 24 ? 'geri' : 'kucuk';
      if (!c) return best(h, P, D.rem) < 2 * BIR && D.kind === 'n' ? { c: 'buyuk', d: Math.max.apply(null, D.rem) } : { c: 'zorunlu', d: d };
      list.push({ d: d, c: c });
    }
    return list.length ? { c: list[0].c, d: list[0].d, list: list } : null;
  }
  const canDouble = () => false;
  const need = (G, P) => G.target - G.players[P].score;
  // Sıradaki pul hamleleri (zar atılmışken).
  function options(G) {
    if (G.done || G.between || !G.dice || diceDone(G)) return [];
    return legalFirst(G, G.turn, G.dice.rem, G.dice.goal);
  }
  function moves(G) {
    if (G.done) return [];
    if (G.between) return [{ f: -3, t: 0 }];
    if (!G.dice) return [{ f: -1, t: 0 }];
    const seen = {}, out = [];
    for (const m of options(G)) { const k = m.from * 32 + m.to; if (!seen[k]) { seen[k] = 1; out.push({ f: m.from, t: m.to }); } }
    if (!out.length) out.push({ f: -2, t: 0 });   // tur açık bir "bitir" adımıyla kapanır
    return out;
  }
  const jokerOk = () => false;
  const legal = (G, m) => !!m && m.f > -7 && moves(G).some(x => x.f === m.f && x.t === m.t);
  // Kırma olmadığı için kırılabilecek pul yoktur (arayüz sözleşmesi).
  const hitTargets = () => [], threats = () => [];

  // ---------- Oyunun ilerlemesi ----------
  // Açılışta atılan birer zar (G.open) yalnız kimin başlayacağını belirler; başlayan oyuncu iki zarı yeniden atar. Çiftte dört hamle olur.
  function roll(G) {
    let a, b;
    if (Rules.cheat) { a = Rules.cheat[0]; b = Rules.cheat[1]; Rules.cheat = null; G.rolls += 2; }
    else { a = nextDie(G); b = nextDie(G); }
    G.turn = G.roller; G.open = null; G.plan = null; G.th = 0; G.lk = 0; G.headOut = 0;
    G.hh = 0; G.ha = G.ilk[G.roller] && !(G.kl && G.kl.tek) && a === b && CIFT_BAS.indexOf(a) >= 0 ? 2 : 1; G.ilk[G.roller] = false;   // ilk atışta 3-3, 4-4, 6-6: baştan iki pul
    // Ailenin zar biçimi. Çiftte aynı sayı dört kez oynanır: tek = 1 arayüze tek basamak çizdirir. rem kalan zarların listesidir.
    // goal: turun, oyunu bitirmeden ulaşılacak en iyi puanından kalan (legalFirst).
    G.dice = a === b ? { kind: 'd', start: a, v: a, cnt: 4, tek: 1, rem: [a, a, a, a] } : { kind: 'n', a: Math.max(a, b), b: Math.min(a, b), rem: [Math.max(a, b), Math.min(a, b)] };
    G.dice.goal = best(G, G.roller, G.dice.rem);
    if (a === b) G.cift[G.roller]++;
  }
  function endTurn(G) {
    const D = G.dice;
    G.mv[G.roller]++; G.tn++;
    G.lastDice = D.kind === 'n' ? [D.a, D.b, G.roller] : [D.start, D.start, G.roller];
    G.roller = 1 - G.roller; G.turn = G.roller; G.dice = null; G.plan = null; G.lk = 0;
  }
  // Puan: bitiş türüne göre (TURLER). Arayüz sözleşmesi için: son durumdan kazananın puanı (zorlama bilgisi yoksa Jan 4 sayılır).
  const gamePoints = (G, w) => { const r = winOf(G, w); return r ? r.base : 1; };
  // Oyunu kapatır. r: { tur, base, kesis }.
  function finish(G, w, r, info) {
    const pts = r.base, mars = r.tur === 'mars';
    G.players[w].score += pts; G.won[w]++;
    if (mars) { G.mars[w]++; info.tm = true; }
    info.win = w; info.pts = pts; info.base = pts; info.cube = 1; info.tur = r.tur; info.kesis = r.kesis; G.plan = null;
    const end = { w: w, pts: pts, base: pts, cube: 1, tm: !!info.tm, cap: false, tur: r.tur, kesis: r.kesis, yol: [pips(G, 0), pips(G, 1)] };
    if (G.players[w].score >= G.target) { G.done = true; G.winner = w; G.end = end; G.endPts = pts; }
    else { G.between = end; G.turn = w; }
  }
  // Turu kapatır (bitir adımı): kalan zar yanar, sıra geçer.
  function closeTurn(G, P, info) { info.left = G.dice.rem.length; endTurn(G); info.pass = 'turn'; }
  // Adımı uygular; arayüzün göstereceği bilgiyi döndürür.
  function play(G, m) {
    const P = G.turn, info = { seat: P, f: m.f, t: m.t };
    if (m.f === -3) { if (!G.between) return null; setup(G, G.between.w); info.next = true; }   // önceki oyunu kazanan başlar
    else if (m.f === -1) { if (G.dice || G.between || G.done) return null; roll(G); info.roll = true; info.dbl = G.dice.kind === 'd'; }
    else if (m.f === -2) { if (!G.dice || G.between || G.done) return null; closeTurn(G, P, info); }   // hamle kalmayınca ya da süre dolunca
    else if (m.f < 0) return null;
    else {
      let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
      if (!pick) return null;
      const D = G.dice; moveOn(G, P, pick);
      info.hit = false; info.hitN = 0; info.force = false; info.die = pick.die;
      D.rem.splice(D.rem.indexOf(pick.die), 1); if (D.kind === 'd') D.cnt = D.rem.length;
      D.goal -= skor(pick);
      if (!G.a6[P] && sixPrime(G, P)) { G.a6[P] = 1; G.alti[P]++; info.alti = true; }   // beşli dizi: oyun başına bir kez sayılır
      const r = winOf(G, P);
      if (r) { G.mv[G.roller]++; finish(G, P, r, info); }
    }
    G.ply++; G.last = { f: m.f, t: m.t };
    return info;
  }
  const result = G => ({ winner: G.done ? G.winner : null, why: 'hedef' });

  // ---------- Rakip ----------
  // Toplamaya kalan yol: ortadaki pul 25 sayılır.
  function pips(h, P) { let s = h.bar[P] * 25; const a = h.pts[P]; for (let p = 0; p < 24; p++) s += a[p] * (24 - p); return s; }
  // Karşılaşma sürüyor mu: iki tarafın bütün pulları kendi son çeyreğindeyse artık engel kalmaz.
  const contact = h => lowest(h, 0) < HOME || lowest(h, 1) < HOME;
  // Bir zarla oynanabilecek pul sayısı (altılı duvar yasağına bakmadan; değerlendirme için hızlı sayım).
  function hizli(h, P, d) {
    const a = h.pts[P], op = h.pts[1 - P], low = lowest(h, P); let n = 0;
    for (let p = 0; p < 24; p++) { if (!a[p]) continue; const t = p + d; if (t <= 23) { if (!op[X(t)]) n++; } else if (low >= HOME && (t === 24 || p === low)) n++; }
    return n;
  }
  function alan(h, P) { let m = 0; for (let d = 1; d <= 6; d++) { const n = hizli(h, P, d); m += n === 0 ? -6 : Math.min(n, 4) * 0.9; } return m; }
  // Bir tarafın konum değeri (prototipin evalState'i, büyük iyi): toplanan pul, kalan yol, tutulan hane, birikme, baştaki pul,
  // rakibin önündeki (arkasında rakip pulu olan) kesintisiz engel, rakibin ve kendi hareket alanı.
  function side(h, x) {
    const o = 1 - x, mine = h.pts[x], theirs = h.pts[o]; let v = h.off[x] * W.OFF, pip = 0, held = 0;
    for (let p = 0; p < 24; p++) { const n = mine[p]; if (!n) continue; pip += (24 - p) * n; if (p > 0) { held++; if (n > 3) v -= (n - 3) * W.STACK; } }
    v -= pip * W.PIP; v += held * W.HELD; v -= mine[0] * W.HEADW;
    let behind = 0, run = 0;
    for (let q = 0; q < 24; q++) { if (mine[X(q)] > 0 && behind > 0) { run++; v += W.BLK0 + W.BLK1 * (run - 1); } else run = 0; behind += theirs[q]; }
    v -= alan(h, o) * W.MOBO; v += alan(h, x) * W.MOBS;
    return v;
  }
  // Konumun P için değeri. Biten oyun uç değerle, puanına göre sıralanır.
  function evaluate(h, P) {
    if (won(h, P)) return 1e6 + winOf(h, P).base * 1e4;
    if (won(h, 1 - P)) return -1e6 - winOf(h, 1 - P).base * 1e4;
    return side(h, P) - side(h, 1 - P);
  }
  // Bir zar takımıyla oynanabilecek bütün kurala uygun turlar, varılan konuma göre teklenmiş. Oyunu bitiren turlar da döner.
  function allPlays(h, P, dice, goal) {
    const out = {}, seen = {};
    (function rec(s, rem, g, seq, zor) {
      const L = rem.length && !won(s, P) ? legalFirst(s, P, rem, g) : [];
      if (!L.length) { const k = posKey(s) + (zor ? 'z' : ''); if (!out[k]) out[k] = { S: s, moves: seq, zor: zor }; return; }
      for (const m of L) {
        const n = after(s, P, m), rest = less(rem, rem.indexOf(m.die)), key = posKey(n) + '|' + rest.join('') + (m.force && won(n, P) ? 'z' : '');
        if (seen[key]) continue;
        seen[key] = 1; rec(n, rest, g - skor(m), seq.concat([m]), m.force && won(n, P));
      }
    })(bare(h), dice.slice(), goal == null ? best(h, P, dice) : goal, [], false);
    return Object.keys(out).map(k => out[k]);
  }
  // Bütün turu (kalan zarları) birlikte arar; en iyi sonuca giden adım sırasını döndürür.
  function planTurn(G, noise, rnd) {
    const P = G.turn, plays = allPlays(G, P, G.dice.rem, G.dice.goal);
    if (!plays.length || !plays[0].moves.length) return [];
    let bestP = plays[0], bv = -Infinity;
    for (const pz of plays) { const v = evaluate(pz.S, P) + (pz.zor ? 2e4 : 0) + rnd() * noise; if (v > bv) { bv = v; bestP = pz; } }
    return bestP.moves.map(m => ({ f: m.from, t: m.to }));
  }
  // İki katlı tur seçimi (üst seviyelerin gücü; seviye tablosunda derin: aday sayısı). Değerlendirmesi en yüksek adayların her biri için
  // rakibin 21 ayrı atışının hepsine vereceği en iyi yanıt aranır; beklenen değeri en yüksek aday seçilir. Zar çekilmez: oyunun gerçek
  // zarına bakılmaz, rakibin de oyuncunun da zarı değişmez. Güç şanstan değil, bir tur ileriyi görmekten gelir.
  const ATIS = []; for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) ATIS.push({ d: a === b ? [a, a, a, a] : [b, a], w: a === b ? 1 : 2 });
  function planTurn2(G, rnd, nC) {
    const P = G.turn, plays = allPlays(G, P, G.dice.rem, G.dice.goal);
    if (!plays.length || !plays[0].moves.length) return [];
    for (const pz of plays) pz.v = evaluate(pz.S, P) + (pz.zor ? 2e4 : 0) + rnd() * NOISE;
    plays.sort((a, b) => b.v - a.v);
    const C = plays.slice(0, nC); let bi = 0;
    if (C.length > 1 && C[0].v < 1e5) {
      let bv = -Infinity;
      C.forEach((pz, ci) => {
        let e = 0;
        for (const r of ATIS) { let worst = Infinity; for (const q of allPlays(pz.S, 1 - P, r.d)) { const v = evaluate(q.S, P); if (v < worst) worst = v; } e += worst * r.w; }
        const v = e / 36 * 0.7 + pz.v * 0.3; if (v > bv) { bv = v; bi = ci; }
      });
    }
    return C[bi].moves.map(m => ({ f: m.from, t: m.to }));
  }
  // Rakibin (ya da vekil oyuncunun) sıradaki adımı. o: { slip } verilmezse oyunun kendi ayarı kullanılır.
  // Tur bir kez planlanır (G.plan); sonraki çağrılar planın sıradaki adımını verir.
  function aiMove(G, rnd, o) {
    rnd = rnd || Math.random;
    const slip = o ? o.slip : G.slip;
    if (G.between) return { f: -3, t: 0 };
    if (!G.dice) return { f: -1, t: 0 };
    if (!G.plan || !G.plan.length || !legal(G, G.plan[0])) {
      if (!options(G).length) return { f: -2, t: 0 };
      const dalgin = rnd() < slip, derin = o ? o.derin : G.derin;
      G.plan = derin && !dalgin ? planTurn2(G, rnd, derin) : planTurn(G, dalgin ? Rules.WILD : NOISE, rnd);
      if (!G.plan.length || !legal(G, G.plan[0])) { const m = options(G)[0]; G.plan = [{ f: m.from, t: m.to }]; }
    }
    return G.plan.shift();
  }
  const hint = G => (G.dice && !G.between ? (planTurn(G, 0, Math.random)[0] || null) : null);
  // Aile sözleşmesinin kalan işlevleri (arayüz ve ortak sınamalar için).
  const reach = (G, p) => { const s = {}; options(G).forEach(m => { if (m.from === p) s[m.to] = 1; }); return Object.keys(s).map(Number); };
  const canPass = (G, n) => !!G.dice && !G.between && !G.done && n === 0;   // tur yalnız oynanacak hamle kalmayınca kapanır
  function allHome(G, P) { for (let p = 0; p < HOME; p++) if (G.pts[P][p]) return false; return true; }
  function bestMove(G, look, rnd) {
    const pl = G.dice && !G.between ? planTurn(G, 0, rnd || Math.random) : [], m = pl[0]; if (!m) return null;
    let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
    return pick;
  }

  Object.assign(Rules, { HOME, ALL, OFF, BAR, HEAD, START, X, LIGS, STAGES, TRAIN, TURLER, UNLOCK, JOKERS, KUM_ADD, MAX_STACK, jokerOk, create, valid, seat, over, setup, options, moves, legal, reach, canPass, diceDone, play, bestMove, allHome, result, gamePoints, gameWinner,
    movesFor, moveOn, after, bare, legalFirst, canWin, skor, locked, combo, why, sixPrime, best, hitTargets, threats, pips, contact, evaluate, capLeft, allPlays, planTurn, planTurn2, aiMove, hint, lite, canDouble, need,
    lowest, occ1, girilir, duvar, duvarYasak, pattern, janli, won, winOf, CIFT_BAS });
  if (typeof module !== 'undefined') module.exports = Rules; else root.Rules = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
