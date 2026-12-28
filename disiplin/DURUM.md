# Durum özeti (yeni oturumda önce bunu oku)

Son güncelleme: 28 Aralık 2026. Kısa tutulur; her önemli işten sonra güncellenir. Ayrıntı: `DEGISIKLIKLER.md`, oyunların `docs/yayin.md`.

## Çekirdek
- SURUM 116 (28 Aralık 2026) · Mağaza hazırlığı ve simge betikleri `araclar/magaza/`. Oyunlara giden dosya değişmedi.
- SURUM 99 (23 Aralık 2026) · `HEDIYE_TAKMA` (Limuzin'in ilk sahnesi yat). Limuzin, Gulbaha ve Ters Tavla'ya kuruldu; ötekilerde görünür fark olmadığından sonraki dağıtımla gider.
- SURUM 98 (23 Aralık 2026) · Bütün cihaz boyları ve eski sürümler: iOS 15'te görünmeyen tavla tahtası düzeldi, `cihaz-sina.py` eklendi. 48 oyun Chromium 103, 106 ve güncel Chrome'da 19 boyda sınandı; gerçek eski cihaz denemesi bekliyor.
- SURUM 97 (23 Aralık 2026) · Düşen 3B çizici geri gelir (`Kit.dus3B`); İzkapan hep 3B. Kullanıcı isteğiyle gönderildi ve oyunlara kuruldu; gerçek telefonda arka plan denemesi bekliyor.
- SURUM 96 (23 Aralık 2026) · İzkapan'ın özgün kuralı Oyun Ağı anlatımına girdi; kullanıcı onayıyla gönderildi ve oyunlara kuruldu.
- SURUM 95 (22 Aralık 2026) · Kullanıcı onayıyla gönderildi. Canlı masalar ve canlı zeminler 27 masa oyununda; kardeş oyun görevleri bütün kit oyunlarında; ALPGAMMON çevrimiçi özel zar (sunucu denetimli, `SERVER` boş); Bezik 3B açılış ve müzik. Gerçek telefonda ve iki kurulu uygulama arasında denenmedi. Mağazalara gönderim yapılmadı (kullanıcı: şimdi değil).
- Mağaza uyarısı: App Store'daki Gülbaha 1.0.7 çevrimiçi oyunla görünüyor, depodaki `main` ise çevrimiçi kapalı; mağaza derlemesinin kaynağı depoda bulunamadı. Yeni sürüm göndermeden önce bu kaynak bulunmalı.
- SURUM 74 (21 Aralık 2026) · 47 oynanabilir tanıtımda yerel 3B görünüm. 12 sahnede oyuna özel kaynak eksik. Kurulum, kapsam ve sınamalar `REKLAM.md` içinde. Mağaza dağıtımı yapılmadı.
- SURUM 73 (21 Aralık 2026) · 47 oyun için oynanabilir tanıtımlar ve marka görünümü. `npm run oynanabilir -- ../tanitim-73 --taslak` komutu önizlemeleri, uygun ağ çıktılarını ve ayrı Google taslaklarını üretir. Canlı dağıtım, özel kabuk bağlantıları ve cihaz onayı bekliyor.
- SURUM 68 (21 Aralık 2026) · Oynanabilir reklamlar, 46 oyun için kısa senaryo, Kit maç sonu bağlantısı ve ağ çıktıları. Ayrıntılar `REKLAM.md` içinde. Oyun depolarının sürüm geçişi ve fiziksel cihaz testleri bekliyor. Tintema ve Zincirleme Makine kendi sonuç ekranlarından izin ve gösterim çağrısı yapmalı.
- SURUM 65 (20 Aralık): ALPGAMMON kaydı. Kullanıcı onayıyla gönderildi ve on altı tavla oyununa kuruldu (20 Aralık). Denetim: `node araclar/kur.js <oyun> --denetle`. Masa oyunları ayrı (`OYUNLAR.md`).
- SURUM 66 (20 Aralık): Zincirleme Makine (kendi kodlu fizik bulmacası, `kurulum: kendi`) için seçili modüller `uyum`, `ortak-ses`; Oyun Ağı'na gizli kayıt, açılış müziği tarifi, `SESLI:false` denetimi. Kullanıcı onayıyla gönderildi. Oyunun GitHub deposu henüz yok (Alpaybora/zincirleme açılınca proje oraya gider).
- Başka oturumlar da çekirdeğe yazıyor: işe başlamadan `git pull --rebase`, `SURUM` çakışırsa numara yeniden verilir.
- Çekirdek 45: her oyuna kendi açılış müziği. 46: uyarı ve bildirimler tahtanın dışında. 53: güncelleme bilgisi uygulama içinde. 55: çevrimiçi maç on beş tavla oyununda.
- Çevrimiçi maç (sunucu hakem) on beş tavla oyununda hazır; sunucu kurulu değil (`sunucu/KURULUM.md`), hepsinde `SERVER` boş, `MAC: false`. Sınama: `cd sunucu && npm test`, `python3 araclar/cevrimici-sina.py <oyun>`. Gerçek cihazda ve barındırılan sunucuyla denenmedi.

## Masa oyunları (27)
- 28 Aralık 2026: 27'si de Aşama 6'da: Android ve iOS projeleri, mağaza ayarları, simgeler, yazılar (TR + EN), görseller, ürün listeleri depolarında; `npm test` ve `npm run yayin` temiz. Tintema yayında, İzkapan ayrı (aşağıda).
- Yapılmadı: Android/iOS derlemesi, gerçek telefon denemesi. Sahipte: paket kimliği onayları, mağaza kayıtları, ürünler, imza, AdMob, gizlilik sayfasını herkese açmak (oyunların `docs/yayin.md`).

## Tavla oyunları (16)
- **ALPGAMMON (20 Aralık):** on altıncı oyun, `Alpaybora/alpgammon`. Özel zarlı tavla (v0.5.6 prototipinden). Kod ve mağaza malzemesi hazır (ekran görüntüleri, "Atölye" tanıtım seti, ürünler, reklam animasyonu istemi; açılışın önünde stüdyo logosu videosu, yalnız bu oyunda). Eksik: insan denemeleri, gerçek cihaz, imza pulu/zarı/masası ve asıl simge (ChatGPT, `docs/gorsel-istemleri.md`), App Store önizleme videosu, çevrimiçi maç (özel zar için sunucu protokolü). Öteki on beş için kapanan deneme kapıları bu oyunu kapsamaz.
- Gulbaha (mağazada 1.0.5; 1.0.7 hazır, sürüm notu onaylı) ve Ters Tavla App Store'da yayında; öteki 13'ü Aşama 6 hazırlığında, kod tarafı temiz (`npm test`, `npm run yayin`: yalnız AdMob maddesi).
- Deneme kapıları (5 oyun, 3 yeni oyuncu, gerçek telefon ve tablet) kapandı (kullanıcı, 19 Aralık).
- Ters Tavla yayında olduğu için sonraki güncellemesi sürüm notuyla gider (`game.js` `surumNotu`; sürüm 1.0.0'dan sonrası).
- AdMob: hesap kısıtlı, Google'dan yanıt bekleniyor (19 Aralık); kimlikler en son girilecek.
- İlk yayında oyun başına 13 ürün: `docs/urunler-ilk.csv` (`araclar/urunler-ilk.js`).
- Gizlilik sayfası claude.ai'de güncel, kopyası `yayin-sayfalari/gizlilik/`; herkese açık paylaşılmalı, destek e-postası boş (sahip).
- Reklam animasyonu istemleri: Gulbaha `docs/istemler/reklam-animasyonu.md`, öteki 14 `varliklar/tavla/REKLAM-ANIMASYON-TOPLU-ISTEM.md`.
- App Store önizleme videoları: Codex istemi `ONIZLEME-VIDEOSU-CODEX-ISTEMI.md`. Gulbaha'nın 4 videosu üretildi (iPhone/iPad, TR/EN, Apple ölçüsünde). Son sahnedeki Saray salonu ₺59,99 kalır: ürün Gulbaha'da satışta olacak (kullanıcı, 19 Aralık); App Store Connect'te `saray` ürünü açık olmalı. İngilizce videoda fiyat TL görünüyor.

- **Oynanabilir claude.ai sayfaları (20 Aralık):** her oyun için ayrı sayfa (yalnız sahibine açık, bütün eşyalar açık). Biten: alpgammon https://claude.ai/artifact/5peKQDp1CFd2uUoanwedkh, gulbaha https://claude.ai/artifact/DYoWUdM7ypnzqFxYpyVojX, hapis https://claude.ai/artifact/SC8G5qYwYnDDyaFzPyrcZb, terstavla https://claude.ai/artifact/RWKtXZFPEexXgMsWrLvSER, limuzin https://claude.ai/artifact/YMgfaN3VD56tdWKj9Hcf1j, brade https://claude.ai/artifact/JZgyLjbfE6Fi7KjPrLWQbv. Kalanlar ve yöntem: `/home/claude/w/OKU.md`, `durum.json` (oturum klasörü; kalıcı değil). Oyun başına ~500 dosya, iki yayın çağrısı.

## Sırada
- **İzkapan önce (kullanıcı, 22 Aralık 2026: "izkapana öncelik verip bitirmeliyiz").** Kalanlar oyun deposunda `docs/yayin.md`. Yayına girince Oyun Ağı: `GOREVSIZ`'den çıkar, `sicrama`, `takas`, `fark` görevleri eklenir.
- Sahip: AdMob kimlikleri (en son), mağaza sözleşme/banka/vergi, ürünleri açma ve fiyat, sunucu + TURN.
- Güncelleme bilgisi uygulama içinde: çekirdek 53'te hazır, Gulbaha'ya kuruldu (ilk kez bu özelliği taşıyan sürümle çalışır; mağazadaki 1.0.5 haber veremez). Her güncellemede `game.js` `surumNotu`'na o sürümün notu yazılır. Gerçek cihazda denenmedi. Android için `SURUM_ADRES` kararı açık.
- Oyun sesleri: bütün tavla oyunlarında pul ve zar sesleri Gulbaha'dakiyle aynı (kural, kullanıcı 19 Aralık); on beş oyunda zaten öyle, yayın denetimi koruyor. Açılış müziği her oyunun kendisinin.
- Pullar çerçeveye değer (kullanıcı, 19 Aralık): ölçüler tek kaynakta (`game/vitrin.js`, `GBV.OLCU`, çekirdek 61); on beş tavla oyununun hepsi oradan okur. Yeni tahtada ölçü oraya yazılır (`araclar/tahta-olcum/OKU.md`).
- İlk maç hediyesi kahvehane ağzı: 15 oyunda hazır.
- **Yılbaşı takımı (çekirdek 67, 20 Aralık 2026): kullanıcı onayıyla gönderildi ("gönder") ve on altı tavla oyununa kuruldu.** Tahta, pul, zar (`dn_yilbasi2026_takim`) ve Yılbaşı gecesi zemini dönem motorundan gelir; dönem açıkken (18 Aralık – 7 Ocak) oyunu açan her oyuncuya 7 günlüğüne verilir ve takılır, süre bitince önceki seçim döner (`kit/donem.js` "Dönem hediyesi", `disiplin/DONEM.md`). On altı oyunda `npm test` ve yayın denetimi temiz. Ham görseller kullanıcının `Tum_GLB_ve_Gorseller` arşivinde (5 bölüm; `02_Yilbasi_Ayna_2026_12_19`), depoya alınmadı. Ayna pulları Ters Tavla'da değişti (oyunun kendi dosyaları). Gelmeyen: Karlı dağ evi zemini.
- **Görüntü kalitesi (kullanıcı, 20 Aralık 2026: "oyunda tahtalar ve pullar yaratıldıkları kalitede değil ama zarlar o kalitede"):** 3B katmanı olan on üç oyunda (`oyun/game/sahne3b.js`) katman telefonda ekranın yoğunluğunda çizilir (3 kata kadar; eskiden en çok 2), çerçeve dokusu 1536. Tarayıcıda 3 kat yoğunlukta pulların keskinleştiği görüldü; gerçek telefonda görülmedi. AÇIK: tahta görselleri 1200 piksel (Gulbaha rehberi, hata 8) ve 3 katlı telefonda yaklaşık 1,4 kat büyüyor; Yılbaşı tahtasını 1457 pikselde denemek belirgin fark vermedi. Asıl çözüm daha büyük kaynak görsel (uzun kenar 2000+) ya da tahtanın oyun içinde `.glb` ile çizilmesi: kullanıcı kararı bekliyor. Gulbaha, Hapis ve Peyk'te 3B katman yok.
- **ALPGAMMON (20 Aralık 2026):** her oyunun başında zar kurma penceresi (kullanıcı isteği); özel zar kaydı `rec().ozelZar` (çekirdeğin `rec().zar` istatistiğiyle çakışıyordu, `disiplin/DERSLER.md`). Sayfası güncel (sürüm 1797772543-c3ae).
- Aynı arşivde olup KULLANILMAYANLAR (kullanıcı kararı bekliyor): Yılbaşı ve Açık Şehir 3B paketleri (`03_Cekirdek_Temalar`: board / checker / dice `.glb`, ikinci bir Yılbaşı tahtası tasarımı), Tahta 01 premium revizyonları, Trictrac Urban Ultra paketi (441 dosya), 18 uygulama simgesi, 17 tavla konsepti, MingMang, İzkapan, Dijitomi robot, Zincirleme Makine ve Zaman Yankısı görselleri. Tavla ailesinde oyun içi tahta görselden çizilir; `.glb` yalnız açılış sahnelerinde kullanılıyor.
- Sahip erişimi: TestFlight (`KARARLAR.md`); kod işi yok.
- Basit eşyaların kaldırılması: tahta, zar ve zemin için karar bekliyor (paketler; `KARARLAR.md`).
- 512 dosya sınırı: engel değil (kullanıcı, 19 Aralık). Tavla oyunları 449-510 dosyada; geçen oyunda web önizlemesi yapılmaz, mağaza derlemesi etkilenmez.
- Kardeş oyun görevleri: kod hazır ve kurulu (çekirdek 94-95); gerçek cihazda iki uygulama arasında deneme bekliyor (`ILK-GENEL-GUNCELLEME.md`); Gulbaha ve Ters Tavla'nın App Store numaraları sürüm 68 ile Oyun Ağı kataloğuna eklendi.
- Gulbaha tanıtım seti ve Play öne çıkan görseli (Play'e çıkacaksa).

## Çalışma kuralları (kısa)
Önce `00-OKU-BENI.md`. Ortak dosya önce çekirdekte, `kur.js` ile oyunlara. Gönderim `[skip ci]`, derleme `[derle]`. Metin TR + EN. Künye Alpaybora. Ayrılmış adlar: Alpaybora, Neslihan, Boran Semi, Süleyman (+ Kağan, Gökhan, Leyle).
