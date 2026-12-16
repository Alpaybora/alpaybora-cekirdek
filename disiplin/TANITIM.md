# Tanıtım kimliği: ekran görüntüleri, ad kartı, mağaza yazıları

Yöntem belgesi. Claude Code için aynı yöntem beceri olarak da durur: `.claude/skills/oyun-tanitim-kimligi/SKILL.md`.

Kullanıcı kararı (12 Aralık 2026): her oyunun ekran görüntüleri, giriş animasyonu ve tanıtım yazıları ötekilerden farklı olur, birbirine benzemez. Oyun zekâ, strateji, yönetim ve liderlik oyunu bağlamında anlatılır. Görseller, yazılar ve bütün çalışma oyuncuyu oyunu indirmeye ikna etmeyi amaçlar.

## Sabit kurallar

- Künye: geliştirici **Alpaybora**. Kullanıcı başka bir ad söylemedikçe oyunlarda ve belgelerde künye yalnız Alpaybora olur.
- İş bölümü: Claude kodu, metni, kuralları, sınamaları, tanıtım betiğini ve görsel istemlerini yapar. Görselleri (öne çıkan görsel, kahraman sanat, yeni tahta) ChatGPT çizer.
- Her oyun eğitimle başlar; tanıtımda eğitim ayrı bir kare olarak gösterilir.
- Ortak dosyalar `Alpaybora/alpaybora-cekirdek`'ten gelir, oyun deposunda elle değiştirilmez. Tanıtım işi yalnız oyuna özel dosyalara dokunur: `oyun/game/game.css`, `oyun/game/game.js` (ad kartı), `docs/MAGAZA.md`, `docs/tanitim-plani.md`, `magaza-gorselleri/`, `tools/tanitim-gorsel.py`.
- Bilişsel fayda iddiası yazılmaz ("zekânı geliştirir" gibi). Oyunun gerçekten yaptırdığı kararlar anlatılır. Oyunda açık olmayan özellik (ör. oyun tekrarı) yazılmaz.
- **Düşünce derinliği** (kullanıcı, 14 Aralık 2026: "sadece bir tavla oyunu gibi algılanmasını engelle; çok daha derin, felsefi, stratejik ve zekâ içeren yazılar yaz"): her oyuna kuralından doğan tek bir düşünce verilir (ör. belirsizlik karşısında karar, beklemek de bir hamledir, yıkmadan kazanmak, şans kapıyı açar sen seçersin, önce kur sonra vur, önün hedef arkan tehdit, kovalayan da kovalanır). Açıklama bu düşünceyle açılır, kuralı ancak ikinci paragrafta anlatır; strateji bölümü seçeneklerin bedelini söyler; bir "yönetim / liderlik" bölümü oyunun kararını hayattaki bir ikileme bağlar. Mağaza adı "X Tavlası" yerine düşünceyi taşır ("Siper: Sabır ve Zamanlama"); "tavla" anahtar sözcüklerde kalır. Tanıtım kareleri de aynı düşünceyi taşır. Bilişsel fayda iddiası yasağı sürer.
- Telifli ad, logo ve karakter yok. Çeviriler en son yapılır (TR + EN).

## Adımlar

