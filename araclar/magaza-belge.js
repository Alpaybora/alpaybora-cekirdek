#!/usr/bin/env node
// Masa oyunlarının mağaza gönderim belgesi (çekirdek 61): docs/MAGAZA.md.
// Oyuna özel metinler (ad, alt başlık, tanıtım, kısa açıklama, anahtar sözcükler, yenilikler, uzun açıklama; TR + EN)
// oyunun kendi kaynağından okunur, ortak bölümler (bilgiler ve formlar, inceleme notu, Google Play, reklam) Ters Tavla'nın
// gönderim paketinden uyarlanır. Kaynak sırası:
//   1. docs/magaza-metin.md   (TANITIM.md'nin liste biçimi; tanıtım kimliği belgesi olmayan oyunlar için)
//   2. TANITIM.md             (oyun-tanitim-kimligi becerisi: liste biçimi ya da "| Alan | TR | EN |" tablosu)
//   3. docs/MAGAZA.md         (eski biçim: "- Uygulama adı (öneri, ≤30): metin (18)" ve ``` içinde açıklama)
// Uzunluk sınırını aşan alan varsa belge yazılmaz. Üretilen belgenin başında İŞARET satırı durur; elle yazılmış
// bir MAGAZA.md (işaretsiz) kaynak olarak okunur, --zorla olmadan üstüne yazılmaz.
// Kullanım: node araclar/magaza-belge.js <oyun klasörü> [...] [--zorla]   ya da   --hepsi <üst klasör>
'use strict';
const fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), zorla = argv.includes('--zorla');
const K = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'oyunlar.json'), 'utf8'));
const IMZA = '<!-- magaza-belge.js ile üretildi; metinleri kaynağında düzelt, sonra yeniden üret -->';
const bugun = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });
const APP_ADS = 'google.com, pub-8301625235583389, DIRECT, f08c47fec0942fa0';

