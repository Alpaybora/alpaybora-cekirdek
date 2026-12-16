'use strict';
// Oyuncular arası bağlantı: kimlik (hello/welcome), oyuncu adı, arkadaş kodu, yazılı sohbet, sesli görüşme buluşturması, hediye kodu,
// şikayet, engelleme ve kayıt silme. Protokol kit/net.js ve kit/ek.js ile aynıdır. Çevrimiçi maç ve maç içi yazışma/ses mac.js'tedir
// (sunucu hakem; kural oyunun logic.js'i; yalnız oyunlar.js'te kaydı olan oyunlarda açık, ötekilerde 'kapali' döner).
// Kurallar (App Store 1.2, Google Play kullanıcı içeriği politikası):
// - Mesaj ve arama yalnız iki taraf birbirini arkadaş listesine eklemişse ve alıcı göndereni engellememişse geçer.
// - Gönderen Kulüp üyesi olmalıdır (üyelik bu sunucuda mağaza makbuzundan doğrulanır: dogrulama.js).
// - Metin süzülür (suzgec.js): uygunsuz söz yıldızlanır, bağlantı, e-posta ve numara geçmez. Hız sınırı vardır.
// - Şikayette kanıt olarak sunucunun gördüğü son mesajlar saklanır; 7 günde 3 ayrı kişiden şikayet alan hesabın sohbeti
//   inceleme bitene kadar kapanır. Kararı yönetici verir (sunucu.js /yonetim).
// - Mesaj içerikleri saklanmaz; yalnız alıcı çevrimdışıyken en çok 7 gün bekler ve şikayete eklenen son mesajlar tutulur.
const crypto = require('crypto');
const { suz } = require('./suzgec');
const { ayrilmis } = require('./adlar');
const { uyeMi, kimlikMi, katmanBul } = require('./dogrulama');
const { Mac } = require('./mac');

const KOD = /^[A-HJ-NP-Z2-9]{8}$/, LISTE_EN_COK = 100, METIN_EN_COK = 200;
const BEKLEME_GUN = 7, BEKLEYEN_EN_COK = 50, KANIT_EN_COK = 20;
const HIZ = { adet: 8, sure: 30000 };   // 30 saniyede en çok 8 mesaj
const OTOMATIK_SUSTUR = 3;   // 7 günde bu kadar ayrı kişiden şikayet
const RTC_K = ['ring', 'accept', 'offer', 'answer', 'ice', 'bye', 'busy'];
const ozet = x => crypto.createHash('sha256').update(String(x)).digest('hex');

class Ag {
  constructor({ ayar, depo, turn = null, simdi = () => Date.now(), zamanla, iptal, rnd }) {
    this.ayar = ayar; this.depo = depo; this.simdi = simdi; this.turn = turn;
    this.mac = new Mac({ ag: this, simdi, zamanla, iptal, rnd });
    this.acik = new Map();     // pid -> Set(bağlantı)
    this.kanit = new Map();    // 'KODA>KODB' -> [{ x, t }] (yalnız bellekte; şikayette kopyalanır)
    this.hiz = new Map();      // pid -> [zaman]
  }
  get V() { return this.depo.v; }
  // bağlantı: { gonder(nesne), kapat(), pid, oyun }
  koptu(b) { if (b.pid && this.acik.has(b.pid)) { const s = this.acik.get(b.pid); s.delete(b); if (!s.size) { this.acik.delete(b.pid); this.mac.koptu(b.pid); } } }
  hata(b, code) { b.gonder({ t: 'error', code }); }
  yolla(pid, m) { const s = this.acik.get(pid); if (!s) return false; for (const b of s) b.gonder(m); return true; }
  kodla(kod) { return this.V.kodlar[kod] || ''; }
  oyuncu(pid) { return this.V.oyuncular[pid]; }
  yaptirim(pid) { const y = this.V.yaptirim[pid]; return y && (!y.bitis || y.bitis > this.simdi()) ? y : null; }

  ileti(b, m) {
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
    if (m.t === 'hello') return this.merhaba(b, m);
    if (!b.pid) return this.hata(b, 'auth');
    if (this.mac.ileti(b, m)) return;
    switch (m.t) {
      case 'name': return this.adKoy(b, m.name, true);
      case 'social': return this.sosyal(b, m);
      case 'chat': return this.sohbet(b, m);
      case 'rtc': return this.rtc(b, m);
      case 'ice': return this.ice(b);
      case 'gift': return this.hediye(b, m);
      case 'report': return this.sikayet(b, m);
      case 'forget': return this.unut(b);
      case 'gorun': { const o = this.oyuncu(b.pid); if (o) { o.gizli = m.v === false; this.depo.kaydet(); } return; }
      default: return;   // takım ve oyunun kendi iletileri bu sunucuda aktarılmaz
    }
  }

