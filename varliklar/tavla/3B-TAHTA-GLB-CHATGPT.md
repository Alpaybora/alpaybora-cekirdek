# 3B tahtalar · ChatGPT'ye GLB ürettirme istemleri (14 Aralık 2026)

Kullanıcı: "bu promptlar chatgpt nin glb yapacağı şekilde toplu yaz".

ChatGPT görsel üreticiyle 3B model yapamaz; kod çalıştırarak (Python, trimesh) yapar. Bu yüzden istem ona tahtayı **kodla kurdurur**: ölçüler kesin, dokular kodla çizilir, sonuç indirilebilir `.glb` olur. Tasarım, kullanıcının gönderdiği gerçekçi tahta resmine (ceviz çerçeve, kakma şerit, kabarık orta çubuk, sağda iki gözlü oluk) dayanır; ölçüler çekirdekteki `modelTahta` (`kit/3b/tavla3b.js`) ile aynıdır.

Kullanım:
1. Yeni bir ChatGPT sohbeti aç. **1. mesaj** olarak "ORTAK İSTEM"i yapıştır.
2. Ardından **2. mesaj** olarak bir PAKET'i yapıştır (5 tahta). Paket bitince sonraki paketi aynı sohbette ver.
3. Gelen `.zip`'i (ya da tek tek `.glb`'leri) buraya ekle. Ölçü ve hane yerlerini burada denetleriz.

Bir seferde 5'ten fazla tahta istenmez; ChatGPT'nin kod ortamı uzun işte zaman aşımına düşer. Takılırsa "kaldığın yerden devam et, yalnız eksik dosyaları üret" yaz.

---

## ORTAK İSTEM (1. mesaj)

