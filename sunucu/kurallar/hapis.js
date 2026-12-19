'use strict';
// HAPIS · kurallar. Arayüzden bağımsızdır: tarayıcıda, benzetimde (tools/sim.js) ve ileride sunucuda aynı dosya çalışır.
// Bütün denge sayıları dosyanın başında durur. Gulbaha v91 motorundan türetildi (28 Kasım 2026); kural belgesi: oyunlar/hapis.md.
//
// Oyun (hapsetmeli tavla; Plakoto / Mahbusa / Tapa ailesi, geleneksel, kamu malı):
//  · Her oyuncunun 15 pulu rakibinin önündeki köşede, tek hanede (başlangıç hanesi) durur. İki taraf ters yönde ilerler ve
//    pullarını kendi önündeki son altı hanede toplar. Başlangıç hanesi sayılmaz: 1 atan pul bir yandaki haneye gider.
//  · Kırma yoktur, HAPİS vardır: rakibin TEK pulunun durduğu haneye gelen pul onun üstüne oturur ve onu hapseder. Hapsedilen pul,
//    üstündeki bütün rakip pullar kalkana kadar oynayamaz. İki ya da daha çok rakip pulun durduğu hane ve rakibin hapis tuttuğu hane kapalıdır.
//  · Çift zar: gelen sayı dört kez oynanır (merdiven yok). İki zardan yalnız biri oynanabiliyorsa büyük olan; oynanamayan zar yanar.
//  · Toplama: 15 pulun hepsi son altı hanedeyken (hapisteki pullar da sayılır).
//  · Puan: rakip en az bir pul topladıysa 1; hiç toplayamadıysa mars, 2.
//  · ANA PUL (kullanıcı kararı, 28 Kasım 2026: "zorluk seviyesine göre uygulayalım"): başlangıç hanesinde kalan son pul anadır.
//    Ana pul başlangıç hanesinde hapsedilirse ve hapsedenin kendi başlangıç hanesinde pulu kalmadıysa oyun hemen biter.
//    Basit ligde kural yok; Orta ligde 2 puan; Zor ve Usta ligde 3 puan. İki ana pul birden hapsedilirse (her ligde) oyun berabere biter,
//    kimse puan almaz: iki hapseden de son hanede kilitli kalacağı için oyun başka türlü bitemez.
//  · Maç, lige göre belirlenen puana ilk ulaşanın olur; her oyundan sonra tahta yeniden dizilir.
// Kullanıcıya sorulmadan eklenenler: açılışta iki taraf birer zar atar, büyük atan başlar; beraberlikten sonra sıradaki oyun yine açılış zarıyla başlar.
//
// Konumlar: her oyuncu kendi yolunu 0'dan (başlangıç hanesi) 23'e sayar; 18-23 toplama bölgesidir. Oyuncunun p konumu rakibin sayımında 23-p'dir.
// G.pin[P][p] = 1: P'nin p konumundaki (tek) pulu hapiste. Aynı hanede iki tarafın pulu yalnız hapis varken birlikte durur.
// Bir hamle tek adımdır ({ f, t }): f ≥ 0 pulu f konumundan t konumuna götürür (t = 24: toplama); f = -1 zar atar; f = -2 turu bitirir
// (oynanacak hamle kalmadı); f = -3 maç içinde sıradaki oyunu başlatır. Sıra G.turn'dedir; zarı atan G.roller'dır.
// Zar tohumludur (G.seed, G.rolls): aynı durum aynı zarı verir, böylece kural dosyası sunucuda hamleyi doğrulayabilir.
// UYARI: tohum istemcide durduğu sürece çevrimiçi maçta gelecek zarlar hesaplanabilir; gerçek yayında zarı sunucu atmalıdır.
(function (root) {
  const HOME = 18, ALL = 15;
  // Ligler. auto: zar kendiliğinden atılır. marks: oynanabilen pullar işaretlenir. tell: "Sıra sende" bildirimi.
  // manual / pass / head: Gulbaha'dan kalan alanlar; Hapis'te hep kapalı (oynanabilen her zar oynanır, oynanamayan yanar).
  // ana: ana pul hapsinin puanı (0: kural yok). ghosts: seçilen pulun gidebileceği haneler gösterilir. hint: ipucu bedeli (inci).
  const LIGS = [null,
    { name: 'Basit', desc: '3 ve 5 puanlık maçlar. Zar kendiliğinden atılır, oynanabilen pullar işaretlenir, sıran gelince haber verilir. Ana pul kuralı yoktur. Süre yok. İstersen maç başına inciyle yapay zeka yardımı alırsın (yardımla kazanılan maç ödül vermez).', auto: true, marks: true, tell: true, manual: false, pass: 0, head: 0, ana: 0, ghosts: true, hint: 1 },
    { name: 'Orta', desc: '5 puanlık maç. Zarı sen atarsın, pullar işaretlenmez. Ana pul kuralı başlar: başlangıç hanesindeki son pulun hapsedilirse oyunu hemen 2 puanla kaybedersin. Süre başlar. İstersen inciyle yardım alırsın (yardımla kazanılan maç ödül vermez).', auto: false, marks: false, tell: false, manual: false, pass: 0, head: 0, ana: 2, ghosts: true, hint: 1 },
    { name: 'Zor', desc: '7 puanlık maç (istersen 5 ya da 3 puanlık kısa maç). Ana pul hapsi 3 puandır. Süre kısalır, ipucu pahalanır, yardım alınamaz.', auto: false, marks: false, tell: false, manual: false, pass: 0, head: 0, ana: 3, ghosts: true, hint: 2 },
    { name: 'Usta', desc: '9 puanlık maç (istersen 5 ya da 3 puanlık kısa maç). Zor ligin kuralları geçerlidir; gidilecek haneler gösterilmez, süre daha da kısalır, rakip en az hatayı yapar.', auto: false, marks: false, tell: false, manual: false, pass: 0, head: 0, ana: 3, ghosts: false, hint: 3 }];
  // fee: giriş ücreti (akçe; Gulbaha ile aynı basamaklar). ai: rakibin görünen güç sınıfı. sure: bir zar sayısını oynamak için süre (sn), 0 ise süre yok.
  // look: rakip iki zarı birlikte mi tartar (2) yoksa tek tek mi (1). slip: rakibin rastgele oynadığı hamle oranı.
  // Denge (29 Kasım 2026, tools/sim.js 60 maç): slip seviye seviye düşer; orta güçte oyuncunun kazanma oranı lig lig iner (yaklaşık Basit %90, Orta %85-70, Zor %60-35, Usta %35-10).
  const STAGES = [null,
    { name: 'Kapı', target: 3, lig: 1, fee: 10, ai: 'kolay', sure: 0, look: 1, slip: 0.7 }, { name: 'Avlu', target: 3, lig: 1, fee: 25, ai: 'kolay', sure: 0, look: 1, slip: 0.5 }, { name: 'Kule', target: 5, lig: 1, fee: 50, ai: 'normal', sure: 0, look: 2, slip: 0.25 },
    { name: 'Burç', target: 5, lig: 2, fee: 100, ai: 'normal', sure: 60, look: 2, slip: 0.26 }, { name: 'Sur', target: 5, lig: 2, fee: 200, ai: 'normal', sure: 50, look: 2, slip: 0.21 }, { name: 'Kale', target: 5, lig: 2, fee: 400, ai: 'zor', sure: 40, look: 2, slip: 0.18 },
    { name: 'Hisar', target: 7, lig: 3, fee: 800, ai: 'zor', sure: 40, look: 2, slip: 0.17 }, { name: 'Zindan', target: 7, lig: 3, fee: 1500, ai: 'zor', sure: 35, look: 2, slip: 0.14 }, { name: 'Kalealtı', target: 7, lig: 3, fee: 3000, ai: 'zor', sure: 30, look: 2, slip: 0.09 },
    { name: 'Rumeli Hisarı', target: 9, lig: 4, fee: 6000, ai: 'zor', sure: 30, look: 2, slip: 0.085 }, { name: 'Anadolu Hisarı', target: 9, lig: 4, fee: 12000, ai: 'zor', sure: 25, look: 2, slip: 0.06 }, { name: 'Yedikule', target: 9, lig: 4, fee: 25000, ai: 'zor', sure: 20, look: 2, slip: 0.04 }];
  const TRAIN = { ai: 'kolay', look: 1, slip: 0.6 };   // alıştırma rakibi

  // ---------- Zar ----------
  function rnd32(x) { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function nextDie(G) { return 1 + Math.floor(rnd32(G.seed + (G.rolls++) * 7919) * 6); }
  const Rules = { cheat: null };   // sınama için: Rules.cheat = [a, b] bir sonraki atışı belirler

  // ---------- Kurulum ----------
  // Maç içindeki her oyunun başında: pullar başlangıç hanelerine dizilir, iki taraf birer zar atar, büyük atan başlar.
  function setup(G) {
    const a = new Array(24).fill(0), b = new Array(24).fill(0); a[0] = ALL; b[0] = ALL;
    G.pts = [a, b]; G.pin = [new Array(24).fill(0), new Array(24).fill(0)]; G.off = [0, 0]; G.dice = null; G.lastDice = null; G.headOut = 0; G.between = null; G.game++;
    let x, y; do { x = nextDie(G); y = nextDie(G); } while (x === y);
    G.open = [x, y]; G.roller = x > y ? 0 : 1; G.turn = G.roller;
  }
  // o: { mode: 'ai' | 'local', k: seviye (0 = alıştırma), stage: seviye kaydı ya da null, rnd: rastgele sayı üreteci }
  function create(o) {
    const st = o.stage, L = LIGS[st ? st.lig : 1], A = st || TRAIN, ai = o.mode === 'ai', rnd = o.rnd || Math.random;
    const G = { seed: Math.floor(rnd() * 4294967296) >>> 0, rolls: 0, game: 0, ply: 0, last: null, mv: [0, 0], mars: [0, 0], kapili: [0, 0], ana: [0, 0], esit: 0, won: [0, 0], done: false, winner: null,
      target: st ? st.target : 1, rule: { auto: L.auto, marks: L.marks, tell: L.tell, manual: L.manual, pass: st && st.pass != null ? st.pass : L.pass, head: L.head, ana: L.ana || 0, ghosts: L.ghosts }, look: A.look, slip: A.slip,
      players: [{ name: ai ? 'Sen' : '1. Oyuncu', type: 'human', score: 0 }, { name: ai ? 'Yapay zeka' : '2. Oyuncu', type: ai ? 'ai' : 'human', score: 0 }] };
    setup(G);
    return G;
  }
  const isArr24 = a => Array.isArray(a) && a.length === 24;
  const valid = G => !!G && Array.isArray(G.pts) && isArr24(G.pts[0]) && isArr24(G.pts[1]) && Array.isArray(G.pin) && isArr24(G.pin[0]) && isArr24(G.pin[1]) && Array.isArray(G.off) && !!G.rule && (G.turn === 0 || G.turn === 1) && (G.roller === 0 || G.roller === 1) && typeof G.seed === 'number';
  const seat = G => G.turn;
  const over = G => !!G.done;

  // ---------- Hamle üretimi ----------
  // P, t konumuna giremez mi: orada iki ya da daha çok rakip pul var, ya da rakibin tek pulu P'nin pulunu hapsediyor.
  // Rakibin tek ve serbest pulu (ya da P'nin hapsettiği tek pul) haneyi kapatmaz.
  const blocked = (G, P, t) => { const q = G.pts[1 - P][23 - t]; return q >= 2 || (q === 1 && G.pin[P][t] === 1); };
  const pinnable = (G, P, t) => G.pts[1 - P][23 - t] === 1 && !G.pin[1 - P][23 - t] && G.pts[P][t] === 0;
  function allHome(G, P) { for (let p = 0; p < HOME; p++) if (G.pts[P][p]) return false; return true; }
  // Başlangıç hanesinden bu atışta (çiftte bu sayıda) bir pul daha çıkabilir mi
  function headOk(G) { const h = G.rule.head; if (!h || (G.dice.kind === 'd' && h < 2)) return true; return G.headOut < 1; }
  function movesFor(G, P, d) {
    const me = G.pts[P], out = [], home = allHome(G, P);
    let behind = false;
    for (let p = 0; p < 24; p++) {
      if (!me[p]) continue;
      const t = p + d;
      if (G.pin[P][p] || (p === 0 && !headOk(G))) { behind = true; continue; }   // hapisteki pul oynayamaz
      if (t <= 23) { if (!blocked(G, P, t)) out.push({ from: p, to: t, die: d }); }
      else if (home && (t === 24 || !behind)) out.push({ from: p, to: 24, die: d });
      behind = true;
    }
    return out;
  }
  const diceDone = G => (G.dice.kind === 'n' ? G.dice.rem.length === 0 : G.dice.cnt === 0);
  // Kopya: yalnız hamle denemek için gereken alanlar
  function lite(G) {
    const D = G.dice, d = D ? Object.assign({}, D) : null; if (d && d.rem) d.rem = d.rem.slice();
    return { pts: [G.pts[0].slice(), G.pts[1].slice()], pin: [G.pin[0].slice(), G.pin[1].slice()], off: G.off.slice(), turn: G.turn, roller: G.roller, dice: d, headOut: G.headOut, rule: G.rule };
  }
  function applyMove(G, m) {
    const P = G.turn, D = G.dice;
    G.pts[P][m.from]--;
    if (G.pts[P][m.from] === 0 && G.pin[1 - P][23 - m.from]) G.pin[1 - P][23 - m.from] = 0;   // hapseden son pul kalktı: rakibin pulu serbest
    if (m.to === 24) G.off[P]++;
    else { if (pinnable(G, P, m.to)) G.pin[1 - P][23 - m.to] = 1; G.pts[P][m.to]++; }
    if (m.from === 0) G.headOut++;
    if (D.kind === 'n') D.rem.splice(D.rem.indexOf(m.die), 1);
    else D.cnt--;   // çift dört kez oynanır, merdiven yok
  }
  // Sıradaki pul hamleleri (zar atılmışken). Çift olmayan atışta iki zar da oynanabiliyorsa ikisi de, yalnız biri oynanabiliyorsa büyüğü oynanır.
  function options(G) {
    if (G.done || G.between || !G.dice || diceDone(G)) return [];
    const P = G.turn, D = G.dice;
    if (D.kind === 'd') return movesFor(G, P, D.v);
    if (D.rem.length === 1) return movesFor(G, P, D.rem[0]);
    const a = D.rem[0], b = D.rem[1], ma = movesFor(G, P, a), mb = movesFor(G, P, b), both = [];
    for (const pair of [[ma, b], [mb, a]]) for (const m of pair[0]) {
      const h = lite(G); applyMove(h, m);
      if (h.off[P] === ALL || movesFor(h, P, pair[1]).length) both.push(m);
    }
    if (both.length) return both;
    const hi = a > b ? ma : mb, lo = a > b ? mb : ma;
    return hi.length ? hi : lo;
  }
  // Tur her zaman açık bir "bitir" adımıyla (f = -2) kapanır: oynanacak hamle kalmayınca (zarlar bitince de) ya da
  // "Hamlem bitti" kuralında çift oynanırken her an.
  const canPass = (G, n) => !!G.dice && !G.between && !G.done && (n === 0 || (G.rule.manual && G.dice.kind === 'd'));
  function moves(G) {
    if (G.teklif && G.teklif.st === 'bekle') return [];   // maç başındaki teklif yanıtlanmadan oyun başlamaz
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
    G.dice = a === b ? { kind: 'd', start: a, v: a, cnt: 4 } : { kind: 'n', a: a, b: b, rem: [a, b] };
  }
  // Sıradaki oyuncunun bu zarla işi bitti: kalan zar rakibe geçer ('handoff') ya da tur biter ('turn').
  function endSegment(G) {
    const D = G.dice, ps = G.rule.pass;
    if (ps && !diceDone(G) && G.turn === G.roller && (D.kind === 'd' || ps === 2)) { G.turn = 1 - G.roller; G.headOut = 0; return 'handoff'; }
    G.mv[G.roller]++;
    G.lastDice = D.kind === 'n' ? [D.a, D.b, G.roller] : [D.start, D.start, G.roller];
    G.roller = 1 - G.roller; G.turn = G.roller; G.dice = null; G.headOut = 0;
    return 'turn';
  }
  // Puan: rakip pul topladıysa 1, hiç toplayamadıysa mars 2.
  function gamePoints(G, w) { return G.off[1 - w] > 0 ? 1 : 2; }
  // Ana pul: başlangıç hanesinde tek kalan ve orada hapsedilen pul.
  const anaHapis = (G, X) => G.pts[X][0] === 1 && G.pin[X][0] === 1;
  // Ana pul kuralının sonucu: null (sürüyor), { tie: 1 } ya da { w: kazanan }. Her pul hamlesinden sonra bakılır.
  // İki ana pul birden hapisteyse her ligde berabere: iki hapseden de 23. hanede kalır, iki taraf da toplayamaz, oyun kilitlenir.
  function anaDurum(G) {
    const a = anaHapis(G, 0), b = anaHapis(G, 1);
    if (a && b) return { tie: 1 };
    if (!G.rule.ana) return null;
    for (const l of [0, 1]) if (anaHapis(G, l) && G.pts[1 - l][0] === 0) return { w: 1 - l };
    return null;
  }
  // Adımı uygular; arayüzün göstereceği bilgiyi döndürür.
  function play(G, m) {
    if (G.teklif && G.teklif.st === 'bekle') return null;   // teklif yanıtlanmadan zar da atılmaz
    const P = G.turn, info = { seat: P, f: m.f, t: m.t };
    if (m.f === -3) { setup(G); info.next = true; }
    else if (m.f === -1) { roll(G); info.roll = true; info.dbl = G.dice.kind === 'd'; }
    else if (m.f === -2) { info.left = G.dice.kind === 'd' ? G.dice.cnt : G.dice.rem.length; info.pass = endSegment(G); }
    else {
      let pick = null; for (const o of options(G)) if (o.from === m.f && o.to === m.t && (!pick || o.die < pick.die)) pick = o;
      if (!pick) return null;
      const pin0 = G.pin[1 - P][23 - m.t] || 0, free0 = m.f < 24 ? G.pin[1 - P][23 - m.f] : 0;
      applyMove(G, pick); info.die = pick.die;
      if (m.t < 24 && !pin0 && G.pin[1 - P][23 - m.t]) info.hapis = 1;   // rakibin pulu hapsedildi
      if (free0 && !G.pin[1 - P][23 - m.f]) info.kurtar = 1;            // hapisteki rakip pulu serbest kaldı
      const an = G.off[P] === ALL ? null : anaDurum(G);
      if (an && an.tie) {   // iki ana pul birden hapiste: berabere, kimse puan almaz
        G.esit++; info.tie = 1; info.win = -1; info.pts = 0; G.mv[G.roller]++;
        G.between = { w: -1, pts: 0, tie: 1 }; G.turn = P;
      } else if (G.off[P] === ALL || an) {
        const w = an ? an.w : P, pts = an ? G.rule.ana : gamePoints(G, w);
        G.players[w].score += pts; G.won[w]++;
        if (an) { G.ana[w]++; G.kapili[w]++; info.ana = 1; } else if (pts === 2) G.mars[w]++;
        info.win = w; info.pts = pts; G.mv[G.roller]++; G.endKind = an ? 'ana' : pts === 2 ? 'mars' : 'tek';
        if (G.players[w].score >= G.target) { G.done = true; G.winner = w; G.endPts = pts; }
        else { G.between = { w: w, pts: pts, ana: an ? 1 : 0 }; G.turn = w; }
      }
    }
    G.ply++; G.last = { f: m.f, t: m.t };
    return info;
  }
  const result = G => ({ winner: G.done ? G.winner : null, why: G.iptal ? 'iptal' : 'hedef' });

  // ---------- Rakip ----------
  // Değerlendirme P'nin gözünden: ilerleme, toplanan pul, hapsetme (rakibin geride hapsedilen pulu çok değerli), kendi hapisteki pulu,
  // açıkta kalan tek pulun hapsedilme tehlikesi (rakibin 1-6 hane gerisindeki serbest pulları sayılır) ve ana pul tehlikesi.
  const BW = [0, 1, 2.5, 4.5, 7, 10.5, 18];
  function evaluate(G, P) {
    const me = G.pts[P], op = G.pts[1 - P], O = 1 - P, ana = G.rule.ana || 0;
    // q konumundaki (O'nun sayımıyla) pula, P'nin kaç serbest pulu 1-6 adımda konabilir; ve tersi
    const reachBy = (X, tgt) => { let c = 0; const xs = G.pts[X]; for (let k = 1; k <= 6; k++) { const s = tgt - k; if (s >= 0 && xs[s] && !G.pin[X][s]) c++; } return c; };
    let s = G.off[P] * 30 - G.off[O] * 30;
    for (let p = 0; p < 24; p++) {
      const n = me[p];
      if (n) {
        s += n * p;
        if (G.pin[P][p]) s -= 14 + (23 - p) * 0.9;                        // kendi pulum hapiste: geride ise daha kötü
        else if (n === 1 && !G.pin[O][23 - p] && p > 0) {                 // açıkta tek pul: rakip üstüne konabilir
          const c = reachBy(O, 23 - p); if (c) s -= BW[Math.min(c, 6)] * (1.2 + (23 - p) / 10);
        }
        if (G.pin[O][23 - p]) s += 12 + p * 0.8;   // ben hapsediyorum: rakibin pulu onun yolunda 23-p konumunda; p büyükse rakip için daha geride, daha değerli
        if (n >= 2 && p < HOME) s += 1.2;                                  // kapı
      }
      const q = op[p];
      if (q) { s -= q * p * 0.6; if (q === 1 && !G.pin[P][23 - p] && !G.pin[O][p] && p > 0) { const c = reachBy(P, 23 - p); if (c) s += BW[Math.min(c, 6)] * 0.7; } }
    }
    // Ana pul: başlangıç hanemde tek pul kaldıysa ve rakip üstüne konabiliyorsa büyük tehlike; rakibinkinde fırsat
    if (me[0] === 1 && !G.pin[P][0]) { const c = reachBy(O, 23); s -= (ana ? 25 : 6) * BW[Math.min(c, 6)] / 4 + (ana ? 4 : 0); }
    if (op[0] === 1 && !G.pin[O][0]) { const c = reachBy(P, 23); s += (ana ? 18 : 4) * BW[Math.min(c, 6)] / 4; }
    if (G.pin[O][0] && op[0] === 1) s += ana ? 60 : 25;                  // rakibin ana pulu hapiste
    if (G.pin[P][0] && me[0] === 1) s -= ana ? 80 : 30;
    return s;
  }
  // En iyi pul hamlesi. look = 2 ise çift olmayan atışta iki zarın birlikte varacağı durum tartılır.
  function bestMove(G, look, rnd) {
    const opts = options(G), P = G.turn; let best = null, bv = -Infinity;
    for (const m of opts) {
      const h = lite(G); applyMove(h, m);
      let v; const an = h.off[P] === ALL ? null : anaDurum(h);
      if (h.off[P] === ALL || (an && an.w === P)) v = 1e6; else if (an && an.tie) v = -50; else if (an) v = -1e6;
      else {
        const o2 = look > 1 && h.dice.kind === 'n' && h.dice.rem.length ? movesFor(h, P, h.dice.rem[0]) : [];
        if (o2.length) { v = -Infinity; for (const m2 of o2) { const k = lite(h); applyMove(k, m2); const a2 = k.off[P] === ALL ? null : anaDurum(k); v = Math.max(v, k.off[P] === ALL || (a2 && a2.w === P) ? 1e6 : a2 && a2.tie ? -50 : a2 ? -1e6 : evaluate(k, P)); } }
        else v = evaluate(h, P);
      }
      v += (rnd ? rnd() : Math.random()) * 0.5;
      if (v > bv) { bv = v; best = m; }
    }
    return best;
  }
  // Rakibin (ya da vekil oyuncunun) sıradaki adımı. o: { look, slip } verilmezse oyunun kendi ayarı kullanılır.
  function aiMove(G, rnd, o) {
    rnd = rnd || Math.random;
    if (G.between) return { f: -3, t: 0 };
    if (!G.dice) return { f: -1, t: 0 };
    const opts = options(G);
    if (!opts.length) return { f: -2, t: 0 };
    const slip = o ? o.slip : G.slip, look = o ? o.look : G.look;
    const m = rnd() < slip ? opts[Math.floor(rnd() * opts.length)] : bestMove(G, look, rnd);
    return { f: m.from, t: m.to };
  }
  const hint = G => (G.dice && !G.between ? (m => (m ? { f: m.from, t: m.to } : null))(bestMove(G, 2)) : null);


  // ---------- Birleşik hamle ve ret nedeni (arayüz için) ----------
  // combo: seçili pulun, kalan zarlarla ARKA ARKAYA oynayarak varabileceği uzak haneler: { hedef: [{ f, t }, ...] }. Her adım o anda geçerli bir hamledir
  // (kapı, başlangıç hanesi ve zorunlu zar kuralları options() ile aynen işler). Tek adımla varılan haneler dahil edilmez; onlar zaten doğrudan oynanır.
  function combo(G, from) {
    const out = {}; if (!G || !G.dice || G.done || G.between || diceDone(G)) return out;
    const P = G.turn, maxD = G.dice.kind === 'n' ? G.dice.rem.length : Math.min(G.dice.cnt, 4);
    const direct = {}; options(G).forEach(m => { if (m.from === from) direct[m.to] = 1; });
    (function dfs(h, cur, path) {
      if (path.length >= maxD) return;
      for (const m of options(h)) {
        if (m.from !== cur) continue;
        const g = lite(h); applyMove(g, m); const np = path.concat([{ f: m.from, t: m.to }]);
        if (np.length > 1 && !direct[m.to] && !out[m.to]) out[m.to] = np;
        if (m.to < 24 && !diceDone(g) && !anaDurum(g)) dfs(g, m.to, np);
      }
    })(lite(G), from, []);
    return out;
  }
  // why: bu hamle neden oynanamıyor? Kod döndürür (arayüz metne çevirir; metinlerde yön sözcüğü yok). Hamle geçerliyse ''.
  function why(G, from, to) {
    if (!G || !G.dice || G.done || G.between || diceDone(G)) return 'zar';
    const P = G.turn; if (from < 0 || from > 23 || !G.pts[P][from]) return 'pul';
    if (G.pin[P][from]) return 'hapis';
    if (options(G).some(m => m.from === from && m.to === to)) return '';
    if (combo(G, from)[to]) return '';
    if (to <= from) return 'geri';
    const dist = to - from, vals = G.dice.kind === 'n' ? G.dice.rem : [G.dice.v];
    if (from === 0 && !headOk(G)) return 'bas';
    if (to === 24 && !allHome(G, P)) return 'toplama';
    const eslesen = vals.some(v => v === dist) || (to === 24 && vals.some(v => from + v >= 24));
    if (to < 24 && blocked(G, P, to)) {
      // varış haneyi rakip tutuyor mu, yoksa zarla mı oynanamıyor
      if (eslesen) return 'kapi';
      let sum = 0; for (const v of vals) { sum += v; if (sum === dist) return 'kapi_yol'; }
      return 'mesafe';
    }
    if (to === 24) return vals.some(v => from + v >= 24) ? 'buyuk' : 'mesafe';
    if (eslesen) return G.dice.kind === 'n' && G.dice.rem.length === 2 ? 'zorunlu' : 'oynanamaz';
    let sum = 0; for (const v of vals) { sum += v; if (sum === dist) return 'yol'; }
    return 'mesafe';
  }

  Object.assign(Rules, { anaDurum, anaHapis, blocked, pinnable, HOME, ALL, LIGS, STAGES, TRAIN, create, valid, seat, over, setup, options, moves, legal, reach, canPass, diceDone, play, result, gamePoints, evaluate, bestMove, aiMove, hint, allHome, lite, combo, why });
  if (typeof module !== 'undefined') module.exports = Rules; else root.Rules = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
