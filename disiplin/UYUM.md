# Eski cihaz uyumu

Bütün Alpaybora oyunları eski telefonlarda, tabletlerde ve Apple cihazlarında da açılır. Çekirdek 22'den beri bu bir kuraldır (13 Aralık 2026).

## Taban

| | En düşük | Neden |
|---|---|---|
| iOS / iPadOS | **15.5** (dağıtım hedefi) | Capacitor 8 iOS 15 ister. iOS 15 çalıştıran her cihaz 15.8'e güncellenebilir, bu yüzden 15.5 hiçbir cihazı dışarıda bırakmaz. En eski cihazlar: iPhone 6s / 6s Plus / SE (1. kuşak) / 7, iPad Air 2, iPad mini 4, iPad (5. kuşak), iPod touch (7. kuşak). |
| Android | **7.0 (API 24)** + **WebView 105** | Capacitor 8 Android 7 ister. WebView, Play Store'dan güncellenir; 105'ten eski WebView'da oyun yerine `kit/eski-webview.html` açılır ve güncelleme ister. |
| Mac | macOS 13 (Intel ve Apple Silicon) | Masaüstü kabuğu (Tauri), çekirdek 23; bkz. `PLATFORMLAR.md`. Intel Mac iPad uygulamasını hiç çalıştıramaz. |
| Windows | 10 (1809) ve 11 | Masaüstü kabuğu (Tauri), Microsoft Store; bkz. `PLATFORMLAR.md`. |

iOS'ta oyunun tarayıcısı cihazın Safari'sidir: iOS 15.8 = Safari 15.6. Android'de WebView ayrı güncellenir.

## Tabanın üstündeki özellikler ve karşılıkları

| Özellik | Gereken | Eski cihazda |
|---|---|---|
| Kapsayıcı birimleri `cqw cqh cqi cqb cqmin cqmax` | iOS 16, Chrome 105 | CSS yedeği `calc(N * var(--cqw, 1vw))`; `kit/uyum.js` kapsayıcı kutunun ölçüsünü değişkenlere yazar |
| `dvh svh lvh` | iOS 15.4, Chrome 108 | `vh` yedeği |
| `color-mix()` | iOS 16.2, Chrome 111 | En yakın düz renk; saydama hafif karışım saydam olur |
| `overflow: clip` | iOS 16, Chrome 90 | `overflow: hidden` |
| `backdrop-filter` | iOS 18 (öneksiz) | `-webkit-backdrop-filter` eklenir |
| import map | iOS 16.4 | `'three'` göreli yola çevrilir; import map yalnız zararsız kalır |
| `Array.at`, `findLast`, `toSorted`, `Object.hasOwn`, `structuredClone`, `crypto.randomUUID` … | iOS 15.4–17 | `kit/uyum.js` dolgusu |

Yedek her zaman yeni bildirimin **önüne** yazılır ve `/*uyum*/` ile işaretlenir: yeni tarayıcı ikinci (asıl) bildirimi uygular, eski tarayıcı anlamadığını atlayıp yedekte kalır. Görünüm yeni cihazlarda değişmez.

**`var()` kuralı (çekirdek 98):** aynı bildirimde hem yeni özellik hem `var()` varsa (ya da bildirim `--degisken` ise) öndeki yedek İŞLEMEZ. cq birimi yalnız `calc(N * var(--cqw, 1vw))` yazılır; dvh ve color-mix kuralın ardındaki `@supports` bloğuna taşınır. `uyum-duzelt` bunu kendisi yapar. JS içinde yazılan CSS'e araç dokunmaz: orada da aynı biçim elle kullanılır.

## Araçlar

```
node ../alpaybora-cekirdek/araclar/uyum-duzelt.js .           # oyunun kendi dosyalarına yedek, uyum.js, yerli ayar
node ../alpaybora-cekirdek/araclar/uyum-duzelt.js . --fark    # yalnız göster
node ../alpaybora-cekirdek/araclar/uyum-denetle.js .          # kırıcı varsa 1 ile çıkar; --hepsi yedeklileri de gösterir
node ../alpaybora-cekirdek/araclar/yerli-denetle.js .         # iOS dağıtım hedefi, WebView alt sınırı, hata sayfası
node ../alpaybora-cekirdek/araclar/uyum-duzelt.js oyun --benzet /tmp/eski   # iOS 15 benzetimi
```

- Ortak dosyalar (`cekirdek.kilit.json`) oyunda düzeltilmez. Çekirdekte `--kilitli` ile düzeltilir, sonra `kur.js` ile kurulur.
- `uyum-duzelt` ikinci kez çalıştırılınca değişiklik yapmaz; her yeni CSS yazımından sonra yeniden çalıştırılabilir.
- Bütün ailelere: `node araclar/toplu.js komut "node ../alpaybora-cekirdek/araclar/uyum-duzelt.js . && node ../alpaybora-cekirdek/araclar/uyum-denetle.js ." --gonder` (`TOPLU.md`).

## Hafif görünüm (çekirdek 104)

Eski telefonda `Kit.goruntu.hafif()` doğrudur: 3B açılış yerine `game/acilis-kare.webp`, süzgeçler ve canlı katmanlar kapalı. Yeni oyunun kapısı: `python3 araclar/acilis-kare.py ../<oyun>` koşulur, kareye gözle bakılır; oyunun sürekli çalışan 3B'si varsa hafifte kurulmaz. Ayrıntı: `DEGISIKLIKLER.md` 104.

## Sınama

1. `npm test` içinde `araclar/test/uyum-test.js`.
2. Cihaz boyları: `python3 araclar/cihaz-sina.py ../<oyun>` (güncel Chrome) ve `--motor <chromium>` ile eski motor. Eski motor: `npm pack @sparticuz/chromium@103.0.0` (kapsayıcı birimi, `:has()`, `color-mix` yok: iOS 15'e en yakın vekil) ve `@106.0.2` (Android tabanı); `package/bin/*.br` brotli ile açılır. Yeni oyunda ve yerleşim değişikliğinde koşulur, sorun varken gönderilmez.
3. Benzetim: `--benzet` ile kopyala, kopyayı yerel sunucuda `?uyum=zorla` ile aç; normal sürümle aynı ekran boyutlarında (375×667, 320×568 iPhone SE, 768×1024 iPad) yan yana bak; konsol hatası olmamalı.
4. **Gerçek cihaz** (yayından önce sahibin işi): iOS 15.8'de bir iPhone 6s/7/SE 1 ya da iPad Air 2; Android 7–8'de bir telefon. Bunlar görülmeden "eski cihazda sınandı" yazılmaz.

## Yeni kod yazarken

- Yeni CSS yazınca `uyum-duzelt` yeniden çalıştırılır; `uyum-denetle` temiz olmadan gönderilmez.
- Bilerek tabanın üstünde kalan bir şey varsa (ör. yalnız süs) satıra `/* uyum: korumalı */` yazılır ve nedeni yanına not edilir.
- `'three'` yerine göreli yol kullanılır.
- Yeni bir tarayıcı özelliği gerekiyorsa önce `uyum-denetle.js` `KURALLAR` listesine eklenir, karşılığı `uyum-duzelt.js` ya da `uyum.js`'e yazılır.
