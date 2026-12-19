'use strict';
// JACQUET · kurallar. Arayüzden bağımsızdır: tarayıcıda, benzetimde (tools/sim.js) ve ileride sunucuda aynı dosya çalışır.
// Bütün denge sayıları dosyanın başında durur.
//
// Oyun (kırmasız Fransız tavlası, geleneksel, kamu malı; kaynak ve kararlar: docs/jacquet.md):
//  · Her oyuncunun 15 pulu kendi baş hanesinde (konum 0) durur. İki taraf da AYNI yönde dolaşır ve pullarını son altı hanede (18-23) toplar.
//    Başlar çapraz köşelerdedir: oyuncunun p konumu rakibin sayımında (p + 12) % 24'tür.
//  · Baştan çıkan ilk pul ulaktır. Ulak son çeyreğe (18-23) varana kadar başka pul oynayamaz.
//  · Kırma yoktur. Tek pul haneyi tutar; rakibin pulu olan haneye girilmez, üstünden geçilir.
//  · Çift zar dört kez oynanır (merdiven yok). Oynanabilen en çok zar oynanır; yalnız biri oynanabiliyorsa büyük olan. Oynanamayan zar yanar.
//  · Tıkaç: yan yana altı hane. İki yasak: rakibin yoldaki (ya da henüz çıkmamış ilk) ulağının önüne tıkaç kurulamaz; kendi ilk çeyreğinin altı hanesi
//    ancak rotanın son hanesi (23) de tutuluyorsa birlikte tutulabilir.
//  · Puan: rakip en az bir pul topladıysa 1; hiç toplayamadıysa çift oyun (mars), 2.
// Liglere göre ULAK KURALI (bu uygulamanın eklediği, oyunun kendi kuralından türeyen dört basamak; G.rule.ulak):
//    tek    Basit: klasik Jacquet.
//    cift   Orta:  baştan çıkan ilk iki pul ulaktır; ikisi de varmadan baş açılmaz.
//    oncu   Zor:   öteki pullar ulak çıkar çıkmaz oynar ama ulağın o an bulunduğu çeyreğin ötesine konamaz; ulak varınca sınır kalkar.
//    kafile Usta:  her ulak varınca baştan 4 pul çıkma hakkı doğar; hak bitince baştan çıkan pul yeni ulak olur, o varana kadar baş kilitlenir (3 ulak + 12 pul).
//  · Yoldaki ulak hanede tek başına durur: ulak kendi pulunun olduğu haneye konamaz (son çeyreğe varış hariç), kendi pulların da ulağın hanesine konamaz.
//
// Konumlar: her oyuncu kendi yolunu 0'dan (baş) 23'e sayar. G.pts[P][p] ulakları da sayar; G.road[P] yoldaki ulakların haneleridir (o hanede tek pul vardır).
// G.arr[P] varan ulak sayısı, G.out[P] baştan çıkan sıradan pul sayısıdır.
// Bir hamle tek adımdır ({ f, t }): f ≥ 0 pulu f konumundan t konumuna götürür (t = 24: toplama); f = -1 zar atar; f = -2 turu bitirir
// (oynanacak hamle kalmadı); f = -3 maç içinde sıradaki oyunu başlatır. Sıra G.turn'dedir; zarı atan G.roller'dır.
// Zar tohumludur (G.seed, G.rolls): aynı durum aynı zarı verir, böylece kural dosyası sunucuda hamleyi doğrulayabilir.
// UYARI: tohum istemcide durduğu sürece çevrimiçi maçta gelecek zarlar hesaplanabilir; gerçek yayında zarı sunucu atmalıdır.
(function (root) {
  const HOME = 18, ALL = 15, KAFILE = 4, ULAK_SAYI = { tek: 1, cift: 2, oncu: 1, kafile: 3 };
  // Ligler. auto: zar kendiliğinden atılır. marks: oynanabilen pullar işaretlenir. tell: "Sıra sende" bildirimi.
  // manual, pass, head: Gulbaha sözleşmesinden kalan alanlar; Jacquet'de hep kapalıdır (tur kendiliğinden biter, oynanamayan zar yanar, baştan çıkışı ulak kuralı yönetir).
  // ghosts: seçilen pulun gidebileceği haneler gösterilir. hint: ipucu bedeli (inci). ulak: ligin ulak kuralı.
  // Maçın biteceği puan seviyededir (STAGES.target). Bir oyun yaklaşık 95 atış sürdüğü için hedefler küçüktür (ölçüm: docs/jacquet.md).
  const LIGS = [null,
    { name: 'Basit', desc: 'Tek Ulak: klasik Jacquet. Baştan çıkan ilk pul ulağındır; o son çeyreğe varana kadar başka pul oynayamaz. 2 ve 3 puanlık maçlar. Zar kendiliğinden atılır, oynanabilen pullar işaretlenir, sıran gelince haber verilir. Süre yok. İstersen maç başına inciyle yapay zeka yardımı alırsın (yardımla kazanılan maç ödül vermez).', auto: true, marks: true, tell: true, manual: false, pass: 0, head: 0, ghosts: true, hint: 1, ulak: 'tek' },
    { name: 'Orta', desc: 'Çifte Ulak: baştan çıkan ilk iki pul ulaktır; ikisi de son çeyreğe varmadan baş açılmaz. 3 puanlık maç. Zarı sen atarsın, pullar işaretlenmez. Süre başlar. İstersen inciyle yardım alırsın (yardımla kazanılan maç ödül vermez).', auto: false, marks: false, tell: false, manual: false, pass: 0, head: 0, ghosts: true, hint: 1, ulak: 'cift' },
    { name: 'Zor', desc: 'Öncü Ulak: pulların ulağı beklemez, peşinden gelir; ama hiçbir pulun ulağın o an bulunduğu çeyreği geçemez. Ulak son çeyreğe varınca sınır kalkar. 4 puanlık maç (istersen 2 puanlık kısa maç). Süre kısalır, ipucu pahalanır, yardım alınamaz.', auto: false, marks: false, tell: false, manual: false, pass: 0, head: 0, ghosts: true, hint: 2, ulak: 'oncu' },
    { name: 'Usta', desc: 'Üç Kafile: her ulak yalnız dört pulun yolunu açar. Dört hak bitince baştan çıkan pul yeni ulağın olur ve o varana kadar baş kilitlenir. 5 puanlık maç (istersen 3 ya da 2 puanlık kısa maç). Gidilecek haneler gösterilmez, süre daha da kısalır, rakip bir tur ileriyi hesaplar.', auto: false, marks: false, tell: false, manual: false, pass: 0, head: 0, ghosts: false, hint: 3, ulak: 'kafile' }];
  // fee: giriş ücreti (akçe). ai: rakibin görünen güç sınıfı. sure: bir zar sayısını oynamak için süre (sn), 0 ise süre yok.
  // slip: rakibin dalgın oynadığı adım oranı (o adımda rastgele bir geçerli hamle). derin: rakibin, rakip atışlarının hepsine verilecek en iyi yanıtla
  // tarttığı aday plan sayısı (0: yalnız kendi turuna bakar). look: sözleşme alanı; rakip her zaman bütün turunu planlar.
  const STAGES = [null,
    { name: 'Çırak', target: 2, lig: 1, fee: 10, ai: 'kolay', sure: 0, look: 2, slip: 0.6, derin: 0 }, { name: 'Yaya Ulak', target: 2, lig: 1, fee: 25, ai: 'kolay', sure: 0, look: 2, slip: 0.42, derin: 0 }, { name: 'Atlı Ulak', target: 3, lig: 1, fee: 50, ai: 'normal', sure: 0, look: 2, slip: 0.3, derin: 0 },
    { name: 'Menzil', target: 3, lig: 2, fee: 100, ai: 'normal', sure: 60, look: 2, slip: 0.24, derin: 0 }, { name: 'Konak', target: 3, lig: 2, fee: 200, ai: 'normal', sure: 50, look: 2, slip: 0.19, derin: 0 }, { name: 'Han', target: 3, lig: 2, fee: 400, ai: 'zor', sure: 40, look: 2, slip: 0.15, derin: 0 },
    { name: 'Derbent', target: 4, lig: 3, fee: 800, ai: 'zor', sure: 40, look: 2, slip: 0.12, derin: 0 }, { name: 'Geçit', target: 4, lig: 3, fee: 1500, ai: 'zor', sure: 35, look: 2, slip: 0.09, derin: 0 }, { name: 'Köprü', target: 4, lig: 3, fee: 3000, ai: 'zor', sure: 30, look: 2, slip: 0.06, derin: 0 },
    { name: 'Kervanbaşı', target: 5, lig: 4, fee: 6000, ai: 'zor', sure: 30, look: 2, slip: 0.09, derin: 0 }, { name: 'Sürücü', target: 5, lig: 4, fee: 12000, ai: 'zor', sure: 25, look: 2, slip: 0.105, derin: 2 }, { name: 'Tatar Ağası', target: 5, lig: 4, fee: 25000, ai: 'zor', sure: 20, look: 2, slip: 0.07, derin: 3 }];
  const TRAIN = { ai: 'kolay', look: 2, slip: 0.6, derin: 0 };   // alıştırma rakibi

  // ---------- Zar ----------
  function rnd32(x) { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function nextDie(G) { return 1 + Math.floor(rnd32(G.seed + (G.rolls++) * 7919) * 6); }
  const Rules = { cheat: null };   // sınama için: Rules.cheat = [a, b] bir sonraki atışı belirler

  // ---------- Kurulum ----------
  // Maç içindeki her oyunun başında: pullar baş hanelerine dizilir, iki taraf birer zar atar, büyük atan başlar.
  function setup(G) {
    const a = new Array(24).fill(0), b = new Array(24).fill(0); a[0] = ALL; b[0] = ALL;
    G.pts = [a, b]; G.off = [0, 0]; G.road = [[], []]; G.arr = [0, 0]; G.out = [0, 0];
    G.dice = null; G.lastDice = null; G.headOut = 0; G.between = null; G.game++;
    let x, y; do { x = nextDie(G); y = nextDie(G); } while (x === y);
    G.open = [x, y]; G.roller = x > y ? 0 : 1; G.turn = G.roller;
  }
  // o: { mode: 'ai' | 'local', k: seviye (0 = alıştırma), stage: seviye kaydı ya da null, rnd: rastgele sayı üreteci }
  function create(o) {
    const st = o.stage, L = LIGS[st ? st.lig : 1], A = st || TRAIN, ai = o.mode === 'ai', rnd = o.rnd || Math.random;
    const G = { seed: Math.floor(rnd() * 4294967296) >>> 0, rolls: 0, game: 0, ply: 0, last: null, mv: [0, 0], mars: [0, 0], kapili: [0, 0], won: [0, 0], done: false, winner: null,
      target: st ? st.target : 1, rule: { auto: L.auto, marks: L.marks, tell: L.tell, manual: false, pass: 0, head: 0, ghosts: L.ghosts, ulak: L.ulak }, look: A.look, slip: A.slip, derin: A.derin || 0,
      players: [{ name: ai ? 'Sen' : '1. Oyuncu', type: 'human', score: 0 }, { name: ai ? 'Yapay zeka' : '2. Oyuncu', type: ai ? 'ai' : 'human', score: 0 }] };
    setup(G);
    return G;
  }
  const isArr24 = a => Array.isArray(a) && a.length === 24;
  const valid = G => !!G && Array.isArray(G.pts) && isArr24(G.pts[0]) && isArr24(G.pts[1]) && Array.isArray(G.off) && Array.isArray(G.road) && Array.isArray(G.arr) && Array.isArray(G.out)
    && !!G.rule && !!ULAK_SAYI[G.rule.ulak] && (G.turn === 0 || G.turn === 1) && (G.roller === 0 || G.roller === 1) && typeof G.seed === 'number';
  const seat = G => G.turn;
  const over = G => !!G.done;

  // ---------- Konum yardımcıları (h: G ya da lite kopyası) ----------
  const opp = t => (t + 12) % 24;
  const blocked = (h, P, t) => h.pts[1 - P][opp(t)] > 0;
  const isUlak = (h, P, p) => h.road[P].indexOf(p) >= 0;
  function allHome(h, P) { for (let p = 0; p < HOME; p++) if (h.pts[P][p]) return false; return true; }
  const hak = (h, P) => (h.rule.ulak === 'kafile' ? Math.max(0, KAFILE * h.arr[P] - h.out[P]) : 0);
  // Baştan çıkacak pulun rolü: 'c' ulak, 'r' sıradan pul, null baş kilitli (ya da boş).
  function basRol(h, P) {
    if (!h.pts[P][0]) return null;
    const u = h.rule.ulak, sent = h.arr[P] + h.road[P].length;
    if (u === 'cift') return sent < 2 ? 'c' : (h.arr[P] >= 2 ? 'r' : null);
    if (u === 'oncu') return sent < 1 ? 'c' : 'r';
    if (u === 'kafile') { if (KAFILE * h.arr[P] - h.out[P] > 0) return 'r'; return (!h.road[P].length && h.arr[P] < 3) ? 'c' : null; }
    return sent < 1 ? 'c' : (h.arr[P] >= 1 ? 'r' : null);
  }
  const kilitli = (h, P) => h.pts[P][0] > 0 && !basRol(h, P);
  // Öncü Ulak: sıradan pulların girebildiği en ileri çeyrek (0-3). Öteki kurallarda 3.
  function sinir(h, P) {
    if (h.rule.ulak !== 'oncu' || h.arr[P] >= 1) return 3;
    return h.road[P].length ? Math.floor(h.road[P][0] / 6) : -1;
  }
  // Rakibin korunan en gerideki ulağı: yoldaki ulak; ilk ulak(lar) henüz çıkmadıysa baş (0). Korunan ulak yoksa 99.
  function korunan(h, O) {
    let m = h.road[O].length ? h.road[O][0] : 99;
    if (h.arr[O] + h.road[O].length < (h.rule.ulak === 'cift' ? 2 : 1)) m = 0;
    return m;
  }
  function yasakTikac(h, P) {
    const me = h.pts[P];
    if (me[0] && me[1] && me[2] && me[3] && me[4] && me[5] && !me[23]) return true;
    const cp = korunan(h, 1 - P);
    if (cp < 99) for (let w = cp + 1; w <= 18; w++) { let ok = true; for (let k = 0; k < 6; k++) if (!me[opp(w + k)]) { ok = false; break; } if (ok) return true; }
    return false;
  }
  // p hanesindeki pul d zarıyla nereye gider: hane (0-23), 24 (toplama) ya da -1 (gidemez). neden verilirse ret kodu yazılır.
  function varis(h, P, p, d, neden) {
    const N = k => { if (neden) neden.k = k; return -1; };
    if (!h.pts[P][p]) return N('pul');
    let c = isUlak(h, P, p);
    if (p === 0) { const r = basRol(h, P); if (!r) return N('kilit'); c = r === 'c'; }
    const t = p + d;
    if (t >= 24) {
      if (c || !allHome(h, P)) return N('toplama');
      if (t > 24) for (let j = HOME; j < p; j++) if (h.pts[P][j]) return N('buyuk');
      return 24;
    }
    if (blocked(h, P, t)) return N('kapi');
    if (c) { if (t < HOME && h.pts[P][t] > 0) return N('ulakbos'); }
    else { if (isUlak(h, P, t)) return N('ulakhane'); if (Math.floor(t / 6) > sinir(h, P)) return N('ceyrek'); }
    if (!h.pts[P][t]) { const k = kopya(h); adim(k, P, p, t); if (yasakTikac(k, P)) return N('tikac'); }
    return t;
  }
  function adim(h, P, p, t) {
    const c = isUlak(h, P, p) || (p === 0 && basRol(h, P) === 'c');
    if (p === 0 && !c) h.out[P]++;
    h.pts[P][p]--;
    if (t === 24) { h.off[P]++; return; }
    h.pts[P][t]++;
    if (c) { const rd = h.road[P], k = rd.indexOf(p); if (k >= 0) rd.splice(k, 1); if (t >= HOME) h.arr[P]++; else { rd.push(t); rd.sort((a, b) => a - b); } }
  }
  const kopya = h => ({ pts: [h.pts[0].slice(), h.pts[1].slice()], off: h.off.slice(), road: [h.road[0].slice(), h.road[1].slice()], arr: h.arr.slice(), out: h.out.slice(), rule: h.rule });
  const anahtar = (h, P) => P + h.rule.ulak[0] + h.pts[0].join('') + '/' + h.pts[1].join('') + '/' + h.road[0].join('.') + '/' + h.road[1].join('.') + '/' + h.arr.join('') + h.out.join('.') + h.off.join('.');

  // ---------- Hamle üretimi ----------
  const zarlar = D => (D.kind === 'n' ? D.rem.slice() : new Array(Math.max(0, D.cnt)).fill(D.v));
  const diceDone = G => (G.dice.kind === 'n' ? G.dice.rem.length === 0 : G.dice.cnt === 0);
  let MEMO = new Map();
  // Bu konumdan, bu zarlarla en çok kaç zar oynanabilir.
  function enCok(h, P, dice) {
    if (!dice.length) return 0;
    const key = anahtar(h, P) + '|' + dice.join('');
    const m = MEMO.get(key); if (m !== undefined) return m;
    let best = 0; const tried = {};
    dis: for (let k = 0; k < dice.length; k++) {
      const d = dice[k]; if (tried[d]) continue; tried[d] = 1;
      const rest = dice.slice(); rest.splice(k, 1);
      for (let p = 0; p < 24; p++) {
        if (!h.pts[P][p]) continue;
        const t = varis(h, P, p, d); if (t < 0) continue;
        const n = kopya(h); adim(n, P, p, t);
        const v = n.off[P] === ALL ? dice.length : 1 + enCok(n, P, rest);
        if (v > best) { best = v; if (best === dice.length) break dis; }
      }
    }
    if (MEMO.size > 60000) MEMO = new Map();
    MEMO.set(key, best); return best;
  }
  // Geçerli tek adımlar: oynanabilen en çok zarı oynatan hamleler; iki zardan yalnız biri oynanabiliyorsa büyük olan.
  function gecerli(h, P, dice) {
    const best = enCok(h, P, dice); if (!best) return [];
    const out = [], uniq = dice.filter((d, i) => dice.indexOf(d) === i);
    for (const d of uniq) {
      const rest = dice.slice(); rest.splice(rest.indexOf(d), 1);
      for (let p = 0; p < 24; p++) {
        if (!h.pts[P][p]) continue;
        const t = varis(h, P, p, d); if (t < 0) continue;
        const n = kopya(h); adim(n, P, p, t);
        if ((n.off[P] === ALL ? dice.length : 1 + enCok(n, P, rest)) >= best) out.push({ from: p, to: t, die: d });
      }
    }
    if (best === 1 && uniq.length === 2) { const hi = Math.max(uniq[0], uniq[1]); if (out.some(m => m.die === hi)) return out.filter(m => m.die === hi); }
    return out;
  }
  // Kopya: yalnız hamle denemek için gereken alanlar
  function lite(G) {
    const D = G.dice, d = D ? Object.assign({}, D) : null; if (d && d.rem) d.rem = d.rem.slice();
    const h = kopya(G); h.turn = G.turn; h.roller = G.roller; h.dice = d; h.headOut = 0;
    return h;
  }
  function applyMove(G, m) {
    const D = G.dice;
    adim(G, G.turn, m.from, m.to);
    if (D.kind === 'n') D.rem.splice(D.rem.indexOf(m.die), 1); else D.cnt--;
  }
  // Sıradaki pul hamleleri (zar atılmışken).
  function options(G) {
    if (G.done || G.between || !G.dice || diceDone(G)) return [];
    return gecerli(G, G.turn, zarlar(G.dice));
  }
  // Tur her zaman açık bir "bitir" adımıyla (f = -2) kapanır: oynanacak hamle kalmayınca (zarlar bitince de).
  const canPass = (G, n) => !!G.dice && !G.between && !G.done && n === 0;
  function moves(G) {
    if (G.done) return [];
    if (G.between) return [{ f: -3, t: 0 }];
    if (!G.dice) return [{ f: -1, t: 0 }];
    const seen = {}, out = [];
    for (const m of options(G)) { const k = m.from * 32 + m.to; if (!seen[k]) { seen[k] = 1; out.push({ f: m.from, t: m.to }); } }
    if (canPass(G, out.length)) out.push({ f: -2, t: 0 });
    return out;
  }
  const legal = (G, m) => !!m && moves(G).some(x => x.f === m.f && x.t === m.t);
  // Bir pulun gidebileceği yerler (arayüz için)
  const reach = (G, p) => { const s = {}; options(G).forEach(m => { if (m.from === p) s[m.to] = 1; }); return Object.keys(s).map(Number); };

  // ---------- Oyunun ilerlemesi ----------
  function roll(G) {
    let a, b;
    if (Rules.cheat) { a = Rules.cheat[0]; b = Rules.cheat[1]; Rules.cheat = null; G.rolls += 2; } else { a = nextDie(G); b = nextDie(G); }
    G.turn = G.roller; G.headOut = 0; G.open = null;
    G.dice = a === b ? { kind: 'd', start: a, v: a, cnt: 4, tek: 1 } : { kind: 'n', a: a, b: b, rem: [a, b] };   // tek: 1 arayüze merdiven çizdirmez
  }
  function endSegment(G) {
    const D = G.dice;
    G.mv[G.roller]++;
    G.lastDice = D.kind === 'n' ? [D.a, D.b, G.roller] : [D.start, D.start, G.roller];
    G.roller = 1 - G.roller; G.turn = G.roller; G.dice = null; G.headOut = 0;
    return 'turn';
  }
  // Puan: rakip pul topladıysa 1, hiç toplayamadıysa çift oyun (mars) 2.
  function gamePoints(G, w) { return G.off[1 - w] > 0 ? 1 : 2; }
  // Adımı uygular; arayüzün göstereceği bilgiyi döndürür.
  function play(G, m) {
    const P = G.turn, info = { seat: P, f: m.f, t: m.t };
    if (m.f === -3) { if (!G.between) return null; setup(G); info.next = true; }
    else if (m.f === -1) { if (G.dice || G.between || G.done) return null; roll(G); info.roll = true; info.dbl = G.dice.kind === 'd'; }
    else if (m.f === -2) { if (!G.dice || G.between || G.done || options(G).length) return null; info.left = G.dice.kind === 'd' ? G.dice.cnt : G.dice.rem.length; info.pass = endSegment(G); }
    else {
      let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
      if (!pick) return null;
      const ulakti = isUlak(G, P, m.f) || (m.f === 0 && basRol(G, P) === 'c'), a0 = G.arr[P];
      applyMove(G, pick); info.die = pick.die;
      if (ulakti) { info.ulak = true; if (G.arr[P] > a0) info.vardi = true; }
      if (G.off[P] === ALL) {
        const pts = gamePoints(G, P);
        G.players[P].score += pts; G.won[P]++; if (pts === 2) G.mars[P]++;
        info.win = P; info.pts = pts; G.mv[G.roller]++;
        if (G.players[P].score >= G.target) { G.done = true; G.winner = P; G.endPts = pts; }
        else { G.between = { w: P, pts: pts }; G.turn = P; }
      }
    }
    G.ply++; G.last = { f: m.f, t: m.t };
    return info;
  }
  const result = G => ({ winner: G.done ? G.winner : null, why: 'hedef' });

  // ---------- Rakip ----------
  // Değerlendirme: ilerleme, toplanan pul, rakibin önünü kesen haneler, kendi önünün kesilmesi, tutulan hane sayısı, rakibin önündeki duvar.
  function evaluate(h, P) {
    const O = 1 - P, A = h.pts[P], B = h.pts[O]; let v = h.off[P] * 8, pip = 0, blk = 0, mob = 0, held = 0;
    for (let j = 0; j < 24; j++) {
      pip += A[j] * (24 - j);
      if (B[j]) { const w = Math.min(B[j], 4); for (let d = 1; d <= 6; d++) { const t = j + d; if (t < 24 && A[opp(t)] > 0) blk += w; } }
      if (A[j]) {
        held++; const w = Math.min(A[j], 4);
        for (let d = 1; d <= 6; d++) { const t = j + d; if (t < 24 && B[opp(t)] > 0) mob += w; }
        if (j > 0 && j < HOME && A[j] > 3) v -= (A[j] - 3) * 1.5;
      }
    }
    v += -pip + blk * 2.2 - mob * 1.6 + held * 0.8;
    let run = 0, cum = 0;
    for (let j = 0; j <= 24; j++) {
      if (j < 24 && A[opp(j)] > 0) run++;
      else { if (run >= 2) v += run * run * Math.min(cum, 6) / 6 * 1.3; run = 0; if (j < 24) cum += B[j]; }
    }
    return v;
  }
  // Bir turun bütün planları: [{ pos, steps: [{ from, to, die }] }]
  function planlar(h, P, dice) {
    const out = new Map(), seen = {};
    (function rec(st, dc, steps) {
      const k = anahtar(st, P) + '#' + dc.length; if (seen[k]) return; seen[k] = 1;
      const ls = st.off[P] === ALL ? [] : gecerli(st, P, dc);
      if (!ls.length) { const pk = anahtar(st, P); if (!out.has(pk)) out.set(pk, { pos: st, steps: steps }); return; }
      for (const m of ls) { const n = kopya(st); adim(n, P, m.from, m.to); const rest = dc.slice(); rest.splice(rest.indexOf(m.die), 1); rec(n, rest, steps.concat([m])); }
    })(kopya(h), dice, []);
    return Array.from(out.values());
  }
  const ATIS = []; for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) ATIS.push([a === b ? [a, a, a, a] : [a, b], a === b ? 1 : 2]);
  // Turun en iyi planı. derin > 0 ise en iyi "derin" aday, rakibin 21 atışının hepsine vereceği en iyi yanıtla tartılır. Zara dokunmaz.
  function enIyiPlan(G, derin, rnd) {
    const P = G.turn, ps = planlar(G, P, zarlar(G.dice)); if (!ps.length) return null;
    const sc = ps.map(pl => ({ pl: pl, v: (pl.pos.off[P] === ALL ? 1e6 : evaluate(pl.pos, P)) + (rnd ? rnd() : Math.random()) * 0.3 })).sort((a, b) => b.v - a.v);
    if (!derin || sc.length === 1 || sc[0].v >= 1e6) return sc[0].pl;
    let best = sc[0].pl, bv = -Infinity;
    for (const c of sc.slice(0, derin)) {
      let tot = 0;
      for (const rl of ATIS) {
        const rp = planlar(c.pl.pos, 1 - P, rl[0]); let q = rp[0].pos, qv = -Infinity;
        for (const r of rp) { const v = r.pos.off[1 - P] === ALL ? 1e6 : evaluate(r.pos, 1 - P); if (v > qv) { qv = v; q = r.pos; } }
        tot += rl[1] * (q.off[1 - P] === ALL ? -1e5 : evaluate(q, P) - evaluate(q, 1 - P));
      }
      if (tot > bv) { bv = tot; best = c.pl; }
    }
    return best;
  }
  function bestMove(G, look, rnd, derin) { const pl = enIyiPlan(G, derin || 0, rnd); return pl && pl.steps.length ? pl.steps[0] : null; }
  // Rakibin (ya da vekil oyuncunun) sıradaki adımı. o: { slip, derin } verilmezse oyunun kendi ayarı kullanılır.
  function aiMove(G, rnd, o) {
    rnd = rnd || Math.random;
    if (G.between) return { f: -3, t: 0 };
    if (!G.dice) return { f: -1, t: 0 };
    const opts = options(G);
    if (!opts.length) return { f: -2, t: 0 };
    const slip = o ? o.slip : G.slip, derin = o ? (o.derin || 0) : (G.derin || 0);
    const m = rnd() < slip ? opts[Math.floor(rnd() * opts.length)] : bestMove(G, 2, rnd, derin);
    return { f: m.from, t: m.to };
  }
  const hint = G => (G.dice && !G.between && !G.done && !diceDone(G) ? (m => (m ? { f: m.from, t: m.to } : null))(bestMove(G, 2, null, 0)) : null);

  // ---------- Birleşik hamle ve ret nedeni (arayüz için) ----------
  // combo: seçili pulun, kalan zarlarla ARKA ARKAYA oynayarak varabileceği uzak haneler: { hedef: [{ f, t }, ...] }. Her adım o anda geçerli bir hamledir.
  // Tek adımla varılan haneler dahil edilmez; onlar zaten doğrudan oynanır.
  function combo(G, from) {
    const out = {}; if (!G || !G.dice || G.done || G.between || diceDone(G)) return out;
    const maxD = G.dice.kind === 'n' ? G.dice.rem.length : Math.min(G.dice.cnt, 4);
    const direct = {}; options(G).forEach(m => { if (m.from === from) direct[m.to] = 1; });
    (function dfs(h, cur, path) {
      if (path.length >= maxD) return;
      for (const m of options(h)) {
        if (m.from !== cur) continue;
        const g = lite(h); applyMove(g, m); const np = path.concat([{ f: m.from, t: m.to }]);
        if (np.length > 1 && !direct[m.to] && !out[m.to]) out[m.to] = np;
        if (m.to < 24 && !diceDone(g)) dfs(g, m.to, np);
      }
    })(lite(G), from, []);
    return out;
  }
  // why: bu hamle neden oynanamıyor? Kod döndürür (arayüz metne çevirir; metinlerde yön sözcüğü yok). Hamle geçerliyse ''.
  function why(G, from, to) {
    if (!G || !G.dice || G.done || G.between || diceDone(G)) return 'zar';
    const P = G.turn; if (from < 0 || from > 23 || !G.pts[P][from]) return 'pul';
    if (options(G).some(m => m.from === from && m.to === to)) return '';
    if (combo(G, from)[to]) return '';
    if (to <= from) return 'geri';
    if (from === 0 && !basRol(G, P)) return 'kilit';
    const srcs = {}; options(G).forEach(m => { srcs[m.from] = 1; });
    const ulakVar = G.road[P].length > 0 || basRol(G, P) === 'c';
    const dist = to - from, vals = zarlar(G.dice), N = {};
    for (const d of vals) if (d === dist || (to === 24 && from + d >= 24)) { const t = varis(G, P, from, d, N); if (t === to) return srcs[from] || !ulakVar ? (vals.length > 1 && G.dice.kind === 'n' ? 'zorunlu' : 'oynanamaz') : 'zorunlu'; if (N.k) return N.k; }
    if (to === 24 && !allHome(G, P)) return 'toplama';
    if (to < 24 && blocked(G, P, to)) { let s = 0; for (const v of vals) { s += v; if (s === dist) return 'kapi_yol'; } return 'mesafe'; }
    let s = 0; for (const v of vals) { s += v; if (s === dist) return 'yol'; }
    return 'mesafe';
  }

  Object.assign(Rules, { HOME, ALL, LIGS, STAGES, TRAIN, create, valid, seat, over, setup, options, moves, legal, reach, canPass, diceDone, play, result, gamePoints, evaluate, bestMove, aiMove, hint, allHome, lite, combo, why,
    isUlak, kilitli, sinir, hak, basRol, opp, ULAK_SAYI, KAFILE });
  if (typeof module !== 'undefined') module.exports = Rules; else root.Rules = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
