# alpaybora-cekirdek: bütün Alpaybora oyunlarının tek ortak deposu

> **Önce `disiplin/00-OKU-BENI.md`.** Mimari, çalışma kuralları ve kullanıcı kararları oradadır.

- Ortak her düzenleme önce bu depoda yapılır, oyunlara `node araclar/kur.js <oyun klasörü>` ile kurulur, sonra `node araclar/kur.js --hepsi <üst klasör>` ile bütün oyunlara uygulanır. Oyunun içinde ortak dosya elle düzenlenmez (`cekirdek.kilit.json`).
- Her değişiklikte `SURUM` artar, `DEGISIKLIKLER.md` yazılır, sınamalar koşulur: `npm test` (kurulum, dil, düzen, takım).
- Modül = bir `modul.json` ve yanındaki `dosyalar/`. Çekirdek: `cekirdek/kit`, `cekirdek/diller`, `cekirdek/ag`. Aileler: `aileler/tavla/*`, `aileler/masa/*`. Koleksiyonlar: `varliklar/ekler/*`.
- Yeni metinler yalnız Türkçe ve İngilizce yazılır; öteki diller en sona kalır.
- Derleme yalnız oyun depolarında, gönderim iletisinde `[derle]` varsa çalışır.
