'use strict';
// HORNASKELLA (KIZLARI KOVALAMA) · kurallar. Arayüzden bağımsızdır: tarayıcıda, benzetimde (tools/sim.js) ve ileride sunucuda aynı dosya çalışır.
// 14 Aralık 2026'da Kaf Yolu'nun (Bräde tabanı) kural dosyasının yerine yazıldı: aynı yönde dönen iki yol ve tur arama düzeni ondan.
// Oyunun prototipi yoktur; kurallar İzlanda'nın geleneksel "Að elta stelpur" oyunundan (Bell 1979, Murray 1952; kamu malı) ve
// kullanıcının 16 Kasım 2026 kararından ("altışar pulla saf kovalamaca, toplama yok, vurulan pul oyundan çıkar, rakibin tüm pullarını
// bitiren kazanır"). Kaynakların açık bıraktığı yerlerde verilen kararlar docs/hornaskella.md, "Kural kararları" bölümündedir.
//
// Oyun:
//  · Her oyuncunun 6 pulu (kızı) vardır, yolunun ilk altı hanesine birer birer dizilir. İKİ OYUNCU DA AYNI YÖNDE döner; başlangıçlar
//    tahtanın karşı kenarlarındadır. Yol bir halkadır: 24. haneden sonra 1. haneye geçilir. Toplama yoktur, pullar dönmeye devam eder.
//  · Yalnız 1'ler, 6'lar ve çiftler oynanır; öteki zarlar ölüdür (ör. 6-3'te yalnız 6, 4-2'de hiçbir şey).
//  · Çift atan iki hamle oynar ve yeniden atar. 6-6 dört kez oynanır (iki ve daha çok pulu varken).
//  · Bir hanede tek pul durur: kendi pulunun üstüne konulmaz. Rakibin pulunun üstüne konmak onu VURUR: vurulan pul oyundan çıkar, geri girmez.
//  · Hornaskella (köşe pulu): son pulu kalan oyuncunun pulu yalnız köşelerde (1, 6, 7, 12, 13, 18, 19, 24) yürür: 1 bir köşe, 6 iki köşe;
//    öteki zarlar onu yürütmez. 6-6'da iki kez oynar (dört köşe). İki rakip pulunun arasında (iki yanı rakip pulu) duran köşe pulu vurulamaz.
//  · Rakibin bütün pullarını vuran oyunu alır: 1 puan; beş ya da altı pulu tahtadayken bitirirse mars, 2 puan.
//  · Oynanabilen her zar oynanır; yalnız biri oynanabiliyorsa büyük olan.
//  · Açılış: iki taraf birer zar atar, BÜYÜK atan başlar ve iki zarı yeniden atar. Sonraki oyunlarda önceki oyunu kazanan başlar.
//
// Konumlar: her oyuncunun yolu kendi gözünden 0'dan 23'e sayılır; 0-5 başlangıç. Bir oyuncunun p hanesi rakibin (p + 12) % 24 hanesidir (X).
// G.pts[P][p]: P'nin p hanesindeki pul (0 ya da 1). G.off[P]: P'nin vurulup oyundan çıkan pulları (arayüz bunları P'nin kenar kutusunda gösterir).
// Bir hamle tek adımdır ({ f, t }): f = 0..23 pulu f'den t'ye götürür; f = -1 zar atar; f = -2 turu kapatır; f = -3 maç içinde sıradaki oyunu başlatır.
// G.bar sözleşme için durur, hep boştur. Zar tohumludur (G.seed, G.rolls). UYARI: tohum istemcide durduğu sürece çevrimiçi maçta
// gelecek zarlar hesaplanabilir; gerçek yayında zarı sunucu atmalıdır.
(function (root) {
  const HOME = 24, ALL = 6, OFF = 24, BAR = 25, HEAD = 0, START = [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1]];   // [hane, pul sayısı]
  const KOSE = [0, 5, 6, 11, 12, 17, 18, 23];   // köşeler (her iki yolda aynı haneler: X köşeyi köşeye götürür)
  const CANLI = [1, 6];                          // çift değilken oynanan zarlar
  const MARS_EN_AZ = 5;                          // kazananın tahtada en az bu kadar pulu varsa mars
  const X = t => (t + 12) % 24;
  // Ligler. Kurallar her ligde aynıdır; ligler yardımla, süreyle, maç uzunluğuyla ve rakibin gücüyle ayrılır.
  // auto: zar kendiliğinden atılır. marks: oynanabilen pullar işaretlenir. tell: "Sıra sende" bildirimi.
  // aids: vurulabilecek pulların ve vurulabilecek rakip pulların gösterilmesi. ghosts: seçilen pulun gidebileceği haneler. hint: ipucu bedeli (inci).
  const LIGS = [null,
    { name: 'Avlu', cap: 0, desc: '3 puanlık maç. Zar kendiliğinden atılır; oynanabilen pullar, tehlikedeki pulların ve vurabileceğin rakip pullar işaretlenir. Süre yok.', auto: true, marks: true, tell: true, aids: true, ghosts: true, vurkac: false, cube: false, pips: false, odds: false, hint: 0 },
    { name: 'Çarşı', cap: 0, desc: '3 puanlık maç. Zarı sen atarsın, işaret yok; tehlike işaretleri sürer. Süre başlar, rakip daha az hata yapar.', auto: false, marks: false, tell: false, aids: true, ghosts: true, vurkac: false, cube: false, pips: false, odds: false, hint: 1 },
    { name: 'Panayır', cap: 0, desc: '5 puanlık maç. Tehlike işaretleri kalkar, süre kısalır, ipucu pahalanır, rakip daha az hata yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: true, vurkac: false, cube: false, pips: false, odds: false, hint: 2 },
    { name: 'Saray', cap: 0, desc: '7 puanlık maç. Seçtiğin pulun gidebileceği haneler gösterilmez, süre daha da kısalır; rakip bir tur ileriyi görür.', auto: false, marks: false, tell: false, aids: false, ghosts: false, vurkac: false, cube: false, pips: false, odds: false, hint: 3 }];
  // Seviyeler. fee: giriş ücreti (akçe). ai: rakibin görünen güç sınıfı. sure: bir turu oynamak için süre (sn), 0 ise süre yok.
  // slip: rakibin "dalgın" oynadığı turların oranı (dalgın turda değerlendirmeye WILD kadar rastgelelik eklenir). Gizli zar ayarı yoktur.
  // derin: verilmişse rakip dalgın olmadığı turlarda en iyi "derin" adayı bir tur ileriye bakarak seçer (planTurn2).
  // Ölçüm: node oyun/tools/sim.js <maç> <seviye> (vekil oyuncunun maç kazanma oranı; hedef 1. seviyede %80+, 12. seviyede %30-45). Sonuçlar docs/hornaskella.md.
  const STAGES = [null,
    { name: 'Çeşme Başı', lig: 1, target: 3, look: 2, fee: 10, ai: 'kolay', sure: 0, slip: 0.95, force: 0.1 }, { name: 'Salıncak', lig: 1, target: 3, look: 2, fee: 25, ai: 'kolay', sure: 0, slip: 0.8, force: 0.18 }, { name: 'Bahçe Kapısı', lig: 1, target: 3, look: 2, fee: 50, ai: 'normal', sure: 0, slip: 0.65, force: 0.22 },
    { name: 'Bakırcılar', lig: 2, target: 3, look: 2, fee: 100, ai: 'normal', sure: 60, slip: 0.55, force: 0.25 }, { name: 'Yemenici', lig: 2, target: 3, look: 2, fee: 200, ai: 'normal', sure: 50, slip: 0.45, force: 0.25 }, { name: 'Kapalı Çarşı', lig: 2, target: 3, look: 2, fee: 400, ai: 'zor', sure: 40, slip: 0.35, force: 0.28 },
    { name: 'Atlıkarınca', lig: 3, target: 5, look: 2, fee: 800, ai: 'zor', sure: 40, slip: 0.27, force: 0.33 }, { name: 'Cambaz İpi', lig: 3, target: 5, look: 2, fee: 1500, ai: 'zor', sure: 35, slip: 0.2, force: 0.35 }, { name: 'Fener Alayı', lig: 3, target: 5, look: 2, fee: 3000, ai: 'zor', sure: 30, slip: 0.13, force: 0.38 },
    { name: 'Has Bahçe', lig: 4, target: 7, look: 2, fee: 6000, ai: 'zor', sure: 30, slip: 0.08, force: 0.38 }, { name: 'Çinili Köşk', lig: 4, target: 7, look: 2, fee: 12000, ai: 'zor', sure: 25, slip: 0.06, force: 0.4, derin: 3 }, { name: 'Altın Kapı', lig: 4, target: 7, look: 2, fee: 25000, ai: 'zor', sure: 20, slip: 0.02, force: 0.45, derin: 4 }];
  const TRAIN = { ai: 'kolay', look: 2, slip: 0.95, force: 0.1 };   // alıştırma rakibi
  // Bitiş türleri: taban puan ve keşişle puan (adlar aile sözleşmesinden). mars: beş ya da altı pulla bitirmek; topla: öteki bitişler.
  const TURLER = { mars: [2, 2], topla: [1, 1] };
  // Değerlendirme: MAN tahtadaki pul, RISK sıradaki atışta vurulma olasılığı (rakip önce oynar), AV rakibin bizden vurulma olasılığı,
  // KOR korunan köşe pulu.
  const NOISE = 2;
  const W = { MAN: 100, RISK: 95, AV: 30, KOR: 25 };
  const UNLOCK = { re: 99, pas: 99, max5: 99, kum: 99, kor: 99 };
  const JOKERS = { re: -7, pas: -8, kum: -9 }, KUM_ADD = 10, MAX_STACK = 1;
  const Rules = { cheat: null, WILD: 400, W: W, CAP: 0, CAPX: 0 };   // cheat (sınama için): [a, b] bir sonraki atışı belirler. WILD: dalgın turda eklenen rastgelelik

  // ---------- Zar ----------
  function rnd32(x) { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function nextDie(G) { return 1 + Math.floor(rnd32(G.seed + (G.rolls++) * 7919) * 6); }

  // ---------- Kurulum ----------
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
      jan: [0, 0], guzel: [0, 0], kesis: [0, 0], zorla: [0, 0], horn: [0, 0], done: false, winner: null,
      target: st ? st.target : 1, look: 2, rule: { auto: L.auto, marks: L.marks, tell: L.tell, manual: false, pass: 0, head: 0, aids: L.aids, ghosts: L.ghosts, vurkac: false, cube: false, pips: false, odds: false,
        max5: false, kor: false, jok: { re: false, pas: false, kum: false } }, slip: A.slip, force: A.force, mc: null, derin: A.derin || 0,
      players: [{ name: ai ? 'Sen' : '1. Oyuncu', type: 'human', score: 0 }, { name: ai ? 'Bekçi Baba' : '2. Oyuncu', type: ai ? 'ai' : 'human', score: 0 }] };
    G.vk = false; G.max5 = false; G.cap0 = 0;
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
  const men = (h, P) => ALL - h.off[P];
  const horn = (h, P) => men(h, P) === 1;   // son pul: köşe pulu (hornaskella)
  const won = (h, P) => h.off[1 - P] === ALL;
  const kose = p => KOSE.indexOf(p) >= 0;
  // p'den ileride k'ncı köşe (p'nin kendisi sayılmaz).
  function koseIleri(p, k) { let q = p; while (k > 0) { q = (q + 1) % 24; if (kose(q)) k--; } return q; }
  const koseAdim = d => (d === 1 ? 1 : d === 6 ? 2 : 0);
  // Köşe pulu korunuyor mu: P'nin köşe pulu p hanesindeyken iki yanında rakip pulu varsa vurulamaz. haric: rakibin yerinden kalkan pulu
  // (rakibin yolundaki hanesi; yerinden kalktığı için komşu sayılmaz).
  function korunur(h, P, p, haric) {
    if (!horn(h, P)) return false;
    const op = h.pts[1 - P], a = X((p + 23) % 24), b = X((p + 1) % 24);
    return op[a] > 0 && a !== haric && op[b] > 0 && b !== haric;
  }
  const lowest = (h, P) => { const a = h.pts[P]; for (let p = 0; p < 24; p++) if (a[p]) return p; return 24; };
  const occ1 = (h, P) => { let n = 0; for (let p = 0; p < 6; p++) if (h.pts[P][p]) n++; return n; };
  function girilir() { return 6; }
  const duvar = () => null, pattern = () => null, janli = () => false, duvarYasak = () => false;
  function winOf(h, P) {
    if (!won(h, P)) return null;
    const g = men(h, P) >= MARS_EN_AZ ? 'mars' : 'topla';
    return { tur: g, base: TURLER[g][0], kesis: false };
  }
  const gameWinner = G => (won(G, 0) ? 0 : won(G, 1) ? 1 : -1);

  // ---------- Hamle üretimi ----------
  // P'nin p'deki pulunun d zarıyla varacağı hane; yürüyemezse -1.
  function hedef(h, P, p, d) {
    if (horn(h, P)) { const k = koseAdim(d); return k ? koseIleri(p, k) : -1; }
    return (p + d) % 24;
  }
  // Tek zarla yapılabilecek hamleler. Kendi pulunun üstüne konulmaz; rakibin pulunu vurur (korunan köşe pulu vurulmaz).
  function movesFor(h, P, d) {
    const out = [], me = h.pts[P], op = h.pts[1 - P];
    for (let p = 0; p < 24; p++) {
      if (!me[p]) continue;
      const t = hedef(h, P, p, d); if (t < 0 || t === p || me[t]) continue;
      const hit = op[X(t)] > 0;
      if (hit && korunur(h, 1 - P, X(t), p)) continue;
      out.push({ from: p, to: t, die: d, hit: hit, n: hit ? 1 : 0, force: false, red: 0 });
    }
    return out;
  }
  const locked = () => false;
  function lite(G) {
    const D = G.dice, d = D ? Object.assign({}, D, { rem: D.rem.slice() }) : null;
    return { pts: [G.pts[0].slice(), G.pts[1].slice()], bar: G.bar.slice(), off: G.off.slice(), turn: G.turn, roller: G.roller, dice: d, cube: { v: 1, own: -1, offer: null }, rule: G.rule, lk: 0, vk: false, tn: G.tn, cap: 0, max5: false, hh: 0, ha: 1, ilk: (G.ilk || [false, false]).slice() };
  }
  const bare = h => ({ pts: [h.pts[0].slice(), h.pts[1].slice()], bar: h.bar.slice(), off: h.off.slice(), tn: h.tn | 0 });
  // Pulu yerinden alıp yerine koyar; vurulan rakip pulunu oyundan çıkarır. Dönen: vurulan pul sayısı.
  function moveOn(h, P, m) {
    h.pts[P][m.from]--; h.pts[P][m.to]++;
    const q = X(m.to), op = h.pts[1 - P];
    if (op[q] > 0) { op[q]--; h.off[1 - P]++; return 1; }
    return 0;
  }
  const after = (h, P, m) => { const k = bare(h); moveOn(k, P, m); return k; };
  const sixPrime = () => false;
  const capLeft = () => Infinity;
  const posKey = h => h.pts[0].join('') + '|' + h.pts[1].join('') + '|' + h.off;
  const less = (rem, i) => rem.slice(0, i).concat(rem.slice(i + 1));
  // Bir hamlenin tur puanı: önce oynanan zar sayısı, sonra büyük zar öne geçer.
  const BIR = 10000, skor = m => BIR + 100 * m.die;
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
  // Öteki hamleler turun en iyi puanına (goal) götürmelidir (oynanabilen bütün zarlar; yalnız biri oynanabiliyorsa büyük olan).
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
      if (!rem.length || won(h, P)) return;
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
  // Oynanamayan pulun ya da hanenin nedeni. Dönen: null (hamle oynanabilir) ya da { c: kod, ... }:
  //   'yok' orada pulu yok · 'uzak' zarlar oraya götürmez (n: adım) · 'ara' toplamı tutuyor ama ara hane uygun değil
  //   'kendi' varacağı hanede kendi pulu var · 'korunur' rakibin köşe pulu iki pulunun arasında, vurulamaz
  //   'kose' köşe pulu yalnız köşelerde yürür, bu zar onu yürütmez · 'zorunlu' öteki zarı oynanamaz bırakır · 'buyuk' büyük zar oynanmalı
  function why(G, from, to) {
    const D = G.dice; if (!D || !D.rem.length || G.between || G.done) return null;
    const P = G.turn, h = bare(G), me = h.pts[P], rem = D.rem.filter((d, i, a) => a.indexOf(d) === i), ok = options(G);
    if (from === BAR || !(from >= 0 && from < 24) || !me[from]) return { c: 'yok' };
    if (to == null ? ok.some(m => m.from === from) : (ok.some(m => m.from === from && m.to === to) || !!combo(G, from)[to])) return null;
    const hr = horn(h, P);
    let ds = rem;
    if (to != null) {
      const at = {}; for (const d of rem) { const t = hedef(h, P, from, d); if (t >= 0) at[t] = d; }
      if (at[to] == null) {
        if (hr) return { c: 'kose' };
        const n = (to - from + 24) % 24, sums = {}; for (let i = 0; i < D.rem.length; i++) { let t = D.rem[i]; for (let j = i + 1; j < D.rem.length; j++) { t += D.rem[j]; sums[t] = 1; } }
        return { c: sums[n] ? 'ara' : 'uzak', n: n };
      }
      ds = [at[to]];
    }
    const list = [];
    for (const d of ds) {
      const t = hedef(h, P, from, d); let c = null;
      if (movesFor(h, P, d).some(m => m.from === from && (to == null || m.to === to))) c = null;
      else if (t < 0) c = 'kose';
      else if (me[t]) c = 'kendi';
      else c = 'korunur';
      if (!c) return best(h, P, D.rem) < 2 * BIR && D.kind === 'n' && D.rem.length > 1 ? { c: 'buyuk', d: Math.max.apply(null, D.rem) } : { c: 'zorunlu', d: d };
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

  // ---------- Vuruş olasılıkları ----------
  // 36 atışın her biri için oynanacak zar dizisi (köşe pulunun 6-6'sı ayrıdır).
  const ATIS36 = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) ATIS36.push([a, b]);
  function zarlar(a, b, hornMu) {
    if (a === b) return a === 6 && !hornMu ? [6, 6, 6, 6] : [a, a];
    return [a, b].filter(d => CANLI.indexOf(d) >= 0);
  }
  // Tek pulun bir atışla varabileceği haneler (ara durakların doluluğuna bakılmaz; değerlendirme için hızlı yaklaşım).
  function varis(p, ds, hornMu) {
    const s = {};
    const step = (q, d) => (hornMu ? (koseAdim(d) ? koseIleri(q, koseAdim(d)) : -1) : (q + d) % 24);
    if (ds.length === 2 && ds[0] !== ds[1]) {
      const a = step(p, ds[0]), b = step(p, ds[1]);
      if (a >= 0) { s[a] = 1; const c = step(a, ds[1]); if (c >= 0) s[c] = 1; }
      if (b >= 0) { s[b] = 1; const c = step(b, ds[0]); if (c >= 0) s[c] = 1; }
    } else { let q = p; for (const d of ds) { q = step(q, d); if (q < 0) break; s[q] = 1; } }
    return s;
  }
  // P'nin pullarının sıradaki rakip atışında vurulma olasılıkları toplamı (beklenen kayıp). Dönen: { top, her: { hane: olasılık } }.
  function tehlike(h, P) {
    const O = 1 - P, me = h.pts[P], op = h.pts[O], oh = horn(h, O), her = {}; let top = 0;
    const hedefler = []; for (let p = 0; p < 24; p++) if (me[p] && !korunur(h, P, p, -1)) hedefler.push(p);
    if (!hedefler.length) return { top: 0, her: her };
    const atici = []; for (let q = 0; q < 24; q++) if (op[q]) atici.push(q);
    const say = {};
    for (const r of ATIS36) {
      const ds = zarlar(r[0], r[1], oh); if (!ds.length) continue;
      const vur = {};
      for (const q of atici) { const v = varis(q, ds, oh); for (const t in v) vur[X(+t)] = 1; }   // rakibin hanesi → P'nin hanesi
      for (const p of hedefler) if (vur[p]) say[p] = (say[p] || 0) + 1;
    }
    for (const p in say) { her[p] = say[p] / 36; top += her[p]; }
    return { top: top, her: her };
  }
  // Arayüzün yardımları: sıradaki oyuncunun tehlikedeki pulları (kendi yolunda) ve bu turda vurabileceği rakip pulları (rakibin yolunda).
  const threats = (G, P) => { const t = tehlike(G, P).her; return Object.keys(t).filter(p => t[p] >= 0.25).map(Number); };
  function hitTargets(G) {
    if (!G.dice || G.between || G.done) return [];
    const s = {}; options(G).forEach(m => { if (m.hit) s[X(m.to)] = 1; });   // rakibin kendi yolundaki hanesi
    return Object.keys(s).map(Number);
  }

  // ---------- Oyunun ilerlemesi ----------
  function roll(G) {
    let a, b;
    if (Rules.cheat) { a = Rules.cheat[0]; b = Rules.cheat[1]; Rules.cheat = null; G.rolls += 2; }
    else { a = nextDie(G); b = nextDie(G); }
    G.turn = G.roller; G.open = null; G.plan = null; G.th = 0; G.lk = 0; G.headOut = 0; G.ilk[G.roller] = false;
    // Ailenin zar biçimi. Çiftte aynı sayı n kez oynanır (n: 2 ya da 6-6'da 4); tek = 1 arayüze tek basamak çizdirir.
    // Çift değilse yalnız 1 ve 6 oynanır; olu: oynanmayan zarlar. goal: turun en iyi puanından kalan (legalFirst).
    if (a === b) { const r = zarlar(a, b, horn(G, G.roller)); G.dice = { kind: 'd', start: a, v: a, cnt: r.length, n: r.length, tek: 1, rem: r, tekrar: true }; G.cift[G.roller]++; }
    else { const hi = Math.max(a, b), lo = Math.min(a, b), r = zarlar(hi, lo, false); G.dice = { kind: 'n', a: hi, b: lo, rem: r, olu: [hi, lo].filter(d => r.indexOf(d) < 0) }; }
    G.dice.goal = best(G, G.roller, G.dice.rem);
  }
  // Tur biter. Çift atan oyuncu yeniden atar (sıra onda kalır).
  function endTurn(G) {
    const D = G.dice;
    G.mv[G.roller]++; G.tn++;
    G.lastDice = D.kind === 'n' ? [D.a, D.b, G.roller] : [D.start, D.start, G.roller];
    if (!D.tekrar) G.roller = 1 - G.roller;
    G.turn = G.roller; G.dice = null; G.plan = null; G.lk = 0;
  }
  const gamePoints = (G, w) => { const r = winOf(G, w); return r ? r.base : 1; };
  function finish(G, w, r, info) {
    const pts = r.base, mars = r.tur === 'mars';
    G.players[w].score += pts; G.won[w]++;
    if (mars) { G.mars[w]++; info.tm = true; }
    info.win = w; info.pts = pts; info.base = pts; info.cube = 1; info.tur = r.tur; info.kesis = r.kesis; G.plan = null;
    const end = { w: w, pts: pts, base: pts, cube: 1, tm: !!info.tm, cap: false, tur: r.tur, kesis: r.kesis, kalan: [men(G, 0), men(G, 1)], yol: [0, 0] };
    if (G.players[w].score >= G.target) { G.done = true; G.winner = w; G.end = end; G.endPts = pts; }
    else { G.between = end; G.turn = w; }
  }
  function closeTurn(G, P, info) { info.left = G.dice.rem.length; info.tekrar = !!G.dice.tekrar; endTurn(G); info.pass = 'turn'; }
  function play(G, m) {
    const P = G.turn, info = { seat: P, f: m.f, t: m.t };
    if (m.f === -3) { if (!G.between) return null; setup(G, G.between.w); info.next = true; }
    else if (m.f === -1) { if (G.dice || G.between || G.done) return null; roll(G); info.roll = true; info.dbl = G.dice.kind === 'd'; }
    else if (m.f === -2) { if (!G.dice || G.between || G.done) return null; closeTurn(G, P, info); }
    else if (m.f < 0) return null;
    else {
      let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
      if (!pick) return null;
      const D = G.dice, hornOnce = horn(G, 1 - P);
      const n = moveOn(G, P, pick);
      info.hit = n > 0; info.hitN = n; info.force = false; info.die = pick.die;
      if (n) { G.kirma[P]++; if (!hornOnce && horn(G, 1 - P)) { G.horn[1 - P]++; info.horn = 1 - P; } }   // rakibin son pulu kaldı: köşe pulu doğdu
      D.rem.splice(D.rem.indexOf(pick.die), 1); if (D.kind === 'd') D.cnt = D.rem.length;
      D.goal -= skor(pick);
      const r = winOf(G, P);
      if (r) { G.mv[G.roller]++; finish(G, P, r, info); }
    }
    G.ply++; G.last = { f: m.f, t: m.t };
    return info;
  }
  const result = G => ({ winner: G.done ? G.winner : null, why: 'hedef' });

  // ---------- Rakip ----------
  const pips = (h, P) => men(h, P);   // arayüz sözleşmesi: bu oyunda "yol" yerine tahtadaki pul sayısı
  const contact = () => true;
  // Konumun P için değeri (P az önce oynadı, sıra rakipte): pul farkı, P'nin vurulma tehlikesi, rakibin P'den vurulma olasılığı.
  function evaluate(h, P) {
    if (won(h, P)) return 1e6 + winOf(h, P).base * 1e4;
    if (won(h, 1 - P)) return -1e6 - winOf(h, 1 - P).base * 1e4;
    const O = 1 - P;
    let v = (men(h, P) - men(h, O)) * W.MAN;
    v -= tehlike(h, P).top * W.RISK;
    v += tehlike(h, O).top * W.AV;
    if (horn(h, P)) { for (let p = 0; p < 24; p++) if (h.pts[P][p] && korunur(h, P, p, -1)) v += W.KOR; }
    return v;
  }
  function allPlays(h, P, dice, goal) {
    const out = {}, seen = {};
    (function rec(s, rem, g, seq) {
      const L = rem.length && !won(s, P) ? legalFirst(s, P, rem, g) : [];
      if (!L.length) { const k = posKey(s); if (!out[k]) out[k] = { S: s, moves: seq, zor: false }; return; }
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
  // İki katlı tur seçimi (üst seviyeler): en iyi adayların her biri için rakibin 21 ayrı atışının hepsine vereceği en iyi yanıt aranır.
  // Zar çekilmez: oyunun gerçek zarına bakılmaz. Güç şanstan değil, bir tur ileriyi görmekten gelir.
  const ATIS = []; for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) ATIS.push({ a: a, b: b, w: a === b ? 1 : 2 });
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
        for (const r of ATIS) {
          const ds = zarlar(r.a, r.b, horn(pz.S, 1 - P)); let worst;
          if (!ds.length) worst = evaluate(pz.S, P);
          else { worst = Infinity; for (const q of allPlays(pz.S, 1 - P, ds)) { const v = -evaluate(q.S, 1 - P); if (v < worst) worst = v; } if (worst === Infinity) worst = evaluate(pz.S, P); }
          e += worst * r.w;
        }
        const v = e / 36 * 0.7 + pz.v * 0.3; if (v > bv) { bv = v; bi = ci; }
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
  const allHome = () => false;
  function bestMove(G, look, rnd) {
    const pl = G.dice && !G.between ? planTurn(G, 0, rnd || Math.random) : [], m = pl[0]; if (!m) return null;
    let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
    return pick;
  }

  Object.assign(Rules, { HOME, ALL, OFF, BAR, HEAD, START, X, LIGS, STAGES, TRAIN, TURLER, UNLOCK, JOKERS, KUM_ADD, MAX_STACK, jokerOk, create, valid, seat, over, setup, options, moves, legal, reach, canPass, diceDone, play, bestMove, allHome, result, gamePoints, gameWinner,
    movesFor, moveOn, after, bare, legalFirst, canWin, skor, locked, combo, why, sixPrime, best, hitTargets, threats, pips, contact, evaluate, capLeft, allPlays, planTurn, planTurn2, aiMove, hint, lite, canDouble, need,
    lowest, occ1, girilir, duvar, duvarYasak, pattern, janli, won, winOf, KOSE, CANLI, MARS_EN_AZ, men, horn, korunur, koseIleri, hedef, tehlike, zarlar });
  if (typeof module !== 'undefined') module.exports = Rules; else root.Rules = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