const ALANLAR = [ // anahtar, sınır, TR etiket, EN etiket, kaynak etiketini tanıyan düzen
  ['ad', 30, 'Ad (App Store ve Google Play, ≤30)', 'Name (App Store and Google Play, ≤30)', /^(uygulama adı|ad|name|app name)(?=[\s(:]|$)/i],
  ['alt', 30, 'Alt başlık (App Store, ≤30)', 'Subtitle (App Store, ≤30)', /^(alt başlık|subtitle)/i],
  ['tanitim', 170, 'Tanıtım metni (App Store, ≤170)', 'Promotional text (App Store, ≤170)', /^(tanıtım metni|promotional text)/i],
  ['kisa', 80, 'Kısa açıklama (Google Play, ≤80)', 'Short description (Google Play, ≤80)', /^(kısa açıklama|short description)/i],
  ['anahtar', 100, 'Anahtar sözcükler (App Store, ≤100)', 'Keywords (App Store, ≤100)', /^(anahtar sözcükler|anahtar kelimeler|keywords)/i],
  ['yeni', 4000, 'Yenilikler (≤4000)', "What's new (≤4000)", /^(yenilikler|what's new|what’s new)/i],
];
const ACIKLAMA_SINIR = 4000;

// --- kaynak okuma -------------------------------------------------------------------------------
const temiz = s => s.trim().replace(/^\*\*|\*\*$/g, '').replace(/^`|`$/g, '').replace(/\s*\(\d+( harf[^)]*)?\)\s*$/, '').trim();
function alanAnahtari(etiket) { const e = etiket.replace(/\*\*/g, '').trim(); const a = ALANLAR.find(x => x[4].test(e)); return a && a[0]; }

// "## Başlık" ile başlayan bölümü (bir sonraki aynı ya da üst düzey başlığa kadar) verir
function bolum(md, re) {
  const sat = md.split('\n'); const i = sat.findIndex(s => re.test(s)); if (i < 0) return null;
  const duzey = sat[i].match(/^#+/)[0].length; let j = i + 1;
  while (j < sat.length && !(/^#+ /.test(sat[j]) && sat[j].match(/^#+/)[0].length <= duzey)) j++;
  return sat.slice(i + 1, j).join('\n');
}
function listeAlanlari(blok, hedef) {
  for (const s of blok.split('\n')) {
    const m = s.match(/^- (?:\*\*)?([^:(*]+?)\s*(?:\(([^)]*)\))?\s*:(?:\*\*)?\s*(.+)$/); if (!m) continue;
    const k = alanAnahtari(m[1]); if (k && !hedef[k]) hedef[k] = temiz(m[3]);
  }
}
function kodBlogu(blok) { const m = blok && blok.match(/```[a-z]*\n([\s\S]*?)\n```/); return m ? m[1].trim() : null; }

function kaynakOku(kok) {
  const T = { tr: {}, en: {} }; let kaynak = null;
  const dosyalar = ['docs/magaza-metin.md', 'TANITIM.md', 'docs/TANITIM.md', 'docs/MAGAZA.md'];
  for (const f of dosyalar) {
    const p = path.join(kok, f); if (!fs.existsSync(p)) continue;
    const md = fs.readFileSync(p, 'utf8'); if (md.includes(IMZA)) continue;
    // Tablo biçimi: | Alan | TR | EN |
    const tablo = md.split('\n').filter(s => /^\| [^|]+\|[^|]+\|[^|]+\|\s*$/.test(s));
    for (const s of tablo) { const h = s.split('|').slice(1, -1).map(x => x.trim()); const k = alanAnahtari(h[0]); if (k) { T.tr[k] = T.tr[k] || temiz(h[1]); T.en[k] = T.en[k] || temiz(h[2]); } }
    // Liste biçimi: TR ve EN bölümleri ayrı
    const trB = bolum(md, /^##+ .*(Mağaza metinleri · Türkçe|^## Türkçe|Türkçe$)/) || bolum(md, /^## Türkçe/);
    const enB = bolum(md, /^##+ .*(Store texts · English|English$)/) || bolum(md, /^## English/);
    if (trB) listeAlanlari(trB, T.tr);
    if (enB) listeAlanlari(enB, T.en);
    // Yenilikler bölümü: "- TR: ..." / "- EN: ..."
    const yb = bolum(md, /^###? .*Yenilikler/);
    if (yb) { const a = yb.match(/^- TR:\s*(.+)$/m), b = yb.match(/^- EN:\s*(.+)$/m); if (a && !T.tr.yeni) T.tr.yeni = a[1].trim(); if (b && !T.en.yeni) T.en.yeni = b[1].trim(); }
    // Uzun açıklama
    const ac = (blok, reler) => { for (const re of reler) { const b = bolum(blok || md, re); if (b && b.trim()) return (kodBlogu(b) || b).trim(); } return null; };
    T.tr.aciklama = T.tr.aciklama || ac(md, [/^### Uzun açıklama · TR/, /^### Uzun açıklama/]) || (trB && kodBlogu(trB));
    T.en.aciklama = T.en.aciklama || ac(md, [/^### Uzun açıklama · EN/, /^### Full description/]) || (enB && kodBlogu(enB));
    if (T.tr.ad || T.tr.aciklama) { kaynak = f; break; }
  }
  for (const d of ['tr', 'en']) if (!T[d].yeni) T[d].yeni = d === 'tr' ? 'İlk sürüm.' : 'First release.';
  return { T, kaynak };
}

// --- denetim ----------------------------------------------------------------------------------
function denetle(T) {
  const hata = [];
  for (const d of ['tr', 'en']) {
    for (const [k, sinir] of ALANLAR) {
      const v = T[d][k]; if (!v) { hata.push(`${d.toUpperCase()} ${k} yok`); continue; }
      if ([...v].length > sinir) hata.push(`${d.toUpperCase()} ${k} ${[...v].length} / ${sinir}`);
      if (v.includes('`')) hata.push(`${d.toUpperCase()} ${k} içinde ters tırnak`);
    }
    const a = T[d].aciklama; if (!a) hata.push(`${d.toUpperCase()} açıklama yok`);
    else if ([...a].length > ACIKLAMA_SINIR) hata.push(`${d.toUpperCase()} açıklama ${[...a].length} / ${ACIKLAMA_SINIR}`);
  }
  if (/Aparial/i.test(JSON.stringify(T))) hata.push('metinde Aparial geçiyor (künye Alpaybora)');
  return hata;
}

// --- belge -----------------------------------------------------------------------------------
function configOku(kok) {
  const p = ['config.js', 'oyun/config.js'].map(f => path.join(kok, f)).find(fs.existsSync); const s = p ? fs.readFileSync(p, 'utf8') : '';
  const giz = (s.match(/gizlilik:\s*'([^']*)'/) || [])[1] || '';
  const server = (s.match(/SERVER:\s*'([^']*)'/) || [])[1] || '';
  return { giz, server };
}
function urunler(kok) {
  const p = path.join(kok, 'docs/urunler-ilk.csv'); if (!fs.existsSync(p)) return [];
  return fs.readFileSync(p, 'utf8').trim().split('\n').slice(1).map(s => s.split(',')).map(h => ({ kim: h[1], tur: h[2], tr: h[3], en: h[4] }));
}

function belge(kok, T, kaynak) {
  const cap = JSON.parse(fs.readFileSync(path.join(kok, 'capacitor.config.json'), 'utf8'));
  const pkg = JSON.parse(fs.readFileSync(path.join(kok, 'package.json'), 'utf8'));
  const ayarAd = ['masalar.json', 'oyun.json'].find(f => fs.existsSync(path.join(kok, f)));
  const A = ayarAd ? JSON.parse(fs.readFileSync(path.join(kok, ayarAd), 'utf8')) : {}; const on = (A.yayin || {}).imza || '???';
  const kayit = K.oyunlar.find(o => o.klasor === path.basename(kok)) || {};
  const ad = kayit.ad || cap.appName, { giz, server } = configOku(kok);
  const U = urunler(kok), abon = U.filter(u => /abonelik/i.test(u.tur)).map(u => '`' + u.kim + '`');
  const alanSatir = (d, k, sinir, etiket) => `- **${etiket}:** \`${T[d][k]}\``;
  const dil = (d, baslik, acEt) => [`### ${baslik}`, ...ALANLAR.map(([k, s, tr, en]) => alanSatir(d, k, s, d === 'tr' ? tr : en)), '',
    `**${acEt}** (${[...T[d].aciklama].length} / ${ACIKLAMA_SINIR}):`, '', '```', T[d].aciklama, '```', ''].join('\n');
  const ilkCumle = T.en.tanitim;
  return `${IMZA}
# ${ad} · App Store ve Google Play gönderim paketi (${bugun})

Paket kimliği \`${cap.appId}\` (Android ve iOS), sürüm ${pkg.version} (yapı 1; Android versionCode 1), iPhone ve iPad, en düşük iOS 15.5, Android API 24-36. Geliştirici künyesi: Alpaybora. Metin kaynağı: \`${kaynak}\` (uzunluklar \`node ../alpaybora-cekirdek/araclar/magaza-belge.js .\` ile sayıldı). Yayın listesi ve sahibin adımları: \`docs/yayin.md\`.

## 1. Gönderimden önce sende kalan işler

| # | İş | Nerede |
|---|---|---|
| 1 | Gizlilik sayfasına destek e-postasını yaz, sayfayı **herkese açık** paylaş | claude.ai'deki "Alpaybora Gizlilik ve Destek" sayfası → Paylaş |
| 2 | Uygulama kaydı (\`${cap.appId}\`, SKU \`${path.basename(cap.appId.split('.').pop())}\`, birincil dil Türkçe) | App Store Connect; Play Console (Bölüm 5) |
| 3 | İlk yayında açılacak ürünler: \`docs/urunler-ilk.csv\`. Açılmayan ürün oyunda kendiliğinden gizlenir.${abon.length ? ' Kulüp üyelikleri (' + abon.join(', ') + ') tek abonelik grubunda' : ''} | App Store Connect → Uygulama İçi Satın Almalar; Play Console → Para kazanma |
| 4 | Gizliler: AdMob (\`ADMOB_*\`), iOS (\`APPLE_TEAM_ID\`, \`ASC_KEY_ID\`, \`ASC_ISSUER_ID\`, \`ASC_KEY_P8\`), Android (\`${on}_KEYSTORE_BASE64\`, \`${on}_KEYSTORE_PASSWORD\`, \`${on}_KEY_ALIAS\`, \`${on}_KEY_PASSWORD\`). Anahtar ve parola sohbete yazılmaz | GitHub → Settings → Secrets → Actions |
| 5 | Derleme: iletisinde \`[derle]\` olan gönderim ya da Actions → Run workflow | GitHub |
| 6 | TestFlight ve Play kapalı test: satın alma (deneme hesabı), geri yükleme, reklam kuşağı ve rıza ekranı, eğitim, dikey ve yatay | iPhone, iPad, Android telefon |
| 7 | Aşağıdaki metinleri, görselleri ve formları doldur, incelemeye gönder | App Store Connect, Play Console |

## 2. Mağaza metinleri

Uzun açıklama ve yenilikler App Store ile Google Play'de ortaktır. Google Play'de tam açıklamanın sınırı da 4000 karakterdir.

${dil('tr', 'Türkçe', 'Açıklama')}
${dil('en', 'English', 'Description')}
## 3. Bilgiler ve formlar (App Store)

| Alan | Değer |
|---|---|
| Kategori | Oyunlar → Masa Oyunu (ikincil: Strateji) |
| Telif | 2026 Alpay Bora Altıntaş |
| Gizlilik politikası adresi | ${giz || '**eksik:** `config.js` `YASAL.gizlilik`'} |
| Destek adresi | Aynı sayfa (\`#destek\`; İngilizcesi \`#support\`) |
| Yaş derecelendirmesi | Bütün sorulara "Yok". Kumar ya da benzetimli kumar yok, para ödülü yok. Sınırsız web erişimi yok.${server ? ' Çevrimiçi oyun ve oyuncu sohbeti var: kullanıcılar arası iletişim "Evet", engelleme ve şikâyet oyunda.' : ' Kullanıcı içeriği ya da sohbet yok (çevrimiçi sunucu bu sürümde bağlı değil).'} Sonuç: en düşük yaş sınıfı |
| Uygulama gizliliği (etiket) | **Reklam kuşağı ve ödüllü reklam var (AdMob).** Toplanan: cihaz kimliği (reklam kimliği) ve reklam verisi, Google'a üçüncü taraf reklam için; kimliğe bağlı değil; izleme: evet (iOS'ta izin sorulur). Hesap yok, ilerleme cihazda, ölçüm aracı yok. \`PrivacyInfo.xcprivacy\` derlemede \`tools/native_ayar.py\` ile eklenir |
| Mikrofon | Yalnız çevrimiçi oyundaki isteğe bağlı sesli görüşme için (\`NSMicrophoneUsageDescription\`).${server ? '' : ' Bu sürümde çevrimiçi oyun kapalı olduğu için izin hiç sorulmaz.'} |
| Şifreleme | \`ITSAppUsesNonExemptEncryption = false\` (derlemede Info.plist'e yazılır) |
| Ekran görüntüleri iPhone 6,9" (1290 × 2796), iPad 13" (2064 × 2752) | Tanıtım planı ve kare listesi: ${fs.existsSync(path.join(kok, 'TANITIM.md')) ? '`TANITIM.md`' : fs.existsSync(path.join(kok, 'docs/tanitim-plani.md')) ? '`docs/tanitim-plani.md`' : 'henüz yok (`oyun-tanitim-kimligi` becerisi)'}. Görseller cihazda ya da tarayıcıda çekilir |

## 4. İnceleme notu (App Review Information → Notes)

\`\`\`
${ad} is a two-player strategy board game. ${ilkCumle}
The game starts with an interactive tutorial. You can play against the computer or with two players on one device. No account or login is needed; all progress is stored on the device.
In-app purchases: full version, ad-free option, cosmetic boards and stones, pearl packs and an optional auto-renewing Club membership (1, 6 or 12 months). Purchases can be restored from the Bazaar. Products that are not yet available in the store are hidden in the app.
Ads: a bottom banner and optional rewarded ads (Google AdMob). Tracking permission is asked before personalised ads; the EU consent form is shown where required.
${server ? 'Online play is available; players can block and report others.' : 'Online play is not enabled in this version. The microphone permission is only for optional voice chat in online play, so it is never requested in this version.'}
The "Discover" tab lists our other games. It gives no reward for downloading or opening them.
\`\`\`

## 5. Google Play

Paket \`${cap.appId}\`, sürüm ${pkg.version} (versionCode 1), Android API 24-36. Derleme akışı \`.github/workflows/android-apk.yml\`: her \`[derle]\` gönderiminde deneme APK'sı; imza gizlileri tanımlıysa yayın AAB'si.

### Sahibin adımları

| # | İş | Nerede |
|---|---|---|
| 1 | Uygulamayı oluştur: ad "${T.tr.ad}", varsayılan dil Türkçe, tür Oyun, Ücretsiz (uygulama içi ürünlü). Paket adı ilk AAB yüklenince kilitlenir | Play Console → Uygulama oluştur |
| 2 | Yükleme anahtarını kendi bilgisayarında üret, Play Uygulama İmzalama açık kalsın. Gizliler \`${on}_KEYSTORE_*\` (bu oyunun kendi anahtarı) | Kendi bilgisayarın; GitHub gizlileri |
| 3 | Ürünler: \`docs/urunler-ilk.csv\`. Play, ürünleri ilk AAB yüklendikten sonra açtırır | Play Console → Para kazanma → Ürünler |
| 4 | Kapalı test; yeni kişisel geliştirici hesabında üretimden önce en az 12 test kullanıcısı 14 gün | Play Console → Test → Kapalı test |
| 5 | Mağaza girişi ve formlar (aşağıda), üretime gönder | Play Console |

### Mağaza girişi

| Alan | Değer |
|---|---|
| Uygulama adı (30) | Bölüm 2, Ad |
| Kısa açıklama (80) | Bölüm 2, Kısa açıklama |
| Tam açıklama (4000) | Bölüm 2, Açıklama |
| Simge 512 × 512 | \`assets/icon-only.png\` 512'ye küçültülerek (derleme \`@capacitor/assets\` ile üretir) |
| Öne çıkan görsel 1024 × 500 | Tanıtım planından |
| Telefon ekran görüntüleri (2-8 adet) | Tanıtım planından (1080 × 1920) |
| Kategori | Oyun → Masa Oyunu |
| İletişim | Destek e-postası; web sitesi alanına gizlilik ve destek sayfası |

### Formlar (Uygulama içeriği)

| Form | Cevap |
|---|---|
| Gizlilik politikası | ${giz || '`config.js` `YASAL.gizlilik`'} |
| Reklamlar | **Evet** (alt kuşak ve ödüllü reklam, AdMob) |
| Uygulama erişimi | Bütün işlevler kısıtlamasız (hesap ya da giriş yok) |
| İçerik derecelendirmesi (IARC) | Şiddet, cinsellik, küfür, uyuşturucu yok. Kumar: hayır. ${server ? 'Kullanıcılar arası etkileşim: evet.' : 'Kullanıcılar arası etkileşim yok (sunucu bağlı değil).'} Dijital satın alma: evet |
| Hedef kitle | 13 yaş ve üstü (çocuklara yönelik tasarlanmadı; satın alma ve reklam var) |
| Veri güvenliği | Toplanan ve paylaşılan: **Cihaz veya diğer kimlikler** (reklam kimliği), Google AdMob'a, amaç **Reklam veya pazarlama**; aktarımda şifreli. Satın almaları Google Play yönetir; ilerleme yalnız cihazda, hesap yok |
| Reklam kimliği beyanı | **Evet**, amaç "Reklam veya pazarlama" |

## 6. Reklam kuşağı: yayından önce

Kod hazır (ortak \`kit/native.js\`): alt kuşak, ödüllü reklam, iOS izleme izni (ATT), Avrupa rıza ekranı (Google UMP), SKAdNetwork listesi. Kulüp üyesine ve "Reklamsız oyun" alana kuşak görünmez. Mağaza derlemesinde \`tools/www.py --yayin\` AdMob kimliklerini GitHub gizlilerinden yazar; gizliler yokken deneme kimlikleri kalır ve \`npm run yayin:denetle\` bunu "sahipte bekliyor" diye gösterir.

1. **AdMob:** bu oyun için iOS ve Android uygulaması, birer kuşak ve ödüllü birim. Kimlikler \`ADMOB_APP_IOS\`, \`ADMOB_APP_ANDROID\`, \`ADMOB_BANNER_IOS\`, \`ADMOB_REWARDED_IOS\`, \`ADMOB_BANNER_ANDROID\`, \`ADMOB_REWARDED_ANDROID\` gizlilerine.
2. **Rıza mesajları:** AdMob → Gizlilik ve mesajlar: Avrupa (GDPR) rıza mesajı ve iOS izleme izni açıklaması yayımlanır.
3. **app-ads.txt:** geliştirici sitesinin kökünde şu satır (bütün Alpaybora oyunlarında aynı): \`${APP_ADS}\`. Mağaza kaydındaki web sitesi aynı alan adı olmalı.
4. **Reklam içeriği:** en yüksek içerik derecesi "T"; kumar, bahis ve kumarhane kategorileri engellenir.
`;
}

function oyun(kok) {
  const ad = path.basename(kok), hedef = path.join(kok, 'docs/MAGAZA.md');
  const { T, kaynak } = kaynakOku(kok);
  if (!kaynak) { console.log(ad + ': mağaza metni kaynağı yok (docs/magaza-metin.md, TANITIM.md ya da eski docs/MAGAZA.md)'); return false; }
  const h = denetle(T);
  if (h.length) { console.log(ad + ': YAZILMADI, kaynak ' + kaynak + ': ' + h.join('; ')); return false; }
  if (fs.existsSync(hedef) && !fs.readFileSync(hedef, 'utf8').includes(IMZA) && kaynak !== 'docs/MAGAZA.md' && !zorla) { console.log(ad + ': elle yazılmış docs/MAGAZA.md var, dokunulmadı (--zorla)'); return false; }
  if (kaynak === 'docs/MAGAZA.md') { // eski biçim: metin kaynağı korunur
    const kopya = path.join(kok, 'docs/magaza-metin.md');
    if (!fs.existsSync(kopya)) fs.writeFileSync(kopya, fs.readFileSync(hedef, 'utf8'));
  }
  fs.mkdirSync(path.dirname(hedef), { recursive: true });
  fs.writeFileSync(hedef, belge(kok, T, kaynak === 'docs/MAGAZA.md' ? 'docs/magaza-metin.md' : kaynak));
  console.log(ad + ': docs/MAGAZA.md yazıldı (kaynak ' + kaynak + ')');
  return true;
}

let yerler = argv.filter(a => !a.startsWith('--'));
if (argv.includes('--hepsi')) {
  const ust = path.resolve(yerler[0] || '..');
  yerler = K.oyunlar.filter(o => o.aile === 'masa' && o.klasor !== 'izkapan' && (o.moduller || []).includes('yayin')) // İzkapan'ın gönderim paketi kendi deposunda elle yazılır.map(o => path.join(ust, o.klasor)).filter(fs.existsSync);
}
if (!yerler.length) { console.log('Kullanım: node araclar/magaza-belge.js <oyun klasörü> [...] [--zorla] | --hepsi <üst klasör>'); process.exit(1); }
let bozuk = 0; for (const y of yerler) if (!oyun(path.resolve(y))) bozuk++;
process.exit(bozuk ? 1 : 0);
