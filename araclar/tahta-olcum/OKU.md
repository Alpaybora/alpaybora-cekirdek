# Tahta ölçümü: pullar çerçeveye değsin (19 Aralık 2026)

Kullanıcı (19 Aralık 2026, Gulbaha Lale Devri ekran görüntüsüyle): "pullar tahtanın altına ve üstüne temas etmiyor. gerçekçilikten uzak."

## Neden
- Görselli tahtalarda `geo.top` (üst kenar) ilk ölçümde kalmıştı; alt kenar 21 Kasım'da (`TABAN`), hane ortaları 23 Kasım'da düzeltilmişti. Birçok görselde çerçevenin iç kenarı 5-30 birim başka yerdeydi.
- `slot()` ilk pulu kenardan 4 birim içeride başlatıyordu; pulun görünen yüzü de kutusunun üstten %3,5, alttan %11 içindedir (yan yüz ve gölge payı).
- Yığında pullar çap aralığıyla diziliyordu: aralarında boşluk kalıyordu.

## Gulbaha'da yapılan (yerelde; kullanıcı onayı bekliyor)
- `game.js`: `TAVAN` (61 tahtanın üst kenarı), `TABAN2` (18 tahtada alt kenar), `KENAR_UST = -1.8`, `KENAR_ALT = -6`, `YIGIN_TEMAS = 0.9`.
- Sonuç oyun içinde 61 tahtanın hepsinde yakın çekimle denetlendi: ilk pul üstte ve altta çerçeveye değiyor. Kodla çizilen (görselsiz) tahtalarda da değiyor.

## Yöntem (öteki oyunlarda aynısı izlenir)
1. `set-dok.py <oyun> <setler.json>`: oyunun çalışırken geçerli tahta ölçülerini döker.
2. `kenar-yakin.py <oyun> <setler.json> <önek>`: oyun içinde her tahtada sağ üst ve sağ alt hanedeki ilk pulun çerçeveyle buluştuğu yeri yakından çeker (yeşil çentik: şimdiki kenar değeri; 3,68 piksel = 1 tahta birimi). Sayfalarda kalan boşluk ölçülür, birim / k ile görsel birimine çevrilip tabloya yazılır (k = min(754 / geo.w, 558 / geo.h)). Bir iki turda oturur.
3. `tahta-cek.py <oyun> <set> <çıktı.png> [egim]`: tahtanın tamamı.
- `kenar-olc.py`: görselden kendiliğinden ölçme denemesi. **Güvenilir değil** (çerçeve süsleri ve kenardaki gölge şeritleri yanıltıyor); yalnız ilk tahmin için.

## Kalan
- Öteki on dört oyun: her birinin kendi tahta listesi var; aynı yöntemle. Açılış dizilişinde üst sağ ve alt sağ hanede pul olmayan oyunlarda çekim yeri oyuna göre ayarlanır.
- Yeni tahta istemlerine kural eklendi: hane tabanı çerçevenin iç kenarına tam dayanır, arada şerit ya da gölge bandı olmaz.
- Ters Tavla, Ayna tahtası: pullar kenara oturuyor ama düz ve soluk; yeni pul çifti istemi `varliklar/tavla/istemler/Yilbasi_Takimi_ve_Ayna_Pullari_Toplu_Istem.md`.