  merhaba(b, m) {
    if (!this.ayar.oyunlar[m.game] || !kimlikMi(m.pid)) return this.hata(b, 'version');
    const V = this.V; let o = V.oyuncular[m.pid], token;
    if (o) { if (!m.token || ozet(m.token) !== o.token) return this.hata(b, 'auth'); token = m.token; }
    else { token = crypto.randomBytes(24).toString('base64url'); o = V.oyuncular[m.pid] = { token: ozet(token), ad: '', kod: '', arkadas: [], engel: [], t: this.simdi() }; }
    if (b.pid) this.koptu(b);
    b.pid = m.pid; b.oyun = m.game; o.son = this.simdi();
    if (!this.acik.has(b.pid)) this.acik.set(b.pid, new Set());
    this.acik.get(b.pid).add(b);
    if (typeof m.gizli === 'boolean') o.gizli = m.gizli;
    if (m.name && m.name !== o.ad) this.adKoy(b, m.name, false);
    this.depo.kaydet();
    b.gonder({ t: 'welcome', token, rating: (o.puan && o.puan[b.oyun]) || 0, name: o.ad, katman: katmanBul(this.depo, b.pid, this.simdi()) });
    this.mac.dondu(b);
  }

  // Sesli görüşme için ICE sunucuları (turn.js). Yalnız görüşme hakkı olana (Kulüp üyesi ya da maç sohbeti kademesi) kısa ömürlü
  // TURN kimliği verilir; TURN ayarı yoksa, hak yoksa ya da Cloudflare yanıt vermezse ice: null döner ve uygulama config.js'tekini kullanır.
  async ice(b) {
    const now = this.simdi(), hak = uyeMi(this.depo, b.pid, now) || katmanBul(this.depo, b.pid, now) > 0;
    let v = null;
    if (this.turn && hak) { try { v = await this.turn(b.pid); } catch (e) { v = null; } }
    b.gonder(v ? { t: 'ice', ice: v.ice, ttl: v.ttl } : { t: 'ice', ice: null });
  }

  adKoy(b, ad, bildir) {
    const o = this.oyuncu(b.pid); ad = String(ad || '').replace(/\s+/g, ' ').trim().slice(0, 16);
    if (!ad) return;
    const s = suz(ad), ayrik = this.ayar.ayrilmisAdlar.find(x => ayrilmis(ad, [x]));   // içinde geçmesi yeter (adlar.js)
    if (!s.ok || s.maskeli || (ayrik && this.ayar.adIzinleri[ayrik] !== b.pid)) { if (bildir) this.hata(b, 'ad'); return; }
    const ilk = !o.ad && this.simdi() - (o.t || 0) < 864e5;
    o.ad = ad; this.depo.kaydet();
    if (ilk) this.olay(b.oyun, 'yeni', [b.pid]);
  }

  // Anlık not için gerçek olay (kit/ek.js "Anlık notlar"): aynı oyundaki çevrimiçi oyunculara, olayın kendi oyuncuları dışında.
  // Adı gizli, ayrılmış, süzgece takılan ya da boş olan oyuncu varsa olay hiç gönderilmez. Oyun başına 20 sn'de en çok bir olay.
  olay(oyun, k, pids) {
    const now = this.simdi(); this.olaySon = this.olaySon || {};
    if (now - (this.olaySon[oyun] || 0) < 20000) return;
    const adlar = [];
    for (const p of pids) {
      const o = this.oyuncu(p), ad = o && String(o.ad || '').split(' ')[0];
      if (!ad || o.gizli || ayrilmis(ad) || suz(ad).maskeli || this.yaptirim(p)) return;
      adlar.push(ad);
    }
    this.olaySon[oyun] = now;
    for (const [pid, S] of this.acik) { if (pids.indexOf(pid) >= 0) continue; for (const b of S) if (b.oyun === oyun) b.gonder({ t: 'olay', k, a: adlar }); }
  }

