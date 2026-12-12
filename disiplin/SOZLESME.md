# Sözleşme: GAME arayüzü v2, oyun.json, katalog satırı

Çekirdek ile oyun arasındaki tek bağ budur. Buradaki adlar bugünkü kit'te (Gulbaha v99 / masalar 3) zaten kullanılan adlardır; v2 yeni ad uydurmaz, yalnız **`api`, `aile`, `yetenek`** ekler ve oyuna özel bayrakları (`noDice` gibi) yeteneklere bağlar.

## 1. `window.GAME` (oyun/game.js tanımlar)

```js
window.GAME = {
  api: 2,                       // sözleşme sürümü (zorunlu)
  id: 'surakarta',              // oyun.json ile aynı
  name: tx('Surakarta'),
  aile: 'masa',                 // 'tavla' | 'masa'
  yetenek: {                    // çarşı sekmeleri, metinler ve modüller buna göre açılır
    zar: false, pul: true, tas: false, istaka: false,
    cevrimici: false, takim: false, bulmaca: true, saat: true
  },

  // ── Zorunlu ──────────────────────────────────────────────
  stages, ligs,                 // seviye/lig tablosu (sayılar oyun.json'dan da gelebilir)
  create(opts),                 // → G (oyun durumu); opts: { mode, k, stage }
  render(G),                    // çizim; aile motorunu çağırır
  valid(G, hamle), act(G, hamle),
  aiTurn(G),                    // rakip; güç G.stage'den
  over(G),                      // null | sonuç
  result(G),                    // sonuç penceresinin özeti (puan, kazanan)
  reset(G),
  rules,                        // kural metni (TR+EN)
  lessons,                      // EĞİTİM adımları — zorunlu (dersler.js doldurur)

  // ── İsteğe bağlı (verilmezse bölüm görünmez) ─────────────
  tour, trainDesc, intro, introArt,           // tanıtım ve giriş resmi
  puzzle, settle, bulmaca,                    // günün bulmacası
  netMove, netLast, online,                   // çevrimiçi
  shopExtra, shopTop, profileExtra, resultExtra, newExtra, newTop,
  hediyeler, hediyeVer, hediyeSahip, badges, share, stats,
  timerKey, tick, timeout, assisted, seat, back, mark, closeGap, status
}
```

### Uyum katmanı (v1 → v2)
Çekirdek açılışta eski bayrakları yeteneklere çevirir, böylece eski oyunlar bozulmaz:
- `GAME.noDice === true` → `yetenek.zar = false`
- `GAME.shopCats` verilmişse → sekmeler ondan; verilmemişse `yetenek`'ten türetilir.
- `api` yoksa `1` sayılır ve konsola bir kez uyarı düşer.

Yeni kod yalnız `yetenek`'e bakar. Çekirdekte `GAME.id`'ye göre dallanma **yasaktır** (`araclar/test/sozlesme-test.js` bunu arar).

### Zorunlu kancaların sınaması
`sozlesme-test.js` her oyunda: zorunlu alanlar var mı, `api` destekleniyor mu, `lessons` boş değil mi, `logic.js` DOM/`Kit` kullanıyor mu (kullanmamalı), `create → act → over` ile rastgele 200 oyun sonlanıyor mu.

### Ses (çekirdek 14)
`Kit.sfx(ad)` önce standart ses setini (`kit/ses/*.mp3`, ad tablosu `Kit.SES_STD`) çalar, yoksa oyunun `Kit.SFX[ad]` tonuna düşer. Yeni oyun Türkçe adları kullanır: `zarSalla`, `zarAt`, `zarDon` (döngü: `Kit.sesDongu`), `zarDur`, `zarDur2`, `cift`, `dugme`, `pulKoy`, `pulKay`, `pulTopla`, `pulKir`, `kapi`, `kazan`, `mars`, `kilPayi`, `kirilma`, `sira`, `skor`. Çarşıda ses paketi satan oyun `Kit.sesOzel = ad => …` tanımlar; seçili paketin çalacağı adlar için `true` döndürür.

