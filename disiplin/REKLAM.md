# Reklam kuşağı · AdMob kurulumu (bütün tavla oyunları)

Kullanıcı kararı (12 Aralık 2026): "reklam barı kalsın. reklamsız olmaz." İlk sürümler alttaki reklam kuşağıyla çıkar. Kod hazırdır (`kit/native.js`: kuşak, ödüllü reklam, iOS izleme izni, Avrupa rıza ekranı, gizlilik seçenekleri). Eksik olan yalnız her oyunun AdMob kimlikleridir.

## Hesap

- AdMob yayıncı numarası: **pub-8301625235583389** (13 Aralık 2026, kullanıcı). Bütün oyunlar bu hesaptan çıkar. `tools/reklam-kur.js` başka hesabın kimliğini kabul etmez.
- Bu numara gizli değildir; uygulama paketinde ve `app-ads.txt` dosyasında açıkça durur.

## app-ads.txt

Geliştirici sitesinin kökünde (`https://<alan>/app-ads.txt`) yayımlanır; App Store Connect ve Play Console'daki "pazarlama / geliştirici sitesi" adresi aynı alan olmalıdır. İçeriği tek satır:

```
google.com, pub-8301625235583389, DIRECT, f08c47fec0942fa0
```

Site yoksa AdMob reklam gösterir ama "doğrulanmamış" uyarısı verir ve gelir düşebilir. Sitenin adresi bilinince bütün oyunların mağaza kaydına yazılır.

## Her oyun için (oyun başına bir kez)

1. AdMob → Uygulamalar → Uygulama ekle: **iOS** ve **Android** için ayrı ayrı (mağazada henüz yoksa "listelenmemiş" seçilir, yayından sonra bağlanır).
2. Her uygulamada iki reklam birimi: **Kuşak (banner)** ve **Ödüllü (rewarded)**. İsteğe bağlı üçüncü: geçiş (interstitial).
3. Kimlikler oyuna tek komutla yazılır (oyun klasöründe):

```
node tools/reklam-kur.js \
  --ios-uygulama ca-app-pub-8301625235583389~… --android-uygulama ca-app-pub-8301625235583389~… \
  --ios-kusak ca-app-pub-8301625235583389/…   --android-kusak ca-app-pub-8301625235583389/… \
  --ios-odullu ca-app-pub-8301625235583389/…  --android-odullu ca-app-pub-8301625235583389/…
```

Araç `oyun/config.js` STORE.ads, `Info.plist` ve `AndroidManifest.xml`'i yazar, "Reklamsız oyun" ürününü denetler. Kapatmak: `--kaldir`. Durum: `--goster`. Sonra `npm run yayin`.

## Hesap düzeyinde bir kez

- **Gizlilik ve mesajlar:** Avrupa (GDPR) rıza mesajı ve iOS izleme izni açıklama mesajı yayımlanır. Yayımlanmazsa rıza ekranı açılmaz ve Avrupa'da reklam gelmez.
- **Engelleme denetimleri:** kumar, bahis ve kumarhane kategorileri engellenir; en yüksek reklam içerik derecesi "T". Tavla oyununda kumar çağrışımı Apple incelemesine takılabilir.
- **Ödeme:** AdMob ödeme profili (vergi ve banka).

## Mağaza formları (reklam açılınca)

- App Store gizlilik etiketi: Tanımlayıcılar → Cihaz kimliği; Kullanım verisi → Reklam verisi; amaç Üçüncü taraf reklam; izleme: evet; kimliğe bağlı değil.
- Google Play: "Reklam içerir: Evet"; reklam kimliği beyanı "Evet", amaç reklam; veri güvenliği: Cihaz veya diğer kimlikler, toplanır ve paylaşılır, amaç reklam.
- Hedef kitle 13 yaş altını içermez (içerirse Google Aile politikası ve sertifikalı reklam ağı gerekir).

Her oyunun kendi ayrıntısı: oyun deposunda `docs/MAGAZA.md`, "Reklam kuşağı: yayından önce".

## Oynanabilir reklam ve oyun içi deneme · çekirdek 73

`ag` modülü, `alpaybora-network.js` yanına `oynanabilir.js` ve `oynanabilir-katalog.js` kurar. Kit kullanan oyunlarda sonuç penceresi bağlantısı ortaktır. Oyunun kayıtlarına, ekonomisine veya hamle üreticisine erişmeden iki kısa görev oynatılır. Her oyunun iki konumdan oluşan kendi senaryosu vardır. Çizimler ve hamleler sadeleştirilmiştir. Her oyunda kendi kurallarıyla karşılaştırıp onaylamadan kampanya açmayın.

### Kurulum ve üretim

