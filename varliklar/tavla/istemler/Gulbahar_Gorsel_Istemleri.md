# Gülbahar — Görsel İstem Listesi (v3)

## Nasıl kullanılır (Türkçe not)

1. **Araç:** her görseli ayrı üret, tek tek. Uygun araçlar: ChatGPT görsel üretimi, Midjourney, Firefly, Leonardo. Bir kod yazdırma aracı kullanma.
2. **Tek dosya yeter:** başka dosya yüklemene gerek yok; tahta yerleşimi ve stil istemlerin içinde yazılı. Programın ilk çıkan görseli beğenirsen, sonrakilerde onu stil referansı olarak verebilirsin (isteğe bağlı).
3. **Sıra:** tahta → pul → zar → masa → avatar → mağaza. Aynı sohbet ya da oturumda kal.
4. **Arka plan:** pul, zar ve avatarlar düz gri arka planda istenir. Saydamlaştırmayı, kırpmayı, boyutlandırmayı ve tahtaları şablon ölçülerine oturtmayı ben yaparım. Boyutları tam tutturmaya uğraşma.
5. **Zarlar:** 6 yüz ayrı ayrı üretilmiyor. Her stil için boş yüz, tek nokta ve yuvarlanma görüntüsü üretiliyor. 6 yüzü ben birleştiriyorum. Böylece yüzler birebir aynı olur, nokta dizilişi de doğru olur.
6. **Saray renk seçenekleri:** Saray tahtası çıktıktan sonra aynı görseli düzenleme moduyla (edit) sadece kadife rengini değiştirerek üret.
7. **Teslim:** dosyaları adlarıyla kaydet. Toplu ya da parti parti bana yükle.

Toplam 60 istemden 80 dosya çıkıyor.

---

## Ortak stil (her istemin sonuna eklenebilir)
```
Style: handcrafted Ottoman-inspired luxury, ebony, gold leaf, İznik tile turquoise and cobalt, mother-of-pearl, deep velvet, warm candlelight, premium physically realistic materials.
```

## A. Tahtalar — 6 istem + 3 renk düzenlemesi

Ortak oran 13:10 (Midjourney için `--ar 13:10`).

**A1 · board_saray**
```
Top-down orthographic photo of a luxury Ottoman palace backgammon board, perfectly flat view, no perspective. Layout (left to right): a wide ornate outer frame on all sides; a large empty playing field taking about 38% of the width; a narrow central bar about 3.5% wide; a second large empty playing field of the same size; then on the far right two small empty bear-off trays stacked vertically (each about 5% of the width and 35% of the height) separated by a short rail. Frame: polished ebony carved with raised gold-leaf rumi scrollwork, small turquoise İznik tile insets at the four corners. Fields: smooth cobalt-blue velvet, evenly lit edge to edge, medium brightness, with a barely visible gold tulip-and-carnation pattern. Central bar: ebony with gold inlay. No triangles, no checkers, no dice, no text. Soft warm light from top-left, no glare, no hotspots, photorealistic, physically based materials, sharp detail.
```

**A2 · board_saray_emerald** — düzenleme (A1 görseli üzerinde):
```
Keep this image exactly the same; change only the velvet in the two playing fields and trays to deep emerald green velvet, same brightness and evenness.
```

**A3 · board_saray_plum**
```
Keep this image exactly the same; change only the velvet in the two playing fields and trays to deep plum velvet, same brightness and evenness.
```

**A4 · board_saray_burgundy**
```
Keep this image exactly the same; change only the velvet in the two playing fields and trays to rich burgundy velvet, same brightness and evenness.
```

**A5 · board_gece_bahcesi**
```
Top-down orthographic photo of a luxury "night rose garden" backgammon board, perfectly flat view. Layout (left to right): a wide ornate outer frame on all sides; a large empty playing field taking about 38% of the width; a narrow central bar about 3.5% wide; a second large empty playing field of the same size; then on the far right two small empty bear-off trays stacked vertically (each about 5% of the width and 35% of the height) separated by a short rail. Frame: dark green lacquered wood deeply carved with climbing rose vines, carved rose blossoms and leaves in relief. Fields: deep indigo velvet, evenly lit, medium brightness, with faint moonlit rose silhouettes. Central bar: silver crescent-and-stars inlay. No triangles, no checkers, no dice, no text. Soft warm light from top-left, no glare, photorealistic.
```

**A6 · board_mermer_altin**
```
Top-down orthographic photo of a luxury marble and gold backgammon board, perfectly flat view. Layout (left to right): a wide ornate outer frame on all sides; a large empty playing field taking about 38% of the width; a narrow central bar about 3.5% wide; a second large empty playing field of the same size; then on the far right two small empty bear-off trays stacked vertically (each about 5% of the width and 35% of the height) separated by a short rail. Frame: white Carrara marble with soft grey veins and a polished gold edge band. Fields: black Nero Marquina marble with fine white veins, medium-dark but clearly visible, matte (not mirror-glossy). Central bar: gold with one engraved line. No triangles, no checkers, no dice, no text. Soft light from top-left, no reflections or glare, photorealistic.
```

