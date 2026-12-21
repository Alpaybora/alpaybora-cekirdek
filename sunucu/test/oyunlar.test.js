'use strict';
// Çevrimiçi maçın bütün oyunlarda sınaması (19 Aralık 2026; kullanıcı: "diğerleri de hazır edilsin").
// Her oyunda gerçek Mac sınıfıyla, iki istemci kopyasıyla bütün maçlar oynanır. İstemciler tohumu bilmez (seed 0); zar ve açılış sunucudan gelir.
// Her adımdan sonra iki istemcinin tahtası sunucununkiyle birebir aynı olmalıdır (tohum ve atış sayacı dışında).
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { Ag } = require('../ag');
const { Depo } = require('../depo');
const { oyun: oyunBul, OYUN_IDLERI, TAVLA_IDLERI, istemciUygula } = require('../oyunlar');

const KAYIT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'oyunlar.json'), 'utf8')).oyunlar;
const AYAR = { oyunlar: Object.fromEntries(OYUN_IDLERI.map(id => [id, { paket: 'com.alpaybora.' + id }])), ayrilmisAdlar: [], adIzinleri: {} };
const sayac = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

function ortam() {
  let saat = 1_800_000_000_000, sira = 1; const Z = new Map();
  const zamanla = (f, ms) => { const id = sira++; Z.set(id, { f, at: saat + ms }); return id; }, iptal = id => Z.delete(id);
  const ilerle = ms => { const hedef = saat + ms; for (;;) { let en = null; for (const [id, z] of Z) if (z.at <= hedef && (!en || z.at < en[1].at)) en = [id, z]; if (!en) break; Z.delete(en[0]); saat = en[1].at; en[1].f(); } saat = hedef; };
  const ag = new Ag({ ayar: AYAR, depo: new Depo(''), simdi: () => saat, zamanla, iptal, rnd: () => 0.9 });
  const oyuncu = (n, oyun) => { const b = { gelen: [], gonder: m => b.gelen.push(m), kapat() {}, pid: '', oyun: '' }; b.pidim = n + '0000000-0000-4000-8000-000000000000'; ag.ileti(b, { t: 'hello', v: 1, game: oyun, pid: b.pidim, name: n.toUpperCase() + 'li' }); return b; };
  return { ag, oyuncu, ilerle };
}
const sade = G => { const g = JSON.parse(JSON.stringify(G)); delete g.seed; delete g.rolls; return g; };

// Bir maçı baştan sona oynatır. sec(L, G): adım seçimi. Dönen: { M, adim, zarli, acilis }
function macOyna(id, sec, o = {}) {
  const A = oyunBul(id), R = A.R, E = ortam(), a = E.oyuncu('a', id), b = E.oyuncu('b', id);
  E.ag.ileti(a, { t: 'queue' }); E.ag.ileti(b, { t: 'queue' });
  const M = E.ag.mac.maclar.get(a.pidim), B = [a, b].sort((x, y) => x.gelen.find(m => m.t === 'start').game.seat - y.gelen.find(m => m.t === 'start').game.seat);
  const GC = B.map(c => JSON.parse(JSON.stringify(c.gelen.find(m => m.t === 'start').game.G))), okunan = B.map(c => c.gelen.length);
  assert.strictEqual(GC[0].seed, 0); assert.ok(M.G.seed !== 0, id + ': tohum sunucuda');
  assert.deepStrictEqual(sade(GC[0]), sade(M.G));
  let adim = 0, zarli = 0, acilis = 0;
  const isle = () => {
    for (let c = 0; c < 2; c++) {
      const yeni = B[c].gelen.slice(okunan[c]); okunan[c] = B[c].gelen.length;
      for (const m of yeni) {
        if (m.t !== 'state') continue;
        assert.strictEqual(m.G.seed, 0, id + ': tohum istemciye gitmez');
        if (m.ply === GC[c].ply + 1 && m.m) { assert.ok(istemciUygula(R, GC[c], m.m), id + ': istemci adımı uygular ' + JSON.stringify(m.m)); if (c === 0) { if (m.m.z && m.m.f !== -3) zarli++; if (m.m.f === -3) acilis++; } }
        else assert.strictEqual(m.ply, GC[c].ply, id + ': istemci sunucudan kopmaz (ply)');
      }
      assert.deepStrictEqual(sade(GC[c]), sade(M.G), id + ': istemci ' + c + ' tahtası sunucuyla aynı (adım ' + adim + ')');
    }
  };
  while (!M.bitti && adim++ < 20000) {
    if (A.ara(M.G) && o.araSunucu) { E.ilerle(60000); isle(); continue; }   // iki oyun arasını sunucu kendisi ilerletir
    const s = R.seat(M.G), L = R.moves(GC[s]);
    assert.ok(L.length, id + ': sıradaki oyuncunun adımı var');
    const x = sec(L, GC[s]), m = { f: x.f, t: x.t };
    if (m.f !== -1 && m.f !== -3) assert.ok(R.play(GC[s], m), id + ': oyuncu kendi adımını uygular');   // zar ve yeni oyun sunucudan beklenir
    E.ag.ileti(B[s], { t: 'move', m });
    isle();
  }
  assert.ok(M.bitti, id + ': maç biter');
  const over = B[0].gelen.filter(m => m.t === 'over').pop();
  assert.strictEqual(over.why, 'hedef'); assert.strictEqual(over.winner, M.G.winner);
  return { M, adim, zarli, acilis, E, B, GC, R, A };
}

