# Yakın çekim sayfasındaki karelerin orta şeridini büyütür, yeşil çentiğe göre birim cetveli çizer: python3 yakin-buyut.py <sayfa.png> <u|a> <çıktı.png> <adet>
import sys
from PIL import Image, ImageDraw
src, ad, out, n = Image.open(sys.argv[1]), sys.argv[2], sys.argv[3], int(sys.argv[4])
B = 3.68; yy = (16 if ad == 'u' else 28) * 162 / 44; Z = 4
y0, y1 = (0, 100) if ad == 'u' else (62, 148)
kare = []
for j in range(n):
    t = src.crop(((j % 6) * 254, (j // 6) * 166, (j % 6) * 254 + 250, (j // 6) * 166 + 162))
    ad_ = t.crop((0, 148, 110, 162)); c = t.crop((95, y0, 155, y1)).resize((60 * Z, (y1 - y0) * Z), Image.LANCZOS)
    k = Image.new('RGB', (60 * Z + 34, (y1 - y0) * Z + 16), (20, 20, 20)); k.paste(c, (34, 0)); d = ImageDraw.Draw(k)
    for u in range(-16, 17):
        y = (yy + u * B - y0) * Z
        if 0 <= y < (y1 - y0) * Z:
            d.line([(22 if u % 2 else 14, y), (40, y)], fill=(0, 255, 0) if u == 0 else (255, 255, 255), width=1)
            if u % 2 == 0: d.text((0, y - 5), str(u), fill=(255, 255, 0))
    k.paste(ad_.crop((0, 0, 70, 14)), (36, (y1 - y0) * Z + 1)); kare.append(k)
w, h = kare[0].size; S = Image.new('RGB', (7 * (w + 4), ((n + 6) // 7) * (h + 4)), (60, 60, 60))
for j, k in enumerate(kare): S.paste(k, ((j % 7) * (w + 4), (j // 7) * (h + 4)))
S.save(out); print(S.size)
