'use strict';
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { Ag } = require('../ag');
const { Depo } = require('../depo');
const { izin } = require('../mac');

const GUN = 864e5;
const AYAR = { oyunlar: { gulbaha: { paket: 'com.alpaybora.gulbaha' }, hapis: { paket: 'com.alpaybora.hapis' }, adugo: { paket: 'com.alpaybora.adugo' } }, ayrilmisAdlar: ['Alpaybora', 'Neslihan', 'Boransemi', 'Süleyman'], adIzinleri: {} };
const R = require('../kurallar/gulbaha.js');

// Sahte saat: zamanlayıcılar elle ilerletilir.
function ortam(rndDeger = 0.9) {
  let saat = 1_800_000_000_000, sira = 1;
  const Z = new Map();
  const zamanla = (f, ms) => { const id = sira++; Z.set(id, { f, at: saat + ms }); return id; };
  const iptal = id => Z.delete(id);
  const ilerle = ms => {
    const hedef = saat + ms;
    for (;;) {
      let en = null; for (const [id, z] of Z) if (z.at <= hedef && (!en || z.at < en[1].at)) en = [id, z];
      if (!en) break;
      Z.delete(en[0]); saat = en[1].at; en[1].f();
    }
    saat = hedef;
  };
  const depo = new Depo(''), ag = new Ag({ ayar: AYAR, depo, simdi: () => saat, zamanla, iptal, rnd: () => rndDeger });
  const oyuncu = (n, kod, oyun = 'gulbaha') => {
    const b = { gelen: [], gonder: m => b.gelen.push(m), kapat() {}, pid: '', oyun: '' };
    const pid = n + '0000000-0000-4000-8000-000000000000';
    ag.ileti(b, { t: 'hello', v: 1, game: oyun, pid, name: n.toUpperCase() + 'li' });
    b.token = b.gelen.find(m => m.t === 'welcome').token; b.kod = kod; b.pidim = pid;
    if (kod) ag.ileti(b, { t: 'social', code: kod, friends: [], blocked: [] });
    return b;
  };
  const kulup = b => { depo.v.haklar[b.pidim] = { anahtar: 'k:' + b.kod, bitis: saat + 30 * GUN }; };
  const kademe = (b, urun, kulupsuz) => { depo.v.katman[b.pidim] = { anahtar: 'a:' + b.kod, urun, bitis: saat + 30 * GUN }; if (!kulupsuz) kulup(b); };
  const son = (b, t) => { for (let i = b.gelen.length - 1; i >= 0; i--) if (!t || b.gelen[i].t === t) return b.gelen[i]; return null; };
  const hepsi = (b, t) => b.gelen.filter(m => m.t === t);
  return { depo, ag, oyuncu, kademe, kulup, son, hepsi, ilerle, simdi: () => saat };
}
function eslestir(E, a, b) {
  E.ag.ileti(a, { t: 'queue' }); assert.strictEqual(E.son(a).t, 'queued');
  E.ag.ileti(b, { t: 'queue' });
  const sa = E.son(a, 'start').game, sb = E.son(b, 'start').game;
  return { M: E.ag.mac.maclar.get(a.pidim), sa, sb, kim: s => (sa.seat === s ? a : b) };
}
// İstemcinin yapacağının aynısı (oyun/game/game.js, GAME.netMove): zar ve açılış zarı sunucudan gelir.
function istemciUygula(G, m) {
  if (m.f === -1 && m.z) R.cheat = m.z.slice();
  const info = R.play(G, { f: m.f, t: m.t }); R.cheat = null;
  if (m.f === -3 && m.z) { G.open = m.z.slice(); G.roller = m.z[0] > m.z[1] ? 0 : 1; G.turn = G.roller; }
  return info;
}
const ayni = (a, b) => assert.deepStrictEqual({ pts: a.pts, off: a.off, turn: a.turn, roller: a.roller, dice: a.dice, open: a.open, sc: a.players.map(p => p.score) },
  { pts: b.pts, off: b.off, turn: b.turn, roller: b.roller, dice: b.dice, open: b.open, sc: b.players.map(p => p.score) });