  sosyal(b, m) {
    const o = this.oyuncu(b.pid), V = this.V;
    if (typeof m.code === 'string' && KOD.test(m.code) && m.code !== o.kod) {
      const sahip = V.kodlar[m.code];
      if (sahip && sahip !== b.pid) return this.hata(b, 'kod');
      if (o.kod && V.kodlar[o.kod] === b.pid) delete V.kodlar[o.kod];
      V.kodlar[m.code] = b.pid; o.kod = m.code;
    }
    const temiz = L => (Array.isArray(L) ? [...new Set(L.filter(k => typeof k === 'string' && KOD.test(k)))].slice(0, LISTE_EN_COK) : null);
    const a = temiz(m.friends), e = temiz(m.blocked);
    if (a) o.arkadas = a; if (e) o.engel = e;
    this.depo.kaydet();
    this.bekleyenVer(b.pid);
  }

  // Gönderen ile alıcı birbirinin listesinde mi, alıcı engellemiş mi
  bag(gonderen, alici) {
    return !!gonderen && !!alici && !!gonderen.kod && !!alici.kod && gonderen.arkadas.indexOf(alici.kod) >= 0 && alici.arkadas.indexOf(gonderen.kod) >= 0
      && alici.engel.indexOf(gonderen.kod) < 0 && gonderen.engel.indexOf(alici.kod) < 0;
  }
  hizli(pid) {
    const now = this.simdi(), L = (this.hiz.get(pid) || []).filter(t => now - t < HIZ.sure);
    if (L.length >= HIZ.adet) { this.hiz.set(pid, L); return true; }
    L.push(now); this.hiz.set(pid, L); return false;
  }
  sohbetIzni(b, kod) {
    const y = this.yaptirim(b.pid); if (y) return { hata: y.durum === 'yasak' ? 'yasak' : 'susturuldu' };
    if (!uyeMi(this.depo, b.pid, this.simdi())) return { hata: 'uye' };
    const o = this.oyuncu(b.pid), hp = this.kodla(kod), h = hp && this.oyuncu(hp);
    if (!h || !this.bag(o, h)) return { hata: 'engel' };
    if (!uyeMi(this.depo, hp, this.simdi())) return { hata: 'aliciuye' };
    return { o, hp, h };
  }

  sohbet(b, m) {
    if (typeof m.to !== 'string' || typeof m.x !== 'string') return;
    const iz = this.sohbetIzni(b, m.to); if (iz.hata) return this.hata(b, iz.hata);
    if (this.hizli(b.pid)) return this.hata(b, 'hiz');
    const s = suz(m.x.slice(0, METIN_EN_COK)); if (!s.ok) return this.hata(b, s.neden === 'bos' ? 'icerik' : s.neden);
    const t = this.simdi(), ileti = { t: 'chat', from: iz.o.kod, x: s.metin };
    const k = iz.o.kod + '>' + iz.h.kod, L = this.kanit.get(k) || []; L.push({ x: s.metin, t }); if (L.length > KANIT_EN_COK) L.shift(); this.kanit.set(k, L);
    if (!this.yolla(iz.hp, ileti)) {
      const B = this.V.bekleyen[iz.hp] = this.V.bekleyen[iz.hp] || [];
      B.push({ from: iz.o.kod, x: s.metin, t }); if (B.length > BEKLEYEN_EN_COK) B.shift();
      this.depo.kaydet();
    }
  }
  bekleyenVer(pid) {
    const B = this.V.bekleyen[pid]; if (!B || !B.length) return;
    const o = this.oyuncu(pid), now = this.simdi();
    for (const x of B) {
      const gp = this.kodla(x.from), g = gp && this.oyuncu(gp);
      if (now - x.t < BEKLEME_GUN * 864e5 && g && this.bag(g, o)) this.yolla(pid, { t: 'chat', from: x.from, x: x.x, at: x.t });
    }
    delete this.V.bekleyen[pid]; this.depo.kaydet();
  }

  rtc(b, m) {
    if (typeof m.to !== 'string' || RTC_K.indexOf(m.k) < 0) return;
    if (m.d !== undefined && JSON.stringify(m.d).length > 8000) return;
    const iz = this.sohbetIzni(b, m.to);
    if (iz.hata) { if (m.k === 'ring') this.hata(b, iz.hata); return; }
    if (!this.yolla(iz.hp, { t: 'rtc', from: iz.o.kod, k: m.k, d: m.d }) && m.k === 'ring') b.gonder({ t: 'rtc', from: iz.h.kod, k: 'off' });
  }

  // Hediye kodu: üyelik gerekmez; yalnız karşılıklı arkadaşa ve alıcı çevrimiçiyse iletilir (kod ayrıca paylaşılabilir).
  hediye(b, m) {
    if (typeof m.to !== 'string' || typeof m.code !== 'string' || m.code.length > 40 || this.yaptirim(b.pid)) return;
    const o = this.oyuncu(b.pid), hp = this.kodla(m.to), h = hp && this.oyuncu(hp);
    if (h && this.bag(o, h)) this.yolla(hp, { t: 'gift', from: o.kod, code: m.code });
  }