1. **Karşılaştır.** Seri içindeki öteki oyunların ham ekran görüntülerini, giriş animasyonunun son karesini (ad kartı) ve mağaza yazılarını yan yana koy. Ortak kalan her şeyi yaz. Bütün oyunlarda aynı olan ekranlar (Çarşı, Yeni oyun, Profil) tanıtım setine girmez.
2. **Kimlik seç.** Oyuna tek kelimelik bir kimlik ver (ör. Hapis "Kuşatma", Ters Tavla "Ayna", Limuzin "Arka kabin", Viking "Saga", Trictrac "Salon", Jacquet "Kafile"). Oyunun kuralından doğan bir strateji açısı seç: kuşatma ve sabır, ters düşünme, risk ve soğukkanlılık, mürettebatı yönetmek, puan ekonomisi ve yatırım kararı, öncülük. Aynı açı iki oyunda kullanılmaz.
3. **Yazıları yeniden yaz (TR + EN).** Alt başlık ≤30, App Store tanıtım metni ≤170, Play kısa açıklama ≤80, anahtar sözcükler ≤100 karakter. Uzunlukları betikle say. Açıklama bir kancayla açılır, oyuna özel bölüm başlıkları taşır, "VE DAHASI / AND MORE" ile biter. Oyundaki adlar (lig, seviye) metinde oyundakiyle aynı yazılır. `npm run yayin` bunu denetleyebilir.
4. **Tanıtım görsellerini üret.** Ham kareler `magaza-gorselleri/` altında. Oyuna özel bir tema (zemin, çerçeve, başlık yazısı ve yeri, süs) yaz ve `tools/tanitim-gorsel.py` ile üret:
   - App Store: `magaza-gorselleri/tanitim/ios/{tr,en}_N.jpg`, 1290 × 2796
   - Google Play: `magaza-gorselleri/tanitim/play/{tr,en}_N.jpg`, 1080 × 1920. Play'de uzun kenar kısa kenarın iki katını geçemez, bu yüzden iPhone kareleri Play'e olduğu gibi yüklenmez.
   - 3-5 kare yeterlidir: açılış, oyunun imza anı (karar, hapis, ulak), oyun ortası, eğitim.
   - Pillow ipuçları: saydam şekilleri ayrı katmanda çizip `alpha_composite` et. Türkçe büyük harfte `upper()` i'yi I yapar; Türkçe kurallı bir `buyuk()` kullan. Marka adları olduğu gibi kalır (TRICTRAC).
   - Önizleme yapıp gözle bak; başlıkla görsel çakışmasın.
5. **Ad kartını ayrıştır.** Giriş sahnesinin sonundaki ad kartı (`#gbSplash.<oyun>`) her oyunda farklı olur: renk, yazı tipi yığını, yer (alt, üst, orta, sol alt), giriş hareketi (mühür, ayna yansıması, harf aralığı kapanması, aşağıdan yükselme, tüy kalemle yazılma, tabela inmesi). `game.css` sonuna "Kimlik kartı" bölümü olarak eklenir; sahnenin zamanlaması değişmez. Gömülü yazı tipi yalnız Figtree'dir; öteki yazı tipleri iOS'ta sistemde vardır, Android'de sistem yazısına düşer. Bu yüzden ayrımı renk, yer ve hareket taşımalıdır. Gerçek cihazda görülmediyse bunu açıkça söyle.
6. **ChatGPT istemlerini yaz.** `docs/tanitim-plani.md` içinde: kimlik, strateji açısı, tanıtım setinin yeri ve üretim komutu, ad kartının tarifi, Play öne çıkan görseli istemi (1024 × 500, saydamlıksız, sol üçte bir sade, yazı, logo, insan yüzü, el, marka, bayrak, din simgesi yok; "öteki Alpaybora oyunlarına benzemesin" cümlesi) ve yeni ekran görüntüleri için çekim planı (hangi tahta, pul, zar ve hangi an). Yeni çekimler oyunun kendi imza tahtasıyla yapılır, ötekilerle aynı varsayılan tahtayla değil.
7. **Belgeleri bağla.** `docs/MAGAZA.md`'deki ekran görüntüsü satırları tanıtım setini göstersin; ham kareler yalnız kaynak olsun. Oyunun `docs/<oyun>.md` "Durum" bölümüne bir satır ekle.
8. **Denetle ve gönder.** `npm run yayin` (varsa), `npm test`, betiğin derlendiğini doğrula. Gönderim iletisi `[skip ci]` taşır, sonunda Co-Authored-By satırı olur. Ana dala gönderilir; PR yalnız istenirse açılır.
9. **Kullanıcıya göster.** Her oyun için örnek kareleri yan yana tek görselde göster. Eksik olanı (ham görüntüsü olmayan oyun, cihazda görülmemiş ad kartı, iPad kareleri) açıkça söyle; olmayan bir şeyi varmış gibi gösterme.

## Sınırlar

- Ortamda tarayıcı yoksa yeni oyun içi ekran görüntüsü çekilemez ve giriş animasyonu görülerek sınanamaz. Bu durumda indirme engeli aşılmaya çalışılmaz; eksik rapora yazılır.
- Mağazaya yükleme, mağaza formları, fiyat ve yayın sahibin işidir; bu beceri yalnız malzemeyi hazırlar.

## Araçlar (çekirdekte)

`araclar/tanitim/` oyuna kurulmaz, yalnız betiği üretir; `kur.js` modülü değildir.

