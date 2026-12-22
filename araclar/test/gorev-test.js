// Kardeş oyun görevleri sınaması (çekirdek 94). alpaybora-network.js sahte cihazda çalıştırılır; havuz, seçim, gidiş ve dönüş denetlenir. Ödül hiçbir yerde verilmez.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), K = path.join(__dirname, '..', '..');
const AG = fs.readFileSync(path.join(K, 'cekirdek/ag/dosyalar/alpaybora-network.js'), 'utf8'), KAYIT = JSON.parse(fs.readFileSync(path.join(K, 'oyunlar.json'), 'utf8')).oyunlar;
let kotu = 0; const bak = (k, m) => { console.log((k ? 'tamam  ' : 'SORUN  ') + m); if (!k) kotu++; };
function cihaz(oyun, { dil = 'tr', plat = 'ios', kurulu = [], gun = 0, depo = {} } = {}) {
  const T0 = Date.UTC(2026, 11, 22, 9) + gun * 864e5, acilan = [], olay = [], inci = []; let tik = null, url = null;
  class D extends Date { constructor(...a) { super(...(a.length ? a : [T0])); } static now() { return T0; } }
  const el = () => ({ dataset: {}, style: {}, classList: { add() {} }, setAttribute() {}, remove() {}, appendChild() {}, addEventListener() {}, querySelector: () => null });
  const w = { Capacitor: { isNativePlatform: () => true, getPlatform: () => plat, Plugins: { AppLauncher: { canOpenUrl: async ({ url: u }) => ({ value: kurulu.some(k => u.includes('alpaybora-' + k + ':') || u.endsWith('.' + k)) }), openUrl: async ({ url: u }) => { acilan.push(u); } }, App: { addListener: (a, f) => { if (a === 'appUrlOpen') url = f; }, getLaunchUrl: async () => null } } }, location: {} };
  const c = { window: w, console, Date: D, Math, JSON, Promise, URL, setTimeout: f => { f(); return 1; }, clearTimeout() {}, encodeURIComponent, decodeURIComponent, localStorage: { getItem: k => depo[k] || null, setItem: (k, v) => { depo[k] = v; } },
    document: { currentScript: null, documentElement: { lang: dil }, head: el(), body: el(), createElement: el, addEventListener: (a, f) => { if (a === 'click') tik = f; }, getElementById: () => null } };
  vm.createContext(c); vm.runInContext(AG, c); const A = w.AlpayboraNetwork;
  A.init({ oyun, inciEkle: n => inci.push(n), olc: (a, v) => olay.push([a, v]) });
  return { A, acilan, olay, inci, depo, git: u => A._gelen(u), bas: d => tik({ target: { closest: () => ({ dataset: d }) } }) };
}
(async () => {
  const bekle = () => new Promise(r => setTimeout(r, 10));
  const h = cihaz('hapis'); await h.A.tara(); await bekle();
  const L = h.A.gorevler();
  bak(L.length === 3 && L.every(x => ['gulbaha', 'terstavla'].includes(x.oyun)), 'iOS: yalnız yayındaki iki oyunun görevi (' + L.map(x => x.oyun + ':' + x.gorev).join(', ') + ')');
  bak(new Set(L.map(x => x.oyun + x.gorev)).size === 3, 'satırlar tekrarsız');
  const html = h.A.gorevHtml(); bak(/data-ag="indir"/.test(html) && !/data-ag="gorev"/.test(html) && !/inci|akçe|ödül/i.test(html), 'kurulu olmayan oyunda İndir; ödülden söz edilmez');
  bak(cihaz('gulbaha').A.gorevler().every(x => x.oyun === 'terstavla'), 'oyun kendini göstermez');
  bak(cihaz('hapis', { plat: 'android' }).A.gorevHtml() === '', 'Android: görevli oyun satışta değilse bölüm çizilmez');
  const gunler = new Set(); for (let g = 0; g < 6; g++) gunler.add(cihaz('hapis', { gun: g }).A.gorevler().map(x => x.oyun + x.gorev).join()); bak(gunler.size > 2, 'görevler günden güne değişir (' + gunler.size + ' / 6)');
  // havuz: her Kit oyununda ortak ikisi; İngilizce metinler var
  const G = KAYIT.filter(o => !['tintema', 'zincirleme', 'izkapan'].includes(o.id)), en = cihaz('hapis', { dil: 'en' }).A;
  bak(G.every(o => h.A.gorevHavuz(o.id).length >= 2) && !h.A.gorevHavuz('tintema').length, 'havuz: ' + G.length + ' oyunda en az iki görev; Tintema, Zincirleme ve İzkapan dışında');
  bak(['gulbaha', 'terstavla'].every(id => h.A.gorevHavuz(id).length === 3), 'yayındaki tavlalarda günde üç görev');
  let tr = 0; for (let g = 0; g < 4; g++) { const e = cihaz('hapis', { dil: 'en', gun: g }).A; for (const o of G) for (const x of e.gorevHavuz(o.id)) if (/[çğışöüÇĞİŞÖÜ]/.test(x.metin)) tr++; } bak(!tr && en.gorevHavuz('hex').length === 3, 'İngilizce metinler eksiksiz');
  // Oyunların kendi görev kayıtlarıyla aynı mı (depo yandaysa)
  let bakilan = 0, fark = []; const src = AG.slice(AG.indexOf('const GOREV_OZEL'), AG.indexOf('const GOREV_ORTAK')), OZ = vm.runInNewContext('(' + src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1) + ')');
  for (const o of KAYIT) for (const f of ['oyun/game/game.js', 'game/game.js']) { const y = path.join(K, '..', o.klasor || o.id, f); if (!OZ[o.id] || !fs.existsSync(y)) continue; const m = /gorevler: \[(\{ id: .*?\})\]/.exec(fs.readFileSync(y, 'utf8')); if (!m) continue; bakilan++; const ids = [...m[1].matchAll(/\{ id: '(\w+)'.*?n: (\d+)/g)].map(q => q[1] + q[2]).join(); if (ids !== OZ[o.id].map(q => q[0] + q[1]).join()) fark.push(o.id); }
  bak(!fark.length, 'oyuna özel görevler oyunların kendi listesiyle aynı (' + bakilan + ' oyun)' + (fark.length ? ': ' + fark : ''));
  // Gidiş: Hapis → Gulbaha, görev biter, dönüş ✓
  const a = cihaz('hapis', { kurulu: ['gulbaha'] }); await a.A.tara(); await bekle(); const s = a.A.gorevler(); bak(s[0].oyun === 'gulbaha' && s[0].kurulu, 'kurulu oyun öne gelir');
  await a.bas({ ag: 'gorev', id: 'gulbaha', gorev: 'kazan' }); bak(a.acilan[0] === 'alpaybora-gulbaha://ag?kaynak=hapis&gorev=kazan', 'Oyna, görevle birlikte kardeş oyunu açar');
  const b = cihaz('gulbaha', { kurulu: ['hapis'] }); await b.git(a.acilan[0]); bak(b.A.kayit().gIstek && b.A.kayit().gIstek.gorev === 'kazan', 'kardeş oyun görevi tanır');
  bak(!b.A.gorevTamam('oyna') && b.A.gorevTamam('kazan') && !b.A.gorevTamam('kazan'), 'yalnız istenen görev bitince, bir kez dönüş önerilir');
  const gun = 20261222, d = 'alpaybora-hapis://ag?kaynak=gulbaha&gorev=kazan&bitti='; await a.git(d + (gun - 1)); bak(!a.A.kayit().gBitti, 'eski günün dönüşü sayılmaz');
  await a.git(d + gun); bak(a.A.kayit().gBitti['gulbaha:kazan'] === gun && a.A.gorevler(3).some(x => x.oyun === 'gulbaha' && x.gorev === 'kazan' ? x.bitti : false) === a.A.gorevler(3).some(x => x.oyun === 'gulbaha' && x.gorev === 'kazan'), 'dönüşte görev ✓ olur');
  bak(!a.inci.length && !b.inci.length, 'iki oyunda da ağ ödülü verilmez (Apple 3.2.2(vi))');
  await a.git('alpaybora-hapis://ag?kaynak=gulbaha&gorev=<b>x&bitti=' + gun); await a.git('alpaybora-hapis://ag?kaynak=gulbaha&gorev=yok&bitti=' + gun); bak(Object.keys(a.A.kayit().gBitti).length === 1, 'uydurma görev adı kabul edilmez');
  console.log(kotu ? kotu + ' sorun var.' : 'Kardeş oyun görevleri sınaması temiz.'); process.exit(kotu ? 1 : 0);
})();
