# Alpaybora · Lüks Tavla Tahtaları — 13/13
Ticari oyun varlık koleksiyonu. Her temada bir gerçek glTF 2.0 ikili GLB, 1457×1079 üst doku ve 1536×1024 vitrin PNG bulunur. 09–13 için gerçek Blender kamera renderları ve ayrı doğrulama raporları da vardır.

## Dosya düzeni
01 Ayna (terstavla), 02 Arka Kabin (limuzin), 03 Saga (brade), 04 Salon (trictrac), 05 Kafile (jacquet), 06 Bizans (tabula), 07 Fırtına (hypergammon), 08 Mevzi (nackgammon), 09 Masal (uzunnardi), 10 Güverte (ikibir), 11 Delft (hollanda), 12 Ayaz (rustavlasi), 13 Fener Şenliği (kovalama).
catalog.json: model yolları, ölçüler, üçgen sayıları, SHA-256 ve doku bilgileri. Koleksiyon_Onizleme.jpg: 13 temanın üst görünümü.
## Entegrasyon
Three.js GLTFLoader ile yükle. Y yukarı, X=0.48 m, Z=0.3555 m, +Z oyuncunun önü. Y=0 pul yerleştirme düzlemi, Y=-0.028 alt yüz, Y=+0.012 çerçeve/bar. Model ölçeğini koru; tüm taşlar/zarlar ayrıca yüklenir, bu paket yalnız tahtaları içerir.
## Doğrulama
Tüm 13 GLB Blender 4.3.2 ile yeniden içe aktarıldı, aynı sınır kutusu doğrulandı. Her GLB 4 adet gömülü JPEG içerir; en büyük doku kenarı 2048 px'yi geçmez. Her model 4 MB ve 60.000 üçgen limitlerinin altında. 24 hane görsel olarak kontrol edildi.
01–08: önceki teslimlerden kaydedilmiş dosyalar değiştirilmeden alındı; kapalı yüzey birleşik kaynak mesh düzeyinde doğrulandı. Tabula'nın güncel Library GLB sürümü kullanıldı. 09–13: ayrı, kapalı gövde/çerçeve/bar/yüzey/oluk mesh bileşenleri; birleşen yüzlerin ortak köşe noktaları kaynaklandığında birleşik tek manifold elde edilmez, bileşenlerin her biri kapalıdır. Oyun sahnesinde mesh bileşenleri ayrı kalmalıdır.
Vitrin PNG'leri ImageGen ürün görselleridir; birebir model renderı değildir. 09–13 gerçek Blender renderları ek olarak verilmiştir. Kabartmalar ağırlıklı olarak normal/metallic-roughness dokularında temsil edilir, tek tek yüksek poligon olarak modellenmemiştir. Canlı Three.js veya mobil performans testi yapılmadı. Koleksiyon doğrudan oyun entegrasyonu için asset paketi olup çekirdek depoya yüklenmemiştir.
