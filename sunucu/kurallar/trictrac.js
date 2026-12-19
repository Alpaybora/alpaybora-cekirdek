'use strict';
// TRICTRAC · kurallar. Arayüzden bağımsızdır: tarayıcıda, benzetimde (tools/sim.js) ve ileride sunucuda aynı dosya çalışır.
// Bütün denge sayıları dosyanın başında durur.
//
// Oyun (Fransız "Le Grand Trictrac"; 17. yüzyıldan beri yazılı, kamu malı. Kaynak: David Levy'nin kural derlemesi ve bkgm.com özeti;
// Soumille 1738/1766 geleneği). Yarış değil, puan oyunudur: pullar yürür ama oyunu dizilimler ve "sanal" vuruşlar kazandırır.
//  · Her oyuncunun 15 pulu vardır; hepsi kendi yığınında (talon; kendi 1. hanesi) başlar. Yığınlar tahtanın aynı ucunda karşı karşıyadır.
//  · Oyuncu önce kendi tarafındaki 12 haneyi yürür (1-6 küçük jan, 7-12 büyük jan; 12. hane dinlenme köşesi, "coin de repos"), sonra
//    rakibin tarafına geçip rakibin 12. hanesinden 1. hanesine iner (rakibin küçük janı bizim "dönüş janı"mızdır) ve oradan çıkar.
//  · İki zar atılır; her zar ayrı bir hamledir, aynı pul iki zarı da oynayabilir. Çift gelince o sayı İKİ kez oynanır (dört değil).
//  · Kırma yoktur: rakibin tek pulu bile dursa o haneye girilmez. Tek duran rakip pula zarla ulaşabiliyorsan onu "vurmuş" sayılırsın:
//    pul yerinde kalır, sen puan alırsın (sanal vuruş).
//  · Köşe kuralları: kendi köşene tek pul konmaz, köşe bir atışta iki pulla birden alınır; köşede tam iki pul varsa biri tek başına
//    çıkamaz. Rakibin köşesine hiç girilmez. Zarlar iki pulunu rakibin BOŞ köşesine götürüyorsa ve kendi köşen boşsa, o iki pulla kendi
//    köşeni alırsın ("kuvvetle", par puissance); köşeyi doğrudan alabiliyorsan kuvvetle alamazsın.
//  · Dolu jan (plein): bir tablanın altı hanesinin her birinde en az iki pul. Doldurabiliyorsan doldurmak, doluyken koruyabiliyorsan
//    korumak zorunludur (iki zarı da oynama zorunluluğu bunun önündedir).
//  · Dönüş yasası: rakip bir tablasını hâlâ doldurabiliyorsa (o tablada ve gerisinde en az 12 pulu var, tablada bizim pulumuz yok)
//    o tablanın hanelerinde durulmaz; boş haneye basıp aynı turda geçilebilir.
//  · Oynanabilen her zar oynanır; ikisi birden oynanamıyorsa olabildiğince çok zar, yalnız biri oynanabiliyorsa büyük olan oynanır.
//  · Çıkış: on beş pulun hepsi dönüş janına girince pullar çıkarılır; zar büyük gelirse yalnız en gerideki pul çıkar.
//
// PUAN (zar atılınca, pul oynanmadan önce kendiliğinden işlenir; "okul" cezası yoktur):
//  · Vuruş (battre): tek duran rakip pula bir zarla, öteki zarla ya da ikisinin toplamıyla ulaşmak; her yol ayrı sayılır (çiftte en çok
//    iki yol). Pul büyük jan tablalarından birindeyse yol başına 2 (çiftte 4), küçük jan tablalarından birindeyse 4 (çiftte 6).
//  · Boşa vuruş (battre à faux): pula yalnız toplamla ulaşılıyor ve iki ara durak da rakibin kapısıysa (iki ya da daha çok pul)
//    vuruşun değerini RAKİP alır.
//  · Köşe vuruşu: köşen sende, rakibinki boşken zarlar iki pulunu rakibin köşesine götürüyorsa 4 (çiftte 6).
//  · Doldurma: zar bir tablayı dolduruyorsa yol başına 4 (çiftte 6). Koruma: dolu tablan atıştan sonra da dolu kalabiliyorsa 4 (çiftte 6).
//  · Oynanamayan zar (jan qui ne peut): oynayamadığın her zar için rakip 2 alır.
//  · Çıkış: bütün pullarını ilk çıkaran 4 (son atış çiftse 6) alır; pullar yığına döner, çıkan oyuncu başlar.
//  · Açılış jan'ları (Orta ligden itibaren): üç atış janı (ilk üç atışta 2-7. hanelere birer pul; 4), iki tabla janı (yığından yalnız iki
//    pul çıkmışken zar birini kendi köşene, ötekini rakibin köşesine götürüyorsa 4/6; rakibin köşesi doluysa puanı rakip alır),
//    mezeas janı (köşen yalnız iki pulla alınmışken as gelirse 4, çift as 6; rakibin köşesi doluysa puanı rakip alır).
//  · Karşılaşma janı (Zor ligden itibaren; eski jan): dizilimden sonraki ilk iki atış aynı gelirse ikinci atan 4 (çiftte 6) alır.
//  · 12 puan bir "delik" (trou) eder. Deliği, rakip araya hiç puan sokmadan ilk 12 puanınla kazanırsan MARS (bredouille) olur ve iki
//    delik sayılır. Delik kazanılınca rakibin puanı silinir, kazananın fazlası kalır.
//  · Deliği kendi atışınla kazanırsan seçersin: KAL (tenir; oyun olduğu gibi sürer) ya da KALK (s'en aller; pullar yığına döner,
//    iki tarafın puanı silinir, ilk zarı sen atarsın). Kalkınca o atışın rakibe yazacağı puanlar da silinir.
//  · Maç, lige göre belirlenen delik sayısına ilk ulaşanın olur (geleneksel parti 12 deliktir: Usta lig).
// Uygulanmayan eski kurallar: "okul" (puanını saymayı unutana ceza), margot la fendue, sefalet yığını (pile de misère).
//
// Konumlar: her oyuncunun yolu kendi gözünden 0'dan 23'e sayılır; 0 yığın, 11 kendi köşesi, 12 rakibin köşesi, 18-23 dönüş janı.
// Yollar ters yönlüdür: bir oyuncunun p hanesi, rakibin 23 - p hanesidir.
// G.pts[P][p]: P oyuncusunun kendi yolundaki p hanesinde duran pul sayısı. G.off: çıkan pullar. G.pp: deliğe doğru puanlar (0-11).
// G.bred[P]: P bu deliği mars kazanabilir mi. G.players[P].score: kazanılan delik. G.target: maçın biteceği delik sayısı.
// G.dice: { v: atılan iki zar (büyükten küçüğe), rem: henüz oynanmamış zarlar, dbl: çift mi }. G.z0: zar atıldığı andaki konum;
// G.seq: bu turda oynanan adımlar. Kurala uygun turlar G.z0'dan hesaplanır, sıradaki adımlar G.seq ile süzülür.
// G.ev: son atışın puan dökümü { p: atan, v: zarlar, me: atanın kazandıkları, op: rakibin kazandıkları } (her biri { k, n, w, at, tb }).
// G.ask: atan oyuncu deliği kendi atışıyla kazandı, kal/kalk kararı bekleniyor ({ by, op: rakibe yazılacak puan }).
// Bir hamle tek adımdır ({ f, t }), sıradaki oyuncunun kendi yoluyla yazılır: f = 0..23 pulu f hanesinden t hanesine götürür (t = 24: çıkış);
// f = -1 zar atar; f = -2 turu kapatır; f = -7 kalır; f = -8 kalkar.
// Zar tohumludur (G.seed, G.rolls): aynı durum aynı zarı verir, böylece kural dosyası sunucuda hamleyi doğrulayabilir.
// UYARI: tohum istemcide durduğu sürece çevrimiçi maçta gelecek zarlar hesaplanabilir; gerçek yayında zarı sunucu atmalıdır.
(function (root) {
  const ALL = 15, OFF = 24, COIN = 11, XCOIN = 12, TROU = 12;
  const TBR = [[0, 5], [6, 11], [18, 23]], TBK = ['k', 'b', 'd'];   // küçük jan, büyük jan, dönüş janı
  // Ligler. Her lig yeni bir şey ekler: Orta açılış jan'ları, süre ve elle zar; Zor karşılaşma janı; Usta tam parti (12 delik).
  // auto: zar kendiliğinden atılır. marks: oynanabilen pullar işaretlenir. tell: "Sıra sende" bildirimi. ghosts: seçilen pulun gidebileceği haneler.
  // rare: açılış jan'ları. old: karşılaşma janı. why: puan dökümü açıklamalı yazılır. hint: ipucu bedeli (inci). target: maçın biteceği delik.
  const LIGS = [null,
    { name: 'Basit', desc: '4 delikli maç. Yalnız temel puanlar: vuruş, köşe vuruşu, dolu jan, oynanamayan zar, çıkış. Zar kendiliğinden atılır, oynanabilen pullar işaretlenir, her puanın nedeni yazar. Süre yok.', auto: true, marks: true, tell: true, ghosts: true, rare: false, old: false, why: true, target: 4, hint: 1 },
    { name: 'Orta', desc: '6 delikli maç. Açılış jan\'ları gelir: üç atış janı, iki tabla janı, mezeas janı. Zarı sen atarsın, pullar işaretlenmez, süre başlar.', auto: false, marks: false, tell: false, ghosts: true, rare: true, old: false, why: true, target: 6, hint: 1 },
    { name: 'Zor', desc: '8 delikli maç. Eski bir jan gelir: karşılaşma janı. Puan dökümü kısalır, süre kısalır, ipucu pahalanır, rakip daha az hata yapar.', auto: false, marks: false, tell: false, ghosts: true, rare: true, old: true, why: false, target: 8, hint: 2 },
    { name: 'Usta', desc: '12 delikli tam parti: geleneksel Trictrac. Gidilecek haneler gösterilmez, süre daha da kısalır, rakip en az hatayı yapar.', auto: false, marks: false, tell: false, ghosts: false, rare: true, old: true, why: false, target: 12, hint: 3 }];
  // Seviye adları Trictrac'ın kendi sözlüğündendir (çift zar adları ve jan'lar). fee: giriş ücreti (akçe). ai: rakibin görünen güç sınıfı.
  // sure: bir turu oynamak için süre (sn), 0 ise süre yok. slip: rakibin "dalgın" oynadığı turların oranı; dalgın turda kurala uygun
  // turlardan rastgele biri oynanır ve kal/kalk kararı yazı turayla verilir.
  // ÖLÇÜM: dosyanın sonundaki not (tools/sim.js).
  const STAGES = [null,
    { name: 'Talon', lig: 1, fee: 10, ai: 'kolay', sure: 0, slip: 0.9 }, { name: 'Bezet', lig: 1, fee: 25, ai: 'kolay', sure: 0, slip: 0.7 }, { name: 'Ternes', lig: 1, fee: 50, ai: 'normal', sure: 0, slip: 0.55 },
    { name: 'Carmes', lig: 2, fee: 100, ai: 'normal', sure: 60, slip: 0.45 }, { name: 'Quines', lig: 2, fee: 200, ai: 'normal', sure: 50, slip: 0.38 }, { name: 'Sonnez', lig: 2, fee: 400, ai: 'zor', sure: 45, slip: 0.3 },
    { name: 'Petit Jan', lig: 3, fee: 800, ai: 'zor', sure: 45, slip: 0.24 }, { name: 'Grand Jan', lig: 3, fee: 1500, ai: 'zor', sure: 40, slip: 0.18 }, { name: 'Jan de Retour', lig: 3, fee: 3000, ai: 'zor', sure: 40, slip: 0.13 },
    { name: 'Mézéas', lig: 4, fee: 6000, ai: 'zor', sure: 40, slip: 0.1 }, { name: 'Bredouille', lig: 4, fee: 12000, ai: 'zor', sure: 35, slip: 0.06 }, { name: 'Grande Bredouille', lig: 4, fee: 25000, ai: 'zor', sure: 30, slip: 0.03 }];
  const TRAIN = { ai: 'kolay', slip: 0.9 };   // alıştırma rakibi
  // Değerlendirme ağırlıkları. ME: kendi gelecek atışımdan beklenen net puan. OP: rakibin gelecek atışından beklenen net puan.
  // CASE: büyük jandaki her kapı. HALF: büyük jandaki tek pul. COIN: köşeyi tutmak. PJ: küçük jandaki her kapı. PILE: bir hanede üçten çok
  // pul. EARLY: büyük jan kurulmadan köşeyi aşan pul. TEMPO: dolu (ya da dolmak üzere) büyük janı bozmadan oynanabilecek yol.
  // RET: dönüş janındaki her kapı. RUN: köşeyi aşan pulların ilerlemesi (hane başına). STAY: kal/kalk kararında konumun ağırlığı.
  const NOISE = 0.2, W = { ME: 0.6, OP: 1, CASE: 3.5, HALF: 1.5, COIN: 1.5, PJ: 0.3, PILE: 0.8, EARLY: 1, TEMPO: 0.25, RET: 1, RUN: 0.03, STAY: 1.5 };
  const Rules = { cheat: null, WILD: 8, W: W, TOP: 16 };   // cheat (sınama için): [a, b] bir sonraki atışı belirler. WILD: dalgın tur işareti. TOP: tam değerlendirilen aday sayısı

  // ---------- Zar ----------
  function rnd32(x) { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function nextDie(G) { return 1 + Math.floor(rnd32(G.seed + (G.rolls++) * 7919) * 6); }

  // ---------- Kurulum ----------
  // Her dizilimde (maçın başı, kalkış, çıkış) pullar yığına döner. Maçın başında (starter verilmez) iki taraf birer zar atar, büyük atan
  // başlar; kalkıştan ve çıkıştan sonra kalkan ya da çıkan oyuncu (starter) başlar. Puanlara ve deliklere dokunmaz.
  function setup(G, starter) {
    G.pts = [new Array(24).fill(0), new Array(24).fill(0)]; G.off = [0, 0];
    G.pts[0][0] = ALL; G.pts[1][0] = ALL;
    G.dice = null; G.lastDice = null; G.z0 = null; G.seq = []; G.plan = null; G.ask = null; G.tn = 0; G.rc = [0, 0]; G.first = null; G.game++;
    if (starter == null) { let x, y; do { x = nextDie(G); y = nextDie(G); } while (x === y); G.open = [x, y]; G.roller = x > y ? 0 : 1; }
    else { G.open = null; G.roller = starter; }
    G.turn = G.roller;
  }
  // o: { mode: 'ai' | 'local', k: seviye (0 = alıştırma), stage: seviye kaydı ya da null, rnd: rastgele sayı üreteci }
  function create(o) {
    const st = o.stage, L = LIGS[st ? st.lig : 1], A = st || TRAIN, ai = o.mode === 'ai', rnd = o.rnd || Math.random;
    const G = { seed: Math.floor(rnd() * 4294967296) >>> 0, rolls: 0, game: 0, ply: 0, last: null, done: false, winner: null,
      pp: [0, 0], bred: [false, false], ev: null,
      // Sayaçlar (istatistik ve rozetler): mars: marslı delik, trou: kazanılan delik olayı, kalk: kalkış, cikis: çıkış, vur: vuruş puanı,
      // jan: dolu jan puanı (doldurma ve koruma), dolu: doldurulan jan, yanlis: boşa vuruşla rakibe verilen puan, kose: köşe vuruşu, cift: çift zar
      mars: [0, 0], trou: [0, 0], kalk: [0, 0], cikis: [0, 0], vur: [0, 0], jan: [0, 0], dolu: [0, 0], yanlis: [0, 0], kose: [0, 0], cift: [0, 0], atis: [0, 0],
      target: st ? L.target : 1, bar: [0, 0], won: [0, 0], jk: [{}, {}],   // ailenin ortak arayüzü okur: Trictrac'ta kırık pul, maç içi oyun sayımı ve joker yoktur, hep boş kalır
      rule: { auto: L.auto, marks: L.marks, tell: L.tell, ghosts: L.ghosts, rare: !!st && L.rare, old: !!st && L.old, why: !st || L.why, jok: {} }, slip: A.slip,
      players: [{ name: ai ? 'Sen' : '1. Oyuncu', type: 'human', score: 0 }, { name: ai ? 'Yapay zeka' : '2. Oyuncu', type: ai ? 'ai' : 'human', score: 0 }] };
    setup(G, null);
    return G;
  }
  const isArr = (a, n) => Array.isArray(a) && a.length === n;
  const valid = G => !!G && Array.isArray(G.pts) && isArr(G.pts[0], 24) && isArr(G.pts[1], 24) && isArr(G.off, 2) && isArr(G.pp, 2) && isArr(G.bred, 2) && !!G.rule
    && (G.turn === 0 || G.turn === 1) && (G.roller === 0 || G.roller === 1) && typeof G.seed === 'number' && isArr(G.rc, 2) && Array.isArray(G.seq)
    && (!G.dice || (isArr(G.dice.v, 2) && Array.isArray(G.dice.rem) && !!G.z0 && isArr(G.z0.pts, 2))) && (!G.lastDice || Array.isArray(G.lastDice.v));
  const seat = G => G.turn;
  const over = G => !!G.done;

  // ---------- Konum yardımcıları ----------
  function lowest(me) { for (let p = 0; p < 24; p++) if (me[p]) return p; return 24; }
  // Üç tablanın (küçük jan, büyük jan, dönüş janı) dolması için eksik pul sayıları.
  function needs(me) { const o = [0, 0, 0]; for (let i = 0; i < 3; i++) for (let q = TBR[i][0]; q <= TBR[i][1]; q++) if (me[q] < 2) o[i] += 2 - me[q]; return o; }
  function fullMask(me, cand) {
    let k = 0;
    for (let i = 0; i < 3; i++) if (cand & (1 << i)) { let ok = true; for (let q = TBR[i][0]; q <= TBR[i][1]; q++) if (me[q] < 2) { ok = false; break; } if (ok) k |= 1 << i; }
    return k;
  }
  const bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
  // Rakip (Q) bir tablasını hâlâ doldurabilir mi: o tablada ve gerisinde en az 12 pulu var ve tablada karşı tarafın pulu yok.
  // tb: 'b' rakibin büyük janı (karşı tarafın 12-17. haneleri), 'k' rakibin küçük janı (karşı tarafın 18-23. haneleri).
  function canFill(h, Q, tb) {
    const a = h.pts[Q], x = h.pts[1 - Q], end = tb === 'b' ? 11 : 5; let n = 0;
    for (let q = 0; q <= end; q++) n += a[q];
    if (n < 12) return false;
    for (let p = tb === 'b' ? 12 : 18, e = p + 6; p < e; p++) if (x[p]) return false;
    return true;
  }
  // Tur başı bağlamı: durulamayan tablalar ve köşeyi kuvvetle alma hakkı. a büyük zar, b küçük zar.
  function ctxOf(h, P, a, b) {
    const me = h.pts[P], op = h.pts[1 - P];
    const direct = a === b ? me[COIN - a] >= 2 : me[COIN - a] > 0 && me[COIN - b] > 0;
    const src = a === b ? me[XCOIN - a] >= 2 : me[XCOIN - a] > 0 && me[XCOIN - b] > 0;
    return { fGJ: canFill(h, 1 - P, 'b'), fPJ: canFill(h, 1 - P, 'k'), pp: me[COIN] === 0 && op[COIN] === 0 && !direct && src, direct: direct };
  }
  // Tek zarla atılabilecek adımlar (tur sonu koşullarına bakmaz). Rakibin pulu olan haneye girilmez. Rakibin köşesine (12) girilmez;
  // kuvvetle alma hakkı varsa o adım kendi köşene (11) iner. Çıkış: bütün pullar dönüş janındaysa; zar büyükse yalnız en gerideki pul.
  function stepsFor(s, P, d, cx) {
    const out = [], me = s.pts[P], op = s.pts[1 - P], low = lowest(me), canOff = low >= 18;
    for (let p = low; p < 24; p++) {
      if (!me[p]) continue;
      const t = p + d;
      if (t <= 23) {
        if (t === XCOIN) { if (cx.pp) out.push({ from: p, to: COIN, die: d, pp: true }); continue; }
        if (op[23 - t] > 0) continue;
        out.push({ from: p, to: t, die: d, pp: false });
      } else if (canOff && (t === 24 || low === p)) out.push({ from: p, to: OFF, die: d, pp: false });
    }
    return out;
  }
  function doStep(s, P, m) { s.pts[P][m.from]--; if (m.to === OFF) s.off[P]++; else s.pts[P][m.to]++; }
  function undoStep(s, P, m) { if (m.to === OFF) s.off[P]--; else s.pts[P][m.to]--; s.pts[P][m.from]++; }
  const bare = h => ({ pts: [h.pts[0].slice(), h.pts[1].slice()], off: h.off.slice() });

  // ---------- Kurala uygun turlar ----------
  // Bir zar takımıyla (a ≥ b) oynanabilecek bütün turlar. Tur sonu koşulları: kendi köşende tek pul kalmaz; durulamayan tabloda pul
  // kalmaz; kuvvetle alma iki adımı birden ister. Sonra yükümlülükler: olabildiğince çok zar; yalnız biri oynanabiliyorsa büyük olan;
  // kalanlar içinde dolu janı olan turlar (doldurma ve koruma zorunluluğu).
  // Dönen: { cx, n0: tur başındaki eksikler, max: oynanabilen zar sayısı, pre: en çok zarı oynayan turlar (dolu jan süzgecinden önce;
  // puan sayımı bunlara bakar), seqs: kurala uygun turlar, outAll: tur son pulu çıkarıyor mu }. Tur: { steps, mask: dolu tablalar, out }.
  const memo = new Map();
  function enumPlays(h, P, a, b) {
    const key = P + ':' + a + b + ':' + h.pts[0].join('.') + '|' + h.pts[1].join('.') + '|' + h.off;
    let r = memo.get(key); if (r) return r;
    const s = bare(h), me = s.pts[P], cx = ctxOf(s, P, a, b), n0 = needs(me), all = [];
    let cand = 0; for (let i = 0; i < 3; i++) if (n0[i] <= 2) cand |= 1 << i;
    const ok = npp => {
      if (npp === 1 || me[COIN] === 1) return false;
      if (cx.fGJ) for (let p = 13; p < 18; p++) if (me[p]) return false;
      if (cx.fPJ) for (let p = 18; p < 24; p++) if (me[p]) return false;
      return true;
    };
    const rec = (steps, npp) => { if (ok(npp)) all.push({ steps: steps, mask: cand ? fullMask(me, cand) : 0, out: s.off[P] === ALL }); };
    for (const od of (a === b ? [[a, a]] : [[a, b], [b, a]])) {
      for (const m1 of stepsFor(s, P, od[0], cx)) {
        doStep(s, P, m1); rec([m1], m1.pp ? 1 : 0);
        if (s.off[P] !== ALL) for (const m2 of stepsFor(s, P, od[1], cx)) { doStep(s, P, m2); rec([m1, m2], (m1.pp ? 1 : 0) + (m2.pp ? 1 : 0)); undoStep(s, P, m2); }
        undoStep(s, P, m1);
      }
    }
    let max = 0; for (const q of all) if (q.steps.length > max) max = q.steps.length;
    let pre = max ? all.filter(q => q.steps.length === max) : [{ steps: [], mask: cand ? fullMask(me, cand) : 0, out: false }];
    if (max === 1 && a !== b && pre.some(q => q.steps[0].die === a)) pre = pre.filter(q => q.steps[0].die === a);
    let mx = 0; for (const q of pre) { const n = bits(q.mask); if (n > mx) mx = n; }
    r = { cx: cx, n0: n0, max: max, pre: pre, seqs: mx ? pre.filter(q => bits(q.mask) === mx) : pre, outAll: max > 0 && pre.every(q => q.out) };
    if (memo.size > 4000) memo.clear();
    memo.set(key, r); return r;
  }
  const same = (x, y) => x.from === y.from && x.to === y.to && x.die === y.die && x.pp === y.pp;
  // Bu turda oynanan adımlarla (G.seq) başlayan kurala uygun turlar.
  function lines(G) {
    const D = G.dice; if (!D || !G.z0) return [];
    const k = G.seq.length;
    return enumPlays(G.z0, G.turn, D.v[0], D.v[1]).seqs.filter(q => { if (q.steps.length <= k) return false; for (let i = 0; i < k; i++) if (!same(q.steps[i], G.seq[i])) return false; return true; });
  }
  // Sıradaki pul adımları (zar atılmışken): { from, to, die, pp }.
  function options(G) {
    if (G.done || G.ask || !G.dice) return [];
    const k = G.seq.length, seen = {}, out = [];
    for (const q of lines(G)) { const m = q.steps[k], key = m.from + ':' + m.to + ':' + m.die + (m.pp ? 'p' : ''); if (!seen[key]) { seen[key] = 1; out.push(m); } }
    return out;
  }
  const diceDone = G => G.dice.rem.length === 0;
  function moves(G) {
    if (G.done) return [];
    if (G.ask) return [{ f: -7, t: 0 }, { f: -8, t: 0 }];
    if (!G.dice) return [{ f: -1, t: 0 }];
    const seen = {}, out = [];
    for (const m of options(G)) { const k = m.from * 32 + m.to; if (!seen[k]) { seen[k] = 1; out.push({ f: m.from, t: m.to }); } }
    if (!out.length) out.push({ f: -2, t: 0 });   // tur açık bir "bitir" adımıyla kapanır
    return out;
  }
  const legal = (G, m) => !!m && moves(G).some(x => x.f === m.f && x.t === m.t);

  // ---------- Puan sayımı ----------
  // Vuruşlar: P'nin a-b atışıyla ulaşabildiği tek rakip pullar. t: pulun P'nin yolundaki hanesi. 6-17 büyük jan tablalarıdır.
  function hitsOf(h, P, a, b, mine, his) {
    const me = h.pts[P], op = h.pts[1 - P], dbl = a === b;
    const has = p => p >= 0 && me[p] > 0, open = r => op[23 - r] < 2;
    for (let t = 0; t < 24; t++) {
      if (op[23 - t] !== 1) continue;
      const big = t >= 6 && t <= 17, v = big ? (dbl ? 4 : 2) : (dbl ? 6 : 4);
      let w = 0, faux = false;
      if (dbl) { if (has(t - a)) w++; if (has(t - 2 * a)) { if (open(t - a)) w++; else faux = true; } }
      else { if (has(t - a)) w++; if (has(t - b)) w++; if (has(t - a - b)) { if (open(t - a) || open(t - b)) w++; else faux = true; } }
      if (w) mine.push({ k: 'vur', n: v * w, w: w, at: t, tb: big ? 'b' : 'k' });
      else if (faux) his.push({ k: 'yanlis', n: v, at: t, tb: big ? 'b' : 'k' });
    }
    // Köşe vuruşu: köşem bende, rakibinki boş, zarlar iki pulumu rakibin köşesine götürüyor. Kendi köşemden gidecek pul fazlalık olmalı.
    if (me[COIN] >= 2 && op[COIN] === 0) {
      const can = (d, k) => (XCOIN - d === COIN ? me[COIN] >= 2 + k : me[XCOIN - d] >= k);
      if (dbl ? can(a, 2) : can(a, 1) && can(b, 1)) mine.push({ k: 'kose', n: dbl ? 6 : 4, at: XCOIN });
    }
  }
  // P'nin a-b atışının (a ≥ b) puan dökümü: { me: atanın kazandıkları, op: rakibin kazandıkları, en: kurala uygun turlar }.
  // o: { rare: açılış jan'ları, rc: P'nin bu dizilimdeki kaçıncı atışı, first: karşılaşma janı için ilk atanın zarı, fast: rakibin hızlı
  // tahmini (gerekmedikçe tur aramaz), lite: yalnız vuruşlar }.
  function score(h, P, a, b, o) {
    o = o || {};
    const me = h.pts[P], op = h.pts[1 - P], dbl = a === b, big = dbl ? 6 : 4, mine = [], his = [];
    hitsOf(h, P, a, b, mine, his);
    if (o.lite) return { me: mine, op: his, en: null };
    let en = null;
    if (o.fast) {   // hızlı tahmin: dolu jan olasılığı yoksa ve oynanacak yer bolsa tur aranmaz
      const n = needs(me);
      if (n[0] > 2 && n[1] > 2 && n[2] > 2) { const cx = { pp: false }, x = stepsFor(h, P, a, cx).length, y = a === b ? x : stepsFor(h, P, b, cx).length; if (x && y && x + y >= 4) return { me: mine, op: his, en: null }; }
    }
    en = enumPlays(h, P, a, b);
    for (let i = 0; i < 3; i++) {
      const n = en.n0[i]; if (n > 2) continue;
      const bit = 1 << i, list = en.pre.filter(q => q.mask & bit); if (!list.length) continue;
      if (n === 0) { mine.push({ k: 'koru', n: big, tb: TBK[i] }); continue; }
      const sig = {};
      if (n === 2) sig.b = 1;
      else {
        let q0 = -1; for (let q = TBR[i][0]; q <= TBR[i][1]; q++) if (me[q] === 1) q0 = q;
        for (const q of list) { const st = q.steps; let j = -1; for (let x = 0; x < st.length; x++) if (st[x].to === q0) j = x; if (j >= 0) sig[j === 1 && st[0].to === st[1].from ? 's' : 'd' + st[j].die] = 1; }
      }
      const w = Object.keys(sig).length;
      if (w) mine.push({ k: 'doldur', n: big * w, w: w, tb: TBK[i] });
    }
    if (en.max < 2 && !en.outAll) his.push({ k: 'yanan', n: 2 * (2 - en.max), w: 2 - en.max });
    if (o.rare && h.off[P] === 0) {
      const away = ALL - me[0];
      if (o.rc === 3 && !dbl && away === 4) {   // üç atış janı: 2-7. hanelerde dört tek pul, zar kalan iki haneyi veriyor
        let c = 0, one = true; for (let p = 1; p <= 6; p++) { c += me[p]; if (me[p] > 1) one = false; }
        if (one && c === 4 && !me[a] && !me[b]) mine.push({ k: 'uc', n: 4 });
      }
      if (away === 2) {
        const x = op[COIN] > 0;
        if (me[COIN] === 2) { if (b === 1) (x ? his : mine).push({ k: x ? 'kmez' : 'mez', n: dbl ? 6 : 4 }); }
        else if (!me[COIN]) {
          const c = []; for (let p = 1; p < 24; p++) for (let i = 0; i < me[p]; i++) c.push(p);
          if (c.length === 2 && ((c[0] + a === COIN && c[1] + b === XCOIN) || (c[0] + b === COIN && c[1] + a === XCOIN) || (c[1] + a === COIN && c[0] + b === XCOIN) || (c[1] + b === COIN && c[0] + a === XCOIN)))
            (x ? his : mine).push({ k: x ? 'kiki' : 'iki', n: big });
        }
      }
    }
    if (o.first && o.first[0] === a && o.first[1] === b) mine.push({ k: 'rast', n: big });
    return { me: mine, op: his, en: en };
  }
  const sum = L => { let n = 0; for (const e of L) n += e.n; return n; };
  // Puanı işler; kazanılan delik sayısını döndürür (mars iki sayılır). Delik kazanılınca rakibin puanı silinir, kazananın fazlası kalır
  // ve yeni deliğin ilk puanı sayılır (yine mars olabilir).
  function mark(G, P, n) {
    if (n <= 0 || G.done) return 0;
    const o = 1 - P; let won = 0;
    if (G.pp[P] === 0) { G.bred[P] = true; if (G.pp[o] > 0) G.bred[o] = false; } else G.bred[o] = false;
    G.pp[P] += n;
    while (G.pp[P] >= TROU) {
      const m = G.bred[P], t = m ? 2 : 1;
      G.pp[P] -= TROU; G.players[P].score += t; won += t; G.trou[P]++; if (m) G.mars[P]++;
      G.pp[o] = 0; G.bred[o] = false; G.bred[P] = G.pp[P] > 0;
      if (G.players[P].score >= G.target) { G.done = true; G.winner = P; G.pp[P] %= TROU; break; }   // maç bitti: artan puan yeni bir delik saymaz, gösterge 12'nin altında kalır
    }
    return won;
  }

  // ---------- Oyunun ilerlemesi ----------
  function tally(G, P, sc) {
    for (const e of sc.me) {
      if (e.k === 'vur') G.vur[P] += e.n; else if (e.k === 'kose') G.kose[P]++;
      else if (e.k === 'doldur') { G.jan[P] += e.n; G.dolu[P]++; } else if (e.k === 'koru') G.jan[P] += e.n;
    }
    for (const e of sc.op) if (e.k === 'yanlis') G.yanlis[P] += e.n;
  }
  function roll(G, info) {
    let a, b; const P = G.roller;
    if (Rules.cheat) { a = Rules.cheat[0]; b = Rules.cheat[1]; Rules.cheat = null; G.rolls += 2; }
    else { a = nextDie(G); b = nextDie(G); }
    const v = [Math.max(a, b), Math.min(a, b)], dbl = a === b;
    G.turn = P; G.open = null; G.plan = null; G.rc[P]++; G.atis[P]++; if (dbl) G.cift[P]++;
    G.z0 = bare(G); G.seq = [];
    G.dice = { v: v, rem: v.slice(), dbl: dbl };
    const second = !!G.first && G.rc[P] === 1 && G.first.p !== P;
    const sc = score(G, P, v[0], v[1], { rare: G.rule.rare, rc: G.rc[P], first: G.rule.old && second ? G.first.v : null });
    if (!G.first) G.first = { p: P, v: v.slice() };
    G.ev = { p: P, v: v.slice(), me: sc.me, op: sc.op };
    tally(G, P, sc);
    const gm = sum(sc.me), go = sum(sc.op), s0 = G.players[P].score, m0 = G.mars[P];
    info.roll = true; info.dbl = dbl; info.gain = [gm, go];
    const w = mark(G, P, gm);
    if (w) { info.trou = w; info.mars = G.mars[P] > m0; }
    if (G.done) { info.win = P; return; }
    if (w) { G.ask = { by: P, op: go, w: G.players[P].score - s0 }; return; }   // kal ya da kalk; rakibin puanı karardan sonra yazılır
    opMark(G, P, go, info);
  }
  function opMark(G, P, n, info) {
    const o = 1 - P, m0 = G.mars[o], w = mark(G, o, n);
    if (w) { info.trouOp = w; info.marsOp = G.mars[o] > m0; }
    if (G.done) info.win = o;
  }
  function endTurn(G) {
    const D = G.dice;
    G.tn++;
    G.lastDice = { v: D.v.slice(), p: G.roller };
    G.roller = 1 - G.roller; G.turn = G.roller; G.dice = null; G.z0 = null; G.seq = []; G.plan = null;
  }
  // Oynanacak adım: aynı kaynak ve hedefe iki zar da uyuyorsa (büyük zarla çıkış gibi) küçük zar harcanır.
  function pickStep(G, f, t) { let pick = null; for (const o of options(G)) if (o.from === f && o.to === t && (!pick || o.die < pick.die)) pick = o; return pick; }
  // Adımı uygular; arayüzün göstereceği bilgiyi döndürür.
  function play(G, m) {
    const P = G.turn, info = { seat: P, f: m.f, t: m.t };
    if (G.done) return null;
    if (m.f === -7) { const a = G.ask; if (!a) return null; G.ask = null; info.kal = true; opMark(G, P, a.op, info); }
    else if (m.f === -8) {   // kalkış: pullar yığına döner, puanlar silinir, kalkan başlar
      if (!G.ask) return null;
      G.ask = null; G.pp = [0, 0]; G.bred = [false, false]; G.kalk[P]++; G.ev.op = [];
      setup(G, P); info.kalk = true; info.next = true;
    }
    else if (m.f === -1) { if (G.dice || G.ask) return null; roll(G, info); }
    else if (m.f === -2) {
      const D = G.dice; if (!D || G.ask || options(G).length) return null;
      info.left = D.rem.length; endTurn(G); info.pass = 'turn';
    } else {
      const pick = pickStep(G, m.f, m.t); if (!pick) return null;
      const D = G.dice;
      doStep(G, P, pick); G.seq.push(pick); info.die = pick.die; info.pp = pick.pp;
      D.rem.splice(D.rem.indexOf(pick.die), 1);
      if (G.off[P] === ALL) {   // çıkış: 4 (çiftte 6) puan; pullar yığına döner, çıkan başlar
        const n = D.dbl ? 6 : 4, m0 = G.mars[P];
        G.cikis[P]++; G.ev = { p: P, v: D.v.slice(), me: [{ k: 'cikis', n: n }], op: [] };
        const w = mark(G, P, n);
        info.cikis = n; if (w) { info.trou = w; info.mars = G.mars[P] > m0; }
        if (G.done) info.win = P; else { setup(G, P); info.next = true; }
      }
    }
    G.ply++; G.last = { f: m.f, t: m.t };
    return info;
  }
  const result = G => ({ winner: G.done ? G.winner : null, why: 'hedef' });

  // ---------- Rakip ----------
  // P'nin gelecek atışından beklenen net puan (kazandıkları eksi rakibe yazılanlar), 36 atışın ortalaması. lite: yalnız vuruşlar.
  function expect(h, P, lite) {
    let e = 0; const o = lite ? { lite: true } : { fast: true };
    for (let a = 6; a >= 1; a--) for (let b = a; b >= 1; b--) { const sc = score(h, P, a, b, o), g = sum(sc.me) - sum(sc.op); e += a === b ? g : 2 * g; }
    return e / 36;
  }
  // Dizilimin değeri: büyük jan kapıları, köşe, dolu janı bozmadan oynanabilecek yol, dönüş janı.
  function struct(h, P) {
    const me = h.pts[P]; let sc = 0, cases = 0, past = 0;
    for (let p = 6; p <= 11; p++) { if (me[p] >= 2) { cases++; sc += W.CASE; } else if (me[p] === 1) sc += W.HALF; }
    if (me[COIN] >= 2) sc += W.COIN;
    for (let p = 1; p <= 5; p++) if (me[p] >= 2) sc += W.PJ;
    for (let p = 1; p < 24; p++) if (me[p] > 3) sc -= W.PILE * (me[p] - 3);
    for (let p = 12; p < 24; p++) if (me[p]) { past += me[p]; sc += W.RUN * me[p] * (p - 11); if (p >= 18 && me[p] >= 2) sc += W.RET; }
    if (cases < 6 && past) sc -= W.EARLY * past * (h.off[P] ? 0 : 1);
    if (cases >= 5) { let t = 0; for (let p = 0; p <= 10; p++) { const x = p >= 6 ? Math.max(0, me[p] - 2) : me[p]; t += x * (10 - p); } sc += W.TEMPO * Math.min(t, 40) / 6; }
    return sc + 0.6 * h.off[P];
  }
  // P'nin gözünden konumun dengesi (iki tarafın beklenen puanı ve dizilimi).
  const posEq = h => { const d = expect(h, 0) - expect(h, 1) + struct(h, 0) - struct(h, 1); return d; };
  const posKey = h => h.pts[0].join('.') + '|' + h.pts[1].join('.') + '|' + h.off;
  // Bütün turu arar; en iyi sonuca giden adım sırasını döndürür. Önce bütün adaylar ucuz ölçüyle (dizilim eksi rakibin vuruş beklentisi)
  // sıralanır, en iyi Rules.TOP aday tam ölçüyle (iki tarafın bütün jan'ları) değerlendirilir.
  function planTurn(G, noise, rnd) {
    const P = G.turn, k = G.seq.length, uniq = {}, cand = [];
    for (const q of lines(G)) {
      const s = bare(G); for (let i = k; i < q.steps.length; i++) doStep(s, P, q.steps[i]);
      const key = posKey(s); if (uniq[key]) continue;
      uniq[key] = 1; cand.push({ s: s, steps: q.steps.slice(k), v: 0 });
    }
    if (!cand.length) return [];
    if (noise >= Rules.WILD) return cand[Math.floor(rnd() * cand.length)].steps.map(m => ({ f: m.from, t: m.to }));   // dalgın tur: kurala uygun turlardan rastgele biri
    if (cand.length > 1) {
      if (cand.length > Rules.TOP) { for (const c of cand) c.v = struct(c.s, P) - W.OP * expect(c.s, 1 - P, true); cand.sort((x, y) => y.v - x.v); cand.length = Rules.TOP; }
      for (const c of cand) c.v = (c.s.off[P] === ALL ? 50 : W.ME * expect(c.s, P) - W.OP * expect(c.s, 1 - P) + struct(c.s, P)) + rnd() * noise;
      cand.sort((x, y) => y.v - x.v);
    }
    return cand[0].steps.map(m => ({ f: m.from, t: m.to }));
  }
  // Kal mı, kalk mı (G.ask beklerken). Kalınca fazla puan kalır, rakibe bu atışın puanı yazılır, konum sürer; kalkınca hepsi sıfırlanır.
  // Rakibe yazılacak puan ona maçı getiriyorsa kalkılır.
  function wantsStay(G, rnd, slip) {
    const a = G.ask, P = a.by, o = 1 - P;
    if (a.op >= TROU && G.players[o].score + 2 >= G.target) return false;   // rakibin puanı sıfırdan yazılır: 12 ve üstü marslı delik eder
    if (rnd && rnd() < slip) return rnd() < 0.5;
    const eq = posEq(G) * (P === 0 ? 1 : -1);
    return G.pp[P] - a.op + W.STAY * eq >= 0;
  }
  // Rakibin (ya da vekil oyuncunun) sıradaki adımı. o: { slip } verilmezse oyunun kendi ayarı kullanılır.
  // Tur bir kez planlanır (G.plan); sonraki çağrılar planın sıradaki adımını verir.
  function aiMove(G, rnd, o) {
    rnd = rnd || Math.random;
    const slip = o ? o.slip : G.slip;
    if (G.ask) return { f: wantsStay(G, rnd, slip) ? -7 : -8, t: 0 };
    if (!G.dice) return { f: -1, t: 0 };
    if (!G.plan || !G.plan.length || !legal(G, G.plan[0])) {
      if (!options(G).length) return { f: -2, t: 0 };
      G.plan = planTurn(G, rnd() < slip ? Rules.WILD : NOISE, rnd);
      if (!G.plan.length || !legal(G, G.plan[0])) { const m = options(G)[0]; G.plan = [{ f: m.from, t: m.to }]; }
    }
    return G.plan.shift();
  }
  // İpucu: kal/kalk kararında 'kal' | 'kalk'; pul oynarken en iyi turun ilk adımı.
  const hint = G => (G.ask ? (wantsStay(G, null, 0) ? 'kal' : 'kalk') : G.dice ? (planTurn(G, 0, () => 0)[0] || null) : null);
  // P'nin açıkta duran tek pullarından rakibin gelecek atışta vurabilecekleri (36 atışın en az dördünde); P'nin kendi yoluyla haneleri.
  function threats(h, P) {
    const w = {}, o = 1 - P;
    for (let a = 6; a >= 1; a--) for (let b = a; b >= 1; b--) { const mine = [], his = []; hitsOf(h, o, a, b, mine, his); for (const e of mine) if (e.k === 'vur') w[23 - e.at] = (w[23 - e.at] || 0) + (a === b ? 1 : 2); }
    return Object.keys(w).filter(k => w[k] >= 4).map(Number);
  }

  // ÖLÇÜM (tools/sim.js, seviye başına 200 maç, 16 Kasım 2026; vekil oyuncu insan değildir: rakiple aynı değerlendirme, slip 0,125):
  //  · Vekilin maçı kazanma oranı (yüzde): alıştırma 80; seviye 1-12: 98, 93, 85 · 85, 75, 69 · 69, 60, 57 · 46, 38, 31.
  //  · Maç uzunluğu, iki taraf toplam atış: 4 delik 30-39, 6 delik 60-62, 8 delik 84-92, 12 delik 138-139. Bir delik olayı 8,5-11 atışta
  //    gelir (dalgın rakip pullarını açıkta bıraktığı için alt seviyelerde daha çabuk); deliklerin yüzde 34-39'u marstır.
  //  · Maç başına 1,4-3,7 dizilim; kal/kalk kararlarının yüzde 17-31'i kalkıştır. Çıkış seyrektir: 12 delikli maçta 0,3.
  //  · Puanın kaynağı (yüzde; üst seviyeler): vuruş 52-56, boşa vuruş 19-20, dolu jan (doldurma ve koruma) 12-13, köşe vuruşu 5-6,
  //    oynanamayan zar 6-7, açılış jan'ları ve çıkış 1-2. Alt seviyelerde vuruşun payı 80-86'ya çıkar.
  //  · Yıldızlar, vekilin kazandığı maçlarda: ikinci yıldız (rakip yarının altında) Basit 75-88, Orta 64-76, Zor 63-68, Usta 39-48;
  //    üçüncü yıldız (rakibe hiç delik vermeden) Basit 53-70, Orta 29-37, Zor 18-24, Usta 5-8.
  //  · Bir dizilim en çok 124 tur sürdü (çıkışa kadar giden dizilimler). Rakibin en uzun düşünmesi masaüstünde 0,1-0,5 sn.
  //  · Rakibin gücü: bütün turu arar, ama yalnız bir atış ileriye bakar (iki tarafın gelecek atıştan beklenen puanı ve dizilim).
  //    Ağırlıklar kendi kendine oyunla kabaca ayarlandı; 300 maçlık karşılaştırmalarda farklar gürültü düzeyindeydi.
  // Ailenin ortak arayüzünün (game.js'in çarşı ve görünüm bölümleri) okuduğu adlar. Trictrac'ta karşılıkları yoktur; etkisiz değerlerle durur:
  // kırık pul hanesi (BAR), jokerler (hiçbir seviyede açılmaz), kum saati (yok), kalan yol (yazılmaz).
  STAGES.forEach(s => { if (s) s.target = LIGS[s.lig].target; });   // seviye kartındaki hedef (delik)
  Object.assign(Rules, { BAR: 25, JOKERS: { re: -4, pas: -5, kum: -6 }, UNLOCK: { re: 99, pas: 99, kum: 99 }, KUM_ADD: 0, jokerOk: () => false, capLeft: () => Infinity, pips: () => 0, vip: () => null });
  Object.assign(Rules, { ALL, OFF, COIN, XCOIN, TROU, LIGS, STAGES, TRAIN, create, valid, seat, over, setup, options, lines, moves, legal, diceDone, play, result,
    stepsFor, ctxOf, canFill, needs, enumPlays, score, sum, mark, expect, struct, posEq, planTurn, wantsStay, aiMove, hint, threats, bare });
  if (typeof module !== 'undefined') module.exports = Rules; else root.Rules = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