test('kural dosyası Gulbaha deposundakiyle aynı', t => {
  const oyunda = path.join(__dirname, '..', '..', '..', 'gulbaha', 'oyun', 'game', 'logic.js');
  if (!fs.existsSync(oyunda)) return t.skip('gulbaha deposu yanda değil');
  assert.strictEqual(fs.readFileSync(path.join(__dirname, '..', 'kurallar', 'gulbaha.js'), 'utf8'), fs.readFileSync(oyunda, 'utf8'));
});

test('hızlı eşleşme: iki oyuncu, tohum gizli, puanlı', () => {
  const E = ortam(), a = E.oyuncu('a'), b = E.oyuncu('b');
  const { M, sa, sb } = eslestir(E, a, b);
  assert.ok(M && !M.oda && M.rated);
  assert.notStrictEqual(sa.seat, sb.seat);
  assert.strictEqual(sa.G.seed, 0); assert.ok(M.G.seed !== 0);
  assert.deepStrictEqual(sa.names, sb.names);
  assert.strictEqual(sa.sohbet.yazi, false);
});

test('bütün bir maç: sunucu hakem, istemci kopyası aynı kalır, puan işlenir', () => {
  const E = ortam(), a = E.oyuncu('a'), b = E.oyuncu('b');
  const { M, sa, kim } = eslestir(E, a, b);
  const GC = JSON.parse(JSON.stringify(sa.G));   // a'nın gördüğü tahta
  let n = 0, okunan = E.hepsi(a, 'state').length;
  while (!M.bitti && n++ < 5000) {
    const s = R.seat(M.G), L = R.moves(M.G), x = L.find(y => y.f >= 0) || L[0];
    E.ag.ileti(kim(s), { t: 'move', m: { f: x.f, t: x.t } });
    const st = E.hepsi(a, 'state').slice(okunan); okunan += st.length;
    for (const m of st) { assert.strictEqual(m.ply, GC.ply + 1); istemciUygula(GC, m.m); assert.strictEqual(m.G.seed, 0); }
    ayni(GC, M.G);
  }
  assert.ok(M.bitti);
  const oa = E.son(a, 'over'), ob = E.son(b, 'over');
  assert.strictEqual(oa.why, 'hedef'); assert.ok(oa.score[M.G.winner] >= 5);
  assert.strictEqual(oa.rating.d, -ob.rating.d); assert.ok(oa.rating.d !== 0);
  const kazanan = kim(M.G.winner);
  assert.ok(E.ag.oyuncu(kazanan.pidim).puan.gulbaha > 1200);
});

test('sırası olmayanın ve kurala aykırı hamle geçmez; oyuncu sunucudaki duruma döner', () => {
  const E = ortam(), a = E.oyuncu('a'), b = E.oyuncu('b');
  const { M, kim } = eslestir(E, a, b);
  const s = R.seat(M.G), ply = M.G.ply;
  E.ag.ileti(kim(1 - s), { t: 'move', m: { f: -1, t: 0 } });
  assert.strictEqual(M.G.ply, ply);
  const geri = E.son(kim(1 - s), 'state'); assert.strictEqual(geri.ply, ply); assert.strictEqual(geri.m, null);
  E.ag.ileti(kim(s), { t: 'move', m: { f: 5, t: 9 } });   // zar atılmadan pul
  assert.strictEqual(M.G.ply, ply);
  E.ag.ileti(kim(s), { t: 'move', m: { f: -1, t: 0 } });
  assert.strictEqual(M.G.ply, ply + 1); assert.ok(M.G.dice);
  assert.deepStrictEqual(E.son(a, 'state').m.z.length, 2);
});

test('süre dolunca tur kendiliğinden oynanır; üçüncüde maç kaybedilir', () => {
  const E = ortam(), a = E.oyuncu('a'), b = E.oyuncu('b');
  const { M } = eslestir(E, a, b);
  const s = R.seat(M.G);
  E.ilerle(M.sure * 1000 + 10);
  assert.strictEqual(M.asim[s], 1); assert.notStrictEqual(R.seat(M.G), s);
  assert.ok(E.son(a, 'state').timeout);
  // öteki oyuncu da oynamıyor: sırayla süreleri dolar, ilk üçe varan kaybeder
  E.ilerle(10 * M.sure * 1000);
  assert.ok(M.bitti); assert.strictEqual(E.son(a, 'over').why, 'sure');
  const kaybeden = M.asim.indexOf(3); assert.ok(kaybeden >= 0);
  assert.strictEqual(E.son(a, 'over').winner, 1 - kaybeden);
});

