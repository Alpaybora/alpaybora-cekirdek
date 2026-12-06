# Gulbaha · Lüks ve canlı masa zeminleri · ChatGPT istemleri

Mağazada satılacak, 3B ve lüks görünen, hareket eden masa zeminleri: tahtanın dışında görülen yüzey. Önceki belge (`gulbaha-arka-zemin-istemleri.md`) sade ve duran zeminler içindi; bu belge onun üst basamağıdır.

## Nasıl çalışır

Her canlı zemin **iki görselden** oluşur:

1. **Taban:** `zemin_<ad>.png`. Zeminin kendisi; tam yukarıdan bakış, 3B lüks malzeme.
2. **Efekt:** `zemin_<ad>_fx.png`. **Saf siyah** arka plan üstünde yalnız ışık öğeleri: altın tozu, mum ışığı, su yansıması, kıvılcım, parıltı.

Oyun efekt görselini tabanın üstüne koyar, siyahı görünmez yapar ("screen" karışımı) ve efekti yavaşça hareket ettirir. Hareket türleri şunlar:

| Hareket | Ne yapar |
|---|---|
| süzülme | yavaşça kayar ve büyür |
| titreme | mum ışığı gibi |
| kayma | sağa sola |
| nefes | yanıp söner |
| dönme | çok yavaş döner |

Bunlara ek olarak kodla çizilen ışık süzmesi ve altın tozu da eklenebilir. Siyah arka plan, saydam arka plandan daha güvenilir: ChatGPT saydamlığı her zaman doğru vermiyor.

Kod tarafı hazır (v=62 sonrası): görselleri gönderdiğinde yalnız dosyaları yerleştiririm.

**Dikkat:** Tahta zeminin ortasını kaplar. Telefonda dik tutunca zeminin yalnız üst ve alt şeridi, yatık tutunca sol ve sağ şeridi görünür. Bu yüzden süs ve ışık **dört kenarda** olmalı, orta sade ve koyu kalmalı.

## Kullanım sırası

1. ChatGPT'de **Sohbet 1**'i aç, Mesaj 1'i (kurallar ve ilk taban) gönder. Sonra sırayla öbür tabanları iste. 8. görselden sonra yeni sohbet açıp kurallı ilk mesajı yeniden gönder.
2. **Sohbet 2**'yi aç ve efekt görsellerini aynı sırayla iste.
3. Dosyaları adlarıyla kaydet, zipleyip bana gönder.

**Kontrol (taban):**
- Tam yukarıdan bakış.
- Tahta, pul, zar, yazı, logo, insan ya da el yok.
- Orta yüzde 60'lık alan sade ve koyu; süsler kenarlarda.
- Kenarlarda kabartma, varak ve ışık yansıması var; "lüks" görünüyor.

