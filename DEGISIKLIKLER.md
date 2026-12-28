# Değişiklikler

## 116 (28 Aralık 2026) · Mağaza hazırlığı betikleri, 27 masa oyunu Aşama 6'da
- Yeni: `araclar/magaza/` (`OKU.md`): biten masa oyununu mağaza hazırlığına taşıyan betikler ve tek görselden bütün simge boyutlarını kuran `simge.py`. Kullanıcı onayıyla ("yap").
- `oyunlar.json`, `disiplin/OYUNLAR.md`, `disiplin/DURUM.md`: 27 masa oyununun durumu mağaza hazırlığı; 22 oyuna yeni simge.
- Oyunlara giden dosya değişmedi; öteki oyunlara kurmak gerekmez.

## 115 (26 Aralık 2026) · Hak sahibi: Alpay Bora Altıntaş, geliştirici: Alpaybora
- Kullanıcı: "hak sahibi alpay bora altıntaş geliştirici alpaybora" (114'teki kararın yerine geçer). Oyun içi telif satırı (`kit/shell.js` ve bütün diller), `TELIF.md`, gizlilik sayfası ve belgeler yeniden "© 2026 Alpay Bora Altıntaş". Geliştirici künyesi Alpaybora olarak kalır.
- Masaüstü paketinin telif alanı da (`hazirla.js`, `Info.plist`) "© Alpay Bora Altıntaş"; yayıncı Alpaybora.
- `yayin-denetle.js`: `TELIF.md` içinde hak sahibinin Alpay Bora Altıntaş olduğu denetlenir.

## 114 (26 Aralık 2026) · Hak sahibi: Alpaybora
- Kullanıcı: "geliştirici ve hak sahibi alpaybora. tüm oyunlarda". Oyun içi telif satırı (`kit/shell.js` ve bütün diller), `TELIF.md`, gizlilik sayfası ve belgeler "© 2026 Alpaybora" oldu. Geliştirici künyesi zaten Alpaybora'ydı.
- `yayin-denetle.js`: `TELIF.md` içinde hak sahibinin Alpaybora olduğu denetlenir.
- Kişi adı yalnız Apple Developer ve AdMob hesabının sahibi olarak belgelerde kalır.

## 113 (26 Aralık 2026) · Kural Dışı kaydı güncellendi (hâlâ gizli)
- Oyun Ağı'ndaki Kural Dışı tanıtımı (TR/EN) yedi kanada ve 192 deneye göre yenilendi; kayıt yayına kadar gizli kalır, kardeş oyunlarda görünmez. Yayın günü: `alpaybora-network.js` satırında `gizli` kalkar, `yayin` ve `ios` dolar; `ag_yerel.py` GIZLI kümesinden çıkar; sonra bütün oyunlara kurulur.
- `oyunlar.json` ve `disiplin/OYUNLAR.md`: depo `Alpaybora/KuralDisi`, durum güncel. `yayin-sayfalari/surum/kuraldisi.json`: ilk sürüm notu yedi kanat.
- Görünür değişiklik yok; öteki oyunlara ayrıca kurmak gerekmez, bir sonraki kurulumda gelir.

## 112 (26 Aralık 2026) · Tek oyuna özel yüzeyler

- `tahta-yuzey`: muz yaprağı, batik, zellij, tsingy, gümüş ay, fırtına, mercan resifi, tutulma, porfir, mozaik, keçe, otağ, güz, kiraz, akik; 11 oyunda 15 tahta. Kalabalık desenlerin kontrastı taşlar seçilsin diye kısıldı, asılları `kaynak/` içinde.
- `tahta-yuzey.js`: açık alanın örtüsü sete göre değişebilir (`yuzey: { ad, acik }`).
- `izkapan-gorsel`: bordo çuha, zümrüt çuha, erguvan ipek dokusu.

## 111 (26 Aralık 2026) · Sekiz yüzey daha

- `tahta-yuzey`: abanoz, kızıl kaya, lapis, kehribar, dövme bakır, kutup ışığı, kırmızı lake, siyah lake; 14 oyunda 15 tahta. Lakelere cila ışığı ve altın tozu kodla verildi, asılları `kaynak/` içinde.
- `izkapan-gorsel`: VIP salonuna siyah lake.
- `tintema-gorsel`: lapis ve kehribar taş dokusu (420).

## 110 (26 Aralık 2026) · Oyunların tahtalarına gerçek malzeme

- Yeni modül `tahta-yuzey`: renkle çizilen tahtaya gerçek malzeme fotoğrafı (gece laciverdi taş, derin su, yeşim, kızıl kahve ağaç, şafak bulutları, kumtaşı, buz, yıldızlı gök, bal rengi ağaç, çayır, ceviz, beyaz mermer, arduvaz). 21 oyunda 60 tahta. Görsel tahtaya bir kez yayılır, döşenmez. Lig teması, kurallardaki küçük tahta ve mağaza karesi de aynı yüzeyi gösterir.
- `kur.js`: modül dosyasında `oyunlar` alanı. Görsel yalnız kullanan oyuna kopyalanır.
- `izkapan-gorsel`: dört tahta daha (Lacivert, Göl masası, Çınar gölgesi, Yıldızlı masa).

## 109 (26 Aralık 2026) · Tintema: yüzücü kristal portresi

- `tintema-gorsel`: `kp_rect02` (12:7 taş yüzü ve mağaza görseli).

## 108 (26 Aralık 2026) · İzkapan: beş gerçek tahta yüzeyi, Tintema: ceviz taş dokusu

- Yeni modül `izkapan-gorsel` (yalnız İzkapan): ceviz balıksırtı parke, gümüş izli arduvaz, laleli bordo kadife, çam dallı yeşil ahşap, altın baklavalı mermer. Asılları `kaynak/` içinde.
- `tintema-gorsel`: `cevizp` (kare taş dokusu, 420).

## 107 (26 Aralık 2026) · Yeni Kapadokya ve Boğaz manzaraları

- `zemin-canli`: `zemin_kapadokya` ve `zemin_bogaz` kullanıcının yeni görselleriyle değişti; balon, sis, fener ışığı, ay, şehir ve köprü ışıkları, yakamoz ve vapur yeni resme göre yerleştirildi. Balon görseli (`fx_balon`) de yenilendi.
- Görsellerin boyu 941×2038'e uzatıldı: uzun telefonda fener ve ay kenardan kesilmesin. Önceki görseller `varliklar/masa/zemin-canli/kaynak/onceki/` içinde.

## 106 (26 Aralık 2026) · Tintema: DJ kristal portresi, mermer ve sedef taş dokusu

- `tintema-gorsel`: `kp_rect01` (12:7 taş yüzü ve mağaza görseli), `mermer`, `sedef` (kare taş dokusu, 420). Yalnız Tintema'ya kurulur. Kristal dikdörtgenlerin eski, yarısı bulanık kopyaları geldikçe değişir.

## 105 (26 Aralık 2026) · Canlı manzarada okunur yazı, dar telefonda ezilmeyen düğmeler

- `masa-zemin`: görselli canlı manzara seçiliyken (`body.mnz`) durum yazısı ve orta yazı koyu cam üstünde durur, düğme ve kutuların zemini koyulaşır. Lale ve Ege gibi parlak manzaralarda yazı okunmuyordu.
- `kit/shell.js`: oyun `ipucu` ve `geri` düğmesine simge vermediyse çekirdek verir. Yazılı düğmeler dar telefonda Eğitim ve Fotoğraf sekmelerini eziyordu (Tilki ve Kazlar).
- `kit.css`, `ortak-duzen.css`: 430 pikselden dar ekranda düğme sırası bütün eni kullanır, yalnız yazılı düğmeler yazısı kadar yer tutar.

## 104 (26 Aralık 2026) · Eski telefonlar için hafif görünüm

Kullanıcı: "eski telefonlarda oynamak zor . onlar için ne yapaniliriz", "yap hepsini"

- `kit/core.js` `Kit.goruntu`: ayar "Görüntü: Otomatik / Yüksek / Hafif" (Yeni oyun > Diğer ayarlar ve Profil). Otomatikte 2 GB ve altı bellek, Android 8 / iOS 14 ve öncesi baştan hafiftir; öteki telefonlar ölçülür (açılışta 4,5 sn'den uzun donma ya da 8 sn boyunca saniyede 24 karenin altı). Geçince oyuncuya bir kez bildirilir.
- Hafifken 3B açılış yüklenmez; yerine aynı sahnenin karesi `game/acilis-kare.webp`, oyunun yazıları ve müziği gelir (4,2 sn, dokununca geçer). Kareyi `araclar/acilis-kare.py ../<oyun> [sn]` üretir; **yeni oyunda ve açılış değişince yeniden üretilir**. Dosya yoksa oyunun simgesi görünür.
- Bulanıklık, stil sayfasındaki gölge süzgeçleri ve canlı zemin katmanları kalkar; zarı klasik animasyon atar; gerçek 3B tahta katmanı (`sahne3b.js`) yerine CSS 3B kullanılır (oyunun `s3Durum` işlevi `Kit.goruntu.hafif()` sorar). Limuzin 3B oda yerine odanın resmini gösterir. Kural, rakip ve kayıt değişmez.
- Oyunun kendi sürekli 3B'si varsa: `Kit.goruntu.hafif()` doğruysa kurulmaz, `kithafif` olayında kapatılır.
- `kit.css`: boyu 700'den kısa, dar telefonda durum yazısı, sayaçlar ve düğmeler büyür.
- Tintema ve Zincirleme Makine (kit kullanmaz) aynı ölçüyü kendi dosyalarında taşır. Sınama: `araclar/test/hafif-test.js`.

## 103 (24 Aralık 2026) · Tavlada zarı varsayılan olarak 3B el atar

Kullanıcı: "tavlada el animasyonunu varsayılan açık yapıp güncelle"

- `tavla/gorunum.js`: "Zar atışı" ayarına hiç dokunmamış oyuncuda 3B el açıktır. "Klasik"i kendi seçmiş oyuncunun seçimi korunur. "Hareketi azalt"ta el görünmez. Ayar yeri aynı: Ayarlar > Zar atışı.

## 102 (24 Aralık 2026) · Açılış müziği tarayıcıda da duyulur

Kullanıcı: "bazı oyunların giriş introlarından ses gelmiyor. mesela hapis."

- Neden: tarayıcı, sayfaya dokunulmadan ses çalmaya izin vermez; ilk dokunuş ise açılışı kapatıyordu, müzik hiç duyulmuyordu (uygulamada sorun yok).
- `kit/core.js`: ses kilitliyse sahnenin altında "Ses için dokun" yazar; ilk dokunuş sahneyi kapatmaz, sesi açar ve müzik sahnenin o anından başlar, ikinci dokunuş geçer. 3B sahne kurulurken donan süre artık müzikten düşülmez (yavaş cihazda, ör. Limuzin, müzik hiç başlamıyordu). iOS'ta kesinti ("interrupted") sonrası ses de geri açılır.
- Tintema ve Zincirleme Makine kendi oynatıcılarında aynı davranışı alır. İzkapan, Tintema ve Zincirleme Makine'nin iOS projesine "playback" ses oturumu eklendi: iPhone'un sessiz düğmesi sesi susturmaz (öteki oyunlarda vardı).

## 101 (23 Aralık 2026) · Yeni yıl kutlaması

Kullanıcı: "Tüm oyunlara açılışında animasyondan sonra mutlu yıllar mesajı yayınla. Küçük bir güzel görselle kısa bir süre kalsın, kapat."

- `kit/yilbasi.js`: açılış sahnesi kapanınca çam çelengi içinde oyunun simgesi, kar ve "Mutlu Yıllar!" 3,2 saniye görünür; kendiliğinden kapanır, dokununca hemen gider. Her yıl 18 Aralık - 7 Ocak, yıl kendiliğinden hesaplanır. TR/EN. "Hareketi azalt"ta kar ve ışık durur.
- Kit kullanan oyunlarda `core.js` yükler (oyunda değişiklik gerekmez); Tintema ve Zincirleme Makine `yilbasi` modülüyle alır. Kural Dışı deposu açılınca aynı modülü ve sayfadaki betiği alacak.

## 100 (23 Aralık 2026) · Kural Dışı (yeni fizik bulmacası) ve Zincirleme Makine katalog metni
- Yeni oyun **Kural Dışı** (`kuraldisi`, `com.alpaybora.kuraldisi`): Zincirleme Makine'nin kardeşi, kendi kodu (Matter.js); seçili modüller ag, yayin, uyum, ortak-ses, glb3d. Oyun Ağı'nda yayına kadar gizli kayıt (TR/EN tanıtım, `d_kuraldisi`/`b_kuraldisi`), `ag_yerel.py` listeleri, `yayin-sayfalari/surum/kuraldisi.json`, `oyunlar.json` ve `OYUNLAR.md` satırları.
- Açılış müziği tarifi `kuraldisi` ("Ters Yerçekimi"): çift hicaz ve 142 bpm, ikisi de başka oyunda yok; synth arpejleri bir aşağı bir yukarı akar, taiko dönüşleri işaretler.
- Zincirleme Makine: katalog cümlesi ve sürüm notu 180 bölüme göre (öteki grupların eğitim bölümleri oyundan çıktı; yeni parça ilk çıktığı bölümde anlatılır). Durum: yayına verildi (23 Aralık 2026). Kayıt gizli olduğu için öteki oyunlarda oyuncu bir fark görmez.

## 99 (23 Aralık 2026) · Dönem hediyesi takılmadan verilebilir

- `config.js` → `HEDIYE_TAKMA: true`: dönem hediyesi oyuncuya verilir ama takılmaz; oyunun kendi ilk sahnesi kalır. Yalnız Limuzin kullanır (kullanıcı: ilk sahne hep yat). Öteki tavlalarda davranış değişmedi.

## 98 (23 Aralık 2026) · Bütün cihaz boyları ve eski sürümler

Kullanıcı: "oyunlarımızı ios ve androidde tüm cihazlara ve versiyonlara uygun hale getirelim ve çekirdeğe yazıp güncelleme gönderelim."

- **iOS 15'te görünmeyen tahta:** `var()` içeren bildirimde yeni birimin (cqw, dvh, color-mix) önündeki yedek satır işlemez; eski motor bildirimin tümünü geçersiz sayar. Tavlalarda tahta 0 genişlikte kalıyordu. `uyum-duzelt.js` artık cq birimini yalnız `calc(N * var(--cqw, 1vw))` olarak yazar (yeni motorda `kit/uyum.js` `--cqw:1cqw` koyar), dvh ve color-mix'i `@supports` kuralına taşır. `uyum-denetle.js` eski biçimi kırıcı sayar.
- **`araclar/cihaz-sina.py`:** oyunu 19 cihaz boyunda (iPhone SE'den iPad 13'e, katlanır telefon, bölünmüş ekran, yatay) açıp taşma, küçük tahta, ulaşılamayan düğme, çentik altı ve yazı-düğme çakışmasını ölçer; eski motorla da çalışır.
- **Katlanır telefon:** yan sütunlu düzenin eşiği 4/3 yerine 11/10; açık ve yatay katlanırda tahta büyüdü. Dar sütunda düğmeler alt satıra iner.
- **Küçük ekran:** 360 px ve altında alt düğmeler taşmaz; vitrindeki satın alma düğmeleri kartın dışında kalmaz.
- **Tavlada eğim:** ekran dönünce ya da katlanınca tahtanın 3B eğimi yeni boya göre yeniden hesaplanır; önceden eski boyda kalıp tahta taşabiliyordu.
- **Durum yazısı:** tavlada uzun cümle yukarı açılır, düğmeleri örtmez. Yan tutulan telefonda iki satırla sınırlıdır.
- `yerli-denetle.js`: yalnız uygulama derleyen iş akışları denetlenir (görsel ve önizleme iş akışları yanlış alarm veriyordu).

## 97 (23 Aralık 2026) · Düşen 3B çizici kendiliğinden geri gelir; İzkapan hep 3B

- `Kit.dus3B(ad, ac)`: telefonda uygulama arka plana atılınca kopan 3B çizimi yeniden kurar (artan aralık, en çok beş deneme). Önceden oyun o oturumda düz görünümde kalıyordu. `sahne3b.js` kullanan on dört tavla oyunu, Limuzin'in mekânları ve İzkapan bunu kullanır.
- İzkapan'dan (kullanıcı onayı): 2B seçeneği kalktı, oyun hep 3B; 2B yedekte piyonun tabanı yuvanın ortasında.
- `varliklar/masa/izkapan-basvuru/`: İzkapan'ın 3B dağ sahnesinin kaynağı (başvuru; oyunlara kurulmaz).

## 96 (23 Aralık 2026) · İzkapan'ın özgün kuralı Oyun Ağı'nda

- Oyun Ağı'ndaki İzkapan anlatımı (`b_izkapan`, TR ve EN) oyunun yeni, özgün kurallarına göre yazıldı.
- `OYUNLAR.md` ve `DURUM.md`: İzkapan artık Trike türevi değil; kural kökeni kararı kapandı.

## 95 (22 Aralık 2026) · Kardeş oyun görevleri bütün tavlalarda

- Oyun Ağı: on dört tavla oyununun kendi günlük görevleri görev havuzuna eklendi (`GOREV_OZEL`); metinler oyunların `ek.gorevler` listesiyle aynıdır. Gizli ya da yayında olmayan oyun yine görünmez.
- Zincirleme Makine'nin deposu kayda yazıldı (`Alpaybora/zincirlememakine`). `DURUM.md` ve `OYUNLAR.md` güncellendi.

## 94 (22 Aralık 2026) · Canlı masalar 27 masa oyununda, kardeş oyun görevleri, ALPGAMMON'da çevrimiçi özel zar, Bezik açılış müziği

- `masa-zemin`: `masa-yuzey.js` yüklüyse Çarşı > Arka zemin'e "Canlı masalar" rafı gelir (13 masa, 60 inci; "Masasız" bedava ve varsayılan). Masa, `#stage`'in arkasındaki `#masaYz` kutusudur; tahtanın kutusunu izler, oyunun çizimine dokunmaz. Kayıt `rec.zem`: `masa`, `own` içinde `masa:<id>`. `zemin-canli.js` yüklüyse beş manzara zemini görselli ve hareketli sahneyle çizilir. İki dosya yoksa davranış değişmez.
- 27 masa oyununa `masa-yuzey` ve `zemin-canli` eklendi; Bezik yalnız `zemin-canli` alır (kendi masa örtüleri var). İzkapan (kendi zemin sistemi) ve Zincirleme Makine bu işin dışında.
- Oyun Ağı: kardeş oyun görevleri (`ILK-GENEL-GUNCELLEME.md` madde 1). Fırsat alanındaki vitrin, kardeş oyunlarda o gün açık olan günlük görevleri ödülsüz satırlarla gösterir; görev ve ödülü o oyunun kendi günlük görevidir (`Kit.ek`). Gidiş ve dönüş oyunlar arası adresle (`gorev`, `bitti`); dönüş yalnız ✓ taşır. Sınama: `araclar/test/gorev-test.js`.
- Sunucu: oyuncunun maç öncesi seçimi (`{ t: 'secim', v }`, uyarlayıcıda `secim` ve `zarla`). ALPGAMMON artık çevrimiçi: zarı oyuncu lobide kurar (Kalfalık bütçesi 24), sunucu denetler, atışı sunucu çeker. Sınama: `sunucu/test/alpgammon.test.js`. Kit: `Kit.net.secimYolla`, `GAME.netSecim`, `GAME.netLobi`.
- Açılış müziği tarifi: `bezik` (nihavent, 164 bpm, 3/4, klavsen).

## 93 (22 Aralık 2026) · Canlı zeminler

- Yeni modül `zemin-canli`: Kapadokya, Boğaz, Karlı dağ, Lale ve Ege zeminleri görselli ve hareketli (balon, fener, yakamoz, vapur, kar, duman, kelebek, yaprak, güneş yolu, yelkenli, martı). Hareketin yeri görselin yüzdesiyle yazılır.

## 92 (22 Aralık 2026) · Kervan masası

- `masa-yuzey`: Kervan masası görselli; kervansarayın ışıkları titrer (`han`), kum savrulur (`kum`). Masa zeminlerinin hepsi tamam.

## 91 (22 Aralık 2026) · Ege masası

- `masa-yuzey`: Ege masası görselli; suda ışık oynar, kıyıya köpük vurur (`koy`, yalnız deniz maskesinin içinde), martılar geçer (`marti`).

## 90 (22 Aralık 2026) · Lale masası

- `masa-yuzey`: lale masası görselli; lale yaprakları savrulur (`lale`). Çim, çayır masasından ayrılsın diye zümrüt tona çekildi.

## 89 (22 Aralık 2026) · Karlı dağ masası

- `masa-yuzey`: karlı dağ masası görselli; kar yağar (`kar`), kulübenin penceresi titrer ve bacası tüter (`ocak`). Kulübe çerçevenin köşe süsünün altında kalmasın diye görselde içeri alındı, orta koyultuldu.

## 88 (22 Aralık 2026) · Boğaz masası

- `masa-yuzey`: Boğaz masası görselli; suda ışık titreşir (`yakamoz`), şehir hatları vapuru geçer (`vapur`). Yatay ekranda zemin görselinin üst ve alt süsü birlikte görünür (`.myn::after`).

## 87 (22 Aralık 2026) · Kapadokya masası

- `masa-yuzey`: Kapadokya masası görselli; vadide sis süzülür (`sis`), balonlar yükselir (`balon`).

## 86 (22 Aralık 2026) · Yıldızlı masa

- `masa-yuzey`: yıldızlı masa görselli; yıldızlar göz kırpar (`yildiz`), arada yıldız kayar (`kayan`).

## 85 (22 Aralık 2026) · Çayır masası

- `masa-yuzey`: çınar gölgesi masası görselli; yaprak gölgesi kıpırdar (`golge`, `fx_golge.webp`), çınar yaprağı düşer (`cinar`). Taşlar okunsun diye görselin ortası yumuşatılıp koyultuldu.

## 84 (22 Aralık 2026) · Koyu çini ve göl

- `masa-yuzey`: çini masası koyu temada koyu çini görselini alır; kenardaki çiçekler sırayla turkuaz parlar (`cicek`, `fxKoyu`).
- Göl masası görselli: dipte ışık ağı (`su`, `fx_su.webp`), yüzeyde halkalar (`halka`). Zemin artık çerçevenin içine sığar (`.myn`), kenar süsü çerçevenin altında kalmaz.

## 83 (22 Aralık 2026) · Deniz ve buz çerçeveleri

- `masa-yuzey`: `deniz` (mine dalga, inci, mercan); göl ve Ege masası. `buz` (gümüş, kristal, safir); karlı dağ masası. İkisinin köşeleri düz kenarın dışına taştığı için aradaki boşluk koyu lacivertle doldurulur.

## 82 (22 Aralık 2026) · Sedef ve bahçe çerçeveleri

- `masa-yuzey`: `sedef` (ceviz üstüne sedef kakma; yıldızlı, Kapadokya, Boğaz, kervan) ve `bahce` (oyma ahşap, mine lale ve çınar yaprağı; çınar gölgesi, lale). Yeni zemin görselleri gelene kadar bu masaların zeminini ve hareketini oyun çizer (`gorsel: ''`), çerçeve şimdiden takılır.

## 81 (22 Aralık 2026) · Çini çerçeve

- `masa-yuzey`: ikinci süslü çerçeve `cini` (İznik lale ve karanfil köşeler); çini masası açık ve koyu temada kullanır. Çerçevenin köşe boyu artık çerçeveye göre ayarlanır.

## 80 (22 Aralık 2026) · Süslü masa çerçeveleri: altın

- `masa-yuzey`: `cerceve` alanı. Çerçeve ayrı saydam görseldir ve dokuz parçaya bölünür: köşe süsleri her ekranda aynı kalır, kenardaki burgu tekrar ederek uzar. Taşların altında durur, üstünde ışık gezer. İlk çerçeve altın; yeşil çuha, bordo çuha ve erguvan kullanır.

## 79 (22 Aralık 2026) · Açık çini masası

- `masa-yuzey`: `cini` masası açık temada açık çini görselini alır, sırın üstünden parlama geçer. Koyu temada oyunun koyu rengi kalır, yalnız hareket çizilir; koyu çini görseli gelince `koyuda` alanına yazılır. Telefon temaya geçince masa kendiliğinden yenilenir.

## 78 (22 Aralık 2026) · Görselli ve hareketli masa yüzeyleri

- Kullanıcı: "bu artalanların bazılarını daha havalı yapamaz mıyız, kenarlarında desenler falan olan. hatta hareketlileri yapalım." Yeni modül `masa-yuzey` (`aileler/masa/yuzey`, `window.MasaYuzey`): masanın görseli ve üstünde oyunun çizdiği hareket.
- İlk üç masa: yeşil çuha (altın tozu, parıltı), bordo çuha (mum ışığı, parıltı), erguvan (süzülen yaprak, parıltı). "Hareketi azalt" ve canlı efekt ayarına uyar.
- Görseller `varliklar/masa/yuzey`: `img/` kurulur, `kaynak/` tam boydur. Süslü çerçeveler ayrı görsel olarak gelecek. Şimdilik yalnız Tintema'da; denendikten sonra öteki oyunlara.

## 77 (22 Aralık 2026) · Oyuna özel eşya görselleri çekirdekte

- Kullanıcı: "her oyuna özel eşyaların görsellerini üretip o oyunun reposuna güncelleme olarak atalım. çekirdekte depolayalım." Yer: `varliklar/oyuna-ozel/<oyun>/`, kural `varliklar/oyuna-ozel/OKU.md`.
- Modülde `yalniz: "<oyun>"`: modül yalnız o oyuna kurulur, başka oyunun ayarında görülürse kurulum durur.
- İlk içerik `tintema-gorsel`: Yılbaşı takımının altıgen (çam ağacı) ve dikdörtgen (kardan adam) taşı, oyun ve mağaza görselleri.

## 76 (21 Aralık 2026) · Kardeş oyunlar bütün oyunlarda güncel

- Kullanıcı: Gulbaha ve Ters Tavla App Store'da yayında; bütün oyunların kardeş oyunlarına eklensin. Katalogda ikisi zaten yayında kayıtlıydı; eski çekirdekle kurulmuş oyunlara ulaşmamıştı.
- `araclar/kur.js --yalniz-ag`: kurulu oyunda yalnız Oyun Ağı modülünü (katalog, ag_yerel.py, oynanabilir betikleri) kurar; genel sürüm ve öteki kilit kayıtları korunur, kilide `ag` sürümü yazılır, `index.html` içindeki katalog önbellek numarası artar. Yayına giren her yeni oyundan sonra: `node araclar/kur.js --hepsi <üst klasör> --yalniz-ag`.

## 75 (21 Aralık 2026) · Bezik ve gizli bilgili çevrimiçi maç

- Bezik, masa ailesinin ilk kart oyunu. Kimliği `bezik`, deposu Alpaybora/bezik, önerilen paket `com.alpaybora.bezik`, kural dosyası `game/logic.js` (oyunlar.json `kural`).
- Oyun Ağı kaydı (mağaza yayınına kadar gizli), Türkçe ve İngilizce mini bulmaca.
- Sunucu gizli bilgili oyunları taşır: uyarlayıcı her koltuğa ayrı görünüm verir (`gorunum`), zarsız adımı kendisi uygular (`oyna`, `legal`, `hamleler`). Bezik'te rakibin eli, deste sırası ve tohum istemciye gitmez. Sınama: `sunucu/test/bezik.test.js`.
- Kabuk: `GAME.netTam` olan oyunda sunucunun oyuncuya özel görünümü her adımda benimsenir; oyun `GAME.netMove(G, adım, benim mi, eski)` ile yalnız yazı ve ses üretir.
- `araclar/kural-esitle.js`, `oyunlar.json` içindeki `kural` yolunu izler. Ortak tavla sınamaları yalnız açık bilgili oyunlarda koşar (`TAVLA_IDLERI`).

## 74 (21 Aralık 2026) · 47 oynanabilir tanıtım için WebGL

- GLB köşelerini, malzemeleri ve dokuları yerel model paketine dönüştüren üretici, gömülü WebGL görünümü, iki kamera ve bağlam kaybında 2B görünüm.
- 31 oyun tahtası, 3 oyuna ait nesne, bir oyun dokusu ve 12 ortak pul sahnesi. Kaynak türleri `araclar/premium-sahneler.json` içinde. Özel modeller depoya eklenmez.
- `kur.js --premium` yalnız Oyun Ağı ve sonuç ekranı dosyalarını yeniler. Kurulum oyunun kendi tanıtımını dışarıda tutar. Çalışma anında platformun mağaza kaydı aranır.
- Türkçe ve İngilizce görevler, kamera, görünürlük, ağ seçimi, kurulum tekrarı ve 2B yedek görünüm için sınamalar.

## 73 (21 Aralık 2026) · Her oyun için ayrı oynanabilir tanıtım

- 17 tavla ve 30 masa oyunu için ayrı görev çiftleri ve sonuç metinleri. Türkçe ve İngilizce, iki başlangıç sırası. Uygun tahtalarda sarı piyon hedefe sürüklenebilir. Dokunarak seçim korunur.
- Oyun Ağı renk ve simgeyi sağlar. Üretici, tavla amblemlerini önizleme ve reklam dosyalarına gömer. Galeride oyun kimliğine göre bağlantı açılabilir.
- İsteğe bağlı `--taslak` bayrağı, mağaza hedefi olmayan oyunlara ayrı klasörde Google taslakları üretir. Görünürlük, mağaza ve platform kontrolleri değişmez. Taslaklar oyun içi tekliflere girmez.
- Otomatik sınamalar görevlerin farklılığını, tüm dil ve başlangıç sıralarını, sürükleme iptalini, sonuç metinlerini ve taslakları da denetler.

## 72 (21 Aralık 2026) · ZARVE 2121 açılış müziği

- `araclar/acilis-muzik-uret.py`: `zarve2121` tarifi ("Piramit"): lokriyen, 150 bpm, sentez arpej, taiko ve 3-2-1 çağrı motifi (üç vuruş, iki vuruş, tek uzun nota), 9 sn. Üretilen dosya oyunun `game/ses/acilis.mp3`'ünde. Kullanıcı onayıyla gönderildi ("github gönder").
- `disiplin/OYUNLAR.md`: ZARVE 2121'in durumu: ilk oynanabilir sürüm (klasik motor + piramit kuralı, rakip Mimar, altı ders, 3B açılış).

## 71 (21 Aralık 2026) · ZARVE 2121 kurulum denetimi

- Yerel Oyun Ağı kaydı Android ve iOS hazırlığında `zarve2121` kimliğini tanır. Mağazaya çıkmadan kardeş oyunlara önerilmez.
- ZARVE 2121 logo sınaması kurulum sonrası komutları da çalıştırır.

## 70 (21 Aralık 2026) · ZARVE 2121

- ZARVE 2121, tavla ailesinin 17. oyunu. Oyun kimliği `zarve2121`. Özel deposu Alpaybora/ZARVE2121.
- Kurulum bu oyuna özgü şeffaf PNG ve kabartmalı GLB amblemi yerleştirir. Diğer oyunların amblemleri değişmez.
- Oyun Ağı kaydı mağaza yayınına kadar gizli. Türkçe ve İngilizce iki mini bulmaca, piramidin tepesini ve eksik pulunu buldurur.

## 69 (21 Aralık 2026) · Tavlaya özel logolar

- 16 oyunun PNG ve kabartma GLB çiftleri `varliklar/tavla/katalog.json` içindeki logolar bölümünde oyun kimliğine bağlıdır. Her oyuna yalnız kendi çifti kurulur. Görünüm kodu kayıt anahtarına bakmaz.
- Açılışın kendi animasyonu ve geliştirici künyesi korunur. Üst şerit ve Yeni oyun başlığı logoyu gösterir. Başlıktaki 3D düğmesi modeli ilk istek üzerine yükler. Görüntüleyici açılamazsa şeffaf PNG görünür.
- Normal kurulum logoları içerir. Önceden kurulu tavlalarda yalnız bu beş dosyayı güncellemek için `node araclar/kur.js --hepsi .. --aile tavla --yalniz-logo` kullanılır. Bu işlem genel kilit sürümünü korur, görünümün önbellek numarasını artırır ve platform komutlarını çalıştırmaz.
- Logo sınaması, ad eşleşmelerini, dosyaların tekilliğini ve modelde gömülü dokunun özgün PNG ile aynı olduğunu denetler.

## 68 (21 Aralık 2026) · Ortak oynanabilir reklamlar

- Oyun Ağı modülü artık yerel oynatıcı ve senaryo kataloğu kurar. Kayıtlı 46 oyunda iki kısa konum, Türkçe ve İngilizce metinler, A/B sıralaması ve çevrimdışı galeri var. Aynı hamleyi kullanan oyunlar şablon paylaşır.
- Kit sonuç penceresi uygun maçlarda isteğe bağlı bir deneme sunar. Çapraz ödül yok. Hedef seçimi mağaza ve kurulum durumuna göre yapılır. Gulbaha ve Ters Tavla için iOS kimlikleri eklendi.
- `npm run oynanabilir -- <boş-dizin>` ile galeri, önizlemeler, Google ZIP ve Unity HTML dosyaları üretilir. Kayıt ve yayın koşulları için `disiplin/REKLAM.md` dosyasına bakın.
- `npm test` kurulum örneklerini, izinleri, gösterim sınırını, etkileşimleri, duraklatmayı, geri dönüşü ve iki reklam arayüzünü de sınar. Mağaza yayını ve kampanya kurulumu bu değişikliğin dışında kalır.

## 67 (20 Aralık 2026) · Yılbaşı takımı: görselli dönem öğeleri ve 7 günlük açılış hediyesi
Kullanıcı (19 Aralık 2026): "tüm tavlaların açılış hediye tavla takımı yılbaşı olsun" (7 günlük hediye paketi; takım yeni çizildi). Görseller 20 Aralık'ta geldi (ChatGPT; `Tum_GLB_ve_Gorseller` arşivi, `02_Yilbasi_Ayna_2026_12_19`).
- **Dönem motoru (`aileler/tavla/gorunum/dosyalar/donem.js`):** dönem öğeleri artık gerçek görselli olabilir: tahta `{ img, kucuk, geo? }` (katman `foto`, 250 inci; yerleşim `GBV.CGEO`), pul `{ img: [açık, koyu] }`, zar `{ img: 'game/img/zar/<ad>_' }`. Kodla çizilen dönem öğeleri değişmedi.
- **Dönem hediyesi (aynı dosya):** `hediye: { gun, oge: { tahta, pul, zar, zem }, mesaj, bitti }`. Dönem açıkken oyunu açan her oyuncuya öğeler bir kez, `gun` günlüğüne verilir ve takılır; önceki seçim saklanır. Süre bitince yalnız hediye olarak verilenler geri alınır, oyuncunun kendi malı kalır, önceki seçim geri gelir. Kayıt `p.rec.dnH`. Bildirim açılış bittikten sonra ortak bildirim şeridinde (oyun alanının dışında). Oyun kodu değişmez.
- **`game/vitrin.js`:** `GBV.CGEO` (ailenin ortak tahta yerleşimi, oyunların `game.js`'indeki CGEO ile aynı).
- **`game/donem.js`, `yilbasi2026`:** Yılbaşı tahtası, pulları, zarı (`dn_yilbasi2026_takim`) ve hediye tanımı. "Yılbaşı gecesi" zemininin görseli geldi (`game/img/zemin/dn_yilbasi2026_yilbasi.webp`; kırmızı kadife masa, açıklama buna göre yazıldı). "Karlı dağ evi" görseli gelmedi, kodla çizilen yedek sürüyor.
- **Görseller (13 dosya):** `game/img/tahta/yilbasi(.webp, _k.webp)`, `game/img/pul/yilbasi_light|dark.webp`, `game/img/zar/yilbasi_1..6.webp`, zemin. `araclar/yilbasi-hazirla.py` ham görselleri ailenin biçimine çevirir (pul 256 karede 225 çap ve gölge, zar 160 kare, saydam zemin).
- **Sınama:** `araclar/test/donem-test.js` 5. bölüm (görselli öğe, hediyenin verilmesi, 7 gün sonunda geri alınması, satın alınmış öğenin kalması, kapalı dönemde verilmemesi, görsellerin yerinde olması).
- Zemin kataloğu satırı (`Object.assign(ZEM, GV.ZEM || {})`) altı oyunda eksikti (ALPGAMMON, Şimşek, Siper, Kaf Yolu, Hollanda, Hornaskella): oyunların `game.js`'ine eklendi; dönem zeminleri artık on altı oyunda da çarşıda.

## 66 (20 Aralık 2026) · Kit kullanmayan oyunlar için seçili modüller: Zincirleme Makine ilk sürüm hazırlığı
Kullanıcı: "oyunu bitirelim ve ilk sürümünü çıkaralım. yayına hazırla. çekirdekten alınması gerekenleri al." Zincirleme Makine kendi kodlu bir fizik bulmacasıdır (Matter.js); Tintema gibi `kurulum: kendi`, çekirdekten yalnız seçili modülleri alır. Kullanıcı onayıyla gönderildi (20 Aralık 2026: "github gönder").
- **Yeni modül `uyum`** (`cekirdek/uyum`): `kit/uyum.js` ve `kit/eski-webview.html`. Kaynakları `cekirdek/kit/dosyalar` içinde kalır, modül yalnız onları gösterir (tek kaynak).
- **Yeni modül `ortak-ses`** (`cekirdek/ortak-ses`): standart ses setinden genel üç ses (`dugme`, `pul_koyma`, `oyun_kazanma`) `{kit}/ses/` altına. Kaynakları yine `kit/dosyalar/ses`.
- **`yayin-denetle.js`:** `GAMECFG.SESLI === false` yazan oyunda (sesli görüşmesi olmayan) mikrofon izni aranmaz; tersine, izin istenmediği denetlenir. Kit oyunlarında davranış aynı.
- **Oyun Ağı kataloğu** (`alpaybora-network.js`, `ag_yerel.py`): `zincirleme` (`com.alpaybora.zincirlememakine`, `gizli: true`); tr ve en tanıtım satırları. Yayına girince `gizli` kalkar ve kardeş oyunlara kurulur.
- **Açılış müziği:** `araclar/acilis-muzik-uret.py` içine "zincirleme" tarifi (Dor, 148 bpm, başka oyunda yok; saat tıkırtısı, marimba dişlileri, hızlanan tempo).
- **Sürüm haberi (Android):** `yayin-sayfalari/surum/zincirleme.json` (`GAMECFG.SURUM_ADRES` buradan ham GitHub adresiyle okur). Her Play sürümünde güncellenir.
- **`oyunlar.json` ve `disiplin/OYUNLAR.md`:** zincirleme satırı. Oyun ayrıca `masa-zemin` (arka zemin) modülünü kullanıyor. Çarşısı yok, bu yüzden zeminlerin hepsi ücretsiz; VIP zeminler gösterilmiyor. Seçici oyunun kendi penceresinde, modül değişmedi.
- Gizlilik ve destek sayfası: canlı sayfaya (claude.ai, sürüm 1797675900-49dd) "Bulmaca oyunları: Zincirleme Makine" satırı eklendi. Depodaki `yayin-sayfalari/gizlilik/index.html` canlı sayfanın gerisinde (19 Aralık oyun listesi yok); bir sonraki sayfa işinde canlıdan eşitlenmeli.
- Not: `yerli.json` Capacitor 8.6.3 diyor; Capacitor 9.2 artık kararlı ama iOS 16 ister (15.5 tabanını bozar). Zincirleme 8.7.1 ile kuruldu; 9'a geçiş ayrı karar.

## 65 (20 Aralık 2026) · ALPGAMMON tavla ailesine alındı (on altıncı tavla oyunu)
Kullanıcı ALPGAMMON v0.5.6 prototipini yükledi: "alpgammonu da tavlalara ekle ve son haline getir." Oyun `Alpaybora/alpgammon` deposunda, Siper'den türetildi: klasik motor + özel zar (bir çift, iki kombinasyon, üç boş yüz), Zar atölyesi, lig bütçesi, Miras tahtaları (yalnız o oyunda).
- Kayıt: `oyunlar.json`, `disiplin/OYUNLAR.md`, Oyun Ağı kataloğu (`alpaybora-network.js`, `gizli`; `ag_yerel.py`). Açılış müziği tarifi: `araclar/acilis-muzik-uret.py` ("alpgammon").
- Bilerek eklenmeyen: `sunucu/oyunlar.js` (sunucu zarı standart atıyor; özel zar için protokol gerekir, oyunda `MAC: false`) ve önizleme videosu seçicisi (`cekirdek/onizleme`; imza anı tanımı yazılmadı).
- Ders: kabuk açılışta arkadaki oyuna `G.bos = 1` yazar (`kit/shell.js`); oyun motoru bu adı kendi alanı için kullanmamalı (`disiplin/DERSLER.md`).
- Öteki on beş oyunun kurulu dosyalarından yalnız Oyun Ağı kataloğu değişir (yeni giriş gizli, oyuncu görmez).

## 64 (19 Aralık 2026) · Kural: bütün tavla oyunlarında pul ve zar sesleri Gulbaha'dakiyle aynı
Kullanıcı: "Tüm tavla oyunları gülbahanın giriş sesleri ile başlasın. ilk tavla oynandığındaki seslerle ... Tavlanın içindeki sesler, oyun sesleri." Sorulunca: pul ve zar sesleri; fark duyduğu için değil, kural olarak.
- Durum: on beş oyun zaten aynı sesi çalıyor (çekirdeğin kayıtlı sesleri `kit/ses/`, aynı çağrılar, aynı `Kit.sesOzel` kancası); oyun kodu değişmedi.
- Kural kalıcı olsun diye `yayin-denetle.js` tavla oyunlarında üç madde arar: pul ve zar ses dosyaları yerinde; `Kit.sesOzel` yalnız çarşıdan seçilen ses paketi için; oyun `Kit.SES_STD` ve `Kit.sfx`'i değiştirmiyor. Biri bozulursa yayın denetimi hata verir.
- Sınama: `araclar/test/yayin-test.js` (+7). Kural: `disiplin/KARARLAR.md`, `disiplin/YENI-OYUN-RECETESI.md`.

## 63 (19 Aralık 2026) · 62 geri alındı: açılış müziği her oyunda kendi müziği
62'de kullanıcının "Tüm tavla oyunları gülbahanın giriş sesleri ile başlasın. ilk tavla oynandığındaki seslerle" sözü açılış müziği diye anlaşılmış, on beş tavla oyununa Gulbaha'nın `acilis.mp3` dosyası konmuştu. Kullanıcı düzeltti: "Hayır, giriş müziği değil. Tavlanın içindeki sesler, oyun sesleri. Her birinin giriş müziği farklı."
- On dört oyunun kendi açılış müziği geri kondu; `araclar/acilis-muzik-uret.py`'deki tavla bağı ve `tavla-muzik-sina.py` kaldırıldı. "Her oyuna kendi açılış müziği" kuralı (17 Aralık) tavlalarda da geçerli.
- Oyun içi sesler: kodda on beş oyun zaten aynı sesleri kullanıyor (çekirdeğin 18 kayıtlı sesi `kit/ses/`, aynı dört anlatıcı, aynı taş sesi kancası); kullanıcının hangi sesi kastettiği soruldu (`disiplin/DURUM.md`).

## 61 (19 Aralık 2026) · Tahta ölçüleri tek kaynakta: pullar on beş tavla oyununda çerçeveye değer
Kullanıcı: "ayrı ölç ya da ölçmene gerek yok çünkü hepsi aynı kaynaktan alıyor. kaynağı değiştirip güncellemek sorunu çözer."
- Görselli tahtalar on beş oyunda aynı dosyalardır; Gulbaha'da ölçülen üst kenar (61 tahta) ve alt kenar (18 tahta) tabloları oyunun `game.js`'inden çıkıp ortak `game/vitrin.js`'e taşındı: `GBV.OLCU` (`ust`, `alt`, `kenarUst`, `kenarAlt`, `yigin`) ve `GBV.olcuUygula(SETS)`.
- On beş oyunun `game.js`'i tabloyu oradan okur (bir kez yamalandı: `GV.olcuUygula(SETS)` ve `slot()` kenar payı). Bundan sonra bir tahtanın ölçüsü yalnız burada düzeltilir, kurulumla bütün oyunlara gelir.
- On dört imza tahtası (Kuşatma, Ayna, Arka Kabin, Saga, Salon, Kafile, Porfir, Fırtına, Mevzi, Masal, Güverte, Delft, Ayaz, Fener) ortak ölçüye birebir çizilmiş; yakın çekimle ölçüldü, tabloya girmeleri gerekmedi.
- Hane ortası düzeltmesi de tek kaynakta (`GBV.OLCU.hane`: Lale Devri, Bizans, Viking, Masai). On iki oyunun `game.js`'inde duruyordu, Gulbaha, Hapis ve Jacquet'te yoktu (pul üçgenin ortasından 14 birime kadar kayıktı); artık on beşi de alır.
- Sınama: `araclar/test/olcu-test.js` (`npm test` içinde). Araçlar: `araclar/tahta-olcum/` (`imza-yakin.py`, `yakin-buyut.py` eklendi).

## 60 (19 Aralık 2026) · İmza tahtası yalnız kendi oyununda: Gül Bahçesi ortak modülden çıktı
Kullanıcı: "her tavla oyununun kendine ait tavlasını diğeriyle paylaşma."
- On üç imza tahtası zaten yalnız kendi oyunundaydı (çekirdek 37); Gulbaha'nın imza tahtası **Gül Bahçesi** ise ortak `tavla-varlik` modülünden on beş oyunun hepsine dosya olarak gidiyordu (öteki oyunlarda çarşıda görünmüyordu ama paketle taşınıyordu).
- `gulbahce.webp` ve `gulbahce_k.webp` ortak modülden çıkarıldı; kaynağı `varliklar/tavla/tahta-tasarim/gulbaha/`. Gulbaha'da oyunun kendi dosyasıdır (`game/img/tahta/`), öteki on dört oyundan kurulumla silinir (oyun başına 2 dosya az).
- Kural `disiplin/KARARLAR.md`'de: bir oyunun imza takımı (tahta, pul, zar, zemin) başka oyuna girmez.
- **512 dosya sınırı artık engel değil** (kullanıcı, 19 Aralık 2026: "web önizlemesine ihtiyacım yok 512'yi geçtikten sonra. her şeyi eski halinde gönder"). Görseller tek dosyada toplanmaz, olduğu gibi kalır. `yayin-denetle.js` sayıyı yalnız bilgi olarak yazar (512'yi geçince "web önizlemesi yok" der, hata ya da bekleyen saymaz); `tavla_sonra.py` aşımda kurulumu durdurmaz. Sınama: `yayin-test.js`.

## 59 (19 Aralık 2026) · `masa-zemin` 26 masa oyununun kaydına yazıldı
58'deki arka zemin modülü ve Çarşı sekmeleri masa oyunlarına yayıldı (her oyun kendi deposunda, sınamalar geçti). `oyunlar.json`: tintema, izkapan ve bizingo dışındaki 26 masa oyununun `moduller` listesine `masa-zemin` eklendi. Tintema'da zemin ve türlere ayrılmış Çarşı zaten var; İzkapan'ın kendi zemin sistemi var, yalnız sekmeleri aldı. Kod değişmedi. Gönderim kullanıcı onayıyla ("Gönder").

## 58 (19 Aralık 2026) · Arka zemin modülü (`masa-zemin`) ve Çarşı'da her eşya türüne ayrı sekme
İlk kaynak Bizingo (commit 53b9483, 7d9c1e3); öneriler `masa-oyunlari/cekirdek-yamalar/carsi-sekmeler.md`. Gönderim kullanıcı onayıyla ("Gönder"). Öteki masa oyunlarına yayma ayrı iş.
- **Yeni modül `masa-zemin`** (`aileler/masa/zemin/`): `game/masa-zemin.js` (window.MasaZemin; 21 seçenek: Açık ekran ve Gece mavisi bedava, 10 desenli zemin 40 inci, 6 canlı manzara 60 inci, 3 Kulüp zemini yalnız VIP) ve 9 zemin görseli. Görseller `varliklar/masa/tintema-basvuru/img/zemin/` klasöründen kurulur (kopya yok). Kayıt, ödeme, VIP ve görsel yolu `MasaZemin.kur({...})` ile oyundan gelir. `oyunlar.json`: bizingo.
- **`kit/shell.js` Çarşı sözleşmesi** (vermeyen oyun eskisi gibi): `GAME.shopSerit` sekmeleri her ekranda yana kayan tek şerit yapar (`kit.css .ctabs.serit`, 44 px); seçili sekme şerit taşınca ortaya kaydırılır. `GAME.shopTumTahta === false` "Bütün tahtalar" rafını çizmez. Oyunun `shopCat` boş döndüğü `ifade` sekmesine `Kit.ek.raf()`, `zemin` sekmesine (MasaZemin varsa) `MasaZemin.raf()` konur.
- **Koleksiyonum sekmeleri**: `GAME.sahipCats` (`[[kimlik, ad, çarşı sekmesi?]]` ya da işlev) + `GAME.sahipCat(kimlik)`; şerit ve seçim (`S.sahipCat`, `data-act="sahip-kat"`) çekirdekte. Boş `ifade` → `Kit.ek.sahipRaf()`, boş `zemin` → `MasaZemin.raf(true)`, yine boşsa "Çarşıda gör" düğmeli boş durum. `sahipCats` vermeyen oyunda `GAME.sahip()` eskisi gibi.
- **`kit/ek.js`**: `Kit.ek.sahipRaf()`; zarsız oyunda (`GAME.noDice`) Sohbet paketindeki 🎲 yerine ♟️.
- **`kit/lang/en.js`**: yeni metinlerin ve arka zemin adlarının İngilizcesi.

## 57 (19 Aralık 2026) · 3B tahta kalan 12 masa oyununda
56'daki `masa3b` altyapısı (üreteç, modül, beş stil) öteki on iki masa oyununa kuruldu; gönderim kullanıcı onayıyla (bu tahta işi için). Kod (üreteç, modül) değişmedi.
- **Tahtalar** (`varliklar/secim/glb/tahta/`, önizleme, tanım kopyası, yerler; `glb.json` satırları): buzizi, feneragi (kırpık sekizgen), gelgit (kapı yuvaları), ikiziz (iki renkli hücre), konane (oyuk yuvalar, oluk), mingmang6 ve mingmang8 (iki boy), yote-s, yote-m, yote-l (üç boy; raflar oluk), fanorona, adugo ve komikan (alan + üçgen in, inin yanlarında oyuk), tilkikaz (haç), surakarta (sekiz halka, oluk). Her biri beş stil, tek imza.
- **`araclar/masa3b/malzeme.json` imza**: konane'ye ve yote boylarına büyük oyuk yuva (SVG'deki çukurla aynı boy); `mingmang` → `mingmang6`/`mingmang8` kopyası; `yotee` → `yote-s/-m/-l`, `komikanadugo` → `komikan` (oyunların kimliğiyle aynı).
- **`oyunlar.json`**: 12 oyunun modüllerine `glb3d` ve `masa3b`.
- Oyunlarda: `tools/tahta3b.js` (tanım logic.js ve game.js'ten; npm test denetler), Çarşı > Tahtalar'da beş stil (imza bedava ve yeni oyuncunun varsayılanı, öteki dördü 30 inci), WebGL yoksa SVG tahtası. Mingmang, Yoté, Adugo ve Komikan'da Çarşı'nın kendi raflarına "3B tahtalar" rafı eklendi.
- Kurulduğu yerler: hasamishogi, alquerque (56) ve buzizi, feneragi, gelgit, ikiziz, konane, mingmang, yotee, fanorona, adugo, komikanadugo, tilkikaz, surakarta. Gerçek tarayıcıda (WebGL ile) çizim yine denenmedi.

## 56 (19 Aralık 2026) · Masa oyunlarına gerçek 3B tahta: üreteç, `masa3b` modülü, beş stil
Plan: `3B-ESYA-GRUPLARI.md` bölüm 2 ve 5 (sıra 1: tahta üreteci, kare ve kesişim türleri, A–E stilleri). Gönderim kullanıcı onayıyla.
- **Üreteç `araclar/masa3b/uret.py`** (Python + numpy + PIL): tanım JSON (birim: tahta eni 1; `tur` kare | kesisim, `hucreler`, `noktalar`, `cizgiler`, `yaylar`, `ozel`: işaret, oluk, kapı; `dis` ile haç, elmas kırpık, üçgen inli biçimler) + stil → tahta GLB (glTF 2.0 ikili, gömülü WebP renk/normal/ORM ve ışık dokusu, metal-pürüzlülük PBR, taban Y=0, dış kutu 0,0 merkezli), önizleme PNG, `yerler` (her nokta/hücrenin 3B konumu, yüz yüksekliği; GLB `extras.masa3b` içinde de). Çerçeve pahlı, oyun yüzü çukur; çizgiler, yuvalar, yaylar, oluklar doku olarak oyulur/kakılır; sırlı ve cam stillerde karolar gerçek geometri. `--katalog` GLB'leri `varliklar/secim/glb/tahta/`ye, satırları `glb.json`'a yazar.
- **Stiller** (`araclar/masa3b/malzeme.json`): A kakma ahşap, B oyma taş, C mine ve metal, D sırlı çini, E cam ve ışık. Dokular kodla üretilen dikişsiz desen (ahşap, mermer, fırça metal, sır, cam, taş, zellige); `araclar/masa3b/doku/<malzeme>.webp|png` konursa o kullanılır. 14 oyunun imza stili (bölüm 4) `imza` altında.
- **Modül `masa3b`** (`aileler/masa/masa3b`): `kit/masa3b.js` tahtayı three.js ile bir kez, üstten dik kamerayla çizer, saydam resim verir (oyun SVG'nin altına koyar; tıklama ve taşlar SVG'de kalır, sürekli WebGL yok); `tahtaYukle()` açılış sahneleri için. `kit/masa3b-set.js`: Çarşı > Tahtalar için beş set (imza bedava, öteki dördü inciyle) ve `Masa3B.resim/image`. WebGL yoksa, "hareketi azalt" ya da veri tasarrufu açıkken SVG tahtası kalır. Three.js glb3d modülünden.
- **Katalog**: `glb.tahta.<oyun>.<harf>` (glb.json); `esyalar: ["glb.tahta.<oyun>"]` beş stili kurar (`araclar/esya.js`).
- **Ortak adımlar betiği** `araclar/masa3b/oyuna-kur.js ../<oyun> [--uret]`: ayara modüller ve eşya, index.html'e `masa3b-set.js`, npm test'e tanım denetimi; `--uret` ile GLB üretimi ve kurulum.
- **Deneme kurulumu**: Hasami Shogi (kare 9×9, oluklar, yıldız noktaları; imza "Usta kaya ağacı") ve Alquerque (kesişim 5×5; imza "Endülüs mermeri"); `oyunlar.json` modülleri.
- **Sınama**: `araclar/test/masa3b-test.js` (npm test'e eklendi): beş örnek biçim üretilir (numpy/PIL yoksa bu adım atlanır, kayıtlı tahtalar yine sınanır), her GLB yeniden okunur (başlık, parça uzunlukları, accessor min/max, indis sınırı, birim normal, UV, merkez, WebP), three.js GLTFLoader ile Node'da ayrıştırılır, yerler tanımla karşılaştırılır, kurulum ve kilit, Çarşı verisi. `glb-test.js` tahtaları ayrı sayar.
- Gerçek tarayıcıda (WebGL ile) çizim denenmedi: bu ortamda tarayıcı yok. Işık, ilk çizimden sonra önizlemenin parlaklığına göre bir kez ayarlanır.
- Kurulduğu yerler: hasamishogi, alquerque. Kalan 12 oyun için rehber: `masa-oyunlari/3B-TAHTA-KURULUM.md` (proje klasörü).

## 55 (19 Aralık 2026) · Çevrimiçi maç on beş tavla oyununda; Ters Tavla yayında
Kullanıcı: "kod yalnız Gulbaha'da hazır... diğerleri de hazır edilsin. ters tavla app store da yayında." Deneme kapıları için: "tamamlandı. sorun yok."
- **Sunucu (`sunucu/`)**: öteki on dört tavla oyunu maç kaydına girdi (`oyunlar.js`: hapis, terstavla, limuzin, brade, trictrac, jacquet, tabula, kovalama, ikibir, rustavlasi, hypergammon, nackgammon, hollanda, uzunnardi). Ortak uyarlayıcı `tavla()`: Orta lig kuralları, jokersiz, hedef oyunun Orta ligdeki ilk seviyesinin puanı (en çok 5; Gulbaha 5). Kural dosyaları `kurallar/<id>.js` = oyunun `logic.js`'i (`araclar/kural-esitle.js` kopyalar, `--denetle` farkı söyler).
- **Zar (`mac.js` uygula)**: zarı artık her oyunda sunucu çeker ve kurala `Rules.cheat` ile verir (maçın gizli tohumundan türer); istemciye giden `m.z` kuralın kullandığı sayılardır. Böylece zar biçimi oyuna göre değişse de (Tabula'da üç zar, Trictrac, tur kendiliğinden kapansa da) tek yol çalışır. Yeni oyunun açılışında `m.z` (açılış zarı) yanında `m.r` (başlayan oyuncu) gider. Gulbaha'nın yayındaki istemcisi aynı iletilerle çalışır.
- **İstemci (14 oyunun `game.js`'i)**: `step` çevrimiçi maçta zar ve yeni oyun adımını sunucuya sorar; `GAME.netMove` sunucudan gelen zarı ve açılışı uygular (kural düzeyinde `oyunlar.js` `istemciUygula` ile aynı). `config.js`: maç sohbeti ürünleri (`sohbet_bronz/gumus/altin`), `MAC: false` (sunucu kurulunca açılır). `tools/urunler.js` ve `docs/urunler.csv`: üç maç sohbeti ürünü.
- **Sınama**: `sunucu/test/oyunlar.test.js` (60 madde): her oyunda kural dosyası oyundakiyle aynı mı, çevrimiçi kurulum, altı bütün maç (iki istemci kopyası her adımda sunucuyla birebir), süre aşımı ve kuralsız adım. Sunucu toplamı 116 sınama. `araclar/cevrimici-sina.py`: gerçek sunucu ve aynı oyunun iki tarayıcı sayfası; oyunların `game.js`'inde yalnız `DEV_TOOLS` açıkken kurulan `window.__adim` kancasıyla adım atar, her adımda tahtayı sunucununkiyle karşılaştırır.
- **Kayıt**: Ters Tavla `oyunlar.json` ve `OYUNLAR.md`'de "yayında (App Store)". Yayında iki oyun var: kardeş oyun görevleri başlayabilir (`ILK-GENEL-GUNCELLEME.md`); Oyun Ağı kataloğunda "yayında" işareti için iki oyunun App Store numarası gerekir.
- **Belgeler**: 14 oyunun `docs/yayin.md`'sinde deneme kapıları (Aşama 3-5) kapandı; `DURUM.md`.
- Çevrimiçi maç gerçek cihazda ve barındırılan sunucuyla denenmedi; sunucu kurulana kadar bütün oyunlarda kapalıdır.
## Bekleyen (numara verilmedi) · Yoté kaydı yeni yapıya göre
Kullanıcının Masaüstü Oyunları listesindeki 7. iş: Yoté, Pretwa'nın yeni yapısıyla ayrı uygulama olarak baştan kuruldu (Alpaybora/Yotee).
- `oyunlar.json`: `yote` modülleri `ag, cekirdek, duzen, seramik, takim` (eski `masa-ek` çıktı, `takim` girdi); ayar dosyası `oyun.json` yerine `masalar.json`.
- `disiplin/OYUNLAR.md`: Yoté satırının durumu güncellendi.
- Kod değişmedi; SURUM artmaz. Oyun Ağı kaydı (`com.alpaybora.yote`, gizli) zaten vardı.

## 54 (19 Aralık 2026) · Temas ve Üçyol kaydı
Kullanıcı onayıyla ("Gönder"). İki özgün yeni masa oyunu: Temas (depo Alpaybora/Contack; kenarları güç yarıştıran üçgen karolar) ve Üçyol (depo Alpaybora/Trike; iz bırakan iki piyon, alan oyunu, İzkapan'dan ayrı).
- `oyunlar.json`, `disiplin/OYUNLAR.md`: 2 satır. Oyun Ağı: iki oyun katalogda, gizli; `d_`/`b_` metinleri tr ve en. `araclar/acilis-muzik-uret.py`: iki tarif.

## 53 (19 Aralık 2026) · Güncelleme bilgisi uygulama içinde
Kullanıcı (18 Aralık 2026): "yayındaki oyunlara yeni güncelleme geldiğinde kullanıcıya güncelleme bilgisini uygulama içinde hemen vermeliyiz. tüm yayındakiler için geçerli kuraldır." Karar: `disiplin/KARARLAR.md`.
- **`kit/ek.js` "Sürüm bilgisi"**: yalnız mağaza uygulamasında çalışır (sürüm `@capacitor/app` ile okunur; tarayıcıda hiçbir şey çıkmaz).
  - Yeni sürüm haberi: açılışta ve uygulamaya dönüşte (en çok 3 saatte bir) mağazadaki sürüm sorulur. iOS'ta App Store'un açık sorgusu (paket kimliğiyle; ayar gerekmez, sürüm notu ve mağaza adresi de oradan gelir). Android'de ya da ek kaynak olarak `GAMECFG.SURUM_ADRES` (https JSON: `{ "surum", "not": { "tr": [], "en": [] }, "adres" }`); Android'de bu adres girilmemişse yeni sürüm haberi çıkmaz, sürüm notu yine çalışır.
  - Sürüm notu: güncellemeden sonraki ilk açılışta oyunun `GAME.surumNotu()` listesi (`{ '1.0.8': [tx('…')] }`) gösterilir; ilk kurulumda çıkmaz, not yazılmamışsa hiçbir şey uydurulmaz.
  - Görünüm: tahtanın dışında anlık not (dokununca ayrıntı penceresi: sürümler, notlar, "Güncelle") ve "Yeni oyun" penceresinin başında bir satır (`kit/shell.js`). Kendiliğinden pencere açmaz, maçı durdurmaz; açılış sahnesinde ve eğitimde çıkmaz. Yeni sürüm haberi güncellenene kadar her açılışta bir kez yinelenir.
- **Yayın denetimi** (`yayin-denetle.js`): ilk sürümden (1.0.0) sonraki her sürüm için `game.js`'te o sürümün notu aranır; notsuz güncelleme durur.
- Metinler TR + EN (`kit/lang/en.js`), biçim `kit/ek.css`.
- Sınama: `araclar/test/surum-test.js` (27 madde; npm test'e eklendi), `yayin-test.js`'e üç madde. Gerçek cihazda ve gerçek App Store sorgusuyla denenmedi.
- Kurulduğu yer: Gulbaha. Öteki oyunlara genel güncellemede gider (1.0.0'da not aranmaz).

## 52 (19 Aralık 2026) · 18 masa oyununun kaydı
Kullanıcı onayıyla ("Gönder"). Hex, Alquerque, Fanorona, Ay Halkası, Buz İzi, Fener Ağı, İkiz İz, Gelgit, Yıldız Dokusu, Bizans Satrancı, Toguz Korgool, Tilki ve Kazlar, Hasami Shogi, Dört Mühür, Kōnane, Senet, Mū Tōrere ve Ur çekirdek 51 masa yapısına geçti.
- `oyunlar.json` ve `disiplin/OYUNLAR.md`: 18 yeni satır.
- Oyun Ağı (`cekirdek/ag/dosyalar/alpaybora-network.js`, `ag_yerel.py`): 18 oyun katalogda, hepsi gizli; `d_`/`b_` metinleri yalnız tr ve en. Kayıt girmeden `ag_yerel.py <id>` ve derlemedeki aynı adım düşüyordu.
- `araclar/acilis-muzik-uret.py`: 18 oyunun özgün açılış müziği tarifi.
- Trike kaydedilmedi: İzkapan zaten Trike'tan türetilmiş oyun.

## 51 · Oyunlara göre GLB dağıtımı

- Tavlada isteğe bağlı babur eki mevcut s3 paketine iki model ekler.
- İki boyutlu tahtalar seçilmiş iki modelin görünümünü tek WebGL bağlamında üretir.

## 50 · Seçilebilir GLB pul ve piyonlar

- Ortak katalog 117 pul ve 39 piyon içerir. Tek renk, çift ve türe göre seçim desteklenir.
- İsteğe bağlı `glb3d` modülü modelleri çevrimdışı yükler ve oyun ölçülerine uyarlar.
- Eski seçimler ve oyuna özel tahtalar korunur. Kurulum örnekleri [eşya rehberindedir](disiplin/ESYA.md).

## 49 · İzkapan için ortak altyapı ve uzak sürüm 46 ile birleşim
### Oyuna özgü GLB desteği
- Yerel eşya kataloğu gömülü dokulu GLB 2.0 modellerini kabul eder. İzkapan modelleri yalnız kendi projesinde bulunur.

### Seçimli eşya kataloğu ve günlük güncelleme
- Oyun ayarındaki esyalar ortak kataloğu süzer. Özel içerikler oyunda kalır. İsteğe bağlı otomatik modülü kilitli dosyaları sınar ve günceller. Ayrıntılar disiplin/ESYA.md içinde.

### ITMS-90725
- yerli.json üzerinden Xcode ve iOS SDK en az 27. kur.js standart .github/workflows/ios-ipa.yml dosyasına etkin araç ve arşiv kontrollerini kurar. Özel iş akışları için yerli-denetle.js ile ayrıca doğrulayın. Minimum cihaz sürümü değişmez.

## 46 (17 Aralık 2026) · Uyarı ve bildirimler tahtanın dışında
Kullanıcı: "tüm oyunlarda uyarılar ve bildirimlerin yazıları oyun alanı dışında bir yerde yazsın. oynamayı engelliyor." Yeni oyunlar için de kalıcı kural.
- **`Kit.yuva(öğe)`** (`ui.js`): bildirimi tahtaya (`#stage`) değmeyen boş yere koyar. Sıra: durum satırı, tahtanın üstü, altı, sağı, solu; hiçbiri sığmazsa en geniş boş alan, gerekirse yazı kırpılır ama tahtanın üstüne asla binmez. Döndürme ve boyut değişince yeniden yerleşir. Tahta yoksa, pencere açıkken ya da açılış sahnesinde eski yerinde (üstte) kalır.
- **`Kit.toast`** ve **anlık notlar** (`ek.js` `notGoster`) artık bu yuvayı kullanır. `Kit.toastKapat(yazı)`: yalnız o yazı görünüyorsa kapatır.
- **Tavla ailesi** (`gorunum.js`/`gorunum.css`): tahta üstündeki pas şeridi (`#gbPass`: "Kalan hamleleri rakip oynayacak" vb.) bildirime taşındı (`Kit.gorunum.uyariKur()`), tahtadaki "Sıra sende" hapı gizlendi (durum satırı zaten söylüyor), uzun durum yazısı yukarı, tahtaya doğru değil aşağı açılır.
- **Kural**: `disiplin/YENI-OYUN-RECETESI.md` 4. bölüm: yeni oyunlarda tahta üstüne yazı, şerit, balon yok; `Kit.toast` kullanılır.
- **Sınama**: `araclar/test/bildirim-yuva-test.js` (npm test'e eklendi; tarayıcısız): dikey, yatay, küçük ekranda uzun yazı, pencere/açılış/tahtasız durum, 3000 rastgele ekranda tahtaya hiç değmeme, döndürme, `toastKapat`, tavla pas şeridinin bildirime aktarılması.
- Oyunlara: çekirdek 46 kurulunca kendiliğinden. Trictrac'ta oyuna ait "DELİK!/MARS!" tahta yazısı ve zar adı bildirime/durum satırına, "Kal/Kalk" kartı tahtanın altına alındı (`oyun/game/game.js`, `game.css`).

## 45 (17 Aralık 2026) · Her oyuna kendi açılış müziği
Kullanıcı: "tüm oyunların girişindeki animasyonlarda onlara özgü müzikler olmalı. heyecanlı ve meydan okuyan müzikler". Yeni oyunlar için de kalıcı kural.
- **`araclar/acilis-muzik-uret.py`**: 24 oyunun açılış müziği tamamen kodla sentezlenir (numpy/scipy + ffmpeg; kayıt, örnek ya da dış hizmet yok, telifsiz). Her oyunun tarifi ayrı: dizi (nihavent, hicaz, frig, In, pelog, Tibet...), tempo, çalgılar (ud, koto, sitar, kora, balalayka, ney, zurna, bakır, gamelan...), ezgi ve sahneye uyan ortam (rüzgâr, dalga, gök gürültüsü, zincir, kar). Uzunluk açılışın `sure` değeri; son vuruş sahne kapanmadan hemen önce. Çıktı ~55-80 KB mp3 (64 kb/sn mono), telefon hoparlörü için orta bölgeye göre eşit ses düzeyi.
- **`Kit.acilisMuzigi`** (`core.js`): oyunun `game/ses/acilis.mp3`'ünü açılış sahnesi öğesi (id'si `...Splash`) sayfaya girince çalar; game.js'e dokunulmaz. Ses kapalıysa, "hareketi azalt" açıksa ya da sahne durağansa (`.sabit`) çalmaz; `.out`, sayfadan çıkış ya da arka plan olunca 0,5 sn'de kısılır. Geç yüklenirse sahneyle eş gitsin diye aradan başlar. Düzey 0,5: oyunların `girisSesi()` efektleri üstte kalır. Müziği olmayan oyunda sessizce geçer.
- **Yayın denetimi**: `game/ses/acilis.mp3` yoksa "BEKLİYOR" uyarısı.
- **Kural**: `disiplin/YENI-OYUN-RECETESI.md` 8. bölüm ve `oyun-tanitim-kimligi` becerisi: her yeni oyuna ötekilere benzemeyen açılış müziği.
- **Sınama**: `araclar/test/acilis-muzik-test.js` (npm test'e eklendi; tarayıcısız): yükleme yolu, düzey, kısma, ses kapalı, hareketi azalt, dosya yok, geç yükleme, yanlış öğe, durağan sahne.
- Oyunlara: her depoya yalnız `game/ses/acilis.mp3` (tavlalarda `oyun/game/ses/`). Tintema kendi kodunu kullandığı için müziği hazır ama bağlanmadı; İzkapan ve Surakarta'da 3B açılış henüz yok, müzik açılış gelince kendiliğinden çalar.

## 44 (17 Aralık 2026, kullanıcı onayıyla) · Dönem vitrinine masa zemini, Yılbaşı dönemi
Görev: tavla oyunlarına Yılbaşı dönem temasını (tahta arkası zemin) eklemek.
- **`kit/donem.js` masa zemini (`zem`)**: dönem verisinde `zem: { <anahtar>: { a, b, bg?, img?, fx?, fiyat } }` ve `mevcut.zem`. Öğe kimliği `dn_<dönem>_<anahtar>`, `tier: 'donem'` (lüks zemin paketine ve öneri havuzlarına girmez), açıkken ⏳ ve bitiş tarihi, bitince sahibinde kalır (öteki türlerle aynı kurallar). Görsel (`img`) kodla çizilen yedeğin üstüne serilir; görsel yoksa ya da yüklenemezse yedek görünür. Dönem rafında zemin önizlemesi.
- **Kar katmanı**: canlı zemin efektlerine `kar` (iki kat, kesintisiz döngü). CSS motorla gelir; oyunun `game.css`'ine dokunulmaz. "Hareketi azalt" ve canlı efekt ayarı oyunun kendi kuralıyla geçerli.
- **Oyunlarda tek satır**: `game.js`'te ZEM'den sonra `Object.assign(ZEM, GV.ZEM || {});` (oyuna ait dosya; bu sürümle birlikte 10 tavlaya eklenir).
- **Yılbaşı dönemi** (`game/donem.js`, `yilbasi2026`, yayında): 18 Aralık 2026 – 7 Ocak 2027; "Yılbaşı gecesi" (kar + parıltı) ve "Karlı dağ evi" (kar + mum), 80'er inci. Görseller gelince `python3 araclar/donem-zemin.py yilbasi2026 <klasör>` 1200 px WebP olarak `game/img/zemin/`e yazar.
- **ChatGPT istemi**: `varliklar/tavla/istemler/Yilbasi_Zemin_Istemleri.md` (iki zemin, tek mesaj).
- **Sınama**: `araclar/test/donem-test.js` (npm test'e eklendi; tarayıcısız): taslak, açık, biten (sahip / değil), başlamamış, mevcut.zem, raf, görsel katmanı ve yedek, kar CSS'i.

## Bekleyen (numara verilmedi) · Pretwa kaydı yeni yapıya göre
Kullanıcının Masaüstü Oyunları listesindeki 6. iş: Pretwa, Ming Mang'ın yeni yapısıyla ayrı uygulama olarak baştan kuruldu (Alpaybora/Pretwa). Kullanıcı yamayı onayladı ("Gönder", 16 Aralık 2026).
- `oyunlar.json`: `pretwa` modülleri `ag, cekirdek, duzen, seramik, takim` (eski `masa-ek` çıktı, `takim` girdi); ayar dosyası `oyun.json` yerine `masalar.json`.
- `disiplin/OYUNLAR.md`: Pretwa satırının durumu güncellendi.
- Kod değişmedi; SURUM artmaz. Oyun Ağı kaydı (`com.alpaybora.pretwa`, gizli) zaten vardı.

## Bekleyen (numara verilmedi) · Ming Mang kaydı yeni yapıya göre
Kullanıcının Masaüstü Oyunları listesindeki 5. iş: Ming Mang, Adugo ve Bizingo'nun yeni yapısıyla ayrı uygulama olarak baştan kuruldu (Alpaybora/MingMang). Kullanıcı yamayı onayladı ("Gönder", 16 Aralık 2026).
- `oyunlar.json`: `mingmang` modülleri `ag, cekirdek, duzen, seramik, takim` (eski `masa-ek` çıktı, `takim` girdi); ayar dosyası `oyun.json` yerine `masalar.json`.
- `disiplin/OYUNLAR.md`: Ming Mang satırının durumu güncellendi.
- Kod değişmedi; SURUM artmaz. Oyun Ağı kaydı (`com.alpaybora.mingmang`, gizli) zaten vardı.

## 43 (16 Aralık 2026) · Sunucu barındırmaya hazır, kısa ömürlü ses aktarıcısı, App Store önizleme kaydı
Kullanıcı: "ödeme yapıp oyun içi satın almaya mesajlaşma uygulamasını da kuralım. Google Play ve App Store için uyumlu hale getirelim." Satın alma doğrulaması, sohbet ve maç sohbeti 17-42'de kurulmuştu; bu sürüm eksik kalan yayın parçalarını ekler.
- **Barındırma dosyaları** (kullanıcı kararı 15 Aralık: Render, Railway ya da Fly; tek kopya, uyumaz, kalıcı disk): `sunucu/Dockerfile` (Node 22, `node` kullanıcısı, `/veri` diski, bağlam depo kökü), `sunucu/baslat.sh`, `.dockerignore` (imaja yalnız `oyunlar.json` ve `sunucu/`; anahtar dosyaları dışarıda), `render.yaml` (Blueprint: tek örnek, Frankfurt, 1 GB disk, otomatik yayın kapalı), `sunucu/fly.toml`, `railway.json`. Adımlar `sunucu/KURULUM.md` 5.
- **Gizliler içerik olarak:** `APPLE_KEY_P8` `.p8` içeriğini, `GOOGLE_HIZMET_HESABI` JSON'un kendisini, `APPLE_ROOT_CA` base64'ünü de alır (hazır barındırmada dosya koymak yerine gizli ortam değişkeni).
- **Kısa ömürlü TURN kimliği** (`sunucu/turn.js`, `ag.js` `ice` iletisi): Cloudflare Realtime TURN'den 6 saatlik kimlik; yalnız Kulüp üyesi ya da sohbet kademesi olan alır, oyuncu başına önbellek, oyuncu kimliği Cloudflare'a gitmez. İstemci (`kit/net.js` `Kit.net.iceAl()`, `kit/ek.js` arkadaş ve maç sesli görüşmesi) önce sunucuya sorar, 3 sn'de yanıt yoksa `config.js` `RTC.ice`'a döner. Uygulamaya kalıcı TURN parolası gömülmez.
- **Kullanım koşulları sayfası:** TR + EN taslağı yazıldı (lisans, abonelikler, sohbette sıfır hoşgörü kuralları, şikayetlere 24 saatte bakılır, 13 yaş sınırı). Metin sahibin onayını beklediği için bu depoya (herkese açık) girmedi; onaylanınca `yayin-sayfalari/kosullar/index.html` olarak eklenir ve oyunlarda `YASAL.kosullar` buna bağlanır.
- **App Store önizleme kaydı (Codex'ten alındı):** Codex 16 Aralık'ta Gulbaha ve Ters Tavla'ya çekirdeğe gönderilmemiş yerel bir "43" kurmuştu. O değişiklikler buraya alındı ki kurulum onları geri almasın: `kit/shell.js` `KitVitrin` kancası (önizleme kaydında açılış, ağ ve otomatik kayıt atlanır; dağıtım paketinde `KitVitrin` yoktur) ve yeni modül `onizleme` (`araclar/onizleme/`, `.github/workflows/onizleme.yml`; gerçek maçtan iPhone ve iPad önizlemesi). Oyun ayarında `ek: ["onizleme"]` ile kurulur; Gulbaha ve Ters Tavla'da açık. Dosyalar iki oyundakiyle birebir aynı.
- Sınama: sunucu `npm test` 56 (7 yeni: TURN isteği ve önbelleği, üye olmayana kimlik verilmemesi, gizlilerin içerik olarak okunması). İmaj yerelde Docker olmadan aynı dosya düzeninde çalıştırıldı, `/saglik` döndü.

## 42 (16 Aralık 2026) · Ticari hazırlık: ince ürün listesi, gizlilik sayfası
Kullanıcı: "tavla oyunları yayına hazır mı? eksik kalan bir şey var mı? ticari tarafta hazır mı?" → "yap".
- **`araclar/urunler-ilk.js`**: her oyunun `docs/urunler.csv` listesinden ilk yayında açılacak 13 ürünü `docs/urunler-ilk.csv`'ye yazar (tam sürüm, reklamsız, başlangıç paketi, Kulüp 1/6/12 ay, sezon bileti, kumbara, iki inci paketi, koleksiyon ve iki karışık paket). Oyun başına ~115 ürün yerine 13; öteki görünümler sonraki güncellemelerde. Kod değişmez: mağazada açılmamış ürün satıştan kalkar (`kit/native.js`). Maç sohbeti kademeleri sunucu kurulunca eklenir. `--hepsi ..` ile 15 oyuna yazıldı.
- **Gizlilik sayfası** güncellendi (claude.ai sayfası ve kopyası `yayin-sayfalari/gizlilik/index.html`, kendi alan adında barındırmak için): bütün oyunların adı, çevrimiçi maç, maç sohbeti abonelikleri ve karşılıklı kabul, anlık notlarda takma ad (ve kapatma), ayrılma cezası, ses aktarma sunucusu. Sayfa yalnız sahibine açık ve destek e-postası boş: ikisi de yayından önce sahipte.
## 41 (16 Aralık 2026) · Adugo Oyun Ağı'nda
Kullanıcı: "Oyun Ağı: Adugo listede yok. … bunları yapalım", ardından "durma onay isteme". Adugo, Komikan'dan ayrı uygulama olarak kendi deposunda (Alpaybora/adugo).
- **Oyun Ağı (`ag`)**: `adugo` katalogda (`com.alpaybora.adugo`, ikon ✶, renk #0f5a52), `gizli: true` (yayına yaklaşınca kalkar); TR + EN tanıtım satırları (`d_adugo`, `b_adugo`); `ag_yerel.py` listeleri.
- `oyunlar.json` ve `disiplin/OYUNLAR.md`: Adugo eklendi (aile masa, ayar `masalar.json`, kit kökte). Komikan kaydı değişmedi.
- Sınama: `npm test` temiz. Kurulduğu yer: Adugo. Öteki oyunlara genel güncellemede gider.

## 40 (15 Aralık 2026) · Yayın araçları masa oyunlarında
Kullanıcı: "izkapanı yayına hazır hale getir. çekirdeği kullan". Yayın denetimi ve reklam kurulumu yalnız tavla ailesinde vardı (`aileler/tavla/gorunum`); İzkapan ikinci aile olduğu için iki oyun kuralıyla çekirdeğe taşındı.
- **Yeni modül `yayin`** (`cekirdek/yayin/`): `tools/yayin-denetle.js` ve `tools/reklam-kur.js` artık burada durur (tek kaynak). Tavla ailesi aynı dosyaları kendi `gorunum` modülüyle almaya devam eder (modül aynı kaynağa bakar; tavla oyunlarında değişen bir şey yok). Masa oyunları `masalar.json` içinde `"yayin": true` ile ister.
- **`yayin-denetle.js`**: web klasörü artık sabit `oyun/` değil: oyunun ayarındaki `yollar.web` (masa oyununda ör. `"."`), mağaza sürümü ayrı bir derleme klasöründe hazırlanıyorsa `yayin.derleme` (İzkapan: `tools/www.py --yayin` → `www/`). Derleme klasörü yoksa ne yapılacağını söyler (`yayin.derlemeKomutu`). Oyuna özel ek (`tools/yayin-ek.js`) `WEB` ve `W()` da alır. `STORE` boşken çökmez.
- **`reklam-kur.js`**: `config.js` yolunu `yollar.web`'den alır; mağaza kimlikleri `STORE` boşsa `STORE_YAYIN`'dan okunur (masa oyunlarında geliştirme sürümü `STORE: null` taşır).
- Sınama: `yayin-test.js` üç yeni adım (masa düzeni: derleme klasörünü okuma, klasör yokken yönlendirme, kökteki config.js'e reklam yazma); `npm test` temiz.
- Kurulduğu yer: İzkapan.

## 39 (15 Aralık 2026) · Dört masa oyunu çekirdekte
Kullanıcı: "prototipi bekleyen 4 oyun eski çekirdekle kurulmuş. onları yenile ve izkapanı yayına hazır hale getir. çekirdeği kullan". Ming Mang, Pretwa, Yoté ve Surakarta claude.ai prototiplerinden (eski `kit/`, `masalar` deposu dışında) kendi depolarına, bu çekirdeğe taşındı.
- **Yeni modül · `aileler/masa/ek` (`masa-ek.js`, `window.MasaEk`)**: Komikan'da oyunun içinde duran ortak masa özelliklerinin aile katmanına çıkmış hâli (iki oyun kuralı). `MasaEk.bagla(GAME, { dersler, gorevler, tasStd })` oyunu sarar: `api: 2`, eğitim motoru (her oyun eğitimle başlar; ders, alıştırma, `olc` ölçümleri `ders_basla`, `ders_bitti`, `egitim_tamam`, `egitim_gecildi`), `MasaEk.hamle(G)` (eğitimde hamleyi denetler), altı takım el sırlı seramik taş (`seramik` görselleri, tek tek 60 inci ya da `tas_seramik` ₺49,99), mağaza sekmeleri (öne çıkan, tahtalar, taşlar, inci ve üyelik), Kulüp ve ek ürünler (`Kit.ek.urunler()`), günlük görevler (`Kit.ek`), seviye satırı (`MasaDuzen.seviye`), hediye ve profil satırları. Oyun yalnız `MasaEk.tas(p, r, sınıf) || eski çizim` ve insan hamlesinden sonra `if (MasaEk.hamle(G)) return;` yazar.
- **Oyun Ağı (`ag`)**: `mingmang`, `pretwa`, `yote`, `surakarta` katalogda, `gizli: true` (paket kimlikleri `com.alpaybora.<kimlik>`, kesinleşince açılır); TR + EN tanıtım satırları; `ag_yerel.py` listeleri.
- `oyunlar.json` ve `disiplin/OYUNLAR.md`: dört oyun eklendi (aile masa, ayar `oyun.json`, kit kökte).
- Sınamalar: her oyunda `npm test` (kural sınaması: 13 seviyede yasallık, geri alma, oyun sonu; ortak dosya denetimi), tarayıcıda eğitimin bütün dersleri (doğru ve yanlış hamle), mağazadan seramik taş alımı, dikey ve yatay ekran, `uyum-denetle`, `yerli-denetle`.

## 38 (15 Aralık 2026) · Çevrimiçi maç ve ücretli maç sohbeti
Kullanıcı: "multiplayer da konuşma ve mesajlaşma olsun. bu hizmet mağazada ücretli olsun"; kademeler "a düşük ücret c orta seviye ücret b yüksek ücretle"; barındırma "Render, Railway, Fly"; "ok .yap". İlk oyun Gulbaha.
- **Sunucu · `sunucu/mac.js`**: çevrimiçi maç artık sunucuda. Sunucu hakemdir: kuralı oyunun kendi `logic.js` dosyası işletir (`sunucu/kurallar/gulbaha.js`, uyarlayıcı `sunucu/oyunlar.js`). Zarı sunucu atar; istemciye giden durumda tohum `0`, zar sayıları `state.m.z` ile gelir. Hızlı eşleşme (puanlı, Elo), oda kodu (puansız), hamle süresi (dolunca tur rastgele yasal hamlelerle oynanır, üçüncüde kayıp), kopan oyuncuya 60 sn, çekilme, rövanş (koltuk değişir), tepki iletisi.
- **Maç sohbeti** (`mchat`, `mrtc`, `mreport`): Bronz (oda maçında yazı + ses), Gümüş (her maçta yazı, oda maçında ses), Altın (her maçta yazı + ses). Kademe mağaza makbuzundan yazılır (`dogrulama.js`, `V.katman`; Kulüp'ten ayrı). Süzgeç, hız sınırı, engel, şikayet (sunucunun gördüğü yazılar kanıt), yaptırım arkadaş sohbetiyle ortak (`ag.sikayetYaz`).
- **`kit/ek.js`**: maçta yüzer sohbet düğmesi ve penceresi (yazı, sesli görüşme, rakibin yazılarını gizle, şikayet et), kurallar ve 13 yaş sorusu, kademe satış penceresi. Üç abonelik ürünü (`sohbet_bronz` ₺29,99, `sohbet_gumus` ₺59,99, `sohbet_altin` ₺99,99, aylık) yalnız çevrimiçi maç açıkken satışa çıkar. `kit/ek.css` biçimleri.
- **Abonelik grupları**: `grup: 'sohbet'` ürünleri Kulüp'ten ayrı verilir ve düşürülür (`ek.js` grant/revoke, `native.js` syncSubs ve masaüstü eşlemesi).
- **`kit/net.js`**: `Kit.net.dinle(tür, fn)` ek dinleyici (oyunun `on` dinleyicisi değişmez); `katman` ve `kapali` hata metinleri.
- **`oyunlar.json` · `kayit`**: Gulbaha cihazda `gulbahar` kimliğiyle bağlanıyordu, sunucu tanımıyordu (doğrulama ve sohbet de etkileniyordu). Sunucu artık ikisini de tanır.
- Sınamalar: `sunucu/test/mac.test.js` (bütün bir maç, istemci kopyasının sunucuyla aynı kalması, süre, kopma, oda, rövanş, kademeler, engel, şikayet, ses buluşturması), kademe doğrulama sınaması. İki tarayıcıyla uçtan uca denendi: oda kodu, yazışma, sesli görüşme (sahte mikrofonla), 5 puanlık maç sonu.
- Belge: `sunucu/KURULUM.md` 9 (kademeler, mağaza grupları, TURN, tek kopya kuralı, beyanlar).
- **Ayrılmış adlar** (kullanıcı: "tüm oyunlarda ve daima alpaybora adını, neslihan, boran semi, süleyman isimlerini kapat"): `Kit.adAyrik`, `Kit.adGir` (shell.js) bütün ad alanlarında; `sunucu/adlar.js` aynı kural (içinde geçmesi, Türkçe harf, boşluk, rakamla yazma, harf yineleme). Süleyman eklendi. Sahip cihazı sunucu izniyle (`AD_IZINLERI`) kendi adını kullanır (`Kit.store 'ad-izni'`).
- **Maç sohbeti kuralları** (kullanıcı: "ses ve mesaj satın alabilmek için aylık klüp üyesi olman gerek. ayrıca yabancıyla oynama random olmalı. ancak arkadaş listesinde olanları seçebilmeli. random eşleşmede her iki tarafta sesli ve veya mesajlaşma isteğini kabul etmeli"): kademe Kulüp üyeliğiyle geçerli ve yalnız Kulüp üyesine satılır (`E.purchase` sarmalayıcı, sunucuda `uyeMi`); "Arkadaşını davet et" (Çevrimiçi penceresi, `davet`); rastgele maçta yazışma karşılıklı kabulle (`mistek`).
- **Ayrılma cezası** (kullanıcı: "oyundan çıkış, isteği yanıtlamadan ayrılış da akçe kaybedilsin", "oyuncunun ligine göre artsın"): `sunucu/mac.js` ceza kaydı ve `ceza`/`ceza-ok`; `ek.js` ligine göre keser (25/100/300/1000), çekil onayında, Çevrimiçi penceresinde ve istek satırlarında uyarır.
- **Anlık notlar** (`ek.js`, `ek.css`): rakip düşünürken 4 sn'lik, dokununca kapanan not. Kaynaklar: oyunun `GAME.notlar` listesi, genel notlar ve sunucudaki gerçek olaylar (`olay`: yeni oyuncu, hızlı eşleşme, rövanş; oda maçı duyurulmaz). Uydurma kişi gösterilmez. Yeni oyun > Diğer ayarlar: "Anlık notlar" ve "Adım duyurularda görünür/görünmez" (sunucuya `gorun`).

## 37 (15 Aralık 2026) · On üç imza tahtası
Kullanıcının ChatGPT'ye ürettirdiği 13 lüks tahta (`varliklar/tavla/tahta-tasarim/13/`: tepeden tasarım, vitrin, GLB). Kullanıcı: "her tavsiyeni uygula".
- **Tahta görselleri** (`ayna`, `arkakabin`, `saga`, `salon`, `kafile`, `porfir`, `firtina`, `mevzi`, `masal`, `guverte`, `delft`, `ayaz`, `fener`, + `_k`): her biri yalnız kendi oyununa, oyunun dosyası olarak girer (`game/img/tahta/`); bütün oyunlara dağıtılınca yayın 512 dosya sınırını aşıyordu (532). Oyuna hazır WebP'ler `varliklar/tavla/tahta-tasarim/13/oyun/`. Tepeden tasarımların hepsinde 24 hane, orta çubuk ve oluklar CGEO ile birebir. `katalog.json`: `<ad>3` takımları ve `tahta_<ad>` ürünleri; renk değişkenleri görselden örneklendi.
- **`tavla3b.js` · `tahtaGlb(url, genislik)`**: açılışlar için GLB tahtayı genişliğe ölçekler, keçeyi grubun y = 0'ına koyar; `yer(g, s)` CGEO'dan pul yeri verir.
- GLB'ler oyunlara oyunun kendi dosyası olarak (`game/glb/tahta_<oyun>.glb`) girer; çekirdekte yalnız kaynak olarak durur. Açılışı kendi tahtasının yapısına dayanan dört oyun (Limuzin: kitap gibi açılan tahta; Viking: tahta olan gemi; Ters Tavla: ayna yansıması; Marki: çerçeve delikleri) GLB'yi kullanmaz.
- **Zar, pul, masa** (`varliklar/tavla/tahta-tasarim/13/takim/`, 39 görsel): her takım kendi oyununa oyunun dosyası olarak girer (`game/img/zar/<ad>_1-6.webp`, `game/img/pul/<ad>_light|dark.webp`, `game/img/zemin/<ad>.webp`).
- **Kaldırıldı:** `game/img/zar/*_tumble.webp` (5 dosya): kodda hiçbir yerde kullanılmıyordu; yayın dosya sınırına yer açar.

## 36 (14 Aralık 2026) · Tavlada isteğe bağlı 3B el
- Diğer ayarlar altında Klasik (varsayılan) ve 3B el seçenekleri eklenir. Seçim cihazda saklanır.
- Parmaklar zarları kavrar, başparmak önce açılır ve her zar avuçtan kendi konumuyla ayrılır. Oyun sonucu ve tur süresi korunur. Three.js sahnesinde zarlar ikinci kez çizilmez.
- Hareketi azaltma tercihine uyulur. Türkçe ve İngilizce metinler ve kurulum sınaması eklendi. Görsel WebXR Input Profiles generic-hand modeli üzerine özel doku ve pozlarla Blender’da üretildi.

## 35 (14 Aralık 2026) · Kuşatma tahtası
- **`game/img/tahta/kusatma.webp`** (+ `_k`): Hapis'in imza tahtası (ChatGPT tasarımı, iki denemeden ikincisi; birincisinde haneler yarım hane kaymıştı). Görsel 1496 x 1051 geldi, 1,35 orana getirildi; haneler, orta çubuk ve oluklar CGEO'ya oturuyor (sağ alt çeyrekte uçlar birkaç piksel sağda). `katalog.json`: `kusatma3`, `tahta_kusatma`.
- `varliklar/tavla/tahta-tasarim/`: Gül Bahçesi'nin ikinci vitrin görseli.

## 34 (14 Aralık 2026) · Gül Bahçesi tahtası
Kullanıcı: "prompt ver. kod yok. tasarım istiyorum" → ChatGPT tasarım istemleriyle (`varliklar/tavla/3B-TAHTA-TASARIM-ISTEMLERI.md`) ilk tahta geldi.
- **`game/img/tahta/gulbahce.webp`** (+ `_k`): Gulbaha'nın imza tahtası. Ortak hane geometrisinde (CGEO) 24 hane, orta çubuk ve oluklar birebir; `katalog.json`'a `gulbahce3` ve `tahta_gulbahce` eklendi.
- Kodla üretilen GLB tahtalar (sürüm 33) kullanıcı tarafından beğenilmedi ("kötü"); `varliklar/tavla/tahtalar-3b/` yalnız kayıt olarak durur.

## 33 (14 Aralık 2026) · Gerçek 3B tahta modelleri (GLB)
Kullanıcı: "biz hep 3d tahta kullanıyoruz" → ChatGPT'ye kodla GLB ürettirildi (`varliklar/tavla/3B-TAHTA-GLB-CHATGPT.md`).
- **`tavla3b.js`**: `tavlaKur({ glb })` şartnameye göre yapılmış GLB tahtayı (48 x 35,55 cm, keçe y = 0) genişliğe ölçekler, keçeyi `TH`'ye oturtur; hane yerleri (`yer`) değişmeden tutar. `tavlaKur({ model: { tema } })` ve `modelTahta()` aynı tahtayı kodla kurar (GLB yoksa yedek). Görselli kutu eski yol olarak durur.
- **`varliklar/tavla/tahtalar-3b/`**: ChatGPT'nin ilk teslimi, 11 GLB (Gulbaha, Hapis, Ters Tavla, Limuzin, Viking, Marki, Peyk, Taht, Şimşek, Siper + genel `Tavla.glb`). On birinde 24 hanenin tabanı ve ucu şartnameyle bire bir. Eksik: Kaf Yolu, İki-Bir, Hollanda, Rus, Hornaskella (Paket 3).
- İlk kullanan: Peyk (`game/glb/tahta_jacquet.glb`).

## 32 (14 Aralık 2026) · 3B açılış yapı taşları (`kit/3b/tavla3b.js`)
Kullanıcı: "reklam ve tanıtım seviyesinde çekirdekteki 3d tahtaları zarları kullan. her oyunun ki farklı olsun."
- **`aileler/tavla/varlik/dosyalar/kit/3b/tavla3b.js`** (yeni): açılış ve tanıtım sahneleri için ortak parçalar. `tavlaKur({ tahta, pul, zar })` gerçek görselli tahtayı (game/img/tahta, ortak hane geometrisi CGEO) 3B kutuya giydirir, pul modellerini (game/glb paketleri) tahtaya göre ölçekleyip yatırır (modelin en ince ekseni yukarı), zar yüzlerini (game/img/zar) küpe giydirir; `yer(g, s, kat)` hane konumu, `zarAt` yuvarlanma, `ortamKur` yansıma ortamı (RoomEnvironment). Sahnenin kurgusu oyunun kendi `giris-<oyun>.js` dosyasında kalır.
- İlk kullanan: Peyk ("Kafile": Fas tahtası, İznik fildişi ve obsidyen-bakır seramik pullar, fildişi-altın zarlar).

## 31 (14 Aralık 2026) · Ağız bütün tavla oyunlarında
Kullanıcı: "kalanları tamamlayalım" → "Ağız seslerini yay". Limuzin'deki deneme ortak dosyaya taşındı.
- **`aileler/tavla/gorunum/dosyalar/agiz.js`** (yeni, `{kit}/agiz.js`): ağız tablosu (Yok, Kibar bedava; Arkadaş, Ev, Kahvehane, Sokak 40 inci), söz havuzu, anlatıcı olayı → ağız olayı eşlemesi, ağız başına hız ve ton. Sözler bütün tavla türlerine uyacak biçimde yazıldı ("toplayamadın" gibi toplamalı oyuna özgü sözler genelleştirildi). `window.AGIZ`.
- **`gorunum.css`**: ağız rafının baş harf biçimi (`.agzv`).
- Oyunların `game.js`'ine aynı kancalar kuruldu (çarşıda Sesler rafı, Dinle, tek maçlık hediye, maç başı hatırlatma, olayı yaşayan tarafın konuşması, maç sonu); `index.html` `kit/agiz.js`'i `game.js`'ten önce yükler. Kırması olmayan oyunlarda (Gulbaha, Hapis, Marki, Peyk) iki kişilik oyunda kırma ve oyun sonu sözü yoktur; yapay zekâya karşı maçta ağız bütün olaylarda konuşur.
- Çevrimiçi maçta ağzı odayı kuranın belirlemesi sunucu değişikliği ister (`G.agiz` sunucudan gelmeli); o zamana dek her oyuncu kendi seçtiği ağzı duyar.

## 30 (14 Aralık 2026) · Tanıtımda düşünce derinliği
Kullanıcı: "bunları tanıtım yazıları vs yazarken sadece bir tavla oyunu gibi algılanmasını engelle. çok daha derin felsefi stratejik ve zekilik içeren yazılar yaz."
- **`disiplin/TANITIM.md`** ve **`oyun-tanitim-kimligi`** becerisi: "Düşünce derinliği" kuralı eklendi (her oyuna kuralından doğan tek düşünce; açıklama düşünceyle açılır; mağaza adı düşünceyi taşır; bilişsel fayda iddiası yasağı sürer).
- Uygulandığı oyunlar: Şimşek, Siper, Kaf Yolu, İki-Bir, Hollanda Tavlası, Rus Tavlası, Hornaskella (mağaza metinleri TR + EN, tanıtım kareleri, öne çıkan görsel). Aynı oyunlara ChatGPT simgeleri yerleşti.

## 29 (14 Aralık 2026) · Yedi tavla oyunu çekirdekte
Kullanıcı (14 Aralık 2026): "Prototipler: Hornaskella, İki-Bir, Rus Tavlası, Şimşek, Siper, Hollanda Tavlası ve Kaf Yolu henüz prototip, onlarıda hazırla." Yedisi de oyun depolarında çekirdeğe taşındı ve mağaza ayarına getirildi.
- **`oyunlar.json`**: Siper (nackgammon), Kaf Yolu (uzunnardi), İki-Bir (ikibir), Hollanda Tavlası (hollanda), Rus Tavlası (rustavlasi), Hornaskella (kovalama) `kurulum: cekirdek`, `ayar: tavla-ortak.json`, durum "mağaza hazırlığı". Toplu işler artık bunları da seçer (`--aile tavla`).
- **`disiplin/OYUNLAR.md`**: yedi satır güncellendi (durum, paket kimliği, çekirdek düzeni).
- Oyun Ağı kataloğunda yedisi `gizli: true` kalır; yayın günü kaldırılır.

## 28 (14 Aralık 2026) · Yedi tavla oyunu yayın hazırlığına alındı
Kullanıcı: "Prototipler: Hornaskella, İki-Bir, Rus Tavlası, Şimşek, Siper, Hollanda Tavlası ve Kaf Yolu henüz prototip, onlarıda hazırla."
- **Oyun Ağı kataloğu** (`ag`): yedi oyun `gizli: true` satırıyla eklendi (hypergammon, nackgammon, uzunnardi, ikibir, hollanda, rustavlasi, kovalama; paketler `com.alpaybora.<id>`), tanıtım satırları TR + EN. `ag_yerel.py` aynı liste.
- **`oyunlar.json`**: Şimşek (hypergammon) `kurulum: cekirdek`, durum "mağaza hazırlığı" (Limuzin Tavla'nın klasik motorundan türetildi). Ötekiler sırayla taşınınca güncellenir.

## 27 (14 Aralık 2026) · Açılış duman sınaması
Kullanıcı: "kalan işleri tamamla ve tüm tavla oyunlarını yayına hazırlığını kontrol et." Denetimde Taht'ın hiç açılmadığı görüldü (13 Aralık ad işi: tanıtım turunun ilk kartı `window.GAME` kurulmadan `GAME.name` okuyordu). Node sınamaları, çeviri denetimi, yayın, uyum ve yerli denetimleri temizdi; hiçbiri sayfayı açmıyor. Oyun deposunda düzeltildi (Taht `d2a2f1f`).
- **`araclar/acilis-sina.py`** (yeni): oyunu yerel sunucuda gerçek tarayıcıda (Playwright, Chromium) dik ve yatık açar, açılış sahnesini geçer; sayfa hatası, konsol hatası ya da kurulmayan `window.GAME` varsa 1 ile çıkar. Ağ istekleri hata sayılmaz. Hatalı sürümde 6 hata buldu, düzeltilmiş sürümde temiz.
- **`disiplin/TOPLU.md`**: aile denetimine eklendi: `toplu.js komut "python3 ../alpaybora-cekirdek/araclar/acilis-sina.py ." --aile tavla`.
- Sonuç (14 Aralık 2026, tavla ailesi, Gulbaha dahil 8 oyun): hepsi temiz.

## 26 (14 Aralık 2026) · Ad aracında Türkçe büyük harf
Tavla ailesinin yayın denetiminde (`toplu.js ad --fark`) görüldü: oyunun içindeki büyük başlık (`GAME.name`) İngilizce kuralla büyütülüyordu; araç çalıştırılsaydı "VİKİNG TAVLASI" ve "LİMUZİN TAVLA" noktasız I ile yazılacaktı.
- **`araclar/toplu.js`**: başlık `toLocaleUpperCase('tr')` ile büyütülür.
- **`oyunlar.json`**: başlığı bugün Latin büyük harfle yazılan iki oyuna `oyunAdi` (Hapis "HAPIS", Marki "MARKI"); görünen ad değişmez.
- Sınama: `toplu-test.js` beklentisi Türkçe büyük harfe çekildi ("YENİ & AD"); `npm test` temiz; `toplu.js ad --aile tavla --fark` ile oyunların `game.js` başlıklarında değişiklik çıkmadığı görüldü.

## 25 (13 Aralık 2026) · Ödeme eklentisi: GitHub ana dalının sabit commit'i
24'ün ikinci bulut derlemesinde Windows yine düştü: crates.io'daki 0.10.0-rc.10 paketi, GitHub'daki aynı adlı sürümden eski (hâlâ `windows` 0.61, `Win32_UI_Shell` yok). Eklenti ana dalın `51f529c` commit'ine sabitlendi (git bağımlılığı, `Cargo.lock` yenilendi; kilitte tek `windows` sürümü kaldı). Köprü zaten bu commit'in kaynağına göre yazılmıştı. Sınama: kilitte tek `windows` sürümü olduğu denetlenir.

## 24 (13 Aralık 2026) · Windows derlemesi: ödeme eklentisi 0.10.0-rc.10
Gulbaha'nın ilk bulut derlemesinde Mac paketi çıktı, Windows düştü: tauri-plugin-iap 0.9.1 `windows` 0.61 kullanıyor ve `Win32_UI_Shell` özelliğini açmıyor. Tauri 2.13 ise `windows` 0.62 kullanıyor, pencere tutamacı türleri uyuşmuyor. Çözüm: eklenti `=0.10.0-rc.10`'a sabitlendi (`windows` 0.62, özellik açık, komutlar aynı; köprü bu sürümün kaynağına göre yazılmıştı); `Cargo.lock` yenilendi. Kararlı 0.10 çıkınca ona geçilir.

## 23 (13 Aralık 2026) · Mac ve Windows sürümü (masaüstü kabuğu)
Kullanıcı: "mac, windows, tablet vb tüm platformlara ve eski sürümlere uygun olmalı. benim 2019 mac'imde gulbaha app store'dan inmedi." İki seçenek değerlendirildi:
- App Store, iPad uygulamalarını yalnız Apple Silicon Mac'lere verir; 2019 Mac Intel işlemcilidir.
- Mac Catalyst engelli: Capacitor 8'in hazır kütüphanesinde Mac parçası yok.

Kullanıcı kararı: Mac ve Windows için tek masaüstü kabuğu (Tauri 2). Ayrıntı: `disiplin/PLATFORMLAR.md`.
- **Modül `cekirdek/masaustu`** (yeni):
  - Rust kabuğu `masaustu/src-tauri` (Tauri 2.13.1, opener, tauri-plugin-iap, `Cargo.lock` sabit)
  - `hazirla.js`: web kopyası, `tauri.conf.json` (Mac en az 13.0, evrensel ikili), MSIX bildirimi
  - `msix.ps1`, `BENIOKU.md`
  - `.github/workflows/masaustu.yml`: gizlisiz imzasız deneme DMG ve Windows kurulumu Releases'e gider; gizlilerle Mac App Store yüklemesi ve Microsoft Store MSIX
- **`kit/native.js`** masaüstü bölümü:
  - `KIT_MASAUSTU` değişkeni ve `masaustu` sınıfı.
  - Masaüstü `KIT_BILLING`: App Store (StoreKit 2) ve Microsoft Store; ürün kimlikleri mobil ile aynı.
  - Teslim kuralları: aynı işlem iki kez verilmez; Windows'ta tüketilen ürün bildirilir.
  - Mağazaya ulaşılamazsa satış kapanır. Reklamsız oyun masaüstünde satılmaz.
  - Dış bağlantılar sistem tarayıcısında açılır.
- **`kit/shell.js`**: ödeme notu mağazanın adını gösterir ("Ödeme {0} üzerinden yapılır."); en.js çevirisi eklendi.
- **Sınama** `araclar/test/masaustu-test.js` (26 madde, sahte mağaza ile); `npm test`'e eklendi.
- Doğrulama (Linux, Gulbaha 1.0.7):
  - kabuk derlendi ve sanal ekranda açıldı, oyun oynanabildi
  - köprü kuruldu; mağaza olmadığı için 107 ürün satıştan kalktı
  - geniş ve dar pencerede düzen doğru
  - Gerçek Mac / Windows ve mağaza sandbox denemesi açık.

Kurulduğu yerler: Gulbaha (masaüstü modülüyle, sürüm 1.0.7). Öteki oyunlara bu sürümde yalnız kit değişiklikleri kuruldu; masaüstü modülü Gulbaha gerçek Mac'te denendikten sonra eklenecek.

## 22 (13 Aralık 2026) · Eski telefon, tablet ve Apple cihazlarına uyum
Kullanıcı: "eski sürüm makinalar, telefonlar, Apple ürünlerine uyumu". Capacitor 8 iOS 15 ve Android 7'de kurulur, ama oyunlar daha yeni tarayıcı özellikleri kullanıyordu: kapsayıcı birimleri (cqw/cqh/cqmax, iOS 16), `color-mix` (iOS 16.2), `overflow: clip` (iOS 16), öneksiz `backdrop-filter` (iOS 18), import map (iOS 16.4). iPhone 6s, 7, SE (1. kuşak) ve aynı dönemin iPad'leri iOS 15.8'de kalır; bu cihazlarda tavla tahtası boyutsuz kalırdı, 3B sahne hiç açılmazdı. Ayrıntı: `disiplin/UYUM.md`.
- **Taban** (`yerli.json`): iOS dağıtım hedefi **15.5** (iOS 15 çalıştıran her cihaz 15.8'e güncellenebilir, hiçbir cihaz dışarıda kalmaz); Android en düşük WebView **105**. Daha eski WebView'da oyun yerine güncelleme isteyen sayfa açılır (`kit/eski-webview.html`, `server.errorPath`).
- **`kit/uyum.js`** (yeni, sayfanın ilk betiği): eksikse dolgular (`at`, `findLast`, `toSorted`, `Object.hasOwn`, `structuredClone`, `crypto.randomUUID`, `replaceAll`, `AbortSignal.timeout`, `requestIdleCallback` …) ve kapsayıcı birimi yedeği: tarayıcı `cqw` bilmiyorsa kapsayıcı kutuların ölçüsünü `--cqw/--cqh/--cqmin/--cqmax` değişkenlerine yazar. `?uyum=zorla` yeni tarayıcıda da açar (sınama için).
- **`araclar/uyum-duzelt.js`** (yeni): oyunun CSS, JS ve HTML'ine yedekler ekler. Her yeni özelliğin önüne `/*uyum*/` işaretli eski karşılık gelir (cq → `calc(N * var(--cqX, 1vX))`, dvh → vh, clip → hidden, color-mix → en yakın renk, `-webkit-backdrop-filter`); `'three'` içe aktarmaları göreli yola çevrilir; `uyum.js` sayfaya eklenir; `capacitor.config.json` ve Xcode projesi tabana çekilir. İkinci çalıştırma değişiklik yapmaz. `--benzet <hedef>` yeni özellikleri silerek iOS 15 benzetimi kurar.
- **`araclar/uyum-denetle.js`** (yeni): tabanın üstündeki her özelliği bulur; yedeği ya da dolgusu olmayanı "kırıcı" sayar, varsa 1 ile çıkar. **`yerli-denetle.js`**: WebView alt sınırı ve hata sayfası denetlenir.
- Çekirdekte düzeltilen ortak dosyalar: `kit.css`, tavla `gorunum.css`, masa `ortak-duzen.css`, tavla 3B modülleri (`goster.js`, `GLTFLoader`, `RoomEnvironment`, `BufferGeometryUtils`; import map gerekmez).
- **Sınama**: `araclar/test/uyum-test.js` (dönüşümler, ikinci çalıştırma, denetim, yerli ayar, benzetim, `uyum.js` sahte pencerede); `npm test`'e eklendi.
- Doğrulama (Marki): 126 yedek, 0 kırıcı; iOS 15 benzetiminde (`--benzet` + `?uyum=zorla`) 375×667 ve 320×568'de tahta ve 3B sahne açıldı, konsol hatası yok, görünüm normal sürümle aynı.

## 21 (13 Aralık 2026) · Aile aile toplu işlem ve tek kaynaktan uygulama adı
- **`araclar/toplu.js`** (yeni): `indir`, `liste`, `denetle`, `kur`, `yama`, `ad`, `komut`. Seçim `--aile tavla|masa`, `--oyun`, `--haric`; `--gonder` sınaması geçen oyunu `[skip ci]` ile gönderir, `--fark` yalnız gösterir. Yayındaki oyunlar `--yayindakiler` olmadan, kirli depolar ve prototipler hiç değiştirilmez. Kullanım ve karar sırası: `disiplin/TOPLU.md`.
- **`kur.js --hepsi`**: `--aile` süzgeci; prototipler atlanır.
- **`oyunlar.json`**: her oyunda `ad` (uygulama/mağaza adı, tek kaynak), `kurulum` (cekirdek | prototip | kendi), gerekirse `oyun_turu`. Yeni kayıtlar (prototip): kovalama (Hornaskella), ikibir, rustavlasi, hypergammon, nackgammon, hollanda, uzunnardi.
- **Ad değişikliği** (telif ve mağaza adı taraması, `TOPLU.md`): Trictrac → **Marki**, Jacquet → **Peyk**, Tabula → **Taht**. Oyun Ağı kataloğu (`ag`) yeni adlarla; tanıtım satırında oyun türü adı ayraç içinde kalır. Paket kimlikleri değişmedi.
- **Sınama**: `araclar/test/toplu-test.js` (seçim, kayıt bütünlüğü, ad noktaları, kural metnine dokunmama); `npm test`'e eklendi.

- **Güvenlik**: kayıtta `durum` yazılmamış oyuna toplu iş yazmaz (Tintema'nın durumu boştu; ilk denemede kuruluma alındı, gönderilmeden durduruldu, yerel değişiklik geri alındı). Bütün kayıtlara `durum` yazıldı; sınama bunu denetler.

Kurulduğu yerler (`toplu.js kur --gonder`; hepsinde `--denetle` temiz, oyun sınamaları geçti): Hapis, Ters Tavla, Limuzin Tavla, Viking Tavlası, Marki, Peyk, Taht (1 dosya: Oyun Ağı kataloğu); İzkapan, Bizingo, Komikan (7 dosya: çekirdek 14'ten bu yana birikenler). Bekleyen: Gulbaha ve Tintema (yayında; bir sonraki sürümleriyle, `--yayindakiler`).

## 20 (13 Aralık 2026) · Mikrofon beyanı ve yayından önce sabitlenen adlar
Kullanıcı: "eksikleri tamamen gider". Sesli görüşme (çekirdek 17) mikrofon ister; iki mağaza da izni ve açıklamayı derlemede ister. Gulbaha'nın App Store kaydı ve açılış dosyası yayından önce başka adla sabitlendiği için denetim onu yanlış hata sayıyordu.
- **yayin-denetle.js**: iOS `NSMicrophoneUsageDescription` ve Android `RECORD_AUDIO` + `MODIFY_AUDIO_SETTINGS` denetlenir. Oyun ayarında (`oyun.json`, `tavla-ortak.json` ya da `masalar.json`) `yayin.iosKimlik` ve `yayin.giris` verilirse iOS paket kimliği ve açılış sahnesi bu adlarla denetlenir; verilmezse eskisi gibi `com.alpaybora.<id>` ve `giris-<id>.js`.
- **yayin-test.js**: üç yeni sınama (ayarsız farklı ad hata, `yayin` alanı kabul, mikrofon eksikse hata).

Oyunlarda: sekiz tavla oyununa mikrofon açıklaması (Info.plist) ve izinleri (AndroidManifest) eklendi; Gulbaha 1.0.6 ile çekirdek 14'ten bu sürüme geçti ve `tavla-ortak.json`'a `yayin` alanı yazıldı.

Kurulduğu yerler: Gulbaha, Hapis, Ters Tavla, Limuzin Tavla, Viking Tavlası, Trictrac, Jacquet, Tabula.

## 19 (13 Aralık 2026) · AdMob yayıncı numarası düzeltildi
Kullanıcı: "AdSense pub-8301625235583389". AdMob ve AdSense aynı yayıncı numarasını kullanır; 18'de araca yazılan numara yayıncı numarası değildi.
- **reklam-kur.js**: kabul edilen yayıncı `pub-8301625235583389`. **disiplin/REKLAM.md**: hesap ve `app-ads.txt` satırı bu numarayla. **yayin-test.js** aynı numarayla.

Kurulduğu yerler: Hapis, Ters Tavla, Limuzin Tavla, Viking Tavlası, Trictrac, Jacquet.

## 18 (13 Aralık 2026) · Ortak yayın denetimi ve reklam kurulum aracı
Kullanıcı: "tavla oyunlarını bitirelim." Üç oyunda (Viking Tavlası, Trictrac, Jacquet) ayrı ayrı duran yayın denetimi iki oyun kuralıyla tavla ailesine taşındı; Hapis, Ters Tavla ve Limuzin'de hiç yoktu.
- **aileler/tavla/gorunum** (`tavla` modülü) iki araç kurar: `tools/yayin-denetle.js` ve `tools/reklam-kur.js`.
  - `yayin-denetle.js`: mağaza ayarı, ürün kimlikleri, "Reklamsız oyun" ürünü, sunucu ve maç anahtarı, reklam kuşağı alanları (ATT açıklaması, SKAdNetwork, AdMob uygulama kimlikleri; reklam açıksa deneme kimliği yasak), paket kimliği ve sürümler, Android hedef API 36, iOS en düşük sürüm, açılış sahnesi, künye, 512 dosya sınırı, simgeler, PrivacyInfo, TELIF.md, belgeler, mağaza metninde gizlilik yer tutucusu ve adres eşliği, alan uzunlukları. Sahibin işi olan maddeler HATA değil BEKLİYOR yazılır. Oyuna özel sınamalar `tools/yayin-ek.js`.
  - `reklam-kur.js`: AdMob iOS/Android uygulama kimlikleri ve kuşak/ödüllü (isteğe bağlı geçiş) birimlerini `config.js` STORE.ads, `Info.plist`, `AndroidManifest.xml`'e yazar; biçimi, Google deneme kimliklerini, iki platformda aynı uygulama kimliğini ve başka AdMob hesabını reddeder (yayıncı pub-8301625235583389; başka hesap `--yayinci`). `--kaldir`, `--goster`.
- **disiplin/REKLAM.md** (yeni): AdMob hesabı, app-ads.txt satırı, oyun başına adımlar, hesap düzeyi ayarlar, mağaza formları. `00-OKU-BENI.md`'den bağlı.
- **araclar/test/yayin-test.js** (yeni, `npm test`'e girdi): 15 sınama.

Oyunlarda: `npm run yayin` ve `npm run reklam` betikleri; Viking Tavlası, Trictrac, Jacquet'in kendi denetimleri silindi (Jacquet'in özel sınamaları `tools/yayin-ek.js`'e taşındı); altı oyunda `reklamsiz` ürünü listeye girdi (12 Aralık kararı; reklam çalışmadan görünmez), `docs/urunler.csv` yeniden üretildi; dört oyunda mağaza metnindeki gizlilik yer tutucusu dolduruldu; Hapis, Ters Tavla, Limuzin'e `docs/yayin.md` yazıldı. Altı oyunda denetim temiz, tek bekleyen AdMob kimlikleri.

Kurulduğu yerler: Hapis, Ters Tavla, Limuzin Tavla, Viking Tavlası, Trictrac, Jacquet.

## 17 (12 Aralık 2026) · Doğrulanmış oyun içi satın alma ve kurallara uygun oyuncu sohbeti
Kullanıcı: "ayrıca ödeme yapıp oyuniçi satın almaya mesajlaşma uygulamasınıda kuralım.google play ve app store için uyumlu hale getirelim." Hiçbir şey gerçek cihazda, gerçek App Store ya da Google Play hesabıyla sınanmadı.
- **native.js** (satın alma): ürün, makbuz sunucuda doğrulandıktan sonra verilir (`store.validator`). Adres `STORE.validator` ile verilir; verilmezse `SERVER` adresinden türetilir (`wss://alan/ag` → `https://alan/dogrula?oyun=<id>`). Aynı işlem iki kez verilmez (son 200 işlem kimliği oyuncu kaydında). Bekleyen ödeme (Play "beklemede", Apple "Ask to Buy") ürün vermez, oyuncuya onay beklediği söylenir. Doğrulanamayan alımda oyuncuya "Satın alımları geri yükle" düğmesi gösterilir. Hesap bağlama için oyuncu kimliği `applicationUsername` olarak, kişisel bilgi olmadan (UUID'ye çevrilerek) gider.
- **net.js**: `Kit.net.mac` (çevrimiçi maç açık mı). Sunucu bağlıyken bile `MAC: false` ile maç düğmeleri gizlenir, sohbet ve arkadaşlık çalışır. Sunucunun yeni hata kodları (üyelik, engel, içerik, hız, susturma, yasak, kapalı, alıcı üye değil, ad) Türkçe ve İngilizce iletiye bağlandı. Sunucu arkadaş kodunu değiştirirse (`kod`) oyun yenisini alır.
- **shell.js**: Çevrimiçi düğmeleri (lobi, üst menü, kaldığın yerden) `Kit.net.mac`'e bağlı.
- **ek.js** (sohbet): ilk açılışta kurallar ve doğum yılı sorulur; 13 yaşından küçüğe sohbet kapalıdır (doğum yılı cihazda tutulur, sunucuya gitmez). İletişim bilgisi (bağlantı, e-posta, telefon, site adı) içeren ileti gönderilmez. İleti en çok 200 harf; cihazda her arkadaşla son 50 ileti tutulur, sunucu 30 saniyede en çok 8 ileti geçirir. Şikayet "incelenecek" diye onaylanır. Arkadaş ekleme, silme ve engelleme sunucuya bildirilir (sunucu yalnız karşılıklı arkadaşa ve engellemeyene iletir).
- **lang/en.js**: yeni iletilerin İngilizceleri.
- **sunucu/** (yeni, oyunlara kurulmaz): Node 22 sunucusu. `POST /dogrula` makbuz doğrulama (Apple App Store Server API, Google Play Developer API v3; abonelikte son kullanma günü), `/ag` WebSocket (oyuncu adı, arkadaş kodu, sohbet, sesli görüşme aktarımı, hediye), sohbet süzgeci (küfür maskelenir, iletişim bilgisi engellenir), şikayet (son 20 ileti kanıt olarak saklanır; 7 günde 3 ayrı şikayette otomatik susturma), yönetim (`/yonetim/sikayetler`, `/yonetim/karar`), hesap silme. Ayrılmış oyuncu adları sunucuda da korunur. Kurulum ve anahtarlar: `sunucu/KURULUM.md`. Sınama: `cd sunucu && npm install && npm test` (28 sınama).

Oyuna kalan: `game.js`'teki çevrimiçi düğmesi `Kit.net.mac`'e bağlanır; `config.js`'e `MAC: false` (sunucu açılınca maç düğmeleri kendiliğinden çıkmasın diye). `SERVER` sunucu kurulup anahtarlar girilene kadar boş kalır; boşken oyun bugünkü gibi çalışır (sohbet ve doğrulama kapalı).

Kurulduğu yerler: Hapis, Ters Tavla, Limuzin Tavla, Viking Tavlası, Trictrac, Jacquet.

## 16 (12 Aralık 2026) · Oyuna özel tanıtım kimliği
Kullanıcı: "her oyun ekran görüntüleri başka görseller le yapılmalı. her oyunun giriş animasyonu farklı olmalı. birbirine benzememeli. tanıtım yazıları farklı olmalı. sadece bir tavla oyunu değil zeka strateji yönetim ve liderlik oyunlarıdır bağlamında anlatılmalı", sonra "bundan sonraki oyunlar içinde bunu bir beceri olarak tut" ve "bunları çekirdeğe gönder".
- **disiplin/TANITIM.md**: yöntem (karşılaştır, kimlik seç, TR + EN yazılar ve uzunluk sınırları, tanıtım seti, ad kartı, ChatGPT istemleri, belgeleri bağla, denetle, göster) ve seride kullanılan altı kimliğin tablosu. Bağlantılar: `00-OKU-BENI.md` (işin türüne göre), `YOL-HARITASI.md` Aşama 6, `YENI-OYUN-RECETESI.md` §12, `KARARLAR.md` (kullanıcı kararı).
- **.claude/skills/oyun-tanitim-kimligi/SKILL.md**: aynı yöntem, Claude Code becerisi olarak.
- **araclar/tanitim/**: `motor.py` (ortak çizim motoru, Türkçe kurallı `buyuk()`), `son.py` (TR/EN × kareler; iOS 1290 × 2796, Play 1080 × 1920), `ornek-tema.py`, `kur-tanitim.py` (motor + tema + çalıştırıcıdan `<oyun>/tools/tanitim-gorsel.py` yazar; tema verilmezse oyunun tema bölümünü korur), `tanitim-plani-sablon.md`, `ad-karti-sablon.css`. Bunlar araçtır, `kur.js` modülü değildir; oyuna dosya kurmaz.

Kurulduğu yerler: Hapis, Ters Tavla, Viking Tavlası, Trictrac, Jacquet'in `tools/tanitim-gorsel.py` betikleri `kur-tanitim.py` ile yeniden yazıldı (bölüm işaretleri geldi, temalar aynı; Hapis'te yeniden üretilen görseller bayt bayt aynı). Limuzin'in ham ekran görüntüsü olmadığından betiği yok. Öteki oyunlara kurulacak bir şey yok.

## 15 (12 Aralık 2026) · Yeni tavla oyunu: Tabula
- **oyunlar.json**, **disiplin/OYUNLAR.md**: Tabula kaydı (`tabula`, `com.alpaybora.tabula`, depo Alpaybora/tabula, aile tavla, ayar `tavla-ortak.json`). Tavlanın Bizans'taki atası: üç zar, tahta boş başlar, iki taraf aynı yoldan koşar. Viking Tavlası deposundan türetildi (aynı yönde dönüş, kırma ve giriş altyapısı). Kullanıcı: "çekirdekten son güncellemeleri al, yayına hazır hale getir".
- **ag** (Oyun Ağı): katalogda `tabula`, `gizli: true` (öteki oyunların listesinde ve yerel sorgularında görünmez; yayına yaklaşınca kalkar). `ag_yerel.py` OYUNLAR ve GIZLI aynı. `d_tabula`, `b_tabula` metinleri yalnız TR ve EN; öteki diller İngilizceye düşer.

Kurulduğu yerler: Tabula. Öteki oyunlarda yalnız katalog değişir (gizli oyun görünmez); bir sonraki kurulumlarıyla gider.

## 14 (9 Aralık 2026) · Standart ses seti: her oyuncuya kayıtlı tavla sesleri
Kullanıcı: "çekirdeğe yolla. tüm oyunlara geçsin. oyuncuya standart verilsin". 18 kayıtlı ses (zar sallama, zar atma, zar dönme döngüsü, zar durma, çift zar, düğme, pul koyma, pul kayma, pul toplama, pul kırma, kapı alma, oyun kazanma, mars, kıl payı, kırılma, sıra değişimi, skor sayacı). Sentezle üretildi, telifsiz; kumar/casino çağrışımı yok (Apple incelemesi).
- **cekirdek/kit/ses/*.mp3** (yaklaşık 300 KB): çekirdek modülüne eklendi, bütün oyunlara `kit/ses/` altına kurulur. Kaynak betik: `araclar/ses-uret.py` (depo kökünden `python3 araclar/ses-uret.py`; numpy, scipy, ffmpeg).
- **core.js**: `Kit.SES_STD` ad tablosu; `Kit.sfx(ad)` önce standart dosyayı çalar, dosya yüklenmemişse ya da açılamazsa eski tona (`Kit.SFX`) düşer. Dosyalar ses motoru ilk dokunuşta açılınca yüklenir. Eski adlar eşlendi: `place`, `opp`, `tak`, `tik` → pul koyma; `dice` → zar atma; `take`, `tap` → düğme; `good`, `bonus` → pul kırma ezgisi; `bad`, `lose` → kırılma; `pass` → kıl payı; `round`, `chime` → sıra değişimi; `coins` → skor sayacı; `win`, `fanfare` → oyun kazanma. Eşlenmeyenler (`thud`, `applause`, `doom`, `intro`, `tick`, `star`, `ad`, oyuna özel adlar) oyunun kendi sesiyle kalır.
- Yeni adlar (yeni oyunlar bunları kullanır): `zarSalla`, `zarAt`, `zarDon`, `zarDur`, `zarDur2`, `cift`, `dugme`, `pulKoy`, `pulKay`, `pulTopla`, `pulKir`, `kapi`, `kazan`, `mars`, `kilPayi`, `kirilma`, `sira`, `skor`. Döngü: `const dur = Kit.sesDongu('zarDon'); … dur();`
- **Kanca** `Kit.sesOzel(ad)`: oyuncu çarşıdan başka bir ses seçtiyse oyun `true` döndürür, o ad için oyunun sesi çalar (satın alınan taş sesi paketleri ezilmez). Tanımlanmazsa her ad standart çalar. Ses ayarı kapalıysa hiçbir şey çalmaz.

Kurulduğu yerler: Gulbaha, Hapis, Ters Tavla, Limuzin, Viking Tavlası, Trictrac, Jacquet (her birinin `game.js`'ine `Kit.sesOzel` kancası eklendi: çarşıdan alınan taş sesi paketi seçiliyse pul ve zar sesi o paketten çalar), İzkapan, Bizingo, Komikan/Adugo. Tintema yalnız `ag` kurduğu için ses seti gitmedi. Bizingo ve Komikan/Adugo geride kaldıkları önceki çekirdek değişikliklerini de (economy, shell, vip) bu kurulumla aldı; sınamaları temiz.

## 13 (8 Aralık 2026) · Tavla ailesi: tahta oynarken boy değiştirmiyor
Kullanıcı (Jacquet denemesi): "oynarken bazen tahta hafifçe büyüyüp küçülüyor". Ölçüm: tek sütunlu düzende (dik telefon, dik tablet) tahtanın altındaki satırların boyu oyun sırasında değişiyor, sahne ve tahta büyüyüp küçülüyor ya da zıplıyordu. Yedi tavla oyununun hepsinde vardı (çift şeridi 26–58 px, uzun durum cümlesi 100–150 px, süre çubuğu 4 px).
- **tavla/gorunum.css §10** (yalnız tek sütunlu düzen; yan sütunlu yatık düzen aynı kalır):
  - Süre çubuğu yerini hep tutar.
  - Çift göstergesi (`.ladder`) şeridi (`#extra`) büyütmez. Tek basamaklı gösterge (çiftin dört kez oynandığı oyunlar: Hapis, Ters Tavla, Limuzin, Viking Tavlası) şeridin üstünde, sahnenin alt kenarında yüzer; yer tutmaz, tahta boyu hiçbir ekranda değişmez. Çok basamaklı merdiven (Gulbaha) tek satırda kalır (beş-altı basamakta sıkışır); o oyun şeridin yerini `.app{--serit-boy:26px}` ile hep ayırır.
  - Durum satırı sabit boydadır (`--durum-boy`, 40 px). Dik telefonda satırı 36 px olan oyun (`game.css`) bunu `.app{--durum-boy:36px}` ile bildirir.
- **tavla/gorunum.js** `durumKur`: durum yazısı değişince ölçer. Satıra sığmayan cümle önce sıkı yazıyla yerinde denenir (`.sik`, 11,5 px); yine sığmazsa satıra `.uzun` konur, yazı satırın üstüne oturan tam enli bilgi kutusunda görünür (söz kesilmez, satır büyümez, dokunuşlar alttaki düğmelere geçer; kutu o sırada satırdaki görünüm düğmelerini örter).
- Bedel yalnız Gulbaha'da: boyu eninin iki katından kısa ekranda (16:9) tahta, merdiven şeridinin yeri kadar (26 px, yaklaşık %6) kalıcı küçülür; karşılığında oynamaz (kullanıcı kararı, 8 Aralık 2026). Uzun telefonda tahta boyu değişmez. Öteki oyunlarda yer ayrılmaz: Ters Tavla ailesinde 26 px'lik kayıp kısa telefonda tahtayı dikeyden yataya düşürüyordu (ölçüldü), bu yüzden gösterge yüzer yapıldı.
- Oyunların `game.css` dosyalarındaki eski `.timer:not(.on){display:none}` ve `.extra:empty{display:none}` kuralları bu bölümle geçersiz kalır (gorunum.css sonra yüklenir); silinmeleri gerekmez.
- Oyuna kalan: şeridi kendi içeriğiyle dolduran oyun (Jacquet ulak şeridi, Trictrac puan dökümü) o içeriğin boyunu kendi sabitler.

Kurulduğu yerler: Jacquet, Gulbaha, Hapis, Ters Tavla, Limuzin, Viking Tavlası, Trictrac. Oyuna özel ekler: Gulbaha `--serit-boy:26px`; Gulbaha, Hapis, Jacquet `--durum-boy:36px`; Trictrac puan dökümü tek satır ve `--serit-boy:78.4px`; Hapis çift şeridinde yalnız atılan sayı.

## 12 (8 Aralık 2026) · Yeni tavla oyunu: Jacquet
- **oyunlar.json**, **disiplin/OYUNLAR.md**: Jacquet kaydı (`jacquet`, `com.alpaybora.jacquet`, depo Alpaybora/jacquet, aile tavla, ayar `tavla-ortak.json`). Ulaklı Fransız tavlası; Gulbaha deposundan türetildi (kırmasız, iki taraf aynı yönde).
- **ag** (Oyun Ağı): katalogda `jacquet`, `gizli: true` (öteki oyunların listesinde ve yerel sorgularında görünmez; yayına yaklaşınca kalkar). `ag_yerel.py` OYUNLAR ve GIZLI aynı. `d_jacquet`, `b_jacquet` metinleri yalnız TR ve EN; öteki diller İngilizceye düşer. Kayıt olmadan Çarşı ve maç sonu hata veriyordu; oyun bunu `game.js` içinde yerel bir gizli satırla aşıyordu, o satır artık gereksiz (katalogda varsa eklenmez).

Kurulduğu yerler: tavla oyunları (Jacquet, Gulbaha, Hapis, Ters Tavla, Limuzin, Viking Tavlası, Trictrac). Masa oyunlarında yalnız katalog değişir (gizli oyun görünmez); bir sonraki kurulumlarıyla gider.

## 11 (8 Aralık 2026) · Yeni tavla oyunu: Trictrac
- **oyunlar.json**, **disiplin/OYUNLAR.md**: Trictrac kaydı (`trictrac`, `com.alpaybora.trictrac`, depo Alpaybora/trictrac, aile tavla, ayar `oyun.json`). Fransız puan tavlası (Le Grand Trictrac); kural motoru ve arayüzü oyuna özeldir.
- **ag** (Oyun Ağı): katalogda `trictrac`, `gizli: true` (öteki oyunların listesinde ve yerel sorgularında görünmez; yayına yaklaşınca kalkar). `ag_yerel.py` OYUNLAR ve GIZLI aynı. `d_trictrac`, `b_trictrac` metinleri yalnız TR ve EN; öteki diller İngilizceye düşer. Kayıt olmadan Çarşı ve maç sonu hata veriyordu (katalogda olmayan oyun).

Kurulduğu yerler: Trictrac. Öteki oyunlarda yalnız katalog değişir (gizli oyun görünmez); bir sonraki kurulumlarıyla gider.

## 10 (7 Aralık 2026) · Yeni tavla oyunu: Viking Tavlası (Bräde)
- **oyunlar.json**, **disiplin/OYUNLAR.md**: Viking Tavlası kaydı (`brade`, `com.alpaybora.brade`, depo Alpaybora/brade, aile tavla, ayar `tavla-ortak.json`). İsveç tavlası; Limuzin Tavla deposundan türetildi (kırma ve bar altyapısı).
- **ag** (Oyun Ağı): katalogda `brade`, `gizli: true` (öteki oyunların listesinde ve yerel sorgularında görünmez; yayına yaklaşınca kalkar). `ag_yerel.py` OYUNLAR ve GIZLI aynı. `d_brade`, `b_brade` metinleri yalnız TR ve EN; öteki diller İngilizceye düşer. Kayıt olmadan maç sonunda `maSonrasi` hata veriyordu (katalogda olmayan oyun).

Kurulduğu yerler: Viking Tavlası. Öteki oyunlarda yalnız katalog değişir (gizli oyun görünmez); bir sonraki kurulumlarıyla gider.

## 9 (7 Aralık 2026) · Yeni tavla oyunu: Limuzin Tavla
- **oyunlar.json**, **disiplin/OYUNLAR.md**: Limuzin Tavla kaydı (`limuzin`, `com.alpaybora.limuzin`, depo Alpaybora/Limuzin, aile tavla, ayar `tavla-ortak.json`). Klasik tavla; Ters Tavla deposundan türetildi. Kullanıcı: "yayına hazırla".
- **ag** (Oyun Ağı): katalogda `limuzin`, `gizli: true` (öteki oyunların listesinde ve yerel sorgularında görünmez; yayına yaklaşınca kalkar). `ag_yerel.py` OYUNLAR ve GIZLI aynı. `d_limuzin`, `b_limuzin` metinleri yalnız TR ve EN; öteki diller İngilizceye düşer.

Kurulduğu yerler: Limuzin Tavla. Öteki oyunlarda yalnız katalog değişir (gizli oyun görünmez); bir sonraki kurulumlarıyla gider.

## 8 (7 Aralık 2026) · Oyun yapım yol haritası (Claude, ChatGPT, Codex)
- **disiplin/YOL-HARITASI.md** (yeni): fikirden yayına 8 aşama ve her aşamanın kapısı (bitti ölçüsü), `YENI-OYUN-RECETESI.md` adımlarıyla eşleşmiş. Koddan önce kural belgesi (`docs/<oyun>.md`, şablonuyla), gri kutuda "eğlenceli mi" durağı, aynı anda en çok iki aktif oyun. İş bölümü: kod, kural, test ve metin Claude'da; görseller ChatGPT'de (istem `varliklar/<aile>/istemler/` altında); Codex kullanıcının verdiği kod işlerinde aynı kurallarla; bir oyunda aynı anda tek ajan. Oturum açılış/kapanış kalıbı, hata bildirim biçimi, kontrol listeleri, ChatGPT'ye yapıştırılacak talimat. Kullanıcı: "bana oyun yapmak için sağlam bir yol haritası çıkar", "bunu chatgpt ve codex'te kullansın".
- **AGENTS.md** (yeni): Codex ve öteki ajanlar için `CLAUDE.md`'nin eşi.
- **CLAUDE.md**, **00-OKU-BENI.md**: oturum başlangıcına yol haritası eklendi.

Kurulduğu yerler: yok (yalnız disiplin belgeleri; oyunlara kurulmaz).

## 7 (6 Aralık 2026) · Çekirdek metinlerinin eksik çevirileri (ikinci parti)
- **diller**: 47 dile 37 çekirdek metni eklendi: Kulüp üyeliğinin otomatik yenilenen abonelik açıklaması, Gizlilik politikası ve Kullanım koşulları bağlantıları, VIP Salon ve Kulüp satırları, çarşı sekmeleri (Öne çıkan, Pul ve zar, İnci ve üyelik, Zeminler, İfade paketi), günün bulmacası, dönem vitrini (tarih, taslak), telif satırı, çevrimdışı uyarısı, kardeş oyunlar kartı ve ötekiler.
- Çevrilmeyen 24 metin bilerek bırakıldı: 13'ü artık hiçbir yerde kullanılmıyor (eski çevrimdışı kese metinleri), 11'i yalnız çapraz ödül açıkken görünüyor (Oyun Ağı ödülleri; Apple 3.2.2(vi) nedeniyle kapalı). Çapraz ödül açılırsa bunlar da çevrilir.

Kurulduğu yerler: Gulbaha, Hapis, Ters Tavla.

## 6 (6 Aralık 2026) · Menüde Çevrimiçi, önizlemede VIP görünüm
- **shell.js**: üst menüye, Yeni oyun düğmesinin yanına **Çevrimiçi** düğmesi (kullanıcı: "online butonunu menüye koy"). Yalnız sunucu adresi tanımlıysa (`SERVER` / `KIT_SERVER`, `Kit.net.enabled`) görünür; sunucu yokken çalışmayan düğme gösterilmez (App Store 2.1). Dokununca çevrimiçi lobi açılır (Yeni oyun penceresindeki "Çevrimiçi oyna" ile aynı).
- **vip.js**: `Kit.vip.gorunum()`: VIP üyelik ya da `TUM_ESYA` önizlemesi. VIP tahtaları önizlemede üyeliksiz kullanılır; VIP masaları, inci indirimi ve hediyeler yine yalnız üyeye. Oyunların `game.js`'i VIP pul, zar, avatar için `vipEsya()` ile buna bağlanır (Hapis, Ters Tavla).

Kurulduğu yerler: Gulbaha, Hapis, Ters Tavla.

## 5 (6 Aralık 2026) · Yayın öncesi bütün eşyalar açık (TUM_ESYA)
- **economy.js**: `config.js` içinde `TUM_ESYA: true` verilirse oyuncu tam sürüm sahibi gibi bütün tahta, pul, zar, avatar, ses ve zeminleri satın almadan kullanır (kullanıcı: "yayına girene kadar tüm eşyaları kullanıma aç"). Yalnız bellektedir: kayda gerçek sahiplik yazılır, kayıt `onizleme` diye işaretlenir; ayar kapatılınca işaretli kayıt açılışta sıfırlanır (SINIRSIZ_INCI ile aynı düzen). VIP'e özel eşyalar yine VIP üyelikle açılır. Ayar yoksa hiçbir şey değişmez. **Mağaza sürümünde false olmalıdır.**

Kurulduğu yerler: Gulbaha (ayar kapalı, davranış aynı), Hapis ve Ters Tavla (ayar açık).

## 4 (6 Aralık 2026) · Çekirdek metinlerinin eksik çevirileri (ilk parti)
- **diller**: 47 dile 7 çekirdek metni eklendi: "Bedava inci", "Bugün {0} hakkın kaldı", "Reklam izle" (reklamla bedava inci satırı), "Tahtalar", "Avatar", "Sesler", "Satın al". Çeviriler Ters Tavla'nın dil dosyalarından alındı (orada denetlenmişti). Önceden bu metinler Gulbaha ve Hapis'te Türkçe ve İngilizce dışındaki bütün dillerde İngilizce görünüyordu.
- Kalan borç: `lang/en.js`'de olup 47 dilde bulunmayan 61 çekirdek metni daha var (çevrimdışı kese, Kulüp üyeliği abonelik metni, gizlilik ve kullanım koşulları bağlantıları, günün bulmacası, dönem vitrini, Oyun Ağı). Sıradaki parti.

Kurulduğu yerler: Gulbaha, Hapis, Ters Tavla (diller modülü masa oyunlarına kurulmaz).

## 3 (6 Aralık 2026)
- **shell.js**: günlük galibiyet incisi dolunca yazan metinden "Bedava inci: reklam ve Oyun Ağı" çıktı (Oyun Ağı artık ödül vermiyor). İngilizcesi `lang/en.js`.

Kurulduğu yerler: bütün oyunlar.

## 2 (6 Aralık 2026) · Mağaza incelemesi (Ters Tavla yayın hazırlığı)
- **native.js**: mağazadan teklifi gelmeyen ürün (App Store Connect ya da Play Console'da açılmamış, onaylanmamış) satıştan kalkar; `Kit.eco.cfg.products[i].satista = false`, düğmesi ve tamamı satış dışı olan satırı gizlenir (`urun`, `vip-uye`, `eksik-al`). Bozuk satın alma düğmesi inceleme reddi sebebidir (App Store 2.1). Tarayıcı ve deneme modunda değişiklik yok.
- **olcum.js**: verinin cihaz dışına gidebileceği bir yol yoksa (KIT_OLC ya da Firebase eklentisi) rıza penceresi açılmaz ve Profil'de "Kullanım verisi gönder" ayarı görünmez (`Kit.olcTasiyici()`). Gizlilik etiketi "Veri toplanmıyor" ile tutarlı.

Kurulduğu yerler: bütün oyunlar.

## 1 (6 Aralık 2026) · Tek ortak depo (geçiş planı Faz 1)

`tavlalar` ve `masalar` bu depoda birleşti. Kaynak sürümler: masalar 26, tavlalar 9ad0cf9.

- **Tek kurulum betiği** `araclar/kur.js` (masalar/kur.js temel): modüller depodaki `modul.json` dosyalarından bulunur; klasör kaynağı (`game/`) desteklenir; `tavla-ortak.json` okunur ve tavla modüllerine çevrilir (`haric` → bekletme); `game/vitrin.js` 2. satırı korunur; kilit `cekirdek.kilit.json` (eski `masalar.kilit.json` taşınır). Tavla kurulum sonrası adımlar (dil paketi, `?v=N`, 512 sınırı) `araclar/tavla_sonra.py`.
- **Çekirdek birleşti** (`cekirdek/kit`): 18 dosyanın 10'u zaten aynıydı. Farklı olanlarda masalar sürümü temel alındı (oyun kancaları isteğe bağlı: GAME.puzzle, shopCats, shopTitle, newTop, introArt, noDice, Hemen oyna, Profil'de ad, geçiş reklamı; açık rızalı ölçüm). Tavlalardan: günlük galibiyet incisi satırı (`shell.js`), 48 dil listesi (`i18n.js`; seçicide yalnız yüklü diller görünür), `kit/vendor`.
- **"Koleksiyonum"**: "Sahip olduklarım" sekmesinin adı bütün oyunlarda Koleksiyonum (masalar 7 kararı); 47 dilin çevirisi aynı kaldı.
- **Diller**: tr ve en çekirdekte; öteki 47 dil `cekirdek/diller` modülünde, yalnız tavlalara kurulur.
- **Ölçüm**: varsayılan açık rıza (ikinci oturumda bir kez sorulur). Tavlalarda da böyle; önceki davranış için oyunun config.js'ine `OLCUM_RIZA: false`.
- **Sınamalar** `araclar/test/`: kur-test yeni betik için yeniden yazıldı; dil, düzen ve takım sınamaları yeni düzene bağlandı.

Kurulduğu yerler (hepsinde `--denetle` temiz, oyun sınamaları geçti, tarayıcıda açılış hatasız): Gulbaha, Hapis, Ters Tavla, İzkapan, Bizingo, Komikan, Tintema (yalnız ag; Tintema'nın kendi çarşısındaki ödüllü ağ kartı ödül kapalıyken gizlendi).
