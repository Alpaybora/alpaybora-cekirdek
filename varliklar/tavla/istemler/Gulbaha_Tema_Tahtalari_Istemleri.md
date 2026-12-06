# Gulbaha — 54 Tema Tahtası İstemi (ince kenarlı, geniş oyun alanı)

## Nasıl kullanılır (Türkçe not)

1. **Tek tek üret:** her tahta ayrı bir görsel. Kolaj, katalog ya da zip isteme.
2. **İki referans görseli yükle:** her istemle birlikte bu ikisini ver:
   - `ornek_ince_cerceve.png` → **yerleşim referansı**: ince çerçeve, ince orta çubuk, sağda iki kutu, 24 eşit hane.
   - `iznik_24_kapi_onayli.png` → **kalite referansı**: malzeme, ışık, ayrıntı.

   İstemin başına şu cümleyi koy:
   > Use the first reference ONLY for the layout and proportions, and the second reference ONLY for the level of quality and detail.
3. **İki kalite basamağı:**
   - **LÜKS** tahtalar mağazada satılır.
   - **STANDART** tahtalar bedava ya da inciyle açılır.

   İstemin sonuna kendi basamağının stil satırını ekle.
4. **Teslim:** dosyayı tablodaki adla bana yükle. Hanelerin yerini ben ölçüp oyuna oturturum.

---

## Ortak kalıp

Her istem şu metinle başlar; `[THEME]` yerine tablodaki tema satırını koy:

```
Top-down orthographic photo-real 3D render of a backgammon board, perfectly flat view from directly above, no perspective, no tilt.
Aspect ratio 27:20 (for example 1620 x 1200 px). The board fills the whole image edge to edge; no table, no background, no drop shadow.

LAYOUT (follow the layout reference exactly):
- THIN outer frame on all four sides, about 3.5% of the image width (about 55 px at 1620 wide).
- Two large playing fields side by side, separated by a NARROW central bar about 4% of the width.
- On the far right inside the frame, a narrow column about 5% of the width with two empty bear-off trays stacked vertically.
- 24 long triangular points: in each field 6 point down from the top and 6 point up from the bottom. All the same width, touching at their bases, alternating two contrasting designs. Each point is about 42% of the field height, leaving an empty band in the middle.
- The field between the points is plain, matte, evenly lit and darker than the points.

DO NOT include: checkers, dice, text, numbers, letters, logos, watermark, people, hands, glare, vignette.
Lighting: soft even light from top-left.

Theme: [THEME]
```

**LÜKS stil satırı:**
```
Style: ultra-premium collectible quality, rich physically based materials (gold leaf, gemstones, polished stone, lacquer, inlay), intricate but fine ornament kept on the thin frame and on the points.
```

**STANDART stil satırı:**
```
Style: clean and simple, two or three flat colors with soft shading, minimal ornament, friendly casual look.
```

---

## 54 tema

**L** = LÜKS (mağaza), **S** = STANDART (bedava ya da inci)

### Tarih (12)

| # | Dosya | B | [THEME] |
|---|---|---|---|
| 1 | tahta_misir | L | Ancient Egypt: black basalt frame with gold hieroglyph-style ornaments (decorative, not readable), gold winged scarab on the bar; points gold-on-lapis and turquoise sandstone with lotus; lapis-blue velvet field. |
| 2 | tahta_roma | L | Ancient Rome: white marble frame with gold laurel band, small gold eagle on the bar; points crimson porphyry and gilded bronze with meander edges; imperial-purple velvet field. |
| 3 | tahta_yunan | S | Ancient Greece: terracotta and black frame with a simple meander band; points black and terracotta; sand-beige field. |
| 4 | tahta_pers | L | Persian: frame of inlaid khatam micro-mosaic, small gold lion-and-sun medallion on the bar; points turquoise and saffron with arabesques; deep teal field. |
| 5 | tahta_selcuklu | L | Seljuk: carved walnut frame with turquoise-cobalt star tiles, small star rosette on the bar; points turquoise tile and ivory stucco with knot patterns; forest-green velvet field. |
| 6 | tahta_lale | L | Ottoman Tulip Era: gilded rosewood frame with red tulips and carnations, small gold tulip on the bar; points ivory with red tulips and cobalt with gold carnations; crimson velvet field. |
| 7 | tahta_bizans | L | Byzantine: gold mosaic frame with small red and blue tesserae, small gold cross-free medallion on the bar; points gold mosaic and porphyry red; deep purple field. |
| 8 | tahta_viking | S | Viking: dark oak frame with simple knotwork, iron corner caps; points birch and red-painted oak; charcoal felt field. |
| 9 | tahta_sovalye | S | Medieval knights: grey stone frame with small heraldic shields (no real coats of arms); points royal blue and gold; dark green felt field. |
| 10 | tahta_samuray | L | Samurai Japan: black lacquer frame with gold maki-e cranes, small gold mon-style crest (original) on the bar; points vermilion lacquer and mother-of-pearl; indigo silk field. |
| 11 | tahta_hanedan | L | Chinese dynasty: red cinnabar lacquer frame with carved clouds, jade panel on the bar; points jade and gold with cloud motifs; black lacquer field. |
| 12 | tahta_maya | L | Maya and Aztec: jade stone frame with step-fret patterns and gold studs, gold sun disk on the bar; points jade and terracotta with feathered-serpent scales; obsidian-black field. |

