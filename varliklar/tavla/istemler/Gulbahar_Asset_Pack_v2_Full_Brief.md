# GÜLBAHAR LUXURY ASSET PACK v2 — COMPLETE PRODUCTION BRIEF

This single document replaces all earlier briefs. Upload it together with `gulbahar_tahta_sablonu.png` (the board layout template) and, for reference only, the version 1 pack.

You are a senior game-asset technical artist and 3D rendering specialist. Produce **80 independent, production-ready PNG files** for a premium mobile backgammon game (iOS and Android). They are sold as paid in-app cosmetics. Every item must look like a distinct, handcrafted, Ottoman-inspired luxury object.

Do not treat any earlier contact sheet, catalog or composite image as finished assets. Deliver every asset as its own file.

---

## 0. How to work

1. **Audit first.** Check that the template and this brief are available. Write a short discrepancy report listing anything missing or contradictory. Then continue with everything that does not depend on the missing item.
2. **Work in this order, in one session,** so that styles stay consistent:
   1. boards
   2. checkers
   3. dice (all 6 faces plus the tumble image of one style in a single pass)
   4. tables
   5. avatars
   6. store images
3. **Partial delivery is allowed.** You may deliver in batches. Never silently omit a file. If something is not done, list it as missing.
4. **Never fabricate** quality-control results, source files or licensing information.

---

## 1. Global rendering rules (all images)

- Photorealistic 3D render with physically based materials and real depth: carved relief, bevels, inlay, and ambient occlusion in crevices. No flat 2D substitutes.
- The camera is exactly overhead and orthographic, with no perspective and no tilt. The only exceptions are the dice tumble images and the store images.
- One key light, warm and soft, from the top-left at 45°. Use the same light in every image so that combined pieces match.
- No glare, specular hotspots or light leaks on felt, velvet or leather. Version 1 had a white glare spot in the top-left of every field; remove it.
- No text, letters, numbers, logos, signatures or watermarks anywhere.
- Every board, checker pair and dice style must be a structurally and materially distinct design. Recolours are allowed only where this brief says "colour variant".
- **Contrast:** the average brightness of every playing surface must be between 45 and 75 on a 0–255 scale (version 1 was 9–25, far too dark). Both checkers of every pair must stay clearly visible on all boards.
- **Export:** PNG, 8-bit, sRGB, exact sizes.
  - Use RGBA with straight (non-premultiplied) alpha only where transparency is specified.
  - Everything else is RGB and fully opaque.
  - No white halos around transparent edges.

---

## 2. Boards — 9 files, 1708 × 1316 px, opaque

### 2.1 Geometry (follow `gulbahar_tahta_sablonu.png` to the pixel)

**The table below is the authoritative geometry.** If the template image is missing, use this table alone and continue. Do not stop and do not ask for the file.

| Zone | x | y |
|---|---|---|
| Outer decorative frame | 0–100 and 1608–1708 | 0–100 and 1216–1316 |
| Inner rails | 24 px wide, inside the frame | |
| Playing field A | 124–772 | 124–1192 |
| Central bar | 772–832 | 124–1192 |
| Playing field B | 832–1480 | 124–1192 |
| Bear-off tray (top) | 1496–1584 | 124–588 |
| Bear-off tray (bottom) | 1496–1584 | 728–1192 |

**The template is internally consistent. Do not change it.**
- Left and top: the 100 px frame plus the 24 px rail means the fields start at 124.
- Right: the tray ends at 1584, plus a 24 px rail, gives 1608, which equals 1708 − 100.
- Bottom: the field ends at 1192, plus a 24 px rail, gives 1216, which equals 1316 − 100.
- Between field B and the trays (1480–1496) and between the two trays (588–728) there are rails.

**Rules for every board:**
- Do NOT draw triangles, points, checkers or dice. The game draws them.
- Ornament goes only on the frame, the rails and the central bar.
- A field motif is optional. If used, it must be very subtle (under 15% opacity), spread evenly, and not concentrated in the centre.
- Felt and velvet must be evenly lit from edge to edge.
- Build one master geometry file and reuse it, so all 9 boards align within ±4 px.

### 2.2 Designs