for (const id of TAVLA_IDLERI) {
  test(id + ': kural dosyası oyun deposundakiyle aynı', t => {
    const o = KAYIT.find(x => x.id === id), oyunda = path.join(__dirname, '..', '..', '..', o.klasor || id, 'oyun', 'game', 'logic.js');
    if (!fs.existsSync(oyunda)) return t.skip('oyun deposu yanda değil');
    assert.strictEqual(fs.readFileSync(path.join(__dirname, '..', 'kurallar', id + '.js'), 'utf8'), fs.readFileSync(oyunda, 'utf8'));
  });
  test(id + ': çevrimiçi maç Orta lig kurallarıyla, jokersiz ve kendiliğinden zarsız başlar', () => {
    const A = oyunBul(id), G = A.yeni(A.R);
    assert.strictEqual(G.rule.auto, false); assert.ok(G.target >= 1);
    assert.ok(!Object.values(G.rule.jok || {}).some(Boolean), 'joker kapalı');
    assert.ok(G.players.every(p => p.type === 'human'));
  });
  test(id + ': bütün maçlar (rastgele kurala uygun adımlar): iki istemci sunucuyla aynı kalır', () => {
    let zarli = 0;
    for (let k = 0; k < 6; k++) {
      const rnd = sayac(1000 + k * 77 + id.length);
      // pul oynamayı öne alan seçim: küp teklifi, bırakma gibi adımlar da ara sıra seçilir
      const r = macOyna(id, L => { const pul = L.filter(x => x.f >= 0); return pul.length && rnd() < 0.93 ? pul[Math.floor(rnd() * pul.length)] : L[Math.floor(rnd() * L.length)]; }, { araSunucu: k % 2 === 1 });
      zarli += r.zarli;
    }
    assert.ok(zarli > 20, 'zar sunucudan geldi');
  });
  test(id + ': süre dolunca sunucu oynar, istemci kopyası aynı kalır; sırasız ve kuralsız adım geçmez', () => {
    const A = oyunBul(id), R = A.R, E = ortam(), a = E.oyuncu('a', id), b = E.oyuncu('b', id);
    E.ag.ileti(a, { t: 'queue' }); E.ag.ileti(b, { t: 'queue' });
    const M = E.ag.mac.maclar.get(a.pidim), sa = a.gelen.find(m => m.t === 'start').game, GC = JSON.parse(JSON.stringify(sa.G));
    const kim = s => (sa.seat === s ? a : b), s = R.seat(M.G), ply = M.G.ply;
    E.ag.ileti(kim(1 - s), { t: 'move', m: { f: -1, t: 0 } }); assert.strictEqual(M.G.ply, ply, 'sırası olmayan oynayamaz');
    E.ag.ileti(kim(s), { t: 'move', m: { f: 5, t: 9 } }); assert.strictEqual(M.G.ply, ply, 'zar atılmadan pul oynanmaz');
    let okunan = a.gelen.length;
    E.ilerle(46000);   // ilk süre aşımı
    assert.ok(M.G.ply > ply && !M.bitti, 'süre dolunca tur oynandı');
    for (const m of a.gelen.slice(okunan)) if (m.t === 'state' && m.m) { assert.strictEqual(m.ply, GC.ply + 1); assert.ok(istemciUygula(R, GC, m.m)); }
    assert.deepStrictEqual(sade(GC), sade(M.G));
  });
}
