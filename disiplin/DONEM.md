# Dönem vitrini: güncel tasarımlar

Güncel bir olaya, mevsime ya da akıma yönelik tahta, pul, zar ve avatarlar belli tarihler arasında satılır, sonra satıştan kalkar, yerine yenisi gelir. Oyun koduna dokunulmaz; tek dosya bütün tavlalara gider.

## Dosyalar
- `game/donem.js` — **veri**: dönemlerin listesi (`window.GB_DONEM`). Yeni dönem buraya eklenir.
- `kit/donem.js` — **motor**: dönemleri çarşıya koyar, tarihe göre açar/kapar, "Öne çıkan" sekmesinin başına dönem rafını ekler.
- İkisini de `kur.py` kurar; `index.html`'de `game/vitrin.js`'ten hemen sonraya kendisi yazar.

## Altın kurallar
1. **Satın alınan hiçbir şey kaybolmaz.** Dönem bitince öğe satıştan kalkar; alan oyuncu kullanmaya devam eder ("satıştan kalktı, sende kalır"). Bu yüzden biten dönem listeden **silinmez**, satırı yerinde kalır (arşiv).
2. **Kimlik kalıcıdır.** Dönem `id`'si ve öğe anahtarları yayına çıktıktan sonra değiştirilmez, başka şeye verilmez. Öğe kimliği `dn_<dönem>_<anahtar>` olarak oluşur.
3. **Gerçek tarih, sahte baskı yok.** Kartta bitiş tarihi yazar ("31 Aralık tarihine kadar"). Sahte geri sayım, "son 3 tane" gibi sahte kıtlık yok.
4. **Telif temiz.** Esinlenilen oyunun, filmin ya da markanın adı, logosu, karakteri, yazı tipi, tanınır simgesi (ör. aranma yıldızları), haritası kullanılmaz. Havası verilir, kendisi kopyalanmaz (App Store 5.2.1 dersi).
5. **Taslak önce.** Yeni dönem `taslak: true` ile eklenir; yalnız `DEV_TOOLS` açık yapıda görünür. Onaydan sonra `taslak` satırı kaldırılır.
6. Tarihler oyuncunun yerel günüdür, iki uç dahil. Saat tek yönlü (`Kit.now`): saati geri alıp biten dönemi açmak işe yaramaz.

## Yeni dönem eklemek (adım adım)
1. `game/donem.js` listesine bir nesne ekle (örnek dosyanın içinde: `neon1`). Alanlar: `id`, `ad {tr, en}`, `aciklama {tr, en}`, `bas`, `bit`, `taslak`, ve `tahta` / `pul` / `zar` / `av` / `zem` grupları. Biçimler dosyanın başında yazar.
2. `python3 hepsi.py ~/tavla-oyunlari --kur` ya da her oyun için `python3 kur.py ../<oyun>`.
3. Sınama: `node araclar/test/donem-test.js` (tarayıcısız, her npm test'te) ve `python3 tools/donem-sinama.py ../<oyun>` (açık, biten, başlamamış, taslak, satın alma sonrası bitiş) — bkz. aşağıdaki kontrol listesi.
4. Onay → `taslak` kaldır → kur → gönder (`[skip ci]`). Mağaza sürümüne bir sonraki derlemeyle girer; web sürümünde hemen.

## Çarşıda zaten olan öğeyi döneme bağlamak (`mevcut`)
Tasarım önceden çarşıya eklenmişse yeniden çizilmez; dönem nesnesine `mevcut: { av: [...], pul: [...], zar: [...], tahta: [...] }` yazılır (kimlikler aynen).
- Dönem açıkken: öğe dönem rafında, adında ⏳, açıklamasında bitiş tarihi.
- Dönem bitince: tek tek satıştan kalkar (`pk`: yalnız pakette) ve öneri havuzlarına (günün tanıtımı, hediye) girmez. **Alan oyuncuda ve öğeyi içeren paketlerde kalır**; paketlerin içeriği değişmez.
- Başlamamış ya da taslak dönemde öğe bugünkü gibi satılmaya devam eder.
- Bunun için oyun `GAME.aks`'i verir (her tavlanın `game.js`'inde `aks: AKS,` satırı, 29 Kasım 2026).

İlk dönem: `neon2026` "Neon gece" (29 Kasım – 31 Aralık 2026): Neon Hacker ve Neon Android avatarları ile avatarlı pulları. Güncel bir açık dünya oyununun çıkışına denk gelir; o oyunun adı, logosu ya da karakteri kullanılmaz, görseller özgündür.

