# Dersler: neyi bir daha yaşamayacağız

Her ders: ne oldu → neden → kural. Yeni ders en alta.

## Mimari dersler
1. **Kopyalanan oyun dosyası aile katmanının yokluğudur.** Hapis'in `game.js`'i Gulbaha'nınkinin %96'sı. Tavla görünümündeki her düzeltme her tavlaya elle işlendi. → Kural: aynı ailede ikinci oyun başlarken ortak görünüm `aileler/<aile>`'ye çıkar (İki oyun kuralı).
2. **İki ortak depo = iki çekirdek.** `masalar` ve `tavlalar` aynı kit'i taşıdı; 5 dosya ayrıştı. → Kural: çekirdeğin tek evi vardır.
3. **Belge entegrasyon değildir.** Tintema'nın çarşısı `CEKIRDEK.md`'deki kod parçalarıyla başka oyunlara taşınmaya çalışıldı ve kurulamadı; çünkü Tintema kit dışında, tek dosya (`app.js`, 356 KB). → Kural: ortak olacak her özellik kurulabilir modüldür; belge yalnız modülü anlatır.
4. **Çarşı kod değil veridir.** Satılan şeyler katalog satırı, ekran motor. Oyuna göre sekme farkı `yetenek`'ten.
5. **Oyuna özel bayraklar çekirdeğe serpiştirilmez.** `GAME.noDice` gibi tekil bayraklar çoğaldıkça çekirdek her oyunu tanır hâle gelir. → `GAME.yetenek`.
6. **Tek katalog dosyası.** Oyun Ağı'nın oyun listesi en az üç kopyadaydı. → `cekirdek/ag/oyunlar-katalogu.json` tek kopya.
7. **Tek düzen, tek betik.** Dört farklı yol düzeni ve iki kurulum betiği her oturumda yeniden öğrenildi. → `www/` düzeni, tek `kur.js`, tek `oyun.json`.
8. **Bekleyen dosya birikir.** İzkapan'da bir ara 5 dosya bekledi. → 7 gün sınırı, `--denetle` hata verir.
9. **Deneyim tek yerde.** Proje hafızası, proje belgeleri ve oyun `docs/`'ları dağınıktı. → `disiplin/` tek hafıza; oyunun kendi notu `docs/<oyun>.md`.