```
Senden bir mobil tavla oyununun açılış sahnesinde kullanılacak 3B tavla tahtaları üretmeni istiyorum. Bunu görsel üreterek DEĞİL, kod çalıştırarak yap: Python (trimesh, numpy, Pillow) ile geometriyi kur, dokuları Pillow ile çiz, glTF 2.0 ikili (.glb) olarak dışa aktar ve indirme bağlantısı ver. Şimdi yalnız aşağıdaki kuralları oku ve "hazırım" de; tahtaların listesini sonraki mesajda vereceğim. Her tahtayı aynı betikle, yalnız tema değerlerini değiştirerek üret.

BİRİMLER VE EKSENLER
- glTF birimi metredir. Ölçüler aşağıda santimetre; dışa aktarırken 0.01 ile çarp (48 cm = 0.48).
- Y ekseni yukarı. Uzun kenar X, kısa kenar Z. Oyuncunun önü +Z.
- Hesaplarda sol-arka köşe (X=0, Z=0). Dışa aktarmadan önce modeli ortala: tahtanın merkezi X=0, Z=0 olsun; keçenin (oyun yüzeyinin) üstü tam y = 0 olsun.

ÖLÇÜLER (cm, sol-arka köşe 0,0)
- Dış ölçü: X 0–48, Z 0–35.55. Gövde keçenin 2.8 cm altına iner; çerçeve keçeden 1.2 cm yükselir (toplam 4 cm).
- Dış kenarlar 0.22 cm pahlı/yuvarlatılmış olsun (keskin kutu kenarı olmasın).
- İki oyun alanı (çerçevede açık, tabanı keçe):
  sol alan X 1.81–21.98, Z 2.01–33.24
  sağ alan X 24.01–44.11, Z 2.01–33.24
- Orta çubuk: X 21.98–24.01 arasındaki çerçeve parçası; üstünde boyu Z 2.0–33.25 olan, enine kesiti yarım daire gibi yuvarlak bir sırt, keçeden 1.9 cm yüksekliğe çıkar. Çerçeveyle aynı ahşap.
- Toplama olukları (sağ kenarda, keçe seviyesine kadar açık iki göz):
  arka göz X 44.62–46.86, Z 2.01–17.23
  ön göz  X 44.62–46.86, Z 18.33–33.24
  Gözlerin tabanı oluk rengiyle boyalı; ağız kenarlarında 0.2 cm genişlikte, 0.12 cm kalınlıkta pirinç (metal) çerçeve.
- Bütün iç duvarlar dik ve kapalı; alt yüz kapalı (kamera kenardan da bakar). Yüzeyler su geçirmez (watertight) olsun, ters normal olmasın.

HANELER (tam bu yerlerde; oyun pulları bu koordinatlara konur)
- 24 üçgen hane keçenin üstüne DOKU olarak çizilir (geometri değil, kabartma yok).
- Sütun orta noktaları X: 3.69, 6.95, 10.25, 13.51, 16.80, 20.10, 25.89, 29.16, 32.42, 35.68, 38.97, 42.23
- Taban genişliği 3.26, boy 12.19. Arka sıra: tabanı Z = 2.31, ucu Z = 14.50. Ön sıra: tabanı Z = 32.94, ucu Z = 20.75.
- Renkler sütun ve sıraya göre dönüşümlü: arka sırada sütun 0 HANE_A, sütun 1 HANE_B ...; ön sırada tersi (sütun 0 HANE_B).
- Her üçgenin kenarında 0.07 cm ince CIZGI rengi çizgi.

DOKULAR (Pillow ile çiz, 2048 px'i geçme, PNG olarak GLB'nin içine göm)
- keçe: bütün yüzey için tek doku (48 x 35.55 cm, 40 px/cm ≈ 1920 x 1422). KECE rengi + çok ince kumaş tanesi (rastgele 1-2 px açık/koyu noktalar, belirgin bulut lekesi YOK) + 24 hane + oluk bölgesi (X 44.32–47.16) OLUK rengiyle.
- ahşap (ya da temanın malzemesi): 1024 x 1024, kesintisiz tekrar eden; MALZEME tarifine göre (ör. ahşapta uzun dalgalı damarlar, mermerde damarlar, metalde fırçalama izleri). Çerçevenin üst yüzünde damar uzun kenara paralel.
- kakma şeridi: 256 x 32, kesintisiz tekrar eden; KAKMA tarifindeki desen.
- Çerçevenin üst yüzünde, dış kenardan 0.55 cm içeride, 0.62 cm genişlikte bir kakma şeridi tahtayı dolaşır; orta çubuğun sırtında da 0.6 cm genişlikte bir kakma şeridi boydan boya uzanır. Şeritler ayrı ince düzlem (0.01 cm yukarıda) ya da UV ile.
- Normal haritası isteğe bağlı (ahşap damarından türetilebilir); varsa 1024 px.

MALZEMELER (PBR, metallic-roughness)
- "yuzey" (keçe): roughness 0.95, metallic 0.
- "cerceve" ve "cubuk" (MALZEME): temanın değerleri; cilalı ahşap için roughness ~0.38.
- "kakma": roughness 0.4. "metal" (pirinç/altın/gümüş/krom): metallic 1, roughness 0.28, temadaki METAL rengi.

DÜĞÜM ADLARI
- kök "tahta"; çocuklar "yuzey" (keçe), "cerceve", "cubuk", "kakma", "metal".

KISITLAR
- Pul, zar, yazı, rakam, logo, marka, bayrak, din simgesi, insan YOK. Yalnız tahta.
- En çok 60.000 üçgen, dosya en çok 3 MB.
- Telifli desen kopyalama yok; desenler kodla, sade geometrik çizilir.

HER TAHTADAN SONRA DENETLE VE YAZ
- Sınır kutusu (metre): X ≈ 0.480, Z ≈ 0.3555, Y min ≈ -0.028, max ≈ 0.019 (çubuk).
- Keçe düzlemi y = 0 mı; üçgen sayısı; dosya boyutu.
- Tepeden ve 35° yandan birer önizleme PNG'si çiz (pyrender ya da trimesh sahnesi; olmazsa matplotlib ile) ve göster.
- Sonunda bütün .glb dosyalarını tek bir zip'e koy ve indirme bağlantısını ver.
```

---

## Tema değerleri (paketlerde kullanılır)

Her tahta: `DOSYA · MALZEME · KECE · HANE_A / HANE_B · CIZGI · OLUK · KAKMA · METAL`

---

## PAKET 1 (2. mesaj)

