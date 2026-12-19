# Oyun yapım yol haritası · Claude, ChatGPT ve Codex için ortak

Bu dosya, bir oyunun fikirden yayına kadar **hangi aşamalardan geçtiğini, her aşamanın ne zaman bittiğini ve işi kimin yaptığını** tanımlar. Teknik adımların ayrıntısı `YENI-OYUN-RECETESI.md`'dedir; bu dosya onların üstündeki süreçtir. Deneme-yanılma yerine: önce kural yazılır, sonra kod; kapıdan geçmeyen aşama kapanmaz.

**Kim okur:** bu depoda ya da bir Alpaybora oyun deposunda çalışan her yapay zekâ (Claude, ChatGPT, Codex), her oturumun başında `00-OKU-BENI.md`'den sonra bunu okur. Codex `AGENTS.md`, Claude `CLAUDE.md` üzerinden buraya gelir; ChatGPT için yapıştırılacak metin bölüm 8'de.

**Kimlik (değişmez):** oyunları kullanıcı geliştirir; geliştirici künyesi her yerde **Alpaybora**. "Aparial" adı oyunlarda, mağaza sayfalarında, kodda ve belgelerde kullanılmaz; kullanıcı açıkça söylemedikçe yazılmaz (`KARARLAR.md`, 28 Kas 2026).

## 1 · Aşamalar ve kapılar