**A7 · board_kiraathane**
```
Top-down orthographic photo of a classic Turkish coffeehouse backgammon board, perfectly flat view. Layout (left to right): a wide ornate outer frame on all sides; a large empty playing field taking about 38% of the width; a narrow central bar about 3.5% wide; a second large empty playing field of the same size; then on the far right two small empty bear-off trays stacked vertically (each about 5% of the width and 35% of the height) separated by a short rail. Frame: warm walnut wood with visible grain, brass corner caps and a row of brass nail heads. Fields: dark green billiard felt, evenly lit, medium brightness. Central bar: walnut with a small brass plate. No triangles, no checkers, no dice, no text. Warm light from top-left, no glare, photorealistic.
```

**A8 · board_sedef**
```
Top-down orthographic photo of a luxury mother-of-pearl inlaid backgammon board, perfectly flat view. Layout (left to right): a wide ornate outer frame on all sides; a large empty playing field taking about 38% of the width; a narrow central bar about 3.5% wide; a second large empty playing field of the same size; then on the far right two small empty bear-off trays stacked vertically (each about 5% of the width and 35% of the height) separated by a short rail. Frame: ebony fully inlaid with iridescent mother-of-pearl geometric eight-pointed stars and diamonds, traditional Damascus/Ottoman sedef work. Fields: deep teal felt, evenly lit, medium brightness. Central bar: ebony with a mother-of-pearl line. No triangles, no checkers, no dice, no text. Soft light from top-left, no glare, photorealistic.
```

**A9 · board_kehribar**
```
Top-down orthographic photo of a luxury amber and bronze backgammon board, perfectly flat view. Layout (left to right): a wide ornate outer frame on all sides; a large empty playing field taking about 38% of the width; a narrow central bar about 3.5% wide; a second large empty playing field of the same size; then on the far right two small empty bear-off trays stacked vertically (each about 5% of the width and 35% of the height) separated by a short rail. Frame: dark patinated bronze with a hammered texture and polished honey-amber cabochons at the four corners. Fields: dark cognac leather with fine stitching along the edges, evenly lit, medium-dark brightness. Central bar: bronze. No triangles, no checkers, no dice, no text. Warm light from top-left, no glare, photorealistic.
```

---

## B. Pullar — 16 istem

Ortak oran 1:1. Her pul tek başına üretilir.

Ortak kalıp, her pulda aynı:
```
Single luxury backgammon checker seen exactly from directly above, perfectly round, centered, filling about 85% of the frame, on a plain flat solid neutral grey background (#808080). Visible beveled edge and a thin decorative inlay ring near the rim. The center of the top face is smooth and calm, with no pattern or engraving in the middle. Only a very soft contact shadow. Soft warm light from top-left, photorealistic, physically based material, macro product photo. Material: [MATERIAL]
```

Kalıptaki `[MATERIAL]` yerine şunları koy:

| Dosya | [MATERIAL] |
|---|---|
| checker_saray_light | polished ivory with a thin gold ring and a small mother-of-pearl disc in the center |
| checker_saray_dark | polished black ebony with a thin gold ring |
| checker_gece_bahcesi_light | polished rose quartz with a thin silver ring |
| checker_gece_bahcesi_dark | deep garnet red stone with a thin silver ring |
| checker_mermer_light | white Carrara marble with soft grey veins and a thin gold ring |
| checker_mermer_dark | black marble with fine white veins and a thin gold ring |
| checker_kiraathane_light | pale boxwood with fine grain and a thin brass ring |
| checker_kiraathane_dark | dark walnut wood with grain and a thin brass ring |
| checker_sedef_light | iridescent mother-of-pearl |
| checker_sedef_dark | black ebony with a thin mother-of-pearl ring |
| checker_kehribar_light | translucent honey amber, warm glow |
| checker_kehribar_dark | dark patinated bronze with a thin polished rim |
| checker_mucevher_light | deep ruby red faceted-edge gemstone, dark and rich, not plastic |
| checker_mucevher_dark | deep sapphire blue faceted-edge gemstone, dark and rich, not plastic |
| checker_kristal_light | clear cut crystal, slightly frosted top so it reads on any background |
| checker_kristal_dark | glossy black obsidian with a thin silver ring |

---

## C. Zarlar — 5 stil × 3 istem = 15 istem

Ortak oran 1:1. 6 yüzü ben birleştiriyorum.

Ortak kalıp:

**C-a · `<stil>_blank`** — boş yüz
```
Single luxury die seen exactly from directly above, only the top face visible, perfectly square with rounded beveled edges, centered, filling about 80% of the frame, on a plain solid neutral grey background (#808080). The top face is completely BLANK, with no pips and no marks. Soft warm light from top-left, soft contact shadow, photorealistic macro product photo. Material: [DIE]
```

