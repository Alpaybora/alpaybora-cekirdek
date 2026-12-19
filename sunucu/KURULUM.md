# Alpaybora sunucusu: kurulum

Bu sunucu üç iş yapar:

1. **Satın alma doğrulaması.** Uygulama her alımda makbuzu `POST /dogrula?oyun=<id>` adresine yollar. Sunucu App Store ya da Google Play'e sorar; ürün ancak doğrulanınca oyuncuya verilir. Kulüp aboneliği burada oyuncu kimliğine yazılır.
2. **Arkadaşlar arası sohbet ve sesli görüşme buluşturması** (`wss://<adres>/ag`). Kurallar: yalnız birbirini ekleyen arkadaşlar, gönderen Kulüp üyesi, süzgeç, hız sınırı, şikayet, engelleme, kayıt silme. Ses iki cihaz arasında doğrudan akar; sunucu yalnız tarafları buluşturur.

3. **Çevrimiçi maç ve maç sohbeti** (aynı `wss://<adres>/ag`; `mac.js`, çekirdek 38). Sunucu hakemdir: kuralı oyunun kendi `logic.js` dosyası işletir (`kurallar/<oyun>.js`, `oyunlar.js`), zarı sunucu atar, tohum cihaza gitmez. Hızlı eşleşme (puanlı), oda kodu (arkadaşla, puansız), hamle süresi (üç kez dolan kaybeder), kopan oyuncuya 60 sn bekleme, rövanş. Maç içi yazışma ve sesli görüşme üç ücretli kademeyle açılır (aşağıda 9). Şimdilik yalnız Gulbaha'da açıktır; öteki oyunlar `MAC: false` kalır.

## 1. Gerekenler

- Node.js 22 ya da üstü, kalıcı disk (kayıt `veri/kayit.json`), https ve wss veren bir adres.
- **Tek kopya çalışır.** Süren maçlar, kuyruk ve odalar sunucunun belleğindedir; iki kopya açılırsa iki oyuncu ayrı kopyalara düşüp eşleşemez. Barındırmada örnek sayısı 1, otomatik ölçekleme kapalı.
- Seçilen barındırma (kullanıcı kararı, 15 Aralık 2026): hazır barındırma (Render, Railway ya da Fly). Üçü de WebSocket taşır. Uyumamalı (ücretsiz katmanlar boşta uyur; uyuyan sunucuda maç kopar) ve kalıcı diski olmalı: Render'da "Disk", Railway'de "Volume", Fly'da `fly volumes`. Diskin bağlandığı klasör `VERI_DIZINI` ile verilir.
- Apple ve Google anahtarları (aşağıda). Anahtarlar depoya girmez; yalnız barındırmanın gizli ortam değişkenlerine (Render "Environment", Railway "Variables", `fly secrets set`) ya da sunucudaki bir dosyaya konur.

## 2. Apple anahtarları (App Store Connect)

1. **Users and Access → Integrations → In-App Purchase** bölümünde bir anahtar oluştur. İndirilen `.p8` dosyası bir kez inebilir; sakla. Sayfadaki **Issuer ID** ve **Key ID** değerlerini not et.
2. Apple'ın kök sertifikası **Apple Root CA - G3**: `https://www.apple.com/certificateauthority/AppleRootCA-G3.cer`. İndir, sunucuya koy.
3. Her oyunun **Apple ID** numarası: App Store Connect → uygulama → App Information → Apple ID (yalnız rakam).

## 3. Google anahtarı (Play Console ve Google Cloud)

1. Google Cloud'da bir proje aç, **Google Play Android Developer API**'yi etkinleştir, bir **hizmet hesabı** oluştur ve JSON anahtarını indir.
2. Play Console → **Users and permissions** → hizmet hesabının e-postasını davet et. İzinler: **View financial data, orders and cancellation survey responses** ve **Manage orders and subscriptions**; oyunların hepsine.
3. İzin birkaç saat içinde geçerli olur. O zamana kadar doğrulama "ulaşılamadı" döner, alımlar bekler (kaybolmaz).

## 4. Ortam değişkenleri

