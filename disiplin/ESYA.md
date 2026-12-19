# Oyunların kaynak seçimi

Her oyunun mevcut oyun.json veya masalar.json ayarına sadece gerekli alanları ekleyin. İzkapan örneğinde mevcut seramik, renk-tas ve takim modülleri yerinde kalır.

```json
{
  "esyalar": ["avatar.camci", "avatar.hattat", "avatar.kutup", "tas.safir", "tas.kehribar"],
  "moduller": {"seramik": true, "otomatik": true}
}
```

- Seçim listesi yoksa yeni katalog kurulmaz. Piyon kullanan oyun piyon.fildisi seçebilir. Tüm koleksiyon gereken oyunlar mevcut toplu modülleri kullanabilir.
- Kaynak varliklar/secim/katalog.json. @seramik ile başlayan yollar kurulu pakete başvurur. Bu seçim seramik paketinin içeriğini küçültmez. Ayrı dosyalar yalnız seçilirse kopyalanır.
- Oyunun game/ozel/esya.json dosyası yerel kimlik, tr, en ve url taşır. Örnek `[{"id":"iz-muhru","tr":"İz mührü","en":"Trail seal","url":"ozel/iz-muhru.svg"}]`. Kurucu bu kaynakları değiştirmez. Kimlik oyun adıyla başlar. Mağaza ve kayıt için sıra numarası yerine kalıcı kimliği saklayın. Satın alınmış ürünlerin kimliğini silmeyin.
- Arayüz game/esya/katalog.json okur. Görsel yolları game klasörüne göredir. Katalog hak vermez, ekonomi ve oyun içi seçim ayrı kalır.
- Önce `node araclar/kur.js ../izkapan --fark` ardından kurulum ve `--denetle`. Seçimden çıkan dosya ancak önceki kilitle eşleşirse ortak esya dizininden kaldırılır. Yerel değişiklikte işlem durur.
- Otomatik güncelleme için her oyun bir kez otomatik modülünü kurup kilidi ve iş akışını kaydeder. Çekirdek main dalında sürüm 49 veya sonrası gerekli. Günlük 03.23 UTC ve elle tetikleme desteklenir. GitHub Actions çalışmalı ve varsayılan dala yazabilmeli. Sınamalar, sürüm veya kilit denetimi başarısızsa gönderim yapılmaz. İş akışı değişiklikleri yetkili kurulumla yapılır. Otomatik mağaza yayını yapılmaz.
- Standart ios-ipa.yml bulunan projelerde araç denetimi otomatik eklenir. Özel derleme düzeninde tools/ios-sdk.py --active ve arşiv oluşturulduktan sonra tools/ios-sdk.py --archive <arşiv yolu> komutlarını python3 ile çalıştırın. Hata durumunda yüklemeyi durdurun.

## GLB pul ve piyonlar · sürüm 50

`oyun.json` veya `masalar.json` içindeki mevcut seçimlere gerekli kimlikleri ekleyin. Babür'ün iki pulunu ve piyonunu kullanan bir oyun için örnek ayarlar

```json
{
  "esyalar": ["glb.pul.mughal", "glb.piyon.mughal"],
  "moduller": {"glb3d": true}
}
```

| Seçim | Kurulan modeller |
| --- | --- |
| `glb.pul.mughal` | A ve B renkleri |
| `glb.pul.mughal.a` | Yalnız A rengi |
| `glb.piyon.mughal` | Yalnız piyon |
| `glb.pul.*` | 57 çift ve 3 tek pul |
| `glb.piyon.*` | 39 piyon |

Tam liste `varliklar/secim/glb.json` dosyasındadır. Seçimler çakışırsa her dosya bir kez kurulur. Model seçmeyen oyuna GLB eklenmez. Oyun tahtaları ilgili oyunda kalır. Kaynaklar İzkapan'ın 7e7e21d sürümündeki modellerden alındı. Sonraki ortak değişikliklerin kaynağı bu depodaki `varliklar/secim/glb/` dizinidir.

Kendi GLB yükleyicisi olan oyunlar `glb3d` modülünü atlayabilir. Yükleyici Meshopt, WebP ve nicemlenmiş ağları desteklemelidir. Modülü seçen oyunlarda Three.js ve kod çözücü yerel olarak kurulur. Sahnenin Three.js sürümüyle uyum için `kit/vendor/three.module.min.js` kullanın.

```js
import {katalogAc} from './kit/glb3d.js';
const raf = await katalogAc();
const pul = await raf.yukle('glb.pul.mughal.a', 44);
const piyon = await raf.yukle('glb.piyon.mughal', 70);
sahne.add(pul, piyon);
```

İkinci parametre sahne biriminde pul çapı veya piyon yüksekliğidir. Taban Y=0 düzlemine oturur. Farklı klasör düzeninde `katalogAc(new URL('./oyun/game/', document.baseURI))` gibi oyun klasörünü verin. `raf.liste` yalnız kurulu modelleri içerir. Nesnelerin konumları bağımsızdır. Geometri ve malzemeler paylaşılır. Ayrı renk gerekiyorsa malzemeyi klonlayın. Sahne kapatılırken modelleri kaldırıp `await raf.kapat()` çağırın.

`npm test` seçimi ve kilit korumasını sınar. Chromium ve Python Playwright kuruluysa `python3 araclar/test/glb-browser.py` tüm modelleri yükler ve Babür takımını çizer.