## 2. Olay yolu (oyun ile modüller arasında)
Modüller oyunu çağırmaz, olay dinler. Oyun yalnız olayı yayar; Oyun Ağı, ölçüm, görevler, avatar duygusu kendileri bağlanır.

| Olay | Ne zaman | Dinleyenler |
|---|---|---|
| `mac:basla` | yeni maç | ölçüm, anlatıcı |
| `hamle` | her geçerli hamle | duygusal avatar, anlatıcı, ses |
| `mac:bitti` | `over(G)` doldu | ekonomi (ödül), görevler, rütbe, Oyun Ağı (`maSonrasi`), teklif |
| `seviye:acildi` | yeni seviye | ölçüm, hediye |
| `ders:bitti` | eğitim tamam | ölçüm, acemi başlangıç ödülü |
| `satin:alindi` | çarşı / ödeme | ölçüm, Kulüp |

Bugün Oyun Ağı oyunda elle `AlpayboraNetwork.maSonrasi()` ile çağrılıyor; v2'de `mac:bitti`'yi kendisi dinler ve oyunda tek satır bile kalmaz.

## 3. `oyun.json` (oyun deposunun kökü)

```json
{
  "id": "surakarta",
  "ad": "Surakarta",
  "aile": "masa",
  "api": 2,
  "paket":  { "android": "com.alpaybora.surakarta", "ios": "com.alpaybora.surakarta" },
  "urunOneki": "com.alpaybora.surakarta.",
  "kayitAnahtari": "surakarta-ilerleme",
  "yollar": { "www": "www" },
  "moduller": ["cekirdek", "carsi", "gunluk", "ders", "ag", "aile"],
  "carsi": {
    "tahta":  { "etiket": ["masa", "kare"] },
    "pul":    { "etiket": ["masa"] },
    "avatar": "hepsi",
    "zemin":  "hepsi",
    "ses":    "hepsi"
  },
  "seviye": { "sablon": "12-seviye-4-lig" },
  "haric":  [],
  "beklet": []
}
```

- `paket` yayına çıktıktan sonra **asla değişmez**. Yeni oyunda Android ve iOS aynı kimliği alır: `com.alpaybora.<id>`.
- `haric` / `beklet`: her satır `{ "dosya": …, "neden": …, "tarih": … }`. 7 günü geçen satırı `--denetle` hata sayar.
- `kayitAnahtari` her oyunda benzersizdir (imzalı kayıt). Oyun Ağı'nın ortak anahtarı `alpayboraNet` her oyunda aynıdır.

## 4. Katalog satırı (varliklar/katalog/*.json)

```json
{
  "id": "iznik3",
  "tur": "tahta",
  "ad": "✦ İznik Sarayı",
  "aciklama": "…",
  "etiket": ["tavla"],
  "fiyat": 250, "para": "inci",
  "kademe": "foto",
  "vip": false,
  "eklendi": "2026-11-20",
  "dosya": "varlik/tavla/tahta/iznik.webp",
  "kucuk": "varlik/tavla/tahta/iznik_k.webp",
  "vars": { "--frame": "#322c2c" },
  "geo": { }
}
```

- **Kimlikler sabittir**; ileride oyunlar arası ortak kozmetik (bir oyunda alınanın ötekinde görünmesi) bu kimliklerle eşlenir.
- `etiket` hangi oyunun satabileceğini belirler (`tavla`, `masa`, `kare`, `ucgen`, `altigen`, `zarsiz`…). Oyun, `oyun.json` → `carsi` ile etiket süzer; tek tek kimlik yazmaz.
- `eklendi` "Yeni" rozetini ve kampanyayı besler (son 30 gün).
- Gerçek para ürün kimlikleri katalogda **yoktur**; `urunOneki` + ürün adı ile oyunda oluşur.

## 5. Ortak kayıt şeması (imzalı kayıt)
```js
{ xp, kmax, inci, akce, games, wins, settings, sahip: { tahta:[], pul:[], … }, sec: { tahta, pul, … }, oyun: { /* oyuna özgü */ } }
```
Oyuna özgü alanlar yalnız `oyun` altına girer. Şema değişikliği `SAVE_VERSION` artışı ve dönüştürücü ister; oyuncunun ilerlemesi hiçbir sürümde kaybolmaz.
