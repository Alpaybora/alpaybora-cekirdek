# Kalıcı kararlar (bütün oyunlar)

Kullanıcının verdiği, her oyunda geçerli kararlar. Yeni karar tarihiyle en alta eklenir; değişen karar silinmez, "yerine" notuyla güncellenir.

## Çalışma düzeni
- **Eğitim önce:** her oyunun başında training; oyuncuya önce oyun öğretilir (16 Kas 2026).
- **Diller en son:** geliştirmede yalnız TR + EN; oyun bitince son iş kalan dillerdir (22 Kas 2026).
- **Ortak önce:** masa ve tavla oyunlarında her ortak düzenleme önce ortak depoya girer, kurulum betiğiyle kurulur, sonra bütün oyunlara uygulanır (29 Kas 2026). Bu disiplinle iki ortak depo tek depoda birleşir.
- **Bitmiş oyunun kazanımları** (market, mağaza, avatar, tahta, zar…) öteki oyunlara yerleştirilir; oyunlar yine ayrı oyun olarak kalır (23 Kas 2026).
- **Sürekli gönderim:** işler GitHub'a sürekli gönderilir, her seferinde onay sorulmaz (23 Kas 2026).
- **Actions dakikası:** derleme yalnız iletide `[derle]` ya da elle Run workflow ile (28 Kas 2026).
- **Her oyun kendi deposunda/sekmesinde kalır;** bir oyunun işi başka oyunun yayınına girmez (23 Kas 2026).
- Test anahtarları geliştirme boyunca açık; yayında `YAYIN: true` tek anahtarla kapatır.

## Kimlik ve hak
- Marka **Alpaybora** ("Aparial" değil; 28 Kas 2026).
- Bütün içerik Alpay Bora Altıntaş'ındır; izinsiz kullanılamaz, paylaşılamaz, yeniden yaratılamaz. Her depoda telif bildirimi (28 Kas 2026).
- Apple Developer hesabı Alpay Bora Altıntaş; iOS'ta yalnız IPA hazırlanır, yükleme kullanıcıda.
- Paket kimliği yeni oyunlarda `com.alpaybora.<oyun>`; yayındaki kimlikler değişmez (bkz. `OYUNLAR.md`).
- Oyun adı için .com alan adı alınabilir olmalı.
- Açılış animasyonu oyuna özeldir, ortak değildir; altında "Geliştirici Alpaybora" (28 Kas 2026).
- Yapım sırası: izin gerektirmeyen oyunlardan izin gerektirenlere.

## Oyun tasarımı
- Strateji ve dikkat şanstan önce gelir; seviyeler kademeli olarak stratejik ve zihinsel yönden zorlaşır.
- Üst seviyelerde zaman kullanımı puana girebilir.
- Seviye geçişi fazla kolay olmamalı (bağlılık ve satın alma), ama hile yok: **sahte geri sayım, sahte kıtlık, gizlice ayarlanan rakip yok.**
- **Yardımlı galibiyete ödül yok;** ipucu alınan maç görev ve ilerleme saymaz.
- "3D" istendiğinde gerçek 3B kastedilir; düz doku yetmez.
- Zarsız oyunda çarşıda ve metinlerde zar geçmez; taşa "Pul" denir.
- **Standart ses seti (8-9 Aralık 2026):** kullanıcı: "çekirdeğe yolla. tüm oyunlara geçsin. oyuncuya standart verilsin". Kayıtlı 18 tavla sesi (`kit/ses/`) her oyuncuya bedava ve varsayılandır; çarşıdan satın alınan ses paketi seçiliyse o paket çalar (`Kit.sesOzel`). Seslerde ve adlarında kumar/casino çağrışımı olmaz (slot, jackpot, jeton, siren yok), Apple incelemesine takılmamak için.
- **Oyuna özel tanıtım kimliği (12 Aralık 2026):** kullanıcı: "her oyun ekran görüntüleri başka görseller le yapılmalı. her oyunun giriş animasyonu farklı olmalı. birbirine benzememeli. tanıtım yazıları farklı olmalı. sadece bir tavla oyunu değil zeka strateji yönetim ve liderlik oyunlarıdır bağlamında anlatılmalı." Her oyunun tanıtım seti, ad kartı ve mağaza yazıları ötekilerden ayrıdır; amaç oyuncuyu indirmeye ikna etmektir; bilişsel fayda iddiası yazılmaz. Yöntem: `TANITIM.md`.

