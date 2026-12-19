#!/usr/bin/env node
// Masa oyunlarının yayın listesi belgesi (çekirdek 61): docs/yayin.md yoksa yazar (varsa dokunmaz; --zorla ile yeniden yazar).
// Ters Tavla'nın docs/yayin.md düzeni; masa oyunlarına göre: yerel projeler derlemede üretilir, imza gizlisinin ön eki ayardaki yayin.imza.
// Kullanım: node araclar/yayin-belge.js <oyun klasörü> [...] [--zorla]     ya da     --hepsi <üst klasör>
'use strict';
const fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), zorla = argv.includes('--zorla');
const K = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'oyunlar.json'), 'utf8'));
const SURUM = fs.readFileSync(path.join(__dirname, '..', 'SURUM'), 'utf8').trim();
const bugun = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });

function oyun(kok) {
  const hedef = path.join(kok, 'docs/yayin.md');
  if (fs.existsSync(hedef) && !zorla) { console.log(path.basename(kok) + ': docs/yayin.md var, dokunulmadı'); return; }
  const ayarAd = ['masalar.json', 'oyun.json'].find(f => fs.existsSync(path.join(kok, f)));
  const A = JSON.parse(fs.readFileSync(path.join(kok, ayarAd), 'utf8')), Y = A.yayin || {};
  const cap = JSON.parse(fs.readFileSync(path.join(kok, 'capacitor.config.json'), 'utf8')), pkg = JSON.parse(fs.readFileSync(path.join(kok, 'package.json'), 'utf8'));
  const kayit = K.oyunlar.find(o => o.klasor === path.basename(kok)) || {};
  const ad = kayit.ad || cap.appName, depo = (kayit.depo || '').replace('github.com/', ''), on = Y.imza || '???';
  const md = `# ${ad} · yayına hazırlık listesi

Tarih: ${bugun} · Sürüm ${pkg.version} · Depo \`${depo}\` · Paket \`${cap.appId}\` · Çekirdek ${SURUM}

**Durum:** kod tarafının denetimi \`npm run yayin:denetle\` (derleme benzetimi: geçici kopyada \`cap add\` + \`tools/native_ayar.py\`, sonra ortak yayın denetimi). Mağaza hesabı, imza, cihaz denemesi ve oyuncu denemeleri sahipte; bunlar bitmeden uygulama incelemeye gönderilmez. Mağaza metinleri ve formlar: \`docs/MAGAZA.md\`. Ürünler: \`docs/urunler.csv\`, ilk yayında açılacaklar \`docs/urunler-ilk.csv\` (çekirdekte \`node araclar/urunler-masa.js .\` üretir).

## 1. Yol haritasındaki kapılar

| Kapı | Ölçü | Durum |
|---|---|---|
| Aşama 2 | Bütün sınamalar geçer | \`npm test\` |
| Aşama 3 | Kullanıcı en az 5 oyun oynar; kural hatası yok | **Açık** (sahip) |
| Aşama 4 | 3 yeni oyuncudan 3'ü eğitimi yardımsız bitirir | **Açık** (sahip) |
| Aşama 5 | Gerçek telefon ve tablette deneme, açık kritik hata yok | **Açık** (sahip) |
| Aşama 6 | Yayın listesi tam; inceleme onayı | Aşağıdaki liste |

## 2. Yayın listesi

| Madde | Nerede |
|---|---|
| Mağaza ayarı: \`YAYIN\` derlemede açılır, \`DEV_TOOLS\` ve \`DENEME_ALIM\` kapanır | \`tools/www.py --yayin\`, \`config.js\` |
| Ürün kimlikleri \`${cap.appId}.<ad>\` | \`config.js\` \`STORE_YAYIN\`, \`docs/urunler.csv\` |
| Reklam kuşağı | Kod hazır; AdMob kimlikleri GitHub gizlilerinden derlemede yazılır |
| Gizlilik adresi \`config.js\` \`YASAL.gizlilik\` ve mağaza metninde aynı | Denetim sınar; sayfanın herkese açık olduğu sahipçe doğrulanır |
| Mikrofon açıklaması (iOS) ve izni (Android), sesli görüşme için | \`tools/native_ayar.py\` (çekirdek 61) |
| iOS gizlilik bildirimi \`PrivacyInfo.xcprivacy\` | \`tools/native_ayar.py\` (çekirdek 61) |
| Android API 36, iOS en düşük 15.5 | Capacitor 8 + \`tools/native_ayar.py\` |
| Simge ve açılış ekranı kaynakları | \`assets/\` (derleme \`@capacitor/assets\` ile üretir) |
| Hak sahipliği (5.2.1); künye Alpaybora | \`TELIF.md\`; açılışta "Geliştirici Alpaybora" |
| Kardeş oyunlar kataloğu | Yayın günü çekirdekte \`gizli\` kaldırılır |

## 3. Sahibin yapacakları (sırayla)

Anahtar, parola ve .p8 dosyası sohbete girmez; yalnız GitHub gizlisine yapıştırılır.

1. **Oyna:** en az 5 oyun; kural ve his üzerine karar.
2. **Üç yeni oyuncu:** eğitimi yardımsız bitirebiliyorlar mı.
3. **Gizlilik sayfası:** herkese açık ve destek e-postası yazılı.
4. **Uygulama kayıtları:** App Store Connect ve Play Console, paket \`${cap.appId}\`, birincil dil Türkçe.
5. **Uygulama içi ürünler:** \`docs/urunler-ilk.csv\`; üç Kulüp üyeliği tek abonelik grubunda.
6. **AdMob:** uygulamaları ve kuşak, ödüllü birimleri aç; gizliler \`ADMOB_APP_IOS\`, \`ADMOB_APP_ANDROID\`, \`ADMOB_BANNER_IOS\`, \`ADMOB_REWARDED_IOS\`, \`ADMOB_BANNER_ANDROID\`, \`ADMOB_REWARDED_ANDROID\` (\`disiplin/REKLAM.md\`).
7. **İmza gizlileri:** iOS \`APPLE_TEAM_ID\`, \`ASC_KEY_ID\`, \`ASC_ISSUER_ID\`, \`ASC_KEY_P8\`; Android \`${on}_KEYSTORE_BASE64\`, \`${on}_KEYSTORE_PASSWORD\`, \`${on}_KEY_ALIAS\`, \`${on}_KEY_PASSWORD\` (oyunun kendi yükleme anahtarı).
8. **Derleme:** iletisinde \`[derle]\` olan gönderim ya da Actions → Run workflow. Android: Releases altında deneme APK'sı ve imzalı AAB; iOS: Apple gizlileri varsa TestFlight'a yüklenir.
9. **Gerçek cihaz ve TestFlight / kapalı test:** satın alma (deneme hesabı), geri yükleme, reklam kuşağı ve rıza ekranı, eğitim, dikey ve yatay. Yeni kişisel Play hesabında 12 kişi, 14 gün kapalı test koşulu.
10. **Formlar ve gönderim:** \`docs/MAGAZA.md\`; incelemeye gönder.
`;
  fs.mkdirSync(path.dirname(hedef), { recursive: true });
  fs.writeFileSync(hedef, md);
  console.log(path.basename(kok) + ': docs/yayin.md yazıldı');
}

let yerler = argv.filter(a => !a.startsWith('--'));
if (argv.includes('--hepsi')) {
  const ust = path.resolve(yerler[0] || '..');
  yerler = K.oyunlar.filter(o => o.aile === 'masa' && o.kurulum === 'cekirdek').map(o => path.join(ust, o.klasor)).filter(fs.existsSync);
}
if (!yerler.length) { console.log('Kullanım: node araclar/yayin-belge.js <oyun klasörü> [...] [--zorla] | --hepsi <üst klasör>'); process.exit(1); }
for (const y of yerler) oyun(path.resolve(y));
