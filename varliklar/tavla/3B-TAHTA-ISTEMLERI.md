# 3B tahta modelleri · üretim istemleri (14 Aralık 2026)

Kullanıcı: "biz hep 3d tahta kullanıyoruz. bu nedenle prompt ver yaptırayım." Açılış sahneleri (`kit/3b/tavla3b.js`) gerçek 3B tahta modeli (GLB) kullanacak; her oyunun tahtası farklı.
Her istek: önce **ortak teknik şartname**, altına oyunun **tahta tarifi**. Gelen dosya adı `tahta_<oyun>.glb`. Claude modelleri pakete koyar (`game/glb/`), `tavla3b.js`'e GLB tahta desteği ekler, açılışları geçirir.

## Ortak teknik şartname

```
Bir tavla (backgammon) tahtasının 3B modelini üret. Teslim: tek dosya, GLB (glTF 2.0 ikili), PBR malzemeler (metallic-roughness).
Bu model bir mobil oyunun açılış sahnesinde yakın plan çekilecek: reklam kalitesinde, gerçekçi malzeme ve ayrıntı.

ÖLÇÜLER (birim santimetre, glTF'te metre olarak: 48 cm = 0.48)
- Tahta açık ve düz yatar. Y ekseni yukarı. Uzun kenar X ekseninde, kısa kenar Z ekseninde.
- Dış ölçü: uzunluk (X) 48,0 cm, derinlik (Z) 35,55 cm, çerçeve yüksekliği 4 cm.
- Orijin: tahtanın tam ortası, oyun yüzeyinin (keçe) üst düzlemi y = 0. Çerçeve bunun üstüne en çok 1,5 cm taşar.
- Oyuncunun önü +Z tarafıdır.

OYUN YÜZEYİ VE HANELER (sol-arka köşe X=0, Z=0 alınarak, cm)
- 24 üçgen hane: 12'si arka kenarda (Z küçük), 12'si ön kenarda (Z büyük); uçları tahtanın ortasına bakar.
- Hane sütunlarının orta noktaları (X): 3.69, 6.95, 10.25, 13.51, 16.80, 20.10 | 25.89, 29.16, 32.42, 35.68, 38.97, 42.23
- Hane taban genişliği 3,26 cm, boyu 12,19 cm. Arka sıranın tabanı Z = 2,31, ön sıranın tabanı Z = 32,94.
- Orta çubuk (bar) X = 22,96 cm merkezli, yaklaşık 3,5 cm genişlikte, Z boyunca uzanır; çerçeveyle aynı malzeme ve süslemede, keçeden 1 cm yüksek.
- Sağ kenarda iki pul toplama oluğu: X 44,08 ile 46,19 arası, biri arka biri ön yarıda.
- Haneler ve keçe aynı düz düzlemde (y = 0) olmalı, kabartma en çok 1 mm; üstüne pul konacak.

KISITLAR
- Pul, zar, kupa, insan, yazı, logo, marka, bayrak, din simgesi YOK. Yalnız tahta.
- En çok 60.000 üçgen; dokular en çok 2048 x 2048, toplam dosya en çok 3 MB.
- Düğüm adları: kök "tahta", oyun yüzeyi "yuzey", çerçeve "cerceve", orta çubuk "cubuk".
- Arka yüz ve alt yüz kapalı ve düzgün olsun (kamera tahtanın kenarından da bakar).
```

## Oyunların tahta tarifleri

Her oyunun tahtası kendi imza tahtasıyla aynı kimlikte; tahtalar birbirine benzemez.