### Kültürler ve coğrafyalar (14)

| # | Dosya | B | [THEME] |
|---|---|---|---|
| 13 | tahta_endulus | L | Andalusian Moorish: carved stucco and zellige tile frame, small eight-pointed star on the bar; points blue zellige and ivory arabesque; emerald field. |
| 14 | tahta_fas | S | Moroccan: brass-studded cedar frame; points saffron and cobalt with simple star tiles; terracotta field. |
| 15 | tahta_babur | L | Indian Mughal: white marble frame with pietra-dura flowers in carnelian and lapis, small gold lotus on the bar; points marble with flowers and deep red; ivory-green field. |
| 16 | tahta_kente | S | West African kente: woven-pattern wood frame; points gold-green-red woven stripes, alternating patterns; dark brown field. |
| 17 | tahta_masai | S | East African beadwork: dark wood frame with colorful bead rows; points red and blue bead patterns; ochre field. |
| 18 | tahta_polinezya | S | Polynesian: carved koa wood frame with tattoo-style patterns; points ocean blue and sand with wave patterns; deep teal field. |
| 19 | tahta_arktik | S | Arctic Inuit: whalebone-white frame with carved simple animals; points ice blue and slate; dark navy field. |
| 20 | tahta_inka | L | Inca Andes: gold-plated stone frame with geometric tocapu patterns, gold sun on the bar; points gold and woven alpaca red; dark earth field. |
| 21 | tahta_kelt | S | Celtic: grey stone frame with knotwork; points moss green and silver; heather-purple field. |
| 22 | tahta_hohloma | L | Russian Khokhloma: black lacquer frame with gold and red berries and leaves; points gold and red with leaf patterns; black field. |
| 23 | tahta_najeon | L | Korean najeon: black lacquer frame with mother-of-pearl clouds and cranes; points mother-of-pearl and black; charcoal field. |
| 24 | tahta_venedik | L | Venetian: burgundy lacquer frame with gold scrolls and verde-antico marble inlays, small gold winged lion on the bar; points gold and green marble; forest-green field. |
| 25 | tahta_kilim | S | Anatolian kilim: wood frame with woven kilim border; points kilim red and indigo with geometric motifs; dark red field. |
| 26 | tahta_col | S | Arabian desert: sandstone frame with simple brass corners; points sand gold and night blue; dark sand field. |

### Doğa (6)

| # | Dosya | B | [THEME] |
|---|---|---|---|
| 27 | tahta_bahce | S | Rose garden: green-painted wood frame with small roses; points rose pink and leaf green; deep green field. |
| 28 | tahta_mercan | L | Coral reef: mother-of-pearl frame with coral branches and pearls, small pearl on the bar; points coral orange and turquoise; deep ocean-blue field. |
| 29 | tahta_orman | S | Forest: bark-textured frame; points moss green and oak brown with leaf veins; dark green field. |
| 30 | tahta_gunbatimi | S | Desert sunset: copper frame; points orange and purple gradient; deep plum field. |
| 31 | tahta_kar | L | Snow crystal: frosted silver frame with fine ice crystals, small crystal on the bar; points frosted white and ice blue; midnight-blue field. |
| 32 | tahta_kiraz | L | Cherry blossom: pale wood frame with pink blossoms and gold leaf; points blush pink and cream with petals; charcoal-blue field. |

