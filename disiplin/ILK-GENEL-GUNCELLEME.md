# Genel güncelleme sırası: kardeş oyun işleri (oyunlar yayına girdikçe)

Bu dosya, kardeş oyunları birbirine bağlayan ortak işlerin sırasıdır. Sıra yukarıdan aşağı işlenir; her madde bitince `DEGISIKLIKLER.md`'ye ve bu dosyadaki "Durum"a yazılır.

**Şart (kullanıcı, 15 Aralık 2026: "15 tavla oyununun hepsi mağazada olmak zorunda değil. yayına giren oyunu çekirdekten diğer oyunları güncelleyerek ekleriz. sen çekirdeğe bu şartı koy"):**
- Bütün oyunların yayına girmesi beklenmez. İş, yayında en az iki oyun olunca başlayabilir.
- Kardeş oyun olarak yalnız **yayına girmiş** oyunlar gösterilir: oyun `oyunlar.json` / Oyun Ağı kataloğunda o platformda satışta işaretli olmalı (`alpaybora-network.js` `satista`: iOS'ta `yayin.ios` ve App Store kimliği, Android'de `yayin.android`). Yayında olmayan oyunun görevi hiçbir oyunda görünmez.
- **Her yeni yayında:** oyun mağazaya çıkınca çekirdekte kataloğa "yayında" yazılır, görevleri havuza eklenir, `SURUM` artar. Sonra `kur.js --hepsi ..` ile yayındaki bütün oyunlar güncellenir; yeni oyun öteki oyunların Fırsat alanında görünmeye başlar. Bu her yayında tekrarlanan sabit adımdır (`YOL-HARITASI.md` Aşama 6 sonrası).

**Dağıtım:** her madde ve her yeni yayın önce çekirdekte yapılır, `SURUM` artar, sınamalar geçer. Sonra `node araclar/kur.js --hepsi ..` ile bütün oyunlara kurulur, her oyunda `npm test` ve `npm run yayin` temiz olmalıdır. Gönderim kullanıcı onayından sonra yapılır. Yayındaki her oyun ayrı sürüm numarası ve sürüm notuyla gider.

## Sıra

### 1 · Fırsat bölümünde kardeş oyun görevleri

Kullanıcı (15 Aralık 2026): "fırsat bölümünde kardeş oyunlardan görevlendirme yapacağız. ancak tavla oyunlarının hepsi yayına girdiğindeki ilk genel güncellemede tüm oyunlara adapte etmek üzere çekirdeğe yaz ve orderla".

**Ne:** Çarşı'nın Fırsat alanında (Oyun Ağı vitrini `agVitrin`, inci yetmeyince açılan pencerede `agKart`) kardeş oyunlardan görevler gösterilir. Örnekler: "Hapis'te bugün bir maç bitir", "Siper'in eğitimini tamamla", "Şimşek'te Orta lige çık", "Kaf Yolu'nda üç maç kazan". Görev kardeş oyunu açar; görev o oyunda yapılır.

**Uyulacak karar (6 Aralık 2026, `KARARLAR.md` "Çapraz ödül kapandı" ve "Kardeş oyun ödülü"):** App Store Review Guideline 3.2.2(vi), başka uygulama indirmek ya da benzer pazarlama eylemi karşılığında ödül vermeyi yasaklar. Bu yüzden:
- Görevin ödülü, görevi gösteren oyunda **verilmez**. "Hapis'te maç bitir, burada 15 inci al" yapılmaz.
- Ödül, görevin yapıldığı oyunda, o oyunun **kendi** görevi olarak verilir. Aynı görev, oraya nereden gelirse gelsin bütün oyunculara açıktır. Böylece ödül başka uygulamayı kurmaya ya da açmaya bağlanmaz; Fırsat alanı yalnız yol gösterir.
- Ortak inci sunucuya geçmişse (Geçiş planı D) inci hesabı ortaktır. Kardeş oyunda kazanılan inci öteki oyunlarda da görünür; bu bir çapraz ödül değildir.
- Güncellemeden önce Apple'ın ve Google Play'in o günkü kural metni yeniden okunur; bu madde ona göre doğrulanır ya da değiştirilir, sonuç `KARARLAR.md`'ye yazılır.

