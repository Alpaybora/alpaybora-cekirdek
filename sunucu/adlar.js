'use strict';
// Ayrılmış adlar (kullanıcı, 15 Aralık 2026: "tüm oyunlarda ve daima alpaybora adını, neslihan, boran semi, süleyman isimlerini kapat. bunlar bize ait";
// önceki karar 6 Aralık 2026: Alpaybora, Neslihan, Boransemi, Kağan, Gökhan, Leyle). Ad içinde geçmesi yeter; büyük-küçük harf, Türkçe harf,
// boşluk, nokta, rakamla yazma (A1paybora, N3slihan) ve harf yineleme (Neslihaaan) aynı sayılır. İstemcide aynı kural: kit/shell.js Kit.adAyrik.
const AYRILMIS = ['alpaybora', 'neslihan', 'boransemi', 'suleyman', 'kagan', 'gokhan', 'leyle'];
const HARF = { ı: 'i', i: 'i', ş: 's', ğ: 'g', ü: 'u', ö: 'o', ç: 'c', â: 'a', î: 'i', û: 'u', '0': 'o', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '€': 'e' };
function yalin(ad, bir) {
  let s = String(ad || '').toLocaleLowerCase('tr').normalize('NFKD').replace(/[̀-ͯ]/g, '');
  s = s.split('').map(c => (c === '1' || c === '!' || c === '|') ? bir : (HARF[c] || c)).join('');
  return s.replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
}
const tekli = a => a.replace(/(.)\1+/g, '$1');
function ayrilmis(ad, liste = AYRILMIS) {
  const L = liste.map(x => tekli(yalin(x, 'i')));
  return ['i', 'l'].some(bir => { const s = yalin(ad, bir); return L.some(x => x && s.indexOf(x) >= 0); });
}
module.exports = { AYRILMIS, ayrilmis, yalin };