test('oda kodu: arkadaş katılır, puansız; yanlış kod reddedilir; rövanşta koltuk değişir', () => {
  const E = ortam(), a = E.oyuncu('a'), b = E.oyuncu('b'), c = E.oyuncu('c');
  E.ag.ileti(a, { t: 'create' }); const kod = E.son(a, 'room').code; assert.match(kod, /^[A-Z2-9]{5}$/);
  E.ag.ileti(c, { t: 'join', code: 'ZZZZZ' }); assert.strictEqual(E.son(c, 'error').code, 'room');
  E.ag.ileti(b, { t: 'join', code: kod.toLowerCase() });
  const M = E.ag.mac.maclar.get(a.pidim); assert.ok(M.oda && !M.rated);
  const koltukA = M.pid.indexOf(a.pidim);
  E.ag.ileti(b, { t: 'leave' });
  assert.strictEqual(E.son(a, 'over').why, 'cekildi'); assert.strictEqual(E.son(a, 'over').rating, undefined);
  E.ag.ileti(a, { t: 'rematch' }); assert.strictEqual(E.son(a, 'rematch').gone, 1);   // b ayrıldı
  // yeniden: bu kez ikisi de kalır
  E.ag.ileti(a, { t: 'create' }); E.ag.ileti(b, { t: 'join', code: E.son(a, 'room').code });
  const M2 = E.ag.mac.maclar.get(a.pidim), k2 = M2.pid.indexOf(a.pidim);
  E.ag.ileti(a, { t: 'leave' }); E.ag.mac.maclar.set(a.pidim, M2);   // maç bitti ama ikisi de sonuç ekranında
  E.ag.ileti(b, { t: 'rematch' }); assert.ok(E.son(a, 'rematch'));
  E.ag.ileti(a, { t: 'rematch' });
  const M3 = E.ag.mac.maclar.get(a.pidim); assert.ok(M3 !== M2 && !M3.bitti);
  assert.strictEqual(M3.pid.indexOf(a.pidim), 1 - k2);
  assert.ok(koltukA === 0 || koltukA === 1);
});

test('bağlantı kopar: rakibe haber, dönerse kaldığı yerden, dönmezse kaybeder', () => {
  const E = ortam(), a = E.oyuncu('a'), b = E.oyuncu('b');
  const { M } = eslestir(E, a, b);
  E.ag.koptu(b); assert.deepStrictEqual(E.son(a, 'opp'), { t: 'opp', on: false, wait: 60 });
  const b2 = { gelen: [], gonder: m => b2.gelen.push(m), kapat() {} };
  E.ag.ileti(b2, { t: 'hello', v: 1, game: 'gulbaha', pid: b.pidim, token: b.token });
  assert.ok(b2.gelen.find(m => m.t === 'start')); assert.strictEqual(E.son(a, 'opp').on, true);
  E.ag.koptu(b2); E.ilerle(61000);
  assert.ok(M.bitti); assert.strictEqual(E.son(a, 'over').why, 'ayrildi');
});

test('kademeler: Bronz oda, Gümüş her maçta yazı, Altın her yerde ses', () => {
  assert.deepStrictEqual(izin(0, true), { yazi: false, ses: false });
  assert.deepStrictEqual(izin(1, true), { yazi: true, ses: true });
  assert.deepStrictEqual(izin(1, false), { yazi: false, ses: false });
  assert.deepStrictEqual(izin(2, false), { yazi: true, ses: false });
  assert.deepStrictEqual(izin(2, true), { yazi: true, ses: true });
  assert.deepStrictEqual(izin(3, false), { yazi: true, ses: true });
});