**Nasıl (çekirdekte, sırayla):**
1. **Görev havuzu** `cekirdek/ag/dosyalar/gorevler.json`: oyun kimliği, görev kimliği, TR + EN metin, ölçü (`mac` / `egitim` / `lig` / oyuna özel olay), eşik, o oyundaki ödül (inci ya da akçe). Her tavla oyunu en az üç görev verir. Görev metni oyundaki adlarla yazılır (lig, seviye, kural adları).
2. **Görevin yapıldığı oyunda:** `Kit.ek` görev sayaçları (`Kit.ek.olay`) bu havuzdan kendi oyununun görevlerini okur, ilerlemeyi tutar, ödülü verir. Görev Günlük görevler listesinde de görünür (ödül buradan alınır).
3. **Fırsat alanında:** `alpaybora-network.js` `firsat()` kardeş oyunların açık görevlerini döndürür (kurulu olanlar önce, mağazada olanlar "indir" bağlantısıyla). `agVitrin` ve `agKart` bunları ödülsüz satırlar olarak gösterir. Satır kardeş oyunu açar (Oyun Ağı geçişi, `kesfetAc`). Hangi görevin yapıldığı oyunlar arası geçiş kaydından ya da sunucudan okunur ve ✓ ile işaretlenir; ✓ ödül değildir.
4. **Metin:** "Kardeş oyunlarda görevler" başlığı. Ödül yazısı yalnız görevin kendi oyununda görünür. TR + EN, öteki diller en son.
5. **Ölçüm:** `ag_gorev_goster`, `ag_gorev_ac`, `ag_gorev_bitti` (oyun, görev).
6. **Sınama:** çekirdek `npm test` (havuz şeması, her tavla oyununda en az üç görev, metinlerin İngilizcesi, yayında olmayan oyunun görevinin hiçbir yerde görünmemesi). Tarayıcıda: bir oyunda Fırsat'ta görev satırı görünür, kardeş oyunda görev biter, ödül orada verilir, ilk oyunda ✓ olur ve ödül verilmez.
7. **Kurulum:** `kur.js --hepsi ..`, bütün oyunlarda sınamalar ve yayın denetimi; yayındaki oyunlar için mağaza sürüm notu ("Kardeş oyunlarda görevler"). Sonraki her yayında yukarıdaki "Her yeni yayında" adımı.

**Durum:** Kod hazır (çekirdek 94, 22 Aralık 2026). Yukarıdaki plandan ayrılan yerler:
- Havuz ayrı JSON değil, `alpaybora-network.js` içindeki `GOREV_OZEL` tablosudur: `--yalniz-ag` kurulumu yeterli olur, dosyadan açılan sayfada da çalışır.
- Görevler oyunun zaten var olan günlük görevleridir (`Kit.ek`); ayrı sayaç ve ayrı ödül açılmadı.
- `agKart` (inci yetmeyince açılan pencere) görev göstermez: 6 Aralık 2026 kararıyla o pencerede kardeş oyun önerilmez.
- Oyuna özel satırı olmayan oyunda yalnız ortak iki görev görünür. **Her yeni yayında** oyunun `game.js`'indeki `gorevler` listesi aynı sırayla `GOREV_OZEL`'e yazılır (`gorev-test.js` karşılaştırır).

## Durum özeti

| Sıra | İş | Durum |
|---|---|---|
| 1 | Fırsat bölümünde kardeş oyun görevleri | Kod hazır, bütün kit oyunlarına kuruldu (çekirdek 95); gerçek cihaz denemesi bekliyor |
