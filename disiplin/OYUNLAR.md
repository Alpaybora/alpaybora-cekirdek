# Oyun kaydı

Tek yer. Yeni oyun açılınca satır eklenir; durum değişince güncellenir. Paket kimliği yayından sonra değişmez.

| id | Ad | Aile | Durum (6 Ara 2026) | Depo | Paket kimliği | Bugünkü çekirdek düzeni |
|---|---|---|---|---|---|---|
| gulbaha | Gulbaha (Gülbahar) | tavla | **yayında** (28 Kas) | Alpaybora/Gulbaha | Android `com.alpaybora.gulbaha`, iOS `com.gulbaha.gulbaha` | `oyun/kit` ← çekirdek (kur.js) |
| hapis | Hapis | tavla | mağaza hazırlığı (7 Ara; `docs/MAGAZA.md`) | Alpaybora/Hapis | `com.alpaybora.hapis` | `oyun/kit` ← çekirdek (kur.js) |
| terstavla | Ters Tavla | tavla | mağaza hazırlığı | Alpaybora/TersTavla | `com.alpaybora.terstavla` | `oyun/kit` ← çekirdek (kur.js) |
| limuzin | Limuzin Tavla | tavla | mağaza hazırlığı (7 Aralık 2026; Ters Tavla deposundan türedi, klasik tavla) | Alpaybora/Limuzin | `com.alpaybora.limuzin` | `oyun/kit` ← çekirdek (kur.js) |
| brade | Viking Tavlası (Bräde, İsveç tavlası) | tavla | Aşama 1: kural belgesi, kullanıcı onayı bekliyor (7 Ara 2026); gri kutu prototip ve kural sınamaları depoda | Alpaybora/brade | `com.alpaybora.brade` | henüz kurulmadı (Aşama 2'de Limuzin tabanından; `oyunlar.json`'a iskeletle birlikte girer) |
| tintema | Tintema (eski Çintemani) | masa | **yayında** (28 Kas) | Alpaybora/Tintema | `com.cintemani.cintemani` | kit dışı (`www/js/app.js`); çekirdekten yalnız Oyun Ağı |
| izkapan | İzkapan (Trike'tan) | masa | geliştirmede | Alpaybora/izkapan | `com.izkapan.izkapan` | `kit` (kökte) ← çekirdek (kur.js) |
| bizingo | Bizingo | masa | geliştirmede | Alpaybora/bizingo | `com.bizingo.bizingo` (kesinleşmedi) | `www/kit` ← çekirdek (kur.js) |
| komikan | Komikan ve Adugo | masa | geliştirmede | Alpaybora/komikanadugo | `com.alpaybora.komikan` | `kit` (kökte) ← çekirdek (kur.js) |

## Sıralar
- Masa oyunları: numaralı liste (Bizingo'dan Gipf'e); izin gerektirmeyenler önce. Sıradaki oyun listede yapılmamış ilk sıradır.
- Tavla oyunları: Gulbaha çekirdeği üstüne; sıra kullanıcıyla belirlenir.
