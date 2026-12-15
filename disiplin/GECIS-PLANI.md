# Geçiş planı: bugünkü düzenden dört katmana

İlke: **yayındaki oyun (Gulbaha, Tintema) en son ve en dikkatli geçer.** Her faz kendi başına değer üretir; yarıda kalsa bile geri adım yoktur. Her fazın sonunda bütün oyunlar çalışır.

## Faz 0 · Disiplin (bugün)
- `disiplin/` belgeleri yazıldı. Bundan sonra her iş `KARAR-AGACI.md`'den geçer.
- **Dondurma:** yeni ortak özellik, ortak depolar birleşene kadar `masalar` ve `tavlalar`'da aynı anda geliştirilmez; biri yazar, öteki `--al` ile alır.
- Kabul: belgeler depoda, oyunların `CLAUDE.md`'si buraya işaret ediyor.

## Faz 1 · Tek ortak depo · TAMAM (6 Aralık 2026)
- Yapıldı: depo `Alpaybora/alpaybora-cekirdek`; çekirdek birleşti; tek `araclar/kur.js`; 7 oyunda `--denetle` temiz, sınamalar geçti (ayrıntı `DEGISIKLIKLER.md` 1). Kalan: `masalar` ve `tavlalar` arşivlenir (kullanıcı GitHub'da yapar); `oyun.json`'a geçiş Faz 2'de.
- Kullanıcı özel depo açar: `Alpaybora/alpaybora-cekirdek`.
- `masalar` + `tavlalar` içeriği MIMARI.md'deki düzene taşınır.
- Kit'in 5 ayrışmış dosyası birleştirilir: `masalar` sürümü (v99 + İzkapan eklemeleri) temel; `tavlalar`'daki `gorunum.css/js` → `aileler/tavla/`; `masa-duzen` → `aileler/masa/`.
- Oyun Ağı tek kopya; katalog tek dosya.
- Tek `kur.js`: `kur.py`'nin yedek, `?v=N`, 512 sayımı, `vitrin.js` ad satırı korumasını alır. Eski ayar dosyaları (`masalar.json`, `tavla-ortak.json`) okunmaya devam eder, ilk kurulumda `oyun.json`'a çevrilir.
- `masalar` ve `tavlalar` arşivlenir; README'leri yeni depoya yönlendirir. (`masalar` şu an herkese açık: birleşik depo özel olmalı.)
- Kabul: 6 oyunun hepsinde `--denetle` sıfır fark; her oyunun kendi sınaması geçer.

## Faz 2 · Sözleşme v2
- Çekirdeğe `api`, `aile`, `yetenek` ve uyum katmanı (`noDice` → `yetenek.zar`).
- Olay yolu: `mac:bitti` vb.; Oyun Ağı ve ölçüm olaylara bağlanır, oyunlardaki elle çağrılar silinir.
- `sozlesme-test.js` (çekirdekte `GAME.id` dallanması arar, zorunlu kancaları denetler).
- Kabul: bütün oyunlar `api: 2`, sözleşme sınaması yeşil.

## Faz 3 · Tavla aile motoru
- Gulbaha ve Hapis `game.js`'lerinin ortak %96'sı `aileler/tavla/tavla-motoru.js`'ye çıkar. "Oyunlara ayrı ayrı uygulanan game.js değişiklikleri" listesindeki her madde (adların yeri, `offSize`, puan kutusunda seviye, Bedava inci satırı) motora girer.
- Sıra: **Hapis** (yayında değil) → **Ters Tavla** → **Gulbaha** (yayında; ayrı sürüm, sürüm notu).
- Kabul: her tavlanın `game.js`'i yalnız oyuna özel kısım (hedef < 40 KB); listede bekleyen madde kalmaz.

## Faz 4 · Masa aile motoru
- İzkapan'ın `engine.js`, `board25d.js`, `board3d.js` ve Bizingo'nun üçgen tahtası `aileler/masa/` altına; ızgara türleri (üçgen, kare, altıgen) tek motorda.
- Bizingo için depo açılır (şu an deposu yok).
- Kabul: İzkapan ve Bizingo aynı motoru kullanır; "3B tahta" her masa oyununda gerçek 3B.

## Faz 5 · Tintema'yı çekirdeğe almak (boğan incir yöntemi)
Tintema yayında, oyuncu kaydı var; bu yüzden parça parça:
1. Tintema'daki çarşı özellikleri çekirdek modülü olarak yeniden yazılır (kod Tintema'dan alınır, genelleştirilir): kampanya, hediye teklifi, maç sonu teklifi, süreli paket, OZ özel masa tasarımcısı, anlatıcı, duygusal avatar ve ödül avatarları, adil dağıtım istatistiği, ıstaka ve masa kategorileri, günün tanıtımı. Bunlar hemen **bütün oyunlarda** kullanılabilir hâle gelir.
2. Tintema'nın taş setleri, ıstakaları, masaları, zeminleri, avatarları kataloğa girer (etiket `masa`, `tintema`).
3. Kayıt dönüştürücü: Tintema'nın imzalı kaydı ortak şemaya çevrilir (`SAVE_VERSION` artar, eski kayıt yedeklenir, hiçbir akçe/inci/eşya kaybolmaz).
4. Tintema `app.js` bölüm bölüm kit'e bırakılır: önce çarşı, sonra ekonomi ve kayıt, sonra kabuk; `logic.js` olduğu gibi kalır.
- Kabul: Tintema `app.js` yalnız bağdaştırıcı; çarşı güncellemesi Tintema'ya da tek komutla girer.

