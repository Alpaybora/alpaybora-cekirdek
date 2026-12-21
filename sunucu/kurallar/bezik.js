'use strict';
// BEZİK · kurallar. Arayüzden bağımsızdır: tarayıcıda, sınamada (tools/test.js) ve ileride sunucuda aynı dosya çalışır.
// Bütün denge sayıları dosyanın başında durur. DOM, Kit ve localStorage bilinmez.
//
// Oyun (geleneksel, kamu malı): iki kişilik klasik Bezik. 64 kart: iki deste, her renkte 7, 8, 9, Vale, Kız, Papaz, 10, As.
// Güç sırası: As > 10 > Papaz > Kız > Vale > 9 > 8 > 7. Sekizer kart dağıtılır, bir kart açılır; rengi kozdur.
//  · 1. aşama (deste bitene kadar): renge uymak zorunlu değil. Eli, atılan rengin büyüğü ya da koz alır; aynı iki kartta önce atan alır.
//    Eli alan bir açma yapabilir (aşağıdaki tablo), sonra önce o, sonra rakibi desteden birer kart çeker. Son çekişte açık koz kartı
//    eli kaybedene gider. Açılan kartlar masada durur ve oynanabilir. Bir kart başka türden açmada yeniden kullanılabilir,
//    aynı türden ikinci kez kullanılamaz; her açmada elden en az bir yeni kart masaya konur.
//  · 2. aşama (son 8 el): açılan kartlar ele döner; renge uymak ve geçebiliyorsan geçmek zorunlu, renk yoksa koz atmak zorunlu. Açma yok.
//  · Puan: her alınan As ve 10 (brisk) 10; koz 7'si oynanınca ya da açık koz kartıyla değiştirilince 10; dağıtımda koz 7 açılırsa dağıtana 10;
//    son el 10. Eller sürer; el bitiminde hedefe (lige göre) ulaşan kazanır, ikisi de ulaşırsa çok puanlı kazanır.
(function (root) {
  const SUITS = ['S', 'H', 'D', 'C'], RANKS = ['7', '8', '9', 'J', 'Q', 'K', '10', 'A'];
  const V = {}; RANKS.forEach((r, i) => { V[r] = i; });
  const PTS = { brisk: 10, yedi: 10, son: 10 };
  // Açmalar: ad, puan, kullanım türü (bir kart aynı türden ikinci kez kullanılmaz).
  const MELD = { seri: 250, cift: 500, dortA: 100, dortK: 80, dortQ: 60, dortJ: 40, bezik: 40, kozEv: 40, ev: 20, yedi: 10 };
  // Ligler. hedef: kazanmak için puan. hint: ipucu bedeli (inci). star: [üç yıldız için en çok el, iki yıldız için rakibe en çok bu kadar puan farkı yedirme].
  const LIGS = [null,
    { name: 'Basit', desc: '{0} puana ilk ulaşan kazanır. Oynanabilir kartlar ve açma fırsatları gösterilir.', hedef: 500, marks: true, hint: 1, star: [3, 0] },
    { name: 'Orta', desc: '{1} puana ilk ulaşan kazanır. Hamle süresi başlar.', hedef: 700, marks: true, hint: 1, star: [4, 0] },
    { name: 'Zor', desc: '{2} puana ilk ulaşan kazanır. Oynanamayan kartlar soluklaşmaz.', hedef: 1000, marks: false, hint: 2, star: [5, 0] },
    { name: 'Usta', desc: 'Geleneksel hedef: {3} puan. Süre kısalır; rakip çıkan kartları sayar ve hata yapmaz.', hedef: 1500, marks: false, hint: 3, star: [7, 0], usta: true }];
  // fee: giriş ücreti (akçe). sure: hamle süresi (sn). slip: rakibin rastgele oynama oranı.
  const STAGES = [null,
    { name: 'Kahvehane', lig: 1, fee: 10, ai: 'kolay', sure: 0, slip: 0.45 }, { name: 'Çarşı içi', lig: 1, fee: 25, ai: 'kolay', sure: 0, slip: 0.3 }, { name: 'Han avlusu', lig: 1, fee: 50, ai: 'normal', sure: 0, slip: 0.2 },
    { name: 'Konak', lig: 2, fee: 100, ai: 'normal', sure: 40, slip: 0.18 }, { name: 'Kıraathane', lig: 2, fee: 200, ai: 'normal', sure: 35, slip: 0.12 }, { name: 'Yalı', lig: 2, fee: 400, ai: 'zor', sure: 30, slip: 0.1 },
    { name: 'Köşk', lig: 3, fee: 800, ai: 'zor', sure: 30, slip: 0.08 }, { name: 'Kasr', lig: 3, fee: 1500, ai: 'zor', sure: 25, slip: 0.05 }, { name: 'Divanhane', lig: 3, fee: 3000, ai: 'zor', sure: 20, slip: 0.04 },
    { name: 'Saray bahçesi', lig: 4, fee: 6000, ai: 'zor', sure: 25, slip: 0.03 }, { name: 'Has oda', lig: 4, fee: 12000, ai: 'zor', sure: 20, slip: 0.02 }, { name: 'Bezik ustası', lig: 4, fee: 25000, ai: 'zor', sure: 15, slip: 0 }];
  const TRAIN = { slip: 0.6, hedef: 300 };   // alıştırma

  // ---------- Rastgelelik (kayda girer, oyun yeniden yüklenince aynı sürer) ----------
  function rnd(G) { G.seed = (G.seed + 0x6D2B79F5) | 0; let t = G.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(G, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---------- Kartlar ----------
  const kart = (s, r, d) => ({ id: s + r + '.' + d, s, r, sh: false, u: [] });
  const kod = c => c.s + c.r;
  const brisk = c => c.r === 'A' || c.r === '10';
  function deste() { const a = []; for (const d of [1, 2]) for (const s of SUITS) for (const r of RANKS) a.push(kart(s, r, d)); return a; }
  const bul = (G, p, id) => G.hands[p].find(c => c.id === id) || null;

  function create(o) {
    o = o || {};
    const st = o.stage, L = LIGS[st ? st.lig : 1], ai = o.mode === 'ai';
    const G = { mode: o.mode || 'ai', hedef: st ? L.hedef : TRAIN.hedef, slip: st ? st.slip : TRAIN.slip, marks: st ? L.marks : true,
      seed: o.seed != null ? o.seed | 0 : Math.floor((o.rnd || Math.random)() * 2147483647), handNo: 0, dealer: 1, ply: 0, done: false, hist: [],
      players: [{ name: ai ? 'Sen' : '1. Oyuncu', type: 'human', score: 0 }, { name: ai ? 'Rakip' : '2. Oyuncu', type: ai ? 'ai' : 'human', score: 0 }],
      usta: !!(st && L.usta), cikan: [], hands: [[], []], stock: [], tc: null, trump: 'S', phase: 1, trick: [], last: null, stage: 'play', turn: 0, hp: [0, 0], tw: [0, 0], melds: [[], []], biggest: [0, 0], log: [], lastHand: null, hands0: [] };
    deal(G);
    return G;
  }
  function deal(G) {
    const d = shuffle(G, deste());
    G.handNo++; G.dealer = 1 - G.dealer; G.hands = [[], []]; G.phase = 1; G.trick = []; G.last = null; G.stage = 'play'; G.hp = [0, 0]; G.tw = [0, 0]; G.melds = [[], []]; G.cikan = [];
    for (let i = 0; i < 8; i++) { G.hands[0].push(d.pop()); G.hands[1].push(d.pop()); }
    G.tc = d.pop(); G.trump = G.tc.s; G.stock = d; G.turn = 1 - G.dealer; G.log = [];
    if (G.tc.r === '7') { add(G, G.dealer, PTS.yedi); G.log.push({ p: G.dealer, t: 'yedi-acik' }); }
  }
  function add(G, p, n) { G.players[p].score += n; G.hp[p] += n; }

  // ---------- El ----------
  function trickWinner(G, t) {
    const l = t[0].c, f = t[1].c;
    if (f.s === l.s) return V[f.r] > V[l.r] ? t[1].p : t[0].p;
    return f.s === G.trump ? t[1].p : t[0].p;
  }
  const beats = (G, l, c) => (c.s === l.s ? V[c.r] > V[l.r] : c.s === G.trump);
  function legal(G, p) {
    const h = G.hands[p];
    if (G.stage !== 'play' || G.turn !== p) return [];
    if (G.phase === 1 || !G.trick.length) return h.slice();
    const l = G.trick[0].c, same = h.filter(c => c.s === l.s);
    if (same.length) { const hi = same.filter(c => V[c.r] > V[l.r]); return hi.length ? hi : same; }
    const tr = h.filter(c => c.s === G.trump); return tr.length ? tr : h.slice();
  }

  // ---------- Açmalar ----------
  // Yuvalar: her yuva için aday kartlar; önce masadakiler seçilir, en az bir kart elden gelmelidir.
  function slots(list) {
    if (list.some(s => !s.length)) return null;
    const sel = list.map(cs => cs.find(c => c.sh) || cs[0]);
    if (sel.some(c => !c.sh)) return sel;
    for (let i = 0; i < list.length; i++) { const n = list[i].find(c => !c.sh); if (n) { sel[i] = n; return sel; } }
    return null;
  }
  function nOf(cands, n) {
    if (cands.length < n) return null;
    const sh = cands.filter(c => c.sh), ns = cands.filter(c => !c.sh);
    if (!ns.length) return null;
    return sh.slice(0, n - 1).concat(ns).slice(0, n);
  }
  function meldOptions(G, p) {
    if (G.phase !== 1) return [];
    const h = G.hands[p], T = G.trump, out = [];
    const f = (r, s, u) => h.filter(c => c.r === r && (!s || c.s === s) && c.u.indexOf(u) < 0);
    let sel = slots(['A', '10', 'K', 'Q', 'J'].map(r => f(r, T, 'seri')));
    if (sel) out.push({ id: 'seri', pts: MELD.seri, cards: sel.map(c => c.id), u: ['seri', 'ev'] });
    const qs = f('Q', 'S', 'cift'), js = f('J', 'D', 'cift');
    if (qs.length === 2 && js.length === 2 && qs.concat(js).some(c => !c.sh)) out.push({ id: 'cift', pts: MELD.cift, cards: qs.concat(js).map(c => c.id), u: ['cift', 'bezik'] });
    for (const r of ['A', 'K', 'Q', 'J']) { sel = nOf(f(r, null, 'dort'), 4); if (sel) out.push({ id: 'dort' + r, pts: MELD['dort' + r], cards: sel.map(c => c.id), u: ['dort'] }); }
    sel = slots([f('Q', 'S', 'bezik'), f('J', 'D', 'bezik')]);
    if (sel) out.push({ id: 'bezik', pts: MELD.bezik, cards: sel.map(c => c.id), u: ['bezik'] });
    for (const s of SUITS) { sel = slots([f('K', s, 'ev'), f('Q', s, 'ev')]); if (sel) out.push({ id: s === T ? 'kozEv' : 'ev', s, pts: s === T ? MELD.kozEv : MELD.ev, cards: sel.map(c => c.id), u: ['ev'] }); }
    const c7 = h.find(c => c.r === '7' && c.s === T);
    if (c7 && G.tc && G.tc.r !== '7' && G.stock.length > 0) out.push({ id: 'yedi', pts: MELD.yedi, cards: [c7.id], u: [] });
    return out.sort((a, b) => b.pts - a.pts);
  }

  // ---------- Hamleler: { t: 'play', id } · { t: 'meld', i } · { t: 'pass' } ----------
  function moves(G) {
    if (G.done) return [];
    const p = G.turn;
    if (G.stage === 'meld') return meldOptions(G, p).map((o, i) => ({ t: 'meld', i })).concat([{ t: 'pass' }]);
    return legal(G, p).map(c => ({ t: 'play', id: c.id }));
  }
  function isLegal(G, m) { return moves(G).some(x => x.t === m.t && x.id === m.id && x.i === m.i); }

  // Hamleyi uygular; ne olduğunu anlatan özet döner (arayüz yazısı ve ses için).
  function play(G, m) {
    const p = G.turn, u = { p, t: m.t };
    G.ply++;
    if (m.t === 'meld') { const o = meldOptions(G, p)[m.i]; applyMeld(G, p, o); u.meld = o; afterMeld(G, u); return u; }
    if (m.t === 'pass') { afterMeld(G, u); return u; }
    const h = G.hands[p], c = bul(G, p, m.id);
    h.splice(h.indexOf(c), 1); c.sh = false; u.card = c;
    if (G.phase === 1 && c.r === '7' && c.s === G.trump) { add(G, p, PTS.yedi); u.yedi = true; }
    G.trick.push({ p, c });
    if (G.trick.length === 1) { G.turn = 1 - p; return u; }
    // El tamam: kazanan, brisk puanları.
    const w = trickWinner(G, G.trick), b = G.trick.filter(t => brisk(t.c)).length;
    if (b) add(G, w, b * PTS.brisk);
    G.last = { trick: G.trick, w, b }; G.trick = []; G.cikan.push(kod(G.last.trick[0].c), kod(G.last.trick[1].c)); G.tw[w]++; u.w = w; u.b = b;
    G.turn = w;
    if (G.phase === 1) {
      if (meldOptions(G, w).length) G.stage = 'meld'; else draw(G, u);
    } else if (!G.hands[0].length && !G.hands[1].length) { add(G, w, PTS.son); u.son = true; endHand(G, u); }
    return u;
  }
  function applyMeld(G, p, o) {
    add(G, p, o.pts); G.melds[p].push(o.id); G.biggest[p] = Math.max(G.biggest[p], o.pts);
    if (o.id === 'yedi') { const h = G.hands[p], c7 = bul(G, p, o.cards[0]), t = G.tc; h.splice(h.indexOf(c7), 1); t.sh = false; h.push(t); G.tc = c7; c7.sh = false; return; }
    for (const id of o.cards) { const c = bul(G, p, id); c.sh = true; for (const k of o.u) if (c.u.indexOf(k) < 0) c.u.push(k); }
  }
  function afterMeld(G, u) { G.stage = 'play'; draw(G, u); }
  function draw(G, u) {
    const w = G.turn, l = 1 - w;
    G.stage = 'play';
    if (G.stock.length > 1) { G.hands[w].push(G.stock.pop()); G.hands[l].push(G.stock.pop()); return; }
    G.hands[w].push(G.stock.pop()); G.hands[l].push(G.tc); G.tc = null;
    G.phase = 2; for (const h of G.hands) for (const c of h) c.sh = false;
    if (u) u.faz2 = true;
  }
  function endHand(G, u) {
    G.lastHand = { no: G.handNo, hp: G.hp.slice(), tw: G.tw.slice() }; u.elBitti = G.lastHand;
    const s = G.players.map(x => x.score);
    if (s[0] >= G.hedef || s[1] >= G.hedef) { G.done = true; return; }
    deal(G); u.yeniEl = true;
  }

  const seat = G => G.turn;
  const over = G => !!G.done;
  function result(G) {
    const s = G.players.map(x => x.score);
    return { winner: s[0] === s[1] ? null : s[0] > s[1] ? 0 : 1, why: 'hedef', rows: [] };
  }
  function valid(G) {
    return !!G && Array.isArray(G.players) && G.players.length === 2 && Array.isArray(G.hands) && G.hands.length === 2 && Array.isArray(G.stock)
      && (G.stage === 'play' || G.stage === 'meld') && (G.turn === 0 || G.turn === 1) && typeof G.hedef === 'number';
  }

  // ---------- Rakip ----------
  // Kartın elde tutma değeri: güç, brisk, koz ve açma umudu. Küçük değerli kart önce elden çıkar.
  function keep(G, c, h) {
    let v = V[c.r]; if (brisk(c)) v += 6; if (c.s === G.trump) v += 5;
    if (G.phase === 1) {
      if ((c.r === 'K' || c.r === 'Q') && c.u.indexOf('ev') < 0 && h.some(x => x !== c && x.s === c.s && x.r === (c.r === 'K' ? 'Q' : 'K') && x.u.indexOf('ev') < 0)) v += c.s === G.trump ? 10 : 6;
      const bz = (c.s === 'S' && c.r === 'Q') || (c.s === 'D' && c.r === 'J');
      if (bz) { v += 3; if (h.some(x => x.s === (c.s === 'S' ? 'D' : 'S') && x.r === (c.r === 'Q' ? 'J' : 'Q'))) v += 8; }
      if ('AKQJ'.indexOf(c.r) >= 0 && c.r !== '10' && c.u.indexOf('dort') < 0) { const n = h.filter(x => x.r === c.r && x.u.indexOf('dort') < 0).length; if (n >= 2) v += 2 * n; }
      if (c.r === '7' && c.s === G.trump) v -= 4;
      if (c.sh) v -= 2;
    }
    return v;
  }
  function bestMove(G) {
    const p = G.turn, h = G.hands[p];
    if (G.stage === 'meld') { const o = meldOptions(G, p); return o.length ? { t: 'meld', i: 0 } : { t: 'pass' }; }
    const L = legal(G, p); if (!L.length) return null;
    const k = c => keep(G, c, h), min = a => a.reduce((m, c) => (k(c) < k(m) ? c : m)), low = a => a.reduce((m, c) => ((V[c.r] + (brisk(c) ? 8 : 0)) < (V[m.r] + (brisk(m) ? 8 : 0)) ? c : m));
    let c;
    if (!G.trick.length) {
      if (G.phase === 2 && G.usta) { const k2 = kesin(G, p, L); c = k2 || low(L); }
      else if (G.phase === 2) { const aces = L.filter(x => x.r === 'A' && x.s !== G.trump); c = aces.length ? aces[0] : low(L); }
      else c = min(L);
    } else {
      const l = G.trick[0].c, win = L.filter(x => beats(G, l, x));
      if (G.phase === 2) c = win.length ? win.reduce((m, x) => (V[x.r] < V[m.r] ? x : m)) : low(L);
      else if (win.length && G.usta) {
        // Usta: eli almanın değeri = masadaki brisk + alınca açabileceği en büyük açma − harcanan kartın değeri.
        let en = null, enV = -1e9;
        for (const w of win) { const v = (brisk(l) ? 10 : 0) + (brisk(w) ? 10 : 0) + bekleyen(G, p, w) - 0.5 * k(w); if (v > enV) { enV = v; en = w; } }
        c = enV > 0 ? en : min(L);
      }
      else if (win.length) { const ch = min(win); c = (brisk(l) ? k(ch) < 18 : k(ch) < 9) ? ch : min(L); }
      else c = min(L);
    }
    return { t: 'play', id: c.id };
  }
  // Kart c elden çıkınca, eli alırsa açabileceği en büyük açmanın puanı (koz 7 değişimi sayılmaz).
  function bekleyen(G, p, c) {
    const h = G.hands[p], i = h.indexOf(c); h.splice(i, 1);
    const o = meldOptions(G, p).filter(x => x.id !== 'yedi'); h.splice(i, 0, c);
    return o.length ? o[0].pts : 0;
  }
  // Usta: görünmeyen kartlar (deste dışı, eldekiler ve çıkanlar düşülür) içinde onu yenecek kart yoksa kart kesin alır.
  function kesin(G, p, L) {
    const gor = {}; const say = k => { gor[k] = (gor[k] || 0) + 1; };
    G.cikan.forEach(say); G.hands[p].forEach(c => say(kod(c)));
    const gizli = []; for (const s of SUITS) for (const r of RANKS) { const n = 2 - (gor[s + r] || 0); for (let i = 0; i < n; i++) gizli.push({ s, r }); }
    const kozVar = gizli.some(x => x.s === G.trump);
    const a = L.filter(c => !gizli.some(x => x.s === c.s && V[x.r] > V[c.r]) && (c.s === G.trump || !kozVar));
    return a.length ? a.reduce((m, c) => (V[c.r] > V[m.r] ? c : m)) : null;
  }
  function aiMove(G, r) {
    const ms = moves(G); if (!ms.length) return null;
    const x = r ? r() : rnd(G);
    if (G.stage === 'play' && x < G.slip) return ms[Math.floor((r ? r() : rnd(G)) * ms.length)];
    return bestMove(G);
  }
  const hint = G => bestMove(G);

  // ---------- Eğitim tahtaları ----------
  // Kodlarla kurulur: { koz: 'C', ben: ['C7', 'HK'], rakip: [...], acilan: { p: 1, k: 'HA' }, faz: 1, asama: 'play' | 'meld', tur: 0 }.
  function ders(o) {
    const G = create({ mode: 'ai', seed: 7 }), d = deste(), al = k => { const i = d.findIndex(c => kod(c) === k); return d.splice(i, 1)[0]; };
    G.trump = o.koz; G.hands = [o.ben.map(al), o.rakip.map(al)]; G.trick = []; G.hp = [0, 0]; G.tw = [0, 0]; G.melds = [[], []]; G.log = [];
    G.players.forEach(x => { x.score = 0; });
    if (o.acilan) G.trick.push({ p: o.acilan.p, c: al(o.acilan.k) });
    const kozK = d.findIndex(c => c.s === o.koz && c.r !== '7');
    G.tc = o.faz === 2 ? null : d.splice(kozK, 1)[0];
    G.stock = o.faz === 2 ? [] : d.slice(0, 20); G.phase = o.faz || 1; G.stage = o.asama || 'play'; G.turn = o.tur || 0;
    return G;
  }

  // ---------- Çevrimiçi (sunucu hakem) ----------
  // Sunucu hamleyi { f, t } tamsayılarıyla alır: f 0 kart oyna (t: kart no), f 1 açma (t: sıra), f 2 açma yapma.
  // Kart no: renk × 16 + güç × 2 + deste − 1 (0–63). Rakibin eli ve deste sırası sunucudan çıkmaz: gorunum(G, i) yalnız i'nin görebileceğini verir.
  const kartNo = c => SUITS.indexOf(c.s) * 16 + RANKS.indexOf(c.r) * 2 + (+c.id.split('.')[1] - 1);
  function kodla(G, m) { return m.t === 'play' ? { f: 0, t: kartNo(bul(G, G.turn, m.id)) } : m.t === 'meld' ? { f: 1, t: m.i } : { f: 2, t: 0 }; }
  function cevir(G, x) {
    if (!x || !Number.isInteger(x.f) || !Number.isInteger(x.t)) return null;
    if (x.f === 0) { const c = G.hands[G.turn].find(k => k.r !== 'X' && kartNo(k) === x.t); return c ? { t: 'play', id: c.id } : null; }
    return x.f === 1 ? { t: 'meld', i: x.t } : x.f === 2 ? { t: 'pass' } : null;
  }
  function gorunum(G, i) {
    const g = JSON.parse(JSON.stringify(G)), o = 1 - i, gizle = (c, n) => ({ id: 'x' + n, s: 'X', r: 'X', sh: false, u: [] });
    g.seed = 0;
    g.hands[o] = g.hands[o].map((c, n) => (c.sh ? c : gizle(c, n)));
    g.stock = g.stock.map((c, n) => gizle(c, 20 + n));
    return g;
  }

  const Rules = { SUITS, RANKS, V, PTS, MELD, LIGS, STAGES, TRAIN, kod, brisk, beats, trickWinner, legal, meldOptions, moves, isLegal, play, create, deal, seat, over, result, valid, aiMove, bestMove, hint, keep, ders, kartNo, kodla, cevir, gorunum, kesin };
  if (typeof module !== 'undefined') module.exports = Rules; else root.Rules = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
