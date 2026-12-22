# Oyuna özel eşya görselleri

Kullanıcı (22 Aralık 2026): her oyunun özel eşya görselleri çekirdekte depolanır, kendi oyununun deposuna güncelleme olarak kurulur.

- `<oyun>/modul.json`: modül adı `<oyun>-gorsel`, `yalniz` alanı oyunun kimliği. Başka oyun bu modülü isterse kurulum durur (imza takımı paylaşılmaz, `disiplin/KARARLAR.md`).
- `<oyun>/dosyalar/`: oyuna giden boyutlar. `<oyun>/kaynak/`: tam boyutlu asıl (WebP, kalite 92), kurulmaz.
- Oyunun ayarında `"<oyun>-gorsel": true`; kurulum `node araclar/kur.js ../<oyun>`.
- Bütün oyunların kullanacağı masa ve zeminler buraya konmaz, ortak modülde durur.