test('maç içi yazışma: kademe, süzgeç, engel, şikayet', () => {
  const E = ortam(), a = E.oyuncu('a', 'AAAAAAAA'), b = E.oyuncu('b', 'BBBBBBBB');
  eslestir(E, a, b);   // hızlı eşleşme
  E.ag.ileti(a, { t: 'mchat', x: 'merhaba' }); assert.strictEqual(E.son(a, 'error').code, 'katman');
  E.kademe(a, 'sohbet_bronz');
  E.ag.ileti(a, { t: 'mchat', x: 'merhaba' }); assert.strictEqual(E.son(a, 'error').code, 'katman');   // Bronz yalnız oda maçında
  E.kademe(a, 'sohbet_gumus');
  // rastgele maçta yazışma iki tarafın kabulüyle açılır
  E.ag.ileti(a, { t: 'mchat', x: 'selam' }); assert.strictEqual(E.son(a, 'error').code, 'onay');
  E.ag.ileti(a, { t: 'mistek', k: 'yazi' });
  assert.strictEqual(E.son(a, 'mistek').durum, 'bekliyor'); assert.strictEqual(E.son(b, 'mistek').durum, 'istek');
  E.ag.ileti(b, { t: 'mistek', k: 'yazi' });   // kabul (b'nin kademesi yok: okur ama yazamaz)
  assert.strictEqual(E.son(a, 'mistek').durum, 'acik'); assert.strictEqual(E.son(b, 'mistek').durum, 'acik');
  E.ag.ileti(a, { t: 'mchat', x: 'iyi oyunlar www.ornek.com' });
  assert.strictEqual(E.son(b, 'mchat'), null);
  E.ag.ileti(a, { t: 'mchat', x: 'iyi oyunlar' });
  assert.deepStrictEqual(E.son(b, 'mchat'), { t: 'mchat', x: 'iyi oyunlar' }); assert.strictEqual(E.son(a, 'mchat').ben, 1);
  // Gümüş: yabancıyla ses yok
  E.ag.ileti(a, { t: 'mrtc', k: 'ring' }); assert.strictEqual(E.son(a, 'error').code, 'katman');
  // b, a'yı engeller
  E.ag.ileti(b, { t: 'social', code: 'BBBBBBBB', friends: [], blocked: ['AAAAAAAA'] });
  E.ag.ileti(a, { t: 'mchat', x: 'selam' }); assert.strictEqual(E.son(a, 'error').code, 'engel');
  // şikayet: kanıt sunucunun gördüğü yazılardır
  E.ag.ileti(b, { t: 'mreport', last: ['iyi oyunlar'] });
  const S = E.depo.v.sikayetler[0];
  assert.strictEqual(S.hedef, a.pidim); assert.strictEqual(S.kanit[0].x, 'iyi oyunlar'); assert.ok(S.mac);
});

test('maç içi ses: Altın yabancıyla arar; rakibin kademesi yoksa "noses"', () => {
  const E = ortam(), a = E.oyuncu('a', 'AAAAAAAA'), b = E.oyuncu('b', 'BBBBBBBB');
  E.kademe(a, 'sohbet_altin');
  eslestir(E, a, b);
  E.ag.ileti(a, { t: 'mrtc', k: 'ring' }); assert.deepStrictEqual(E.son(a, 'mrtc'), { t: 'mrtc', k: 'noses' });
  E.kademe(b, 'sohbet_altin');
  E.ag.ileti(a, { t: 'mrtc', k: 'ring' }); assert.deepStrictEqual(E.son(b, 'mrtc'), { t: 'mrtc', k: 'ring', d: undefined });
  E.ag.ileti(b, { t: 'mrtc', k: 'accept' }); assert.strictEqual(E.son(a, 'mrtc').k, 'accept');
  E.ag.ileti(a, { t: 'mrtc', k: 'offer', d: { sdp: 'x' } }); assert.deepStrictEqual(E.son(b, 'mrtc').d, { sdp: 'x' });
});

test('oda maçında Bronz iki taraf sesli görüşür', () => {
  const E = ortam(), a = E.oyuncu('a', 'AAAAAAAA'), b = E.oyuncu('b', 'BBBBBBBB');
  E.kademe(a, 'sohbet_bronz'); E.kademe(b, 'sohbet_bronz');
  E.ag.ileti(a, { t: 'create' }); E.ag.ileti(b, { t: 'join', code: E.son(a, 'room').code });
  assert.deepStrictEqual(E.son(a, 'start').game.sohbet, { katman: 1, yazi: true, ses: true });
  E.ag.ileti(a, { t: 'mrtc', k: 'ring' }); assert.strictEqual(E.son(b, 'mrtc').k, 'ring');
  E.ag.ileti(b, { t: 'mchat', x: 'duyuyor musun' }); assert.strictEqual(E.son(a, 'mchat').x, 'duyuyor musun');
});

