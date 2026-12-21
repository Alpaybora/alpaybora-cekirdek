'use strict';
// Bezik çevrimiçi maç sınaması (21 Aralık 2026): ilk gizli bilgili oyun. Sunucu hakemdir; her istemciye yalnız görebileceğini yollar.
// İstemci her adımda sunucunun görünümünü benimser (kit shell netTam), kendi adımını uygulamaz.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { Ag } = require('../ag');
const { Depo } = require('../depo');
const { oyun: oyunBul, OYUN_IDLERI } = require('../oyunlar');

const KAYIT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'oyunlar.json'), 'utf8')).oyunlar;
const AYAR = { oyunlar: Object.fromEntries(OYUN_IDLERI.map(id => [id, { paket: 'com.alpaybora.' + id }])), ayrilmisAdlar: [], adIzinleri: {} };
const sayac = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

function ortam() {
  let saat = 1_800_000_000_000, sira = 1; const Z = new Map();
  const zamanla = (f, ms) => { const id = sira++; Z.set(id, { f, at: saat + ms }); return id; }, iptal = id => Z.delete(id);
  const ilerle = ms => { const hedef = saat + ms; for (;;) { let en = null; for (const [id, z] of Z) if (z.at <= hedef && (!en || z.at < en[1].at)) en = [id, z]; if (!en) break; Z.delete(en[0]); saat = en[1].at; en[1].f(); } saat = hedef; };
  const ag = new Ag({ ayar: AYAR, depo: new Depo(''), simdi: () => saat, zamanla, iptal, rnd: () => 0.9 });
  const oyuncu = n => { const b = { gelen: [], gonder: m => b.gelen.push(m), kapat() {}, pid: '', oyun: '' }; b.pidim = n + '0000000-0000-4000-8000-000000000000'; ag.ileti(b, { t: 'hello', v: 1, game: 'bezik', pid: b.pidim, name: n.toUpperCase() + 'li' }); return b; };
  return { ag, oyuncu, ilerle };
}
// Görünüm denetimi: i koltuğundaki oyuncu rakibin kapalı kartlarını ve deste sırasını göremez, tohumu bilmez.
function gizliMi(g, i) {
  assert.strictEqual(g.seed, 0, 'tohum gitmez');
  assert.ok(g.hands[1 - i].every(c => c.sh || (c.s === 'X' && c.r === 'X')), 'rakibin kapalı kartları gizli');
  assert.ok(g.stock.every(c => c.s === 'X'), 'deste sırası gizli');
  assert.ok(g.hands[i].every(c => c.s !== 'X'), 'kendi eli açık');
}
function basla(E) {
  const a = E.oyuncu('a'), b = E.oyuncu('b');
  E.ag.ileti(a, { t: 'queue' }); E.ag.ileti(b, { t: 'queue' });
  const M = E.ag.mac.maclar.get(a.pidim), B = [a, b].sort((x, y) => x.gelen.find(m => m.t === 'start').game.seat - y.gelen.find(m => m.t === 'start').game.seat);
  return { M, B };
}

test('bezik: kural dosyası oyun deposundakiyle aynı', t => {
  const o = KAYIT.find(x => x.id === 'bezik'), oyunda = path.join(__dirname, '..', '..', '..', o.klasor, o.kural);
  if (!fs.existsSync(oyunda)) return t.skip('oyun deposu yanda değil');
  assert.strictEqual(fs.readFileSync(path.join(__dirname, '..', 'kurallar', 'bezik.js'), 'utf8'), fs.readFileSync(oyunda, 'utf8'));
});

test('bezik: bütün maçlar; her istemci yalnız kendi görebileceğini alır, sunucu görünümüyle aynı kalır', () => {
  for (let k = 0; k < 5; k++) {
    const rnd = sayac(500 + k * 31), E = ortam(), { M, B } = basla(E), A = M.A, R = A.R;
    const GC = B.map((c, i) => { const g = c.gelen.find(m => m.t === 'start').game.G; gizliMi(g, i); return g; }), okunan = B.map(c => c.gelen.length);
    let adim = 0;
    while (!M.bitti && adim++ < 5000) {
      const s = R.seat(M.G), L = R.moves(GC[s]);
      assert.ok(L.length, 'sıradaki oyuncunun adımı var');
      const m = L[Math.floor(rnd() * L.length)], x = R.kodla(GC[s], m);
      E.ag.ileti(B[s], { t: 'move', m: x });
      for (let c = 0; c < 2; c++) {
        for (const g of B[c].gelen.slice(okunan[c])) if (g.t === 'state') { gizliMi(g.G, c); GC[c] = g.G; }
        okunan[c] = B[c].gelen.length;
        assert.deepStrictEqual(GC[c], A.gorunum(M.G, c), 'istemci ' + c + ' sunucu görünümüyle aynı (adım ' + adim + ')');
      }
    }
    assert.ok(M.bitti, 'maç biter');
    const over = B[0].gelen.filter(m => m.t === 'over').pop();
    assert.strictEqual(over.why, 'hedef');
    assert.ok(Math.max(...over.score) >= M.G.hedef, 'hedefe ulaşıldı');
  }
});

test('bezik: sırasız, kuralsız ve elde olmayan kart oynanamaz; süre dolunca sunucu oynar', () => {
  const E = ortam(), { M, B } = basla(E), R = M.A.R, s = R.seat(M.G), ply = M.G.ply;
  const benim = R.kartNo(M.G.hands[s][0]), rakibin = R.kartNo(M.G.hands[1 - s][0]);
  E.ag.ileti(B[1 - s], { t: 'move', m: { f: 0, t: rakibin } }); assert.strictEqual(M.G.ply, ply, 'sırası olmayan oynayamaz');
  E.ag.ileti(B[s], { t: 'move', m: { f: 0, t: 99 } }); assert.strictEqual(M.G.ply, ply, 'olmayan kart oynanmaz');
  if (!M.G.hands[s].some(c => R.kartNo(c) === rakibin)) { E.ag.ileti(B[s], { t: 'move', m: { f: 0, t: rakibin } }); assert.strictEqual(M.G.ply, ply, 'rakibin kartı oynanmaz'); }
  E.ag.ileti(B[s], { t: 'move', m: { f: 1, t: 0 } }); assert.strictEqual(M.G.ply, ply, 'el almadan açma yapılmaz');
  E.ag.ileti(B[s], { t: 'move', m: { f: 'x', t: benim } }); assert.strictEqual(M.G.ply, ply, 'bozuk adım geçmez');
  E.ilerle(41000);
  assert.ok(M.G.ply > ply && !M.bitti, 'süre dolunca sunucu kurala uygun oynadı');
  const son = B[s].gelen.filter(m => m.t === 'state').pop();
  assert.ok(son.timeout); gizliMi(son.G, s);
});
