'use strict';
// Alpaybora ortak sunucusu. Çalıştırma: npm install && npm start (ayarlar ortam değişkenlerinden; KURULUM.md).
//   POST /dogrula?oyun=<id>   satın alma doğrulayıcısı (cordova-plugin-purchase biçimi)
//   GET  /saglik              ayakta mı
//   WS   /ag                  arkadaş, sohbet, sesli görüşme buluşturması ve kısa ömürlü TURN kimliği (kit/net.js)
//   GET  /yonetim/sikayetler  şikayetler (Authorization: Bearer <YONETICI_ANAHTARI>)
//   POST /yonetim/karar       { id, karar: kapat|sustur|yasak|ac, gun }
// TLS (https/wss) önündeki ters vekilde (Caddy, nginx) ya da barındırma hizmetinde açılır; uygulama yalnız https/wss adresine bağlanır.
const http = require('http'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { ayarYukle } = require('./ayar');
const { Depo } = require('./depo');
const { yeniDogrulama } = require('./dogrulama');
const { appleKaynak, googleKaynak } = require('./magaza');
const { Ag } = require('./ag');
const { turnKaynak } = require('./turn');

const GOVDE_EN_COK = 256 * 1024, IP_BAGLANTI = 20;

function govdeOku(req) {
  return new Promise((ok, red) => {
    let n = 0; const p = [];
    req.on('data', c => { n += c.length; if (n > GOVDE_EN_COK) { red(new Error('büyük')); req.destroy(); } else p.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(p).toString('utf8') || '{}')); } catch (e) { red(e); } });
    req.on('error', red);
  });
}
const yaz = (res, status, nesne) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(nesne)); };
const esit = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

function kur({ ayar = ayarYukle(), depo, apple, google, turn, gunluk = console } = {}) {
  depo = depo || new Depo(ayar.veri);
  if (apple === undefined) apple = ayar.apple ? appleKaynak(ayar) : null;
  if (google === undefined) google = ayar.google ? googleKaynak(ayar) : null;
  if (!apple) gunluk.warn('[sunucu] Apple anahtarları yok: App Store alımları ' + (ayar.dogrulamasizKabul ? 'doğrulanmadan kabul edilir' : 'doğrulanamaz'));
  if (!google) gunluk.warn('[sunucu] Google hizmet hesabı yok: Google Play alımları ' + (ayar.dogrulamasizKabul ? 'doğrulanmadan kabul edilir' : 'doğrulanamaz'));
  const dogrula = yeniDogrulama({ ayar, depo, apple, google, gunluk });
  if (turn === undefined) turn = turnKaynak(ayar);
  if (!turn) gunluk.warn('[sunucu] TURN ayarı yok: sesli görüşme farklı ağlardaki oyuncular arasında çoğu zaman bağlanamaz (KURULUM.md 9)');
  const ag = new Ag({ ayar, depo, turn });

  const sunucu = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    try {
      if (req.method === 'GET' && u.pathname === '/saglik') return yaz(res, 200, { ok: true });
      if (req.method === 'POST' && u.pathname === '/dogrula') {
        const r = await dogrula(u.searchParams.get('oyun') || '', await govdeOku(req));
        return yaz(res, r.status, r.govde);
      }
      if (u.pathname.startsWith('/yonetim/')) {
        const a = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
        if (!ayar.yonetici || !esit(a, ayar.yonetici)) return yaz(res, 401, { ok: false });
        if (req.method === 'GET' && u.pathname === '/yonetim/sikayetler') {
          const durum = u.searchParams.get('durum') || 'acik';
          return yaz(res, 200, { ok: true, sikayetler: depo.v.sikayetler.filter(s => durum === 'hepsi' || s.durum === durum).map(s => Object.assign({}, s, { hedefAd: (depo.v.oyuncular[s.hedef] || {}).ad || '' })), yaptirim: depo.v.yaptirim });
        }
        if (req.method === 'POST' && u.pathname === '/yonetim/karar') {
          const g = await govdeOku(req);
          return yaz(res, ag.karar(String(g.id || ''), String(g.karar || ''), Number(g.gun) || 0) ? 200 : 400, { ok: true });
        }
      }
      yaz(res, 404, { ok: false });
    } catch (e) { yaz(res, 400, { ok: false, message: 'istek okunamadı' }); }
  });

  const ipSay = new Map();
  const wss = new WebSocketServer({ server: sunucu, path: '/ag', maxPayload: 16 * 1024 });
  wss.on('connection', (ws, req) => {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
    if ((ipSay.get(ip) || 0) >= IP_BAGLANTI) { ws.close(1008); return; }
    ipSay.set(ip, (ipSay.get(ip) || 0) + 1);
    const b = { pid: '', oyun: '', gonder: m => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }, kapat: () => ws.close() };
    ws.canli = true; ws.on('pong', () => { ws.canli = true; });
    ws.on('message', veri => { let m; try { m = JSON.parse(String(veri)); } catch (e) { return; } try { ag.ileti(b, m); } catch (e) { gunluk.warn('[ag] ' + e.message); } });
    ws.on('close', () => { ag.koptu(b); const n = (ipSay.get(ip) || 1) - 1; if (n) ipSay.set(ip, n); else ipSay.delete(ip); });
  });
  const nabiz = setInterval(() => wss.clients.forEach(ws => { if (!ws.canli) return ws.terminate(); ws.canli = false; ws.ping(); }), 30000);
  sunucu.on('close', () => { clearInterval(nabiz); depo.kaydet(true); });
  return { sunucu, wss, ag, depo, dogrula };
}

if (require.main === module) {
  const ayar = ayarYukle(), { sunucu, depo } = kur({ ayar });
  sunucu.listen(ayar.port, () => console.log('[sunucu] ' + ayar.port + ' kapısında, ' + Object.keys(ayar.oyunlar).length + ' oyun'));
  const kapat = () => { depo.kaydet(true); process.exit(0); };
  process.on('SIGTERM', kapat); process.on('SIGINT', kapat);
}
module.exports = { kur };