test('maç kaydı olmayan oyunda çevrimiçi maç kapalı', () => {
  const E = ortam(), h = E.oyuncu('h', '', 'adugo');   // tavla oyunlarının hepsi kayıtlı (19 Aralık 2026); masa oyunlarının maç kaydı yok
  E.ag.ileti(h, { t: 'queue' }); assert.strictEqual(E.son(h, 'error').code, 'kapali');
});

test('Gulbaha cihazda "gulbahar" kimliğiyle gelir; sunucu ikisini de tanır', () => {
  const { oyun } = require('../oyunlar');
  assert.strictEqual(oyun('gulbahar').id, 'gulbaha');
  const { ayarYukle } = require('../ayar');
  const a = ayarYukle({});
  assert.strictEqual(a.oyunlar.gulbahar.paket, 'com.alpaybora.gulbaha');
});

test('anlık not olayları: gerçek adlar, gizli ve ayrılmış adlar duyurulmaz, hız sınırı', () => {
  const E = ortam(), izleyen = E.oyuncu('c'), a = E.oyuncu('a'), b = E.oyuncu('b');
  assert.deepStrictEqual(E.son(izleyen, 'olay'), null);   // a ve b, c'den hemen sonra katıldı: oyun başına 20 sn sınırı yüzünden duyurulmadı
  E.ilerle(21000);
  const { M } = eslestir(E, a, b);
  assert.deepStrictEqual(E.son(izleyen, 'olay'), { t: 'olay', k: 'mac', a: M.pid.map(p => (p === a.pidim ? 'Ali' : 'Bli')) });
  assert.strictEqual(E.son(a, 'olay'), null);   // kendi olayı kendine gitmez
  // yeni oyuncu: ilk adını koyunca
  E.ilerle(21000);
  const d = { gelen: [], gonder: m => d.gelen.push(m), kapat() {} };
  E.ag.ileti(d, { t: 'hello', v: 1, game: 'gulbaha', pid: 'd0000000-0000-4000-8000-000000000000' });
  E.ag.ileti(d, { t: 'name', name: 'Selin' });
  assert.deepStrictEqual(E.son(izleyen, 'olay'), { t: 'olay', k: 'yeni', a: ['Selin'] });
  // gizli ad duyurulmaz
  E.ilerle(21000); const n = E.hepsi(izleyen, 'olay').length;
  const g = { gelen: [], gonder: m => g.gelen.push(m), kapat() {} };
  E.ag.ileti(g, { t: 'hello', v: 1, game: 'gulbaha', pid: 'e0000000-0000-4000-8000-000000000000', gizli: true });
  E.ag.ileti(g, { t: 'name', name: 'Deniz' });
  assert.strictEqual(E.hepsi(izleyen, 'olay').length, n);
  // ayrılmış adlar alınamaz
  const h = { gelen: [], gonder: m => h.gelen.push(m), kapat() {} };
  E.ag.ileti(h, { t: 'hello', v: 1, game: 'gulbaha', pid: 'f0000000-0000-4000-8000-000000000000' });
  for (const ad of ['Alpay Bora', 'N3slihan', 'Boran Semi', 'Süleyman']) { h.gelen = []; E.ag.ileti(h, { t: 'name', name: ad }); assert.strictEqual(E.son(h, 'error').code, 'ad', ad); }
});

test('kademe Kulüp üyeliği olmadan geçmez', () => {
  const E = ortam(), a = E.oyuncu('a', 'AAAAAAAA'), b = E.oyuncu('b', 'BBBBBBBB');
  E.kademe(a, 'sohbet_altin', true);   // Kulüp yok
  E.ag.ileti(a, { t: 'create' }); E.ag.ileti(b, { t: 'join', code: E.son(a, 'room').code });
  assert.strictEqual(E.son(a, 'start').game.sohbet.katman, 0);
  E.ag.ileti(a, { t: 'mchat', x: 'selam' }); assert.strictEqual(E.son(a, 'error').code, 'katman');
  E.kulup(a);
  E.ag.ileti(a, { t: 'mchat', x: 'selam' }); assert.strictEqual(E.son(b, 'mchat').x, 'selam');   // arkadaş (oda) maçında onay gerekmez
});