## Teknik dersler
- Bir yayın sürümü (claude.ai web sürümü) en çok **512 dosya** taşır; kurulum betiği sayar. Sınırı en çok zorlayan şey boyut değil dosya sayısıdır: 96 dil betiği iki dosyada birleştirildi (`diller.js`, 29 Kas 2026; tavlalar 506/556 → 412/462). Sayım yalnız yayına girenleri saymalı: eski sayım testleri de sayıyor, Gulbaha'yı 655 gösteriyordu. 19 Aralık 2026 kararı: sınır yalnız web önizlemesini bağlar, mağaza derlemesini bağlamaz; geçen oyunda önizleme yapılmaz, paketleme yapılmayacak (`KARARLAR.md`).
- Bulut oturumunda Maven/Google deposu kapalı olabilir: APK GitHub Actions'ta (`[derle]`) ya da yerelde (`npx cap sync android && ./gradlew assembleDebug`).
- iOS yapı numarası tarih-saat tabanlı (her yüklemede büyür).
- `.glb` yayınlanmaz, JSON pakete çevrilir. three.js MIT (lisans dosyası kit'te).
- Görsel kuralı: WebP; tahta ≤ 1200 px; pul/avatar 256 px saydam ve maskeli; pul ile tahta arasında zıtlık; devlet/din simgesi ve kopya görsel denetimi.
- Betik/stil yollarında `?v=N`, her kurulumda artar (önbellek).
- Yükleme koruması: 4 sn'de hazır değilse "Yenile".
- iPhone'da ses ancak ilk dokunuşla açılır (çekirdekte çözüldü; oyunda yeniden yazılmaz).

- **3B çizici düşebilir (23 Aralık 2026):** telefon uygulamayı arka plana atınca WebGL bağlamı kopar. `webglcontextlost` olayında "bir daha 3B yok" denmez; `Kit.dus3B` ile yeniden kurulur. Sınaması: `WEBGL_lose_context.loseContext()`.

- **`var()` ile yazılan yeni CSS özelliğinin önündeki yedek işlemez (23 Aralık 2026):** tarayıcı bildirimi ayrıştırırken değil hesaplarken geçersiz sayar ve değer sıfırlanır. Yeni satırları silerek yapılan benzetim bunu gizler; eski motorun kendisiyle sınanır (`cihaz-sina.py --motor`).

## Mağaza ve hak
- **App Store 5.2.1** fikri mülkiyet reddi alındı (Kas 2026): hak sahipliği beyanı hazır tutulur; telifli ad, karakter, marka, kulüp logosu kullanılmaz; "esinlenilen" oyunun adı ve kuralları birebir alınmaz (Triominos → Tintema örneği).
- Paket kimlikleri tutarsız doğdu (`com.cintemani.cintemani`, `com.izkapan.izkapan`, `com.gulbaha.gulbaha` iOS). Yayından sonra değişmez → yeni oyunda baştan `com.alpaybora.<id>`, tek kayıt `OYUNLAR.md`.

## Ürün dersleri
- Kullanıcının "3D tahta" isteği gerçek 3B tahtadır (Bizingo'da düz doku "gelmemiş" sayıldı).
- Zarsız oyunda çarşıda "zar" sözcüğü kalınca yanlış görünür (İzkapan).
- İlk 3B görsellerin kalitesi düşük bulundu: görsel üretimi istem şablonlarıyla (`varliklar/istemler/`) yapılır, yeni görsel aynı tarzda üretilir.
- **Kabuğun oyun durumuna yazdığı alanlar (20 Aralık 2026):** `kit/shell.js` açılışta arkada duran oyuna `G.bos = 1` yazar. ALPGAMMON motoru boş atış sayacına `G.bos` demişti; açılış sınaması "Cannot create property on number" ile yakaladı. Motora yeni alan eklerken `grep -n "G\.<ad>" oyun/kit/*.js` ile kabuğun aynı adı kullanmadığına bak.
- **Ad kartında harf kutusu (20 Aralık 2026):** tavla ailesinin genel kuralı `#gbSplash b>span` yazıyı altın geçişle boyar (`background-clip:text; color:transparent`). Harfleri kutuya koyan oyun (ALPGAMMON zar taşları) kutunun zeminini değiştirince harf saydam kalır ve görünmez. Kutu kuralında `background-clip:border-box` ve yazı rengi açıkça yazılır. Açılışın ad kartı her oyunda gerçek tarayıcıda (ekran görüntüsüyle) görülmeden tamam sayılmaz.
- **CSS değişkenine yazılan görsel adresi mutlak olmalı (20 Aralık 2026).** `--zem-bg` gibi bir değişkene `url(game/img/...)` yazılırsa adres değişkeni kullanan stil dosyasının klasörüne göre çözülür (`game/game/img/...`, bulunamaz). `new URL(yol, document.baseURI).href` ile yazılır. Oyunların `game.js`'inde 20 Aralık'ta, dönem motorunda (`zemBg`) çekirdek 67'de düzeltildi.
- **Gelmemiş görselin satırı açık bırakılmaz (20 Aralık 2026).** "Görsel gelince kendiliğinden görünür" diye yazılan `img` satırı, görsel yokken her açılışta bulunamayan dosya ister. Satır yorumda bekler, görsel gelince açılır.
- **Oyun, kayıtta (`p.rec`) çekirdeğin kullandığı adı kullanmaz (20 Aralık 2026).** ALPGAMMON özel zarını `rec().zar`'a yazıyordu; aynı ad `kit/ek.js`'te zar istatistiğidir. Zarını kaydeden oyuncuda ilk atışta sayfa hatası çıkıyordu. Oyuna özel kayıt oyuna özel adla tutulur (`ozelZar`); yeni ad eklemeden önce `kit/` içinde aranır. Hatayı, oyunu gerçekten oynatan tarayıcı sınaması yakaladı (`oyun/tests/zarsor.py`); kural sınaması kaydı görmez.
