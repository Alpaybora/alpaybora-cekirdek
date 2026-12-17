# Yılbaşı dönemi · masa zeminleri (tahtanın arkası) · ChatGPT toplu istemi

Dönem: `yilbasi2026` (18 Aralık 2026 – 7 Ocak 2027). İki zemin, tek mesaj. Bütün tavla oyunlarında aynı görseller kullanılır.

## Nasıl kullanılır
1. ChatGPT'de yeni sohbet aç, aşağıdaki mesajın tamamını tek seferde yapıştır. İki görsel sırayla gelir.
2. Görselleri adlarıyla kaydet: `zemin_yilbasi.png`, `zemin_dagevi.png`. İkisini buraya gönder.
3. Ben: `python3 araclar/donem-zemin.py yilbasi2026 <klasör>` (1200 px WebP) → kur → oyunlar. Görsel gelene kadar oyunda kodla çizilmiş yedek görünür.

**Kontrol (her görselde):** tam tepeden bakış; tahta, pul, zar, yazı, logo, insan, el yok; ortanın %70'i sakin (tahta oraya oturur); süsler yalnız kenarlarda; düşük kontrast; köşeler hafif koyu; telifli karakter ya da marka yok (Noel Baba, çizgi film, içecek markası vb.).

**Bozulursa yapıştır:** `Regenerate: perfectly top-down flat surface only, decorations only near the edges, calm empty center, no board, no text, same size.`

## Mesaj (tek seferde gönder)
```
You are a senior environment texture artist making final seasonal art for a premium mobile backgammon game.
Make TWO separate images, one after the other. They are the SURFACE THE BOARD SITS ON, seen from directly above. The game draws the backgammon board on top of the center, so the center will be covered.

RULES FOR BOTH IMAGES:
- Square image, 2048 x 2048, perfectly top-down (orthographic) view of one flat surface. No perspective, no horizon, no walls, no room view.
- NO backgammon board, NO checkers, NO dice, NO cards, NO hands, NO people, NO animals, NO text, letters, numbers, logos or signatures, NO frame or border.
- The middle 70% stays calm and nearly empty (only the surface material itself). Seasonal decoration lives only near the four edges and corners and runs off the edges, so the image can be cropped to portrait or landscape.
- No recognizable characters, mascots or brands (no Santa Claus face, no cartoon characters, no drink or toy brands). No religious symbols.
- Calm, low contrast so the game's buttons and text stay readable on top. Soft, even light with a gentle darker vignette at the corners. No bright hot spots, no strong shadows, no lens flare.
- Photoreal materials, sharp at full size, no blur, no noise, no repeating tile seams.
- After each image, reply with its file name only.

IMAGE 1
File name: zemin_yilbasi.png
Mood: New Year's Eve, festive and elegant.
Surface: a deep midnight-blue lacquered tabletop with a soft satin sheen.
Edge decoration: a few gold and deep-red glass baubles, thin gold ribbon curls, small pine sprigs with a light dusting of snow, a warm string of tiny fairy lights running along the top and bottom edges, a few scattered gold star-shaped confetti pieces. A very light, sparse dusting of snowflakes over the whole surface, slightly denser at the edges.
Palette: midnight blue, gold, deep red, touches of white.

IMAGE 2
File name: zemin_dagevi.png
Mood: a cozy snowed-in mountain lodge.
Surface: a warm honey-colored pine plank tabletop, wide straight planks, natural knots, matte oiled finish.
Edge decoration: along the top edge, the frosted wooden sill of a window with soft snow drifts and ice crystals; in the corners a folded red-and-cream knitted wool blanket edge, a few pine cones, cinnamon sticks and a sprig of fir. Warm orange fireplace glow falling softly from the bottom-right corner. A few small snowflakes resting on the wood near the window edge.
Palette: honey pine, warm amber, snow white, cranberry red.
```

## Oyundaki adları
| Dosya | Öğe kimliği | Ad (TR / EN) | Canlı katman | Fiyat |
|---|---|---|---|---|
| `zemin_yilbasi.png` | `dn_yilbasi2026_yilbasi` | Yılbaşı gecesi / New Year's Eve | kar + parıltı | 80 inci |
| `zemin_dagevi.png` | `dn_yilbasi2026_dagevi` | Karlı dağ evi / Snowy mountain lodge | kar + mum | 80 inci |
