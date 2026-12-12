# Alpaybora sunucusu: kurulum

Bu sunucu iki iş yapar:

1. **Satın alma doğrulaması.** Uygulama her alımda makbuzu `POST /dogrula?oyun=<id>` adresine yollar. Sunucu App Store ya da Google Play'e sorar; ürün ancak doğrulanınca oyuncuya verilir. Kulüp aboneliği burada oyuncu kimliğine yazılır.
2. **Arkadaşlar arası sohbet ve sesli görüşme buluşturması** (`wss://<adres>/ag`). Kurallar: yalnız birbirini ekleyen arkadaşlar, gönderen Kulüp üyesi, süzgeç, hız sınırı, şikayet, engelleme, kayıt silme. Ses iki cihaz arasında doğrudan akar; sunucu yalnız tarafları buluşturur.

Çevrimiçi maç bu sunucuda yoktur. Oyunların `config.js` dosyasında `MAC: false` kalır; maç ve izleme düğmeleri görünmez.

## 1. Gerekenler

- Node.js 22 ya da üstü, kalıcı disk (kayıt `veri/kayit.json`), https ve wss veren bir adres (barındırma kararı senin: kalıcı diski olan herhangi bir Node barındırması ya da sanal sunucu olur).
- Apple ve Google anahtarları (aşağıda). Anahtarlar depoya girmez; dosya olarak sunucuya konur.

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
| `DOGRULAMASIZ_KABUL` | `0` | Yalnız deneme kurulumu: anahtarı olmayan mağazanın alımını doğrulamadan kabul eder. Yayında 0 kalır. |

Oyun listesi çekirdeğin `oyunlar.json` dosyasından okunur (`OYUNLAR` ile başka dosya verilebilir).

## 5. Çalıştırma

```
cd sunucu
npm install --omit=dev
npm start
```

Sınama: `npm test` (28 sınama; mağazaya gerçek istek yapmaz). Sağlık: `GET /saglik`.

## 6. Oyunlara bağlama

Sunucu ayakta ve anahtarlar girilmişken her oyunun `oyun/config.js` dosyasında:

```
SERVER: 'wss://<adres>/ag',
MAC: false,
```

Doğrulayıcı adresi bundan türetilir (`https://<adres>/dogrula?oyun=<id>`). Farklıysa `STORE.validator` ile verilir. `YASAL.kosullar` alanına Kullanım koşulları sayfasının adresi yazılır (sohbet kuralları penceresinde ve Profil'de görünür).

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