### Popüler kültür (yalnız türler, bilinen eser yok) (12)

| # | Dosya | B | [THEME] |
|---|---|---|---|
| 33 | tahta_rock | L | Rock stage: black leather frame with chrome studs, small chrome lightning on the bar; points chrome and electric red; black field. |
| 34 | tahta_arcade | S | 1980s arcade: neon pink and cyan frame; points with pixel-style patterns; dark purple field. |
| 35 | tahta_noir | S | Film noir: black-and-white Art Deco frame; points grey and black with venetian-blind light stripes; very dark grey field. |
| 36 | tahta_vahsibati | S | Wild West saloon: weathered wood frame with iron nails; points tan leather and red; brown field. |
| 37 | tahta_korsan | L | Pirate ship: dark ship-wood frame with brass rivets and rope, small gold compass on the bar; points sail canvas and treasure gold; deep sea-green field. |
| 38 | tahta_steampunk | L | Steampunk: brass and copper frame with gears and rivets, small gauge on the bar; points brass and dark leather; dark walnut field. |
| 39 | tahta_ejderha | L | Fantasy dragon: obsidian frame with gold dragon scales, small glowing amber gem on the bar; points crimson scales and gold; dark smoky field. |
| 40 | tahta_buyucu | L | Wizard library: old leather and brass frame with tiny star runes (decorative), small glowing crystal on the bar; points midnight blue with stars and parchment; deep blue field. |
| 41 | tahta_gotik | L | Gothic castle: black stone frame with silver filigree and small rubies; points blood red and black velvet; very dark red field. |
| 42 | tahta_kahraman | S | Original superhero: bold blue and gold frame with a star emblem (original); points red and blue; dark navy field. |
| 43 | tahta_kahvehane | S | Classic coffeehouse: warm walnut frame with brass corners; points cream and dark walnut; dark green felt field. |
| 44 | tahta_sinema | S | Retro cinema: red velvet and gold-bulb frame; points gold and deep red; black field. |

### Teknoloji ve gelecek (8)

| # | Dosya | B | [THEME] |
|---|---|---|---|
| 45 | tahta_galaktik | L | Galactic space: brushed titanium frame with cyan edge lights, small glowing ring on the bar; points violet nebula glass and silver star-dust metal; deep space blue field with a very faint star field. |
| 46 | tahta_siber | L | Cyberpunk: carbon-fiber frame with neon magenta and cyan circuit lines, small glowing hex core on the bar; points neon magenta and cyan glass; dark graphite field. |
| 47 | tahta_hologram | L | Hologram: frame of translucent glass with light edges; points glowing blue and white holographic panels; black field with faint grid. |
| 48 | tahta_mars | S | Mars colony: rust-red metal frame; points white panels and orange; dark red-brown field. |
| 49 | tahta_robot | S | Robot workshop: steel frame with bolts; points yellow-black hazard and steel; dark grey field. |
| 50 | tahta_kuantum | L | Quantum: frame of dark glass with glowing particle orbits, small glowing atom on the bar; points deep violet and electric blue; black field. |
| 51 | tahta_biyolum | L | Bioluminescent: deep-sea frame with glowing teal veins; points glowing teal and violet jelly-like; abyss-black field. |
| 52 | tahta_krom | S | Retro-futurist chrome: polished chrome frame; points white and turquoise; dark turquoise field. |

### Lüks malzeme (2)

| # | Dosya | B | [THEME] |
|---|---|---|---|
| 53 | tahta_artdeco | L | Art Deco: black lacquer frame with brass sunbursts and chevrons, small fan on the bar; points ivory and onyx with thin gold lines; emerald velvet field. |
| 54 | tahta_siyahaltin | L | Black and gold: black marble frame with fine gold veins and a thin gold rim, small gold rosette on the bar; points gold leaf and black onyx; jet black velvet field. |

Toplam 54 tema: 31 LÜKS, 23 STANDART.

---

## Kontrol (bana yüklemeden önce)

- Çerçeve ve orta çubuk ince mi? Örnek görseldeki kadar olmalı.
- 24 hanenin hepsi var mı ve hepsi aynı genişlikte mi?
- Ortada boş bir bant kalmış mı?
- Sağda iki boş toplama kutusu var mı?
- Görselde pul, zar, yazı, gölge ya da eğik bakış olmamalı.
