# Yeni oyun reçetesi

Hedef: **iskelet, çarşı, ekonomi, eğitim çatısı, Oyun Ağı ve derleme ilk saatte hazır**; emek yalnız kurala, görünüme, derse ve açılışa gider. Ölçüt: yeni oyunda elle yazılan kod, oyunun toplam kodunun **%15'ini** geçmez.

## 0 · Hazırlık (kullanıcıyla, 10 dk)
- [ ] Oyunun yeri: masa listesindeki sıra ya da tavla sırası (izin gerektirmeyenlerden izin gerektirenlere).
- [ ] Hak durumu: bağımsız uygulaması var mı, izin gerekir mi; telifli ad/karakter/marka yok.
- [ ] Ad: özgün, **.com alan adı alınabilir**.
- [ ] Paket kimliği: `com.alpaybora.<id>` (Android ve iOS aynı).
- [ ] Depo: `Alpaybora/<Ad>` (özel) — kullanıcı açar; `oyunlar.json` ve `disiplin/OYUNLAR.md`'ye satır.

## 1 · İskelet (tek komut, 5 dk)
```bash
node araclar/kur.js yeni <id> --aile masa|tavla --ad "<Ad>" --hedef ../<id>
```
Şablondan gelir: `index.html` (sabit yükleme sırası), `config.js` (geliştirme anahtarları açık, `YAYIN:false`), `capacitor.config.json`, `.github/workflows` (derleme yalnız `[derle]`), `CLAUDE.md`, `TELIF.md`, `oyun.json`, boş `logic.js` / `game.js` / `dersler.js` / `giris-<id>.js`, `test/kural-test.js`. Ardından kurulum çekirdek + aile + varlıkları kopyalar ve kilidi yazar. Oyun ilk komuttan sonra açılır, çarşısı dolu, parası işler.

## 2 · Kurallar (asıl iş)
- [ ] `logic.js`: durum, geçerli hamleler, hamle uygulama, bitiş, puan. Saf JS.
- [ ] `test/kural-test.js`: elle seçilmiş durumlar + 1.000 rastgele oyun (geçersiz hamle yok, her oyun biter, puan tutarlı).
- [ ] Seviye farkları kuralın parametresidir (`stage` alanları), ayrı kod yolu değildir.

## 3 · Rakip
- [ ] `aiTurn`: güç seviyesi `stage`'den. Strateji öne çıkar, şans değil; gizlice ayarlanan rakip yok.

## 4 · Görünüm bağdaştırıcısı
- [ ] `game.js`: `GAME` nesnesi + `render`. Tahta, taş, sürükleme, efekt **aile motorundan** çağrılır; yalnız oyuna özel çizim burada.
- [ ] "3B" denince gerçek 3B tahta (aile motorunun `tahta3d`'si); düz doku yetmez.
- [ ] Uyarı ve bildirim yazıları **tahtanın dışında**: `Kit.toast` (ya da `Kit.not`) kullan, tahta (`#stage`) üstüne yazı, şerit ya da balon koyma. Çekirdek bunları tahtaya değmeyen boş yere yerleştirir (`Kit.yuva`). Oyunun kendi duyurusu varsa `Kit.toast`a yönlendir (kullanıcı, 17 Aralık 2026: "oynamayı engelliyor").

## 5 · Eğitim (zorunlu, oyunun ilk ekranı)
- [ ] `dersler.js`: adım adım öğreten dersler (ders motoru çalıştırır). İlk açılışta `settings.train = true`.
- [ ] Alıştırma modu ve aynı telefonda iki kişilik: ücretsiz, ödülsüz.

## 6 · Seviye ve lig
- [ ] `oyun.json` → `seviye.sablon` (hazır: 12 seviye / 4 lig; giriş ücreti, galibiyet şartı, ödül katı, masa payı şablondan).
- [ ] Oyuna özel sıkılaştırma yalnız sayılarla.

## 7 · Çarşı (kod yok)
- [ ] `oyun.json` → `carsi`: satılacak katalog kümeleri (etiketle).
- [ ] `GAME.yetenek` doğru: zarsız oyunda Zar sekmesi ve "zar" sözcüğü çıkmaz, taşa "Pul" denir.
- [ ] Oyuna özel yeni kozmetik gerekiyorsa önce `varliklar/` + katalog satırı.

## 8 · Açılış ve kimlik
- [ ] `giris-<id>.js`: oyuna özel açılış, en altta "Geliştirici Alpaybora".
- [ ] `game/ses/acilis.mp3`: oyuna özgü, heyecanlı ve meydan okuyan açılış müziği (kullanıcı kararı, 17 Aralık 2026). Tarif `araclar/acilis-muzik-uret.py`'ye eklenir: ötekilerde olmayan dizi, tempo, çalgı ve ezgi; uzunluk açılışın `sure` değeri. Çekirdek sahne öğesi (`...Splash`) gelince kendiliğinden çalar.
- [ ] Tavla oyununda pul ve zar sesleri Gulbaha'dakiyle aynı (kullanıcı kuralı, 19 Aralık 2026): çekirdeğin kayıtlı sesleri varsayılan kalır, oyuna özel pul ya da zar sesi yazılmaz (`npm run yayin` denetler).
- [ ] Simgeler (1024, 512, 180, SVG), açılış ekranı.

## 9 · Denetim
```bash
node ../alpaybora-cekirdek/araclar/kur.js . --denetle
node ../alpaybora-cekirdek/araclar/test/sozlesme-test.js .
npm test
```
- [ ] Dik ve yatık telefon ekran denetimi; küçük telefonda tam ekran.

## 10 · Gönderim ve derleme
- [ ] Her adım sonunda gönder (`[skip ci]`). APK/IPA gerekince iletiye `[derle]`.
- [ ] iOS: yalnız IPA hazırlanır; TestFlight/App Store yüklemesi, şifre, doğrulama, sözleşme kullanıcıdadır. Hesap: Alpay Bora Altıntaş.

## 11 · En son: diller
- [ ] Oyunun kendi metinleri için kalan diller (çekirdek metinleri zaten çevrili). `dil-test` geçer.

## 12 · Yayın
- [ ] `config.js`: `YAYIN: true` (test anahtarlarını tek anahtarla kapatır, günlükleri sunucu saatine bağlar).
- [ ] Gizlilik metni, mağaza metinleri, hak sahipliği beyanı (5.2.1 dersi), 512 dosya sınırı.
- [ ] Tanıtım kimliği (`TANITIM.md`): seride kullanılmamış bir kimlik, TR + EN mağaza yazıları, `tools/tanitim-gorsel.py` ile tanıtım seti (`araclar/tanitim/kur-tanitim.py`), oyuna özel ad kartı, `docs/tanitim-plani.md`.
- [ ] `OYUNLAR.md`'de durum "yayında", tarih.
