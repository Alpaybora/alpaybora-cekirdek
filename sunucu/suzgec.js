'use strict';
// Sohbet süzgeci (App Store 1.2, Google Play UGC politikası): uygunsuz söz yıldızlanır; bağlantı, e-posta, telefon numarası
// ve oyun dışına çağıran hesap adları (Instagram, WhatsApp...) hiç geçmez. Harf oyunlarına karşı metin önce sadeleştirilir
// (büyük harf, 0→o, 1→i, 3→e, 4→a, 5→s, @→a, tekrar eden harfler). Liste kısa tutuldu; yayından sonra şikayetlere göre büyütülür.

// Kök sözler: sadeleştirilmiş metinde kelime başında aranır (ekli biçimleri de yakalar: "salaksın").
const KABA = [
  // Türkçe
  'amk', 'aq', 'amina', 'amına', 'amcik', 'amcık', 'orospu', 'orusbu', 'pic', 'piç', 'sik', 'sık', 'yarrak', 'yarak', 'got', 'göt',
  'gavat', 'kahpe', 'pezevenk', 'ibne', 'puşt', 'pust', 'kaltak', 'sürtük', 'surtuk', 'oç', 'mk', 'siktir', 'şerefsiz', 'serefsiz',
  'gerizekalı', 'gerizekali', 'salak', 'aptal', 'ahmak', 'dangalak', 'mal', 'yavşak', 'yavsak', 'haysiyetsiz', 'namussuz',
  // İngilizce
  'fuck', 'fck', 'shit', 'bitch', 'bastard', 'cunt', 'dick', 'pussy', 'asshole', 'whore', 'slut', 'retard', 'idiot', 'stupid', 'moron', 'nigg', 'fag',
];
// Bu sözler kökün başında geçse de kaba değildir (yanlış yıldızlamayı önler).
const MASUM = ['dickens', 'malum', 'maliye', 'malik', 'sikke'];

const HARF = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '€': 'e' };
const sade = k => k.toLocaleLowerCase('tr').replace(/[013457@$€]/g, c => HARF[c]).replace(/(.)\1{2,}/g, '$1$1').replace(/(.)\1/g, '$1');
const sadeKok = k => sade(k);
const KOKLER = [...new Set(KABA.map(sadeKok))];
const MASUMLAR = MASUM.map(sadeKok);

// Bağlantı, e-posta, telefon (en az 9 rakam; zar dizileri "6-5 5-4" geçer), adres yerine yazılan "nokta com", oyun dışı uygulama adları.
const ILETISIM = [
  /https?:\/\//i, /\bwww\s*\./i, /[\w.-]+\s*@\s*[\w-]+\s*\./i,
  /\b[\w-]+\s*\.\s*(com|net|org|tr|io|me|gg|app|co|ly|link|xyz|info)\b/i,
  /\bnokta\s*(com|net|org)\b/i, /\bdot\s*(com|net|org)\b/i,
  /(\d[\s\-().]*){9,}/,
  /\b(instagram|insta|whatsapp|wp|telegram|snapchat|snap|discord|tiktok|kik|facebook|twitter|onlyfans)\b/i,
];

const iletisimVar = x => ILETISIM.some(r => r.test(x)) || ILETISIM.some(r => r.test(x.replace(/[^\p{L}\p{N}@.:/]+/gu, '')));

// Kelime kelime: uzun kökler (5+ harf) kelime başında aranır ("salaksın"); kısa kökler (mal, göt, sik...) yalnız kendisi ya da
// yaygın bir Türkçe ekle yakalanır, "Malatya", "sikke", "sıkıldım" geçer.
const EK = /^(s[ıiuü]n|s[ıiuü]n[ıiuü]z|[ıiuü]m|[ıiuü]n|[ıiuü]|y[ıiuü]m|e|a|ler|lar|ler[ıi]|lar[ıi]|[ıi]n[ıi]|[ıi]ne|[ıi]na|le|la|c[ıi]|ç[ıi]|t[ıi]r|d[ıi]r|ç[ıi]k|c[ıi]k|cuk|çuk)$/;
function kabaMi(s) {
  if (MASUMLAR.some(m => s.startsWith(m))) return false;
  return KOKLER.some(r => r.length >= 5 ? s.startsWith(r) : (s === r || (s.startsWith(r) && EK.test(s.slice(r.length)))));
}
function maskele(x) {
  let degisti = false;
  const out = x.replace(/[\p{L}\p{N}@$€]+/gu, k => { if (!kabaMi(sade(k))) return k; degisti = true; return '*'.repeat([...k].length); });
  return { metin: out, degisti };
}

// Sonuç: { ok: false, neden: 'icerik' } ya da { ok: true, metin, maskeli }
function suz(x) {
  x = String(x || '').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!x) return { ok: false, neden: 'bos' };
  if (iletisimVar(x)) return { ok: false, neden: 'icerik' };
  const m = maskele(x);
  return { ok: true, metin: m.metin, maskeli: m.degisti };
}
module.exports = { suz, sade, iletisimVar, maskele };
