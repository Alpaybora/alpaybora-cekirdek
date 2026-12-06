You are producing version 2 of the "Gülbahar Luxury Asset Pack" for a premium mobile backgammon game (iOS and Android). These images are sold as paid in-app products, so every item must look like a distinct, hand-crafted luxury object. Read all rules first; they apply to every file. Attached: `gulbahar_tahta_sablonu.png` (exact board layout) and the version 1 pack for reference.

## 1. Global rules (every image)

- Photorealistic 3D render (Octane or Redshift look), physically based materials, real depth: carved relief, bevels, inlay, ambient occlusion in crevices.
- Camera exactly overhead, orthographic, no perspective, no tilt.
- One key light from the top-left at 45 degrees, soft and warm, the same in every image, so all pieces match when combined.
- No text, letters, numbers, logos, signatures or watermarks anywhere.
- No glare, specular hotspots or light leaks on felt and velvet surfaces. Felt and velvet must be evenly lit from edge to edge (version 1 had a white glare spot in the top-left of every field; remove it).
- Every item is an independent design, not a recolour. Recolours are allowed only where this brief says "colour variant".
- Contrast rule: playing surfaces must have an average brightness between 45 and 75 on a 0-255 scale (version 1 was 9-25, far too dark). Both checkers of a pair must stay clearly visible on every board.
- Files: PNG-24, sRGB, 8-bit; transparent background where stated, fully opaque otherwise. Name files exactly as listed. Include a `manifest.json` (id, path, size, type, board it belongs to) and a `LICENSE.txt` stating the generator used and that the outputs may be sold commercially.

## 2. Boards (6 distinct designs, plus colour variants)

Canvas 1708 × 1316 px, opaque. Follow `gulbahar_tahta_sablonu.png` to the pixel:

- Outer decorative frame: 100 px on every side. All ornament lives here and on the central bar.
- Inner rails: 24 px.
- Playing field A: x 124-772, y 124-1192. Playing field B: x 832-1480, y 124-1192 (648 × 1068 px each).
- Central bar: x 772-832.
- Bear-off trays: x 1496-1584; top tray y 124-588, bottom tray y 728-1192. A rail runs between them.
- Do NOT draw triangles, points, checkers or dice. The game draws them.
- Any field motif must be very subtle (opacity under 15%) and must not sit only in the centre.

Boards:

1. `board_saray` — Ottoman palace. Ebony frame carved with raised gold-leaf rumi scrollwork and small turquoise İznik tile insets at the corners; cobalt velvet field with a faint gold tulip and carnation pattern; gold-inlaid bar. Colour variants of the field only: emerald, deep plum, burgundy.
2. `board_gece_bahcesi` — Night rose garden. Dark green lacquered wood frame carved with climbing rose vines, small carved rose blossoms and leaves; deep indigo velvet field with faint moonlit rose silhouettes; a silver crescent-and-stars inlay on the bar.
3. `board_mermer_altin` — White Carrara marble frame with soft grey veins and a polished gold edge band; black Nero Marquina marble field with fine white veins; gold bar with a single engraved line.
4. `board_kiraathane` — Classic coffeehouse. Warm walnut frame with brass corner caps and brass nail heads; dark green billiard-style felt; a brass plate on the bar.
5. `board_sedef` — Mother-of-pearl inlay. Ebony frame fully inlaid with iridescent mother-of-pearl geometric stars and diamonds; deep teal felt.
6. `board_kehribar` — Amber and bronze. Dark bronze frame with hammered texture and amber cabochons at the corners; warm cognac leather field with fine stitching along the edges.

## 3. Checkers (8 pairs, 16 files)

512 × 512 px, transparent background. Seen exactly from above, perfectly round, centred, the checker filling 90% of the canvas, with only a soft contact shadow inside the canvas. The centre 40% of the top face must be calm (no strong pattern), because the game prints a stack count there. Each checker needs a visible bevelled edge and a thin inlay ring.

Pairs (light / dark), each designed to match a board:

- Saray: `checker_saray_light` ivory with a gold ring and mother-of-pearl centre / `checker_saray_dark` black ebony with a gold ring
- Gece bahçesi: rose quartz with a silver ring / deep garnet with a silver ring
- Mermer: white Carrara marble with a gold ring / black marble with a gold ring
- Kıraathane: boxwood / dark walnut, both with brass rings
- Sedef: mother-of-pearl / ebony with a pearl ring
- Kehribar: honey amber (translucent look) / dark bronze
- Mücevher: deep ruby gemstone / deep sapphire gemstone (dark, rich jewel tones, not candy or plastic colours)
- Kristal: clear crystal / black obsidian

## 4. Dice (5 styles × 6 faces = 30 files, plus 5 angled shots)

512 × 512 px, transparent background, die seen from above, centred, filling 80%. All six faces of a style must come from the same 3D model and lighting; only the pips change. Pips are inlaid stones or engraved hollows with real depth, not flat circles (version 1 faces 1-6 were flat 2D; redo them all).

Styles: `die_altin_yakut` (gold with ruby pips), `die_fildisi_altin` (ivory with gold pips), `die_obsidyen_altin` (obsidian with gold pips), `die_kristal` (clear crystal with dark blue pips), `die_sedef` (mother-of-pearl with black pips).

Name them `<style>_1.png` … `<style>_6.png`. Also one `<style>_tumble.png` per style: the same die at a 30-degree tilt, for the rolling animation.

## 5. Table backgrounds (6)

2400 × 2400 px, opaque, seamless edges. Top-down surface under the board, gently vignetted, no objects:
dark walnut lit by candlelight, ebony, plum wood, cream marble, dark green velvet cloth, cognac leather.

## 6. Avatars (8)

512 × 512 px, transparent, round medallion style, 3D relief: sultan's crown with gems, peacock feather fan, rose, crescent and star, coffee cup, tulip, pomegranate, lion head. Each medallion has a thin gold rim.

## 7. Store and brand images

- `icon_1024`: 1024 × 1024 px, square, opaque, full-bleed artwork to all four edges. No border, no rounded corners, no black corners, no transparency (the stores round the corners themselves). Subject: a red rose, an ivory die and a gold-inlaid board corner. Keep the main subject within the central 80%. Make 3 variants: plum, emerald, midnight blue.
- `feature_graphic`: 1024 × 500 px, opaque (required by Google Play). The Saray board at an angle with checkers, dice and a rose. Leave the left third calm for a title the game team will add later.
- `splash_portrait`: 1290 × 2796 px, opaque. Saray board corner with a rose, soft dark vignette, with room in the centre for the logo.
- `splash_landscape`: 2796 × 1290 px, same style.

## 8. Delivery and self-check

Before delivering, check every file against this list and fix anything that fails:

- [ ] Board fields and trays align with the template to within ±4 px.
- [ ] No glare spots on any felt or velvet.
- [ ] Average playing surface brightness is between 45 and 75.
- [ ] Both checkers of every pair are visible on all six boards.
- [ ] The six faces of each die style look like one object.
- [ ] The icon has no transparency and no drawn corners.
- [ ] No text or watermark appears anywhere.
- [ ] Each board, checker pair and die style is a distinct design, not a recolour.
- [ ] `manifest.json` lists every file.

Deliver everything as one ZIP named `Gulbahar_Luxury_Asset_Pack_v2.zip`, with folders `board/`, `checker/`, `die/`, `table/`, `avatar/`, `store/`.