## Masa zemini (tahtanın arkası, `zem`; 17 Aralık 2026)
- Biçim: `zem: { <anahtar>: { ad, aciklama, a, b, bg, img, fx, fiyat } }`. `a`/`b` kodla çizilen yedeğin iki rengi ve masa rengi; `bg` yedeğin üstüne ek CSS; `img` `game/img/zemin/dn_<dönem>_<anahtar>.webp`; `fx` canlı katmanlar (oyunun `parilti`, `mum`, `toz`, `duman`, `yildiz`, `su`; motorun `kar`).
- Görsel gelmeden de satılabilir: yedek görünür. Görsel gelince `python3 araclar/donem-zemin.py <dönem> <klasör>` (1200 px kare, WebP kalite 80) → kur → gönder; veri değişmez.
- Oyunda gerekli tek satır: `game.js`'te ZEM tanımından sonra `Object.assign(ZEM, GV.ZEM || {});`. Yoksa zemin kataloğa girmez (`node araclar/test/donem-test.js <oyun klasörü>` denetler).
- İstem biçimi: `varliklar/tavla/istemler/Gulbaha_Arka_Zemin_Istemleri.md` kuralları (tam tepeden, kare, ortası sakin). Örnek: `Yilbasi_Zemin_Istemleri.md`.
- İkinci dönem: `yilbasi2026` "Yılbaşı" (18 Aralık 2026 – 7 Ocak 2027, 17 Aralık'ta onaylandı): Yılbaşı gecesi ve Karlı dağ evi zeminleri.

## Görselli dönem öğeleri ve dönem hediyesi (çekirdek 67, 20 Aralık 2026)
- Dönem öğesi gerçek görselli olabilir: tahta `{ img, kucuk, frame, field, a, b, tbl, acc, fiyat }` (yerleşim ailenin ortak ölçüsü `GBV.CGEO`; çerçevenin iç kenarı ölçülüp `GBV.OLCU.ust / alt` tablosuna dönem kimliğiyle yazılır: `araclar/tahta-olcum/OKU.md`), pul `{ img: [açık, koyu], c }`, zar `{ img: 'game/img/zar/<ad>_', c }`. Görseller `game/img/...` altına girer; pul 256 karede 225 çap, zar 160 kare, saydam zemin (`araclar/yilbasi-hazirla.py` örnek).
- `hediye: { gun, oge: { tahta, pul, zar, zem: <öğe anahtarı> }, mesaj: { tr, en }, bitti: { tr, en } }`: dönem açıkken oyunu açan her oyuncuya (yeni ya da eski) öğeler bir kez verilir ve takılır; önceki seçim kayda yazılır. `gun` gün sonra yalnız hediye olarak verilenler geri alınır, oyuncunun önceden sahip olduğu kalır, önceki seçim geri gelir. Hediye süresince öğe "sahip" göründüğü için satın alınamaz; süre bitince dönem hâlâ açıksa çarşıdan alınır.
- Veriliş bildirimi açılış, eğitim ve açık pencere bitene kadar bekler; görülene kadar her açılışta sırada kalır. Ortak bildirim şeridinde çıkar (oyun alanının dışında).
- Kayıt: `p.rec.dnH[<dönem>] = { bit, ver, once, gor, son }`. Dönem ve öğe kimliği gibi bu kayıt da kalıcıdır: hediyesi verilmiş bir dönemin `hediye` satırı silinmez (silinirse süresi dolan takım geri alınmaz).
- Önizleme yapısında (TUM_ESYA) oyuncu her şeye sahiptir: takım takılır, geri alınacak bir şey olmaz.

## Dönemi erken bitirmek / değiştirmek
- Erken bitirmek: `bit` tarihini öne çek. Öğe silinmez.
- Yerine yenisini koymak: yeni bir dönem nesnesi ekle (yeni `id`). Eskisi arşivde kalır.
- Aynı tasarımı yeniden açmak ("geri döndü"): aynı dönemin tarihlerini değiştirmek yerine yeni `id`'li dönem, aynı renklerle; ya da `bas`/`bit`'i yeni aralığa taşı (kimlik aynı kalır, sahipler etkilenmez).

## Sınama kontrol listesi
- [ ] Açık dönem: öğeler satışta, tahta lig/VIP'ten hemen sonra, ad ⏳ ile, açıklamada bitiş tarihi
- [ ] "Öne çıkan" sekmesinde dönem rafı; öteki sekmelerde yok
- [ ] Satın alma inci düşürür, sahiplik yazılır
- [ ] Dönem bitince: alınanlar yüklü ve kullanılıyor, alınmayanlar görünmüyor, raf yok
- [ ] Başlamamış dönem ve taslak (mağaza yapısında) görünmüyor
- [ ] Sayfa hatası yok; dik telefonda ekran

## Sınırlar (bilinen)
- Tahtalar renk/desen tahtasıdır (vitrin.js'teki dünya salonları gibi). Görselli 3B tahta (fotoğraf dokulu) dönem olarak eklenecekse oyunların `game.js`'indeki 3B tahta yolu gerekir; o ayrı iştir.
- Pul, zar ve avatar raflarında dönem öğeleri rafın sonunda durur; öne çıkarma dönem rafıyla yapılır.
- Masa oyunları (masalar) bu motoru henüz kullanmıyor; birleşik çekirdekte (`GECIS-PLANI.md`) çarşı motoruna taşınacak.
