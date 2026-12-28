# Mağaza hazırlığı betikleri (Aşama 6)

Biten bir masa oyununu mağaza hazırlığına taşır. 28 Aralık 2026'da 27 masa oyununda kullanıldı. Depolar yan yana durur (`../izkapan` örnek alınan sınanmış proje). Bir kez: `cd araclar/magaza && npm install`; Python tarafında `pillow` ve `playwright` gerekir, açılış karesi için sistemde Chrome.

| Betik | İş |
|---|---|
| `hazirla.py <oyun>` | yayın modülü, `config.js` ayarları, simgeler, Android ve iOS projeleri, ürün listesi |
| `uret.py <içerik> <oyun>` | baştan sona: hazırla, kur, ekran görüntüleri, tanıtım seti, mağaza yazıları, istemler, belgeler, sınama. İçerik kalıbı: `icerik_ornek.py`. Kaldığı yerden: `--atla-cekim`, `--yalniz-acilis` |
| `simge.py <oyun> <1024.png> [yakınlaştırma]` | tek görselden Android (uyarlanabilir), iOS, mağaza ve açılış ekranı boyutları, `icon.svg` |
| `cek.py`, `acilis.py` | oyunun gerçek ekranı, açılışın ad kartlı karesi |
| `kural.py`, `goz.py` | kuralları okuma, kareleri tek görselde gözden geçirme |

- `assets/icon-only.png` depodaysa `hazirla.py` simgeyi yeniden çizmez.
- Simgeyi her zaman gözle denetle: 48 pikselde ve yuvarlak kesimde. Konu küçükse yakınlaştırma 1.1-1.3.
- Betikler hiçbir yere göndermez; gönderim ayrıca `[skip ci]` ile yapılır. Android/iOS derlemesi ve gerçek telefon denemesi bu hazırlığın dışındadır.
