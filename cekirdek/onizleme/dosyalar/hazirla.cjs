'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const [cmd, id, dil] = process.argv.slice(2);
assert.match(id, /^[a-z0-9-]+$/);
const read = f => fs.readFileSync(f, 'utf8');
const conf = JSON.parse(read(fs.existsSync('oyun.json') ? 'oyun.json' : 'tavla-ortak.json'));
const aliases = {'uzun-nardi':'uzunnardi', 'hollanda-tavlasi':'hollanda', 'rus-tavlasi':'rustavlasi', hornaskella:'kovalama'};
assert(conf.oyun===id || (aliases[id] && conf.oyun===aliases[id]), 'Yanlış oyun deposu');
const filePlan=path.join(__dirname, 'senaryolar', id+'.json');
const plan=fs.existsSync(filePlan) ? JSON.parse(read(filePlan)) :
  require('./sec.cjs').sec(id,require(path.resolve('oyun/game/logic.js')));
if (plan.imza) console.log('İmza hamleleri', plan.imza);
assert.equal(plan.oyun, id);
assert(plan.ms >= 25000 && plan.ms <= 28000);
if (cmd === '--kontrol') process.exit(0);
assert.equal(cmd, '--kayit');
assert(['tr','en'].includes(dil));
const file = 'www/index.html';
const html = read(file);
assert(!html.includes('kit/vitrin.js'), 'Önce npm run www çalıştırın');
const pos = /<script src="kit\/i18n\.js[^"]*"><\/script>/;
assert(pos.test(html) && html.indexOf('config.js') < html.search(pos));
// Geçici iOS kopyasında oyunun kapalı kapsamdaki gerçek adımını kullan.
// Kaynak depodaki game.js ve normal uygulama paketi bu aşamadan geçmez.
const game='www/game/game.js';
let js=read(game);
if (!js.includes('vitrinAdim(')) {
  assert(/function step\(G, m, tapped\)/.test(js) && js.includes('reset(G) {') &&
    js.includes('function sync(G) {'), 'Oyun adımı bulunamadı');
  js=js.replace('reset(G) {','vitrinAdim(G, m) { step(G, m, false); }, reset(G) {')
    .replace(/function (sync|react|maybeGift|jokGift|godKur|yatayOner|anlat|bekleKur)\([^)]*\) \{/g, s=>s+' if (window.KitVitrin) return;')
    .replace('function pdOffer(G) {', "function pdOffer(G) { if (window.KitVitrin) return '';")
    .replace("if (nm) nm.insertAdjacentHTML('afterbegin', avatarHTML(avatarOf(G, k)", "if (nm && k !== 0) nm.insertAdjacentHTML('afterbegin', avatarHTML(avatarOf(G, k)");
  fs.writeFileSync(game,js);
}
const oran = id==='gulbaha' ? 3 : 1;
fs.copyFileSync(path.join(__dirname,'vitrin.js'), 'www/kit/vitrin.js');
const params = '?vitrin='+id+'&dil='+dil;
const data = JSON.stringify(plan).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
// Yalnız tek kullanımlık www kopyası. Normal pakette betik çağrılmaz.
const header = '<script>history.replaceState(null,"","'+params+'")</script>\n' +
  '<script src="kit/vitrin.js" data-oran="'+oran+'" data-oyun="'+id+'" data-plan="'+data+'"></script>\n';
fs.writeFileSync(file, html.replace(pos, s => header+s)
  .replace(/<script src="kit\/(native|olcum)\.js[^"]*"><\/script>/g,''));