```sh
npm test
node araclar/kur.js --hepsi ..
node araclar/kur.js --hepsi .. --denetle
npm run oynanabilir -- --liste
npm run oynanabilir -- ../tanitim-73
npm run oynanabilir -- ../tek-oyun-73 gulbaha
npm run oynanabilir -- ../taslaklar-73 --taslak
```

Üretici Node.js ve Python 3 kullanır. Python komutu farklıysa PYTHON ortam değişkeniyle belirtin. Çıktı dizini boş veya yeni olmalıdır. Üretim ve denetim kampanya açmaz.

- `index.html` çevrimdışı galeridir. `preview/` her oyun için TR/EN ve A/B dosyalarını içerir. Yanlış hamlede ipucu gösterilir. A ve B aynı iki konumu farklı sırada sunar.
- `manifest.json` dil, varyant, hedef platform, mağaza adresi ve dosya yollarını eşler. Yalnız Oyun Ağı'nda görünür, satışta ve doğru platform kimliğine sahip oyunlara reklam çıktısı verilir. Yeni bir oyun için `oyunlar.json`, ağ kaydı ve senaryo kimliği eşleşmelidir.
- `google/` altındaki her ZIP bir reklamdır. Uygulama kampanyasında aynı oyunu ve işletim sistemini seçin. Mağazayı son düğmedeki ExitApi.exit çağrısı açar. [Google teknik özellikleri](https://support.google.com/google-ads/answer/9981650?hl=en)
- `unity/` altındaki her index.html dosyasını yalnız ilgili işletim sisteminde kullanın. MRAID hazır olana ve reklam görünene kadar oyun bekler. Mağaza son düğmedeki mraid.open ile açılır. Normal tarayıcıda denemek için preview dosyasını kullanın. [Unity teknik özellikleri](https://docs.unity.com/en-us/user-acquisition/creatives/specifications/playable)
- Önizlemede mağazaya geçiş ve ölçüm kapalıdır. Harici reklam çıktıları ayrıca izleme kodu çalıştırmaz. Gerçek reklam ağı önizlemesinde yön değişimi, güvenli alan, ses, mağazaya geçiş ve geri dönüş test edilmelidir. Platform kabulü ayrı bir aşamadır.

### Görevler, logolar ve taslaklar

Galeride listeden oyun seçin. Belirli bir oyun için `index.html#zarve2121` gibi bir adres de kullanılabilir. Hedeflere ve işaretli pullara dokunun veya uygun tahtalarda sarı piyonu numaralı hedefe sürükleyin. Alternatif düğmeler klavye ve dokunmatik ekranla çalışır.

Tavla oyunlarının kendi amblemlerini gömmek için üretim sırasında ImageMagick 7 ve WebP desteği kullanılır. Araç yoksa uyarı verilir ve ağ simgesi gösterilir. Diğer oyunlarda katalog simgesi ile rengi kullanılır. Üretilen her reklam yalnız seçili oyunun verisini içerir.

`--taslak` bayrağı sadece mağaza hedefi bulunmayan oyunlar için `google-draft/` altında ayrı Google ZIP dosyaları ekler. Bunlar son düğmeyi sınamak içindir. Sabit mağaza adresi içermezler. Kampanyaya yüklemeyin. Oyun yayımlanınca Oyun Ağı kaydındaki kimlik ve platformu denetleyip çıktıyı yeniden üretin. Unity dosyası geçerli adres olmadan oluşmaz.

### Uygulama içi gösterim

Oyun Ağı yerel iOS veya Android paketinde ikinci maçtan itibaren uygun sonuç ekranında, uygulama başına yerel takvim gününde en çok bir teklif verir. Teklif tıklanana kadar deneme başlamaz. Açık sonuç ekranına geri dönülebilir. Bir maçta tek ağ önerisi görünür. Kurulu olduğu tespit edilen oyun, aynı oyun, gizli kayıt ve o platformda yayımlanmayan oyun seçilmez. Mağaza geçişi için görevlerin bitmesi ve oyuncunun son düğmeye basması gerekir. Denemek, indirmek veya geri dönmek ödül vermez.

Kit tarafında `GAMECFG.OYNANABILIR = false` özelliği kapatır. Reklamsız, tam sürüm, VIP, çocuklara yönelik, eğitim, bulmaca, çevrim içi ve ödüllü reklam teklifi olan akışlar kapsam dışıdır. Yerel dosyalar yüklenemezse eski sonuç ekranı çalışmayı sürdürür. Kullanıcı ölçüme izin verdiyse mevcut ölçüm işlevi `ag_dene_` önekiyle teklif, başlatma, ilk hamle, doğru/yanlış seçim, bitirme, yenileme, mağaza tıklaması ve kapatma olaylarını alır. Mağaza tıklaması indirme sayılmaz. Hedef başına A/B seçimi ve son teklif günü yerel ağ kaydında kalır.

### Kendi arayüzünü kullanan oyunlar

Tintema ve Zincirleme Makine gibi özel kabuklarda varsayılan durum kapalıdır. Mevcut init ayarlarına aşağıdaki alanları ekleyin. Eski maSonrasi çağrısını değiştirmek yeterlidir. Aynı maç için iki çağrı yapmayın.

```js
const ag = window.AlpayboraNetwork;
ag.init({
  ...mevcutAgAyarlari,
  oynanabilir: {
    uygun: () => reklamUygun() === true,
    olcum: () => olcumIzni() === true
  }
});
// Sonuç kesinleştiğinde, oyun başına bir kez
ag.maSonrasi({sonuc:true, egitim, cevrimici, odullu});
// Sonuç ekranını her çizdiğinizde
sonucHtml += ag.deneHtml();
// Geri tuşu işleyicisinin başında
if (ag.deneKapat()) return;
```

Örnekteki reklamUygun ve olcumIzni işlevleri oyunun gerçek üyelik, reklamsız satın alma, yaş ve izin durumlarına bağlanır. Üç durum bayrağı oyundan gelmelidir. data-oyun betik niteliği yoksa init ayarlarına oyun kimliği eklenir. Kit dışındaki kabukta kurulumdan sonra geri tuşunu ve kayıt bütünlüğünü doğrulayın. Ortak dosyalar yalnız çekirdekten güncellenir.

## Oynanabilir tanıtımlar için 3B görünüm · çekirdek 74

Ortak üretici 47 kayıt için iki görev, iki sıra ve iki dil kullanır. WebGL yoksa veya bağlam kaybolursa aynı görev 2B denetimlerle sürer. Mağazaya geçiş ancak görev bitince ve indirme düğmesine basılınca yapılır. Kampanyalar burada başlatılmaz.

### Üretim ve kurulum

Özel dosyalar ve derlenmiş model bankası herkese açık depoya eklenmez. Hazır `modeller` diziniyle doğrudan ikinci komuttan başlanır. İlk komut için çekirdekteki GLB dosyaları, plan içinde ünlem ile gösterilen özel kaynaklar, nesne dosyaları, Node.js ve ImageMagick gereklidir. Reklam üretimi için Python 3 de kullanılır.

```sh
node --no-warnings araclar/premium-model.mjs ../ozel ../modeller
node araclar/test/premium-test.js ../modeller
node araclar/oynanabilir.js ../tanitim-74 --taslak --premium ../modeller
node araclar/kur.js --hepsi ../oyunlar --premium ../modeller
node araclar/kur.js --hepsi ../oyunlar --premium ../modeller --denetle
npm test
```

Tek oyun için `--hepsi ../oyunlar` yerine oyun klasörünü yazın. Toplu kurulum yalnız bulunan ve ayarı olan klasörleri işler. Çıktıdaki atlanan oyunları kontrol edin. Kurulumda yerel değişiklik varsa işlem durur. Kısmi kurulum diğer modüllerin sürümünü yükseltmez. Kilitteki `premium` alanı model özetlerini ve tanıtım sürümünü taşır. Kit dışındaki kabuklarda init, sonuç, kapatma ve reklamsız kullanım koşulları oyun koduna ayrıca bağlanmalıdır. Özel kabuklara genel Kit kopyalanmaz.

Kurulum, etkin mağaza hedeflerinin dosyalarını ekler. Yükleyici sadece geçerli platformun tanıtımlarını çağırır. Yayın kaydı veya kaynak modeli değişirse üretim ve kurulum yenilenir. Önceki hedef artık kapalıysa yüklenmez. Eski paket dosyaları silinmez. Taslakların mağaza adresi yoktur. Gerçek ağ ve cihaz kontrolünden önce gönderilmez.

### Kaynak ve doğrulama

- 31 GLB tahta, 3 özel nesne ve 1 özel yüzey dokusu kullanıldı. 12 oyunda yalnız ortak GLB pul ile yeni sahne vardır. `araclar/premium-sahneler.json` dosyasında bunlar `ortak-pul` olarak ayrılır. Kısa konumlar oyunun sadeleştirilmiş bir bölümüdür.
- Yeni model geldiğinde planın tahta ya da nesne yolunu değiştirin ve kamera yakınlığını, taş konumlarını ve dokuyu denetleyin. `kaynak.json` özgün dosyaların SHA-256 özetini içerir. Üretilen yüzeylerde özet geometriye aittir.
- Otomatik denetimler gerçek iPhone, Android, reklam ağı önizlemesi ve mağaza incelemesi yerine geçmez.
