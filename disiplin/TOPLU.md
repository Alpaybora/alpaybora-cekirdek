# Toplu güncelleme ve hata düzeltme (13 Aralık 2026)

Kullanıcı kararı (13 Aralık 2026): tavla oyunları ve masa oyunları iki ayrı ailedir; yalnız bazı şeyleri paylaşırlar. Güncelleme ve hata düzeltme aile aile, toplu yapılır ve bir ailedeki bütün oyunlara birden uygulanır.

## Gruplar: kim neyi paylaşır

| Katman | Nerede | Kime kurulur |
|---|---|---|
| Çekirdek (`cekirdek`, `ag`) | `cekirdek/kit`, `cekirdek/ag` | bütün oyunlar (Tintema yalnız `ag`) |
| Diller (`diller`) | `cekirdek/diller` | tavla ailesi |
| Tavla ailesi (`tavla`, `tavla-varlik`, `tintema-avatarlari`) | `aileler/tavla`, `varliklar/ekler` | tavla oyunları |
| Masa ailesi (`duzen`, `renk-tas`, `seramik`, `takim`) | `aileler/masa` | masa oyunları |
| Oyuna özel | oyun deposu | yalnız o oyun |

Hangi oyunun hangi aileden olduğu tek yerde yazılıdır: `oyunlar.json` (`aile`). Bir oyunun aldığı modüller oyunun `oyun.json` / `tavla-ortak.json` / `masalar.json` dosyasındadır.

## Tek komut: `araclar/toplu.js`

Depolar yan yana durur (varsayılan: bu deponun bir üst klasörü; başka yer için `--kok`).

```
node araclar/toplu.js indir                          # eksik depoları indirir, olanları günceller
node araclar/toplu.js liste --aile tavla             # aile, durum, kurulu çekirdek sürümü
node araclar/toplu.js denetle --aile masa            # ortak dosyalar temiz mi + sınamalar (yazmaz)
node araclar/toplu.js kur --aile tavla --fark        # ne değişecek
node araclar/toplu.js kur --aile tavla --gonder      # kur + sına + geçenleri gönder
node araclar/toplu.js yama duzeltme.patch --aile tavla --gonder
node araclar/toplu.js ad --oyun trictrac --gonder    # mağaza adını oyunun bütün ad noktalarına yaz
node araclar/toplu.js komut "npm run yayin" --aile tavla
node araclar/toplu.js komut "python3 ../alpaybora-cekirdek/araclar/acilis-sina.py ." --aile tavla   # oyun tarayıcıda açılıyor mu (Playwright; yayından önce şart)
node araclar/toplu.js komut "node ../alpaybora-cekirdek/araclar/uyum-duzelt.js . && node ../alpaybora-cekirdek/araclar/uyum-denetle.js ." --gonder   # eski cihaz uyumu (UYUM.md)
```

Seçim: `--aile tavla|masa`, `--oyun a,b`, `--haric a,b`. Sonunda her oyun için tek satırlık rapor çıkar; sorun varsa çıkış kodu 1'dir.

### Güvenlik kuralları (araç kendisi uygular)
- **Yayındaki oyun** (`durum` "yayında" ile başlar: Gulbaha, Tintema) yalnız `--yayindakiler` verilirse değiştirilir. Yayın sonrası disiplin: önce öteki oyunlarda dene, sonra yayındakine ayrı sürüm notuyla.
- **Kirli depo** (gönderilmemiş değişikliği olan) atlanır; kimsenin yarım işi ezilmez.
- **Sınaması düşen oyun gönderilmez.** Sınama komutu: `oyun.json` `sinama` > `package.json` `test` > `oyun/tools/test.js`.
- **Prototipler** (`kurulum: "prototip"`) kur, denetle, yama ve ad işlerinden atlanır.
- Gönderim iletilerine `[skip ci]` kendiliğinden eklenir (GitHub Actions dakikası harcanmaz); derleme isteniyorsa iletiye `[derle]` yazılır.

## Bir düzeltme nereye gider? (karar sırası)

1. **Ortak dosyada mı?** (`kit/`, `gorunum.*`, Oyun Ağı…) → bu depoda düzelt, `SURUM` artır, `DEGISIKLIKLER.md` yaz, `npm test`, sonra `toplu.js kur --aile <aile> --gonder`. Yalnız bir aileyi ilgilendiriyorsa yalnız o aile.
2. **Oyunların `game.js`'inde aynı kopyada mı?** (tavla oyunlarının çarşı, kozmetik, kabuk bölümleri, aile motoru çıkana kadar) → bir oyunda düzelt ve sına, `git diff > duzeltme.patch`, sonra `toplu.js yama duzeltme.patch --aile tavla --gonder`. Tutmayan oyunlar raporda görünür; onlar elle uyarlanır. Aynı düzeltme ikinci kez yama ile yayılıyorsa o bölüm aile motoruna taşınma adayıdır (yasa 6).
3. **Yalnız bir oyunun kuralında mı?** → yalnız o oyunun deposunda.

## Ad (mağaza ve uygulama adı) tek kaynaktan

`oyunlar.json` `ad` alanı uygulamanın adıdır; `oyun_turu` oyunun geleneksel adıdır (kurallarda geçer, ürün adı değildir). `toplu.js ad` şu noktalara yazar: `index.html` ve `icon.svg` başlığı, Android `strings.xml`, `capacitor.config.json`, iOS `Info.plist` (görünen ad), `game.js` içinde `GAME.name` (büyük harf; `oyunAdi` ile değiştirilebilir) ve `ek.ad`, `oyun.json` `ad`. Paket kimliği, depo adı ve kayıt anahtarları değişmez. Mağaza metinleri (`docs/MAGAZA.md`) ve Oyun Ağı kataloğu elle güncellenir.

## Ad taraması (13 Aralık 2026)

| Oyun | Eski ad | Sorun | Yeni ad |
|---|---|---|---|
| trictrac | Trictrac | "Tric Trac", Fransa'nın büyük masa oyunu topluluğu ve ödülünün markası; aynı sınıfta (oyun) karışıklık riski | **Marki** |
| jacquet | Jacquet | App Store'da "Jacquet (Backgammon)" adlı uygulama var; uygulama adı tekil olmalı | **Peyk** |
| tabula | Tabula | App Store'da "Tabula: Forbidden Words", "Tabula Poker" var | **Taht** |
| kovalama | Kızları Kovalama | mağaza incelemesinde ve pazarlamada yanlış anlaşılma riski | **Hornaskella** (depo adı) |
| nackgammon | Nackgammon | yaşayan bir oyuncunun adından türemiş genel varyant adı, ayırt edici değil | **Siper** (öneri, prototip) |
| hypergammon | Hypergammon | çok uygulamada geçen genel varyant adı | **Şimşek** (öneri, prototip) |

Oyun türünün geleneksel adı (Trictrac, Jacquet, Tabula…) kamu malıdır; kurallarda, açıklamada ve anahtar sözcüklerde kullanılmaya devam eder. Kesin uygunluk App Store Connect ve Play Console'da ad ayrılırken görülür; ad orada alınamazsa yalnız `oyunlar.json` `ad` değişir ve `toplu.js ad` yeniden çalışır.