| Değişken | Örnek | Açıklama |
|---|---|---|
| `PORT` | `8080` | Dinlenen kapı (TLS önündeki vekilde) |
| `VERI_DIZINI` | `/var/lib/alpaybora` | Kalıcı kayıt klasörü |
| `APPLE_ISSUER_ID` | `57246542-96fe-…` | App Store Connect, Issuer ID |
| `APPLE_KEY_ID` | `2X9R4HXF34` | Anahtar kimliği |
| `APPLE_KEY_P8` | `/etc/alpaybora/SubscriptionKey_2X9R4HXF34.p8` | `.p8` dosyasının yolu |
| `APPLE_ROOT_CA` | `/etc/alpaybora/AppleRootCA-G3.cer` | Kök sertifika (virgülle birden çok) |
| `APPLE_UYGULAMA_NO` | `hapis:6740000001,terstavla:6740000002` | Oyun kimliği ve Apple ID |
| `GOOGLE_HIZMET_HESABI` | `/etc/alpaybora/hizmet-hesabi.json` | Hizmet hesabı JSON anahtarı |
| `PAKETLER` | `hapis:com.alpaybora.hapis` | Yalnız paket kimliği `com.alpaybora.<id>` değilse |
| `YONETICI_ANAHTARI` | uzun, rastgele bir dize | Şikayet yönetimi için |
| `AD_IZINLERI` | `Alpaybora:<oyuncu-kimliği>` | Ayrılmış adları kullanabilecek oyuncular |
| `CLOUDFLARE_TURN_KEY_ID` | `a1b2c3…` | Cloudflare Realtime → TURN anahtarının kimliği (sesli görüşme aktarıcısı, aşağıda 9) |
| `CLOUDFLARE_TURN_API_TOKEN` | uzun bir dize | Aynı anahtarın API belirteci |
| `DOGRULAMASIZ_KABUL` | `0` | Yalnız deneme kurulumu: anahtarı olmayan mağazanın alımını doğrulamadan kabul eder. Yayında 0 kalır. |

**Dosya yerine içerik:** hazır barındırmalarda dosya koymak zahmetli olduğu için `APPLE_KEY_P8` `.p8` dosyasının içeriğini (`-----BEGIN PRIVATE KEY-----` ile başlayan metin; satır sonları `\n` yazılabilir), `GOOGLE_HIZMET_HESABI` JSON'un kendisini, `APPLE_ROOT_CA` sertifikanın base64 hâlini (`base64 -w0 AppleRootCA-G3.cer`) de alır.

Oyun listesi çekirdeğin `oyunlar.json` dosyasından okunur (`OYUNLAR` ile başka dosya verilebilir).

## 5. Çalıştırma

```
cd sunucu
npm install --omit=dev
npm start
```

Sınama: `npm test` (116 sınama; mağazaya gerçek istek yapmaz; maç sınamaları on beş tavla oyununun her birinde bütün maçları oynar, `test/oyunlar.test.js`). Kural dosyaları oyunlardan `node araclar/kural-esitle.js` ile kopyalanır; bir oyunun `logic.js`'i değişince yeniden koşulur. Sağlık: `GET /saglik`.

### Barındırmaya kurulum (Render, Fly, Railway)

Çekirdek deposunda üçü için hazır dosya vardır; hepsi aynı imajı kurar (`sunucu/Dockerfile`, bağlam deponun kökü: imaja yalnız `oyunlar.json` ve `sunucu/` girer, `.dockerignore`). İmaj `node` kullanıcısıyla çalışır, kalıcı disk `/veri` klasörüne bağlanır (`VERI_DIZINI=/veri`), sağlık denetimi `/saglik`.

- **Render:** Dashboard → New → Blueprint → çekirdek deposu. `render.yaml` tek örnekli bir web hizmeti (Frankfurt, Starter), 1 GB disk ve ortam değişkenlerini kurar; gizliler kurulumda sorulur, `YONETICI_ANAHTARI` kendiliğinden üretilir. Ücretsiz plan uyuduğu ve disk almadığı için en az Starter gerekir. Otomatik yayın kapalıdır (çekirdeğe her gönderimde sunucu yeniden başlamasın, süren maçlar kopmasın); yeni sürüm elle "Manual Deploy" ile.
- **Fly:** `sunucu/fly.toml` başındaki komutlar: `fly launch --no-deploy`, `fly volumes create veri --region fra --size 1`, `fly secrets set …`, `fly deploy … --ha=false .` (tek makine, uyumaz).
- **Railway:** New Project → GitHub deposu → çekirdek. `railway.json` Dockerfile'ı ve sağlık denetimini verir; hizmete bir Volume ekle, bağlama yolu `/veri`; Variables'a `VERI_DIZINI=/veri` ve anahtarlar. Replicas 1 kalır.

