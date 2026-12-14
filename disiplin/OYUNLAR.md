# Oyun kaydı

Tek yer. Yeni oyun açılınca satır eklenir; durum değişince güncellenir. Makinenin okuduğu kayıt `oyunlar.json`'dur (aile, ad, kurulum türü); toplu işler oradan seçer (`TOPLU.md`). Paket kimliği yayından sonra değişmez.

| id | Ad | Aile | Durum (6 Ara 2026) | Depo | Paket kimliği | Bugünkü çekirdek düzeni |
|---|---|---|---|---|---|---|
| gulbaha | Gulbaha (Gülbahar) | tavla | **yayında** (28 Kas) | Alpaybora/Gulbaha | Android `com.alpaybora.gulbaha`, iOS `com.gulbaha.gulbaha` | `oyun/kit` ← çekirdek (kur.js) |
| hapis | Hapis | tavla | mağaza hazırlığı (7 Ara; `docs/MAGAZA.md`, `docs/yayin.md`; yayın denetimi temiz, AdMob kimlikleri bekliyor) | Alpaybora/Hapis | `com.alpaybora.hapis` | `oyun/kit` ← çekirdek (kur.js) |
| terstavla | Ters Tavla | tavla | mağaza hazırlığı | Alpaybora/TersTavla | `com.alpaybora.terstavla` | `oyun/kit` ← çekirdek (kur.js) |
| limuzin | Limuzin Tavla | tavla | mağaza hazırlığı (7 Aralık 2026; Ters Tavla deposundan türedi, klasik tavla) | Alpaybora/Limuzin | `com.alpaybora.limuzin` | `oyun/kit` ← çekirdek (kur.js) |
| brade | Viking Tavlası (Bräde, İsveç tavlası) | tavla | mağaza hazırlığı (8 Ara 2026 Aşama 6; kod mağaza ayarında, yayın denetimi temiz; insan denemeleri, simge ve AdMob kimlikleri bekliyor) | Alpaybora/brade | `com.alpaybora.brade` | `oyun/kit` ← çekirdek (kur.js) |
| trictrac | Marki (oyun türü: Le Grand Trictrac, Fransız puan tavlası; ad 13 Ara 2026'da değişti) | tavla | mağaza hazırlığı (Aşama 6, 12 Ara 2026; kod mağaza ayarında, sürüm 1.0.0, Android ve iOS projeleri kurulu, yayın denetimi temiz; Aşama 3-5'in insan denemeleri açık: kullanıcının 5 oyunu, üç yeni oyuncu, gerçek cihaz) | Alpaybora/trictrac | `com.alpaybora.trictrac` | `oyun/kit` ← çekirdek (kur.js, ayar `oyun.json`; modüller cekirdek, diller, ag, tavla, tavla-varlik, tintema-avatarlari) |
| jacquet | Peyk (oyun türü: Jacquet, ulaklı Fransız tavlası; ad 13 Ara 2026'da değişti) | tavla | mağaza hazırlığı (12 Ara 2026; sürüm 1.0.0, mağaza ayarında, yayın denetimi temiz; Aşama 3 ve 4 kapıları, simge, mağaza kayıtları ve imza sahipte bekliyor: oyun deposu `docs/yayin.md`) | Alpaybora/jacquet | `com.alpaybora.jacquet` | `oyun/kit` ← çekirdek (kur.js) |
| tabula | Taht (oyun türü: Tabula, tavlanın Bizans'taki atası, üç zarlı; ad 13 Ara 2026'da değişti) | tavla | mağaza hazırlığı (13 Ara 2026; 12 Aralık çalışması depoya hiç gönderilmemişti, Viking Tavlası deposundan yeniden kuruldu: üç zar, boş tahta, 15 pul elde, aynı yol, mars; beş ders, açılış "Zenon'un atışı", tanıtım "Taht". `npm test` ve `npm run yayin` temiz; insan denemeleri ve AdMob kimlikleri bekliyor) | Alpaybora/tabula | `com.alpaybora.tabula` | `oyun/kit` ← çekirdek (kur.js) |
| kovalama | Hornaskella (oyun türü: Kızları Kovalama) | tavla | prototip; depo boş, taşıma planı proje belgesi oyunlar/kizlari-kovalama.md | Alpaybora/hornaskella | öneri `com.alpaybora.kovalama` | yok |
| ikibir | İki-Bir (Acey-Deucey) | tavla | prototip (15 Kas 2026, tek sayfa) | Alpaybora/ikibir | — | yok |
| rustavlasi | Rus Tavlası | tavla | prototip (eski kit) | Alpaybora/Rus-Tavlasi | — | eski prototip kit'i |
| hypergammon | Şimşek (öneri; oyun türü: Hypergammon) | tavla | mağaza hazırlığı (14 Ara 2026; Limuzin Tavla'nın klasik motorundan türetildi, üç pul; açılış "Fırtına masası", rakip Yıldırım Ağa) | Alpaybora/Hypergammon | — | eski prototip kit'i |
| nackgammon | Siper (öneri; oyun türü: Nackgammon) | tavla | prototip (eski kit) | Alpaybora/Nackgammon | — | eski prototip kit'i |
| hollanda | Hollanda Tavlası | tavla | prototip (eski kit) | Alpaybora/Hollanda-Tavlasi | — | eski prototip kit'i |
| uzunnardi | Kaf Yolu (oyun türü: Uzun Nardi) | tavla | prototip (tek sayfa) | Alpaybora/Uzun-Nardi | — | yok |
| tintema | Tintema (eski Çintemani) | masa | **yayında** (28 Kas) | Alpaybora/Tintema | `com.cintemani.cintemani` | kit dışı (`www/js/app.js`); çekirdekten yalnız Oyun Ağı |
| izkapan | İzkapan (Trike'tan) | masa | geliştirmede | Alpaybora/izkapan | `com.izkapan.izkapan` | `kit` (kökte) ← çekirdek (kur.js) |
| bizingo | Bizingo | masa | geliştirmede | Alpaybora/bizingo | `com.bizingo.bizingo` (kesinleşmedi) | `www/kit` ← çekirdek (kur.js) |
| komikan | Komikan ve Adugo | masa | geliştirmede | Alpaybora/komikanadugo | `com.alpaybora.komikan` | `kit` (kökte) ← çekirdek (kur.js) |

## Sıralar
- Masa oyunları: numaralı liste (Bizingo'dan Gipf'e); izin gerektirmeyenler önce. Sıradaki oyun listede yapılmamış ilk sıradır.
- Tavla oyunları: Gulbaha çekirdeği üstüne; sıra kullanıcıyla belirlenir.