  sikayet(b, m) {
    if (typeof m.who !== 'string' || !KOD.test(m.who)) return;
    const o = this.oyuncu(b.pid), hp = this.kodla(m.who);
    const kanit = (this.kanit.get(m.who + '>' + (o.kod || '')) || []).slice();
    this.sikayetYaz(b, hp, m.who, kanit, m.last);
  }
  // Ortak şikayet kaydı (arkadaş sohbeti ve maç içi yazışma). mac: maç içinden geldiyse maçın kimliği.
  sikayetYaz(b, hp, hedefKod, kanit, last, mac) {
    const now = this.simdi(), S = this.V.sikayetler;
    if (!hp || hp === b.pid || !this.oyuncu(hp)) return;
    if (S.some(s => s.sikayetci === b.pid && s.hedef === hp && now - s.t < 864e5)) return b.gonder({ t: 'sikayet-alindi' });   // günde bir kez
    const istemci = Array.isArray(last) ? last.filter(x => typeof x === 'string').slice(-5).map(x => x.slice(0, METIN_EN_COK)) : [];
    const kayit = { id: crypto.randomBytes(6).toString('hex'), t: now, oyun: b.oyun, sikayetci: b.pid, hedef: hp, hedefKod, kanit, istemci, durum: 'acik' };
    if (mac) kayit.mac = mac;
    S.push(kayit);
    const kisiler = new Set(S.filter(s => s.hedef === hp && now - s.t < 7 * 864e5).map(s => s.sikayetci));
    if (kisiler.size >= OTOMATIK_SUSTUR && !this.yaptirim(hp)) this.V.yaptirim[hp] = { durum: 'sustur', t: now, neden: 'otomatik: ' + kisiler.size + ' şikayet' };
    this.depo.kaydet();
    b.gonder({ t: 'sikayet-alindi' });
  }

  // Yönetici kararı: kapat (şikayet yersiz), sustur (gün sayısı kadar; 0 = süresiz), yasak (süresiz), ac (yaptırımı kaldır)
  karar(id, karar, gun) {
    const s = this.V.sikayetler.find(x => x.id === id); if (!s) return false;
    const now = this.simdi();
    if (karar === 'sustur') this.V.yaptirim[s.hedef] = { durum: 'sustur', t: now, bitis: gun > 0 ? now + gun * 864e5 : 0, neden: 'yönetici' };
    else if (karar === 'yasak') this.V.yaptirim[s.hedef] = { durum: 'yasak', t: now, neden: 'yönetici' };
    else if (karar === 'ac') delete this.V.yaptirim[s.hedef];
    else if (karar !== 'kapat') return false;
    s.durum = 'kapandi'; s.karar = karar; s.kararT = now;
    if (karar === 'yasak' || karar === 'sustur') for (const x of this.V.sikayetler) if (x.hedef === s.hedef && x.durum === 'acik') { x.durum = 'kapandi'; x.karar = karar; x.kararT = now; }
    this.depo.kaydet();
    return true;
  }

  // Kayıt silme (App Store 5.1.1(v)): oyuncunun bütün kaydı gider; yaptığı şikayetlerden kimliği çıkar, şikayet içeriği incelemeye kalır.
  unut(b) {
    const V = this.V, pid = b.pid, o = V.oyuncular[pid];
    this.mac.ayril(pid);
    if (o && o.kod && V.kodlar[o.kod] === pid) delete V.kodlar[o.kod];
    delete V.oyuncular[pid]; delete V.haklar[pid]; delete V.katman[pid]; delete V.bekleyen[pid]; delete V.yaptirim[pid];
    for (const k of Object.keys(V.aboneSahibi)) if (V.aboneSahibi[k] === pid) delete V.aboneSahibi[k];
    for (const k of Object.keys(V.islemler)) if (V.islemler[k].pid === pid) V.islemler[k].pid = '';
    for (const s of V.sikayetler) if (s.sikayetci === pid) s.sikayetci = 'silindi';
    V.sikayetler = V.sikayetler.filter(s => s.hedef !== pid || s.durum === 'acik');
    this.hiz.delete(pid);
    this.depo.kaydet(true);
    b.gonder({ t: 'forgotten' });
    this.koptu(b); b.pid = ''; 
  }
}
module.exports = { Ag, ozet };