test('rastgele maçta yazışma isteği reddedilirse aynı maçta yinelenmez', () => {
  const E = ortam(), a = E.oyuncu('a', 'AAAAAAAA'), b = E.oyuncu('b', 'BBBBBBBB');
  E.kademe(a, 'sohbet_gumus'); eslestir(E, a, b);
  E.ag.ileti(a, { t: 'mistek', k: 'yazi' }); E.ag.ileti(b, { t: 'mistek', k: 'yazi', red: true });
  assert.strictEqual(E.son(a, 'mistek').durum, 'red');
  E.ag.ileti(a, { t: 'mistek', k: 'yazi' }); assert.strictEqual(E.son(a, 'error').code, 'onay');
  E.ag.ileti(a, { t: 'mchat', x: 'selam' }); assert.strictEqual(E.son(b, 'mchat'), null);
});

test('arkadaş daveti: yalnız karşılıklı arkadaşa; kabul edilince puansız arkadaş maçı başlar', () => {
  const E = ortam(), a = E.oyuncu('a', 'AAAAAAAA'), b = E.oyuncu('b', 'BBBBBBBB'), c = E.oyuncu('c', 'CCCCCCCC');
  E.ag.ileti(a, { t: 'davet', to: 'BBBBBBBB' }); assert.strictEqual(E.son(a, 'error').code, 'engel');   // henüz arkadaş değiller
  E.ag.ileti(a, { t: 'social', code: 'AAAAAAAA', friends: ['BBBBBBBB'], blocked: [] });
  E.ag.ileti(b, { t: 'social', code: 'BBBBBBBB', friends: ['AAAAAAAA'], blocked: [] });
  E.ag.ileti(a, { t: 'davet', to: 'BBBBBBBB' });
  assert.deepStrictEqual(E.son(b, 'davet'), { t: 'davet', from: 'AAAAAAAA', ad: 'Ali' });
  E.ag.ileti(c, { t: 'davet-yanit', from: 'AAAAAAAA', ok: true }); assert.strictEqual(E.son(c, 'error').code, 'davetyok');   // başkası kabul edemez
  E.ag.ileti(b, { t: 'davet-yanit', from: 'AAAAAAAA', ok: true });
  const M = E.ag.mac.maclar.get(a.pidim); assert.ok(M && M.oda && !M.rated); assert.strictEqual(E.ag.mac.maclar.get(b.pidim), M);
  // reddedilen davet
  const d = E.oyuncu('d', 'DDDDDDDD');
  E.ag.ileti(c, { t: 'social', code: 'CCCCCCCC', friends: ['DDDDDDDD'], blocked: [] });
  E.ag.ileti(d, { t: 'social', code: 'DDDDDDDD', friends: ['CCCCCCCC'], blocked: [] });
  E.ag.ileti(c, { t: 'davet', to: 'DDDDDDDD' }); E.ag.ileti(d, { t: 'davet-yanit', from: 'CCCCCCCC', ok: false });
  assert.strictEqual(E.son(c, 'davet-ret').t, 'davet-ret'); assert.strictEqual(E.ag.mac.maclar.get(c.pidim), undefined);
});