**C-b · `<stil>_pip`** — tek nokta, yakın çekim
```
Extreme close-up, top-down, of a single round pip on the face of the same die: [PIP], physically recessed into the surface with real depth and a small bevel, surrounded by the die surface material: [DIE]. Centered, filling about 60% of the frame. Same light from top-left.
```

**C-c · `<stil>_tumble`** — yuvarlanma
```
The same luxury die tilted about 30 degrees in mid-roll, three faces visible, pips recessed with real depth showing 5 on top, centered, on a plain solid neutral grey background (#808080). Same material and light from top-left, photorealistic. Material: [DIE], pips: [PIP]
```

Kalıplardaki yer tutucular:

| Stil | [DIE] | [PIP] |
|---|---|---|
| die_altin_yakut | polished solid gold | inlaid faceted ruby stones |
| die_fildisi_altin | warm polished ivory | inlaid gold |
| die_obsidyen_altin | glossy black obsidian | inlaid gold |
| die_kristal | clear cut crystal with subtle inner refraction | deep cobalt-blue enamel |
| die_sedef | iridescent mother-of-pearl | black onyx |

---

## D. Masa zeminleri — 6 istem

Ortak oran 1:1. Midjourney'de `--tile` ekle; ChatGPT'de "seamless tileable" yeterli.

Ortak kalıp:
```
Seamless tileable texture, top-down flat view, no objects, no vignette, no lighting falloff, even illumination, no visible repeating motif, high detail, photorealistic. Surface: [TABLE]
```

| Dosya | [TABLE] |
|---|---|
| table_ceviz | dark walnut wood planks with warm rich grain |
| table_abanoz | ebony wood with fine dark grain |
| table_erik | plum wood with reddish-purple grain |
| table_krem_mermer | cream marble with soft beige veins |
| table_yesil_kadife | dark green crushed velvet cloth |
| table_konyak_deri | cognac brown aged leather with subtle grain |

---

## E. Avatarlar — 8 istem

Ortak oran 1:1.

Ortak kalıp:
```
Round luxury medallion seen from directly above, centered, filling about 88% of the frame, on a plain solid neutral grey background (#808080). Dark enamel background inside a thin polished gold rim. In the center a raised 3D relief in gold and colored enamel of: [SUBJECT]. Ottoman jewelry craftsmanship, soft warm light from top-left, photorealistic macro product photo, no text.
```

| Dosya | [SUBJECT] |
|---|---|
| avatar_sultan_tac | an Ottoman sultan's crown set with rubies and emeralds |
| avatar_tavus | an open peacock feather fan |
| avatar_gul | a single red rose with leaves |
| avatar_hilal_yildiz | a crescent moon and a five-pointed star |
| avatar_kahve | a Turkish coffee cup with saucer and a wisp of steam |
| avatar_lale | a single Ottoman tulip |
| avatar_nar | a pomegranate, slightly open showing seeds |
| avatar_aslan | a lion head, front view |

---

## F. Mağaza görselleri — 6 istem

**F1 · icon_1024_plum** (1:1)
```
App icon artwork, square, full-bleed to all four edges, no border, no rounded corners, no text. A single red rose lying across a polished ivory die with ruby pips, resting on the gold-inlaid corner of a luxury backgammon board. Deep plum velvet background. Main subject within the central 80%, bold and readable even when very small. Warm light, photorealistic.
```

**F2 · icon_1024_emerald** — F1 ile aynı istem. Sadece arka plan: `Deep emerald green velvet background.`

**F3 · icon_1024_midnight** — F1 ile aynı istem. Sadece arka plan: `Deep midnight blue velvet background.`

**F4 · feature_graphic** (oran 1024:500, yaklaşık 2:1)
```
Wide banner, luxury Ottoman backgammon board seen at a slight angle on the right two-thirds, ebony frame with gold and İznik tile corners, cobalt velvet, ivory and black checkers, gold dice with ruby pips, a red rose. The left third is calm dark wood with soft light, empty space for a title. Warm candlelight, photorealistic, no text.
```

**F5 · splash_portrait** (oran 9:19,5)
```
Vertical phone wallpaper, close-up of the gold and İznik tile corner of a luxury ebony backgammon board with a single red rose, soft dark vignette, calm empty dark area in the center for a logo, warm light, photorealistic, no text.
```

**F6 · splash_landscape** (oran 19,5:9) — F5 ile aynı istem, yatay kompozisyon:
```
Horizontal wide wallpaper, close-up of the gold and İznik tile corner of a luxury ebony backgammon board with a single red rose on the left, soft dark vignette, calm empty dark area in the center for a logo, warm light, photorealistic, no text.
```

---

## Kontrol (üretirken göz at)

- Kadife ve keçede beyaz parlama lekesi olmasın.
- Tahta alanları boş kalsın: üçgen, pul ya da zar çizilmemiş olsun.
- Hiçbir görselde yazı ya da filigran olmasın.
- Pullarda ortası sakin kalsın.
- Uygulama simgesinin köşeleri yuvarlatılmış olmasın.
