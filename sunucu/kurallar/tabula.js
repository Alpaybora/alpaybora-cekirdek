'use strict';
// TABULA · kurallar. Arayüzden bağımsızdır: tarayıcıda, benzetimde (tools/sim.js) ve ileride sunucuda aynı dosya çalışır.
// Tavla ailesinin kural sözleşmesine uyar. Viking Tavlası (Bräde) kural dosyasından (aynı yönde dönüş, kırma, giriş, zorunlu hamle altyapısı) türetildi
// (13 Aralık 2026; 15 Kasım 2026'daki tek dosyalık prototipin kuralları korunarak). Kuralların tamamı, kenar durumları ve kaynak: docs/tabula.md.
//
// Oyun (Tabula; tavlanın Roma ve Bizans'taki atası, İmparator Zenon'un 480 yılındaki ünlü oyunuyla bilinir; geleneksel, kamu malı):
//  · Tahta boş başlar. Her oyuncunun 15 pulu elindedir (el). İKİ OYUNCU DA AYNI YOLDAN, AYNI YÖNDE koşar: aynı haneden girer, aynı köşeden toplar.
//  · ÜÇ ZAR atılır; her zar ayrı bir hamledir (aynı pul birden çok zarı oynayabilir). Çift ya da üçlü atışın ek hakkı yoktur.
//  · Elden pul girer: zar 1 → yolun ilk hanesi, zar 6 → altıncı hane. Elden girmek zorunlu değildir; tahtadaki pullar da oynanabilir.
//  · Rakibin iki ya da daha çok pulunun durduğu haneye konulmaz (kapı). Tek duran pulun üstüne konan pul onu kırar: kırılan pul ele döner, yeniden girer.
//  · Oynanabilen her zar oynanır; hepsi oynanamıyorsa en çok zarı oynatan yol, eşitlikte büyük zarlar oynanır.
//  · Toplama: 15 pulun hepsi yolun son çeyreğindeyken (elde pul yokken). Zar pulun uzaklığına eşitse toplanır; büyükse yalnız daha gerideki
//    hanelerde pul yoksa. Bütün pullarını ilk toplayan kazanır: 1 puan; rakip hiç pul toplayamadıysa mars, 2 puan.
//  · Açılış: iki taraf birer zar atar, YÜKSEK atan başlar ve üç zarı atar. Sonraki oyunlarda önceki oyunu KAYBEDEN başlar.
//
// Konumlar: iki oyuncunun yolu aynıdır, 0'dan 23'e sayılır; 0-5 giriş çeyreği, 18-23 son çeyrek (toplama bölgesi). G.pts[P][p]: P'nin p hanesindeki
// pul sayısı. G.bar[P]: P'nin elindeki pul sayısı (henüz girmemiş ya da kırılmış). Bir hamle tek adımdır ({ f, t }): f = 0..23 pulu f'den t'ye götürür
// (t = 24: toplama); f = 25 elden pul sokar; f = -1 zar atar; f = -2 turu kapatır; f = -3 maç içinde sıradaki oyunu başlatır.
// Zar tohumludur (G.seed, G.rolls). UYARI: tohum istemcide durduğu sürece çevrimiçi maçta gelecek zarlar hesaplanabilir; gerçek yayında zarı sunucu atmalıdır.
(function (root) {
  const HOME = 18, ALL = 15, OFF = 24, BAR = 25, HEAD = 99, START = [];   // tahta boş başlar; pullar elde
  const X = t => t;   // iki oyuncu aynı yolu kullanır: aynı hanenin rakibin yolundaki sırası kendisidir
  // Ligler. Ek kural kl alanındadır; ligler ayrıca yardımla, süreyle, maç uzunluğuyla ve rakibin gücüyle ayrılır.
  // kl: lige özgü ek kural (23 Aralık 2026; kullanıcı: "yap"): her üst lig bir öncekinin kuralını korur, üstüne tek kural ekler. yeni: oyuncuya anlatımı.
  //   Alıştırma, dersler ve aynı telefonda iki kişilik oyun temel kurallarla oynanır; çevrimiçi maç Orta lig kurallarıyladır.
  const LIGS = [null,
    { name: 'Çırak', cap: 0, desc: '3 puanlık maç. Zar kendiliğinden atılır, oynanabilen pullar işaretlenir; kırılabilecek pulların ve kırabileceğin rakip pullar halkayla gösterilir. Kalan yol tahtanın altında yazar. Süre yok.', auto: true, marks: true, tell: true, aids: true, ghosts: true, vurkac: false, cube: false, pips: true, odds: false, hint: 0 },
    { name: 'Senatör', cap: 0, desc: '5 puanlık maç. Zarı sen atarsın, işaret yok; kalan yol yazar. Süre başlar, Zenon daha az hata yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: true, vurkac: false, cube: false, pips: true, odds: false, hint: 1, kl: { id: 2, yari: 1 }, yeni: 'Yeni kural, Roma yolu: elinde pul varken hiçbir pulun yolun ikinci yarısına geçemez.' },
    { name: 'Konsül', cap: 0, desc: '7 puanlık maç. Kalan yol yazmaz, süre kısalır, ipucu pahalanır, Zenon daha az hata yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: true, vurkac: false, cube: false, pips: false, odds: false, hint: 2, kl: { id: 3, yari: 1, bes: 1 }, yeni: 'Yeni kural, beşlik sınırı: bir hanede en çok beş pulun durur. Roma yolu sürer.' },
    { name: 'İmparator', cap: 0, desc: '9 puanlık maç. Seçtiğin pulun gidebileceği haneler gösterilmez, süre daha da kısalır; Zenon en az hatayı yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: false, vurkac: false, cube: false, pips: false, odds: false, hint: 3, kl: { id: 4, yari: 1, bes: 1, sig: 1 }, yeni: 'Yeni kural, dokunulmazlık: son çeyrekteki tek pul da kapı sayılır, kırılamaz. Önceki kurallar sürer.' }];
  // Seviyeler. fee: giriş ücreti (akçe). ai: rakibin görünen güç sınıfı. sure: bir turu oynamak için süre (sn), 0 ise süre yok.
  // slip: rakibin "dalgın" oynadığı turların oranı. derin: son iki seviyede rakip bir tur ileriye bakar (planTurn2). Gizli zar ayarı yoktur.
  // Ölçüm: node oyun/tools/sim.js <maç> <seviye> (vekil oyuncunun maç kazanma oranı; hedef 1. seviyede %80+, 12. seviyede %30-40). Sonuçlar docs/tabula.md.
  const STAGES = [null,
    { name: 'Liman', lig: 1, target: 3, look: 2, fee: 10, ai: 'kolay', sure: 0, slip: 0.9 }, { name: 'Çarşı', lig: 1, target: 3, look: 2, fee: 25, ai: 'kolay', sure: 0, slip: 0.7 }, { name: 'Forum', lig: 1, target: 3, look: 2, fee: 50, ai: 'normal', sure: 0, slip: 0.55 },
    { name: 'Hamam', lig: 2, target: 5, look: 2, fee: 100, ai: 'normal', sure: 60, slip: 0.45 }, { name: 'Sarnıç', lig: 2, target: 5, look: 2, fee: 200, ai: 'normal', sure: 50, slip: 0.36 }, { name: 'Hipodrom', lig: 2, target: 5, look: 2, fee: 400, ai: 'zor', sure: 40, slip: 0.28 },
    { name: 'Senato', lig: 3, target: 7, look: 2, fee: 800, ai: 'zor', sure: 40, slip: 0.2 }, { name: 'Mozaik Salon', lig: 3, target: 7, look: 2, fee: 1500, ai: 'zor', sure: 35, slip: 0.14 }, { name: 'Altın Kapı', lig: 3, target: 7, look: 2, fee: 3000, ai: 'zor', sure: 30, slip: 0.08 },
    { name: 'Saray', lig: 4, target: 9, look: 2, fee: 6000, ai: 'zor', sure: 30, slip: 0.04 }, { name: 'Taht', lig: 4, target: 9, look: 2, fee: 12000, ai: 'zor', sure: 25, slip: 0.15, derin: 2 }, { name: 'Zenon', lig: 4, target: 9, look: 2, fee: 25000, ai: 'zor', sure: 20, slip: 0.1, derin: 2 }];
  const TRAIN = { ai: 'kolay', look: 2, slip: 0.9 };   // alıştırma rakibi
  // Bitiş türleri: taban puan. Sıra, maç eşitliğinde üstünlük sırasıdır.
  const TURLER = { mars: [2, 2], topla: [1, 1] };
  // Değerlendirme ağırlıkları (evaluate).
  const NOISE = 0.4;
  const W = { OFF: 30, HAND: 6, PT: 3, HOMEPT: 3, RUN: 2.5, BLOT: 0.8, TEMPO: 7, NEAR: 0.34, MID: 0.16, FAR: 0.06 };
  // Ters Tavla ve Limuzin'den kalan eklentiler (kum saati, jokerler, katlama küpü) bu oyunda yoktur; adlar arayüz sözleşmesi için durur.
  const UNLOCK = { re: 99, pas: 99, max5: 99, kum: 99, kor: 99 };
  const JOKERS = { re: -7, pas: -8, kum: -9 }, KUM_ADD = 10, MAX_STACK = 15;
  const Rules = { cheat: null, WILD: 150, W: W, CAP: 0, CAPX: 0 };   // cheat (sınama için): [a, b, c] bir sonraki atışı belirler. WILD: dalgın turda eklenen rastgelelik

  // ---------- Zar ----------
  function rnd32(x) { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function nextDie(G) { return 1 + Math.floor(rnd32(G.seed + (G.rolls++) * 7919) * 6); }

  // ---------- Kurulum ----------
  function setup(G, starter) {
    G.pts = [new Array(24).fill(0), new Array(24).fill(0)]; G.bar = [ALL, ALL]; G.off = [0, 0];
    G.dice = null; G.lastDice = null; G.between = null; G.plan = null; G.th = 0; G.lk = 0; G.tn = 0; G.a6 = [0, 0]; G.game++;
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
      uclu: [0, 0], done: false, winner: null,
      target: st ? st.target : 1, look: 2, rule: { auto: L.auto, marks: L.marks, tell: L.tell, manual: false, pass: 0, head: 0, aids: L.aids, ghosts: L.ghosts, vurkac: false, cube: false, pips: L.pips, odds: false,
        kl: st && L.kl ? L.kl : null, max5: false, kor: false, jok: { re: false, pas: false, kum: false } }, slip: A.slip, mc: null, derin: A.derin || 0,
      players: [{ name: ai ? 'Sen' : '1. Oyuncu', type: 'human', score: 0 }, { name: ai ? 'Zenon' : '2. Oyuncu', type: ai ? 'ai' : 'human', score: 0 }] };
    G.vk = false; G.max5 = false; G.cap0 = 0;
    G.kl = G.rule.kl;
    setup(G, null);
    return G;
  }
  const isArr = (a, n) => Array.isArray(a) && a.length === n;
  const valid = G => !!G && Array.isArray(G.pts) && isArr(G.pts[0], 24) && isArr(G.pts[1], 24) && isArr(G.bar, 2) && isArr(G.off, 2) && !!G.rule
    && (G.turn === 0 || G.turn === 1) && (G.roller === 0 || G.roller === 1) && typeof G.seed === 'number' && typeof G.tn === 'number'
    && (!G.dice || (Array.isArray(G.dice.rem) && G.dice.kind === 't' && typeof G.dice.goal === 'number')) && (!G.lastDice || Array.isArray(G.lastDice))
    && !!G.cube && typeof G.cube.v === 'number' && Array.isArray(G.jk);
  const seat = G => G.turn;
  const over = G => !!G.done;

  // ---------- Konum yardımcıları ----------
  // En gerideki pulun hanesi: elde pul varsa -1, tahtada pul kalmadıysa 24.
  function lowest(h, P) { if (h.bar[P]) return -1; const a = h.pts[P]; for (let p = 0; p < 24; p++) if (a[p]) return p; return 24; }
  const won = (h, P) => h.off[P] === ALL;
  function winOf(h, P) {
    if (!won(h, P)) return null;
    return h.off[1 - P] === 0 ? { tur: 'mars', base: 2 } : { tur: 'topla', base: 1 };
  }
  const gameWinner = G => (won(G, 0) ? 0 : won(G, 1) ? 1 : -1);
  // Uyumluluk (aile arayüzü bu adları sorabilir): Tabula'da Baş, duvar, güzel oyun ve jan yoktur.
  const occ1 = () => 0, girilir = () => 6, duvar = () => null, pattern = () => null, janli = () => false;

  // ---------- Hamle üretimi ----------
  // Tek zarla yapılabilecek hamleler. red: toplamada göz kaybı.
  function movesFor(h, P, d) {
    const out = [], me = h.pts[P], op = h.pts[1 - P], K = h.kl || {}, dolu = t => (!!K.bes && me[t] >= 5) || (!!K.sig && t >= HOME && op[t] > 0);   // K.sig: son çeyrekteki tek pul kırılamaz
    if (h.bar[P] > 0) {
      const t = d - 1, c = op[t];
      if (c < 2 && !dolu(t)) out.push({ from: BAR, to: t, die: d, hit: c === 1, n: c, force: false, red: 0 });
    }
    const low = lowest(h, P), canOff = low >= HOME;
    for (let p = 0; p < 24; p++) {
      if (!me[p]) continue;
      const t = p + d;
      if (t <= 23) {
        const c = op[t];
        if (c < 2 && !dolu(t) && !(K.yari && h.bar[P] && p < 12 && t >= 12)) out.push({ from: p, to: t, die: d, hit: c === 1, n: c, force: false, red: 0 });
      } else if (canOff && (t === 24 || p === low)) out.push({ from: p, to: OFF, die: d, hit: false, n: 0, force: false, red: t - 24 });
    }
    return out;
  }
  const locked = () => false;
  function lite(G) {
    const D = G.dice, d = D ? Object.assign({}, D, { rem: D.rem.slice() }) : null;
    return { pts: [G.pts[0].slice(), G.pts[1].slice()], bar: G.bar.slice(), off: G.off.slice(), turn: G.turn, roller: G.roller, dice: d, cube: { v: 1, own: -1, offer: null }, rule: G.rule, lk: 0, vk: false, tn: G.tn, cap: 0, max5: false, kl: G.kl || null };
  }
  const bare = h => ({ pts: [h.pts[0].slice(), h.pts[1].slice()], bar: h.bar.slice(), off: h.off.slice(), tn: h.tn | 0, kl: h.kl || null });
  // Pulu yerinden alıp yerine koyar; rakibin açık pulunu kırar (ele döner). Kırılan pul sayısını döndürür.
  function moveOn(h, P, m) {
    if (m.from === BAR) h.bar[P]--; else h.pts[P][m.from]--;
    if (m.to === OFF) { h.off[P]++; return 0; }
    const c = h.pts[1 - P][m.to];
    if (c) { h.pts[1 - P][m.to] = 0; h.bar[1 - P] += c; }
    h.pts[P][m.to]++;
    return c;
  }
  const after = (h, P, m) => { const k = bare(h); moveOn(k, P, m); return k; };
  // Son çeyrekte yan yana beş kapı (başarım için; adı aile sözleşmesinden kalma).
  function sixPrime(h, P) { let run = 0; const a = h.pts[P]; for (let p = 12; p < 24; p++) { run = a[p] >= 2 ? run + 1 : 0; if (run === 5) return true; } return false; }
  const capLeft = () => Infinity;
  const posKey = h => h.pts[0].join('.') + '|' + h.pts[1].join('.') + '|' + h.bar + '|' + h.off + (h.kl ? 'k' + h.kl.id : '');
  const less = (rem, i) => rem.slice(0, i).concat(rem.slice(i + 1));
  // Bir hamlenin tur puanı: önce oynanan zar sayısı, sonra büyük zar, en son az göz kaybı öne geçer.
  const BIR = 10000, skor = m => BIR + 100 * m.die - m.red;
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
  // Kurala uygun ilk hamleler. Oyunu bitiren ya da bitiren bir yola giren hamle her zaman oynanır.
  // Öteki hamleler turun en iyi puanına (goal) götürmelidir (en çok zar, sonra büyük zar, sonra az göz kaybı).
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
  // Oynanamayan pulun ya da hanenin nedeni; arayüz oyuncuya söyler. Dönen: null (oynanabilir) ya da { c: kod, ... }:
  //   'yok' orada pulu yok · 'yon' geriye gidilmez · 'uzak' zarlar oraya götürmez (n: adım) · 'ara' toplamı tutuyor ama ara hane uygun değil
  //   'kapi' rakibin kapısı · 'ev' toplamak için hepsi son çeyrekte, elde pul olmadan · 'geri' büyük zarla yalnız en gerideki pul toplanır
  //   'kucuk' zar bu pulu toplamaya yetmez · 'yari' elde pul varken ikinci yarıya geçilmez · 'sig' son çeyrekteki tek pul kırılamaz · 'bes' beşlik sınırı · 'zorunlu' öteki zarları oynanamaz bırakır · 'buyuk' hepsi oynanamıyor, büyük zar oynanmalı
  function why(G, from, to) {
    const D = G.dice; if (!D || !D.rem.length || G.between || G.done) return null;
    const P = G.turn, h = bare(G), me = h.pts[P], op = h.pts[1 - P], rem = D.rem.filter((d, i, a) => a.indexOf(d) === i), ok = options(G);
    if (from === BAR ? !h.bar[P] : !me[from]) return { c: 'yok' };
    if (to == null ? ok.some(m => m.from === from) : (ok.some(m => m.from === from && m.to === to) || !!combo(G, from)[to])) return null;
    const base = from === BAR ? -1 : from, low = lowest(h, P);
    let ds = rem;
    if (to != null && to !== OFF) {
      const n = to - base; if (n <= 0) return { c: 'yon' };
      if (rem.indexOf(n) < 0) { const sums = {}; for (let i = 0; i < D.rem.length; i++) { let t = D.rem[i]; for (let j = i + 1; j < D.rem.length; j++) { t += D.rem[j]; sums[t] = 1; for (let k = j + 1; k < D.rem.length; k++) sums[t + D.rem[k]] = 1; } } return { c: sums[n] ? 'ara' : 'uzak', n: n }; }
      ds = [n];
    } else if (to === OFF) { if (low < HOME) return { c: 'ev' }; if (base !== low && Math.max.apply(null, D.rem) > 24 - base) return { c: 'geri' }; return { c: 'kucuk', n: 24 - base }; }
    const list = [];
    for (const d of ds) {
      const t = base + d; let c = null;
      if (movesFor(h, P, d).some(m => m.from === from && (to == null || m.to === to))) c = null;
      else if (t <= 23) c = op[t] >= 2 ? 'kapi' : h.kl && h.kl.yari && h.bar[P] && from !== BAR && from < 12 && t >= 12 ? 'yari' : h.kl && h.kl.bes && me[t] >= 5 ? 'bes' : h.kl && h.kl.sig && t >= HOME && op[t] ? 'sig' : null;
      else c = low < HOME ? 'ev' : low !== base ? 'geri' : 'kucuk';
      if (!c) return best(h, P, D.rem) < D.rem.length * BIR ? { c: 'buyuk', d: Math.max.apply(null, D.rem) } : { c: 'zorunlu', d: d };
      list.push({ d: d, c: c });
    }
    return list.length ? { c: list[0].c, d: list[0].d, list: list } : null;
  }
  const canDouble = () => false;
  const need = (G, P) => G.target - G.players[P].score;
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
    if (!out.length) out.push({ f: -2, t: 0 });
    return out;
  }
  const jokerOk = () => false;
  const legal = (G, m) => !!m && m.f > -7 && moves(G).some(x => x.f === m.f && x.t === m.t);
  // Bir zar takımıyla P'nin kırabileceği pulların haneleri.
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
  const hitTargets = G => (G.dice && !diceDone(G) ? hitSpots(G, G.turn, G.dice.rem) : []);
  // Üç zarın 56 ayrı atışı (sırasız) ve olasılık ağırlıkları (toplam 216).
  const ATIS = [];
  for (let a = 6; a >= 1; a--) for (let b = a; b >= 1; b--) for (let c = b; c >= 1; c--) ATIS.push({ d: [a, b, c], w: a === b && b === c ? 1 : a === b || b === c ? 3 : 6 });
  // P'nin açıkta duran tek pullarından, rakibin bir sonraki atışta kırabilecekleri (atışların en az %8'iyle).
  function threats(G, P) {
    const w = {}, op = 1 - P, mine = G.pts[P]; let blot = false;
    for (let p = 0; p < 24; p++) if (mine[p] === 1) { blot = true; break; }
    if (!blot || gameWinner(G) >= 0) return [];
    const h0 = bare(G);
    for (const r of ATIS) for (const p of hitSpots(h0, op, r.d)) if (mine[p] === 1) w[p] = (w[p] || 0) + r.w;
    return Object.keys(w).filter(k => w[k] >= 18).map(Number);
  }

  // ---------- Oyunun ilerlemesi ----------
  function roll(G) {
    let z;
    if (Rules.cheat) { z = Rules.cheat.slice(0, 3); Rules.cheat = null; G.rolls += 3; }
    else z = [nextDie(G), nextDie(G), nextDie(G)];
    z.sort((a, b) => b - a);
    G.turn = G.roller; G.open = null; G.plan = null; G.th = 0; G.lk = 0; G.headOut = 0;
    // Üç zar (kind 't'): a ≥ b ≥ c. rem kalan zarların listesi. goal: turun en iyi puanından kalan (legalFirst).
    G.dice = { kind: 't', a: z[0], b: z[1], c: z[2], rem: z.slice() };
    G.dice.goal = best(G, G.roller, G.dice.rem);
    if (z[0] === z[1] && z[1] === z[2]) G.uclu[G.roller]++; else if (z[0] === z[1] || z[1] === z[2]) G.cift[G.roller]++;
  }
  function endTurn(G) {
    const D = G.dice;
    G.mv[G.roller]++; G.tn++;
    G.lastDice = [D.a, D.b, G.roller, D.c];   // [2] atan oyuncu (aile sözleşmesi), [3] üçüncü zar
    G.roller = 1 - G.roller; G.turn = G.roller; G.dice = null; G.plan = null; G.lk = 0;
  }
  const gamePoints = (G, w) => { const r = winOf(G, w); return r ? r.base : 1; };
  function finish(G, w, r, info) {
    const pts = r.base;
    G.players[w].score += pts; G.won[w]++;
    if (r.tur === 'mars') { G.mars[w]++; info.tm = true; }
    info.win = w; info.pts = pts; info.base = pts; info.cube = 1; info.tur = r.tur; G.plan = null;
    const end = { w: w, pts: pts, base: pts, cube: 1, tm: !!info.tm, cap: false, tur: r.tur, yol: [pips(G, 0), pips(G, 1)] };
    if (G.players[w].score >= G.target) { G.done = true; G.winner = w; G.end = end; G.endPts = pts; }
    else { G.between = end; G.turn = w; }
  }
  function closeTurn(G, P, info) { info.left = G.dice.rem.length; endTurn(G); info.pass = 'turn'; }
  function play(G, m) {
    const P = G.turn, info = { seat: P, f: m.f, t: m.t };
    if (m.f === -3) { if (!G.between) return null; setup(G, 1 - G.between.w); info.next = true; }   // önceki oyunu kaybeden başlar
    else if (m.f === -1) { if (G.dice || G.between || G.done) return null; roll(G); info.roll = true; info.dbl = false; }
    else if (m.f === -2) { if (!G.dice || G.between || G.done) return null; closeTurn(G, P, info); }
    else if (m.f < 0) return null;
    else {
      let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
      if (!pick) return null;
      const D = G.dice, n = moveOn(G, P, pick);
      info.hit = n > 0; info.hitN = n; info.force = false; info.die = pick.die;
      D.rem.splice(D.rem.indexOf(pick.die), 1);
      D.goal -= skor(pick);
      if (n) { G.kirma[P] += n; if (++G.th === 2) { G.cifte[P]++; info.cifte = true; } }
      if (!G.a6[P] && sixPrime(G, P)) { G.a6[P] = 1; G.alti[P]++; info.alti = true; }
      const r = winOf(G, P);
      if (r) { G.mv[G.roller]++; finish(G, P, r, info); }
    }
    G.ply++; G.last = { f: m.f, t: m.t };
    return info;
  }
  const result = G => ({ winner: G.done ? G.winner : null, why: 'hedef' });

  // ---------- Rakip ----------
  // Toplamaya kalan yol: eldeki pul 25 sayılır.
  function pips(h, P) { let s = h.bar[P] * 25; const a = h.pts[P]; for (let p = 0; p < 24; p++) s += a[p] * (24 - p); return s; }
  // Karşılaşma sürüyor mu: iki tarafın bütün pulları son çeyrekteyse (elde pul yoksa) artık kimse kırılamaz.
  const contact = h => lowest(h, 0) < HOME || lowest(h, 1) < HOME;
  // Bir tarafın konum değeri (büyük iyi): ilerleme, toplanan pul, elde bekleyen pul, kapılar (son çeyrekte daha değerli, yan yana olanlar
  // rakibin yolunu tıkar), açık pulun vurulma tehlikesi. Aynı yolda koşulduğu için tehlike yalnız ARKADAKİ rakip pullardan (ve rakibin elinden) gelir;
  // üç zar 18 haneye kadar uzanır: 1-6 hane gerisi ağır, 7-12 orta, 13-18 hafif.
  function side(h, x) {
    const o = 1 - x, mine = h.pts[x], th = h.pts[o];
    if (!contact(h)) { let v = h.off[x] * W.OFF; for (let p = 0; p < 24; p++) v += mine[p] * (p + 1); return v - h.bar[x] * W.HAND; }
    let v = h.off[x] * W.OFF - h.bar[x] * W.HAND, run = 0, bestRun = 0;
    for (let p = 0; p < 24; p++) {
      v += mine[p] * (p + 1);
      if (mine[p] >= 2) { v += W.PT + (p >= HOME ? W.HOMEPT : 0); run++; if (run > bestRun) bestRun = run; } else run = 0;
    }
    v += bestRun * bestRun * W.RUN * 0.5;
    for (let p = 0; p < 24; p++) {
      if (mine[p] !== 1 || (h.kl && h.kl.sig && p >= HOME)) continue;
      let w = 0;
      for (let r = Math.max(0, p - 18); r < p; r++) if (th[r]) { const d = p - r; w += d <= 6 ? W.NEAR : d <= 12 ? W.MID : W.FAR; }
      if (h.bar[o] > 0 && p <= 17) w += p <= 5 ? W.NEAR : p <= 11 ? W.MID : W.FAR;
      if (w > 0) { const pr = Math.min(0.9, w); v -= pr * ((p + 1) * W.BLOT + W.TEMPO); }
    }
    return v;
  }
  function evaluate(h, P) {
    if (won(h, P)) return 1e6 + winOf(h, P).base * 1e4;
    if (won(h, 1 - P)) return -1e6 - winOf(h, 1 - P).base * 1e4;
    return side(h, P) - side(h, 1 - P);
  }
  // Bir zar takımıyla oynanabilecek bütün kurala uygun turlar, varılan konuma göre teklenmiş.
  function allPlays(h, P, dice, goal) {
    const out = {}, seen = {};
    (function rec(s, rem, g, seq) {
      const L = rem.length && !won(s, P) ? legalFirst(s, P, rem, g) : [];
      if (!L.length) { const k = posKey(s); if (!out[k]) out[k] = { S: s, moves: seq }; return; }
      for (const m of L) {
        const n = after(s, P, m), rest = less(rem, rem.indexOf(m.die)), key = posKey(n) + '|' + rest.join('');
        if (seen[key]) continue;
        seen[key] = 1; rec(n, rest, g - skor(m), seq.concat([m]));
      }
    })(bare(h), dice.slice(), goal == null ? best(h, P, dice) : goal, []);
    return Object.keys(out).map(k => out[k]);
  }
  function planTurn(G, noise, rnd) {
    const P = G.turn, plays = allPlays(G, P, G.dice.rem, G.dice.goal);
    if (!plays.length || !plays[0].moves.length) return [];
    let bestP = plays[0], bv = -Infinity;
    for (const pz of plays) { const v = evaluate(pz.S, P) + rnd() * noise; if (v > bv) { bv = v; bestP = pz; } }
    return bestP.moves.map(m => ({ f: m.from, t: m.to }));
  }
  // İki katlı tur seçimi (üst seviyelerin gücü): en iyi adayların her biri için rakibin 56 ayrı atışının hepsine vereceği en iyi yanıt aranır;
  // beklenen değeri en yüksek aday seçilir. Oyunun gerçek zarına bakılmaz; güç şanstan değil, bir tur ileriyi görmekten gelir.
  function planTurn2(G, rnd, nC) {
    const P = G.turn, plays = allPlays(G, P, G.dice.rem, G.dice.goal);
    if (!plays.length || !plays[0].moves.length) return [];
    for (const pz of plays) pz.v = evaluate(pz.S, P) + rnd() * NOISE;
    plays.sort((a, b) => b.v - a.v);
    const C = plays.slice(0, nC); let bi = 0;
    if (C.length > 1 && C[0].v < 1e5) {
      let bv = -Infinity;
      C.forEach((pz, ci) => {
        let e = 0;
        for (const r of ATIS) { let worst = Infinity; for (const q of allPlays(pz.S, 1 - P, r.d)) { const v = evaluate(q.S, P); if (v < worst) worst = v; } e += worst * r.w; }
        const v = e / 216 * 0.7 + pz.v * 0.3; if (v > bv) { bv = v; bi = ci; }
      });
    }
    return C[bi].moves.map(m => ({ f: m.from, t: m.to }));
  }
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
  const reach = (G, p) => { const s = {}; options(G).forEach(m => { if (m.from === p) s[m.to] = 1; }); return Object.keys(s).map(Number); };
  const canPass = (G, n) => !!G.dice && !G.between && !G.done && n === 0;
  function allHome(G, P) { if (G.bar[P]) return false; for (let p = 0; p < HOME; p++) if (G.pts[P][p]) return false; return true; }
  function bestMove(G, look, rnd) {
    const pl = G.dice && !G.between ? planTurn(G, 0, rnd || Math.random) : [], m = pl[0]; if (!m) return null;
    let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
    return pick;
  }

  Object.assign(Rules, { HOME, ALL, OFF, BAR, HEAD, START, X, LIGS, STAGES, TRAIN, TURLER, UNLOCK, JOKERS, KUM_ADD, MAX_STACK, ATIS, jokerOk, create, valid, seat, over, setup, options, moves, legal, reach, canPass, diceDone, play, bestMove, allHome, result, gamePoints, gameWinner,
    movesFor, moveOn, after, bare, legalFirst, canWin, skor, locked, combo, why, sixPrime, best, hitTargets, threats, pips, contact, evaluate, capLeft, allPlays, planTurn, planTurn2, aiMove, hint, lite, canDouble, need,
    lowest, occ1, girilir, duvar, pattern, janli, won, winOf });
  if (typeof module !== 'undefined') module.exports = Rules; else root.Rules = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
