# Gulbaha · Yeni tahta istemi (ChatGPT, yüksek kalite 3B)

Her yeni tahta için ChatGPT'den **iki görsel** istenir. Haneleri o çizmez; 24 haneyi birleştirme betiği şablondaki yerine oturtur. Sayma ve kayma hatası bu yüzden olmaz.

- **(A) Boş tahta:** çerçeve, orta çubuk, toplama kutuları ve **hanesiz** iki oyun alanı → `bos_<ad>.png`
- **(B) Hane çifti:** siyah zemin üstünde yan yana iki uzun üçgen; tahtanın iki hane deseni → `hane_<ad>.png`

## Hazırlık

1. ChatGPT'de **yeni sohbet** aç. Bir sohbette en çok 4 tahta (8 görsel) yap, sonra yeni sohbete geç.
2. Üç görseli bu sırayla yükle (hepsi `Gulbaha_Tahta_v2.zip` içinde):
   1. `01_sablonlar/sablon_bos_tahta.png`
   2. `01_sablonlar/sablon_hane_cifti.png`
   3. `02_ornek/onayli_ornek_misir.png`
3. Aşağıdaki **1. mesajdaki köşeli parantezleri** doldur, görsellerle birlikte gönder.
4. Görsel gelince kontrol et (aşağıdaki liste), sonra **2. mesajı** gönder.
5. İki görseli adlarıyla kaydet, bana gönder ya da `tahta_birlestir.py` ile birleştir.

## 1. mesaj · Boş tahta (A)

```
You are a senior 3D environment artist making final game art for a premium mobile backgammon game called Gulbaha.
I attached three images:
- IMAGE 1 = empty board layout template. It is the exact canvas: repaint it, never redesign it.
- IMAGE 2 = point template (used in my next message).
- IMAGE 3 = approved finished board: match its quality, material richness and lighting, NOT its theme or colors.

TASK: Image (A), the EMPTY BOARD for the theme below.

GEOMETRY (must match IMAGE 1 exactly):
- Landscape, same aspect ratio as IMAGE 1 (1620 x 1200, 27:20). Perfectly top-down orthographic view: camera straight above, no perspective, no tilt, no rotation, no visible board sides.
- The board fills the whole image edge to edge. No table, no background, no drop shadow around the board.
- Thin outer frame on all four sides; two large rectangular playing fields; a narrow vertical bar in the exact center; on the far right a narrow column holding two empty bear-off trays stacked vertically. Every zone stays the same position and size as in IMAGE 1.

THE TWO PLAYING FIELDS MUST BE COMPLETELY EMPTY:
- Only the plain field material (velvet, felt, leather or fine wood as the theme says), evenly lit, matte, slightly darker than the frame.
- No triangles, no points, no lines, no borders inside, no pattern, no ornament, no text on the fields. Ornament goes ONLY on the frame, the central bar and around the trays.

LOOK:
- High-end 3D render, photo-real physically based materials, real micro detail (wood grain, velvet pile, metal brushing, stone veining, enamel), crisp sharp focus everywhere.
- Soft, even studio light from the top-left; gentle ambient occlusion in the recesses; no harsh glare, no hotspots, no vignette, no depth of field, no bloom.
- Ornament is fine and elegant, readable on a phone; the frame stays thin so the playing area is large.

NEVER: checkers, dice, text, letters, numbers, logos, watermark, signature, people, hands, cups, cards, objects on the board.

BEFORE generating, check silently: top-down? same zones as IMAGE 1? fields totally empty? nothing on the board? If any answer is no, fix the plan first.
AFTER the image, reply with one line only: the file name.

File name: bos_[ad].png
Tier: [LUXURY: ultra-premium collectible, gold leaf, gemstones, polished stone, lacquer, mother-of-pearl, intricate fine ornament | STANDARD: calmer and simpler, fewer ornaments, still real textured materials]
Theme: [Tema adı]
Frame: [çerçevenin malzemesi ve süsü]
Central bar: [orta çubuğun malzemesi ve tek bir küçük amblem]
Trays: [toplama kutularının malzemesi]
Field: [oyun alanının malzemesi ve rengi; hanelerden koyu olmalı]
Mood and palette: [3-4 renk]
```

