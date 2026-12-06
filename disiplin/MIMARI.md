# Mimari: dört katman, tek ortak depo

## Neden yeni mimari (29 Kasım 2026 durumu, ölçülmüş)

| Bulgu | Ölçüm | Sonuç |
|---|---|---|
| Hapis'in `game.js`'i Gulbaha'nınkinin kopyası | Satırların **%96**'sı aynı (336 KB ve 340 KB) | Tavla görünümündeki her düzeltme her tavlaya elle işleniyor ("oyunlara ayrı ayrı uygulanan game.js değişiklikleri" listesi bunun belirtisi) |
| Aynı çekirdek (kit) iki ortak depoda | `masalar` ve `tavlalar`: 13 dosya aynı, **5 dosya ayrışmış** (`shell.js`, `native.js`, `olcum.js`, `vip.js`, `ek.css`) | Bir iyileştirme iki kez taşınıyor, sürümler kayıyor |
| Tintema çekirdeğin dışında | Tek dosya `app.js` **356 KB**; kit'i kullanmıyor, yalnız Oyun Ağı kurulu | Çarşısı (8 sekme, kampanya, OZ, anlatıcı, hediye teklifi) başka oyuna kurulamadı; `CEKIRDEK.md`'deki kod parçalarıyla elle taşınmaya çalışıldı |
| Oyun Ağı dosyası | En az 3 ayrı kopya (`tavlalar/kit`, `masalar/js`, `tintema/www/js`) | Oyun kataloğu elle eşitleniyor |
| Yerleşim düzeni | 4 farklı yol (`oyun/kit`, `kit`, `www/kit`, `www/js`), 2 betik (`kur.js`, `kur.py`), 3 ayar dosyası (`masalar.json`, `tavla-ortak.json`, kilit) | Her oturum düzeni baştan öğreniyor |
| Bilgi | Proje hafızası, `CEKIRDEK.md`, `GULBAHA-DENEYIM.md` (proje belgesi), oyunların `docs/` klasörleri | Deneyim tek yerde değil |

Kök neden: **çekirdek (kit) iyi tasarlanmış bir eklenti arayüzüne (GAME) sahip, ama iki katman eksik**: aynı ailedeki oyunların ortak görünüm motoru (aile katmanı) ve koddan ayrılmış varlık/çarşı verisi. Eksik katmanlar yüzünden ortak olan şey ya oyunun `game.js`'ine ya da ikinci bir depoya kopyalandı.

## Dört katman

```
 L3  OYUN        logic.js · game.js (bağdaştırıcı) · dersler.js · giris-<id>.js · oyun.json
       │ yalnız aşağıyı çağırır
 L2  AİLE        tavla/  (24 hane, pul yığını, zar, toplama alanı, yatık/dik yerleşim, adlar)
                 masa/   (üçgen-kare-altıgen ızgara, taş/piyon, sürükle-bırak, kaydır-yakınlaş, 2,5B/3B tahta)
       │
 L1  ÇEKİRDEK    kabuk · ekonomi (akçe/inci) · çarşı motoru · profil · seviye/lig · ders motoru
                 günlükler (hediye, görev, bulmaca, Hemen oyna) · VIP/Kulüp · reklam · ödeme · ölçüm
                 imzalı kayıt · tek yönlü saat · çevrimiçi · Oyun Ağı · i18n · ses · anlatıcı
 ─────────────────────────────────────────────────────────────────────────────────────
 L0  VARLIK      katalog/*.json + görseller + 3B paketler + istemler   (kod değil, veri)
```

Kural: **bir üst katman alttakini çağırır; alttaki üsttekini adıyla bilmez.** Çekirdek ailenin ve oyunun yalnız sözleşmede (`SOZLESME.md`) tanımlı kancalarını çağırır.

### Çarşı neden veri olmalı (Tintema dersi)
Çarşının ekranı (sekmeler, kartlar, satın alma, kampanya etiketi, "yeni" rozeti, hediye denemesi) **motordur** ve çekirdekte bir kez yazılır. Satılan şeyler (tahta, pul, zar, taş seti, ıstaka, masa, zemin, avatar, anlatıcı sesi) **katalog satırıdır**. Bir oyun çarşısını kod yazarak değil, `oyun.json` içinde hangi katalog kümelerini sattığını söyleyerek kurar. Sekmeler `GAME.yetenek`'ten türer (zar yoksa Zar sekmesi ve "zar" sözcüğü çıkmaz; ıstaka yoksa Istaka sekmesi çıkmaz).

## Hedef depo düzeni

Ortak depolar (`masalar`, `tavlalar`) **tek özel (private) depoda** birleşir: `Alpaybora/alpaybora-cekirdek`.

