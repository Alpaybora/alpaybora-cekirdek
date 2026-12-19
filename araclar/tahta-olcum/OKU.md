# Tahta ölçümü (yarım iş, 19 Aralık 2026)

Kullanıcı (19 Aralık 2026, Gulbaha Lale Devri ekran görüntüsüyle): "pullar tahtanın altına ve üstüne temas etmiyor. gerçekçilikten uzak."

Durum: sorun sürüyor, oyunlarda henüz hiçbir şey değişmedi.
- Daha önce düzeltilen: alt kenar (21 Kasım, `game.js` `TABAN`), hane ortaları (23 Kasım). Üst kenar hiç yeniden ölçülmedi.
- Neden: görselli tahtaların `geo.top` / `geo.bot` değerleri çerçevenin iç kenarına tam oturmuyor; ayrıca `slot()` ilk pulu kenardan 4 birim içeride başlatıyor ve pul görseli çapın yaklaşık %96'sını dolduruyor.
- Ölçü (bugünkü Gulbaha, Lale Devri, düz görünüm): üstte pul çapının yaklaşık dörtte biri, altta altıda biri kadar boşluk. Lale için doğru üst kenar yaklaşık 54 (şimdi 70).
- Bu bir çizim sorunu değil, sayı sorunu: tahtaları yeniden yaptırmak gerekmez.

Araçlar (tarayıcı gerekir):
- `set-dok.py <oyun> <çıktı.json>`: oyunun çalışırken geçerli tahta ölçülerini döker (Gulbaha'da 61 görselli tahta).
- `kenar-olc.py <oyun> <setler.json> <önek>`: üst ve alt kenarı görselden ölçer, denetim sayfaları üretir (kırmızı şimdiki, yeşil ölçülen). **Henüz güvenilir değil:** tahtaların yaklaşık üçte birinde çerçeve süsü yüzünden yanlış satırı buluyor; ikinci bir ölçüt (uzun yatay çizgi) ve gözle denetim gerekir.
- `tahta-cek.py <oyun> <set> <çıktı.png> [egim]`: seçilen tahtayla oyunun ekran görüntüsü.

Yapılacak: ölçümü güvenilir kıl, Gulbaha'da `TABAN` gibi bir üst kenar tablosu ve kenar payı düzeltmesi yap, önce/sonra sayfasını kullanıcıya göster, onaydan sonra on beş oyuna yay.

Ters Tavla, Ayna tahtası: bugünkü derlemede pullar kenara oturuyor; pullar düz ve soluk görünüyor (malzeme/çizim işi). Kullanıcının 17 Aralık görüntüsündeki yamukluk bugünkü derlemede yeniden üretilemedi.