| # | Aşama | Reçete adımı | Çıktı | Kapı (bitti ölçüsü) |
|---|---|---|---|---|
| 0 | Fikir ve eleme | 0 Hazırlık | `OYUNLAR.md` satırı | Hak durumu net; ad ve paket kimliği seçildi; "yap / bekle / yapma" kararı yazılı |
| 1 | Kural belgesi | (yeni, 2'den önce) | `docs/<oyun>.md` → Kurallar | Kurallar ve kenar durumları yazılı; yapay zekâ kuralları örnek bir oyunla kullanıcıya geri anlatır, kullanıcı onaylar; eğitim adımları ve seviye farkları yazılı |
| 2 | Kural motoru | 1 İskelet, 2 Kurallar | `logic.js`, `test/kural-test.js` | Bütün testler geçer; 1.000 rastgele oyunda geçersiz hamle yok, her oyun biter |
| 3 | Gri kutu | 3 Rakip, 4 Görünüm (sade) | oynanır sürüm | Kullanıcı en az 5 oyun oynar; kural hatası yok; "eğlenceli mi" kararı. Eğlenceli değilse **burada durulur** (en ucuz nokta) |
| 4 | Dikey dilim | 5 Eğitim, 6 Seviye, 8 Açılış | eğitim + 1 seviye + görsel yön | 3 yeni oyuncudan 3'ü eğitimi yardımsız bitirir; görsel yön onaylı |
| 5 | İçerik ve cila | 6 Seviye, 7 Çarşı, 9 Denetim | beta (TestFlight / dahili test) | Bölüm 5'teki listeler tam; açık kritik hata yok; `--denetle` ve `npm test` temiz |
| 6 | Yayın hazırlığı | 10 Gönderim, 11 Diller, 12 Yayın | mağaza paketi | Yayın listesi tam; `YAYIN: true`; inceleme onayı |
| 7 | Yayın sonrası | — | güncellemeler | 30. günde değerlendirme: öğrenilen `DERSLER.md`'ye, yeni karar `KARARLAR.md`'ye; ikinci oyunda gereken parça çekirdeğe/aileye taşındı (İki oyun kuralı) |

Aynı anda **en çok iki aktif oyun**: biri yapımda (2–5), biri yayında ya da yayın sonrasında (6–7). Yeni fikirler `OYUNLAR.md`'deki sıraya girer, sırası gelince Aşama 0'dan başlar.

## 2 · İş bölümü

| İş | Varsayılan | Teslim |
|---|---|---|
| Hak durumu, rakip taraması, kural araştırması | Claude | `docs/<oyun>.md` |
| `logic.js`, kural testleri, yapay zekâ rakip, `dersler.js`, `game.js` | Claude | kod + test raporu |
| Ortak çekirdek ve aile değişiklikleri | Claude | bu depo: `SURUM`, `DEGISIKLIKLER.md`, `npm test` |
| Mağaza metinleri, gizlilik metni, sürüm notları (TR + EN) | Claude | `docs/MAGAZA.md` |
| Görsel istemleri (brif) | Claude | `varliklar/<aile>/istemler/` |
| Tahta, pul, zar, zemin, avatar, simge, mağaza görselleri | **ChatGPT** | görsel → `varliklar/` (bölüm 4) |
| Kullanıcının verdiği kod işleri (ör. Claude meşgulken bir oyun deposunda iş) | **Codex** | kod, aynı kurallarla |
| Kurallar, oyun hissi, görsel onayı (son söz) | Kullanıcı | onay |
| Oynayarak test, hata bildirimi | Kullanıcı | bölüm 3'teki biçim |

**Çakışma kuralı:** bir dosyada ya da bir oyunda aynı anda **tek ajan** çalışır. İşi kimin yaptığı oturumun açılış iletisinde yazar. Codex ve Claude aynı kurallara uyar: `00-OKU-BENI.md`'deki on yasa, ortak dosyaya oyunda elle dokunmama, her ortak değişiklikte dört iş. ChatGPT koda dokunmaz.

## 3 · Oturum kalıpları

**Açılış (her oturumun ilk iletisi):**
```
Ajan: Claude | Codex | ChatGPT
Oyun: <id> · Aşama: <0–7> · Depo: Alpaybora/<Ad>
Bugünkü tek hedef: <ör. çift zar kuralını düzelt>
Bitti sayılması için: <ör. çift zar testi geçer, oyunda doğru>
Kapsam dışı: <bugün dokunulmayacak şeyler>
```
Ajan önce `00-OKU-BENI.md`, bu dosya, `OYUNLAR.md` satırı, oyunun `oyun.json`, `CLAUDE.md`/`AGENTS.md` ve `docs/<oyun>.md`'yi okur; hedefi kendi cümleleriyle tekrarlar, sonra başlar. Tek oturumda tek büyük değişiklik: görsel yenileme ile kural değişikliği aynı oturuma girmez.

**Kapanış:** `docs/<oyun>.md` → "Durum" bölümü güncellenir (ne yapıldı, ne kaldı, bilinen hatalar, sıradaki tek adım). İş GitHub'a gönderilir (`[skip ci]`; derleme yalnız `[derle]`).

**Hata bildirimi (kullanıcıdan):**
```
Sürüm: <ör. 0.4.2> · Cihaz: <iPhone 13 / Android / tarayıcı>
Ne yaptım:
Ne bekliyordum:
Ne oldu:
Ek: <ekran görüntüsü / kayıt>
```
Kural hatasında önce hatayı yakalayan test yazılır, sonra düzeltilir; aynı hata geri gelmez.

## 4 · Görsel akışı (Claude → ChatGPT → oyun)

1. Claude istemi yazar ve `varliklar/<aile>/istemler/` altına koyar (mevcut Gulbaha istemlerinin tarzında; yeni görsel aynı tarzda üretilir — `DERSLER.md`).
2. Kullanıcı istemi ChatGPT'ye verir; ChatGPT görseli üretir.
3. Görsel istemdeki dosya adıyla `varliklar/`'a konur; Claude katalog satırını ekler ve oyuna bağlar.

İstem biçimi:
```
Dosya adı: <ör. tahta_lale_1200.webp>
Ölçü: <tahta ≤ 1200 px; pul/avatar 256 px, saydam ve maskeli>
Ne: <tek cümle>
Stil: <tema, ışık, malzeme, referans istem>
Renkler: <ana renkler; pul ile tahta arasında zıtlık>
Yapılmayacak: <yazı, logo, gerçek marka, devlet/din simgesi, kopya görsel yok>
```

## 5 · Kontrol listeleri (reçeteye ek)

### Kural ve oyun (Aşama 2–3)
- [ ] `docs/<oyun>.md`'deki her kural ve kenar durumu için en az bir test
- [ ] 1.000 rastgele oyunda takılma, sonsuz döngü, geçersiz hamle yok
- [ ] Kazanma, kaybetme, beraberlik doğru; geri al ve yeniden başlat oyunu bozmuyor

### Oyuncu deneyimi (Aşama 4–5)
- [ ] Eğitim ilk açılışta başlıyor (`settings.train = true`), menüden tekrar açılıyor
- [ ] 3 yeni oyuncu eğitimi yardımsız bitirdi
- [ ] Her seviye bir öncekinden belirgin zor; hile yok (sahte geri sayım, gizli ayarlı rakip yok)
- [ ] Geçersiz hamlede açıklama var
- [ ] Arka plandan dönünce oyun kaldığı yerden sürüyor
- [ ] Zarsız oyunda "zar" sözcüğü yok, taşa "Pul"

### Cihaz (Aşama 5)
- [ ] Küçük telefon, büyük telefon, tablet; dik ve yatık
- [ ] En zor seviyede yapay zekâ hamlesi 2 saniyeyi aşmıyor
- [ ] 30 dakikalık oyunda yavaşlama yok

### Yayın (Aşama 6)
- [ ] `YAYIN: true`, `TUM_ESYA: false`
- [ ] Mağaza metinleri TR + EN, simge ve ekran görüntüleri (ChatGPT); oyuna özel tanıtım kimliği, tanıtım seti ve ad kartı: `TANITIM.md`
- [ ] `GAMECFG.YASAL` gizlilik adresi dolu; veri toplama beyanı tutarlı
- [ ] Hak sahipliği beyanı (5.2.1); künye Alpaybora
- [ ] Ödüller Apple 3.2.2(vi) ile uyumlu (başka uygulama karşılığı ödül yok)
- [ ] Oyuna özel oynanış animasyonu (reklam ve tanıtım için; kullanıcı, 16 Aralık 2026): ChatGPT video istemi `docs/istemler/reklam-animasyonu.md` (9:16 30 sn, 15 sn kesim, 16:9 ve 1:1, TR + EN metin), her oyunda ayrı ve ötekilere benzemez; App Store önizlemesi ayrıca oyunun gerçek ekran kaydından (`disiplin/TANITIM.md`)
- [ ] Güncelleme bilgisi uygulama içinde (kullanıcı, 18 Aralık 2026; yayındaki bütün oyunlar): yeni sürüm çıkınca oyun açılışta haber verir, güncellemeden sonraki ilk açılışta sürüm notunu gösterir; her güncelleme sürüm notuyla (TR + EN) gönderilir (`KARARLAR.md`)
- [ ] Kardeş oyunlar kataloğuna kayıt; `OYUNLAR.md` durum "yayında"
- [ ] Mağazaya çıkınca: çekirdekte katalogda "yayında" işareti ve kardeş oyun görevleri havuza; `SURUM` artar; `kur.js --hepsi ..` ile yayındaki öteki oyunlar güncellenir (bütün oyunların yayını beklenmez; `ILK-GENEL-GUNCELLEME.md`)

## 6 · Kural belgesi şablonu (`docs/<oyun>.md`)

```markdown
# <Ad> · oyun notu
Geliştirici: Alpaybora · Aşama: <0–7> · Son güncelleme: <tarih>

## Kimlik
- Ad / paket kimliği / aile / hak durumu
- Tek cümlelik vaat

## Kurallar
- Malzeme ve tahta (geometri, numaralama, başlangıç dizilimi)
- Sıra ve ilk hamle
- Hamle türleri (her biri örnekle)
- Yeme / kırma / hapsetme, zorunlu hamleler
- Kazanma, kaybetme, beraberlik, puan

## Kenar durumları (her birinin cevabı yazılı)
- Oynanamayan hamle / zar, çift atış, aynı anda iki koşul, tekrar eden pozisyon

## Eğitim adımları
- Adım 1..n: ne gösterilir, oyuncu ne yapar, başarı koşulu

## Seviyeler ve rakip
- Seviye farkları (`stage` parametreleri), yapay zekâ davranışı

## Görsel yön
- Tema, referans istemler, ChatGPT'ye gidecek istem listesi

## Kapsam dışı (bu sürümde YOK)

## Açık sorular

## Durum
- Ne yapıldı / ne kaldı / bilinen hatalar / sıradaki tek adım
```

## 7 · Bu dosyanın güncellenmesi

Her oyunun Aşama 7 değerlendirmesinde (ya da süreçte bir şey aksadığında) şu sorulur: hangi aşamada geri dönüldü, neden? Cevap süreçle ilgiliyse bu dosya düzeltilir ve aşağıya bir satır eklenir; teknik dersse `DERSLER.md`'ye, kullanıcı kararıysa `KARARLAR.md`'ye yazılır. Her güncellemede `SURUM` artar ve `DEGISIKLIKLER.md` yazılır.

| Tarih | Oyun | Ne değişti | Neden |
|---|---|---|---|
| 7 Ara 2026 | — | Yol haritası eklendi; Claude / ChatGPT / Codex iş bölümü | Kullanıcı: deneme-yanılma yerine sağlam yol haritası; "bunu chatgpt ve codex'te kullansın" |

## 8 · ChatGPT için yapıştırılacak talimat

ChatGPT depoyu GitHub bağlantısıyla okuyabiliyorsa `disiplin/YOL-HARITASI.md` ve `disiplin/00-OKU-BENI.md` dosyalarını açması yeterlidir. Okuyamıyorsa bu metin bir ChatGPT Projesi'nin talimatlarına yapıştırılır:

```
Alpaybora oyunlarında görsel üreticisin. Oyunları kullanıcı geliştirir; künye her yerde "Alpaybora". "Aparial" adını kullanıcı söylemedikçe yazma.
Görevin: sana verilen istemden (brif) tahta, pul, zar, zemin, avatar, simge ve mağaza görselleri üretmek. Koda dokunmazsın.
Kurallar: istemdeki dosya adı, ölçü ve stil aynen uygulanır. Tahta en çok 1200 px; pul ve avatar 256 px, saydam ve maskeli; pul ile tahta arasında zıtlık. Yazı, logo, gerçek marka, kulüp logosu, telifli karakter, devlet ya da din simgesi kullanma; var olan bir görseli kopyalama. Yeni görsel önceki görsellerin tarzına uyar.
Her görselin altına dosya adını ve istemden saptığın bir şey varsa onu yaz.
```