**Kontrol (efekt):**
- Arka plan tamamen siyah (#000000); gri ya da doku yok.
- Yalnız parlayan öğeler var; nesne, yazı ya da çerçeve yok.
- Öğeler kenarlarda yoğun, ortada seyrek.

**Bozulursa yapıştır (taban):**
```
Regenerate: perfectly top-down, no board, no objects, no text. Keep the middle 60% plain and dark; put all ornament and light along the four edges. Same size.
```

**Bozulursa yapıştır (efekt):**
```
Regenerate: pure solid black #000000 background, only glowing light elements, nothing else, no texture in the black, denser near the edges, sparse in the middle. Same size.
```

---

## Sohbet 1 · Tabanlar

### Mesaj 1 · Kurallar + Altın varaklı abanoz
```
You are a senior 3D environment artist creating final store art for a premium mobile backgammon game called Gulbaha.
Each image is the LUXURY TABLE SURFACE the game board sits on, seen from directly above. The game places the board over the center, so the center is covered.
RULES FOR EVERY IMAGE IN THIS CHAT:
- Square, 2048 x 2048, perfectly top-down (orthographic) view of one surface. No perspective, no horizon, no walls.
- Photoreal high-end 3D render quality: physically based materials, real depth in carved relief and inlay, soft cinematic studio lighting, gentle specular highlights on metal and lacquer, ambient occlusion in the carving.
- All ornament, carving, inlay, gilding and light accents run along ALL FOUR EDGES as a rich border band about 18 percent of the width. The middle 60 percent is the same material but plain, calm and slightly darker.
- NO backgammon board, NO checkers, NO dice, NO cups, NO hands, NO people, NO text, letters, numbers, logos or signatures.
- Rich and luxurious but low contrast overall, so game buttons stay readable. Soft darker vignette toward the very center. No harsh hot spots.
- Sharp at full size, no blur, no noise, no tiling seams.
- After the image, reply with the file name only.

File name: zemin_abanoz.png
Surface: polished black ebony with a deep carved border of Ottoman arabesque scrolls covered in real gold leaf, tiny gold inlay lines, warm reflections on the gold
```

### Mesaj 2 · Mum ışığında kütüphane
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_kutuphane2.png
Surface: dark polished mahogany desk with a deep green tooled-leather inlay, brass corner fittings with engraved floral patterns, warm amber light falling on the edges
```

### Mesaj 3 · Boğaz'da gece
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_bogaz.png
Surface: a teak deck of a seaside mansion at night, oiled boards with brass nail heads, a carved wooden balustrade pattern along the edges, cool blue moonlight on the edges and warm lantern light at two corners
```

### Mesaj 4 · Lale bahçesi
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_lale.png
Surface: deep forest green velvet with raised gold-thread embroidery of Ottoman tulips and carnations along the edges, tiny pearls stitched between the flowers, soft velvet sheen
```

### Mesaj 5 · Kristal salon
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_kristal.png
Surface: black glass with a border of cut crystal facets and silver filigree, rainbow light refractions inside the crystals along the edges
```

### Mesaj 6 · Şömine başı
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_somine.png
Surface: dark slate stone hearth with a border of carved red-brown marble and black wrought iron scrolls, warm orange firelight glowing from one edge
```

### Mesaj 7 · Yıldız haritası
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_usturlap.png
Surface: midnight blue lacquer with engraved gold astrolabe rings, constellation lines and tiny gold stars along the edges, fine brass engraving detail
```

### Mesaj 8 · Mermer havuz kenarı (yeni sohbet: önce Mesaj 1'in kural bölümünü yapıştır)
```
File name: zemin_havuz.png
Surface: white Carrara marble with a border of blue and turquoise mosaic tiles like the edge of a palace pool, soft rippling water light reflected on the marble edges
```

### Mesaj 9 · Neon çarşı
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_neon.png
Surface: dark carbon fiber and brushed black metal with thin magenta and cyan neon tubes forming geometric patterns along the edges, glossy reflections of the neon
```

### Mesaj 10 · Kış sarayı
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_kis2.png
Surface: pale blue frosted ice with silver filigree snowflake ornaments along the edges, frost crystals and soft cold light
```

### Mesaj 11 · Ateş böcekli orman
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_orman2.png
Surface: dark mossy forest floor with gnarled roots, ferns and small glowing mushrooms along the edges, deep green and teal tones
```

### Mesaj 12 · Kehribar ve bal
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_kehribar.png
Surface: polished amber resin with a honeycomb pattern carved in gold along the edges, warm light passing through the amber
```

### Mesaj 13 · VIP · Saray kubbesi
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_vip_kubbe.png
Surface: lapis lazuli and gold, like an Ottoman palace dome seen straight from below and flattened: concentric bands of gilded muqarnas and rumi ornament along the edges, the center deep plain lapis
```

### Mesaj 14 · VIP · Elmas ve obsidyen
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_vip_elmas.png
Surface: polished black obsidian with a border of set diamonds in platinum, thin platinum lines, sparkling facets
```

### Mesaj 15 · VIP · Zümrüt ve altın püskül
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_vip_zumrut2.png
Surface: deep emerald velvet with heavy gold braid, gold tassels and embroidered gold medallions along the edges, two warm candle glows at the corners
```

### Mesaj 16 · VIP · Sedef gece
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_vip_sedef2.png
Surface: black lacquer with mother-of-pearl inlay of crescent moons and eight-point stars along the edges, iridescent pearl shimmer
```

---

## Sohbet 2 · Efekt görselleri

### Mesaj 1 · Kurallar + Altın tozu (abanoz için)
```
You are creating LIGHT EFFECT LAYERS for a mobile game. Each layer will be placed over a background and blended with "screen", so pure black becomes invisible and only the light shows.
RULES FOR EVERY IMAGE IN THIS CHAT:
- Square, 2048 x 2048.
- Background is PURE SOLID BLACK (#000000) everywhere. No texture, no gradient, no vignette in the black.
- Only glowing light elements as described. No objects, no surfaces, no text, no logos, no frame.
- Elements are denser along the four edges and sparse in the middle 60 percent.
- Soft natural glow, not neon unless asked. Sharp at full size, no noise.
- After the image, reply with the file name only.

File name: zemin_abanoz_fx.png
Light: hundreds of tiny floating gold dust particles and a few soft golden bokeh circles, varied sizes, warm gold
```

### Mesaj 2 · Mum ışığı (kütüphane)
```
Next layer, same rules.
File name: zemin_kutuphane2_fx.png
Light: two large soft warm candle glows in the top-left and bottom-right corners, warm amber halo with a brighter core, gentle falloff
```

### Mesaj 3 · Ay ışığında su (Boğaz)
```
Next layer, same rules.
File name: zemin_bogaz_fx.png
Light: soft blue-white rippling water caustic light lines like moonlight reflected from the sea, concentrated along the edges
```

### Mesaj 4 · Işıyan yapraklar (lale)
```
Next layer, same rules.
File name: zemin_lale_fx.png
Light: a few dozen softly glowing pale pink and gold petals and tiny sparkles, slightly blurred, scattered near the edges
```

### Mesaj 5 · Kristal parıltı (kristal)
```
Next layer, same rules.
File name: zemin_kristal_fx.png
Light: small four-point star glints and tiny rainbow prism flares, crisp, scattered along the edges
```

### Mesaj 6 · Kıvılcım (şömine)
```
Next layer, same rules.
File name: zemin_somine_fx.png
Light: glowing orange and yellow fire embers and sparks of different sizes, some with short motion trails, denser along the bottom edge
```

### Mesaj 7 · Altın yıldız haritası (usturlap)
```
Next layer, same rules.
File name: zemin_usturlap_fx.png
Light: thin glowing gold concentric rings, arcs and constellation lines with tiny gold stars at the joints, like a luminous astrolabe, centered on the image but faint in the middle
```

### Mesaj 8 · Havuz ışığı (havuz)
```
Next layer, same rules.
File name: zemin_havuz_fx.png
Light: turquoise and white underwater caustic light network, soft and wavy, stronger along the edges
```

### Mesaj 9 · Neon ışıltı (neon)
```
Next layer, same rules.
File name: zemin_neon_fx.png
Light: soft magenta and cyan neon glow halos along the edges and a few thin bright scan lines, neon style is wanted here
```

### Mesaj 10 · Kar ışıltısı (kış)
```
Next layer, same rules.
File name: zemin_kis2_fx.png
Light: tiny white and ice-blue sparkling snow flakes and frost glints of different sizes, slightly blurred, scattered near the edges
```

### Mesaj 11 · Ateş böcekleri (orman)
```
Next layer, same rules.
File name: zemin_orman2_fx.png
Light: thirty to fifty small yellow-green firefly glows with soft halos, scattered mostly near the edges
```

### Mesaj 12 · Bal ışığı (kehribar)
```
Next layer, same rules.
File name: zemin_kehribar_fx.png
Light: warm golden light rays coming from one corner and soft honey-colored glows along the edges
```

### Mesaj 13 · VIP · Kubbe ışığı
```
Next layer, same rules.
File name: zemin_vip_kubbe_fx.png
Light: soft golden light rays radiating from the exact center outward like sunlight through a dome, fading toward the edges, with fine gold dust
```

### Mesaj 14 · VIP · Elmas ışıltısı
```
Next layer, same rules.
File name: zemin_vip_elmas_fx.png
Light: crisp white diamond glints, small four- and six-point stars and tiny rainbow flares, scattered along the edges
```

### Mesaj 15 · VIP · Mum ve altın
```
Next layer, same rules.
File name: zemin_vip_zumrut2_fx.png
Light: two warm candle glows at the top corners and fine floating gold dust along the edges
```

### Mesaj 16 · VIP · Sedef ışıltısı
```
Next layer, same rules.
File name: zemin_vip_sedef2_fx.png
Light: soft iridescent pink, mint and lilac shimmer patches like mother-of-pearl catching light, plus a few tiny white glints, along the edges
```

---

## Dosya ve hareket listesi

"Kod efekti", görselin üstüne kodla çizilen ek hareket demektir.

| Basamak | Taban | Efekt | Görselin hareketi | Kod efekti | Ad |
|---|---|---|---|---|---|
| Lüks | `zemin_abanoz` | `_fx` | süzülme | ışık süzmesi | Altın varaklı abanoz |
| Lüks | `zemin_kutuphane2` | `_fx` | titreme | — | Mum ışığında kütüphane |
| Lüks | `zemin_bogaz` | `_fx` | kayma | — | Boğaz'da gece |
| Lüks | `zemin_lale` | `_fx` | süzülme | — | Lale bahçesi |
| Lüks | `zemin_kristal` | `_fx` | nefes | ışık süzmesi | Kristal salon |
| Lüks | `zemin_somine` | `_fx` | süzülme | mum ışığı | Şömine başı |
| Lüks | `zemin_usturlap` | `_fx` | dönme | — | Yıldız haritası |
| Lüks | `zemin_havuz` | `_fx` | kayma | — | Mermer havuz kenarı |
| Lüks | `zemin_neon` | `_fx` | nefes | — | Neon çarşı |
| Lüks | `zemin_kis2` | `_fx` | süzülme | — | Kış sarayı |
| Lüks | `zemin_orman2` | `_fx` | nefes | — | Ateş böcekli orman |
| Lüks | `zemin_kehribar` | `_fx` | nefes | — | Kehribar ve bal |
| VIP | `zemin_vip_kubbe` | `_fx` | dönme | altın tozu | Saray kubbesi |
| VIP | `zemin_vip_elmas` | `_fx` | nefes | ışık süzmesi | Elmas ve obsidyen |
| VIP | `zemin_vip_zumrut2` | `_fx` | titreme | altın tozu | Zümrüt ve altın püskül |
| VIP | `zemin_vip_sedef2` | `_fx` | süzülme | ışık süzmesi | Sedef gece |

**Fiyat önerisi (karar senin):**
- Lüks canlı zemin tanesi 150 inci; "Canlı zeminler" paketi (12'si birden) ₺39,99.
- VIP zeminler yalnız Kulüp üyeliğiyle; VIP masalarında kendiliğinden gelir.
- Mevcut 4 bedava zemin kalır. Mevcut 8 ücretli zemin (80 inci) bugünden kodla hareketli: ışık süzmesi, mum ışığı, yıldız parıltısı, su yansıması.

**Oyunda ayar:** Oyuncu "Canlı efektler"i kapatırsa ya da telefonunda "hareketi azalt" açıksa efekt katmanı çizilmez; taban görseli yine görünür.

## İsteğe bağlı · Tanıtım videosu (mağaza sayfası için)

ChatGPT'de video üretebiliyorsan (Sora), mağaza sayfasında kullanmak için 5-10 saniyelik döngü:
```
Seamless 8-second loop, top-down camera slowly drifting over a luxurious black ebony table with gold-leaf carved arabesque borders, floating gold dust catching warm light, a soft light sweep passing across the gold. No text, no people, no game pieces. Cinematic, 4K, calm.
```
Bu video oyunun içine konmaz (boyutu büyük); yalnız mağaza tanıtımı içindir.

---

## Özel koleksiyon (en üst basamak, 21 Kasım 2026)

Lüks zeminlerin üstünde, mücevher ve el sanatı düzeyinde 12 özel zemin. Her biri yine **taban + efekt** çiftidir; dosya adları `zemin_oz_<ad>.png` ve `zemin_oz_<ad>_fx.png`. Kurallar öncekilerle aynı: süs dört kenarda, orta sade ve koyu. Fark ayrıntı düzeyinde ve malzemenin değerinde.

### Sohbet 3 · Özel tabanlar

#### Mesaj 1 · Kurallar + Topkapı hazinesi
```
You are a senior 3D environment artist creating HERO-QUALITY store art for a premium mobile backgammon game called Gulbaha. This is the most expensive collection in the store, so every image must look like jewelry-grade craftsmanship.
Each image is the LUXURY TABLE SURFACE the game board sits on, seen from directly above. The game places the board over the center, so the center is covered.
RULES FOR EVERY IMAGE IN THIS CHAT:
- Square, 2048 x 2048, perfectly top-down (orthographic) view of one surface. No perspective, no horizon, no walls.
- Ultra-detailed photoreal 3D render: physically based materials, real depth in relief, carving, engraving and gem settings, macro-level detail, soft cinematic studio lighting, crisp specular highlights on gold and gems, ambient occlusion in every recess.
- All ornament, gems, inlay and light accents form a rich border band along ALL FOUR EDGES, about 20 percent of the width. The middle 60 percent is the same base material, plain, calm and slightly darker.
- NO backgammon board, NO checkers, NO dice, NO cups, NO hands, NO people, NO faces, NO animals' faces, NO text, letters, numbers, logos, flags, religious symbols or signatures.
- Opulent but low contrast overall so game buttons stay readable. Soft darker vignette toward the center. No harsh hot spots.
- Sharp at full size, no blur, no noise, no tiling seams.
- After the image, reply with the file name only.

File name: zemin_oz_hazine.png
Surface: deep green velvet border band set with cabochon emeralds, rubies and pearls in heavy engraved gold mounts, fine gold filigree between the stones, the center plain dark green velvet
```

#### Mesaj 2 · Kapalıçarşı fenerleri
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_fener.png
Surface: dark walnut with a border of inlaid colored mosaic glass in turquoise, amber, ruby and cobalt set in hammered brass, like the patterns of Grand Bazaar lanterns, tiny brass rivets
```

#### Mesaj 3 · Kapadokya şafağı
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_kapadokya.png
Surface: smooth warm volcanic tufa stone in rose and apricot tones with a border of finely carved rock relief patterns and thin rose-gold inlay lines, soft dawn-colored light on the edges
```

#### Mesaj 4 · Galata gecesi
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_galata.png
Surface: dark blue-black slate with a border of engraved brass showing an abstract old city street map pattern with tiny inset gold dots like distant lights, no readable names
```

#### Mesaj 5 · İpek Yolu kervanı
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_ipekyolu.png
Surface: sand-gold raw silk with a border of embroidered caravan route patterns, copper studs, small inset turquoise stones and woven tassel bands
```

#### Mesaj 6 · Okyanus incisi
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_inci.png
Surface: deep ocean blue lacquer with a border of real pearls, white gold coral branches and small sapphires, mother-of-pearl shimmer in the lacquer near the edges
```

#### Mesaj 7 · Ejderha pulu (yeni sohbet: önce Mesaj 1'in kural bölümünü yapıştır)
```
File name: zemin_oz_ejderha.png
Surface: polished black obsidian with a border of overlapping carved dragon-scale relief, each scale rimmed in thin red gold, a faint deep red glow between the scales
```

#### Mesaj 8 · Altın kiraz bahçesi
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_sakura.png
Surface: glossy black urushi lacquer with a border of raised gold maki-e cherry blossom branches and tiny inlaid pink mother-of-pearl petals
```

#### Mesaj 9 · Kuzey ışıkları
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_aurora.png
Surface: dark blue-black ice with a border of silver frost filigree and small embedded diamonds, faint green and violet aurora reflections on the ice near the edges
```

#### Mesaj 10 · Venedik balosu
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_venedik.png
Surface: deep burgundy silk damask with a border of gold filigree scrolls, small faceted garnets and gold ribbons, rich carnival luxury without masks or faces
```

#### Mesaj 11 · Tavus tüyü
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_tavus.png
Surface: polished green malachite with a border of Art Nouveau gold peacock-feather motifs inlaid with blue and green enamel and small emeralds, iridescent sheen
```

#### Mesaj 12 · Kozmik saat
```
Next surface, same rules and same top-down view as the previous image.
File name: zemin_oz_saat.png
Surface: deep cosmic blue enamel with a border of interlocking brass and gold clockwork gears, tiny jewel bearings in ruby, engraved star charts between the gears
```

### Sohbet 4 · Özel efektler

#### Mesaj 1 · Kurallar + Mücevher pırıltısı (hazine)
```
You are creating LIGHT EFFECT LAYERS for a mobile game. Each layer will be placed over a background and blended with "screen", so pure black becomes invisible and only the light shows.
RULES FOR EVERY IMAGE IN THIS CHAT:
- Square, 2048 x 2048.
- Background is PURE SOLID BLACK (#000000) everywhere. No texture, no gradient, no vignette in the black.
- Only glowing light elements as described. No objects, no surfaces, no text, no logos, no frame.
- Elements are denser along the four edges and sparse in the middle 60 percent.
- Sharp at full size, no noise.
- After the image, reply with the file name only.

File name: zemin_oz_hazine_fx.png
Light: crisp emerald-green, ruby-red and white four-point gem glints and small soft colored halos scattered along the edges
```

#### Mesaj 2 · Fener ışıkları
```
Next layer, same rules.
File name: zemin_oz_fener_fx.png
Light: soft colored lantern glows in turquoise, amber, ruby and cobalt, round bokeh pools of light along the edges, warm and gentle
```

#### Mesaj 3 · Şafak ışını
```
Next layer, same rules.
File name: zemin_oz_kapadokya_fx.png
Light: soft rose and apricot dawn light rays entering diagonally from one corner, with fine floating warm dust
```

#### Mesaj 4 · Şehir ışıkları
```
Next layer, same rules.
File name: zemin_oz_galata_fx.png
Light: hundreds of tiny warm yellow and white city-light points of different brightness scattered along the edges, a few soft glows
```

#### Mesaj 5 · Altın kum
```
Next layer, same rules.
File name: zemin_oz_ipekyolu_fx.png
Light: drifting fine golden sand particles and soft warm haze streaks moving diagonally, denser along the edges
```

#### Mesaj 6 · Su altı ışığı
```
Next layer, same rules.
File name: zemin_oz_inci_fx.png
Light: soft blue-white underwater light shafts from the top edge and small rising luminous bubbles near the edges
```

#### Mesaj 7 · Kor
```
Next layer, same rules.
File name: zemin_oz_ejderha_fx.png
Light: deep red and orange glowing embers and soft heat glow along the edges, a few small sparks
```

#### Mesaj 8 · Işıyan yaprak
```
Next layer, same rules.
File name: zemin_oz_sakura_fx.png
Light: softly glowing pale pink cherry petals and tiny gold sparkles drifting, slightly blurred, near the edges
```

#### Mesaj 9 · Aurora
```
Next layer, same rules.
File name: zemin_oz_aurora_fx.png
Light: wide soft ribbons of green and violet aurora light flowing horizontally across the top and bottom edges, faint in the middle
```

#### Mesaj 10 · Altın konfeti
```
Next layer, same rules.
File name: zemin_oz_venedik_fx.png
Light: tiny gold and garnet-red glittering confetti sparkles of different sizes scattered along the edges
```

#### Mesaj 11 · Tavus ışıltısı
```
Next layer, same rules.
File name: zemin_oz_tavus_fx.png
Light: soft iridescent blue, green and gold shimmer patches like light on peacock feathers, along the edges
```

#### Mesaj 12 · Dişli ışığı
```
Next layer, same rules.
File name: zemin_oz_saat_fx.png
Light: thin glowing gold rings and arcs like clockwork outlines with tiny ruby-red jewel glints, centered on the image but faint in the middle
```

### Özel koleksiyon dosya ve hareket listesi

| Taban | Efekt | Görselin hareketi | Kod efekti | Ad |
|---|---|---|---|---|
| `zemin_oz_hazine` | `_fx` | nefes | ışık süzmesi | Topkapı hazinesi |
| `zemin_oz_fener` | `_fx` | titreme | — | Kapalıçarşı fenerleri |
| `zemin_oz_kapadokya` | `_fx` | süzülme | — | Kapadokya şafağı |
| `zemin_oz_galata` | `_fx` | nefes | — | Galata gecesi |
| `zemin_oz_ipekyolu` | `_fx` | kayma | — | İpek Yolu kervanı |
| `zemin_oz_inci` | `_fx` | süzülme | — | Okyanus incisi |
| `zemin_oz_ejderha` | `_fx` | titreme | — | Ejderha pulu |
| `zemin_oz_sakura` | `_fx` | süzülme | — | Altın kiraz bahçesi |
| `zemin_oz_aurora` | `_fx` | kayma | — | Kuzey ışıkları |
| `zemin_oz_venedik` | `_fx` | nefes | ışık süzmesi | Venedik balosu |
| `zemin_oz_tavus` | `_fx` | nefes | — | Tavus tüyü |
| `zemin_oz_saat` | `_fx` | dönme | — | Kozmik saat |

**Fiyat önerisi (karar senin):**

| Basamak | Tek tek | Paket |
|---|---|---|
| Standart | 3 bedava (Açık ekran, Ceviz masa, Yeşil çuha) + Gece mavisi 40 inci | — |
| Lüks canlı (kodla çizilen 7 + görselli 12) | 80-150 inci | "Canlı zeminler" ₺29,99 (oyunda hazır) |
| Özel koleksiyon (12) | 250 inci | "Özel zeminler" ₺49,99 |
| VIP (3 + 4) | Kulüp üyeliğiyle | — |

Görselleri gönderdiğinde Zeminler sekmesine basamak basamak eklerim.
