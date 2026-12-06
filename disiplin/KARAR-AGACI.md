# Bu kod nereye gider?

Her geliştirme, düzeltme ve iyileştirmeden önce bu ağaçtan geçilir. İlk "evet" cevabı yeri belirler.

```
1. Oyunun kuralı, hamle denetimi, puan hesabı ya da yapay zekâsı mı?
      evet → oyun/logic.js   (saf; DOM ve Kit yok)
2. Bu oyunun kimliği mi? (açılış animasyonu, simge, ad, kural metni, ders içeriği, mağaza ürün kimlikleri, oyuna özel tahta)
      evet → oyun deposu   (giris-<id>.js, dersler.js, oyun.json, lang/)
3. Aynı ailedeki her oyunda aynı mı çalışır? (tavla: hane yerleşimi, pul yığma, zar, toplama kutusu, yatık/dik tahtada adlar;
   masa: ızgara, taş/piyon, sürükle-bırak, yakınlaştırma, 2,5B/3B tahta, taş yeme efekti)
      evet → aileler/<aile>/
4. Aileden bağımsız her oyunda çalışır mı? (para, çarşı, profil, seviye/lig, ders motoru, günlükler, VIP/Kulüp, reklam,
   ödeme, ölçüm, kayıt, saat, dil, ses, anlatıcı, Oyun Ağı, ekran yerleşimi)
      evet → cekirdek/
5. Görsel, ses, 3B model ya da satılabilir kozmetik mi?
      evet → varliklar/ + katalog satırı
6. Ortak ama oyunlarda küçük farkla mı çalışıyor?
      evet → ortak yere yaz; farkı GAME.yetenek ya da oyun.json ayarıyla aç/kapa. Asla kopyalama.
```

## İki oyun kuralı (yukarı taşıma)
Bir parça önce tek oyunda doğabilir (deneme hızlı olsun diye). **İkinci oyun aynı şeyi istediği an** parça yukarı taşınır:

1. Oyunda dene, beğenildiğini gör.
2. `node araclar/kur.js ../<oyun> --al <dosya>` ile ortak depoya al (ya da kodu elle ilgili modüle taşı).
3. Genelleştir: oyun adını, oyuna özgü sabitleri, `GAME.id` dallanmasını çıkar; farkı `yetenek` / `oyun.json` ile oku.
4. `SURUM` +1, `DEGISIKLIKLER.md`, sınamalar.
5. `node araclar/kur.js --hepsi ..` → her oyunun kendi sınamaları → gönder.

## Kokular (görünce dur)
- Çekirdekte ya da ailede bir oyunun adı geçiyor.
- `game.js`'te çekirdekteki bir işlevin benzeri yazılıyor (çarşı kartı, para göstergesi, pencere).
- Aynı satır iki oyunun `game.js`'inde var.
- Bir değişiklik "her oyuna ayrı ayrı uygulandı" diye listeye yazılıyor → o liste aile katmanının yapılacaklar listesidir.
- Belgeye kod parçası yapıştırılıyor ki başka oyuna "taşınsın" → belge entegrasyon değildir; kurulabilir modül yaz.
- `beklet` / `haric` satırı 7 günden eski.

## Tamam tanımı: ortak değişiklik
- [ ] Doğru katmanda (ağaçtan geçti)
- [ ] Oyun adı / `GAME.id` dallanması yok
- [ ] Yeni metin yalnız TR + EN (`tx()`)
- [ ] `SURUM` +1, `DEGISIKLIKLER.md` (ne, neden, kurulduğu yerler)
- [ ] `kur-test`, `sozlesme-test`, `dil-test`, `katalog-test` geçti
- [ ] `--hepsi` ile kuruldu; her oyunun kendi sınaması geçti; `--denetle` sıfır fark
- [ ] Dik ve yatık telefonda ekran denetimi
- [ ] Gönderildi (`[skip ci]`); yayındaki oyunda sürüm notu yazıldı