Kurulunca `https://<adres>/saglik` `{"ok":true}` döner; günlükte Apple, Google ya da TURN eksikse uyarı yazar.

## 6. Oyunlara bağlama

Sunucu ayakta ve anahtarlar girilmişken her oyunun `oyun/config.js` dosyasında:

```
SERVER: 'wss://<adres>/ag',
MAC: false,   // Gulbaha'da true (sunucuda kuralı olan oyun)
```

Doğrulayıcı adresi bundan türetilir (`https://<adres>/dogrula?oyun=<id>`). Farklıysa `STORE.validator` ile verilir. `YASAL.kosullar` alanına Kullanım koşulları sayfasının adresi yazılır (sohbet kuralları penceresinde ve Profil'de görünür); sayfanın kendi alan adında barındırılacak kopyası onaylanınca `yayin-sayfalari/kosullar/index.html` olur (TR + EN taslağı hazır, sahibin onayını bekliyor). Boş kalırsa Apple'ın standart sözleşmesi gösterilir; o, sohbet kurallarını içermediği için koşul sayfası yayından önce açılmalı.

**Sıra önemli:** sunucu anahtarlar girilmeden oyuna bağlanırsa alımlar doğrulanamaz ve bekler. Önce sunucu ve anahtarlar, sonra `SERVER`.

## 7. Şikayetleri yönetme

App Store 1.2 ve Google Play, şikayetlere zamanında bakılmasını ister. Günlük bakmak yeter.

```
curl -H "Authorization: Bearer $YONETICI_ANAHTARI" https://<adres>/yonetim/sikayetler
curl -X POST -H "Authorization: Bearer $YONETICI_ANAHTARI" -d '{"id":"<şikayet>","karar":"sustur","gun":7}' https://<adres>/yonetim/karar
```

Kararlar: `kapat` (şikayet yersiz), `sustur` (`gun` kadar; 0 süresiz), `yasak` (süresiz), `ac` (yaptırımı kaldır). 7 günde 3 ayrı kişiden şikayet alan hesabın sohbeti, karar verilene kadar kendiliğinden kapanır. Şikayette sunucunun gördüğü son 20 mesaj kanıt olarak durur.

## 8. Saklanan veri (gizlilik formları için)

- Oyuncu kimliği (cihazda üretilen rastgele kimlik), oyuncu adı, arkadaş kodu, arkadaş ve engel listesindeki kodlar.
- Satın alma kayıtları: işlem numarası, ürün, Kulüp aboneliğinin bitiş tarihi. Ödeme bilgisi yok.
- Mesajlar saklanmaz. Alıcı çevrimdışıyken en çok 7 gün bekler, iletilince silinir. Şikayet edilen hesabın son mesajları şikayetle birlikte tutulur.
- Ses ve görüntü sunucudan geçmez.
- "Çevrimiçi kaydımı sil" bunların hepsini siler (yapılan şikayetlerden şikayet edenin kimliği çıkar).
- Çevrimiçi puan (oyun başına), maç içi yazışmalar yalnız maç sürerken bellekte (şikayette son 20 yazı kanıt olarak kaydedilir). Maç sohbeti kademesi ve bitiş tarihi.

## 9. Maç sohbeti: kademeler, mağaza ve ses

Kullanıcı kararı (15 Aralık 2026): maç içi konuşma ve yazışma mağazada ücretli, üç aylık abonelik.

| Kademe | Ürün | Örnek fiyat | Oda (arkadaş) maçı | Hızlı eşleşme (tanımadığın rakip) |
|---|---|---|---|---|
| Bronz | `sohbet_bronz` | ₺29,99 / ay | yazı + ses | yok |
| Gümüş | `sohbet_gumus` | ₺59,99 / ay | yazı + ses | yazı (rakip kabul ederse) |
| Altın | `sohbet_altin` | ₺99,99 / ay | yazı + ses | yazı + ses (rakip kabul ederse) |

- **Kulüp şartı** (kullanıcı, 15 Aralık 2026): kademe yalnız Kulüp üyeliği sürerken geçerlidir; uygulama da kademeyi yalnız Kulüp üyesine satar.
- **Tanımadığın rakip yalnız rastgele** (hızlı eşleşme) gelir. Arkadaş listesinden biri doğrudan davet edilebilir (`davet`, `davet-yanit`; yalnız karşılıklı arkadaşa, oyunu açıkken, 1 dakika). Arkadaş maçı oda maçı sayılır.
- **Ayrılma cezası** (kullanıcı, 15 Aralık 2026): maçtan çekilen, kopup 60 sn'de dönmeyen ya da rakibinin isteğini (rövanş, yazışma, sesli görüşme, maç daveti) yanıtlamadan ayrılan oyuncuya sunucu `ceza` gönderir; tutarı istemci oyuncunun ligine göre keser (Basit 25, Orta 100, Zor 300, Usta 1000 akçe; sıfırın altına inmez) ve `ceza-ok` ile onaylar. Çevrimdışıyken kayıtta bekler, aynı oyuna dönünce verilir. Akçe cihazda tutulduğu için cihaz kaydını değiştiren biri cezadan kaçabilir; ceza caydırıcıdır, güvenlik önlemi değildir.
- **Rastgele maçta karşılıklı kabul:** yazışma ancak iki taraf da kabul edince açılır (`mistek`); reddedilen istek aynı maçta yinelenmez. Sesli görüşme çaldır / kabul et ile açılır.
- Yazmak için gönderenin kademesi yeter (kabul eden okur); sesli görüşmede iki tarafın kademesi de o maça izin vermelidir (değilse arayana "rakibin kademesi izin vermiyor" döner).
- Kademe mağaza makbuzundan bu sunucuda yazılır (`dogrulama.js`, `V.katman`); Kulüp üyeliğinden ayrı tutulur. Ürün kimliği önekli gelebilir (`com.alpaybora.gulbaha.sohbet_altin`): sondaki ad kademeyi verir.
- **App Store Connect:** Kulüp grubundan ayrı yeni bir abonelik grubu ("Maç sohbeti"), içinde üç ürün; grup içi sıra Altın > Gümüş > Bronz (yükseltme ve düşürme Apple'ca yönetilir).
- **Google Play:** üç abonelik ürünü (her biri aylık bir temel plan) ya da tek abonelik ve üç temel plan. Oyun ürün kimliğini istediği için üç ayrı ürün daha basittir.
- Kurallar arkadaş sohbetiyle aynıdır: 13 yaş altına kapalı (cihazda doğum yılı sorusu), süzgeç, hız sınırı, engel, şikayet (maç içinden "Şikayet et"), yaptırım. Rahatsız eden rakibin mesajları tek dokunuşla gizlenir.
- **Ses (TURN):** ses iki cihaz arasında doğrudan akar. Hazır barındırmalar UDP vermediği için TURN bu sunucuda çalışmaz; yönetilen Cloudflare TURN kullanılır (çekirdek 43, `turn.js`). Cloudflare Dashboard → Realtime → TURN Server → anahtar oluştur; kimliği ve API belirteci `CLOUDFLARE_TURN_KEY_ID` ve `CLOUDFLARE_TURN_API_TOKEN` olarak sunucuya girer. Uygulama görüşmeden önce sunucudan (`{t:'ice'}`) 6 saat geçerli bir kimlik ister; sunucu bunu yalnız Kulüp üyesine ya da sohbet kademesi olana verir, oyuncu başına önbellekte tutar, oyuncu kimliğini Cloudflare'a göndermez. Uygulamaya kalıcı parola gömülmez. Sunucuda TURN yoksa ya da yanıt 3 sn'de gelmezse oyunun `config.js` dosyasındaki `RTC.ice` (yalnız STUN) kullanılır; o zaman farklı ağlardaki (ör. mobil veri ile ev Wi-Fi) oyuncular çoğu zaman bağlanamaz.
- Mağaza beyanları: kullanıcılar arası iletişim (yaş derecelendirmesi formunda "Kullanıcı etkileşimi"), mikrofon izni (iOS `NSMicrophoneUsageDescription`, Android `RECORD_AUDIO`, ikisi de projelerde var), gizlilik etiketlerinde "Diğer kullanıcı içeriği" (mesajlar saklanmaz; şikayette kanıt olarak tutulur).