| File | Design |
|---|---|
| `board_saray.png` | Ottoman palace. Ebony frame carved with raised gold-leaf rumi scrollwork, small turquoise İznik tile insets at the corners, cobalt velvet field with a faint gold tulip-and-carnation pattern, gold-inlaid bar. |
| `board_saray_emerald.png` | Colour variant of Saray: same frame, emerald velvet field. |
| `board_saray_plum.png` | Colour variant of Saray: same frame, deep plum velvet field. |
| `board_saray_burgundy.png` | Colour variant of Saray: same frame, burgundy velvet field. |
| `board_gece_bahcesi.png` | Night rose garden. Dark-green lacquered wood frame carved with climbing rose vines, blossoms and leaves, deep indigo velvet field with faint moonlit rose silhouettes, silver crescent-and-stars inlay on the bar. |
| `board_mermer_altin.png` | White Carrara marble frame with soft grey veins and a polished gold edge band, black Nero Marquina marble field with fine white veins, gold bar with a single engraved line. |
| `board_kiraathane.png` | Classic coffeehouse. Warm walnut frame with brass corner caps and brass nail heads, dark-green billiard felt, brass plate on the bar. |
| `board_sedef.png` | Ebony frame fully inlaid with iridescent mother-of-pearl geometric stars and diamonds, deep teal felt. |
| `board_kehribar.png` | Dark bronze frame with hammered texture and amber cabochons at the corners, cognac leather field with fine stitching along the edges. |

---

## 3. Checkers — 16 files, 512 × 512 px, transparent

- Seen exactly from above, perfectly round and centred, filling about 90% of the canvas (a diameter of about 460 px).
- A visible bevelled edge and a thin decorative inlay ring.
- **The centre 40% of the top face must be calm,** with no strong pattern, because the game prints a stack count there.
- Only a subtle contact shadow, kept inside the canvas, with no white halo.
- Check each pair against all 9 boards. If contrast is weak, strengthen the rim or edge tone without spoiling the design.

| Pair | Light file | Dark file |
|---|---|---|
| Saray | `checker_saray_light.png`: ivory, gold ring, mother-of-pearl centre | `checker_saray_dark.png`: black ebony, gold ring |
| Gece bahçesi | `checker_gece_bahcesi_light.png`: rose quartz, silver ring | `checker_gece_bahcesi_dark.png`: deep garnet, silver ring |
| Mermer | `checker_mermer_light.png`: white Carrara, gold ring | `checker_mermer_dark.png`: black marble, gold ring |
| Kıraathane | `checker_kiraathane_light.png`: boxwood, brass ring | `checker_kiraathane_dark.png`: dark walnut, brass ring |
| Sedef | `checker_sedef_light.png`: mother-of-pearl | `checker_sedef_dark.png`: ebony, pearl ring |
| Kehribar | `checker_kehribar_light.png`: honey amber, translucent look | `checker_kehribar_dark.png`: dark bronze |
| Mücevher | `checker_mucevher_light.png`: deep ruby gemstone | `checker_mucevher_dark.png`: deep sapphire gemstone |
| Kristal | `checker_kristal_light.png`: clear crystal | `checker_kristal_dark.png`: black obsidian |

Gem tones must be dark and rich, never candy or plastic colours.

---

## 4. Dice — 35 files, 512 × 512 px, transparent

There are 5 styles. Each style has 6 faces plus 1 tumble image (5 × 7 = 35).

- **One 3D model per style.** Geometry, material, bevel radius, proportions and lighting must be identical across faces 1–6; only the pips change.
- Pips are physically recessed or inlaid stones with real depth, never flat circles. Version 1 faces were flat 2D; redo them all.
- Standard faces: orthographic, overhead, centred, the die filling about 80% of the canvas.
- Use the traditional pip layouts:
  - 1: centre
  - 2: one diagonal
  - 3: diagonal plus centre
  - 4: four corners
  - 5: four corners plus centre
  - 6: two columns of three
- Tumble image: the same model tilted 30°, showing three faces, same light.

| Style | Material |
|---|---|
| `die_altin_yakut` | gold with ruby pips |
| `die_fildisi_altin` | ivory with gold pips |
| `die_obsidyen_altin` | obsidian with gold pips |
| `die_kristal` | clear crystal with dark-blue pips |
| `die_sedef` | mother-of-pearl with black pips |

File names: `<style>_1.png` … `<style>_6.png` and `<style>_tumble.png`.

The game animates the roll itself, so do not add extra frames. If you think more frames would help, write a recommendation only.