```
Aşağıdaki 5 tahtayı kurallarına göre üret. Her biri ayrı .glb; sonunda tek zip.

1) tahta_gulbaha.glb — Gül bahçesi
   MALZEME: cilalı açık ceviz, sıcak kızıl-kahve (#7c3818), belirgin uzun damar
   KECE: koyu zümrüt yeşili kadife (#1b5c54)
   HANE_A gül kurusu #e3806a, HANE_B krem #efe5d2, CIZGI yaldız #d8b273
   OLUK: koyu kahve #2a2622
   KAKMA: koyu ahşap zemin (#2b170c) üstünde krem zincir baklava, ortada yeşil (#2a8a76) küçük baklavalar, kenarlarda ince yaldız çizgi
   METAL: pirinç #c99a5b

2) tahta_hapis.glb — Babür sarayı
   MALZEME: koyu gül ağacı (#3b1510), parlak cila
   KECE: lacivert kadife (#1a2350)
   HANE_A yakut #9e1b2a, HANE_B fildişi #efe6d0, CIZGI altın #d4af5a
   OLUK: #1a1416
   KAKMA: fildişi zemin üzerinde kırmızı-yeşil küçük çiçek motifleri ve sedef noktalar (pietra dura etkisi)
   METAL: altın #d4af5a

3) tahta_terstavla.glb — Ayna ve kristal
   MALZEME: parlak siyah lake (#111317), roughness 0.15
   KECE: koyu grafit (#2a2d33)
   HANE_A kristal beyazı #eef2f6, HANE_B füme #4a4f57, CIZGI krom #c9ced6
   OLUK: #15171b
   KAKMA: ayna şerit etkisi: açık gri-gümüş zemin üstünde ince çapraz parıltı çizgileri
   METAL: krom #d8dde3

4) tahta_limuzin.glb — Lüks otomobil iç mekânı
   MALZEME: siyah piyano cilası (#0d0d0f), roughness 0.12
   KECE: antrasit süet (#2b2b2e)
   HANE_A fırçalanmış altın #c8a45a, HANE_B kömür #1c1c1f, CIZGI altın #e0c27a
   OLUK: #141416
   KAKMA: siyah deri üzerinde baklava kapitone dikiş deseni, ince altın kenar çizgileri
   METAL: altın #d6b46a

5) tahta_brade.glb — Viking
   MALZEME: kalın, mat, eskimiş meşe (#6b4a2b), roughness 0.6, belirgin budaklı damar
   KECE: gri yün (#5a5d60)
   HANE_A buz mavisi #9cc4d8, HANE_B koyu kırmızı #7a1e1e, CIZGI dövme demir #3a3a3c
   OLUK: #2a2522
   KAKMA: koyu ahşap üzerinde birbirine geçen düğüm (knotwork) örgüsü, açık meşe renginde
   METAL: dövme demir #4a4a4c, roughness 0.55
```

## PAKET 2

```
Aynı kurallarla şu 5 tahtayı üret; sonunda tek zip.

6) tahta_trictrac.glb — 18. yüzyıl Fransız salonu
   MALZEME: gül ağacı kaplama (#5a2318), parlak
   KECE: fildişi deri (#e9dfc8), roughness 0.7
   HANE_A şampanya #d9c18f, HANE_B bordo #6e1a26, CIZGI altın #c9a24e
   OLUK: #3a2a22
   KAKMA: altın varaklı rokoko kıvrım deseni (C ve S kıvrımları), krem zemin
   METAL: altın #d4af5a
   EK: her hanenin tabanında, taban ortasında 0.25 cm çaplı koyu küçük bir daire (marki çivisi yuvası) dokuya çizilsin.

7) tahta_jacquet.glb — Fas kervanı
   MALZEME: taba renkli el işi deri (#8a4a22), roughness 0.65, ince kırışık dokusu
   KECE: kızıl deri (#7a2a1c)
   HANE_A kobalt #1f4fa0, HANE_B safran #e3a72f, CIZGI pirinç #c99a5b
   OLUK: #2a1a14
   KAKMA: deri üzerinde sık pirinç çivi sırası (küçük yuvarlak metalik noktalar)
   METAL: pirinç #c99a5b
   EK: orta çubuğun ortasına (Z = 17.78) 1.6 cm çaplı, 0.15 cm kalın pirinç sekiz köşeli yıldız rozet.

8) tahta_tabula.glb — Bizans
   MALZEME: porfir, koyu mor taş (#4a1e3a), roughness 0.3, ince açık damarlar
   KECE: mor kadife (#3a1a4a)
   HANE_A altın #c9a24e, HANE_B derin mor #5a2a6e, CIZGI altın #e0c070
   OLUK: #1e1220
   KAKMA: altın mozaik: küçük kare tesseralardan geometrik şerit, beyaz mermer aralar
   METAL: altın #d4af5a

9) tahta_hypergammon.glb — Fırtına
   MALZEME: koyu fırçalanmış çelik (#3a3d42), metallic 0.8, roughness 0.35
   KECE: antrasit (#25272b)
   HANE_A elektrik sarısı #f2c80f, HANE_B kömür grisi #45484e, CIZGI sarı #ffd84a
   OLUK: #15161a
   KAKMA: siyah deri üzerinde sık perçin sırası ve araya zikzak şimşek çizgisi (sarı)
   METAL: çelik #9aa0a8
   EK: orta çubuğun ortasında 2.4 cm boyunda, 0.12 cm kalın sarı metal şimşek biçimli kakma.

10) tahta_nackgammon.glb — Mevzi
   MALZEME: koyu, kabuklu, yosunlu ağaç (#4a3f2c), roughness 0.75
   KECE: zeytin yeşili kanvas (#4a5232), kalın dokuma
   HANE_A haki #7d7a4e, HANE_B kum #cdb88a, CIZGI koyu kahve #3a2e20
   OLUK: #252218
   KAKMA: kanvas kayış üzerinde dikiş sırası ve küçük pirinç kopçalar
   METAL: eskimiş pirinç #9a7a45, roughness 0.5
```

