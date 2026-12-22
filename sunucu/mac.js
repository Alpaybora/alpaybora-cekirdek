'use strict';
// Çevrimiçi maç (15 Aralık 2026; kullanıcı: "multiplayer da konuşma ve mesajlaşma olsun. bu hizmet mağazada ücretli olsun", "ok .yap").
// Sunucu hakemdir: kuralı oyunun kendi logic.js dosyası işletir (oyunlar.js), zarı sunucu atar, tohum istemciye gitmez.
// Protokol kit/net.js ve kit/shell.js ile aynıdır:
//   istemci -> secim{v} (maç öncesi seçim, ALPGAMMON'un zarı; bağlanınca ve değişince), queue, create, join, cancel, move{m}, leave, rematch, emote{e}, mchat{x}, mrtc{k,d}, mreport{last}
//   sunucu  -> queued, room{code}, start{game}, state{ply,m,by,G,left,timeout}, over{winner,score,why,rating}, opp{on,wait},
//              rematch{gone}, emote{e}, mchat{x}, mrtc{k,d}, error{code}
// Zar ve yeni oyunun açılış zarı state.m.z ile gelir; istemci aynı sayıları uygular (GAME.netMove).
//
// Maç içi yazışma ve ses (ücretli, üç kademe; kullanıcı: "a düşük ücret c orta seviye ücret b yüksek ücretle olmalı"):
//   Bronz (sohbet_bronz)  : oda koduyla açılan (arkadaş) maçta yazı ve ses
//   Gümüş (sohbet_gumus)  : her maçta yazı; ses yalnız oda maçında
//   Altın (sohbet_altin)  : her maçta yazı ve ses (tanımadığın rakiple de)
// Yazmak için gönderenin kademesi yeter; sesli görüşmede iki tarafın da kademesi o maça izin vermelidir.
// Kullanıcı, 15 Aralık 2026: "ses ve mesaj satın alabilmek için aylık klüp üyesi olman gerek. ayrıca yabancıyla oynama random olmalı. ancak arkadaş
// listesinde olanları seçebilmeli. random eşleşmede her iki tarafta sesli ve veya mesajlaşma isteğini kabul etmeli."
//   - Kademe ancak Kulüp üyeliği sürerken geçerlidir (uyeMi).
//   - Arkadaş daveti: { t: 'davet', to: KOD } -> karşılıklı arkadaşa { t: 'davet', from, ad }; { t: 'davet-yanit', from, ok } ile maç başlar
//     (arkadaş maçı: oda maçı gibi puansız, kademe kuralı oda maçınınki).
//   - Ayrılma cezası (kullanıcı, 15 Aralık 2026: "oyundan çıkış, isteği yanıtlamadan ayrılış da akçe kaybedilsin"; tutar oyuncunun ligine göre):
//     maçtan çekilen ya da kopup dönmeyen ve rakibinin isteğini (rövanş, yazışma, sesli görüşme, maç daveti) yanıtlamadan ayrılan oyuncuya
//     { t: 'ceza', L: [{ sebep, t }] } gider. Akçe cihazdadır: tutarı istemci ligine göre keser (kit/ek.js) ve { t: 'ceza-ok', n } ile onaylar.
//     Oyuncu çevrimdışıysa ceza kaydında bekler, aynı oyuna dönünce verilir.
//   - Rastgele maçta yazışma iki tarafın kabulüyle açılır: { t: 'mistek', k: 'yazi' } (istek ya da kabul), { t: 'mistek', k: 'yazi', red: true }.
//     Sesli görüşme zaten çaldır / kabul et ile açılır (mrtc ring / accept).
// Engel, süzgeç, hız sınırı, şikayet ve yaptırım arkadaş sohbetindekiyle aynıdır (ag.js). Ses cihazlar arasında akar (WebRTC);
// sunucu yalnız buluşturur.
const crypto = require('crypto');
const { suz } = require('./suzgec');
const { katmanBul, uyeMi } = require('./dogrulama');
const { oyun: oyunBul } = require('./oyunlar');

