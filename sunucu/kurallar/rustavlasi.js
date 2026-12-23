'use strict';
// RUS TAVLASI · kurallar. 14 Aralık 2026'da Hollanda Tavlası'nın (Limuzin Tavla'nın klasik motoru + el) kural dosyasından türetildi; kurallar
// 16 Kasım 2026 Rus Tavlası prototipinden (prototip/game/logic.js). Arayüzden bağımsızdır: tarayıcıda, benzetimde (tools/sim.js) ve
// ileride sunucuda aynı dosya çalışır. Bütün denge sayıları dosyanın başında durur. Kurallar ve kararlar: docs/rustavlasi.md.
//
// Oyun (Russian Backgammon; tavla tahtasında aynı yöne koşulan kovalamaca, geleneksel, kamu malı):
//  · Tahta boştur; her oyuncunun 15 pulu eldedir. İKİ OYUNCU DA AYNI BÖLÜMDEN GİRER, AYNI YÖNE YÜRÜR ve aynı bölümde toplar (X(t) = t).
//    Pul, zar kadar sayılarak giriş bölümüne girer (zar 1 → ilk hane). Bütün pullar girmeden içeridekiler oynatılabilir.
//  · Kapı, kırma, zorunlu hamle, toplama klasik tavladaki gibidir; yol ortak olduğu için öndeki pulu arkadan gelen kırar.
//    Kırılan pul ele döner ve önce o girer (G.kir[P], G.bar[P]'nin içindedir).
//  · Çift ve tersi: çift gelince o sayı dört kez oynanır. Dördü de oynandıysa ve elde girmemiş pul kalmadıysa zarın alt yüzü (7'ye
//    tamamlayan sayı) da dört kez oynanır; onun da dördü oynanırsa aynı oyuncu yeniden zar atar. Oynanamayan hak yanar (G.dice.ters).
//  · Puan: tek oyun 1; rakip hiç pul toplayamadıysa mars, 2; hiç toplayamadıysa ve elde, kırıkta ya da giriş bölümünde pulu varsa büyük mars, 3.
//  · Açılış: iki taraf birer zar atar, büyük atan başlar ve iki zarı yeniden atar. Sonraki oyunlarda önceki oyunu kazanan başlar.
//
// Konumlar: yol iki oyuncu için aynıdır, 0'dan 23'e sayılır; 0-5 giriş bölümü, 18-23 toplama bölümü. G.pts[P][p]: P'nin p hanesindeki pul sayısı.
// G.bar[P]: eldeki (girmemiş ve kırılmış) pullar; G.kir[P] bunların kırılmış olanı.
// Bir hamle tek adımdır ({ f, t }): f = 0..23 pulu f hanesinden t hanesine götürür (t = 24: toplama); f = 25 elden pul sokar; f = -1 zar atar;
// f = -2 zar takımını kapatır (sıradaki takım tersi olabilir, yeniden atış olabilir ya da sıra geçer); f = -3 maç içinde sıradaki oyunu başlatır.
// Zar tohumludur (G.seed, G.rolls). UYARI: tohum istemcide durduğu sürece çevrimiçi maçta gelecek zarlar hesaplanabilir; gerçek yayında zarı sunucu atmalıdır.
(function (root) {
  const HOME = 18, ALL = 15, OFF = 24, BAR = 25, START = [];   // tahta boş başlar, 15 pul elde
  const SECIM = -10, X = t => t;   // X: aynı hanenin rakibin yolundaki sırası (yol ortak)   // f = SECIM - n: iki-birden sonra n çiftini seç
  // Ligler. Her lig yeni bir şey ekler: Orta süre ve elle zar, Zor vur-kaç yasağı, Usta vido (katlama küpü); yardımlar da azalır.
  // auto: zar kendiliğinden atılır. marks: oynanabilen pullar işaretlenir. tell: "Sıra sende" bildirimi.
  // vurkac: vur-kaç yasağı. cube: katlama küpü. pips: kalan yol yazar. odds: kazanma şansı yazar.
  // aids: bir sonraki atışta kırılabilecek kendi pulları (fırsat) ve bu turda kırılabilecek rakip pullar (kaçınılacak) halkayla gösterilir.
  // ghosts: seçilen pulun gidebileceği haneler gösterilir. hint: ipucu bedeli (inci). target: maçın biteceği puan.
  // cap: ligin kum saati (tur). Oyun uzun sürdüğü için (ölçüm: tools/sim.js) maçlar Klasik Tavla'dakinden kısa tutuldu: 3, 4, 5 ve 7 puan.
  // kl: lige özgü ek kural (23 Aralık 2026; kullanıcı: "yap"): her üst lig bir öncekinin kuralını korur, üstüne tek kural ekler. yeni: oyuncuya anlatımı.
  //   Alıştırma, dersler ve aynı telefonda iki kişilik oyun temel kurallarla oynanır; çevrimiçi maç Orta lig kurallarıyladır.
  const LIGS = [null,
    { name: 'İlk Kar', cap: 0, desc: '3 puanlık maç. Zar kendiliğinden atılır, oynanabilen pullar işaretlenir; kırılabilecek pulların ve kırabileceğin rakip pullar halkayla gösterilir. Kalan yol tahtanın altında yazar. Süre yok.', auto: true, marks: true, tell: true, aids: true, ghosts: true, vurkac: false, cube: false, pips: true, odds: false, hint: 1 },
    { name: 'Bozkır Yolu', cap: 0, desc: '5 puanlık maç. Zarı sen atarsın, işaret yok; kalan yol yazar. Süre başlar, rakip daha az hata yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: true, vurkac: false, cube: false, pips: true, odds: false, hint: 1, kl: { id: 2, bes: 1 }, yeni: 'Yeni kural, kar yığını: bir hanede en çok beş pulun durur.' },
    { name: 'Buz Sarayı', cap: 0, desc: '7 puanlık maç. Kalan yol yazmaz, süre kısalır, ipucu pahalanır, rakip daha az hata yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: true, vurkac: false, cube: false, pips: false, odds: false, hint: 2, kl: { id: 3, bes: 1, demir: 1 }, yeni: 'Yeni kural, kafile: elinde pul varken hiçbir pulun toplama bölümüne giremez. Kar yığını sürer.' },
    { name: 'Çarlık', cap: 0, desc: '9 puanlık maç. Seçtiğin pulun gidebileceği haneler gösterilmez, süre daha da kısalır; rakip en az hatayı yapar.', auto: false, marks: false, tell: false, aids: false, ghosts: false, vurkac: false, cube: false, pips: false, odds: false, hint: 3, kl: { id: 4, bes: 1, demir: 1, ayaz: 1 }, yeni: 'Yeni kural, ayaz: çiftin tersini de oynasan yeniden zar atmazsın. Önceki kurallar sürer.' }];
  // Vido (katlama küpü) kuralları ve yapay zekâsı bu dosyada hazırdır (rule.cube, wantsDouble, cubeReply, cubeHint; sınaması tools/test.js) ama arayüzü
  // Gulbaha şablonunda henüz yok. Arayüz gelene kadar hiçbir ligde açılmaz (Rules.VIDO = true yalnız sınamada küpü Usta ligde açar); açılınca Usta lig 7 puana döner.
  // Seviye adları tavlanın zar adlarıdır. fee: giriş ücreti (akçe). ai: rakibin görünen güç sınıfı. sure: bir turu oynamak için süre (sn), 0 ise süre yok.
  // mc: [aday, benzetim]. Verilmişse rakip dalgın olmadığı turlarda en iyi "aday" planı "benzetim" kez sonuna kadar oynatıp seçer (planTurnMC); yalnız Usta ligde.
  // Ölçüm (22 Kasım 2026, node tools/sim.js <maç> <seviye>; vekil oyuncunun maç kazanma oranı, hedef 12. seviyede yüzde 30-35):
  //   1: %91 · 2: %80 · 3: %74 · 4: %60-74 arası (slip .22-.28) · 5: %65 · 6: %50-62 arası (slip .17-.20) · 7: %54 · 8: %49 · 9: %46 · 10: %44 · 11: %33 (slip .08) · 12: %34.
  //   200'er maç (benzetimli seviyelerde 80-100); 4, 6 ve 11. seviyenin son değerleri ölçülen iki ayarın arasından seçildi, ayrıca ölçülmedi.
  //   Benzetimsiz en güçlü rakip vekille ancak başa baş kalıyordu (12. seviye %44-56); üst seviyelerin gücü benzetimden gelir, zardan değil.
  // slip: rakibin "dalgın" oynadığı turların oranı. Dalgın turda değerlendirmeye WILD kadar rastgelelik eklenir: gereksiz kırar, koşar.
  // force: rakibin üslubu, yani ne kadar yem verdiği (değerlendirmedeki FORCE; düşükse pullarını açıkta bırakmaya az değer verir).
  //
  // KUM SAATİ (G.cap, tur): bu uygulamanın eklediği kuraldır. Ölçüm, sınırsız oyunun iyi oynandıkça bitmediğini gösterdi: iki taraf da
  // yem verince hemen her hamle kırar, kırılan pul geri döner. Sınırsız kendi kendine oyunda oyun başına atış, FORCE 0,25 iken 69,
  // 0,6 iken 733, 1,0 iken 2800'ü geçti. Sınırla birlikte aşırı yem vermek de zarar eder: en güçlü ayar FORCE 0,45 dolayıdır
  // (80 turda 0,35'i yüzde 57, 0,55'i yüzde 53 yener; 500'er oyun). Kum saati lige göre kısalır (LIGS[].cap: 80, 70, 60, 50; son seviyede 40).
  // Rules.CAPX = 0 bütün oyunlarda kum saatini kapatır (geleneksel kural); o zaman üst seviyelerde oyunlar çok uzar.
  //
  // Ölçüm (tools/sim.js, seviye başına 80 maç, 17 Kasım 2026; vekil oyuncu insan değildir: slip 0,125, force 0,3, joker kullanmaz):
  //  · Oyun başına atış: Basit 62-66, Orta 63-66, Zor 59 (kum saatine dayanır), Usta 32-37 (bırakılan oyunlarla).
  //    Kum saatiyle biten oyun: Basit yüzde 18-30, Orta 47-63, Zor 86-91, Usta 56-63; kalanında bir taraf pullarını bitirip kaybeder.
  //  · Mars (rakip bitirdiğinde kazanan hiç pul toplamamış; 2 puan): oyunların yüzde 30-34'ü (Basit), 14-18'i (Orta), 3-4'ü (Zor), 0-1'i (Usta).
  //  · Maçlar: Basit 3 puan 2,9-3,2 oyun ve 185-210 atış; Orta 4 puan 4,8-5,0 oyun ve 300-325 atış; Zor 5 puan 7,0-7,3 oyun ve
  //    410-430 atış (serinin en uzun maçı; kısaltmak için LIGS[3].target düşürülür); Usta vidolu 7 puan 6,0-6,2 oyun ve 195-225 atış.
  //  · Vekilin maçı kazanma oranı (yüzde): alıştırma 78; seviye 1-12: 96, 81, 86 · 78, 71, 63 · 51, 46, 55 · 46, 45, 49.
  //    Usta ligde kısa kum saati ve küp şansı artırır; vekil en güçlü rakibe karşı da yarı yarıya dolayındadır. Oyuncunun jokerleri ölçümde yoktur.
  //  · Yıldızlar, vekilin kazandığı maçlarda: ikinci yıldız (rakip yarının altında) Basit 70-87, Orta 52-56, Zor 44-76, Usta 38-56;
  //    üçüncü yıldız (rakibe hiç puan vermeden) Basit 45-62, Orta 26-27, Zor 11-15, Usta 8-11.
  //  · Vido: oyun başına 1,15 katlama önerilir, önerilerin yüzde 32-37'si bırakılır; oyun sonu ortalama küp 1,85, görülen en yüksek 8.
  //  · Vur-kaç kilidi Zor ve Usta ligde oyun başına 4-6 kez devreye girer. Altı kapı neredeyse hiç kurulmaz.
  //  · Rakibin en uzun düşünmesi masaüstünde 30 ms dolayı (küp kararıyla 100-150 ms; ölçümde 60 benzetim, oyunda 80).
  // Limuzin (7 Aralık 2026) dalgınlık eğrisi: HEDEF=1 node tools/sim.js 400 <seviye> ile vekil oyuncunun tek oyunu kazanma oranı 1. seviyede %85,
  // 12. seviyede %47 dolayı; aradaki seviyeler düzgün iner. Rakibin gücünün üst sınırı değerlendirmenin kendisidir (iki katlı arama ve
  // ağırlık denemeleri 2.000'er oyunda fark yaratmadı).
  // Limuzin (6 Aralık 2026, node tools/sim.js; HEDEF=1, 200 oyun): benzetimli seçim (mc) klasik oyunda rakibi zayıflattı (vekil %60 kazandı,
  // benzetimsiz %42); bu yüzden hiçbir seviyede mc yok. Güç farkı dalgınlık (slip) oranıyla verilir.
  const STAGES = [null,
    { name: 'Kızak', lig: 1, target: 3, look: 2, fee: 10, ai: 'kolay', sure: 0, slip: 0.9, force: 0.1 }, { name: 'Troyka', lig: 1, target: 3, look: 2, fee: 25, ai: 'kolay', sure: 0, slip: 0.45, force: 0.18 }, { name: 'Menzil', lig: 1, target: 3, look: 2, fee: 50, ai: 'normal', sure: 0, slip: 0.36, force: 0.22 },
    { name: 'Bozkır', lig: 2, target: 5, look: 2, fee: 100, ai: 'normal', sure: 45, slip: 0.27, force: 0.25 }, { name: 'Tayga', lig: 2, target: 5, look: 2, fee: 200, ai: 'normal', sure: 40, slip: 0.23, force: 0.25 }, { name: 'Tundra', lig: 2, target: 5, look: 2, fee: 400, ai: 'zor', sure: 35, slip: 0.19, force: 0.28 },
    { name: 'Ayaz', lig: 3, target: 7, look: 2, fee: 800, ai: 'zor', sure: 35, slip: 0.16, force: 0.33 }, { name: 'Tipi', lig: 3, target: 7, look: 2, fee: 1500, ai: 'zor', sure: 30, slip: 0.13, force: 0.35 }, { name: 'Buzul', lig: 3, target: 7, look: 2, fee: 3000, ai: 'zor', sure: 30, slip: 0.11, force: 0.38 },
    { name: 'Kutup', lig: 4, target: 9, look: 2, fee: 6000, ai: 'zor', sure: 30, slip: 0.16, force: 0.38 }, { name: 'Kuzey Işığı', lig: 4, target: 9, look: 2, fee: 12000, ai: 'zor', sure: 25, slip: 0.13, force: 0.4 }, { name: 'Çar', lig: 4, target: 9, look: 2, fee: 25000, ai: 'zor', sure: 20, slip: 0.1, force: 0.45 }];
  const TRAIN = { ai: 'kolay', look: 2, slip: 0.9, force: 0.1 };   // alıştırma rakibi
  // Küp kararları küpsüz beklenen puana (Rules.CUBE_N benzetimin ortalaması; -1 ile +1 arası) bakar: katlayan için DBL_LO ve üstü (üstünde
  // katlanmaz: rakip bırakırsa 1 puanla kalınır, oysa mars kovalanabilir), kabul için TAKE ve üstü. Dalgın turda tahmine CUBE_WILD kadar hata eklenir.
  // CUBE_GATE: benzetimden önceki ucuz eleme; durağan değerlendirme bunun altındaysa katlama düşünülmez.
  const CUBE_MAX = 64, DBL_LO = 0.4, DBL_HI = 1.45, TAKE = -0.5, CUBE_WILD = 1.2, CUBE_GATE = 3;
  // Değerlendirme ağırlıkları (ters oyun). BLOCK: rakibin önünü kesen kapı (rakip oynayamazsa yolu erimez; kötü). PRIME: yan yana kapıların her biri.
  // FORCE: açıktaki pulun, ulaşabilen rakipçe gerçekten kırılma payı (rakip ancak mecbur kalınca kırar). JAIL: kırık pulun kapalı iç bölüm
  // karşısında beklemesinin değeri (hane başına). MOB: oynanabilen her zar değeri (az hareket iyidir: oynanamayan zar yolu korur).
  // CNT: tahtadaki her pulun yarış değeri (her pul en az bir zar ister).
  const NOISE = 0.4, W = { PT: 1.2, HOMEPT: 2.2, ANCH: 1.6, BLOT: 1.0, PRIME: 1.4, JAIL: 1.3, SHOT: 0.12, FORCE: 0.45, HZ: 1 };   // klasik değerlendirme ağırlıkları (evaluate)
  // Eklentilerin ve jokerlerin açıldığı seviyeler. Alıştırmada eklenti yoktur, jokerlerin üçü de bedava denenir.
  const UNLOCK = { re: 99, pas: 99, max5: 99, kum: 99, kor: 99 };   // Ters Tavla eklentileri: bu oyunda hiçbir seviyede açılmaz
  const JOKERS = { re: -7, pas: -8, kum: -9 }, KUM_ADD = 10, MAX_STACK = 5;
  // CAP: ligi olmayan oyunun (alıştırma, aynı telefonda iki kişi) kum saati. CAPX: ölçüm ve sınama için bütün oyunlara zorlanan değer (0 = kapalı).
  const Rules = { cheat: null, WILD: 60, CUBE_N: 80, W: W, CAP: 0, CAPX: 0 };   // kum saati yok
  let F = null;   // planlanan turun FORCE değeri (seviyeye göre); null iken W.FORCE geçer   // cheat (sınama için): [a, b] bir sonraki atışı belirler. WILD: dalgın turda değerlendirmeye eklenen rastgelelik

  // ---------- Zar ----------
  function rnd32(x) { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function nextDie(G) { return 1 + Math.floor(rnd32(G.seed + (G.rolls++) * 7919) * 6); }

  // ---------- Kurulum ----------
  // Maç içindeki her oyunun başında pullar dizilir. İlk oyunda (starter verilmez) iki taraf birer zar atar, büyük atan başlar;
  // sonraki oyunlarda önceki oyunu kazanan (starter) başlar. Başlayan oyuncu iki zarı her durumda kendisi atar.
  function setup(G, starter) {
    G.pts = [new Array(24).fill(0), new Array(24).fill(0)]; G.bar = [ALL, ALL]; G.kir = [0, 0]; G.ev = [1, 1]; G.off = [0, 0];   // ev: Hollanda'nın kırma kilidi; bu oyunda hep açık
    for (const P of [0, 1]) for (const s of START) G.pts[P][s[0]] = s[1];
    G.dice = null; G.lastDice = null; G.between = null; G.plan = null; G.th = 0; G.lk = 0; G.tn = 0; G.a6 = [0, 0]; G.game++;
    G.cap = G.cap0; G.jk = [{ re: 0, pas: 0, kum: 0 }, { re: 0, pas: 0, kum: 0 }];
    G.cube = { v: 1, own: -1, offer: null };
    if (starter == null) { let x, y; do { x = nextDie(G); y = nextDie(G); } while (x === y); G.open = [x, y]; G.roller = x > y ? 0 : 1; }
    else { G.open = null; G.roller = starter; }
    G.turn = G.roller;
  }
  // o: { mode: 'ai' | 'local', k: seviye (0 = alıştırma), stage: seviye kaydı ya da null, rnd: rastgele sayı üreteci }
  function create(o) {
    const st = o.stage, L = LIGS[st ? st.lig : 1], A = st || TRAIN, ai = o.mode === 'ai', rnd = o.rnd || Math.random, k = st ? (o.k || STAGES.indexOf(st)) : 0;
    const on = n => !!st && k >= UNLOCK[n], jok = n => false;   // joker yok
    const G = { seed: Math.floor(rnd() * 4294967296) >>> 0, rolls: 0, game: 0, ply: 0, last: null, mv: [0, 0], mars: [0, 0], kapili: [0, 0], headOut: 0, kum: [0, 0], jok: [0, 0], alti: [0, 0], kirma: [0, 0], cifte: [0, 0], cift: [0, 0], iki: [0, 0], katla: [0, 0], birak: [0, 0], kup4: [0, 0], won: [0, 0], done: false, winner: null,
      target: st ? st.target : 1, look: 2, rule: { auto: L.auto, marks: L.marks, tell: L.tell, manual: false, pass: 0, head: 0, aids: L.aids, ghosts: L.ghosts, vurkac: !!st && L.vurkac, cube: !!st && (L.cube || (!!Rules.VIDO && st.lig === 4)), pips: L.pips, odds: L.odds,
        kl: st && L.kl ? L.kl : null, max5: on('max5') || !!(st && L.kl && L.kl.bes), kor: on('kor'), jok: { re: jok('re'), pas: jok('pas'), kum: jok('kum') } }, slip: A.slip, force: A.force, mc: A.mc || null,
      players: [{ name: ai ? 'Sen' : '1. Oyuncu', type: 'human', score: 0 }, { name: ai ? 'Ayaz Ata' : '2. Oyuncu', type: ai ? 'ai' : 'human', score: 0 }] };
    G.vk = G.rule.vurkac; G.max5 = G.rule.max5;
    G.cap0 = Rules.CAPX != null ? Rules.CAPX : !st ? Rules.CAP : st.cap != null ? st.cap : L.cap;
    G.kl = G.rule.kl;
    setup(G, null);
    return G;
  }
  const isArr = (a, n) => Array.isArray(a) && a.length === n;
  const valid = G => !!G && Array.isArray(G.pts) && isArr(G.pts[0], 24) && isArr(G.pts[1], 24) && isArr(G.bar, 2) && isArr(G.off, 2) && !!G.rule
    && (G.turn === 0 || G.turn === 1) && (G.roller === 0 || G.roller === 1) && typeof G.seed === 'number' && typeof G.tn === 'number'
    && (!G.dice || (Array.isArray(G.dice.rem) && !!G.dice.kind)) && (!G.lastDice || Array.isArray(G.lastDice))
    && !!G.cube && typeof G.cube.v === 'number' && typeof G.cap === 'number' && Array.isArray(G.jk) && isArr(G.kir, 2) && isArr(G.ev, 2);
  const seat = G => G.turn;
  const over = G => !!G.done;

  // ---------- Hamle üretimi ----------
  // En gerideki pulun hanesi: kırıkta pul varsa -1, tahtada pul kalmadıysa 24.
  function lowest(h, P) { if (h.bar[P]) return -1; const a = h.pts[P]; for (let p = 0; p < 24; p++) if (a[p]) return p; return 24; }
  // Elde pul varken iç (toplama) bölüme pul giremez (kl.demir).
  const demirde = (h, P, from, t) => !!(h.kl && h.kl.demir) && h.bar[P] > 0 && from < HOME && t >= HOME && t < OFF;
  // Tek zarla yapılabilecek hamleler. Kırık pul varken yalnız o girer (zar 1 → 0. hane, zar 6 → 5. hane).
  // Toplama: bütün pullar iç bölümdeyse; zar büyük geliyorsa yalnız en gerideki pul. Rakibin pulları kendi yoluyla sayıldığı için
  // varılacak t hanesinde rakibin kaç pulu olduğuna X(t) ile bakılır (yol ortak).
  // Vur-kaç kilidi (h.lk) yalnız sırası gelen oyuncu içindir: iç bölümde kırma yapılan hanede tek pul duruyorsa o pul oynamaz.
  function movesFor(h, P, d) {
    const out = [], low = lowest(h, P), canOff = low >= HOME, me = h.pts[P], op = h.pts[1 - P], lk = h.lk | 0;
    const tryT = (from, p) => {
      const t = p + d;
      if (demirde(h, P, from, t)) return;
      if (t <= 23) { const c = op[X(t)], ev = !h.ev || h.ev[P]; if ((c === 0 || (c === 1 && ev)) && !(h.max5 && me[t] >= MAX_STACK)) out.push({ from: from, to: t, die: d, hit: c === 1 }); }   // kırma kilidi: ev açılmadan tek pul da kapıdır
      else if (canOff && (t === 24 || low === p)) out.push({ from: from, to: OFF, die: d, hit: false });
    };
    if ((h.kir && h.kir[P]) > 0) { tryT(BAR, -1); return out; }   // kırık pul önce girer
    if (h.bar[P] > 0) tryT(BAR, -1);   // elden giriş isteğe bağlı
    for (let p = 0; p < 24; p++) if (me[p] && !(lk && p >= HOME && me[p] === 1 && (lk >> (p - HOME) & 1))) tryT(p, p);
    return out;
  }
  // P'nin f hanesindeki pul vur-kaç yüzünden mi kilitli (arayüz oyuncuya nedenini söyler).
  const locked = (h, f) => !!h.lk && f >= HOME && f < 24 && h.pts[h.turn][f] === 1 && !!(h.lk >> (f - HOME) & 1);
  // Kopya: yalnız hamle denemek için gereken alanlar
  function lite(G) {
    const D = G.dice, d = D ? Object.assign({}, D, { rem: D.rem.slice() }) : null;
    return { pts: [G.pts[0].slice(), G.pts[1].slice()], bar: G.bar.slice(), kir: (G.kir || [0, 0]).slice(), ev: (G.ev || [1, 1]).slice(), off: G.off.slice(), turn: G.turn, roller: G.roller, dice: d, cube: { v: G.cube.v, own: G.cube.own, offer: G.cube.offer }, rule: G.rule, lk: G.lk | 0, vk: !!G.vk, tn: G.tn,
      cap: G.cap | 0, max5: !!G.max5, kl: G.kl || null };
  }
  const bare = h => ({ pts: [h.pts[0].slice(), h.pts[1].slice()], bar: h.bar.slice(), kir: (h.kir || [0, 0]).slice(), ev: (h.ev || [1, 1]).slice(), off: h.off.slice(), lk: h.lk | 0, vk: !!h.vk, tn: h.tn | 0, cap: h.cap | 0, max5: !!h.max5, kl: h.kl || null });
  // Pulu yerinden alıp yerine koyar; rakibin tek pulu varsa kırar. Zar hesabına dokunmaz. İç bölümde kırma yapılırsa hane kilitlenir.
  function moveOn(h, P, m) {
    let hit = false;
    if (m.from === BAR) { h.bar[P]--; if (h.kir && h.kir[P]) h.kir[P]--; } else h.pts[P][m.from]--;
    if (m.to === OFF) h.off[P]++;
    else {
      const q = X(m.to);
      if (h.pts[1 - P][q] === 1) { h.pts[1 - P][q] = 0; h.bar[1 - P]++; if (h.kir) h.kir[1 - P]++; hit = true; if (h.vk && m.to >= HOME) h.lk |= 1 << (m.to - HOME); }
      h.pts[P][m.to]++;
      if (m.to >= HOME && h.ev) h.ev[P] = 1;   // ilk pul iç bölüme ulaştı: kırma kilidi açılır (bu hamle kıramaz; yukarıdaki kontrol hamleden önce)
    }
    return hit;
  }
  const after = (h, P, m) => { const k = bare(h); moveOn(k, P, m); return k; };
  // Yan yana altı kapı (rakibin hiçbir zarla aşamayacağı duvar) var mı.
  function sixPrime(h, P) { let run = 0; const a = h.pts[P]; for (let p = 0; p < 24; p++) { run = a[p] >= 2 ? run + 1 : 0; if (run === 6) return true; } return false; }
  // Klasik kural: bütün pullarını ilk toplayan kazanır.
  const gameWinner = G => (G.off[0] === ALL ? 0 : G.off[1] === ALL ? 1 : -1);
  // Kum saati: oyun G.cap tur içinde bitmediyse kalan yolu uzun olan kazanır. Eşitlikte tahtada daha çok pulu olan, o da eşitse
  // son turu oynayan (h.last: son turu oynayan oyuncu) kazanır.
  function capWinner(h, last) {
    const a = pips(h, 0), b = pips(h, 1); if (a !== b) return a > b ? 0 : 1;
    if (h.off[0] !== h.off[1]) return h.off[0] < h.off[1] ? 0 : 1;
    return last;
  }
  const capLeft = G => (G.cap ? Math.max(0, G.cap - G.tn) : Infinity);
  const posKey = h => h.pts[0].join('.') + '|' + h.pts[1].join('.') + '|' + h.bar + '|' + (h.kir || '') + '|' + (h.ev || '') + '|' + h.off + '|' + (h.lk | 0) + (h.max5 ? 'm' : '') + (h.kl ? 'k' + h.kl.id : '');
  const less = (rem, i) => rem.slice(0, i).concat(rem.slice(i + 1));
  // Kalan zarlarla oynanabilecek en iyi tur: her oynanan zar 100 + zarın değeri sayılır. Böylece önce zar sayısı, sonra büyük zar öne geçer.
  const memo = new Map();
  function best(h, P, rem) {
    if (!rem.length) return 0;
    const key = P + rem.join('') + '|' + posKey(h), c = memo.get(key); if (c !== undefined) return c;
    let cap = 0, b = 0; for (const d of rem) cap += 100 + d;
    const tried = {};
    for (let i = 0; i < rem.length && b < cap; i++) {
      const d = rem[i]; if (tried[d]) continue; tried[d] = 1;
      const rest = less(rem, i);
      for (const m of movesFor(h, P, d)) {
        const k = after(h, P, m), r = 100 + d + (k.off[P] === ALL ? 0 : best(k, P, rest));
        if (r > b) { b = r; if (b === cap) break; }
      }
    }
    if (memo.size > 30000) memo.clear();
    memo.set(key, b); return b;
  }
  const diceDone = G => G.dice.rem.length === 0;
  // Kurala uygun ilk hamleler: en iyi tura götürenler. Son pulu toplayan hamle her zaman oynanır (tahtada tek pul kalmışken
  // toplayan bir zar varsa öteki sıra da aynı pulu toplar; sonuç değişmez).
  function legalFirst(h, P, rem) {
    const tot = best(h, P, rem), out = [], tried = {}; if (!tot) return out;
    for (let i = 0; i < rem.length; i++) {
      const d = rem[i]; if (tried[d]) continue; tried[d] = 1;
      const rest = less(rem, i);
      for (const m of movesFor(h, P, d)) { const k = after(h, P, m); if (k.off[P] === ALL || 100 + d + best(k, P, rest) === tot) out.push(m); }
    }
    return out;
  }
  // Tek pulla art arda oynanan zarlar: from hanesindeki pulun, kalan zarların birden çoğunu üst üste oynayarak varabildiği haneler.
  // Her adım o andaki kurala uygun bir hamledir (arayüz adımları sırayla oynar); böylece "iki zarın toplamı kadar ötedeki haneye
  // dokunma" tek dokunuşla olur. Dönen: { hedef hane: [{ f, t }, ...] }. Aynı haneye birden çok yol varsa arada kırma yapmayan,
  // sonra kısa olan seçilir. Tek zarla varılan haneler burada yer almaz.
  function combo(G, from) {
    const out = {}; if (G.done || G.between || G.cube.offer || !G.dice || diceDone(G) || gameWinner(G) >= 0) return out;
    const P = G.turn, hit = {};
    const go = (h, rem, cur, path, hits) => {
      if (path.length > 1) { const o = out[cur]; if (!o || hits < hit[cur] || (hits === hit[cur] && path.length < o.length)) { out[cur] = path; hit[cur] = hits; } }
      if (!rem.length || cur === OFF || h.off[P] === ALL) return;
      const seen = {};
      for (const m of legalFirst(h, P, rem)) {
        if (m.from !== cur || seen[m.to]) continue; seen[m.to] = 1;
        go(after(h, P, m), less(rem, rem.indexOf(m.die)), m.to, path.concat([{ f: m.from, t: m.to }]), hits + (m.hit ? 1 : 0));
      }
    };
    const h0 = bare(G); go(h0, G.dice.rem, from, [], 0);
    options(G).forEach(m => { if (m.from === from) delete out[m.to]; });
    return out;
  }
  // Oynanamayan pulun ya da hanenin nedeni; arayüz oyuncuya söyler. from: pulun hanesi (kırık pul için BAR), to: gidilmek istenen
  // hane (yalnız pula dokunulduysa null). Dönen: null (hamle oynanabilir) ya da { c: kod, ... }:
  //   'bar' önce kırık pul girmeli · 'yok' orada pulu yok · 'kilit' vur-kaç kilidi · 'yon' geriye gidilmez · 'uzak' zarlar oraya götürmez (n: adım)
  //   'ara' toplamı tutuyor ama ara hane kapalı · 'kapi' rakibin kapısı · 'bes' beşlik sınırı · 'demir' elde pul varken iç bölüme girilmez · 'ev' toplamak için hepsi içeride olmalı
  //   'geri' büyük zarla yalnız en gerideki pul toplanır · 'zorunlu' hamle tek başına olur ama öteki zarı oynanamaz bırakır
  //   'buyuk' zarlardan yalnız biri oynanabiliyor, büyük olan oynanmalı (d: o zar). list: zar zar nedenler [{ d, c }]
  function why(G, from, to) {
    const D = G.dice; if (!D || !D.rem.length || G.between || G.done) return null;
    const P = G.turn, h = bare(G), me = h.pts[P], op = h.pts[1 - P], rem = D.rem.filter((d, i, a) => a.indexOf(d) === i), ok = options(G);
    if (from !== BAR && (h.kir && h.kir[P]) > 0) return { c: 'bar' };
    if (from === BAR ? !h.bar[P] : !me[from]) return { c: 'yok' };
    if (from !== BAR && locked(G, from)) return { c: 'kilit' };
    if (to == null ? ok.some(m => m.from === from) : (ok.some(m => m.from === from && m.to === to) || !!combo(G, from)[to])) return null;
    const base = from === BAR ? -1 : from, low = lowest(h, P);
    let ds = rem;
    if (to != null && to !== OFF) {
      const n = to - base; if (n <= 0) return { c: 'yon' };
      if (rem.indexOf(n) < 0) { const sums = {}; for (let i = 0; i < D.rem.length; i++) { let t = D.rem[i]; for (let j = i + 1; j < D.rem.length; j++) { t += D.rem[j]; sums[t] = 1; } } return { c: sums[n] ? 'ara' : 'uzak', n: n }; }
      ds = [n];
    } else if (to === OFF) { ds = rem.filter(d => base + d >= 24); if (!ds.length) return low < HOME ? { c: 'ev' } : { c: 'uzak', n: 24 - base }; }
    const list = [];
    for (const d of ds) {
      const t = base + d; let c = null;
      if (demirde(h, P, from, t)) c = 'demir';
      else if (t <= 23) c = op[X(t)] >= 2 ? 'kapi' : op[X(t)] === 1 && h.ev && !h.ev[P] ? 'evkilit' : h.max5 && me[t] >= MAX_STACK ? 'bes' : null;
      else c = low < HOME ? 'ev' : (t !== 24 && low !== base) ? 'geri' : null;
      if (!c) {
        return best(h, P, D.rem) < 200 ? { c: 'buyuk', d: Math.max.apply(null, D.rem) } : { c: 'zorunlu', d: d };
      }
      list.push({ d: d, c: c });
    }
    return list.length ? { c: list[0].c, d: list[0].d, list: list } : null;
  }
  // Sırası gelen oyuncu katlayabilir mi: küp açık, zar atılmamış, oyunun ilk turu değil, küp ortada ya da kendisinde.
  const canDouble = G => !!G.rule.cube && !G.dice && !G.between && !G.done && G.tn > 0 && !G.cube.offer && G.cube.v < CUBE_MAX && (G.cube.own < 0 || G.cube.own === G.turn);
  // Maçı kazanmak için gereken puan.
  const need = (G, P) => G.target - G.players[P].score;
  // Sıradaki pul hamleleri (zar atılmışken).
  // İki-birin ikinci adımı: 2 ile 1 tam oynandı, çift seçilecek.
  const secim = G => !!G.dice && G.dice.acey === 'ilk' && !G.dice.rem.length && !G.done && !G.between && gameWinner(G) < 0;
  function options(G) {
    if (G.done || G.between || G.cube.offer || !G.dice || diceDone(G) || gameWinner(G) >= 0) return [];
    return legalFirst(G, G.turn, G.dice.rem);
  }
  function moves(G) {
    if (G.done) return [];
    if (G.between) return [{ f: -3, t: 0 }];
    if (G.cube.offer) return [{ f: -5, t: 0 }, { f: -6, t: 0 }];
    if (!G.dice) return canDouble(G) ? [{ f: -1, t: 0 }, { f: -4, t: 0 }] : [{ f: -1, t: 0 }];
    const seen = {}, out = [];
    for (const m of options(G)) { const k = m.from * 32 + m.to; if (!seen[k]) { seen[k] = 1; out.push({ f: m.from, t: m.to }); } }
    if (!out.length) { if (secim(G)) for (let n = 1; n <= 6; n++) out.push({ f: SECIM - n, t: 0 }); else out.push({ f: -2, t: 0 }); }   // tur açık bir "bitir" adımıyla kapanır
    return out;
  }
  // Jokerler: yalnız yapay zekâya karşı oynayan insan, kendi sırasında, her birini oyun başına bir kez kullanır. Stok ve bedel arayüzdedir
  // (çevrimiçi sürümde sunucu tutar). Yeniden at ve pas: zar atılmış, henüz hamle oynanmamışken. Kum ekle: sıra kendisindeyken her an.
  function jokerOk(G, f) {
    const P = G.turn, D = G.dice, J = G.rule.jok, U = G.jk && G.jk[P];
    if (!J || !U || G.done || G.between || G.cube.offer || G.players[P].type !== 'human' || G.players[1 - P].type !== 'ai') return false;
    const fresh = !!D && D.rem.length === (D.kind === 'd' ? 4 : 2);
    if (f === JOKERS.re) return J.re && !U.re && fresh;
    if (f === JOKERS.pas) return J.pas && !U.pas && fresh;
    if (f === JOKERS.kum) return J.kum && !U.kum && G.cap > 0;
    return false;
  }
  const legal = (G, m) => !!m && (m.f <= SECIM - 1 ? secim(G) && m.f >= SECIM - 6 : m.f <= -7 ? jokerOk(G, m.f) : moves(G).some(x => x.f === m.f && x.t === m.t));
  // Bir zar takımıyla P'nin kırabileceği pulların, P'nin kendi yoluyla haneleri.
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
  const hitTargets = G => (G.dice && !diceDone(G) ? hitSpots(G, G.turn, G.dice.rem).map(t => X(t)) : []);
  // P'nin açıkta duran tek pullarından, rakibin bir sonraki atışta kırabilecekleri; P'nin kendi yoluyla haneleri.
  // Yalnız tek bir çiftle (36 atışın biri) kırılabilen pul sayılmaz. Çiftlerde arama, hedef hanelere ulaşabilen pullarla sınırlıdır:
  // çiftin dört hamlesi aynı uzunlukta olduğu için bir pulun kırabileceği haneler, önündeki 1-4 adımlık duraklardır.
  function threats(G, P) {
    const w = {}, op = 1 - P, mine = G.pts[P], blots = [];
    for (let p = 0; p < 24; p++) if (mine[p] === 1) blots.push(p);
    if (!blots.length || gameWinner(G) >= 0) return [];
    const h0 = bare(G); h0.lk = 0;   // kilit yalnız sırası gelen oyuncunundur; rakibin gelecek turunda geçmez
    for (let a = 6; a >= 1; a--) for (let b = a; b >= 1; b--) {
      if (a !== b) { for (const t of hitSpots(h0, op, [a, b])) w[X(t)] = (w[X(t)] || 0) + 2; continue; }
      for (const t of doubleHits(h0, op, a)) w[X(t)] = (w[X(t)] || 0) + 1;
    }
    return Object.keys(w).filter(k => w[k] >= 2).map(Number);
  }
  // Çift zarla (d, dört hamle) P'nin kırabileceği haneler; P'nin kendi yoluyla. Her pul tek başına yürütülür: ara durakların hepsi
  // açık olmalıdır (kapıya basılmaz; ara durakta rakibin tek pulu varsa o da kırılır). Kırık pul varsa önce onlar girer.
  function doubleHits(h, P, d) {
    const out = {}, th = h.pts[1 - P], me = h.pts[P], nb = h.bar[P]; let left = 4;
    const open = t => th[X(t)] < 2, blot = t => th[X(t)] === 1;
    if (nb) {
      if (!open(d - 1)) return [];
      if (blot(d - 1)) out[d - 1] = 1;
      left -= nb; if (left <= 0) return Object.keys(out).map(Number);
      for (let k = 1, t = d - 1 + d; k <= left && t <= 23 && open(t); k++, t += d) if (blot(t)) out[t] = 1;
    }
    for (let p = 0; p < 24; p++) if (me[p]) for (let k = 1, t = p + d; k <= left && t <= 23 && open(t); k++, t += d) if (blot(t)) out[t] = 1;
    return Object.keys(out).map(Number);
  }

  // ---------- Oyunun ilerlemesi ----------
  // Açılışta atılan birer zar (G.open) yalnız kimin başlayacağını belirler; başlayan oyuncu iki zarı yeniden atar. Çiftte dört hamle olur.
  function roll(G) {
    let a, b;
    if (Rules.cheat) { a = Rules.cheat[0]; b = Rules.cheat[1]; Rules.cheat = null; G.rolls += 2; }
    else { a = nextDie(G); b = nextDie(G); }
    G.turn = G.roller; G.open = null; G.plan = null; G.th = 0; G.lk = 0; G.headOut = 0;
    // Şablonun zar biçimi. Çiftte aynı sayı dört kez oynanır (Gulbaha'nın merdiveni yok): tek = 1 arayüze tek basamak çizdirir.
    // rem her iki biçimde de kalan zarların listesidir; cnt çiftte rem.length ile aynı tutulur.
    G.dice = a === b ? { kind: 'd', start: a, v: a, cnt: 4, tek: 1, rem: [a, a, a, a] } : { kind: 'n', a: Math.max(a, b), b: Math.min(a, b), rem: [Math.max(a, b), Math.min(a, b)] };
    if (a === b) { G.cift[G.roller]++; G.dice.ters = 0; }   // çift: dördü oynanırsa tersi gelebilir
  }
  function endTurn(G) {
    const D = G.dice;
    G.mv[G.roller]++; G.tn++;
    G.lastDice = D.kind === 'n' ? [D.a, D.b, G.roller] : [D.start, D.start, G.roller];
    G.roller = 1 - G.roller; G.turn = G.roller; G.dice = null; G.plan = null; G.lk = 0;
  }
  // Puan: tek oyun 1; mars 2 (kazanan bitirdiğinde rakip hiç pul toplamamış).
  const gamePoints = (G, w) => { if (!(G.off[w] === ALL && G.off[1 - w] === 0)) return 1; const L = 1 - w; let geri = G.bar[L] > 0; for (let p = 0; p < 6 && !geri; p++) if (G.pts[L][p]) geri = true; return geri ? 3 : 2; };   // büyük mars: elde, kırıkta ya da giriş bölümünde pulu var
  // Oyunu kapatır: puan küple çarpılır; bırakılan oyun küpün o andaki değeri kadar sayılır.
  function finish(G, w, base, info) {
    const drop = !base, pts = drop ? G.cube.v : base * G.cube.v;   // base: 1, mars 2; bırakılan oyunda 0
    G.players[w].score += pts; G.won[w]++; if (base >= 2) { G.mars[w]++; info.tm = true; } if (base === 3) { G.kapili[w]++; info.km = true; } if (info.cap) G.kum[w]++; if (G.cube.v >= 4) G.kup4[w]++;
    info.win = w; info.pts = pts; info.base = base; info.cube = G.cube.v; G.plan = null; G.lk = 0;
    const end = { w: w, pts: pts, base: base, cube: G.cube.v, tm: !!info.tm, km: !!info.km, cap: !!info.cap, yol: [pips(G, 0), pips(G, 1)] };
    if (G.players[w].score >= G.target) { G.done = true; G.winner = w; G.end = end; G.endPts = pts; }
    else { G.between = end; G.turn = w; }
  }
  // Turu kapatır (bitir adımı ya da pas jokeri): kalan zar yanar, sıra geçer; kum saati dolduysa oyun biter.
  function closeTurn(G, P, info) {
    const D = G.dice, tam = !D.rem.length, el = G.bar[P] - G.kir[P];
    if (D.kind === 'd' && D.ters === 0 && tam && el === 0 && gameWinner(G) < 0) {   // çiftin dördü oynandı, elde pul yok: tersi dört kez
      const n = 7 - D.start; G.dice = { kind: 'd', start: n, v: n, cnt: 4, tek: 1, rem: [n, n, n, n], ters: 1, ilk: D.start }; G.plan = null; info.ters = n; return;
    }
    const yine = D.kind === 'd' && D.ters === 1 && tam && !(G.kl && G.kl.ayaz);   // tersinin de dördü oynandı: aynı oyuncu yeniden atar
    info.left = D.rem.length; endTurn(G); info.pass = 'turn';
    if (yine) { G.roller = P; G.turn = P; info.yine = true; }
    if (G.cap && G.tn >= G.cap) { info.cap = true; finish(G, capWinner(G, P), 1, info); }
  }
  // Adımı uygular; arayüzün göstereceği bilgiyi döndürür.
  function play(G, m) {
    const P = G.turn, info = { seat: P, f: m.f, t: m.t };
    if (m.f === -3) { if (!G.between) return null; setup(G, G.between.w); info.next = true; }
    else if (m.f === -4) { if (!canDouble(G)) return null; G.cube.offer = { by: P }; G.katla[P]++; G.turn = 1 - P; G.plan = null; info.offer = G.cube.v * 2; }
    else if (m.f === -5) {
      const o = G.cube.offer; if (!o || G.done) return null;
      G.cube.v = Math.min(CUBE_MAX, G.cube.v * 2); G.cube.own = P; G.cube.offer = null; G.turn = o.by;
      info.take = G.cube.v;
    }
    else if (m.f === -6) { const o = G.cube.offer; if (!o || G.done) return null; G.cube.offer = null; G.birak[P]++; info.drop = true; finish(G, o.by, 0, info); }
    else if (m.f === -1) { if (G.dice || G.between || G.done || G.cube.offer) return null; roll(G); info.roll = true; info.dbl = G.dice.kind === 'd'; }
    else if (m.f <= SECIM - 1 && m.f >= SECIM - 6) {   // iki-bir: seçilen çift dört kez oynanır
      if (!secim(G)) return null; const n = SECIM - m.f;
      G.dice = { kind: 'd', start: n, v: n, cnt: 4, tek: 1, rem: [n, n, n, n], acey: 'cift' }; G.plan = null; info.secim = n;
    }
    else if (m.f === -2) {
      const D = G.dice; if (!D || G.between || G.done || secim(G)) return null;
      closeTurn(G, P, info);
    }
    else if (m.f <= -7) {
      if (!jokerOk(G, m.f)) return null;
      const U = G.jk[P]; G.jok[P]++; G.plan = null;
      if (m.f === JOKERS.re) { U.re = 1; info.joker = 're'; roll(G); info.roll = true; info.dbl = G.dice.kind === 'd'; }
      else if (m.f === JOKERS.pas) { U.pas = 1; info.joker = 'pas'; closeTurn(G, P, info); }
      else { U.kum = 1; info.joker = 'kum'; G.cap += KUM_ADD; info.add = KUM_ADD; }
    } else {
      let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
      if (!pick) return null;
      const D = G.dice;
      info.hit = moveOn(G, P, pick); info.die = pick.die;
      D.rem.splice(D.rem.indexOf(pick.die), 1); if (D.kind === 'd') D.cnt = D.rem.length;
      if (info.hit) { G.kirma[P]++; if (++G.th === 2) { G.cifte[P]++; info.cifte = true; } }
      if (!G.a6[P] && sixPrime(G, P)) { G.a6[P] = 1; G.alti[P]++; info.alti = true; }   // altı kapı: oyun başına bir kez sayılır
      const w = gameWinner(G);
      if (w >= 0) { G.mv[G.roller]++; finish(G, w, gamePoints(G, w), info); }
    }
    G.ply++; G.last = { f: m.f, t: m.t };
    return info;
  }
  const result = G => ({ winner: G.done ? G.winner : null, why: 'hedef' });

  // ---------- Rakip ----------
  // SHOT[d]: d hane gerideki bir pulun 36 atıştan kaçında o haneye gelebileceği (aradaki kapılar hesaba katılmaz). 12'den uzağı yalnız çiftlerle olur.
  const SHOT = [0, 11, 12, 14, 15, 15, 17, 6, 6, 5, 3, 2, 3], FAR = { 15: 1, 16: 1, 18: 1, 20: 1, 24: 1 };
  const shot = d => (d <= 12 ? SHOT[d] : FAR[d] || 0);
  // Toplamaya kalan yol: kırık pul 25 sayılır.
  function pips(h, P) { let s = h.bar[P] * 25; const a = h.pts[P]; for (let p = 0; p < 24; p++) s += a[p] * (24 - p); return s; }
  // Karşılaşma sürüyor mu: iki tarafın en gerideki pulları birbirini geçmediyse pullar hâlâ kırılabilir; geçtiyse oyun yarışa döner.
  const yuksek = (h, P) => { if (h.bar[P]) return 24; const a = h.pts[P]; for (let p = 23; p >= 0; p--) if (a[p]) return p; return -1; };
  const contact = h => lowest(h, 0) < yuksek(h, 1) || lowest(h, 1) < yuksek(h, 0);   // yol ortak: biri ötekinin gerisinde pul tutuyorsa temas sürer
  // P'nin en az bir pulunu oynatabildiği zar değerlerinin sayısı (0-6). Kırık pul varken yalnız giriş haneleri sayılır.
  function mobility(h, P) {
    const me = h.pts[P], th = h.pts[1 - P]; let n = 0;
    if (h.bar[P]) { for (let d = 1; d <= 6; d++) if (th[24 - d] < 2 && !(h.max5 && me[d - 1] >= MAX_STACK)) n++; return n; }
    const low = lowest(h, P), canOff = low >= HOME;
    for (let d = 1; d <= 6; d++) {
      let ok = false;
      for (let p = low; p < 24 && !ok; p++) { if (!me[p]) continue; const t = p + d; ok = t <= 23 ? th[X(t)] < 2 && !(h.max5 && me[t] >= MAX_STACK) : canOff && (t === 24 || low === p); }
      if (ok) n++;
    }
    return n;
  }
  // Konumun P için değeri (klasik tavla; büyük iyi). Temel ölçü yol farkıdır (rakibin kalan yolu eksi benimki). Karşılaşma sürerken:
  // kurduğum kapılar (iç bölümdekiler daha değerli), rakibin iç bölümündeki çapam, yan yana kapı dizisi (duvar) iyidir; rakibin ulaşabildiği
  // açık pullarım kötüdür (kırılırsam kaybedeceğim yol, rakibin iç bölümü kapalıysa daha da kötü); rakibin kırık pulu, benim iç bölümüm
  // kapalıysa iyidir, benim kırık pulum kötüdür; benim ulaşabildiğim açık rakip pulları biraz iyidir.
  // g = X(p): aynı hanenin rakibin yolundaki sırası (bu oyunda aynısı). Rakibin o haneye gelebilecek pulları, kendi yolunda g'den geride duranlardır.
  function evaluate(h, P) {
    const op = 1 - P, me = h.pts[P], th = h.pts[op];
    if (h.off[P] === ALL) return 1e6 + (h.off[op] === 0 ? 1e5 : 0);
    if (h.off[op] === ALL) return -1e6 - (h.off[P] === 0 ? 1e5 : 0);
    let sc = pips(h, op) - pips(h, P);
    if (!contact(h)) return sc + 0.6 * (h.off[P] - h.off[op]) - 0.3 * gaps(h, P);
    let myHome = 0, opHome = 0, run = 0, wall = 0;
    for (let p = 0; p < 6; p++) { if (me[p] >= 2) myHome++; if (th[p] >= 2) opHome++; }   // yol ortak: kırık pulun girişini giriş bölümündeki kapılar tıkar
    for (let p = 0; p < 24; p++) {
      const n = me[p];
      if (n >= 2) {
        run++; if (run > wall) wall = run;
        sc += p >= HOME ? W.HOMEPT : p < 6 ? W.ANCH : W.PT;
        if (n > 4) sc -= 0.25 * (n - 4);   // tek hanede yığılma
      } else {
        run = 0;
        if (n === 1) {
          const g = X(p); let safe = 1;
          for (let q = -1; q < g; q++) { const c = q < 0 ? h.bar[op] : th[q]; if (c) safe *= 1 - shot(g - q) / 36; }
          sc -= W.BLOT * (1 - safe) * (p + 1 + W.JAIL * opHome);
        }
      }
      const m = th[p];
      if (m === 1) {
        const g = X(p); let safe = 1;   // rakibin p hanesi benim yolumda g
        for (let q = -1; q < g; q++) { const c = q < 0 ? h.bar[P] : me[q]; if (c) safe *= 1 - shot(g - q) / 36; }
        sc += W.SHOT * (1 - safe) * (p + 1);
      }
    }
    if (wall >= 3) sc += W.PRIME * (wall - 2) * (wall - 1) / 2;
    sc += h.bar[op] * (1 + W.JAIL * myHome) - h.bar[P] * (1 + W.JAIL * opHome);
    return sc;
  }
  // Yarışta toplama düzeni: iç bölümdeki boş haneler (pul yığılırsa zar boşa gider).
  function gaps(h, P) { const a = h.pts[P]; let n = 0, seen = false; for (let p = HOME; p < 24; p++) { if (a[p]) seen = true; else if (seen) n++; } return n; }
  // Bir zar takımıyla oynanabilecek bütün kurala uygun turlar, varılan konuma göre teklenmiş. Son pulu toplayan tur da (oyunu kaybettirir)
  // öteki turlarla birlikte döner; değerlendirme onu en başa alır.
  function allPlays(h, P, dice) {
    const out = {}, seen = {};
    (function rec(s, rem, seq) {
      const L = rem.length && s.off[P] !== ALL ? legalFirst(s, P, rem) : [];
      if (!L.length) { const k = posKey(s); if (!out[k]) out[k] = { S: s, moves: seq }; return; }
      for (const m of L) {
        const n = after(s, P, m), rest = less(rem, rem.indexOf(m.die)), key = posKey(n) + '|' + rest.join('');
        if (seen[key]) continue;
        seen[key] = 1; rec(n, rest, seq.concat([m]));
      }
    })(bare(h), dice.slice(), []);
    return Object.keys(out).map(k => out[k]);
  }
  // Bütün turu (kalan zarları) birlikte arar; en iyi sonuca giden adım sırasını döndürür.
  function planTurn(G, noise, rnd, force) {
    const P = G.turn, plays = allPlays(G, P, G.dice.rem);
    if (!plays.length || !plays[0].moves.length) return [];
    let bestP = plays[0], bv = -Infinity;
    const left = capLeft(G) - 1;
    F = force == null ? null : force;
    for (const pz of plays) { const v = evaluate(pz.S, P, left) + rnd() * noise; if (v > bv) { bv = v; bestP = pz; } }
    F = null;
    return bestP.moves.map(m => ({ f: m.from, t: m.to }));
  }
  // Benzetimli tur seçimi (üst seviyelerin gücü; seviye tablosunda mc: [aday sayısı, benzetim sayısı]). Değerlendirmesi en yüksek adaylar, hepsi
  // aynı zar dizileriyle oyunun sonuna kadar oynatılır; ortalama puanı en iyi olan seçilir. Aynı zarlar adaylar arasındaki farkı şansın gürültüsünden
  // ayırır. Zar yalnız benzetimin içinde çekilir; oyunun gerçek zarına (nextDie) dokunmaz, rakibin zarı da oyuncunun zarı da değişmez.
  function planTurnMC(G, rnd, force, nC, nR) {
    const P = G.turn, plays = allPlays(G, P, G.dice.rem);
    if (!plays.length || !plays[0].moves.length) return [];
    const left = capLeft(G) - 1;
    F = force == null ? null : force;
    for (const pz of plays) pz.v = evaluate(pz.S, P, left) + rnd() * NOISE;
    F = null;
    plays.sort((a, b) => b.v - a.v);
    const C = plays.slice(0, nC); let bi = 0;
    if (C.length > 1) {
      const seeds = []; for (let i = 0; i < nR; i++) seeds.push(Math.floor(rnd() * 4294967296) >>> 0);
      let bv = -Infinity;
      C.forEach((pz, ci) => {
        let e = 0;
        if (pz.S.off[P] === ALL) e = nR * (pz.S.off[1 - P] === 0 ? 2 : 1);   // bu plan pullarımı bitiriyor: oyunu kazandırır
        else for (let i = 0; i < nR; i++) {
          let x = seeds[i]; const s = bare(pz.S); s.tn = G.tn + 1; s.cap = G.cap; s.max5 = !!G.max5;
          const r = rollout(s, 1 - P, () => rnd32(x++)); e += P === 0 ? r : -r;
        }
        const v = e / nR + pz.v * 1e-3;   // eşitlikte değerlendirmesi yüksek olan
        if (v > bv) { bv = v; bi = ci; }
      });
    }
    return C[bi].moves.map(m => ({ f: m.from, t: m.to }));
  }
  // ---------- Benzetim: kazanma şansı ve küp ----------
  // Benzetim için hızlı tur: zarlar tek tek, her seferinde değerlendirmesi en yüksek hamle seçilerek oynanır; konum yerinde değişir, kural
  // önbelleği kullanılmaz. Ayrı zarlarda iki sıra da denenir: daha çok zar oynatan, eşitlikte değerlendirmesi yüksek olan sıra kalır.
  // Bütün turu arayan gerçek rakipten zayıftır, "yalnız biri oynanabiliyorsa büyük zar" inceliğine ve vur-kaç yasağına bakmaz;
  // iki taraf da aynı biçimde oynadığı için kazanma oranı tahmini yeterince dengelidir.
  function unmove(h, P, m, hit) {
    if (m.to === OFF) h.off[P]--; else { h.pts[P][m.to]--; if (hit) { h.pts[1 - P][X(m.to)] = 1; h.bar[1 - P]--; } }
    if (m.from === BAR) h.bar[P]++; else h.pts[P][m.from]++;
  }
  function greedy(s, P, dice, left) {
    let n = 0;
    for (let i = 0; i < dice.length; i++) {
      const ms = movesFor(s, P, dice[i]); if (!ms.length) continue;
      let bm = ms[0], bv = -Infinity;
      if (ms.length > 1) for (const m of ms) { const hit = moveOn(s, P, m), v = evaluate(s, P, left); unmove(s, P, m, hit); if (v > bv) { bv = v; bm = m; } }
      moveOn(s, P, bm); n++;
      if (s.off[P] === ALL) break;
    }
    return n;
  }
  const copyTo = (s, k) => { for (let p = 0; p < 24; p++) { s.pts[0][p] = k.pts[0][p]; s.pts[1][p] = k.pts[1][p]; } s.bar[0] = k.bar[0]; s.bar[1] = k.bar[1]; s.off[0] = k.off[0]; s.off[1] = k.off[1]; };
  function fastTurn(s, P, a, b, left) {
    if (a === b) { greedy(s, P, [a, a, a, a], left); return; }
    const k = { pts: [s.pts[0].slice(), s.pts[1].slice()], bar: s.bar.slice(), off: s.off.slice(), lk: 0, vk: false, max5: s.max5 };
    const n1 = greedy(s, P, a > b ? [a, b] : [b, a], left);
    const n2 = greedy(k, P, a > b ? [b, a] : [a, b], left);
    if (n2 > n1 || (n2 === n1 && evaluate(k, P, left) > evaluate(s, P, left))) copyTo(s, k);
  }
  // Konumu, sırası gelen oyuncunun atışından başlayarak sonuna kadar küpsüz oynatır.
  // 0. oyuncu için puanı döndürür: kazanırsa +1 (mars +2), kaybederse eksi. Pullarını ilk bitiren kazanır.
  function rollout(h, turn, rnd) {
    const s = bare(h), cap = s.cap || 1e9; s.lk = 0; s.vk = false; let P = turn;
    for (let i = 0; i < 2000; i++) {
      fastTurn(s, P, 1 + Math.floor(rnd() * 6), 1 + Math.floor(rnd() * 6), cap - s.tn - 1);
      if (s.off[P] === ALL) { const v = s.off[1 - P] === 0 ? 2 : 1; return P === 0 ? v : -v; }
      if (++s.tn >= cap) return capWinner(s, P) === 0 ? 1 : -1;
      P = 1 - P;
    }
    return 0;
  }
  // n benzetimin toplamı: { n, w: 0. oyuncunun kazandığı oyun, e: 0. oyuncunun puan toplamı }. Yalnız tur başında (zar atılmamışken) anlamlıdır.
  function sample(G, n, rnd) {
    rnd = rnd || Math.random; let w = 0, e = 0;
    for (let i = 0; i < n; i++) { const r = rollout(G, G.roller, rnd); if (r > 0) w++; e += r; }
    return { n: n, w: w, e: e };
  }
  // P'nin küpsüz beklenen puanı (tahmin). Dalgın turda tahmin kayar: yanlış katlar, yanlış kabul eder.
  function cubeView(G, P, rnd, slip) {
    const sm = sample(G, Rules.CUBE_N, rnd); let e = sm.e / sm.n; if (P === 1) e = -e;
    if (rnd() < slip) e += (rnd() - 0.5) * CUBE_WILD;
    return e;
  }
  // Sırası gelen oyuncu katlamalı mı. Küp ölüyse (kazanmak zaten maçı getiriyorsa) katlamaz; kaybedince maç zaten gidiyorsa hemen katlar.
  function wantsDouble(G, rnd, slip) {
    const P = G.turn; if (!canDouble(G)) return false;
    if (G.cube.v >= need(G, P)) return false;
    if (G.cube.v >= need(G, 1 - P)) return true;
    if (evaluate(G, P) < CUBE_GATE) return false;
    const e = cubeView(G, P, rnd, slip); return e >= DBL_LO && e <= DBL_HI;
  }
  // Katlama önerisine yanıt. Bırakmak maçı kaybettiriyorsa her zaman kabul edilir.
  function cubeReply(G, rnd, slip) {
    const P = G.turn, by = G.cube.offer.by;
    if (G.cube.v >= need(G, by)) return { f: -5, t: 0 };
    const e = cubeView(G, P, rnd, slip);
    return { f: e >= TAKE ? -5 : -6, t: 0 };
  }
  // İnsan oyuncuya küp ipucu: 'katla' | 'bekle' | 'kabul' | 'birak'.
  function cubeHint(G) {
    if (G.cube.offer) return cubeReply(G, Math.random, 0).f === -5 ? 'kabul' : 'birak';
    return wantsDouble(G, Math.random, 0) ? 'katla' : 'bekle';
  }

  // Rakibin (ya da vekil oyuncunun) sıradaki adımı. o: { slip } verilmezse oyunun kendi ayarı kullanılır.
  // Tur bir kez planlanır (G.plan); sonraki çağrılar planın sıradaki adımını verir.
  // İki-birden sonra hangi çift: her çiftin en iyi dört hamlesinden sonraki konum değeri; dördü de oynanabilen çift yeniden atış
  // kazandırdığı için öne alınır (prototipin aiPick'i gibi).
  function aiPick(G, rnd, noise, force) {
    const P = G.turn; let bn = 6, bv = -Infinity;
    for (let n = 1; n <= 6; n++) {
      const plays = allPlays(G, P, [n, n, n, n]); let v = -Infinity, dort = false;
      for (const pz of plays) { const e = evaluate(pz.S, P, force); if (e > v) v = e; if (pz.moves.length === 4) dort = true; }
      if (!plays.length) v = evaluate(G, P, force);
      v += (dort ? 40 : 0) + (rnd() - 0.5) * noise;
      if (v > bv) { bv = v; bn = n; }
    }
    return bn;
  }
  function aiMove(G, rnd, o) {
    rnd = rnd || Math.random;
    const slip = o ? o.slip : G.slip, force = o ? o.force : G.force;
    if (G.between) return { f: -3, t: 0 };
    if (G.cube.offer) return cubeReply(G, rnd, slip);
    if (!G.dice) return wantsDouble(G, rnd, slip) ? { f: -4, t: 0 } : { f: -1, t: 0 };
    if (secim(G)) return { f: SECIM - aiPick(G, rnd, rnd() < slip ? Rules.WILD : NOISE, force), t: 0 };
    if (!G.plan || !G.plan.length || !legal(G, G.plan[0])) {
      if (!options(G).length) return { f: -2, t: 0 };
      const dalgin = rnd() < slip, mc = o ? o.mc : G.mc;
      G.plan = mc && !dalgin ? planTurnMC(G, rnd, force, mc[0], mc[1]) : planTurn(G, dalgin ? Rules.WILD : NOISE, rnd, force);
      if (!G.plan.length || !legal(G, G.plan[0])) { const m = options(G)[0]; G.plan = [{ f: m.from, t: m.to }]; }
    }
    return G.plan.shift();
  }
  const hint = G => (G.dice && !G.between && !G.cube.offer ? (planTurn(G, 0, Math.random)[0] || null) : null);
  // Şablon sözleşmesinin kalan işlevleri (arayüz ve ortak sınamalar için).
  const reach = (G, p) => { const s = {}; options(G).forEach(m => { if (m.from === p) s[m.to] = 1; }); return Object.keys(s).map(Number); };
  const canPass = (G, n) => !!G.dice && !G.between && !G.done && n === 0;   // tur yalnız oynanacak hamle kalmayınca kapanır: oynanabilen zar oynanır
  function allHome(G, P) { if (G.bar[P]) return false; for (let p = 0; p < HOME; p++) if (G.pts[P][p]) return false; return true; }
  function bestMove(G, look, rnd) {
    const pl = G.dice && !G.between ? planTurn(G, 0, rnd || Math.random) : [], m = pl[0]; if (!m) return null;
    let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
    return pick;
  }

  Object.assign(Rules, { X, SECIM, secim, aiPick, HOME, ALL, OFF, BAR, START, LIGS, STAGES, TRAIN, UNLOCK, JOKERS, KUM_ADD, MAX_STACK, jokerOk, create, valid, seat, over, setup, options, moves, legal, reach, canPass, diceDone, play, bestMove, allHome, result, gamePoints, gameWinner,
    movesFor, locked, legalFirst, after, bare, combo, why, sixPrime, best, hitTargets, threats, pips, contact, mobility, evaluate, capWinner, capLeft, allPlays, planTurn, planTurnMC, aiMove, hint, lite, canDouble, need, rollout, sample, wantsDouble, cubeReply, cubeHint });
  if (typeof module !== 'undefined') module.exports = Rules; else root.Rules = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
