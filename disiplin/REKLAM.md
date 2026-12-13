# Reklam kuşağı · AdMob kurulumu (bütün tavla oyunları)

Kullanıcı kararı (12 Aralık 2026): "reklam barı kalsın. reklamsız olmaz." İlk sürümler alttaki reklam kuşağıyla çıkar. Kod hazırdır (`kit/native.js`: kuşak, ödüllü reklam, iOS izleme izni, Avrupa rıza ekranı, gizlilik seçenekleri). Eksik olan yalnız her oyunun AdMob kimlikleridir.

## Hesap

- AdMob yayıncı numarası: **pub-8301625235583389** (13 Aralık 2026, kullanıcı). Bütün oyunlar bu hesaptan çıkar. `tools/reklam-kur.js` başka hesabın kimliğini kabul etmez.
- Bu numara gizli değildir; uygulama paketinde ve `app-ads.txt` dosyasında açıkça durur.

## app-ads.txt

Geliştirici sitesinin kökünde (`https://<alan>/app-ads.txt`) yayımlanır; App Store Connect ve Play Console'daki "pazarlama / geliştirici sitesi" adresi aynı alan olmalıdır. İçeriği tek satır:

```
google.com, pub-8301625235583389, DIRECT, f08c47fec0942fa0
```

Site yoksa AdMob reklam gösterir ama "doğrulanmamış" uyarısı verir ve gelir düşebilir. Sitenin adresi bilinince bütün oyunların mağaza kaydına yazılır.

## Her oyun için (oyun başına bir kez)

1. AdMob → Uygulamalar → Uygulama ekle: **iOS** ve **Android** için ayrı ayrı (mağazada henüz yoksa "listelenmemiş" seçilir, yayından sonra bağlanır).
2. Her uygulamada iki reklam birimi: **Kuşak (banner)** ve **Ödüllü (rewarded)**. İsteğe bağlı üçüncü: geçiş (interstitial).
3. Kimlikler oyuna tek komutla yazılır (oyun klasöründe):

```
node tools/reklam-kur.js \
  --ios-uygulama ca-app-pub-8301625235583389~… --android-uygulama ca-app-pub-8301625235583389~… \
  --ios-kusak ca-app-pub-8301625235583389/…   --android-kusak ca-app-pub-8301625235583389/… \
  --ios-odullu ca-app-pub-8301625235583389/…  --android-odullu ca-app-pub-8301625235583389/…
```

Araç `oyun/config.js` STORE.ads, `Info.plist` ve `AndroidManifest.xml`'i yazar, "Reklamsız oyun" ürününü denetler. Kapatmak: `--kaldir`. Durum: `--goster`. Sonra `npm run yayin`.

## Hesap düzeyinde bir kez

- **Gizlilik ve mesajlar:** Avrupa (GDPR) rıza mesajı ve iOS izleme izni açıklama mesajı yayımlanır. Yayımlanmazsa rıza ekranı açılmaz ve Avrupa'da reklam gelmez.
- **Engelleme denetimleri:** kumar, bahis ve kumarhane kategorileri engellenir; en yüksek reklam içerik derecesi "T". Tavla oyununda kumar çağrışımı Apple incelemesine takılabilir.
- **Ödeme:** AdMob ödeme profili (vergi ve banka).

## Mağaza formları (reklam açılınca)

- App Store gizlilik etiketi: Tanımlayıcılar → Cihaz kimliği; Kullanım verisi → Reklam verisi; amaç Üçüncü taraf reklam; izleme: evet; kimliğe bağlı değil.
- Google Play: "Reklam içerir: Evet"; reklam kimliği beyanı "Evet", amaç reklam; veri güvenliği: Cihaz veya diğer kimlikler, toplanır ve paylaşılır, amaç reklam.
- Hedef kitle 13 yaş altını içermez (içerirse Google Aile politikası ve sertifikalı reklam ağı gerekir).

Her oyunun kendi ayrıntısı: oyun deposunda `docs/MAGAZA.md`, "Reklam kuşağı: yayından önce".