## 2. mesaj · Hane çifti (B)

```
Same theme. Now image (B), the TWO POINT DESIGNS.

GEOMETRY (must match IMAGE 2 exactly):
- Portrait, same aspect ratio as IMAGE 2 (1024 x 1536).
- Pure flat solid BLACK background (#000000) everywhere outside the two triangles: no texture, no gradient, no shadow, no glow on the background.
- Exactly TWO tall narrow isosceles triangles side by side, BOTH pointing DOWN (wide base at the top, sharp tip at the bottom), same size and position as in IMAGE 2, with black space between them. Nothing else in the image.

DESIGN:
- Left triangle = point design 1: [hane deseni 1]
- Right triangle = point design 2: [hane deseni 2]
- The two designs contrast clearly with each other AND with the field color of image (A).
- Ornament only inside the triangles: one main motif near the wide top, finer detail toward the tip; a thin metallic or dark edge line along the sides. Same photo-real materials and lighting as image (A), seen straight from above.

NEVER: text, numbers, checkers, dice, extra shapes, frames around the triangles, anything on the black background.
AFTER the image, reply with one line only: the file name.

File name: hane_[ad].png
```

## Kontrol listesi

**(A) Boş tahta**
- [ ] Tam tepeden bakış, yatay, tahta görseli kenardan kenara dolduruyor
- [ ] Ortada dik çubuk, sağda iki toplama kutusu
- [ ] Oyun alanlarında **hiçbir** üçgen, çizgi ya da desen yok
- [ ] Üstünde pul, zar, yazı, nesne yok

**(B) Hane çifti**
- [ ] Dikey görsel, düz siyah zemin
- [ ] Tam iki üçgen, ikisi de **aşağı** bakıyor, aralarında siyah boşluk var
- [ ] İki desen birbirinden ve oyun alanından belirgin şekilde ayrılıyor

## Bozulursa yazılacak düzeltmeler

| Sorun | Yaz |
|---|---|
| Alanlarda hane ya da desen var | `Regenerate (A): the two playing fields must be completely empty, only plain field material.` |
| Eğik ya da perspektifli | `Regenerate (A): perfectly top-down orthographic view, camera straight above, no perspective.` |
| Bölümler şablondan kaymış | `Regenerate (A): keep every zone exactly where it is in IMAGE 1.` |
| Masa, gölge ya da arka plan var | `Regenerate (A): the board must fill the image edge to edge, no table, no background.` |
| Üçgen sayısı ya da yönü yanlış | `Regenerate (B): exactly two triangles, both pointing down, side by side, as in IMAGE 2.` |
| Siyah zemin düz değil | `Regenerate (B): pure flat black background, nothing outside the two triangles.` |
| Yazı ya da rakam çıktı | `Regenerate: no text, letters or numbers anywhere.` |

Aynı görsel iki düzeltmeden sonra hâlâ bozuksa o sohbeti bırak, yeni sohbette baştan başla.

## Doldurulmuş örnek (Osmanlı gece bahçesi, LÜKS)

```
File name: bos_gece_bahcesi.png
Tier: LUXURY: ultra-premium collectible, gold leaf, gemstones, polished stone, lacquer, mother-of-pearl, intricate fine ornament
Theme: Ottoman night garden
Frame: dark walnut lacquer with thin gold leaf vine scrolls and small mother-of-pearl tulip inlays at the corners
Central bar: walnut with one small gold crescent medallion set with a tiny sapphire
Trays: walnut lined with midnight-blue velvet, thin gold rim
Field: deep midnight-blue velvet, slightly darker than the frame
Mood and palette: midnight blue, walnut brown, warm gold, pearl white
```

İkinci mesajda:

```
Left triangle = point design 1: mother-of-pearl with a gold tulip motif at the top and fine gold vine lines toward the tip
Right triangle = point design 2: deep ruby-red enamel with a gold carnation motif at the top and tiny gold dots toward the tip
```
