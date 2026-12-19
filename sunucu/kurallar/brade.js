'use strict';
// VİKİNG TAVLASI (BRÄDE) · kurallar. Arayüzden bağımsızdır: tarayıcıda, benzetimde (tools/sim.js) ve ileride sunucuda aynı dosya çalışır.
// Tavla ailesinin kural sözleşmesine uyar. Limuzin Tavla'nın kural dosyasından (kırma, bar, giriş, zorunlu hamle altyapısı) türetildi (7 Aralık 2026).
// Kuralların tamamı, kenar durumları ve kaynak: docs/brade.md. Bütün denge sayıları dosyanın başında durur.
//
// Oyun (Bräde, İsveç tavlası; geleneksel, kamu malı):
//  · Her oyuncunun 15 pulu kendi evinde (yolunun ilk hanesi) başlar. İKİ OYUNCU DA AYNI YÖNDE döner; evler tahtanın çapraz köşelerindedir.
//  · Karşı tarafta (yolun ilk 11 hanesi) bir hanede en çok bir pul durur; tek istisna Baş'tır (12. hane). Eve yeniden pul konmaz.
//    Kendi tarafında (13-24) her haneye kapı kurulur.
//  · Tek duran pul kırılır; kırılan pul kendi ilk çeyreğine, zarın numarasını taşıyan haneye girer. Kendi pulunun üstüne girilmez.
//  · Kapı zorlama: (A) rakibin kesintisiz altı ya da yedi kapısı varsa bu duvarın kapıları açık pul gibi kırılır; (B) ortadaki pul sayısı
//    girilebilir hane sayısından çoksa rakibin kapısına girilerek kırılır. Kapıdaki bütün pullar ortaya gider. Tek pulu kalan zorlayamaz.
//  · Oynanabilen her zar oynanır; yalnız biri oynanabiliyorsa büyük olan. Çift dört hamledir.
//  · Toplama: 15 pul son çeyrekteyken, YALNIZ en gerideki haneden; zar o pulun uzaklığına eşit ya da ondan büyük olmalı. Göz kaybı en aza indirilir.
//  · Oyun yedi biçimde biter: Zorlamalı Jan 6, Jan 4 (rakibin ortadaki pulu, ilk çeyreğinde kendi pulunun durmadığı haneden çok),
//    Taç / Çifte Taç / Merdiven / Kule 2 (rakip keşişse 3), toplama 1 (rakip keşişse 2). Keşiş: oyun biterken ortada pulu kalan.
//  · Açılış: iki taraf birer zar atar, DÜŞÜK atan başlar ve iki zarı yeniden atar. Sonraki oyunlarda önceki oyunu KAYBEDEN başlar.
//
// Konumlar: her oyuncunun yolu kendi gözünden 0'dan 23'e sayılır; 0 ev, 11 Baş, 18-23 son çeyrek (toplama bölgesi). İki yol aynı yöne döner:
// bir oyuncunun p hanesi, rakibin (p + 12) % 24 hanesidir (X). G.pts[P][p]: P'nin kendi yolundaki p hanesinde duran pul sayısı.
// Bir hamle tek adımdır ({ f, t }): f = 0..23 pulu f'den t'ye götürür (t = 24: toplama); f = 25 ortadan pul sokar; f = -1 zar atar;
// f = -2 turu kapatır; f = -3 maç içinde sıradaki oyunu başlatır.
// Zar tohumludur (G.seed, G.rolls). UYARI: tohum istemcide durduğu sürece çevrimiçi maçta gelecek zarlar hesaplanabilir; gerçek yayında zarı sunucu atmalıdır.
(function (root) {
  const HOME = 18, ALL = 15, OFF = 24, BAR = 25, HEAD = 11, START = [[0, 15]];   // [hane, pul sayısı]
  const X = t => (t + 12) % 24;   // aynı hanenin rakibin yolundaki sırası (kendisinin tersidir)
  // Ligler. Kurallar her ligde aynıdır; ligler yardımla, süreyle, maç uzunluğuyla ve rakibin gücüyle ayrılır.
  // auto: zar kendiliğinden atılır. marks: oynanabilen pullar işaretlenir. tell: "Sıra sende" bildirimi. pips: kalan yol yazar.
  // aids: bir sonraki atışta kırılabilecek kendi pulları ve bu turda kırılabilecek rakip pullar halkayla gösterilir.
  // ghosts: seçilen pulun gidebileceği haneler gösterilir. hint: ipucu bedeli (inci).
  const LIGS = [null,
    { name: 'Basit', cap: 0, desc: '2 puanlık maç. Zar kendiliğinden atılır, oynanabilen pullar işaretlenir; kırılabilecek pulların ve kırabileceğin rakip pullar halkayla gösterilir. Kalan yol tahtanın altında yazar. Süre yok.', auto: true, marks: true, tell: true, aids: true, ghosts: true, vurkac: false, cube: false, pips: true, odds: false, hint: 0 },
    { name: 'Orta', cap: 0, desc: '3 puanlık maç. Zarı sen atarsın, işaret yok; kalan yol yazar. Süre başlar, rakip daha az hata yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: true, vurkac: false, cube: false, pips: true, odds: false, hint: 1 },
    { name: 'Zor', cap: 0, desc: '4 puanlık maç. Kalan yol yazmaz, süre kısalır, ipucu pahalanır, rakip daha az hata yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: true, vurkac: false, cube: false, pips: false, odds: false, hint: 2 },
    { name: 'Usta', cap: 0, desc: '5 puanlık maç. Seçtiğin pulun gidebileceği haneler gösterilmez, süre daha da kısalır; rakip en az hatayı yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: false, vurkac: false, cube: false, pips: false, odds: false, hint: 3 }];
  // Seviyeler. fee: giriş ücreti (akçe). ai: rakibin görünen güç sınıfı. sure: bir turu oynamak için süre (sn), 0 ise süre yok.
  // slip: rakibin "dalgın" oynadığı turların oranı (dalgın turda değerlendirmeye WILD kadar rastgelelik eklenir). Gizli zar ayarı yoktur.
  // derin: verilmişse rakip dalgın olmadığı turlarda en iyi "derin" adayı bir tur ileriye bakarak seçer (planTurn2); yalnız son iki seviyede.
  // Maç hedefleri kısadır (2, 3, 4, 5 puan): Bräde uzun bir oyundur (ölçüm: oyun başına 130-140 atış; Limuzin'de 62-66) ve tek oyun 1-6 puan verir.
  // Ölçüm: node tools/sim.js <maç> <seviye> (vekil oyuncunun maç kazanma oranı; hedef 1. seviyede %80+, 12. seviyede %30-35). Sonuçlar docs/brade.md.
  const STAGES = [null,
    { name: 'Kıyı', lig: 1, target: 2, look: 2, fee: 10, ai: 'kolay', sure: 0, slip: 0.9, force: 0.1 }, { name: 'Fiyort', lig: 1, target: 2, look: 2, fee: 25, ai: 'kolay', sure: 0, slip: 0.7, force: 0.18 }, { name: 'Liman', lig: 1, target: 2, look: 2, fee: 50, ai: 'normal', sure: 0, slip: 0.55, force: 0.22 },
    { name: 'Kürek', lig: 2, target: 3, look: 2, fee: 100, ai: 'normal', sure: 60, slip: 0.45, force: 0.25 }, { name: 'Yelken', lig: 2, target: 3, look: 2, fee: 200, ai: 'normal', sure: 50, slip: 0.36, force: 0.25 }, { name: 'Dümen', lig: 2, target: 3, look: 2, fee: 400, ai: 'zor', sure: 40, slip: 0.28, force: 0.28 },
    { name: 'Fırtına', lig: 3, target: 4, look: 2, fee: 800, ai: 'zor', sure: 40, slip: 0.2, force: 0.33 }, { name: 'Buzul', lig: 3, target: 4, look: 2, fee: 1500, ai: 'zor', sure: 35, slip: 0.14, force: 0.35 }, { name: 'Kuzey Işığı', lig: 3, target: 4, look: 2, fee: 3000, ai: 'zor', sure: 30, slip: 0.08, force: 0.38 },
    { name: 'Jarl', lig: 4, target: 5, look: 2, fee: 6000, ai: 'zor', sure: 30, slip: 0.04, force: 0.38 }, { name: 'Kral', lig: 4, target: 5, look: 2, fee: 12000, ai: 'zor', sure: 25, slip: 0.15, force: 0.4, derin: 2 }, { name: 'Saga', lig: 4, target: 5, look: 2, fee: 25000, ai: 'zor', sure: 20, slip: 0.1, force: 0.45, derin: 2 }];
  const TRAIN = { ai: 'kolay', look: 2, slip: 0.9, force: 0.1 };   // alıştırma rakibi
  // Bitiş türleri: taban puan ve keşişle puan. Sıra, maç eşitliğinde üstünlük sırasıdır (yüksek olan önce).
  const TURLER = { zjan: [6, 6], jan: [4, 4], tac: [2, 3], cifte: [2, 3], merdiven: [2, 3], kule: [2, 3], topla: [1, 2] };
  // Değerlendirme ağırlıkları (evaluate). RUN: kendi tarafındaki kesintisiz kapı dizisinin değeri, uzunluğa göre; altı ve üstü zorlanabildiği için düşer.
  const NOISE = 0.4, RUN = [0, 0, 4, 10, 20, 38, 12, 6, 6, 6, 6, 6, 6];
  const W = { HOMEPT: 4, HEAD: 3, OFF: 27, NEAR: 0.3, FAR: 0.08, BLOT: 0.9, TEMPO: 8, BAR: 12, JAN: 18 };
  // Ters Tavla ve Limuzin'den kalan eklentiler (kum saati, jokerler, katlama küpü) bu oyunda yoktur; adlar arayüz sözleşmesi için durur.
  const UNLOCK = { re: 99, pas: 99, max5: 99, kum: 99, kor: 99 };
  const JOKERS = { re: -7, pas: -8, kum: -9 }, KUM_ADD = 10, MAX_STACK = 15;
  const Rules = { cheat: null, WILD: 150, W: W, CAP: 0, CAPX: 0 };   // cheat (sınama için): [a, b] bir sonraki atışı belirler. WILD: dalgın turda eklenen rastgelelik

  // ---------- Zar ----------
  function rnd32(x) { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function nextDie(G) { return 1 + Math.floor(rnd32(G.seed + (G.rolls++) * 7919) * 6); }

  // ---------- Kurulum ----------
  // Maç içindeki her oyunun başında pullar dizilir. İlk oyunda (starter verilmez) iki taraf birer zar atar, DÜŞÜK atan başlar;
  // sonraki oyunlarda önceki oyunu kaybeden (starter) başlar. Başlayan oyuncu iki zarı her durumda kendisi atar.
  function setup(G, starter) {
    G.pts = [new Array(24).fill(0), new Array(24).fill(0)]; G.bar = [0, 0]; G.off = [0, 0];
    for (const P of [0, 1]) for (const s of START) G.pts[P][s[0]] = s[1];
    G.dice = null; G.lastDice = null; G.between = null; G.plan = null; G.th = 0; G.lk = 0; G.tn = 0; G.a6 = [0, 0]; G.game++;
    G.cap = 0; G.jk = [{ re: 0, pas: 0, kum: 0 }, { re: 0, pas: 0, kum: 0 }];
    G.cube = { v: 1, own: -1, offer: null };
    if (starter == null) { let x, y; do { x = nextDie(G); y = nextDie(G); } while (x === y); G.open = [x, y]; G.roller = x < y ? 0 : 1; }
    else { G.open = null; G.roller = starter; }
    G.turn = G.roller;
  }
  // o: { mode: 'ai' | 'local', k: seviye (0 = alıştırma), stage: seviye kaydı ya da null, rnd: rastgele sayı üreteci }
  function create(o) {
    const st = o.stage, L = LIGS[st ? st.lig : 1], A = st || TRAIN, ai = o.mode === 'ai', rnd = o.rnd || Math.random;
    const G = { seed: Math.floor(rnd() * 4294967296) >>> 0, rolls: 0, game: 0, ply: 0, last: null, mv: [0, 0], mars: [0, 0], kapili: [0, 0], headOut: 0, kum: [0, 0], jok: [0, 0], alti: [0, 0], kirma: [0, 0], cifte: [0, 0], cift: [0, 0], katla: [0, 0], birak: [0, 0], kup4: [0, 0], won: [0, 0],
      jan: [0, 0], guzel: [0, 0], kesis: [0, 0], zorla: [0, 0], done: false, winner: null,
      target: st ? st.target : 1, look: 2, rule: { auto: L.auto, marks: L.marks, tell: L.tell, manual: false, pass: 0, head: 0, aids: L.aids, ghosts: L.ghosts, vurkac: false, cube: false, pips: L.pips, odds: false,
        max5: false, kor: false, jok: { re: false, pas: false, kum: false } }, slip: A.slip, force: A.force, mc: null, derin: A.derin || 0,
      players: [{ name: ai ? 'Sen' : '1. Oyuncu', type: 'human', score: 0 }, { name: ai ? 'Kaptan' : '2. Oyuncu', type: ai ? 'ai' : 'human', score: 0 }] };
    G.vk = false; G.max5 = false; G.cap0 = 0;
    setup(G, null);
    return G;
  }
  const isArr = (a, n) => Array.isArray(a) && a.length === n;
  const valid = G => !!G && Array.isArray(G.pts) && isArr(G.pts[0], 24) && isArr(G.pts[1], 24) && isArr(G.bar, 2) && isArr(G.off, 2) && !!G.rule
    && (G.turn === 0 || G.turn === 1) && (G.roller === 0 || G.roller === 1) && typeof G.seed === 'number' && typeof G.tn === 'number'
    && (!G.dice || (Array.isArray(G.dice.rem) && !!G.dice.kind && typeof G.dice.goal === 'number')) && (!G.lastDice || Array.isArray(G.lastDice))
    && !!G.cube && typeof G.cube.v === 'number' && Array.isArray(G.jk) && Array.isArray(G.jan);
  const seat = G => G.turn;
  const over = G => !!G.done;

  // ---------- Konum yardımcıları ----------
  // En gerideki pulun hanesi: ortada pul varsa -1, tahtada pul kalmadıysa 24.
  function lowest(h, P) { if (h.bar[P]) return -1; const a = h.pts[P]; for (let p = 0; p < 24; p++) if (a[p]) return p; return 24; }
  // P'nin ilk çeyreğinde kendi pulunun durduğu hane sayısı (girişini yalnız kendi pulları tıkar).
  function occ1(h, P) { let n = 0; const a = h.pts[P]; for (let p = 0; p < 6; p++) if (a[p]) n++; return n; }
  // P'nin girebileceği hane sayısı: boş ya da rakibin tek açık pulunun durduğu haneler.
  function girilir(h, P) { let n = 0; const me = h.pts[P], op = h.pts[1 - P]; for (let p = 0; p < 6; p++) if (!me[p] && op[X(p)] < 2) n++; return n; }
  // Q'nun zorlanabilir duvarı: kendi tarafında (12-23) kesintisiz altı ya da daha çok kapı. Dönen: { Q'nun yoluyla hane: 1 } ya da null.
  // Baş (11) duvara sayılmaz: rakibin yolu Baş'tan 12'ye geçmez, engel kesintisiz değildir.
  function duvar(h, Q) {
    const a = h.pts[Q]; let s = -1, out = null;
    for (let p = 12; p <= 24; p++) {
      if (p < 24 && a[p] >= 2) { if (s < 0) s = p; }
      else { if (s >= 0 && p - s >= 6) { out = out || {}; for (let q = s; q < p; q++) out[q] = 1; } s = -1; }
    }
    return out;
  }
  // Güzel oyun dizilimi: 15 pulun hepsi tahtada (toplanmış ya da ortada pul yok) ve son çeyrekte.
  function pattern(h, P) {
    if (h.off[P] || h.bar[P]) return null; const a = h.pts[P];
    if (a[23] === 15) return 'kule';
    if (a[23] === 7 && a[22] === 5 && a[21] === 3) return 'merdiven';
    if (a[23] === 5 && a[22] === 5 && a[21] === 5) return 'cifte';
    if (a[23] === 3 && a[22] === 3 && a[21] === 3 && a[20] === 3 && a[19] === 3) return 'tac';
    return null;
  }
  // Q jan oldu mu: ortadaki pulu, ilk çeyreğinde kendi pulunun durmadığı hane sayısından çok.
  const janli = (h, Q) => h.bar[Q] > 6 - occ1(h, Q);
  // P bu konumda oyunu kazanmış mı (hamlesinden hemen sonra bakılır).
  const won = (h, P) => janli(h, 1 - P) || h.off[P] === ALL || !!pattern(h, P);
  // Kazanış türü ve puanı. forced: Jan'ı doğuran hamle kapı zorladıysa.
  function winOf(h, P, forced) {
    const Q = 1 - P;
    if (janli(h, Q)) return { tur: forced ? 'zjan' : 'jan', base: forced ? 6 : 4, kesis: false };
    const k = h.bar[Q] > 0, g = h.off[P] === ALL ? 'topla' : pattern(h, P);
    return g ? { tur: g, base: TURLER[g][k ? 1 : 0], kesis: k } : null;
  }
  const gameWinner = G => (won(G, 0) ? 0 : won(G, 1) ? 1 : -1);

  // ---------- Hamle üretimi ----------
  // Tek zarla yapılabilecek hamleler. Ortada pul varken yalnız o girer (zar 1 → 0. hane, zar 6 → 5. hane).
  // n: kırılan pul sayısı (zorlamada kapıdaki bütün pullar). force: kapı zorlandı. red: toplamada göz kaybı.
  function movesFor(h, P, d) {
    const out = [], me = h.pts[P], op = h.pts[1 - P], zor = ALL - h.off[P] > 1;
    let dv; const duv = t => { if (dv === undefined) dv = duvar(h, 1 - P); return !!dv && !!dv[X(t)]; };
    if (h.bar[P] > 0) {
      const t = d - 1; if (me[t]) return out;
      const c = op[X(t)];
      if (c < 2) out.push({ from: BAR, to: t, die: d, hit: c === 1, n: c, force: false, red: 0 });
      else if (zor && (h.bar[P] > girilir(h, P) || duv(t))) out.push({ from: BAR, to: t, die: d, hit: true, n: c, force: true, red: 0 });
      return out;
    }
    const low = lowest(h, P), canOff = low >= HOME;
    for (let p = 0; p < 24; p++) {
      if (!me[p]) continue;
      const t = p + d;
      if (t <= 23) {
        if (t < HEAD && me[t]) continue;   // karşı tarafta hanede tek pul
        const c = op[X(t)];
        if (c < 2) out.push({ from: p, to: t, die: d, hit: c === 1, n: c, force: false, red: 0 });
        else if (zor && duv(t)) out.push({ from: p, to: t, die: d, hit: true, n: c, force: true, red: 0 });
      } else if (canOff && p === low) out.push({ from: p, to: OFF, die: d, hit: false, n: 0, force: false, red: t - 24 });
    }
    return out;
  }
  const locked = () => false;
  // Kopya: yalnız hamle denemek için gereken alanlar
  function lite(G) {
    const D = G.dice, d = D ? Object.assign({}, D, { rem: D.rem.slice() }) : null;
    return { pts: [G.pts[0].slice(), G.pts[1].slice()], bar: G.bar.slice(), off: G.off.slice(), turn: G.turn, roller: G.roller, dice: d, cube: { v: 1, own: -1, offer: null }, rule: G.rule, lk: 0, vk: false, tn: G.tn, cap: 0, max5: false };
  }
  const bare = h => ({ pts: [h.pts[0].slice(), h.pts[1].slice()], bar: h.bar.slice(), off: h.off.slice(), tn: h.tn | 0 });
  // Pulu yerinden alıp yerine koyar; rakibin açık pulunu (zorlamada kapıdaki bütün pulları) kırar. Kırılan pul sayısını döndürür. Zar hesabına dokunmaz.
  function moveOn(h, P, m) {
    if (m.from === BAR) h.bar[P]--; else h.pts[P][m.from]--;
    if (m.to === OFF) { h.off[P]++; return 0; }
    const q = X(m.to), c = h.pts[1 - P][q];
    if (c) { h.pts[1 - P][q] = 0; h.bar[1 - P] += c; }
    h.pts[P][m.to]++;
    return c;
  }
  const after = (h, P, m) => { const k = bare(h); moveOn(k, P, m); return k; };
  // Beşli duvar (kendi tarafında yan yana beş kapı): en güçlü engel; altı ve üstü zorlanabilir. Başarım için (adı sözleşmeden kalma).
  function sixPrime(h, P) { let run = 0; const a = h.pts[P]; for (let p = 12; p < 24; p++) { run = a[p] >= 2 ? run + 1 : 0; if (run === 5) return true; } return false; }
  const capLeft = () => Infinity;
  const posKey = h => h.pts[0].join('.') + '|' + h.pts[1].join('.') + '|' + h.bar + '|' + h.off;
  const less = (rem, i) => rem.slice(0, i).concat(rem.slice(i + 1));
  // Bir hamlenin tur puanı: önce oynanan zar sayısı, sonra büyük zar, en son az göz kaybı öne geçer.
  const BIR = 10000, skor = m => BIR + 100 * m.die - m.red;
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
  // Oynanamayan pulun ya da hanenin nedeni; arayüz oyuncuya söyler. from: pulun hanesi (ortadaki pul için BAR), to: gidilmek istenen hane
  // (yalnız pula dokunulduysa null). Dönen: null (hamle oynanabilir) ya da { c: kod, ... }:
  //   'bar' önce ortadaki pul girmeli · 'yok' orada pulu yok · 'yon' geriye gidilmez · 'uzak' zarlar oraya götürmez (n: adım)
  //   'ara' toplamı tutuyor ama ara hane uygun değil · 'kapi' rakibin kapısı · 'tek' karşı tarafta hanede tek pul (ya da kendi pulunun üstüne giriş)
  //   'ev' toplamak için hepsi son çeyrekte olmalı · 'geri' yalnız en gerideki pul toplanır · 'kucuk' zar bu pulu toplamaya yetmez
  //   'zorunlu' hamle tek başına olur ama öteki zarı oynanamaz bırakır ya da göz kaybını artırır · 'buyuk' yalnız biri oynanabiliyor, büyük zar oynanmalı
  function why(G, from, to) {
    const D = G.dice; if (!D || !D.rem.length || G.between || G.done) return null;
    const P = G.turn, h = bare(G), me = h.pts[P], op = h.pts[1 - P], rem = D.rem.filter((d, i, a) => a.indexOf(d) === i), ok = options(G);
    if (from !== BAR && h.bar[P] > 0) return { c: 'bar' };
    if (from === BAR ? !h.bar[P] : !me[from]) return { c: 'yok' };
    if (to == null ? ok.some(m => m.from === from) : (ok.some(m => m.from === from && m.to === to) || !!combo(G, from)[to])) return null;
    const base = from === BAR ? -1 : from, low = lowest(h, P);
    let ds = rem;
    if (to != null && to !== OFF) {
      const n = to - base; if (n <= 0) return { c: 'yon' };
      if (rem.indexOf(n) < 0) { const sums = {}; for (let i = 0; i < D.rem.length; i++) { let t = D.rem[i]; for (let j = i + 1; j < D.rem.length; j++) { t += D.rem[j]; sums[t] = 1; } } return { c: sums[n] ? 'ara' : 'uzak', n: n }; }
      ds = [n];
    } else if (to === OFF) { if (low < HOME) return { c: 'ev' }; if (low !== base) return { c: 'geri' }; return { c: 'kucuk', n: 24 - base }; }
    const list = [];
    for (const d of ds) {
      const t = base + d; let c = null;
      if (movesFor(h, P, d).some(m => m.from === from && (to == null || m.to === to))) c = null;
      else if (t <= 23) c = (t < HEAD && me[t]) ? 'tek' : op[X(t)] >= 2 ? 'kapi' : null;
      else c = low < HOME ? 'ev' : low !== base ? 'geri' : 'kucuk';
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
  // Bir zar takımıyla P'nin kırabileceği pulların (zorlanabilecek kapıların), P'nin kendi yoluyla haneleri.
  function hitSpots(h, P, dice) {
    const out = {}, seen = {};
    (function rec(s, left) {
      const tried = {};
      for (let i = 0; i < left.length; i++) {
        const d = left[i]; if (tried[d]) continue; tried[d] = 1;
        const rest = less(left, i);
        for (const m of movesFor(s, P, d)) {
          if (m.hit) out[m.to] = 1;
          if (!rest.length) continue;
          const n = after(s, P, m), key = posKey(n) + '|' + rest.join('');
          if (seen[key]) continue;
          seen[key] = 1; rec(n, rest);
        }
      }
    })(h, dice);
    return Object.keys(out).map(Number);
  }
  // Eldeki zarlarla bu turda kırılabilecek rakip pullar; rakibin kendi yoluyla haneleri.
  const hitTargets = G => (G.dice && !diceDone(G) ? hitSpots(G, G.turn, G.dice.rem).map(X) : []);
  // P'nin açıkta duran tek pullarından, rakibin bir sonraki atışta kırabilecekleri; P'nin kendi yoluyla haneleri.
  // Yalnız tek bir çiftle (36 atışın biri) kırılabilen pul sayılmaz.
  function threats(G, P) {
    const w = {}, op = 1 - P, mine = G.pts[P]; let blot = false;
    for (let p = 0; p < 24; p++) if (mine[p] === 1) { blot = true; break; }
    if (!blot || gameWinner(G) >= 0) return [];
    const h0 = bare(G);
    for (let a = 6; a >= 1; a--) for (let b = a; b >= 1; b--)
      for (const t of hitSpots(h0, op, a === b ? [a, a, a, a] : [a, b])) { const p = X(t); if (mine[p] === 1) w[p] = (w[p] || 0) + (a === b ? 1 : 2); }
    return Object.keys(w).filter(k => w[k] >= 2).map(Number);
  }

  // ---------- Oyunun ilerlemesi ----------
  // Açılışta atılan birer zar (G.open) yalnız kimin başlayacağını belirler; başlayan oyuncu iki zarı yeniden atar. Çiftte dört hamle olur.
  function roll(G) {
    let a, b;
    if (Rules.cheat) { a = Rules.cheat[0]; b = Rules.cheat[1]; Rules.cheat = null; G.rolls += 2; }
    else { a = nextDie(G); b = nextDie(G); }
    G.turn = G.roller; G.open = null; G.plan = null; G.th = 0; G.lk = 0; G.headOut = 0;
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
  const gamePoints = (G, w) => { const r = winOf(G, w, false); return r ? r.base : 1; };
  // Oyunu kapatır. r: { tur, base, kesis }.
  function finish(G, w, r, info) {
    const pts = r.base, jan = r.tur === 'jan' || r.tur === 'zjan', guzel = !jan && r.tur !== 'topla';
    G.players[w].score += pts; G.won[w]++;
    if (jan) { G.jan[w]++; G.mars[w]++; info.tm = true; } if (guzel) G.guzel[w]++; if (r.kesis) G.kesis[w]++;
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
    if (m.f === -3) { if (!G.between) return null; setup(G, 1 - G.between.w); info.next = true; }   // önceki oyunu kaybeden başlar
    else if (m.f === -1) { if (G.dice || G.between || G.done) return null; roll(G); info.roll = true; info.dbl = G.dice.kind === 'd'; }
    else if (m.f === -2) { if (!G.dice || G.between || G.done) return null; closeTurn(G, P, info); }   // hamle kalmayınca ya da süre dolunca
    else if (m.f < 0) return null;
    else {
      let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
      if (!pick) return null;
      const D = G.dice, n = moveOn(G, P, pick);
      info.hit = n > 0; info.hitN = n; info.force = pick.force; info.die = pick.die;
      D.rem.splice(D.rem.indexOf(pick.die), 1); if (D.kind === 'd') D.cnt = D.rem.length;
      D.goal -= skor(pick);
      if (n) { G.kirma[P] += n; if (pick.force) G.zorla[P]++; if (++G.th === 2) { G.cifte[P]++; info.cifte = true; } }
      if (!G.a6[P] && sixPrime(G, P)) { G.a6[P] = 1; G.alti[P]++; info.alti = true; }   // beşli duvar: oyun başına bir kez sayılır
      const r = winOf(G, P, pick.force);
      if (r) { G.mv[G.roller]++; finish(G, P, r, info); }
    }
    G.ply++; G.last = { f: m.f, t: m.t };
    return info;
  }
  const result = G => ({ winner: G.done ? G.winner : null, why: 'hedef' });

  // ---------- Rakip ----------
  // Toplamaya kalan yol: ortadaki pul 25 sayılır.
  function pips(h, P) { let s = h.bar[P] * 25; const a = h.pts[P]; for (let p = 0; p < 24; p++) s += a[p] * (24 - p); return s; }
  // Karşılaşma sürüyor mu: iki tarafın bütün pulları kendi son çeyreğindeyse artık kimse kırılamaz.
  const contact = h => lowest(h, 0) < HOME || lowest(h, 1) < HOME;
  // Bir tarafın konum değeri (büyük iyi): ilerleme ve toplanan pul; kendi tarafındaki kapılar ve duvar (beşli en değerli, altı ve üstü zorlanabilir);
  // açık pulun vurulma tehlikesi (rakibin 1-6 hane gerisindeki pulları ağır, 7-12 hafif; rakibin ortadaki pulu, hane rakibin giriş çeyreğindeyse);
  // ortadaki pul; Jan tehlikesi (ortadaki + tehlikedeki açık pullar, ilk çeyrekteki yere göre).
  function side(h, x) {
    const o = 1 - x, mine = h.pts[x], th = h.pts[o]; let v = h.off[x] * W.OFF, o1 = 0;
    for (let p = 0; p < 24; p++) { v += mine[p] * (p + 1); if (p < 6 && mine[p]) o1++; }
    let run = 0, bestRun = 0, closed = 0;
    for (let p = 12; p <= 24; p++) { if (p < 24 && mine[p] >= 2) { run++; closed++; } else { if (run > bestRun) bestRun = run; run = 0; } }
    v += closed * W.HOMEPT + RUN[bestRun]; if (mine[HEAD] >= 2) v += W.HEAD;
    let thr = 0;
    for (let p = 0; p < 24; p++) {
      if (mine[p] !== 1) continue;
      const q = X(p); let w = 0;
      for (let r = Math.max(0, q - 12); r < q; r++) if (th[r]) w += q - r <= 6 ? W.NEAR : W.FAR;
      if (h.bar[o] > 0 && q < 6) w += W.NEAR;
      if (w > 0) { const pr = Math.min(0.9, w); v -= pr * ((p + 1) * W.BLOT + W.TEMPO); if (pr >= 0.3) thr++; }
    }
    const bar = h.bar[x]; if (bar > 0) v -= bar * W.BAR;
    const danger = bar + thr * 0.5 - (6 - o1); if (danger > -2) v -= (danger + 2) * W.JAN;
    return v;
  }
  // Konumun P için değeri. Biten oyun uç değerle, puanına göre sıralanır.
  function evaluate(h, P) {
    if (won(h, P)) return 1e6 + winOf(h, P, false).base * 1e4;
    if (won(h, 1 - P)) return -1e6 - winOf(h, 1 - P, false).base * 1e4;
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
  function allHome(G, P) { if (G.bar[P]) return false; for (let p = 0; p < HOME; p++) if (G.pts[P][p]) return false; return true; }
  function bestMove(G, look, rnd) {
    const pl = G.dice && !G.between ? planTurn(G, 0, rnd || Math.random) : [], m = pl[0]; if (!m) return null;
    let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
    return pick;
  }

  Object.assign(Rules, { HOME, ALL, OFF, BAR, HEAD, START, X, LIGS, STAGES, TRAIN, TURLER, UNLOCK, JOKERS, KUM_ADD, MAX_STACK, jokerOk, create, valid, seat, over, setup, options, moves, legal, reach, canPass, diceDone, play, bestMove, allHome, result, gamePoints, gameWinner,
    movesFor, moveOn, after, bare, legalFirst, canWin, skor, locked, combo, why, sixPrime, best, hitTargets, threats, pips, contact, evaluate, capLeft, allPlays, planTurn, planTurn2, aiMove, hint, lite, canDouble, need,
    lowest, occ1, girilir, duvar, pattern, janli, won, winOf });
  if (typeof module !== 'undefined') module.exports = Rules; else root.Rules = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