test('ayrılma cezası: çekilen, kopup dönmeyen ve isteği yanıtlamadan ayrılan ceza alır; onaylanınca silinir', () => {
  const E = ortam(), a = E.oyuncu('a', 'AAAAAAAA'), b = E.oyuncu('b', 'BBBBBBBB');
  const cezalar = x => E.hepsi(x, 'ceza').map(m => m.L.map(c => c.sebep).join(','));
  // 1) maçtan çekilen
  eslestir(E, a, b); E.ag.ileti(a, { t: 'leave' });
  assert.deepStrictEqual(cezalar(a), ['cekildi']); assert.deepStrictEqual(cezalar(b), []);
  E.ag.ileti(a, { t: 'ceza-ok', n: 1 }); assert.strictEqual(E.ag.oyuncu(a.pidim).ceza, undefined);
  // 2) rakibin rövanş isteğini yanıtlamadan ayrılan (b hâlâ sonuç ekranında, a rövanş istedi)
  a.gelen = []; b.gelen = [];
  E.ag.mac.maclar.set(a.pidim, E.ag.mac.maclar.get(b.pidim));
  E.ag.ileti(a, { t: 'rematch' }); assert.ok(E.son(b, 'rematch'));
  E.ag.ileti(b, { t: 'queue' });   // yanıt vermeden yeni eşleşmeye geçti
  assert.deepStrictEqual(cezalar(b), ['rovans']); assert.deepStrictEqual(cezalar(a), []);
  E.ag.ileti(b, { t: 'cancel' }); E.ag.ileti(b, { t: 'ceza-ok', n: 1 });
  // 3) yazışma isteğini yanıtlamadan çekilen: tek ceza (çekilme)
  E.kademe(a, 'sohbet_gumus'); a.gelen = []; b.gelen = [];
  eslestir(E, a, b); E.ag.ileti(a, { t: 'mistek', k: 'yazi' }); E.ag.ileti(b, { t: 'leave' });
  assert.deepStrictEqual(cezalar(b), ['cekildi']); E.ag.ileti(b, { t: 'ceza-ok', n: 1 });
  // 4) yazışma isteği açıkken maç biter, istenen yanıtlamadan ayrılır
  a.gelen = []; b.gelen = [];
  const { M } = eslestir(E, a, b); E.ag.ileti(a, { t: 'mistek', k: 'yazi' });
  E.ag.mac.bitir(M, 0, 'hedef'); E.ag.ileti(b, { t: 'leave' });
  assert.deepStrictEqual(cezalar(b), ['yazi']); E.ag.ileti(b, { t: 'ceza-ok', n: 1 }); E.ag.ileti(a, { t: 'leave' });
  // 5) yanıtlanan istek ceza getirmez
  a.gelen = []; b.gelen = [];
  const r5 = eslestir(E, a, b); E.ag.ileti(a, { t: 'mistek', k: 'yazi' }); E.ag.ileti(b, { t: 'mistek', k: 'yazi', red: true });
  E.ag.mac.bitir(r5.M, 0, 'hedef'); E.ag.ileti(b, { t: 'leave' }); E.ag.ileti(a, { t: 'leave' });
  assert.deepStrictEqual(cezalar(b), []);
});

test('kopup dönmeyen ceza alır; ceza çevrimdışıyken bekler, dönünce verilir', () => {
  const E = ortam(), a = E.oyuncu('a'), b = E.oyuncu('b');
  eslestir(E, a, b); E.ag.koptu(b); E.ilerle(61000);
  assert.strictEqual(E.son(a, 'over').why, 'ayrildi');
  assert.deepStrictEqual(E.ag.oyuncu(b.pidim).ceza.map(c => c.sebep), ['ayrildi']);
  const b2 = { gelen: [], gonder: m => b2.gelen.push(m), kapat() {} };
  E.ag.ileti(b2, { t: 'hello', v: 1, game: 'gulbaha', pid: b.pidim, token: b.token });
  assert.deepStrictEqual(b2.gelen.find(m => m.t === 'ceza').L.map(c => c.sebep), ['ayrildi']);
  // başka oyunda verilmez
  const b3 = { gelen: [], gonder: m => b3.gelen.push(m), kapat() {} };
  E.ag.ileti(b3, { t: 'hello', v: 1, game: 'hapis', pid: b.pidim, token: b.token });
  assert.strictEqual(b3.gelen.find(m => m.t === 'ceza'), undefined);
});

test('maç davetini yanıtlamadan başka maça geçen ceza alır', () => {
  const E = ortam(), a = E.oyuncu('a', 'AAAAAAAA'), b = E.oyuncu('b', 'BBBBBBBB'), c = E.oyuncu('c');
  E.ag.ileti(a, { t: 'social', code: 'AAAAAAAA', friends: ['BBBBBBBB'], blocked: [] });
  E.ag.ileti(b, { t: 'social', code: 'BBBBBBBB', friends: ['AAAAAAAA'], blocked: [] });
  E.ag.ileti(a, { t: 'davet', to: 'BBBBBBBB' }); E.ag.ileti(b, { t: 'queue' });
  assert.deepStrictEqual(E.son(b, 'ceza').L.map(x => x.sebep), ['davet']); assert.ok(E.son(a, 'davet-ret'));
  assert.ok(c);
});