## Faz 6 · Şablon ve ilk yeni oyun
- `sablon/masa`, `sablon/tavla`, `kur.js yeni`.
- Deneme oyunu: masa listesindeki sıradaki oyun. Ölçüm: iskelet + çarşı + ekonomi + eğitim çatısı + Oyun Ağı + derleme ilk saatte; elle yazılan kod ≤ %15.

## Başarı ölçütleri (her faz sonunda bakılır)
| Ölçüt | Bugün | Hedef |
|---|---|---|
| Ortak dosyanın farklı kopyası | 5 dosya × 2 depo, Tintema tamamen ayrı | 0 |
| Bir ortak düzeltmeyi bütün oyunlara yaymak | depo depo, elle | tek komut (`--hepsi`) |
| Tavla oyununda oyuna özel `game.js` | ~340 KB | < 40 KB |
| Yeni oyunun ilk oynanır hâli (çarşı dahil) | günler | ilk saat |
| Bekleyen dosya | var | 0 (7 gün sınırı) |

## Aralık 2026 iş listesi (kullanıcı, 6 Aralık 2026; sıra onaylandı)

Kullanıcının 12 maddelik listesi fazlara şöyle bağlanır. Sıra: **A → B → C → D**. Her adımın sonunda bütün oyunlar çalışır.

| Adım | Maddeler | Faz | Ön koşul |
|---|---|---|---|
| A · Tek ortak depo · **TAMAM** | (hepsinin zemini) | Faz 1 | — |
| B · Ortak kabuk | 1 menü, kompakt üst şerit, profil, ayarlar, güvenli alan (telefon + iPad) · 3 tek Kardeş Oyunlar kataloğu (tavla, masa, platform, diğer), Çarşı'nın her sekmesinden erişim, künye her yerde Alpaybora · 5 ortak Çarşı ve envanter (kart, paket, sahip olunanlar, önizleme, deneme) · 11 oyun kimliği korunur (açılış sahnesi, açılış sesi, kurallar, oynanış, eğitim) · 12 sınama düzeni (aşağıda) | Faz 2 | A |
| C · Tavla aile motoru | 8 pul, taş, zar seçimi (tekli ve takım, oyuncu ve rakip için ayrı zar, 3B modeller, seçim maçta hemen görünür) · 9 24° görünüm, kasa kalınlığı, pul gövdesi, temas gölgesi, özgün renk, WebGL yoksa yedek görünüm · 7 onaylı tahta koleksiyonu (24 hane, pul ve toplama alanı görselin ölçüsüne bağlı) · 10 isteğe bağlı el ile zar atma (Profil ayarı, varsayılan kapalı, tercih saklanır, gösterilen sayı gerçek zar sonucundan) | Faz 3 | B; madde 7 için onaylı katalog (yılbaşı tahtasının çıktığı), madde 10 için ALPGAMMON paketi kullanıcıdan gelir |
| D · Sunucu | 2 ortak hesap, tek oyuncu adı ve avatar, ad tekliği, ayrılmış adlar · ortak inci (oyunlar arası) · 6 çevrimiçi düğmesi (Yeni oyun yanında), hızlı eşleşme, oda kodu, maç sonu arkadaş kaydı, davet, arkadaş odasında rakip çekilirse kalana bir kez akçe | yeni | Sunucu (barındırma kararı kullanıcıda) |

**Kardeş oyun işleri:** sırası `ILK-GENEL-GUNCELLEME.md`'dedir (1: Fırsat'ta kardeş oyun görevleri). Bütün oyunlar beklenmez; yalnız yayındaki oyunlar görünür, her yeni yayında çekirdekten öteki oyunlar güncellenir.

**Madde 4 (kardeş oyun ödülü) değişti:** başka oyunda maç ya da görev bitirmeye bağlı ödül verilmez (App Store 3.2.2(vi)). Yerine: her oyunun ilk maç ve görev ödülleri, nereden gelirse gelsin bütün yeni oyunculara verilir; inci ortak olduğu için kardeş oyunda kazanılan inci öteki oyunlarda da görünür (D'den sonra). Akçe ve seviye oyuna özeldir.

**Madde 2 notları:** ad tekliği ve ayrılmış adlar (Alpaybora, Neslihan, Boransemi, Kağan, Gökhan, Leyle) sunucuda denetlenir; izin listesini kullanıcı yönetir. Hesap açılınca uygulama içinde hesap silme zorunlu (App Store 5.1.1(v)); üçüncü taraf girişi eklenirse Apple ile Giriş de eklenir (4.8). Sohbet açılınca şikayet ve engelleme (kodda var) etkin olur.

**Madde 12 sınama düzeni:** `uygula` komutu ortak paketi kurar, sonra her hedef oyunda tarayıcıda otomatik sınama koşar: menü, kayıt, Çarşı, ödül akışları; tavlada her tahtada dikey ve yatay görünümde dörder yasal hamle, ardından oyun başına bir tam maç. Sınaması düşen oyun kurulmaz ve gönderilmez.

