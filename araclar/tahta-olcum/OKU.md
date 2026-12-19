# Tahta ölçümü: pullar çerçeveye değsin (19 Aralık 2026)

Kullanıcı (19 Aralık 2026, Gulbaha Lale Devri ekran görüntüsüyle): "pullar tahtanın altına ve üstüne temas etmiyor. gerçekçilikten uzak."

## Neden
- Görselli tahtalarda `geo.top` (üst kenar) ilk ölçümde kalmıştı; alt kenar 21 Kasım'da (`TABAN`), hane ortaları 23 Kasım'da düzeltilmişti. Birçok görselde çerçevenin iç kenarı 5-30 birim başka yerdeydi.
- `slot()` ilk pulu kenardan 4 birim içeride başlatıyordu; pulun görünen yüzü de kutusunun üstten %3,5, alttan %11 içindedir (yan yüz ve gölge payı).
- Yığında pullar çap aralığıyla diziliyordu: aralarında boşluk kalıyordu.

## Yapılan (çekirdek 61: tek kaynak)
- Ölçüler ortak `aileler/tavla/varlik/dosyalar/game/vitrin.js` içindedir: `GBV.OLCU.ust` (61 tahtanın üst kenarı), `GBV.OLCU.alt` (18 tahtada alt kenar), `kenarUst = -1.8`, `kenarAlt = -6`, `yigin = 0.9`; `GBV.olcuUygula(SETS)` tahtalara işler. On beş oyunun `game.js`'i buradan okur, kendi tablosu yoktur.
- Gulbaha'da 61 tahtanın hepsi oyun içinde yakın çekimle denetlendi. Öteki on dört oyunda aynı görseller aynı ölçüyü alır: her oyunun çalışırken geçerli ölçüleri dökülüp Gulbaha'nınkiyle karşılaştırıldı (`set-dok.py`), iki yerleşim kodu (Hapis / Jacquet ve öteki on iki oyun) yakın çekimle görüldü.
- On dört imza tahtası ortak ölçüye (CGEO) birebir çizilmiş: `imza-yakin.py` ile Gulbaha'nın içinde ölçüldü, üstte ve altta çerçeve ölçülü tahtalarla aynı yerde; tabloya girmediler.

## Yöntem
1. `set-dok.py <oyun> <setler.json>`: oyunun çalışırken geçerli tahta ölçülerini döker.
2. `kenar-yakin.py <oyun> <setler.json> <önek>`: oyun içinde her tahtada sağ üst ve sağ alt hanedeki ilk pulun çerçeveyle buluştuğu yeri yakından çeker (yeşil çentik: şimdiki kenar değeri; 3,68 piksel = 1 tahta birimi). Sayfalarda kalan boşluk ölçülür, birim / k ile görsel birimine çevrilip tabloya yazılır (k = min(754 / geo.w, 558 / geo.h)). Bir iki turda oturur.
3. `tahta-cek.py <oyun> <set> <çıktı.png> [egim]`: tahtanın tamamı.
- `kenar-olc.py`: görselden kendiliğinden ölçme denemesi. **Güvenilir değil** (çerçeve süsleri ve kenardaki gölge şeritleri yanıltıyor); yalnız ilk tahmin için.

## Kalan
- Yeni tahta eklenince: ortak ölçüye birebir değilse kenarı ölçülür, `GBV.OLCU`'ya yazılır. İstem kuralı: hane tabanı çerçevenin iç kenarına tam dayanır, arada şerit ya da gölge bandı olmaz.
- `yakin-buyut.py <sayfa.png> <u|a> <çıktı.png> <adet>`: yakın çekim sayfasını büyütür, yeşil çentiğe göre birim cetveli çizer. Ölçülü tahtalarda pulun yüzü üstte 0 çizgisinde başlar, çerçeve -2 ile -1 arasında biter; altta pulun yüzü +0,5'te biter, çerçeve +3 ile +4,5 arasında başlar (aradaki pulun gölgesidir).
- Ters Tavla, Ayna tahtası: pullar kenara oturuyor ama düz ve soluk; yeni pul çifti istemi `varliklar/tavla/istemler/Yilbasi_Takimi_ve_Ayna_Pullari_Toplu_Istem.md`.
