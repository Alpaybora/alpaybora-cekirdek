// Katalogdaki tahta ölçülerini oyunlara giden yerlesim.js'in OLCU bloğuna yazar (41, 16 Aralık 2026).
// Kaynak: varliklar/tavla/katalog.json (tek kaynak) → aileler/tavla/gorunum/dosyalar/yerlesim.js (// <OLCU> … // </OLCU>).
// Ayrı dosya değil: tavlaların yayını 512 dosya sınırında (DERSLER.md).
// Kullanım: node araclar/tahta-olcu.js          (yazar)
//           node araclar/tahta-olcu.js --denetle (blok katalogla aynı değilse hata verir; yerlesim-test.js de bakar)
'use strict';
const fs = require('fs'), path = require('path'), K = path.join(__dirname, '..');
const KAT = path.join(K, 'varliklar', 'tavla', 'katalog.json'), CIKTI = path.join(K, 'aileler', 'tavla', 'gorunum', 'dosyalar', 'yerlesim.js');
const BAS = /(\/\/ <OLCU>[^\n]*\n)[\s\S]*?(\n\s*\/\/ <\/OLCU>)/;
function uret(metin) {
  const s = JSON.parse(fs.readFileSync(KAT, 'utf8')).sets, o = {};
  Object.keys(s).sort().forEach(id => { if (s[id].geo) o[id] = s[id].geo; });
  metin = metin == null ? fs.readFileSync(CIKTI, 'utf8') : metin;
  if (!BAS.test(metin)) throw new Error('yerlesim.js içinde OLCU bloğu yok');
  return metin.replace(BAS, (_, a, b) => a + '  const OLCU = ' + JSON.stringify(o) + ';' + b);
}
if (require.main === module) {
  const eski = fs.readFileSync(CIKTI, 'utf8'), yeni = uret(eski);
  if (process.argv.includes('--denetle')) { if (eski !== yeni) { console.error('yerlesim.js OLCU bloğu katalogla aynı değil: node araclar/tahta-olcu.js'); process.exit(1); } console.log('OLCU bloğu katalogla aynı'); }
  else { fs.writeFileSync(CIKTI, yeni); console.log('yazıldı: OLCU bloğu (' + Object.keys(JSON.parse(fs.readFileSync(KAT, 'utf8')).sets).filter(k => JSON.parse(fs.readFileSync(KAT, 'utf8')).sets[k].geo).length + ' tahta)'); }
}
module.exports = { uret, CIKTI };