## PAKET 3

```
Aynı kurallarla şu 5 tahtayı üret; sonunda tek zip.

11) tahta_uzunnardi.glb — Masal
   MALZEME: abanoz (#1a1210), parlak
   KECE: gece moru kadife (#2a1840)
   HANE_A zümrüt #1f7a5a, HANE_B sedef #e6e1d6, CIZGI altın #c9a24e
   OLUK: #140e18
   KAKMA: zümrüt zemin üstünde üst üste binen ejder pulu (yarım daire sıraları), altın kenar
   METAL: altın #d4af5a

12) tahta_ikibir.glb — Gemi güvertesi
   MALZEME: tik ağacı (#8a6238), roughness 0.5, uzun düz damar ve 6 cm'de bir ince koyu derz çizgisi (güverte tahtası)
   KECE: koyu lacivert kanvas (#1c2a44)
   HANE_A deniz mavisi #2a6f9e, HANE_B kum #d9c49a, CIZGI pirinç #c99a5b
   OLUK: #141a24
   KAKMA: burgu halat deseni (açık bej, çapraz sarmal çizgiler)
   METAL: pirinç #c99a5b
   EK: orta çubuğun ortasında 2 cm çaplı, 0.12 cm kalın pirinç pusula gülü (sekiz uçlu).

13) tahta_hollanda.glb — Delft
   MALZEME: beyaz sırlı çini (#eef0f2), roughness 0.18
   KECE: turuncu dokuma (#d9701e)
   HANE_A kobalt #1f3f8f, HANE_B fildişi #f2ecdf, CIZGI kobalt #2a4fa8
   OLUK: #1a2240
   KAKMA: beyaz zemin üzerinde kobalt mavisi lale ve küçük yel değirmeni motifleri, dönüşümlü
   METAL: gümüş #c8ccd2

14) tahta_rustavlasi.glb — Ayaz
   MALZEME: beyaz huş ağacı (#e6ddcc), kısa yatay koyu huş çizgileriyle, roughness 0.45
   KECE: gece mavisi kadife (#16233f)
   HANE_A buz mavisi #a9d2ea, HANE_B koyu kızıl #8a1f24, CIZGI gümüş #cfd6de
   OLUK: #101828
   KAKMA: gümüş zemin üstünde altı kollu kar kristali motifleri
   METAL: gümüş #d0d6de

15) tahta_kovalama.glb — Şenlik
   MALZEME: açık kiraz ağacı (#a0522d), parlak
   KECE: lacivert (#1d2a52)
   HANE_A pembe #e88aa0, HANE_B fildişi #f3ebdc, CIZGI altın #d6b46a
   OLUK: #161c30
   KAKMA: krem zemin üstünde beş yapraklı küçük kiraz çiçekleri, pembe
   METAL: pirinç #c99a5b
   EK: orta çubuğun ortasında 1.4 cm boyunda kırmızı kâğıt fener biçimli küçük kakma.
```

---

## Geldiğinde burada yapılacak

1. `.glb`'leri `game/glb/` paketine (meshopt sıkıştırmalı JSON, `c1.json` gibi) koy; 512 dosya sınırına dikkat.
2. `tavla3b.js`: `tavlaKur({ tahtaGlb: '...#tahta_gulbaha' })` ile yükle, keçe y = 0'ı `TH`'ye oturt; hane yerleri şartnameden (`SP`) gelir.
3. Bir açılışta dene (Gulbaha), ölçü ve hane uyumunu gözle ve sınır kutusuyla doğrula; uyuyorsa on beş açılışa geçir.
4. ChatGPT çıktısı uymazsa ya da hiç gelmezse aynı temalar çekirdekteki `modelTahta({ tema })` ile kodla kurulur (bkz. `tavla3b.js`).
