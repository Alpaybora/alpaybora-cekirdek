#!/usr/bin/env node
// Çevrimiçi maçın hakemi sunucudur: sunucu/kurallar/<oyun>.js, oyunun oyun/game/logic.js dosyasının (oyunlar.json "kural" verilmişse o yolun) birebir kopyasıdır.
// Bu araç yandaki oyun depolarından kural dosyalarını sunucuya kopyalar; --denetle yalnız farkı söyler (fark varsa 1 ile çıkar).
// Kullanım: node araclar/kural-esitle.js [--denetle] [üst klasör, varsayılan ..]
'use strict';
const fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..'), a = process.argv.slice(2), denetle = a.includes('--denetle'), ust = path.resolve(a.find(x => !x.startsWith('--')) || path.join(KOK, '..'));
const { OYUN_IDLERI } = require(path.join(KOK, 'sunucu', 'oyunlar.js'));
const kayit = JSON.parse(fs.readFileSync(path.join(KOK, 'oyunlar.json'), 'utf8')).oyunlar;
let fark = 0, yok = 0;
for (const id of OYUN_IDLERI) {
  const o = kayit.find(x => x.id === id), kaynak = o && path.join(ust, o.klasor || id, o.kural || path.join('oyun', 'game', 'logic.js')), hedef = path.join(KOK, 'sunucu', 'kurallar', id + '.js');
  if (!kaynak || !fs.existsSync(kaynak)) { console.log('yok     ' + id + ' (oyun deposu yanda değil)'); yok++; continue; }
  const k = fs.readFileSync(kaynak, 'utf8'), h = fs.existsSync(hedef) ? fs.readFileSync(hedef, 'utf8') : null;
  if (k === h) { console.log('aynı    ' + id); continue; }
  fark++;
  if (denetle) console.log('FARKLI  ' + id); else { fs.writeFileSync(hedef, k); console.log('yazıldı ' + id); }
}
console.log(denetle ? (fark ? fark + ' kural dosyası oyundakinden farklı.' : 'Kural dosyaları oyunlardakiyle aynı.') : fark + ' dosya yazıldı.' + (yok ? ' ' + yok + ' oyun yanda yok.' : ''));
process.exit(denetle && fark ? 1 : 0);
