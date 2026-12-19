# Durum özeti (yeni oturumda önce bunu oku)

Son güncelleme: 19 Aralık 2026. Kısa tutulur; her önemli işten sonra güncellenir. Ayrıntı: `DEGISIKLIKLER.md`, oyunların `docs/yayin.md`.

## Çekirdek
- SURUM 53. Tavla oyunlarında kurulu sürüm (yerel klasörler, 19 Aralık): gulbaha 53, hapis 42, terstavla 42, limuzin 42, brade 42, trictrac 42, jacquet 42, tabula 42, hypergammon 42, nackgammon 42, uzun-nardi 42, ikibir 42, hollanda-tavlasi 42, rus-tavlasi 42, hornaskella 42. Denetim: `node araclar/kur.js <oyun> --denetle`. Masa oyunları ayrı (`OYUNLAR.md`).
- Başka oturumlar da çekirdeğe yazıyor: işe başlamadan `git pull --rebase`, `SURUM` çakışırsa numara yeniden verilir.
- Çekirdek 45: her oyuna kendi açılış müziği. Çekirdek 46: uyarı ve bildirimler tahtanın dışında. Çekirdek 53: güncelleme bilgisi uygulama içinde.
- Çevrimiçi maç (sunucu hakem) yalnız Gulbaha'da hazır; sunucu kurulu değil (`sunucu/KURULUM.md`). `SERVER` boş, `MAC: false`.

## Tavla oyunları (15)
- Gulbaha App Store'da yayında; öteki 14'ü Aşama 6 hazırlığında, kod tarafı temiz (`npm test`, `npm run yayin`: yalnız AdMob maddesi).
- Açık kapılar (sahip): her oyunda 5 oyun, 3 yeni oyuncu eğitimi yardımsız bitirsin, gerçek telefon ve tablet.
- İlk yayında oyun başına 13 ürün: `docs/urunler-ilk.csv` (`araclar/urunler-ilk.js`).
- Gizlilik sayfası claude.ai'de güncel, kopyası `yayin-sayfalari/gizlilik/`; herkese açık paylaşılmalı, destek e-postası boş (sahip).
- Reklam animasyonu istemleri: Gulbaha `docs/istemler/reklam-animasyonu.md`, öteki 14 `varliklar/tavla/REKLAM-ANIMASYON-TOPLU-ISTEM.md`.
- App Store önizleme videoları: Codex istemi `ONIZLEME-VIDEOSU-CODEX-ISTEMI.md`. Gulbaha'nın 4 videosu üretildi (iPhone/iPad, TR/EN, Apple ölçüsünde); son sahnede Saray salonu ₺59,99 görünüyor: ürün açılmayacaksa son sahne fiyatsız yeniden kaydedilmeli.

## Sırada
- Sahip: AdMob kimlikleri (en son), mağaza sözleşme/banka/vergi, ürünleri açma ve fiyat, sunucu + TURN.
- Güncelleme bilgisi uygulama içinde: çekirdek 53'te hazır, Gulbaha'ya kuruldu (ilk kez bu özelliği taşıyan sürümle çalışır; mağazadaki 1.0.5 haber veremez). Her güncellemede `game.js` `surumNotu`'na o sürümün notu yazılır. Gerçek cihazda denenmedi. Android için `SURUM_ADRES` kararı açık.
- Kardeş oyun görevleri: yayında iki oyun olunca (`ILK-GENEL-GUNCELLEME.md`).
- Gulbaha tanıtım seti ve Play öne çıkan görseli (Play'e çıkacaksa).

## Çalışma kuralları (kısa)
Önce `00-OKU-BENI.md`. Ortak dosya önce çekirdekte, `kur.js` ile oyunlara. Gönderim `[skip ci]`, derleme `[derle]`. Metin TR + EN. Künye Alpaybora. Ayrılmış adlar: Alpaybora, Neslihan, Boran Semi, Süleyman (+ Kağan, Gökhan, Leyle).