- `motor.py`: ortak çizim motoru (yazı tipleri, Türkçe kurallı `buyuk()`, degrade, ışık, gölge, köşe, ekran çerçevesi, kaydetme).
- `son.py`: ortak çalıştırıcı (`tr`/`en` × kareler, iOS 1290 × 2796 ve Play 1080 × 1920 çıktısı).
- `ornek-tema.py`: en küçük tema örneği. Bir tema `KARELER` listesini ve `ciz(W, H, kare, dil)` işlevini tanımlar. Gerçek temalar oyun depolarında, `tools/tanitim-gorsel.py` içindeki "TEMA (oyuna özel)" bölümündedir (Hapis, Ters Tavla, Viking Tavlası, Trictrac, Jacquet).
- `kur-tanitim.py`: motor + tema + çalıştırıcıyı birleştirip `<oyun>/tools/tanitim-gorsel.py` yazar.
  - Yeni oyun: `python3 araclar/tanitim/kur-tanitim.py ../<oyun> tema.py` (önce `ornek-tema.py`'yi kopyalayıp oyuna göre değiştir).
  - Motor güncellemesi: `python3 araclar/tanitim/kur-tanitim.py ../<oyun>` (tema bölümü olduğu gibi kalır).
  - Sonra oyunda: `python3 tools/tanitim-gorsel.py`.
- `tanitim-plani-sablon.md`: oyunun `docs/tanitim-plani.md` şablonu (kimlik, görseller, ad kartı, ChatGPT istemleri).
- `ad-karti-sablon.css`: `game.css` sonuna eklenecek "Kimlik kartı" bölümünün şablonu.

## Seride kullanılan kimlikler (aynısı tekrar seçilmez)

| Oyun | Kimlik | Strateji açısı | Ad kartı |
|---|---|---|---|
| Hapis | Kuşatma | sabır, rakibi kapana sokmak | mühür basılır |
| Ters Tavla | Ayna | ters düşünmek, zamanı yönetmek | gümüş, ayna yansıması |
| Limuzin | Arka kabin | risk, soğukkanlılık | üstte şampanya, harf aralığı kapanır |
| Viking Tavlası | Saga | liderlik, mürettebatı yönetmek | sol altta bronz, aşağıdan yükselir |
| Trictrac | Salon | puan ekonomisi, yatırım kararı | ortada italik, tüy kalemle yazılır |
| Jacquet | Kafile | öncülük, yolu açmak | emaye tabela iner |
| İzkapan | Miras | ortak kaynağı yönetmek, bıraktığın konumun bedeli | altta altın, iz çizgisi soldan sağa çizilir |

## Oynanış animasyonu (16 Aralık 2026)

Kullanıcı: "yayındaki oyunlar için oyun içi yani oynanış animasyonları lazım. hem reklamda hem oyun tanıtımında kullanacağız. bundan sonra oyunlar yayına girerken bu animasyonlar her biri için ayrı ayrı yaratılsın."

- Her oyun yayına girerken kendi animasyonunu alır; yayındaki oyunlara da yapılır. Claude istemi yazar (`docs/istemler/reklam-animasyonu.md`), ChatGPT videoyu üretir.
- İstem oyunun gerçek kuralına uyar (pul sayısı, başlangıç dizilişi, kırma var mı, çift kuralı, mars türleri) ve oyunun imza anını gösterir. İmza tahtası, renkler, açı ve metinler öteki oyunlarınkine benzemez (yukarıdaki kimlik kuralı).
- Biçim: 9:16 1080×1920 30 sn ana film, 15 sn kesim, 16:9 ve 1:1 yeniden çerçeve, TR + EN ekran metni. İnsan yüzü, el, logo, mağaza rozeti, kumar çağrıştıran görüntü yok; künye Alpaybora.
- Kullanım yeri: sosyal medya ve reklam ağları. **App Store önizleme videosu olarak kullanılmaz** (Apple önizlemede yalnız uygulamanın kendi ekran kaydını kabul eder); mağaza önizlemesi oyunun gerçek oynanışından kaydedilir.
- Video gelince denetlenir: kural doğruluğu, pul ve zar sayısı, Türkçe harfler, metnin önemli anı örtmemesi.
- Yazılan istemler: Gulbaha `gulbaha/docs/istemler/reklam-animasyonu.md`; öteki 14 tavla oyunu tek toplu istemde `varliklar/tavla/REKLAM-ANIMASYON-TOPLU-ISTEM.md` (16 Aralık 2026).