const ODA_HARF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const BEKLEME = 60;          // kopan oyuncu için bekleme (sn)
const ARA_SURE = 8;          // iki oyun arasında sunucunun yeni oyunu kendiliğinden açması (sn)
const SURE_HAKKI = 3;        // süresi bu kadar dolan oyuncu maçı kaybeder
const ODA_OMRU = 30 * 60e3;  // kullanılmayan oda kodu (ms)
const METIN = 200, KANIT = 20, ELO_K = 24, ELO_ILK = 1200;
const RTC_K = ['ring', 'accept', 'offer', 'answer', 'ice', 'bye', 'busy'];
const ISLER = ['secim', 'ceza-ok', 'queue', 'create', 'join', 'cancel', 'move', 'leave', 'rematch', 'emote', 'mchat', 'mrtc', 'mreport', 'mistek', 'davet', 'davet-yanit', 'davet-iptal'];
const DAVET_SURE = 60e3;

// Kademe ve maç türüne göre izin
function izin(katman, oda) { return { yazi: katman >= 1 && (oda || katman >= 2), ses: katman >= 1 && (oda || katman >= 3) }; }

// Tohumdan [0, 1) aralığında sayı (zar için; kural dosyasındaki üretecin dışında, sunucuya özel).
const kar32 = n => { let t = ((n >>> 0) + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

class Mac {
  constructor({ ag, simdi = () => Date.now(), zamanla = setTimeout, iptal = clearTimeout, rnd = Math.random }) {
    this.ag = ag; this.simdi = simdi; this.zamanla = zamanla; this.iptal = iptal; this.rnd = rnd;
    this.kuyruk = new Map();   // oyun -> pid (hızlı eşleşmede bekleyen)
    this.odalar = new Map();   // kod -> { pid, oyun, t }
    this.maclar = new Map();   // pid -> maç
    this.secimler = new Map(); // pid + '|' + oyun -> maç öncesi seçim (oyunlar.js secim); bellekte durur, istemci her bağlanışta yeniden yollar
    this.davetler = new Map(); // davet edilen pid -> { from, oyun, t }
  }
  get V() { return this.ag.V; }
  hata(b, code) { b.gonder({ t: 'error', code }); }
  yolla(pid, m) { return this.ag.yolla(pid, m); }

  ileti(b, m) {
    if (ISLER.indexOf(m.t) < 0) return false;
    switch (m.t) {
      case 'ceza-ok': this.cezaOk(b, m); break;
      case 'secim': this.secimYaz(b, m); break;
      case 'queue': this.sira(b); break;
      case 'create': this.odaKur(b); break;
      case 'join': this.katil(b, m); break;
      case 'cancel': this.vazgec(b.pid); break;
      case 'move': this.hamle(b, m); break;
      case 'leave': this.ayril(b.pid); break;
      case 'rematch': this.rovans(b.pid); break;
      case 'emote': this.emoji(b, m); break;
      case 'mchat': this.yazi(b, m); break;
      case 'mrtc': this.ses(b, m); break;
      case 'mreport': this.sikayet(b, m); break;
      case 'mistek': this.istek(b, m); break;
      case 'davet': this.davet(b, m); break;
      case 'davet-yanit': this.davetYanit(b, m); break;
      case 'davet-iptal': for (const [k, v] of this.davetler) if (v.from === b.pid) { this.davetler.delete(k); this.yolla(k, { t: 'davet-iptal' }); } break;
    }
    return true;
  }

  // Maç öncesi seçim: oyun denetler; geçersizse eskisi silinir (varsayılanla oynanır) ve oyuncuya bildirilir.
  secimYaz(b, m) {
    const A = oyunBul(b.oyun); if (!b.pid || !A || !A.secim) return;
    const k = b.pid + '|' + A.id, v = A.secim(m.v);
    this.secimler.delete(k); if (!v) return this.hata(b, 'secim');
    this.secimler.set(k, v); if (this.secimler.size > 20000) this.secimler.delete(this.secimler.keys().next().value);
  }
  // ---------- Eşleşme ----------
  hazirlik(b) {
    if (!oyunBul(b.oyun)) { this.hata(b, 'kapali'); return false; }
    const y = this.ag.yaptirim(b.pid); if (y && y.durum === 'yasak') { this.hata(b, 'yasak'); return false; }
    const M = this.maclar.get(b.pid);
    if (M && !M.bitti) { this.hata(b, 'busy'); return false; }
    if (M) this.birak(b.pid);
    this.vazgec(b.pid);
    this.davetKacti(b.pid);
    return true;
  }
  sira(b) {
    if (!this.hazirlik(b)) return;
    const bek = this.kuyruk.get(b.oyun);
    if (bek && bek !== b.pid && this.ag.acik.has(bek)) { this.kuyruk.delete(b.oyun); return this.baslat(b.oyun, [bek, b.pid], false); }
    this.kuyruk.set(b.oyun, b.pid); b.gonder({ t: 'queued' });
  }
  odaKur(b) {
    if (!this.hazirlik(b)) return;
    let kod; do { kod = ''; for (let i = 0; i < 5; i++) kod += ODA_HARF[crypto.randomInt(ODA_HARF.length)]; } while (this.odalar.has(kod));
    this.odalar.set(kod, { pid: b.pid, oyun: b.oyun, t: this.simdi() });
    b.gonder({ t: 'room', code: kod });
  }
  katil(b, m) {
    const kod = typeof m.code === 'string' ? m.code.toUpperCase() : '', o = this.odalar.get(kod);
    if (!o || o.oyun !== b.oyun || this.simdi() - o.t > ODA_OMRU || !this.ag.acik.has(o.pid)) { if (o && this.simdi() - o.t > ODA_OMRU) this.odalar.delete(kod); return this.hata(b, 'room'); }
    if (o.pid === b.pid) return this.hata(b, 'room');
    if (!this.hazirlik(b)) return;
    this.odalar.delete(kod);
    this.baslat(b.oyun, [o.pid, b.pid], true);
  }
  vazgec(pid) {
    for (const [k, v] of this.kuyruk) if (v === pid) this.kuyruk.delete(k);
    for (const [k, v] of this.odalar) if (v.pid === pid) this.odalar.delete(k);
  }

  // ---------- Maç ----------
  ad(pid) { const o = this.ag.oyuncu(pid); return (o && o.ad) || 'Oyuncu'; }
  puan(pid, oyun) { const o = this.ag.oyuncu(pid); return (o && o.puan && o.puan[oyun]) || ELO_ILK; }
  gorunum(G) { const g = JSON.parse(JSON.stringify(G)); g.seed = 0; return g; }   // tohum gizli: gelecek zarlar istemciden bilinemez
  // Gizli bilgili oyunlarda (kart: Bezik) uyarlayıcı her koltuğa ayrı görünüm verir (A.gorunum): rakibin eli ve deste sırası gitmez.
  gorunumu(M, i) { return M.A.gorunum ? M.A.gorunum(M.G, i) : this.gorunum(M.G); }
  baslat(oyun, pids, oda, oncekiKoltuk) {
    const A = oyunBul(oyun);
    if (!oncekiKoltuk && this.rnd() < 0.5) pids = [pids[1], pids[0]];
    const G = A.yeni(A.R, pids.map(p => this.secimler.get(p + '|' + A.id) || null));
    const M = { id: crypto.randomBytes(6).toString('hex'), oyun, A, G, pid: pids, oda, rated: !oda, sure: A.sure, asim: [0, 0], kopuk: [null, null],
      zaman: null, bitti: false, sonuc: null, rovans: new Set(), kanit: [[], []], son: this.simdi(), onay: new Set(), ret: new Set(), istek: {} };   // istek: pid -> yanıt bekleyen istek (rovans, yazi, ses)
    pids.forEach((p, i) => { G.players[i].name = this.ad(p); this.maclar.set(p, M); });
    for (let i = 0; i < 2; i++) this.baslangicYolla(M, i);
    this.saat(M);
    if (!oda) this.ag.olay(oyun, oncekiKoltuk ? 'rovans' : 'mac', M.pid);   // yalnız hızlı eşleşme duyurulur; arkadaş (oda) maçı özeldir
    return M;
  }
  kalan(M) { return Math.max(1000, M.sure * 1000 - (this.simdi() - M.son)); }
  baslangicYolla(M, i) {
    const k = this.katman(M.pid[i]);
    this.yolla(M.pid[i], { t: 'start', game: { seat: i, G: this.gorunumu(M, i), names: [M.G.players[0].name, M.G.players[1].name], sure: M.sure, left: this.kalan(M), rated: M.rated,
      oda: M.oda, sohbet: Object.assign({ katman: k }, izin(k, M.oda)) } });
  }
  koltuk(M, pid) { return M.pid.indexOf(pid); }

  hamle(b, m) {
    const M = this.maclar.get(b.pid); if (!M || M.bitti) return;
    const i = this.koltuk(M, b.pid), mm = m.m;
    if (!mm || !Number.isInteger(mm.f) || !Number.isInteger(mm.t)) return;
    const G = M.G, x = { f: mm.f, t: mm.t };
    if (M.A.R.seat(G) !== i || !(M.A.legal ? M.A.legal(G, x) : M.A.R.legal(G, x))) return this.durumYolla(M, null, -1, false, b.pid);   // yanlış ya da geç hamle: oyuncu sunucudaki duruma döner
    M.asim[i] = 0;
    this.uygula(M, x, i, false);
  }
  // Zarı sunucu çeker ve kurala Rules.cheat ile verir (19 Aralık 2026): kural dosyasının zar biçimi ne olursa olsun (iki zar, Tabula'da üç zar, tur
  // kendiliğinden kapansa da) istemciye giden sayılar (x.z) kuralın kullandığı sayılardır. Sayılar maçın gizli tohumundan türetilir; tohum gönderilmez.
  // Yeni oyunun açılış zarını kural kendi çeker (setup): sonucu x.z (açılış zarı) ve x.r (başlayan oyuncu) ile gider.
  zarCek(G) { const z = []; for (let i = 0; i < 3; i++) z.push(1 + Math.floor(kar32(((G.seed ^ 0x9e3779b9) >>> 0) + (G.rolls + i) * 2654435761) * 6)); return z; }
  uygula(M, x, by, sureDoldu) {
    const G = M.G, A = M.A, R = A.R;
    let info = null;
    if (A.oyna) info = A.oyna(G, x);   // zarsız oyun (kart): uyarlayıcı adımı kendi kuralına çevirip uygular
    else {
      const z = A.zarla ? A.zarla(G, this.zarCek(G)) : this.zarCek(G), r0 = G.rolls; let kullanildi = false;
      R.cheat = z.slice();
      try { info = R.play(G, x); } finally { kullanildi = R.cheat === null; R.cheat = null; }
      if (!info) return false;
      if (kullanildi) x.z = z.slice(0, Math.max(2, Math.min(3, G.rolls - r0)));
      if (x.f === -3) { x.z = G.open ? G.open.slice() : undefined; x.r = G.roller; }
    }
    if (!info) return false;
    M.son = this.simdi();
    this.durumYolla(M, x, by, sureDoldu);
    const s = A.bitti(G);
    if (s) this.bitir(M, s.winner, 'hedef');
    else this.saat(M);
    return true;
  }
  durumYolla(M, x, by, sureDoldu, yalniz) {
    const m = { t: 'state', ply: M.G.ply, m: x, by, G: null, left: this.kalan(M) };
    if (sureDoldu) m.timeout = true;
    const gonder = p => this.yolla(p, Object.assign({}, m, { G: this.gorunumu(M, M.pid.indexOf(p)) }));
    if (yalniz) return gonder(yalniz);
    for (const p of M.pid) gonder(p);
  }
  // Hamle süresi: dolunca sıradaki oyuncunun turu kendiliğinden oynanır (rastgele yasal hamle); üçüncüde maçı kaybeder.
  saat(M) {
    this.iptal(M.zaman);
    if (M.bitti) return;
    const ara = M.A.ara(M.G);
    M.zaman = this.zamanla(() => this.sureBitti(M), ara ? ARA_SURE * 1000 : M.sure * 1000);
  }
  sureBitti(M) {
    if (M.bitti) return;
    const G = M.G, R = M.A.R, i = R.seat(G);
    if (M.A.ara(G)) { this.uygula(M, M.A.ilerlet(G), i, false); return; }
    if (++M.asim[i] >= SURE_HAKKI) return this.bitir(M, 1 - i, 'sure');
    for (let n = 0; n < 60 && !M.bitti && R.seat(G) === i && !M.A.ara(G); n++) {
      const L = M.A.hamleler ? M.A.hamleler(G) : R.moves(G), oyna = L.filter(x => x.f >= 0), sec = oyna.length ? oyna : L;
      if (!sec.length) break;
      const x = sec[Math.floor(this.rnd() * sec.length)];
      this.uygula(M, { f: x.f, t: x.t }, i, true);
    }
  }
  bitir(M, winner, why) {
    if (M.bitti) return;
    M.bitti = true; this.iptal(M.zaman); M.kopuk.forEach(z => z && this.iptal(z));
    const score = [M.G.players[0].score, M.G.players[1].score];
    let d = 0;
    if (M.rated && winner != null) {
      const a = this.puan(M.pid[0], M.oyun), c = this.puan(M.pid[1], M.oyun), e = 1 / (1 + Math.pow(10, (c - a) / 400));
      d = Math.round(ELO_K * ((winner === 0 ? 1 : 0) - e));
      [[0, a + d], [1, c - d]].forEach(([i, v]) => { const o = this.ag.oyuncu(M.pid[i]); if (o) { o.puan = o.puan || {}; o.puan[M.oyun] = v; } });
      this.ag.depo.kaydet();
    }
    M.sonuc = { winner, score, why };
    M.pid.forEach((p, i) => {
      const m = { t: 'over', winner, score, why };
      if (M.rated && winner != null) m.rating = { you: this.puan(p, M.oyun), d: i === 0 ? d : -d };
      this.yolla(p, m);
    });
  }
  ayril(pid) {
    this.vazgec(pid);
    const M = this.maclar.get(pid); if (!M) return;
    const i = this.koltuk(M, pid);
    if (!M.bitti) { this.bitir(M, 1 - i, 'cekildi'); this.ceza(pid, M.oyun, 'cekildi'); M.istek[pid] = null; }
    this.birak(pid);
  }
  birak(pid) {
    const M = this.maclar.get(pid); if (!M) return;
    if (M.istek[pid]) { this.ceza(pid, M.oyun, M.istek[pid]); M.istek[pid] = null; }   // rakibin isteği yanıtsız kaldı
    this.maclar.delete(pid);
    const o = M.pid[1 - this.koltuk(M, pid)];
    if (M.bitti && this.maclar.get(o) === M && M.rovans.size) this.yolla(o, { t: 'rematch', gone: 1 });
  }
  rovans(pid) {
    const M = this.maclar.get(pid); if (!M || !M.bitti) return;
    const o = M.pid[1 - this.koltuk(M, pid)];
    if (this.maclar.get(o) !== M || !this.ag.acik.has(o)) return this.yolla(pid, { t: 'rematch', gone: 1 });
    M.rovans.add(pid); M.istek[pid] = null;
    if (M.rovans.size < 2) { M.istek[o] = 'rovans'; return this.yolla(o, { t: 'rematch' }); }
    this.baslat(M.oyun, [M.pid[1], M.pid[0]], M.oda, true);   // rövanşta koltuklar değişir (ilk atış öbürüne)
  }

  // ---------- Bağlantı ----------
  dondu(b) {   // hello sonrası: süren maç varsa kaldığı yerden; bekleyen ceza verilir
    this.cezaYolla(b.pid);
    const M = this.maclar.get(b.pid); if (!M || M.bitti) return;
    const i = this.koltuk(M, b.pid);
    if (M.kopuk[i]) { this.iptal(M.kopuk[i]); M.kopuk[i] = null; this.yolla(M.pid[1 - i], { t: 'opp', on: true }); }
    this.baslangicYolla(M, i);
  }
  // ---------- Ayrılma cezası ----------
  ceza(pid, oyun, sebep) {
    const o = this.ag.oyuncu(pid); if (!o) return;
    const L = o.ceza = o.ceza || []; L.push({ sebep, t: this.simdi(), oyun }); if (L.length > 20) L.shift();
    this.ag.depo.kaydet();
    this.cezaYolla(pid);
  }
  cezaYolla(pid) {
    const o = this.ag.oyuncu(pid), S = this.ag.acik.get(pid); if (!o || !o.ceza || !o.ceza.length || !S) return;
    for (const b of S) { const L = o.ceza.filter(c => c.oyun === b.oyun); if (L.length) b.gonder({ t: 'ceza', L: L.map(c => ({ sebep: c.sebep, t: c.t })) }); }
  }
  cezaOk(b, m) {   // istemci kesti: o oyunun ilk n cezası silinir
    const o = this.ag.oyuncu(b.pid); if (!o || !o.ceza) return;
    let n = Math.max(0, Math.min(20, m.n | 0));
    o.ceza = o.ceza.filter(c => !(c.oyun === b.oyun && n-- > 0)); if (!o.ceza.length) delete o.ceza;
    this.ag.depo.kaydet();
  }
  davetKacti(pid) {   // davet edilen, yanıtlamadan başka maça geçti ya da ayrıldı
    const d = this.davetler.get(pid); if (!d) return;
    this.davetler.delete(pid);
    if (this.simdi() - d.t <= DAVET_SURE) { this.yolla(d.from, { t: 'davet-ret' }); this.ceza(pid, d.oyun, 'davet'); }
  }
  koptu(pid) {   // oyuncunun son bağlantısı kapandı
    for (const [k, v] of this.kuyruk) if (v === pid) this.kuyruk.delete(k);
    if (this.davetler.has(pid)) this.zamanla(() => { if (!this.ag.acik.has(pid)) this.davetKacti(pid); }, BEKLEME * 1000);
    const M0 = this.maclar.get(pid);
    if (M0 && M0.bitti && M0.istek[pid]) this.zamanla(() => { if (!this.ag.acik.has(pid) && this.maclar.get(pid) === M0) this.birak(pid); }, BEKLEME * 1000);   // rövanş isteği açıkken gitti
    const M = this.maclar.get(pid); if (!M || M.bitti) return;
    const i = this.koltuk(M, pid);
    if (M.kopuk[i]) return;
    this.yolla(M.pid[1 - i], { t: 'opp', on: false, wait: BEKLEME });
    M.kopuk[i] = this.zamanla(() => { M.kopuk[i] = null; if (!this.ag.acik.has(pid)) { this.bitir(M, 1 - i, 'ayrildi'); this.ceza(pid, M.oyun, 'ayrildi'); M.istek[pid] = null; } }, BEKLEME * 1000);
  }

  // ---------- Maç içi tepki, yazışma, ses ----------
  rakip(b) { const M = this.maclar.get(b.pid); if (!M) return null; const i = this.koltuk(M, b.pid); return { M, i, o: M.pid[1 - i] }; }
  engelli(a, c) {
    const x = this.ag.oyuncu(a), y = this.ag.oyuncu(c); if (!x || !y) return true;
    return (!!y.kod && x.engel.indexOf(y.kod) >= 0) || (!!x.kod && y.engel.indexOf(x.kod) >= 0);
  }
  katman(pid) { const now = this.simdi(); return uyeMi(this.ag.depo, pid, now) ? katmanBul(this.ag.depo, pid, now) : 0; }   // Kulüp üyeliği şart
  izni(pid, M) { return izin(this.katman(pid), M.oda); }
  yaziAcik(M) { return M.oda || M.onay.size === 2; }   // rastgele maçta iki taraf da kabul etmiş olmalı
  emoji(b, m) {
    const r = this.rakip(b); if (!r || r.M.bitti || !Number.isInteger(m.e) || m.e < 0 || m.e > 40 || this.ag.hizli(b.pid)) return;
    this.yolla(r.o, { t: 'emote', e: m.e });
  }
  yazi(b, m) {
    const r = this.rakip(b); if (!r || typeof m.x !== 'string') return;
    const y = this.ag.yaptirim(b.pid); if (y) return this.hata(b, y.durum === 'yasak' ? 'yasak' : 'susturuldu');
    if (!this.izni(b.pid, r.M).yazi) return this.hata(b, 'katman');
    if (this.engelli(b.pid, r.o)) return this.hata(b, 'engel');
    if (!this.yaziAcik(r.M)) return this.hata(b, 'onay');
    if (this.ag.hizli(b.pid)) return this.hata(b, 'hiz');
    const s = suz(m.x.slice(0, METIN)); if (!s.ok) return this.hata(b, s.neden === 'bos' ? 'icerik' : s.neden);
    const K = r.M.kanit[r.i]; K.push({ x: s.metin, t: this.simdi() }); if (K.length > KANIT) K.shift();
    const ileti = { t: 'mchat', x: s.metin };
    b.gonder(Object.assign({ ben: 1 }, ileti));   // gönderene süzülmüş hâli döner
    this.yolla(r.o, ileti);
  }
  ses(b, m) {
    const r = this.rakip(b); if (!r || r.M.bitti || RTC_K.indexOf(m.k) < 0) return;
    if (m.d !== undefined && JSON.stringify(m.d).length > 8000) return;
    if (m.k !== 'bye' && m.k !== 'busy') {
      const y = this.ag.yaptirim(b.pid); if (y) return this.hata(b, y.durum === 'yasak' ? 'yasak' : 'susturuldu');
      if (!this.izni(b.pid, r.M).ses) return this.hata(b, 'katman');
      if (this.engelli(b.pid, r.o)) return this.hata(b, 'engel');
      if (m.k === 'ring' && !this.izni(r.o, r.M).ses) return b.gonder({ t: 'mrtc', k: 'noses' });   // rakibin kademesi sese izin vermiyor
    }
    if (m.k === 'ring') r.M.istek[r.o] = 'ses';
    if (m.k === 'accept' || m.k === 'busy' || m.k === 'bye') { r.M.istek[b.pid] = null; if (m.k === 'bye' && r.M.istek[r.o] === 'ses') r.M.istek[r.o] = null; }   // yanıt ya da arayan vazgeçti
    if (!this.yolla(r.o, { t: 'mrtc', k: m.k, d: m.d }) && m.k === 'ring') { r.M.istek[r.o] = null; b.gonder({ t: 'mrtc', k: 'off' }); }
  }
  // Rastgele maçta yazışma isteği: ilk istek rakibe sorulur; rakip de isterse (kabul) yazışma iki taraf için açılır.
  istek(b, m) {
    const r = this.rakip(b); if (!r || r.M.bitti || m.k !== 'yazi' || r.M.oda) return;
    const M = r.M;
    M.istek[b.pid] = null;   // yanıt verdi (kabul ya da ret)
    if (m.red) { if (M.onay.has(r.o)) { M.onay.delete(r.o); M.ret.add(r.o); this.yolla(r.o, { t: 'mistek', k: 'yazi', durum: 'red' }); } return; }
    if (this.engelli(b.pid, r.o)) return this.hata(b, 'engel');
    const y = this.ag.yaptirim(b.pid); if (y) return this.hata(b, y.durum === 'yasak' ? 'yasak' : 'susturuldu');
    if (M.onay.has(b.pid)) return;
    if (!M.onay.size && M.ret.has(b.pid)) return this.hata(b, 'onay');   // reddedilen istek aynı maçta yinelenmez
    if (!M.onay.size && !this.izni(b.pid, M).yazi) return this.hata(b, 'katman');   // isteyen yazabilmeli; kabul eden yazamasa da okur
    M.onay.add(b.pid);
    if (M.onay.size === 2) { for (const p of M.pid) this.yolla(p, { t: 'mistek', k: 'yazi', durum: 'acik' }); return; }
    b.gonder({ t: 'mistek', k: 'yazi', durum: 'bekliyor' });
    M.istek[r.o] = 'yazi'; this.yolla(r.o, { t: 'mistek', k: 'yazi', durum: 'istek' });
  }
  // Arkadaş daveti: yalnız karşılıklı arkadaşa, aynı oyunda ve çevrimiçiyken; 60 sn geçerli.
  davet(b, m) {
    if (typeof m.to !== 'string' || !oyunBul(b.oyun)) return this.hata(b, 'kapali');
    const o = this.ag.oyuncu(b.pid), hp = this.ag.kodla(m.to), h = hp && this.ag.oyuncu(hp);
    if (!h || !this.ag.bag(o, h)) return this.hata(b, 'engel');
    const acik = this.ag.acik.get(hp); if (!acik || ![...acik].some(x => x.oyun === b.oyun)) return this.hata(b, 'davetyok');
    const Mh = this.maclar.get(hp); if (Mh && !Mh.bitti) return this.hata(b, 'davetmesgul');
    if (!this.hazirlik(b)) return;
    this.davetler.set(hp, { from: b.pid, oyun: b.oyun, t: this.simdi() });
    for (const x of acik) if (x.oyun === b.oyun) x.gonder({ t: 'davet', from: o.kod, ad: o.ad || '' });
    b.gonder({ t: 'davet-gitti', to: m.to });
  }
  davetYanit(b, m) {
    const d = this.davetler.get(b.pid); if (!d) return this.hata(b, 'davetyok');
    const g = this.ag.oyuncu(d.from); if (!g || typeof m.from !== 'string' || g.kod !== m.from) return;
    this.davetler.delete(b.pid);
    if (!m.ok || this.simdi() - d.t > DAVET_SURE || d.oyun !== b.oyun || !this.ag.acik.has(d.from)) { this.yolla(d.from, { t: 'davet-ret' }); return; }
    const Mg = this.maclar.get(d.from); if (Mg && !Mg.bitti) return this.hata(b, 'davetmesgul');
    if (!this.hazirlik(b)) return;
    this.baslat(b.oyun, [d.from, b.pid], true);
  }
  sikayet(b, m) {
    const r = this.rakip(b); if (!r) return;
    const istemci = Array.isArray(m.last) ? m.last.filter(x => typeof x === 'string').slice(-5).map(x => x.slice(0, METIN)) : [];
    this.ag.sikayetYaz(b, r.o, (this.ag.oyuncu(r.o) || {}).kod || '', r.M.kanit[1 - r.i].slice(), istemci, r.M.id);
  }
}
module.exports = { Mac, izin, ISLER };
