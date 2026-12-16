# App Store önizleme videoları · Codex istemi (16 Aralık 2026)

Kullanıcı: "App Store önizleme videoları ... prompt ver chat gpt yada codex hazırlasın".
Apple kuralı: önizleme videosu uygulamanın cihazda kaydedilmiş kendi görüntüsünden oluşur (developer.apple.com/app-store/app-previews). ChatGPT'nin ürettiği film önizleme olamaz; o yalnız reklam içindir (`varliklar/tavla/REKLAM-ANIMASYON-TOPLU-ISTEM.md`). Bu yüzden iş Codex'e verilir: gerçek oynanışı, ekran kartı olan bir Mac'te iOS Simülatörü'nde kaydeden düzeneği kurar.
Apple ölçüleri (App Store Connect Help, "App preview specifications"): 15–30 sn, en çok 30 fps, H.264 High Profile 4.0, 10–12 Mbps, .mov/.m4v/.mp4, en çok 500 MB, stereo AAC 256 kbps 44.1/48 kHz; iPhone dikey 886×1920, iPad dikey 1200×1600; dil başına en çok 3 önizleme.

---

```
Görev: Alpaybora'nın 15 tavla oyunu için App Store önizleme videolarını gerçek oynanıştan üreten bir düzenek kur ve ilk olarak Gulbaha'da çalıştır.

Depolar: Alpaybora/alpaybora-cekirdek (ortak çekirdek) ve oyun depoları: gulbaha, hapis, terstavla, limuzin, brade, trictrac, jacquet, tabula, hypergammon, nackgammon, uzun-nardi, ikibir, hollanda-tavlasi, rus-tavlasi, hornaskella. Önce çekirdekte disiplin/00-OKU-BENI.md ve disiplin/TANITIM.md'yi oku; kurallar orada. Ortak kod önce çekirdekte yazılır, oyunlara `node araclar/kur.js <oyun>` ile kurulur; oyun içinde ortak dosya elle değiştirilmez. Gönderim iletileri "[skip ci]" taşır; derleme yalnız iletide "[derle]" varsa çalışır. Yeni metinler yalnız Türkçe ve İngilizce.

KESİN KURAL (Apple): Videodaki her kare oyunun kendi ekranından gelmeli. Yapay zekâyla üretilmiş görüntü, oyunda olmayan ekran, cihaz çerçevesi, el, insan yok. Kaydın üstüne kısa yazı eklenebilir; oyunda olmayan bir özellik gösterilmez, yazılmaz. Reklam kuşağı, geliştirici araçları ve deneme ayarları görünmez.

1) Çekirdekte "vitrin kipi" (cekirdek/kit): config.js'te açılmaz; yalnız kayıt aracı `?vitrin=<senaryo>` adresiyle açar. Açıkken:
   - Açılış sahnesi kısalır, eğitim ve günlük hediye pencereleri atlanır, reklam ve bildirimler kapalı, oyuncu adı "Sen", rakip oyunun kendi rakibi.
   - Zar tohumla belirlenir (senaryo aynı her seferde aynı oynanır). Hamleleri oyunun kendi yapay zekâsı yapar (GAME / Rules.aiMove ya da oyunun karşılığı); hız senaryodan gelir.
   - Senaryo, oyunun imza anlarına zamanlanmış bir sıradır: hangi zar, hangi an, hangi pencere açılır. Örnek Gulbaha: açılış → zar 1-1 ve 24 hamlelik çift → oynanamayan hamlenin rakibe geçmesi → tek pulla kapanan yol → kapılı mars ile maç sonu → çarşıda Gül Bahçesi tahtası. Öteki oyunların imza anları: varliklar/tavla/REKLAM-ANIMASYON-TOPLU-ISTEM.md (yalnız oyunda gerçekten olanlar).
   - Her senaryo 25–28 sn sürer; ilk 3 saniyede oyunun asıl kuralı görünür.

2) Kayıt aracı `araclar/onizleme/` (Mac'te çalışır; macOS, Xcode, ffmpeg):
   - Oyunun iOS projesini Simülatörde derler (`npx cap sync ios`, xcodebuild), iPhone 6.9" (dikey) ve iPad 13" simülatörlerini açar, uygulamayı vitrin kipiyle başlatır, `xcrun simctl io booted recordVideo` ile kaydeder.
   - Kaydı ffmpeg ile Apple ölçüsüne getirir: iPhone 886×1920, iPad 1200×1600; 30 fps sabit; H.264 High 4.0, 10–12 Mbps; sessiz stereo AAC 256 kbps 48 kHz izi; 15–30 sn; .mp4. Kenar boşluğu gerekirse oyunun kendi zemin rengiyle doldurulur, görüntü uzatılmaz.
   - İsteğe bağlı yazı katmanı: oyunun mağaza metninden en çok 4 kısa satır (docs/MAGAZA.md), TR ve EN ayrı dosya. Yazı tahtayı ve zarı örtmez.
   - Çıktı: `<oyun>/magaza-gorselleri/onizleme/{tr,en}/{iphone,ipad}.mp4` ve 5. saniyeden poster karesi (`poster.jpg`).
   - Denetim betiği: her dosyanın süresi, çözünürlüğü, fps'i, kodeki ve ses izi Apple ölçüsüne uyuyor mu; uymuyorsa hata verir.
   - Mac yoksa: aynı betiği GitHub Actions macOS koşucusunda çalıştıran bir iş akışı (`workflow_dispatch`, oyun adı girdisi). Actions artifact kotası dolu: çıktıyı ayrı bir `onizleme` dalına gönder.

3) Önce yalnız Gulbaha'da çalıştır, iPhone TR videosunu üret, kareleri kendin incele (kekeleme yok, reklam yok, metin doğru Türkçe), sonra 14 oyuna kur. Her oyunda `npm test` ve `npm run yayin` temiz kalmalı. Her oyunun docs/yayin.md dosyasına "Önizleme videoları" satırı ekle; çekirdekte SURUM'u artır ve DEGISIKLIKLER.md'ye yaz.

Bitince: hangi oyunda hangi video üretildi, süreleri ve ölçüleri, denetim sonucu ve görülen sorunları liste olarak raporla. Üretemediğin bir şeyi üretilmiş gibi gösterme.
```