## Ekonomi ve ticari yapı
- İki para: **akçe** (kazanılır) ve **inci** (değerli, satın alınır). Günlük tavanlar, seri bonusu, teselli kesesi, günlük hediye.
- Çevrimdışı: ücretsiz oyuncu alıştırma ve Basit ligin 1. seviyesi; VIP alıştırma ve Basit ligin tamamı. Çevrimdışı ödül çevrimdışında kalır; çevrimdışında sonsuz döngü yok (26 Kas 2026, Gulbaha).
- Günün ödülü: günde 1 oyun için paralı tahta/pul/zar/zemin takımı, sonra ücretsiz görünüm.
- Her oyunda **Alpaybora Oyun Ağı**: Keşfet-Kazan, çapraz günlük görev, maç sonu hatırlatma; ortak anahtar `alpayboraNet` (28 Kas 2026).
- Her oyunda çapraz görev: oyuncuyu öteki Alpaybora oyunlarına yönlendirir; yönlendirilen oyunda daha çok kazanılır.
- **Oyun Ağı vitrini (29 Kas 2026):** Çarşı'nın Öne çıkan ve Keşfet sekmelerinin en üstünde "Kardeş oyunları oyna, inci kazan" vitrini (ilk adı "Diğer oyunları oyna" idi); kurulum, günlük açma ve maç bitirme ödülleri ile toplamı; Öne çıkan'dan "Oyunlara bak" Keşfet'e götürür (`kit/shell.js` agVitrin, görünüm `kit/gorunum.css` §7). Keşfet'te oyunun kendi rafları gösterilmez.
- **Yerli uygunluk (30 Kas 2026):** bütün oyunlar Android ve iOS'un son sürümlerine uygun tutulur. Ölçüt kök dizindeki `yerli.json` (masalar deposunda aynısı durur), denetim `node tools/yerli-denetle.js`. Android: hedef ve derleme API 36, en az 24, Java 21, Gradle 8.14.3, AGP 8.13.0; iş akışı `platforms;android-36` ve `build-tools;36.0.0` paketlerini kendi kurar. iOS: koşucu `xcode-27`, **iOS 27 SDK** — en yeni (kullanıcı, 30 Kasım 2026: "ios son sürüm 27 sdk"); Apple'ın alt sınırı 28 Nisan 2026'dan beri 26 SDK'dır, `macos-15` imajındaki en yeni Xcode 16.4'tür ve yüklemeler geri çevrilir), iş akışı derlemeden önce SDK sürümünü denetler. Uygulamanın çalıştığı en düşük iOS 15.0'dır ve öyle kalır (`IPHONEOS_DEPLOYMENT_TARGET` SDK ile karıştırılmamalı). Capacitor en yeni kararlı sürüm (8.6.3). Yeni bir mağaza koşulu çıkınca önce `yerli.json` iki depoda güncellenir, sonra bütün oyunlara uygulanır.
- **"Kardeş oyunlar" (29 Kas 2026):** oyuncuya dönük metinlerde öteki Alpaybora oyunları "kardeş oyun" diye anılır: vitrin başlığı "Kardeş oyunları oyna, inci kazan", Keşfet alt yazısı "Kardeş oyunlarımızı kur, inci kazan." (EN: sister games).
- **Kardeş oyun bilgisi (29 Kas 2026):** oyuncuyu sıkmadan ara sıra kardeş oyun tanıtılır. Maç bitince kısa bir bildirim (en erken 2. maçta, sonra en çok 3 günde bir; okunmadan geçilirse 7 günde bire iner, okununca yeniden 3 gün). "Oku" kısa bir bilgi kartı açar; kartı açıp okuyan günde bir kez +1 inci alır. Keşfet'teki oyun satırına dokunmak da aynı kartı açar. Kurulu kardeş oyun tanıtılmaz; başka bir ağ bildirimi çıkan maçta bilgi çıkmaz. Kod `kit/alpaybora-network.js` içindedir (bütün oyunlarda aynı dosya), oyun koduna dokunulmaz.
- **Bedava inci dengesi (29 Kas 2026):** oyuncu bir yerde rezervini tüketmeli, satın almaya ya da öteki oyunlarımıza yönelmeli. Bedava incinin ana yolu galibiyet değil, reklam ve Oyun Ağı. Ortak çekirdekte: günün yalnız ilk galibiyeti inci verir (`winInciGun: 1`, sonuç penceresinde sayaç açıkça yazar); Oyun Ağı kurulum ödülü oyun başına 40 inci (günlük +5 ve büyük görev +15 aynı); "İncin yetmiyor" penceresinde paketlerden önce Oyun Ağı kartı. Reklamla inci (ortak çekirdek, `adInci`): reklam başına 3, günde 3. Hedef: günde 10 maç oynayan oyuncu ≈17 inci/gün, 250'lik ürüne ≈15 gün. Biriken incilere dokunulmaz. Tintema'nın kendi kodunda da günde 1 (`TAVAN.winInci`).
- **Dönem vitrini** (29 Kas 2026): güncel olaylara yönelik tahta/pul/zar/avatar belli tarihler arasında satılır, sonra yerine yenisi gelir. Satın alınan dönem öğesi asla silinmez; gerçek bitiş tarihi yazılır, sahte geri sayım yok; esinlenilen markanın adı/logosu/karakteri kullanılmaz (`DONEM.md`).
- İleride tahtanın kenarları (çerçeve) reklam alanı olabilir (22 Kas 2026).
- **Çapraz ödül kapandı (6 Aralık 2026, Ters Tavla mağaza hazırlığı):** kullanıcı: "ters tavlayı apple kurallarından sorunsuz geçecek şekilde ve kardeş oyunlar tekniğine uygun hazırlayalım". App Store Review Guideline 3.2.2(vi), başka uygulama indirmek ya da benzer pazarlama eylemi karşılığında ödül vermeyi yasaklar. **Yerine:** Oyun Ağı kurulum ödülü (40), günlük "başka oyunumuzu aç" (+5), büyük görev (+15) ve kardeş oyun bilgisini okuma ödülü (+1) kapalı (`kit/alpaybora-network.js` `CAPRAZ_ODUL = false`). Kardeş oyunlar vitrini, Keşfet listesi, bilgi kartı, maç sonu hatırlatması ve oyunlar arası geçiş kalır; vitrin başlığı "Kardeş oyunlarımız", Keşfet alt yazısı "Kardeş oyunlarımızı keşfet". "İncin yetmiyor" penceresinde kardeş oyun kartı çıkmaz. Bedava incinin yolları: günün ilk galibiyeti, reklam (reklam varken), günlük hediye, sezon yolu, görevler.
- **Üyelik yalnız çalışan faydayı yazar (6 Aralık 2026):** Kulüp üyeliği açıklaması ve VIP Salon faydaları, sohbet ve sesli görüşmeyi yalnız sunucu bağlıyken (`GAMECFG.SERVER`), "reklamsız oyun"u yalnız oyunda reklam varken yazar (App Store 2.3.1). Sunucu yokken arkadaş listesinde Sohbet ve Ara düğmeleri görünmez; oyuncuya "prototip" sözü gösterilmez.
- **Abonelik bilgisi ve yasal bağlantılar (6 Aralık 2026):** üyelik satın alınan her yerde (Çarşı > Mağaza, VIP Salon) otomatik yenileme ve iptal bilgisi ile Gizlilik politikası ve Kullanım koşulları bağlantıları; Profil'de de bu iki bağlantı (App Store 3.1.2 ve 5.1.1(i)). Adresler `GAMECFG.YASAL = { gizlilik, kosullar }`; koşul adresi boşsa Apple'ın standart kullanıcı sözleşmesi (EULA), gizlilik adresi boşsa bağlantı görünmez ve oyun yayına çıkamaz.
- **Kardeş oyun ödülü (6 Aralık 2026):** kullanıcının "hedef oyunda geçerli maç ya da görev bitince ödül" maddesi Apple 3.2.2(vi) yüzünden şöyle değişti (kullanıcı onayı: "evet"): ödül başka uygulamaya bağlanmaz; her oyunun kendi ilk maç ve görev ödülleri bütün yeni oyunculara verilir; inci ortak (sunucu gelince), akçe ve seviye oyuna özel.
- **Ayrılmış oyuncu adları (6 Aralık 2026):** Alpaybora, Neslihan, Boransemi, Kağan, Gökhan, Leyle yalnız kullanıcının izin verdiği oyunculara açılır; aynı adı ikinci hesap alamaz (sunucuda denetlenir).
- **Ayrılmış adlar, genişletildi (15 Aralık 2026):** "tüm oyunlarda ve daima alpaybora adını, neslihan, boran semi, süleyman isimlerini kapat. bunlar bize ait." Süleyman eklendi. Ad içinde geçmesi yeter; büyük-küçük harf, Türkçe harf, boşluk, nokta, rakamla yazma (A1paybora, N3slihan) ve harf yineleme aynı sayılır. Bütün ad alanlarında (Profil, yeni oyun, iki kişilik oyun, çevrimiçi takma ad) cihazda, ayrıca sunucuda denetlenir (`kit/shell.js` `Kit.adAyrik`, `sunucu/adlar.js`). Sunucunun izin verdiği sahip cihazı (`AD_IZINLERI`) kendi adını kullanabilir.
- **Maç sohbeti (15 Aralık 2026):** üç aylık kademe (Bronz ₺29,99, Gümüş ₺59,99, Altın ₺99,99); yalnız Kulüp üyesine satılır ve Kulüp sürerken geçerlidir. Tanımadığın rakip yalnız rastgele eşleşmeyle gelir; arkadaş listesinden davet edilebilir. Rastgele maçta yazışma ve ses iki tarafın kabulüyle açılır.
- **Ayrılma cezası (15 Aralık 2026):** çevrimiçi maçtan çekilen ya da kopup dönmeyen ve rakibinin isteğini (rövanş, yazışma, ses, maç daveti) yanıtlamadan ayrılan oyuncu ligine göre akçe kaybeder: Basit 25, Orta 100, Zor 300, Usta 1000. Yapay zekâya karşı maçlarda yok.
- **Anlık notlar (15 Aralık 2026):** oyunda bir anlık, oyunu bölmeyen bilgilendirme. Uydurma kişi ve olay gösterilmez ("yeni üyemiz Selin Hanım" gibi sahte bildirim yapılmaz): bilgi notları ve sunucudaki gerçek olaylar (oyuncunun kendi takma adıyla; "Adım duyurularda görünmez" seçilebilir). Kadın-erkek oranı gerçek oyunculara göre çıkar, ayarlanmaz.
- **Künye (6 Aralık 2026):** geliştirici künyesi her yerde Alpaybora.
- **Satın alma ve oyuncu sohbeti (12 Aralık 2026, çekirdek 17):** kullanıcı: "ödeme yapıp oyuniçi satın almaya mesajlaşma uygulamasınıda kuralım. google play ve app store için uyumlu hale getirelim." Ürün makbuz sunucuda doğrulanınca verilir; sunucu yokken eski yol sürer. Oyuncu sohbeti yalnız sunucu bağlıyken açılır, 13 yaşından küçüğe kapalıdır (doğum yılı sorulur, cihazda kalır), iletişim bilgisi paylaşılamaz, şikayet ve engelleme her iletide vardır (Apple 1.2, Google kullanıcı içeriği kuralı). Çevrimiçi maç ayrı anahtardır (`MAC`), sohbetle birlikte açılmaz. Konsoldaki ürünler, anahtarlar, sunucunun yeri ve mağaza formları kullanıcının işidir.
- **Reklam kuşağı kalır (12 Aralık 2026):** kullanıcı: "reklam barı kalsın. reklamsız olmaz." İlk sürüm reklamsız değildir. "Reklamsız oyun" (`reklamsiz`, tek seferlik) satın alınabilir ürün olarak kalır; çarşıda yalnız reklam gerçekten çalışıyorken görünür.

