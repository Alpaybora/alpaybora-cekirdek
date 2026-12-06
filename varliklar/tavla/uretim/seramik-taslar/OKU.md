# Seramik taşlar (sr01–sr06): üretim hattı

6 takım, 12 taş. El sırlı seramik gövde (çap 100, yükseklik 25), metal halka ve yuva, ortada seramik taş. Bütün geometri ve doku kodla üretilir; görsel üretim aracı kullanılmaz.

| Adım | Komut | Çıktı |
|---|---|---|
| 1. Modeller | `python3 build.py` | `out/models/<ad>.glb` (glTF 2.0, eklentisiz, ≤6.000 köşe, ≤250 KB) |
| 2. Önizleme, katalog, doğrulama | `python3 render.py` | `out/previews/`, `catalogue.jpg`, `manifest.json`, `validation_report.json` |
| 3. Oyuna hazırlık | `python3 paketle.py <tavlalar>` | `game/img/pul/seramik/<ad>.webp` (256 px), `game/glb/c1.json` (meshopt + WebP; `npx gltf-transform` gerekir) |
| 3b. Masa oyunları | `SERAMIK_VC=0 python3 build.py`, sonra `SERAMIK_KAYNAK=out_novc python3 paketle.py /tmp/masa` | `/tmp/masa/game/glb/c1.json` → masalar `moduller/seramik/dosyalar/seramik.json`; görseller `game/img/pul/seramik/*.webp` → `moduller/seramik/dosyalar/img/`. Sonra masalar `SURUM` artar, `node kur.js --hepsi ..` |
| 4. Oyun kodu | `python3 oyuna_ekle.py <tavla oyunu>` ya da `python3 izkapan_ekle.py <izkapan>` | `game.js` (`S3`, `tas_seramik`), `config.js` ürün kimliği, `lang/en.js` |

Takımların adları, renkleri ve fiyatı tek yerde: `seramik.py`. `.glb` dosyaları depoya girmez (kural 5: JSON pakete çevrilir).
5. takımda yeşim 29 Kasım 2026'da #17734E'den #0C4430'a koyulaştırıldı: mercanla açıklık farkı 6'dan 24'e çıktı (40 px önizlemede 20).

İki ortak depoda: tavlalar `game/img/pul/seramik/`, `game/glb/c1.json` (köşe renkli); masalar `moduller/seramik/` (köşe rengisiz).