| Oyun | Dosya | Tahta tarifi |
|---|---|---|
| Gulbaha | `tahta_gulbaha.glb` | Gül bahçesi: gül ağacı kakmalı açık ceviz çerçeve, köşelerde oyma güller; gül kurusu ve krem haneler; koyu yeşil kadife keçe; orta çubukta pirinç gül rozeti. |
| Hapis | `tahta_hapis.glb` | Babür sarayı: koyu gül ağacı çerçeve üzerinde fildişi ve sedef kakma çiçek motifleri (pietra dura); yakut kırmızısı ve fildişi haneler; lacivert kadife keçe; orta çubukta altın kafes (jali) deseni. |
| Ters Tavla | `tahta_terstavla.glb` | Ayna ve kristal: buzlu cam ve parlak krom çerçeve, kenarlarda ayna şeritler; kristal beyazı ve füme siyah haneler; koyu grafit keçe; orta çubuk tek parça ayna. |
| Limuzin | `tahta_limuzin.glb` | Lüks otomobil iç mekânı: parlak siyah piyano cilası çerçeve, fırçalanmış altın kenar şeritleri, dikişli siyah deri; altın ve kömür siyahı haneler; antrasit süet keçe. |
| Viking Tavlası | `tahta_brade.glb` | Viking: kalın meşe tahtası çerçeve, köşelerde dövme demir bağlantılar, çerçevede düğüm (knotwork) oymaları; buz mavisi ve koyu kırmızı haneler; gri yün keçe. |
| Marki | `tahta_trictrac.glb` | 18. yüzyıl Fransız salonu: altın varaklı rokoko çerçeve, gül ağacı kaplama; şampanya ve bordo haneler, her hanenin tabanında küçük delik (marki çivisi yuvası) sırası; fildişi deri keçe. |
| Peyk | `tahta_jacquet.glb` | Fas kervanı: el işi taba renkli deri kaplı çerçeve, pirinç çivi sıraları, köşelerde pirinç köşebent; kobalt mavisi ve safran sarısı haneler, hanelerin içinde küçük yıldız işlemeleri; kızıl deri keçe; orta çubukta pirinç sekiz köşe yıldız. |
| Taht | `tahta_tabula.glb` | Bizans: porfir (mor taş) ve beyaz mermer çerçeve, altın mozaik şeritler; altın ve derin mor haneler; mor kadife keçe; orta çubukta geometrik altın rozet. |
| Şimşek | `tahta_hypergammon.glb` | Fırtına: koyu fırçalanmış çelik ve kabartmalı siyah deri çerçeve, perçinler; elektrik sarısı ve kömür grisi haneler; antrasit keçe; orta çubukta şimşek biçimli sarı metal kakma. |
| Siper | `tahta_nackgammon.glb` | Mevzi: yosunlu ağaç kabuğu dokulu çerçeve, köşelerde kum torbası biçimli oymalar; haki ve kum rengi haneler; zeytin yeşili kanvas keçe. |
| Kaf Yolu | `tahta_uzunnardi.glb` | Masal: koyu abanoz çerçeve üzerinde ejder pulu kabartma, zümrüt yeşili ve altın kenarlar; zümrüt ve sedef haneler; gece moru kadife keçe; orta çubukta kıvrılmış ejder kabartması. |
| İki-Bir | `tahta_ikibir.glb` | Gemi güvertesi: tik ağacı tahtalar, halat sarılı kenarlar, pirinç köşebent ve pusula gülü; deniz mavisi ve kum rengi haneler; koyu lacivert kanvas keçe. |
| Hollanda Tavlası | `tahta_hollanda.glb` | Delft: beyaz sırlı çini çerçeve üzerinde kobalt mavisi lale ve yel değirmeni desenleri; kobalt ve fildişi haneler; turuncu dokuma keçe. |
| Rus Tavlası | `tahta_rustavlasi.glb` | Ayaz: kırağı işli gümüş çerçeve, beyaz huş ağacı kaplama, köşelerde kar kristali kakmalar; buz mavisi ve koyu kızıl haneler; gece mavisi kadife keçe. |
| Hornaskella | `tahta_kovalama.glb` | Şenlik: açık kiraz ağacı çerçeve üzerinde kiraz çiçeği oymaları; pembe ve fildişi haneler; lacivert keçe; orta çubukta küçük kâğıt fener biçimli kakma. |

## Teslimden sonra (Claude)

1. GLB'leri `varliklar/tavla/` altında pakete koy (`game/glb/tb<n>.json#<oyun>`, yayın en çok 512 dosya).
2. `kit/3b/tavla3b.js`: `tahta` GLB adresi verilirse modeli yükle, ölçüyü şartnamedeki 48 cm'ye oranla, `yer()` hane geometrisini şartnamedeki ölçülerden al.
3. Her oyunun `giris-<oyun>.js`'i kendi tahtasını, kendi pul takımını ve zarını kullanır; açılış sınaması ve ekran kareleri.