```
alpaybora-cekirdek/
  disiplin/                bu belgeler (hafıza)
  cekirdek/                L1: her oyunda bayt bayt aynı
    kit/                   core, shell, economy, ui, i18n, native, olcum, vip, net, ek, foto, grid, ai, gorsel25
    carsi/                 motor.js, kampanya.js, hediye.js, sureli.js, oz.js (özel masa), anlatici.js
    gunluk/                hediye, gorev, bulmaca, hemen-oyna
    ders/                  ders-motoru.js (eğitim zorunlu olduğu için çekirdekte)
    ag/                    alpaybora-network.js, ag_yerel.py, oyunlar-katalogu.json (tek kopya)
    lang/                  çekirdek metinleri (48+ dil)
  aileler/
    tavla/                 tavla-motoru.js, tavla.css, gorunum.css/js
    masa/                  masa-motoru.js, izgara-ucgen/kare/altigen.js, tahta25d.js, tahta3d.js, masa-duzen.*
  varliklar/
    katalog/               tahta.json, pul.json, zar.json, tas.json, istaka.json, masa.json, zemin.json, avatar.json, ses.json
    ortak/ tavla/ masa/    görseller (WebP), 3B paketler (JSON; .glb yayınlanmaz)
    istemler/              görsel üretim istemleri (aynı tarzda yeni görsel buradan)
  sablon/
    tavla/ masa/           yeni oyun iskeleti (index.html, config.js, capacitor, workflows, CLAUDE.md, oyun.json, boş logic/game/dersler)
  araclar/
    kur.js                 tek kurulum betiği (yeni, kur, --denetle, --al, --hepsi)
    test/                  kur-test, sozlesme-test, dil-test, katalog-test
  oyunlar.json             bütün oyunların kaydı (tek yer)
  SURUM · DEGISIKLIKLER.md · TELIF.md
```

## Hedef oyun deposu düzeni

```
<oyun>/
  oyun.json                kimlik, aile, yetenekler, satılan katalog kümeleri, ürün öneki
  cekirdek.kilit.json      kur.js yazar: hangi dosya hangi sürümden, özeti ne
  CLAUDE.md                3 satır: "önce alpaybora-cekirdek/disiplin/00-OKU-BENI.md"
  TELIF.md
  www/
    index.html             şablondan; yükleme sırası sabit (aşağıda)
    config.js              anahtarlar: DEV_TOOLS, HEPSI_ACIK, YAYIN, ADS_TESTING, OLCUM_RIZA, STORE…
    cekirdek/ aile/ varlik/   ← KUR ÇIKTISI. Elle dokunulmaz; --denetle farkı yakalar.
    oyun/
      logic.js game.js dersler.js giris-<id>.js oyun.css lang/
  test/                    kural sınaması (logic.js tek başına), ekran sınaması
  android/ ios/ .github/workflows/   şablondan; derleme yalnız [derle]
```

`www/` Capacitor'ın web klasörüdür; bütün yeni oyunlar bunu kullanır. Eski oyunlar geçiş bitene kadar `oyun.json` → `yollar` ile kendi düzenlerini bildirir.

### Sabit yükleme sırası (index.html)
```
cekirdek/kit/*.css → aile/*.css → oyun/oyun.css → aile/gorunum.css
config.js → cekirdek/lang/<dil>.js → oyun/lang/<dil>.js
cekirdek/kit/core.js … shell.js → cekirdek/carsi, gunluk, ders, ag
aile/<aile>-motoru.js → oyun/logic.js → oyun/game.js → oyun/dersler.js → oyun/giris-<id>.js
aile/gorunum.js
```

## Dağıtım biçimi: neden kopya + kilit
Oyunlar derleme adımı olmayan düz HTML/JS (Capacitor `www/`). npm paketi ya da git alt modülü telefonda, bulut oturumunda ve derlemede ek karmaşa getirir. Bu yüzden ortak dosyalar **kopyalanır ama kilitlenir**: `kur.js` her dosyanın özetini `cekirdek.kilit.json`'a yazar, `--denetle` oyunun içinde değiştirilmiş ortak dosyayı hata sayar. Oyun deposu tek başına derlenir, çevrimdışı çalışır; tek doğruluk kaynağı yine ortak depodur.

`kur.js` bugünkü iki betiğin yeteneklerini birleştirir: modül/hedef eşleme ve kilit (`masalar/kur.js`), yedek alma, `?v=N` artırma, 512 dosya sayımı, `vitrin.js` ad satırını koruma (`tavlalar/kur.py`).

## Sürümleme
- Ortak depo: `SURUM` tam sayı; her değişiklikte +1, `DEGISIKLIKLER.md`'de "Kurulduğu yerler" satırıyla.
- Sözleşme: `GAME.api` (şu an hedef 2). Çekirdek, desteklemediği `api`'yi açılışta yüksek sesle reddeder.
- Yayındaki oyun: ortak sürüm kurulduğunda oyunun kendi sürüm notu da yazılır; mağaza sürüm numarası yalnız yayına çıkarken artar.
