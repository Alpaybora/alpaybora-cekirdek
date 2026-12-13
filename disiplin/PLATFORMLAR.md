# Platformlar: telefon, tablet, Mac, Windows

Kullanıcı kararı (13 Aralık 2026): bütün oyunlar Mac, Windows, tablet ve eski sürümlerde de çalışmalı. Tetikleyen olay: Gulbaha, kullanıcının 2019 Mac'ine App Store'dan inmedi ("uyumlu değil").

## Neden 2019 Mac'te inmiyordu

App Store, iPhone/iPad uygulamalarını yalnız **Apple Silicon** (M1 ve sonrası) Mac'lere sunar. 2019 ve önceki Mac'ler Intel işlemcilidir; iPad sürümü orada hiç açılamaz.

Intel Mac için gerçek bir Mac uygulaması gerekir. İlk düşünülen yol Mac Catalyst'ti, ama engelli çıktı: Capacitor 8'in hazır kütüphanesinde (capacitor-swift-pm 8.6.3: `ios-arm64`, `ios-arm64_x86_64-simulator`) Mac Catalyst parçası yok.

Kullanıcı kararı: Mac ve Windows için **tek masaüstü kabuğu (Tauri 2)**.

## Kim nerede çalışır

| Platform | En az | Nasıl | Ödeme | Reklam |
|---|---|---|---|---|
| iPhone, iPad | iOS 15.5 | Capacitor (`ios/`) | App Store | AdMob |
| Android telefon, tablet, Chromebook | Android 7, WebView 105 | Capacitor (`android/`) | Google Play | AdMob |
| Mac (Intel + Apple Silicon) | macOS 13 Ventura | Tauri (`masaustu/`), evrensel ikili | App Store (StoreKit 2), mobil ile **aynı kayıt ve ürünler** | yok |
| Windows | Windows 10 1809 ve 11, x64 (ARM'da öykünmeyle) | Tauri (`masaustu/`), MSIX | Microsoft Store | yok |

Eski cihaz ayrıntıları: `UYUM.md`.

**Neden macOS 13:** ödeme eklentisi StoreKit 2 ister. 2019 Mac'lerin hepsi Ventura'ya güncellenebilir. 2017 ve öncesi Mac'ler Ventura alamaz; bunlar Mac'te dışarıda kalır.

## Mimari

- **Aynı oyun kodu.** Masaüstü kabuğu, oyunun web dosyalarını (`oyun/`) sistemin web görünümünde açar: Mac'te WKWebView, Windows'ta WebView2. Oyuna masaüstü için ayrı kod yazılmaz.
- **Köprü (`kit/native.js`, masaüstü bölümü):**
  - `window.KIT_MASAUSTU` değeri `'mac'` ya da `'windows'` olur; `<html>` öğesine `masaustu` ve `masaustu-mac` / `masaustu-windows` sınıfları eklenir.
  - `KIT_BILLING` mobildekiyle aynı arayüzdür: `purchase`, `restore`, `hazir`, `magaza`.
  - Dış bağlantılar sistem tarayıcısında açılır.
- **Ürün kimlikleri:** `GAMECFG.STORE.products` mobildekiyle aynıdır.
  - Mac, iPhone/iPad ile aynı App Store kaydına eklenir (Universal Purchase); bir kez alınan ürün iki yerde de geçer.
  - Windows'ta Partner Center eklentisinin "Ürün kimliği" aynı yazılır.
  - Gerekirse `STORE.masaustu.windows = { tam: '...' }` ile Windows'a özel eşleme verilir.
- **Satıştaki ürünler:**
  - Mağazadan fiyatı gelmeyen ürün, mağaza kimliği olmayan ürün ve `noAds` (Reklamsız oyun) masaüstünde satıştan kalkar.
  - Mağazaya ulaşılamazsa (imzasız deneme paketi, eski macOS, mağaza dışı kurulum) bütün ürünler satıştan kalkar.
  - Yayın sürümü hiçbir şeyi bedava vermez (`Kit.trialOK`).
- **Teslim:**
  - Mac'te StoreKit işlemi doğrular ve kapatır. Sonradan onaylanan alım `purchaseUpdated` olayıyla gelir.
  - Windows'ta tüketilen ürün (inci, sezon, kumbara) teslimden sonra `consume_purchase` ile bildirilir; yoksa yeniden alınamaz.
  - Aynı işlem kimliği iki kez verilmez (`Kit.eco.p.rec.islem`).
- **Sunucu doğrulaması:** masaüstünde henüz sunucu doğrulaması yok; doğrulama cihazda yapılır (StoreKit 2 imzası, Microsoft Store lisansı). Sunucu kurulunca mobildeki gibi `/dogrula` eklenir.

## Modül: `cekirdek/masaustu`

Oyuna kurulumu: oyunun ayarında `ek: ["masaustu"]` (tavla-ortak.json) ya da `moduller.masaustu` (oyun.json, masalar.json), ve bir `masaustu` bölümü:

```json
"masaustu": {
  "ad": "Gulbaha",
  "kimlik": "com.gulbaha.gulbaha",
  "kategori": "BoardGame",
  "pencere": [1280, 800],
  "windows": { "kimlik": "<Partner Center Package/Identity/Name>", "yayinci": "CN=<...>", "yayinciAd": "Alpaybora" }
}
```

`kimlik` mobil paket kimliğiyle aynıdır ve yayından sonra değişmez.

Kurulan dosyalar:

- `masaustu/src-tauri/` (Rust kabuğu, `Cargo.lock` sabit)
- `masaustu/hazirla.js` (web kopyası, `tauri.conf.json`, MSIX bildirimi)
- `masaustu/msix.ps1`
- `masaustu/BENIOKU.md` (sahibin adımları)
- `.github/workflows/masaustu.yml`

Derleme bulutta yapılır (Actions > Masaüstü ya da iletide `[derle]`):

- **Gizliler yokken:** imzasız deneme paketleri `masaustu-deneme` sürümüne (Releases) gelir: Mac DMG ve Windows kurulum dosyası.
- **Mac App Store:** gizliler (`MAC_DIST_P12`, `MAC_INSTALLER_P12`, `MAC_P12_PAROLA`, `MAC_PROFIL` ve iOS'taki ASC gizlileri) varken imzalı paket TestFlight'a yüklenir.
- **Microsoft Store:** `masaustu.windows` doluyken MSIX üretilir; Partner Center'a elle yüklenir. Microsoft paketi kendisi imzalar.

## Sınama

- `npm test` içinde `araclar/test/masaustu-test.js`:
  - modül dosyaları
  - `hazirla.js`
  - sahte mağazayla köprü: satın alma, tekrar verilmeme, Windows tüketim bildirimi, mağaza yokken satışın kapanması
- Linux'ta kabuk derlenip açıldı (13 Aralık 2026, Gulbaha 1.0.7):
  - `cargo check` ve `cargo build` geçti
  - sanal ekranda oyun açıldı
  - köprü `KIT_MASAUSTU`, `KIT_BILLING.hazir` değerlerini verdi; mağaza olmadığı için 107 ürünün hepsi satıştan kalktı
  - geniş ve dar pencerede düzen doğru
- **Henüz yapılmadı:**
  - gerçek Mac'te (Intel ve M) ve Windows'ta açılış
  - App Store sandbox ve Microsoft Store sandbox satın alması
  - imzalı Mac App Store yüklemesi

## Sınırlar ve bilinenler

- **Fotoğraf:** masaüstünde paylaşım penceresi yok. Mobildeki `KIT_SAVEIMG` (Filesystem + Share) masaüstünde kurulmaz; Fotoğraf düğmesi tarayıcı davranışına düşer.
- **Bildirim ve titreşim:** yerel bildirim ve titreşim yok.
- **WebView2:** Windows 10'da çoğu bilgisayarda kuruludur. MSIX WebView2 kurmaz; deneme kurulumu (NSIS) eksikse indirir.
- **Mac'te ilk açılış:** imzasız deneme DMG'si için Sistem Ayarları > Gizlilik ve Güvenlik > Yine de Aç.
- **Ayrı işlem:** Mac App Store sürümü yayınlanınca Apple Silicon Mac'lerde iPad sürümünün yerini alır.
- **Ödeme eklentisi:** tauri-plugin-iap topluluk eklentisidir (MIT). GitHub ana dalının sabit commit'i kullanılır (51f529c, 12 Aralık 2026): crates.io'daki 0.9.1 ve 0.10.0-rc.10 Windows'ta derlenmiyor (windows 0.61 / Tauri'nin 0.62'si uyuşmaz, Win32_UI_Shell eksik). Düzeltmeyi içeren kararlı sürüm crates.io'ya çıkınca ona geçilir. Sürüm yükseltmesi `Cargo.toml` + `Cargo.lock` ile çekirdekte yapılır, sınama yeniden koşulur.
