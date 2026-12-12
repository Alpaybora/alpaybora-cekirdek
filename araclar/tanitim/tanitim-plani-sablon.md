# <Oyun> · tanıtım planı

<tarih>. Yöntem: çekirdek `disiplin/TANITIM.md`.

## Kimlik: <tek kelime>

<Oyunun kuralından doğan strateji açısı; zekâ, strateji, yönetim ya da liderlik. Seride başka oyunda kullanılmamış olmalı.> Oyuncuya "<tek cümlelik vaat>" denir.

Mağaza yazıları (TR + EN) bu açıyla yazıldı: `docs/MAGAZA.md`. Bilişsel fayda iddiası yok; yalnız oyunun gerçekten yaptırdığı kararlar anlatılır.

## Tanıtım görselleri

- Tasarım: <zemin, çerçeve, başlığın yazısı ve yeri, süs>.
- Ham kareler: <`1_acilis`, ...> (`magaza-gorselleri/`). Bütün oyunlarda aynı olan ekranlar (Çarşı, Yeni oyun, Profil) alınmaz.
- Çıktı: `magaza-gorselleri/tanitim/ios/{tr,en}_N.jpg` (1290 × 2796, App Store 6,9") ve `magaza-gorselleri/tanitim/play/{tr,en}_N.jpg` (1080 × 1920, Google Play; uzun kenar kısa kenarın iki katını geçmez).
- Yeniden üretmek: `python3 tools/tanitim-gorsel.py` (Pillow gerekir). Kurulum ve motor güncellemesi: çekirdekten `python3 araclar/tanitim/kur-tanitim.py ../<oyun> [tema.py]`.

## Giriş animasyonu

3B sahne oyuna özeldir. Son ad kartı: <renk, yer, giriş hareketi>. Kod: `oyun/game/game.css` sonundaki "Kimlik kartı" bölümü. Gerçek cihazda görüldü mü: <evet / hayır>.

## ChatGPT istemleri

### Google Play öne çıkan görseli

```
Dosya adı: <id>_one_cikan_1024x500.png
Ölçü: 1024 × 500 px, saydamlık yok
Ne: <oyunun imza anı, kimliğe uygun sahne>
Stil: sinematik, gerçekçi ışık, sığ alan derinliği; sol üçte bir sade kalsın (ad yazısı kodla eklenecek).
Renkler: <...>.
Öteki Alpaybora oyunlarına benzemesin: bu oyunun kimliği "<kimlik>".
Yapılmayacak: yazı, logo, insan yüzü, el, gerçek marka, bayrak, devlet ya da din simgesi.
```

### Yeni ekran görüntüleri (çekim planı)

<Hangi imza tahtası, pul, zar; hangi anlar (oyunun imza anı, eğitim, bitiş)>. Çekim mağaza ayarlarıyla yapılır (gerçek bakiye, eşyalar kilitli).
