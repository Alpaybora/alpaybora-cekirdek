# Alpaybora Çekirdek

Bütün Alpaybora oyunlarının (tavla ve masa oyunları ve sonrakiler) ortak dosyaları ve onları oyunlara kuran tek betik. 6 Aralık 2026'da `tavlalar` ve `masalar` depoları burada birleşti (geçiş planı Faz 1).

## Düzen
```
disiplin/            mimari, kurallar, kararlar, geçiş planı (önce 00-OKU-BENI.md)
cekirdek/kit/        L1 çekirdek: kabuk, ekonomi, çarşı, profil, VIP/Kulüp, ölçüm, ağ, i18n, yazı tipleri (+ lang/en.js)
cekirdek/diller/     çekirdek metinlerinin öteki 47 dili (tavlalara kurulur)
cekirdek/ag/         Alpaybora Oyun Ağı (kardeş oyunlar kataloğu, tek kopya) ve yerel ayar betiği
aileler/tavla/       gorunum (ortak tavla görünümü, dönem vitrini motoru), varlik (tahta, pul, zar, avatar görselleri, 3B)
aileler/masa/        duzen, renk-tas, seramik, takim
varliklar/           ekler (isteğe bağlı koleksiyonlar), tavla (katalog, istemler, üretim, simgeler), masa (Tintema başvuru kopyası)
araclar/             kur.js (tek kurulum betiği), tavla_sonra.py, yerli-denetle.js, donem-sinama.py, test/
oyunlar.json         bütün oyunların kaydı
```

## Kurulum
```
node araclar/kur.js ../gulbaha --fark       # ne değişecek
node araclar/kur.js ../gulbaha              # kur
node araclar/kur.js ../gulbaha --denetle    # oyunda elle değişen ortak dosya var mı
node araclar/kur.js --hepsi ..              # oyunlar.json'daki bütün oyunlar
```
Oyunun ayarı `oyun.json`, `masalar.json` ya da `tavla-ortak.json` (eski adlar okunur).

Bütün içerik Alpay Bora Altıntaş'ındır (`TELIF.md`).