---

## 5. Table backgrounds — 6 files, 2400 × 2400 px, opaque

- Top-down material surface under the board, with no objects.
- **Seamless on all four edges,** with no obvious repetition.
- **Do NOT bake in a vignette.** The game adds it at runtime.

| File | Material |
|---|---|
| `table_ceviz.png` | dark walnut with warm candlelight tone |
| `table_abanoz.png` | ebony |
| `table_erik.png` | plum wood |
| `table_krem_mermer.png` | cream marble |
| `table_yesil_kadife.png` | dark-green velvet cloth |
| `table_konyak_deri.png` | cognac leather |

---

## 6. Avatars — 8 files, 512 × 512 px, transparent

Round medallions in 3D relief, each with a thin gold rim. Use exactly these subjects and do not substitute others (no ships, buildings or lanterns).

| File | Subject |
|---|---|
| `avatar_sultan_tac.png` | sultan's crown with gems |
| `avatar_tavus.png` | peacock feather fan |
| `avatar_gul.png` | rose |
| `avatar_hilal_yildiz.png` | crescent and star |
| `avatar_kahve.png` | Turkish coffee cup |
| `avatar_lale.png` | tulip |
| `avatar_nar.png` | pomegranate |
| `avatar_aslan.png` | lion head |

---

## 7. Store images — 6 files, opaque

| File | Size | Content |
|---|---|---|
| `icon_1024_plum.png` | 1024 × 1024 | Red rose, ivory die and gold-inlaid board corner on plum. |
| `icon_1024_emerald.png` | 1024 × 1024 | The same composition on emerald. |
| `icon_1024_midnight.png` | 1024 × 1024 | The same composition on midnight blue. |
| `feature_graphic.png` | 1024 × 500 | Saray board at an angle with checkers, dice and a rose. Keep the left third calm for a title. |
| `splash_portrait.png` | 1290 × 2796 | Saray board corner with a rose and a soft dark vignette. Leave room in the centre for the logo. |
| `splash_landscape.png` | 2796 × 1290 | The same style in landscape. |

**Icon rules:**
- Full-bleed artwork to all four edges.
- No border, no rounded corners, no black corners, no transparency. The stores round the corners themselves.
- Keep the main subject within the central 80%.
- The icon must still read clearly when shrunk to 48 px.

---

## 8. Package structure — 80 PNG files in total

```
Gulbahar_Luxury_Asset_Pack_v2/
├── board/     9
├── checker/  16
├── die/      35
├── table/     6
├── avatar/    8
├── store/     6
├── manifest.json
├── LICENSE.txt
└── validation_report.json
```

**manifest.json:** one entry per image, with these fields:
- `id`
- `path` (relative)
- `width` and `height`
- `category`
- `board` (the board it belongs to, if any)
- `variant` (material or design)
- `transparent` (true or false)

**LICENSE.txt:**
- Name the actual generation tools and methods used.
- State the commercial-use terms exactly as the tool's licence gives them.
- Do not claim rights you have not verified. If the terms are unknown, write "unverified".

**validation_report.json:** list each check below as `passed`, `failed` or `not_checked`.
- If you can run code, run the objective checks.
- If you cannot, mark them `not_checked`. The game team will run them.
- Mark the subjective checks `manual_review_needed` unless a person actually reviewed them.

Name the final archive `Gulbahar_Luxury_Asset_Pack_v2.zip`.

---

## 9. Checks

**Objective checks:**
1. There are exactly 80 PNG files, every file listed here is present, and there are no duplicates or corrupt files.
2. Every image has the exact size given.
3. Colour mode is correct: RGBA only where transparency is specified, RGB everywhere else.
4. Board zones align with the template within ±4 px.
5. The average brightness of every board's playing field is between 45 and 75.
6. Each dice style has faces 1–6 plus a tumble image.
7. All 8 avatar subjects are present.
8. Icons have no transparent pixels.
9. Every file is listed in `manifest.json`.

**Subjective checks (manual review):**
- ornament quality
- material realism
- absence of glare
- checker visibility on every board
- consistency across dice faces
- no text or watermark
- each design distinct from the others

**Never:**
- substitute a contact sheet for individual files;
- omit a file silently;
- claim a check passed without running it;
- invent licence terms.

Preserve the visual direction: handcrafted, Ottoman-inspired, premium luxury, physically realistic.