## İki taraflı 2B tahtalar

`glb3d` etkinse `esyalar` listesine önce birinci, ardından ikinci oyuncunun modelini yazın. `await tasCifti()` bu iki modelden saydam PNG veri adresleri üretir. `await taslariBag()` bunları .stone ve .stone.red sınıflarına uygular. SVG için `await taslariBag(board)` çağrısı sonrası `window.glbTas(oyuncu, yaricap)` bir image öğesi verir. Oyuncu 1 ilk modeli, -1 ikinciyi kullanır. WebGL yoksa oyun kendi çizimiyle devam eder.

Tavla ailesinde `ek` listesine `babur` eklenince mevcut s3.json paketine mughal_a ve mughal_b eklenir. İki önizleme img/pul/r dizinine kurulur. Mağaza ve fiyat oyun tarafından belirlenir.

## 3B tahtalar · sürüm 56

Masa oyunlarının tahtası gerçek 3B olarak çekirdekte üretilir; biçim oyunda kalır (tanım), malzeme ve kurulum ortaktır.

1. **Tanım (oyunda)**: `tools/tahta3b.js` kurallardan (`logic.js`) ve çizim ölçülerinden (`game.js`) `tahta3b.json` yazar; `--denetle` npm test'te. Birim: tahtanın dış eni 1, merkez 0,0, y aşağı (SVG gibi). Alanlar: `tur` (kare | kesisim), `boyut`, `kose`, `cerceve`, isteğe bağlı `dis` (haç, elmas, üçgen inli biçim), `hucreler` [{id, p: dört köşe, r: 1 ise ikinci malzeme}], `noktalar` [{id, p}], `cizgiler` [[a, b]], `yaylar` [{m, r, a0, a1}], `ozel` (işaret, oluk, kapı). Kimlikler oyunun `data-cell` sırasıdır. Örnekler: `araclar/masa3b/ornek/`.
2. **Üretim (çekirdekte)**: `python3 araclar/masa3b/uret.py ../<oyun>/tahta3b.json --katalog` → `varliklar/secim/glb/tahta/<oyun>.<a-e>.glb`, `onizleme/`, `<oyun>.tanim.json`, `<oyun>.yerler.json`, `glb.json` satırları. İmza stili `araclar/masa3b/malzeme.json` → `imza.<oyun>` (yoksa A).
3. **Oyunun ayarı**: `moduller: {"glb3d": true, "masa3b": true}`, `esyalar: [..., "glb.tahta.<oyun>"]`; `index.html`'de `kit/masa3b-set.js` logic.js'ten önce. Bu üçünü ve npm test denetimini `node araclar/masa3b/oyuna-kur.js ../<oyun> [--uret]` yapar (`--uret`: 2. adım ve kurulum).
4. **game.js**: `SETS = Object.assign(Masa3B.setler('<oyun>', {imza, ad, aciklama, renk, fiyat, swatch, vars}), eski setler)`; `build()` içinde seçili setin `t3b` kimliği için `Masa3B.resim(id, yeniden çiz, en)` adres verirse çerçeve, yüz ve çizgiler yerine `Masa3B.image(url, cx, cy, tahtanın SVG eni, [en, boy])` konur; adres yoksa SVG tahtası (setin `vars` renkleriyle) kalır. Resim tanımın dış kutusunu kaplar.
5. **Çarşı**: beş set "Tahtalar" sekmesinde; imza 0 inci (yeni oyuncunun varsayılanı), öteki dördü `fiyat` inci. Kimlikler kalıcıdır (`t3b-<harf>`); satılmış kimlik silinmez.
6. **Açılış sahnesi**: `import {tahtaYukle} from './kit/masa3b.js'` → three.js nesnesi (taban Y=0, eni 1), `userData.yerler` taşların konumu.

Sınama: `npm test` (masa3b-test.js). Oyun tarafı: oyunun `npm test`'i, `kur.js --denetle`.

## Arka zemin ve Çarşı sekmeleri · sürüm 58

Arka zemin (masanın dışındaki ekran zemini) `masa-zemin` modülüdür: oyunun ayarına `"masa-zemin": true`, index.html'de game.js'ten önce `<script src="game/masa-zemin.js">`, mount içinde `MasaZemin.kur({ kayit, kaydet, ode, hepsi, vip, vipGoster, img, olc, sonra })`. Görseller `varliklar/masa/tintema-basvuru/img/zemin/` klasöründen `game/img/zemin/` altına kurulur; yeni zemin oraya ve `masa-zemin.js` içindeki ZEM satırına eklenir. Çarşı'da `['zemin', 'Arka zemin']` sekmesi, Koleksiyonum'da aynı kimlik: oyun raf vermezse çekirdek `MasaZemin.raf()` koyar.

Her eşya türü ayrı sekme olduğunda: `GAME.shopSerit: true` (yana kayan tek şerit), tahtalar kendi raflarındaysa `GAME.shopTumTahta: false`, Koleksiyonum için `GAME.sahipCats` + `GAME.sahipCat(kimlik)`. `ifade` sekmesi raf vermezse `Kit.ek.raf()` (Koleksiyonum'da `Kit.ek.sahipRaf()`) gelir. Bu alanları vermeyen oyun eskisi gibi davranır.
