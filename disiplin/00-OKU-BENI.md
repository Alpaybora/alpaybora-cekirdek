# Alpaybora Oyun Disiplini · Önce bunu oku

Bu klasör, Alpaybora'nın bütün oyunlarında (tavlalar, masa oyunları ve sonrakiler) **tek mimari ve tek çalışma düzenidir**. Her oturumun, her yeni oyunun ve her ortak geliştirmenin başlangıç noktası burasıdır.

Amaç tek cümle: **yeni bir oyunda yalnız oyunun kuralı, görünüm bağdaştırıcısı, dersi ve açılışı yazılır; geri kalan her şey tek komutla yerine oturur.**

## Oturum başlangıcı (her seferinde, bu sırayla)

1. Bu dosya, sonra `YOL-HARITASI.md` (aşamalar, kapılar, Claude / ChatGPT / Codex iş bölümü, oturum kalıpları).
2. `OYUNLAR.md`: üzerinde çalışılan oyunun satırı (aile, durum, depo, paket kimliği, çekirdek düzeni).
3. Oyun deposundaki `oyun.json` (eski oyunlarda `masalar.json` / `tavla-ortak.json`) ve `CLAUDE.md`.

Ortak depo: `Alpaybora/alpaybora-cekirdek` (6 Aralık 2026'dan beri; `tavlalar` ve `masalar` burada birleşti). Kurulum: `node araclar/kur.js <oyun>`; bütün oyunlar: `--hepsi ..`; denetim: `--denetle`.
   **Toplu iş (aile aile güncelleme, hata düzeltme, ad):** `node araclar/toplu.js` → `TOPLU.md`.
4. İşin türüne göre:
   - Yeni oyun → `YOL-HARITASI.md` (hangi aşamadayız, kapı ne) + `YENI-OYUN-RECETESI.md` (teknik adımlar)
   - Bir oyunda geliştirme ya da düzeltme → `KARAR-AGACI.md` (kod nereye gider?)
   - Ortak arayüz (GAME) ile ilgili iş → `SOZLESME.md`
   - Ürün kararı (ekonomi, eğitim, diller, telif) → `KARARLAR.md`
   - Bir şey ters gidiyorsa → `DERSLER.md`
   - Mevcut oyunları yeni düzene geçirme → `GECIS-PLANI.md`
   - Güncel/dönemsel tahta, pul, zar, avatar → `DONEM.md`
   - Mağaza tanıtımı, ekran görüntüleri, ad kartı, mağaza yazıları → `TANITIM.md`
   - Reklam kuşağı, AdMob kimlikleri, app-ads.txt → `REKLAM.md`
   - Bir güncellemeyi ya da düzeltmeyi bir ailenin bütün oyunlarına uygulamak, uygulama adı → `TOPLU.md`
   - Eski telefon, tablet ve Apple cihazlarına uyum (iOS 15.5, Android WebView 105 tabanı) → `UYUM.md`
   - Mac (Intel + Apple Silicon) ve Windows sürümü, masaüstü kabuğu, masaüstü ödemesi → `PLATFORMLAR.md`
   - Projenin kısa durum özeti (yeni oturumda önce bu) → `DURUM.md`
   - Kardeş oyun işlerinin sırası (Fırsat'ta kardeş oyun görevleri; yalnız yayındaki oyunlar, her yeni yayında çekirdekten güncelleme) → `ILK-GENEL-GUNCELLEME.md`

## On yasa

1. **Tek kaynak.** Her ortak dosyanın tek bir evi vardır (ortak depo). Oyun deposundaki kopyası yalnız kurulum çıktısıdır.
2. **Dört katman, bağımlılık yalnız aşağı doğru.** Oyun → Aile → Çekirdek. Varlıklar (tahta, pul, zar, avatar…) koddan ayrı, katalogla tanımlı veridir. Çekirdek aileyi, aile oyunu tanımaz.
3. **Oyun deposunda yalnız beş şey yazılır:** `oyun.json` (kimlik ve ayar), `logic.js` (kural + yapay zekâ), `game.js` (görünüm bağdaştırıcısı), `dersler.js` (eğitim adımları), `giris-<id>.js` (oyuna özel açılış). Bunlara oyunun kendi metinleri, simgeleri ve mağaza kimlikleri eklenir.
4. **Kural kodu saftır.** `logic.js` DOM'u, `Kit`'i, `localStorage`'ı bilmez; tek başına sınanır.
5. **Çekirdek oyun adı bilmez.** `if (GAME.id === 'hapis')` yasak. Fark `GAME.yetenek` ya da `oyun.json` ayarıyla açılıp kapanır.
6. **İki oyun kuralı.** Bir parça ikinci oyunda gerektiği an yukarı (aileye ya da çekirdeğe) taşınır. Üçüncü kopya yoktur.
7. **Sözleşme sürümlüdür.** GAME arayüzü `api` numarası taşır; kırıcı değişiklik ana sürüm artışı ve geçiş notu ister.
8. **Elle düzeltme yok.** Ortak dosyada hata görülürse ortak depoda düzeltilir, `kur` ile kurulur, `--hepsi` ile bütün oyunlara uygulanır. Oyunda denenmiş iyileştirme `kur --al` ile ortak depoya geri alınır.
9. **Bekletme borçtur.** `beklet` / `haric` listesine giren dosya nedeniyle yazılır ve en geç 7 gün içinde birleştirilir.
10. **Her ortak değişiklik dört iş ister:** `SURUM` artar, `DEGISIKLIKLER.md` yazılır, sınamalar koşulur, bütün oyunlara kurulur.

## Çalışma kuralları (kullanıcı kararları, özet; tamamı `KARARLAR.md`)

- Her oyun **eğitimle (training) başlar**; oyuncuya önce oyun öğretilir.
- **Diller en son.** Geliştirme boyunca yalnız TR + EN; oyun bitince kalan diller.
- İşler **sürekli GitHub'a gönderilir**, her seferinde onay sorulmaz. İletiler `[skip ci]`; derleme yalnız `[derle]` ya da elle Run workflow.
- **Açılış animasyonu oyuna özeldir**, ortak değildir; en altında "Geliştirici Alpaybora".
- Bütün içerik **Alpay Bora Altıntaş'ındır**; her depoda `TELIF.md`.
